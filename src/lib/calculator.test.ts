import { describe, it, expect } from "vitest";
import {
  calculate,
  formatLKR,
  formatMonthsAsYears,
  futureValue,
  monthlyRateFromAnnual,
  monthsToReachTarget,
  requiredMonthlyContribution,
  roundToCents,
} from "@/lib/calculator";

/** Independent reference: month-end contributions, monthly-equivalent compounding, full precision. */
function iterate(start: number, contribution: number, annualPct: number, months: number): number {
  const r = Math.pow(1 + annualPct / 100, 1 / 12) - 1;
  let balance = start;
  for (let m = 0; m < months; m++) balance = balance * (1 + r) + contribution;
  return balance;
}

describe("futureValue vs iterative accumulation", () => {
  const cases: Array<[number, number, number, number]> = [
    [0, 10_000, 8, 78],
    [0, 5_000, 10, 121],
    [250_000, 12_500, 6.5, 36],
    [1_000_000, 0, 12, 24],
    [50_000, 3_000, -5, 60],
    [0, 7_777.77, 0, 45],
    [123_456.78, 9_876.54, 11.25, 240],
  ];
  it.each(cases)("start %d, contrib %d, %d%%, %d months", (start, contrib, rate, n) => {
    expect(Math.abs(futureValue(start, contrib, rate, n) - iterate(start, contrib, rate, n))).toBeLessThanOrEqual(0.01);
  });

  it("returns the starting balance when months <= 0", () => {
    expect(futureValue(5_000, 1_000, 8, 0)).toBe(5_000);
    expect(futureValue(5_000, 1_000, 8, -3)).toBe(5_000);
  });

  it("is linear at a zero rate", () => {
    expect(futureValue(1_000, 500, 0, 10)).toBe(6_000);
  });

  it("shrinks with a negative return and no contributions", () => {
    expect(futureValue(100_000, 0, -10, 12)).toBeCloseTo(90_000, 2);
  });
});

describe("spec section 3 salary example (LKR 1,000,000 target, no starting balance)", () => {
  const table: Array<[number, [string, string, string]]> = [
    [5_000, ["16y 8m", "10y 9m", "10y 1m"]],
    [9_000, ["9y 4m", "7y 1m", "6y 8m"]],
    [10_000, ["8y 4m", "6y 6m", "6y 2m"]],
    [15_000, ["5y 7m", "4y 8m", "4y 6m"]],
  ];
  const rates = [0, 8, 10];
  for (const [monthly, expected] of table) {
    rates.forEach((rate, i) => {
      it(`LKR ${monthly}/month at ${rate}% takes ${expected[i]}`, () => {
        const months = monthsToReachTarget(1_000_000, 0, monthly, rate);
        expect(months).not.toBeNull();
        expect(formatMonthsAsYears(months!)).toBe(expected[i]);
        // Cross-check against the independent iteration: first month reaching the target.
        expect(iterate(0, monthly, rate, months!)).toBeGreaterThanOrEqual(1_000_000 - 0.01);
        expect(iterate(0, monthly, rate, months! - 1)).toBeLessThan(1_000_000);
      });
    });
  }

  it("LKR 10,000 at 8% first exceeds the target in month 78 at ~LKR 1,008,898", () => {
    expect(monthsToReachTarget(1_000_000, 0, 10_000, 8)).toBe(78);
    const r = calculate({
      targetAmount: 1_000_000,
      startingBalance: 0,
      months: 78,
      monthlyContribution: 10_000,
      annualReturnPct: 8,
    });
    expect(Math.round(r.projectedBalance)).toBe(1_008_898);
    expect(r.contributed).toBe(780_000);
    expect(Math.round(r.modeledGrowth)).toBe(228_898);
  });

  it("LKR 1,000,000 in five years at 8% needs ~LKR 13,710/month", () => {
    // Exact value is 13,709.02; the spec quotes the whole-rupee amount that actually reaches the target.
    const required = requiredMonthlyContribution(1_000_000, 0, 8, 60);
    expect(required).toBeCloseTo(13_709.02, 2);
    expect(Math.ceil(required)).toBe(13_710);
  });

  it("9,000 -> 15,000 at 8% shortens by 29 months; 8% -> 10% at 9,000 by 5 months", () => {
    const m9at8 = monthsToReachTarget(1_000_000, 0, 9_000, 8)!;
    expect(m9at8 - monthsToReachTarget(1_000_000, 0, 15_000, 8)!).toBe(29);
    expect(m9at8 - monthsToReachTarget(1_000_000, 0, 9_000, 10)!).toBe(5);
  });
});

describe("edge cases", () => {
  it("starting balance already at or above the target", () => {
    expect(requiredMonthlyContribution(100_000, 100_000, 8, 12)).toBe(0);
    expect(requiredMonthlyContribution(100_000, 150_000, 0, 12)).toBe(0);
    expect(monthsToReachTarget(100_000, 100_000, 0, 8)).toBe(0);
    expect(monthsToReachTarget(100_000, 150_000, 1_000, -5)).toBe(0);
  });

  it("clamps the required contribution to zero when growth alone reaches the target", () => {
    expect(requiredMonthlyContribution(110_000, 100_000, 12, 24)).toBe(0);
  });

  it("zero contribution with no growth is unreachable", () => {
    expect(monthsToReachTarget(100_000, 0, 0, 0)).toBeNull();
    expect(monthsToReachTarget(100_000, 50_000, 0, 0)).toBeNull();
    expect(monthsToReachTarget(100_000, 50_000, 0, -3)).toBeNull();
  });

  it("zero contribution can still be reached through growth", () => {
    const m = monthsToReachTarget(100_000, 50_000, 0, 8)!;
    expect(iterate(50_000, 0, 8, m)).toBeGreaterThanOrEqual(100_000 - 0.01);
    expect(iterate(50_000, 0, 8, m - 1)).toBeLessThan(100_000);
  });

  it("negative return still reaches the target with large enough contributions", () => {
    const m = monthsToReachTarget(100_000, 0, 10_000, -10)!;
    expect(m).toBeGreaterThan(10);
    expect(iterate(0, 10_000, -10, m)).toBeGreaterThanOrEqual(100_000 - 0.01);
    expect(iterate(0, 10_000, -10, m - 1)).toBeLessThan(100_000);
  });

  it("months <= 0 (infeasible deadline)", () => {
    expect(requiredMonthlyContribution(100_000, 0, 8, 0)).toBe(Infinity);
    expect(requiredMonthlyContribution(100_000, 0, 8, -1)).toBe(Infinity);
    expect(requiredMonthlyContribution(100_000, 200_000, 8, 0)).toBe(0);
  });

  it("zero-rate required contribution", () => {
    expect(requiredMonthlyContribution(120_000, 0, 0, 12)).toBe(10_000);
  });

  it("monthlyRateFromAnnual is the monthly-equivalent rate", () => {
    expect(Math.pow(1 + monthlyRateFromAnnual(8), 12)).toBeCloseTo(1.08, 12);
    expect(monthlyRateFromAnnual(0)).toBe(0);
  });
});

describe("requiredMonthlyContribution round-trips", () => {
  const cases: Array<[number, number, number, number]> = [
    [1_000_000, 0, 8, 60],
    [1_000_000, 0, 0, 60],
    [2_500_000, 300_000, 10, 120],
    [500_000, 20_000, -4, 36],
    [750_000, 100_000, 12.5, 18],
  ];
  it.each(cases)("target %d, start %d, %d%%, %d months", (target, start, rate, n) => {
    const required = requiredMonthlyContribution(target, start, rate, n);
    // `required` is rounded to the cent, so the result can drift by up to half a cent per
    // contribution (compounded); allow exactly that much.
    const tolerance = 0.01 + 0.005 * n * Math.max(1, Math.pow(1 + rate / 100, n / 12));
    expect(Math.abs(iterate(start, required, rate, n) - target)).toBeLessThanOrEqual(tolerance);
    expect(Math.abs(futureValue(start, required, rate, n) - target)).toBeLessThanOrEqual(tolerance);
  });
});

describe("calculate()", () => {
  it("is on track when the projected balance meets the target", () => {
    const r = calculate({
      targetAmount: 1_000_000,
      startingBalance: 0,
      months: 60,
      monthlyContribution: 14_000,
      annualReturnPct: 8,
    });
    expect(r.onTrack).toBe(true);
    expect(r.modeledGrowth).toBeGreaterThan(0);
    expect(r.requiredContribution).toBe(requiredMonthlyContribution(1_000_000, 0, 8, 60));
  });

  it("is off track below the target", () => {
    const r = calculate({
      targetAmount: 1_000_000,
      startingBalance: 0,
      months: 60,
      monthlyContribution: 13_000,
      annualReturnPct: 8,
    });
    expect(r.onTrack).toBe(false);
    expect(r.monthsToTarget).toBeGreaterThan(60);
  });

  it("has zero modeled growth at 0% and negative growth at a negative return", () => {
    const zero = calculate({
      targetAmount: 100_000,
      startingBalance: 10_000,
      months: 12,
      monthlyContribution: 5_000,
      annualReturnPct: 0,
    });
    expect(zero.modeledGrowth).toBe(0);
    expect(zero.projectedBalance).toBe(70_000);
    expect(zero.contributed).toBe(70_000);

    const neg = calculate({
      targetAmount: 100_000,
      startingBalance: 10_000,
      months: 12,
      monthlyContribution: 5_000,
      annualReturnPct: -6,
    });
    expect(neg.modeledGrowth).toBeLessThan(0);
    expect(neg.projectedBalance - neg.modeledGrowth).toBeCloseTo(neg.contributed, 2);
  });
});

describe("formatting", () => {
  it("roundToCents", () => {
    expect(roundToCents(1.005)).toBe(1.01);
    expect(roundToCents(0.1 + 0.2)).toBe(0.3);
    expect(roundToCents(1234.5678)).toBe(1234.57);
    expect(roundToCents(-2.344)).toBe(-2.34);
  });

  it("formatMonthsAsYears", () => {
    expect(formatMonthsAsYears(200)).toBe("16y 8m");
    expect(formatMonthsAsYears(24)).toBe("2 years");
    expect(formatMonthsAsYears(12)).toBe("1 year");
    expect(formatMonthsAsYears(1)).toBe("1 month");
    expect(formatMonthsAsYears(7)).toBe("7 months");
  });

  it("formatLKR", () => {
    const s = formatLKR(1234567.891);
    expect(s).toMatch(/1,234,567\.89/);
    expect(s).toMatch(/Rs|LKR|රු/);
    expect(formatLKR(Infinity)).toBe("—");
    expect(formatLKR(-Infinity)).toBe("—");
    expect(formatLKR(NaN)).toBe("—");
  });
});
