import { describe, expect, it } from "vitest";
import {
  DEFAULT_PLAN_INPUTS,
  PLAN_NAME_MAX,
  PLANS_PER_USER_MAX,
  parsePlanInputs,
  parsePlanName,
  planNumber,
} from "./planSchema";

describe("parsePlanInputs", () => {
  it("returns null for non-objects and arrays", () => {
    for (const value of [null, undefined, 0, 1, "", "x", true, [], [1, 2], () => 1]) {
      expect(parsePlanInputs(value)).toBeNull();
    }
  });

  it("fills defaults matching the calculator's initial state", () => {
    expect(parsePlanInputs({})).toEqual({
      targetAmount: "1000000",
      startingBalance: "0",
      monthlyIncome: "",
      monthlyExpenses: "",
      monthlyDebt: "",
      monthlyBuffer: "0",
      months: "60",
      monthlyContribution: "",
      annualReturnPct: "8",
      liquidityNeed: "",
      lossTolerance: "",
    });
  });

  it("keeps valid fields and converts finite numbers to strings", () => {
    const parsed = parsePlanInputs({
      targetAmount: "2,500,000",
      months: 36,
      monthlyContribution: 45000.5,
      annualReturnPct: "7.5",
      liquidityNeed: "locked",
      lossTolerance: "yes",
    });
    expect(parsed).toMatchObject({
      targetAmount: "2,500,000",
      months: "36",
      monthlyContribution: "45000.5",
      annualReturnPct: "7.5",
      liquidityNeed: "locked",
      lossTolerance: "yes",
    });
  });

  it("drops unknown keys", () => {
    const parsed = parsePlanInputs({ targetAmount: "5", isAdmin: true, userId: "x", extra: { a: 1 } });
    expect(Object.keys(parsed!).sort()).toEqual(Object.keys(DEFAULT_PLAN_INPUTS).sort());
    expect(parsed).not.toHaveProperty("isAdmin");
  });

  it("enforces the 32-character limit", () => {
    const ok = "1".repeat(32);
    const tooLong = "1".repeat(33);
    expect(parsePlanInputs({ targetAmount: ok })!.targetAmount).toBe(ok);
    expect(parsePlanInputs({ targetAmount: tooLong })!.targetAmount).toBe("1000000");
    expect(parsePlanInputs({ months: "9".repeat(1_000_000) })!.months).toBe("60");
  });

  it("rejects non-finite numbers and wrong types", () => {
    const parsed = parsePlanInputs({
      targetAmount: Number.NaN,
      startingBalance: Number.POSITIVE_INFINITY,
      months: { valueOf: () => 12 },
      monthlyIncome: ["100"],
      monthlyDebt: true,
      monthlyBuffer: null,
    })!;
    expect(parsed.targetAmount).toBe("1000000");
    expect(parsed.startingBalance).toBe("0");
    expect(parsed.months).toBe("60");
    expect(parsed.monthlyIncome).toBe("");
    expect(parsed.monthlyDebt).toBe("");
    expect(parsed.monthlyBuffer).toBe("0");
  });

  it("checks enum values", () => {
    const parsed = parsePlanInputs({ liquidityNeed: "sometimes", lossTolerance: "YES" })!;
    expect(parsed.liquidityNeed).toBe("");
    expect(parsed.lossTolerance).toBe("");
    expect(parsePlanInputs({ liquidityNeed: "anytime" })!.liquidityNeed).toBe("anytime");
    expect(parsePlanInputs({ liquidityNeed: "some", lossTolerance: "no" })).toMatchObject({
      liquidityNeed: "some",
      lossTolerance: "no",
    });
  });

  it("ignores __proto__ / prototype pollution attempts", () => {
    const hostile = JSON.parse(
      '{"__proto__":{"targetAmount":"666","polluted":true},"constructor":{"prototype":{"x":1}}}',
    ) as unknown;
    const parsed = parsePlanInputs(hostile)!;
    expect(parsed.targetAmount).toBe("1000000");
    expect(parsed).not.toHaveProperty("polluted");
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.getPrototypeOf(parsed)).toBe(Object.prototype);
  });

  it("does not read inherited properties", () => {
    const child = Object.create({ targetAmount: "123" }) as object;
    expect(parsePlanInputs(child)!.targetAmount).toBe("1000000");
  });

  it("ignores nested objects", () => {
    const parsed = parsePlanInputs({ targetAmount: { $gt: "" }, liquidityNeed: { toString: () => "some" } })!;
    expect(parsed.targetAmount).toBe("1000000");
    expect(parsed.liquidityNeed).toBe("");
  });

  it("returns a fresh object each time", () => {
    const a = parsePlanInputs({})!;
    a.targetAmount = "changed";
    expect(parsePlanInputs({})!.targetAmount).toBe("1000000");
    expect(DEFAULT_PLAN_INPUTS.targetAmount).toBe("1000000");
  });
});

describe("parsePlanName", () => {
  it("trims and accepts 1..80 characters", () => {
    expect(parsePlanName("  House deposit  ")).toBe("House deposit");
    expect(parsePlanName("a".repeat(PLAN_NAME_MAX))).toBe("a".repeat(PLAN_NAME_MAX));
    expect(parsePlanName("ගෙවල් ඉතිරිකිරීම")).toBe("ගෙවල් ඉතිරිකිරීම");
  });

  it("rejects empty, too long and non-string names", () => {
    expect(parsePlanName("")).toBeNull();
    expect(parsePlanName("   ")).toBeNull();
    expect(parsePlanName("a".repeat(PLAN_NAME_MAX + 1))).toBeNull();
    expect(parsePlanName(42)).toBeNull();
    expect(parsePlanName(null)).toBeNull();
    expect(parsePlanName(["x"])).toBeNull();
  });

  it("replaces control characters", () => {
    expect(parsePlanName("a\nb\u0000c")).toBe("a b c");
  });
});

describe("planNumber and limits", () => {
  it("parses stored text numbers", () => {
    expect(planNumber("1,000,000")).toBe(1_000_000);
    expect(planNumber(" 60 ")).toBe(60);
    expect(planNumber("")).toBeNull();
    expect(planNumber("abc")).toBeNull();
  });

  it("exposes the agreed limits", () => {
    expect(PLAN_NAME_MAX).toBe(80);
    expect(PLANS_PER_USER_MAX).toBe(50);
  });
});
