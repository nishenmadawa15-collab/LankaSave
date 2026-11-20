import { describe, expect, it } from "vitest";
import { checkName, NAME_MAX } from "./profileName";

describe("checkName", () => {
  it("returns the trimmed name", () => {
    expect(checkName("  Nimal Perera  ")).toEqual({ ok: true, name: "Nimal Perera" });
  });

  it("rejects empty and whitespace-only names", () => {
    expect(checkName("")).toEqual({ ok: false, reason: "required" });
    expect(checkName("   ")).toEqual({ ok: false, reason: "required" });
    expect(checkName("\t\n ")).toEqual({ ok: false, reason: "required" });
  });

  it("measures the length after trimming", () => {
    expect(checkName(`${"අ".repeat(NAME_MAX)}   `)).toEqual({ ok: true, name: "අ".repeat(NAME_MAX) });
    expect(checkName("a".repeat(NAME_MAX + 1))).toEqual({ ok: false, reason: "tooLong" });
  });
});
