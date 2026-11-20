import { describe, expect, it } from "vitest";
import { firstName, formatShortDate, initialOf } from "./format";

describe("account formatting", () => {
  it("formats dates and handles missing values", () => {
    expect(formatShortDate("2026-10-08T10:00:00.000Z", "en")).toMatch(/2026/);
    expect(formatShortDate(null, "en")).toBe("—");
    // CLDR's Sinhala months are the poya ones (පොසොන් for June), which is not
    // how a date is written on a Sinhala page — so si has its own table.
    expect(formatShortDate("2026-06-09T10:00:00.000Z", "si")).toBe("2026 ජුනි 9");
    expect(formatShortDate("2026-12-01T10:00:00.000Z", "si")).toBe("2026 දෙසැම්බර් 1");
    expect(formatShortDate("2026-06-09T10:00:00.000Z", "si")).not.toContain("පොසොන්");
    expect(formatShortDate("not a date", "si")).toBe("—");
  });

  it("takes the first name", () => {
    expect(firstName("  Nimal  Perera ")).toBe("Nimal");
    expect(firstName("", "there")).toBe("there");
    expect(firstName(null, "x")).toBe("x");
    expect(firstName("A".repeat(40))).toHaveLength(24);
  });

  it("builds an avatar initial", () => {
    expect(initialOf("nimal")).toBe("N");
    expect(initialOf("", "kamal@example.com")).toBe("K");
    expect(initialOf(null, null)).toBe("?");
    // Sinhala: a consonant and its vowel sign stay together.
    expect(initialOf("කෙනෙත්")).toBe("කෙ");
  });
});
