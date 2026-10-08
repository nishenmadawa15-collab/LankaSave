import { describe, expect, it } from "vitest";
import { checkPassword, passwordAcceptable } from "./passwordRules";

describe("checkPassword", () => {
  it("enforces the 10-128 length range", () => {
    expect(passwordAcceptable("short")).toBe(false);
    expect(passwordAcceptable("exactly10!")).toBe(true);
    expect(passwordAcceptable("a".repeat(128))).toBe(true);
    expect(passwordAcceptable("a".repeat(129))).toBe(false);
  });

  it("flags passwords containing the name or email", () => {
    expect(checkPassword("nimalperera99", { name: "Nimal Perera" }).notPersonal).toBe(false);
    expect(checkPassword("xx-kamal.s-2026", { email: "kamal.s@example.com" }).notPersonal).toBe(false);
    expect(checkPassword("tea hills morning rain", { name: "Nimal", email: "n@example.com" }).notPersonal).toBe(true);
  });

  it("ignores very short name pieces and empty passwords", () => {
    expect(checkPassword("abcdefghijk", { name: "A B" }).notPersonal).toBe(true);
    expect(checkPassword("").notPersonal).toBe(false);
  });
});
