import { beforeEach, describe, expect, it } from "vitest";
import { resetRateLimits, withinRateLimit } from "./http";

describe("withinRateLimit", () => {
  beforeEach(resetRateLimits);

  it("allows up to the budget and refuses the next one", () => {
    for (let i = 0; i < 5; i++) expect(withinRateLimit("user-a", 5)).toBe(true);
    expect(withinRateLimit("user-a", 5)).toBe(false);
  });

  it("counts each key separately, so one user cannot block another", () => {
    expect(withinRateLimit("user-a", 1)).toBe(true);
    expect(withinRateLimit("user-a", 1)).toBe(false);
    expect(withinRateLimit("user-b", 1)).toBe(true);
  });

  it("gives the export budget its own counter", () => {
    expect(withinRateLimit("user-a", 1)).toBe(true);
    expect(withinRateLimit("export:user-a", 1)).toBe(true);
  });
});
