import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safeNext";

describe("safeNextPath", () => {
  it("keeps same-site relative paths", () => {
    expect(safeNextPath("/account")).toBe("/account");
    expect(safeNextPath("/#calculator")).toBe("/#calculator");
    expect(safeNextPath("/guides/fixed-deposits?x=1#top")).toBe("/guides/fixed-deposits?x=1#top");
    expect(safeNextPath("/")).toBe("/");
  });

  it("falls back for missing or empty values", () => {
    expect(safeNextPath(null)).toBe("/account");
    expect(safeNextPath(undefined)).toBe("/account");
    expect(safeNextPath("")).toBe("/account");
    expect(safeNextPath(null, "/")).toBe("/");
  });

  it("rejects absolute and protocol-relative URLs", () => {
    expect(safeNextPath("https://evil.example")).toBe("/account");
    expect(safeNextPath("//evil.example")).toBe("/account");
    expect(safeNextPath("///evil.example")).toBe("/account");
    expect(safeNextPath("javascript:alert(1)")).toBe("/account");
    expect(safeNextPath("account")).toBe("/account");
  });

  it("rejects backslash and control-character tricks", () => {
    expect(safeNextPath("/\\evil.example")).toBe("/account");
    expect(safeNextPath("/\t/evil.example")).toBe("/account");
    expect(safeNextPath("/\n/evil.example")).toBe("/account");
    expect(safeNextPath("/ /evil.example")).toBe("/account");
    expect(safeNextPath(`/${String.fromCharCode(0x2028)}x`)).toBe("/account");
    expect(safeNextPath(`/${String.fromCharCode(0x85)}x`)).toBe("/account");
  });

  it("rejects overly long values", () => {
    expect(safeNextPath(`/${"a".repeat(600)}`)).toBe("/account");
  });

  it("never redirects back into the auth pages", () => {
    expect(safeNextPath("/sign-in")).toBe("/account");
    expect(safeNextPath("/sign-in?next=/account")).toBe("/account");
    expect(safeNextPath("/reset-password?token=x")).toBe("/account");
    expect(safeNextPath("/sign-instructions")).toBe("/sign-instructions");
  });

  it("normalises dot segments but stays on the same origin", () => {
    expect(safeNextPath("/a/../account")).toBe("/account");
    expect(safeNextPath("/..//evil.example")).toBe("/account");
    expect(safeNextPath("/%2F%2Fevil.example")).toBe("/%2F%2Fevil.example");
  });
});
