import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// What guard() does before a handler body ever runs, and why both checks have
// to be there rather than inside each handler.
//
// 1. Accounts are off at first launch, and until 2026-11-22 that switch was
//    read by page components only: the UI said "coming soon" while every
//    plans, export and Better Auth endpoint stayed fully functional for anyone
//    who called it directly.
// 2. The per-user budget in each handler can only start counting once a
//    session exists, so an unauthenticated flood was unmetered.
//
// No database is needed, and that is the point: both checks must answer before
// the session lookup, so a switched-off or flooded site cannot be made to open
// a connection from a pool of five by an unauthenticated caller.

const FLAG = "NEXT_PUBLIC_ACCOUNTS_ENABLED";

describe("the accounts switch gates the API, not just the UI", () => {
  let previous: string | undefined;

  beforeEach(() => {
    previous = process.env[FLAG];
    delete process.env[FLAG];
    // The flag is read at module load, so each state needs a fresh import.
    vi.resetModules();
  });

  afterEach(() => {
    if (previous === undefined) delete process.env[FLAG];
    else process.env[FLAG] = previous;
    vi.resetModules();
  });

  it("answers 404 on every plans handler while accounts are off", async () => {
    const { handleListPlans, handleCreatePlan, handleGetPlan, handleUpdatePlan, handleDeletePlan, handleExport } =
      await import("./handlers");
    const url = "http://localhost/api/plans";
    const id = "00000000-0000-4000-8000-000000000000";
    const responses = await Promise.all([
      handleListPlans(new Request(url)),
      handleCreatePlan(new Request(url, { method: "POST" })),
      handleGetPlan(new Request(`${url}/${id}`), id),
      handleUpdatePlan(new Request(`${url}/${id}`, { method: "PATCH" }), id),
      handleDeletePlan(new Request(`${url}/${id}`, { method: "DELETE" }), id),
      handleExport(new Request("http://localhost/api/account/export")),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "not_found" });
    }
  });

  it("stops answering 404 once the switch is on", async () => {
    process.env[FLAG] = "true";
    const { handleListPlans } = await import("./handlers");
    const response = await handleListPlans(new Request("http://localhost/api/plans"));
    // 401 (no session) rather than 404: the gate is open and the handler ran.
    // Anything else means the gate is stuck or the handler reached the database.
    expect(response.status).toBe(401);
  });
});

describe("the IP budget runs before the session lookup", () => {
  let previous: string | undefined;
  // Two tests here set TRUSTED_PROXIES to pin a chain shape; neither should
  // leave it set for whatever runs next.
  let previousProxies: string | undefined;

  beforeEach(() => {
    previous = process.env[FLAG];
    previousProxies = process.env.TRUSTED_PROXIES;
    process.env[FLAG] = "true";
    vi.resetModules();
  });

  afterEach(() => {
    if (previous === undefined) delete process.env[FLAG];
    else process.env[FLAG] = previous;
    if (previousProxies === undefined) delete process.env.TRUSTED_PROXIES;
    else process.env.TRUSTED_PROXIES = previousProxies;
    vi.resetModules();
  });

  it("resolves the visitor's address under either chain shape this host can produce", async () => {
    // TRUSTED_PROXIES is read when @/lib/auth loads, so it has to be in place
    // before the import below. Production refuses to boot without it
    // (scripts/passenger-app.cjs).
    process.env.TRUSTED_PROXIES = "127.0.0.1,::1";
    vi.resetModules();
    const { clientIp } = await import("./http");
    const ip = (header: string) => clientIp(new Request("http://x", { headers: { "x-forwarded-for": header } }));

    // nginx appends the visitor, so the caller's own spoof sits in front of it.
    expect(ip("1.2.3.4, 203.0.113.9")).toBe("203.0.113.9");
    // nginx appends the visitor and a local hop is appended after it. This is
    // the shape the previous "read the last entry" implementation got wrong,
    // collapsing every request on the site into one 127.0.0.1 bucket, which an
    // unauthenticated caller could then spend on everyone's behalf.
    expect(ip("1.2.3.4, 203.0.113.9, 127.0.0.1")).toBe("203.0.113.9");
    expect(ip("203.0.113.9")).toBe("203.0.113.9");
    // Trusted entries are skipped from the right, however many there are.
    expect(ip("203.0.113.9, 127.0.0.1, ::1")).toBe("203.0.113.9");
  });

  it("hands back localhost rather than null while running under test or dev", async () => {
    // Not the production path, and pinned here so that a Better Auth upgrade
    // which changes it is noticed. getIP ends with `if (isTest() ||
    // isDevelopment()) return LOCALHOST_IP; return null`
    // (@better-auth/core utils/ip.mjs), so an address it cannot resolve becomes
    // "127.0.0.1" here and null on the host. That means the `?? "unknown"`
    // fallback in clientIp - the one shared bucket for requests with no
    // readable address - is only ever reachable in production, and cannot be
    // asserted from a test run. Vitest sets NODE_ENV=test, so this is what the
    // suite sees.
    process.env.TRUSTED_PROXIES = "127.0.0.1,::1";
    vi.resetModules();
    const { clientIp } = await import("./http");
    expect(clientIp(new Request("http://x"))).toBe("127.0.0.1");
    // Every entry trusted, so there is no visitor left in the chain to take.
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "127.0.0.1" } }))).toBe("127.0.0.1");
  });

  it("429s an unauthenticated flood from one address before it reaches the database", async () => {
    const { handleListPlans } = await import("./handlers");
    const headers = { "x-forwarded-for": "198.51.100.7" };
    const statuses = new Set<number>();
    for (let i = 0; i < 125; i++) {
      const res = await handleListPlans(new Request("http://localhost/api/plans", { headers }));
      statuses.add(res.status);
    }
    // 401 while the budget lasts (no session), then 429 once it is spent. A
    // 500 would mean a request got as far as the database.
    expect(statuses).toEqual(new Set([401, 429]));
  });
});
