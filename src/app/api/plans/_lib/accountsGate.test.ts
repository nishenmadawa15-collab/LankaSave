import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Accounts are off at first launch, and until 2026-11-22 that switch was read
// by page components only: the UI said "coming soon" while every plans, export
// and Better Auth endpoint stayed fully functional for anyone who called it
// directly. This holds the server-side half of the switch in place.
//
// No database is needed, and that is the point — the gate must answer before
// the session lookup, so a switched-off site cannot be made to open a
// connection by an unauthenticated caller.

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
