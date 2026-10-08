import { describe, it, expect } from "vitest";
import { caretAfterSignificant, fixMoney, groupMoney, sanitizeMoney, significantBefore } from "@/lib/moneyInput";

describe("sanitizeMoney", () => {
  it.each([
    ["1,234abc", "1234"],
    ["LKR 5,000", "5000"],
    // Pasted currency markers are dropped, so the dot in "Rs." isn't a decimal point.
    ["Rs. 5,000", "5000"],
    // At most 13 whole digits (LKR 9,999,999,999,999); decimals are kept.
    ["12345678901234567", "1234567890123"],
    ["99999999999999.99", "9999999999999.99"],
    ["000001234567890123456", "1234567890123"],
    ["Rs.5,000.50", "5000.50"],
    ["rs 12,500", "12500"],
    ["5,000 LKR", "5000"],
    ["රු. 7,500", "7500"],
    ["ரூ. 7,500", "7500"],
    ["1.2.3", "1.23"],
    ["12.3456", "12.34"],
    ["007", "7"],
    ["00.50", "0.50"],
    [".5", "0.5"],
    ["0", "0"],
    ["0.", "0."],
    ["", ""],
    ["abc", ""],
  ])("%j -> %j", (input, expected) => {
    expect(sanitizeMoney(input)).toBe(expected);
  });
});

describe("groupMoney", () => {
  it.each([
    ["1000000.5", "1,000,000.5"],
    ["", ""],
    ["999", "999"],
    ["1000", "1,000"],
    ["1234567.", "1,234,567."],
    ["0.25", "0.25"],
  ])("%j -> %j", (input, expected) => {
    expect(groupMoney(input)).toBe(expected);
  });
});

describe("fixMoney", () => {
  it.each([
    ["100000", "100000.00"],
    ["1,234.5", "1234.50"],
    ["", ""],
    ["0.", "0.00"],
    [".5", "0.50"],
    ["12.999", "12.99"],
  ])("%j -> %j", (input, expected) => {
    expect(fixMoney(input)).toBe(expected);
  });
});

describe("caret mapping", () => {
  const text = "1,234,567.89";

  it("significantBefore ignores commas", () => {
    expect(significantBefore(text, 0)).toBe(0);
    expect(significantBefore(text, 1)).toBe(1);
    expect(significantBefore(text, 2)).toBe(1); // just after the comma
    expect(significantBefore(text, 3)).toBe(2);
    expect(significantBefore(text, text.length)).toBe(10);
    expect(significantBefore(text, 99)).toBe(10);
  });

  it("round-trips every caret position (a caret just after a comma snaps to before it)", () => {
    for (let caret = 0; caret <= text.length; caret++) {
      const back = caretAfterSignificant(text, significantBefore(text, caret));
      const expected = caret > 0 && text[caret - 1] === "," ? caret - 1 : caret;
      expect(back).toBe(expected);
    }
  });

  it("keeps the caret after the same digit when grouping changes", () => {
    const before = "123456";
    const count = significantBefore(before, 4); // after "1234"
    expect(caretAfterSignificant(groupMoney(before), count)).toBe(5); // "123,4|56"
  });

  it("caretAfterSignificant clamps out-of-range counts", () => {
    expect(caretAfterSignificant(text, 0)).toBe(0);
    expect(caretAfterSignificant(text, -2)).toBe(0);
    expect(caretAfterSignificant(text, 50)).toBe(text.length);
  });
});
