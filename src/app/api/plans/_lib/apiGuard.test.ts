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

  beforeEach(() => {
    previous = process.env[FLAG];
    process.env[FLAG] = "true";
    vi.resetModules();
  });

  afterEach(() => {
    if (previous === undefined) delete process.env[FLAG];
    else process.env[FLAG] = previous;
    vi.resetModules();
  });

  it("takes the last X-Forwarded-For entry, so a spoofed one cannot buy a fresh bucket", async () => {
    const { clientIp } = await import("./http");
    // nginx appends the real client last, so the caller's own spoof sits in
    // front of it and the address read here is still theirs.
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 203.0.113.9" } }))).toBe(
      "203.0.113.9",
    );
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "203.0.113.9" } }))).toBe("203.0.113.9");
    // Nothing readable: everyone shares one bucket, which is why it is generous.
    expect(clientIp(new Request("http://x"))).toBe("unknown");
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "" } }))).toBe("unknown");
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
