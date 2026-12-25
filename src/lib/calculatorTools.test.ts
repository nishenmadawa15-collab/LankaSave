import { describe, it, expect } from "vitest";
import {
  drawdownRequirement,
  emergencyFund,
  fixedDeposit,
  housingLoan,
  pawning,
  retirement,
  retirementSeries,
  savingsGrowth,
  type RetirementInputs,
} from "@/lib/calculatorTools";

describe("emergencyFund", () => {
  const base = { monthlyEssentials: 50_000, monthsOfCover: 6, currentSavings: 120_000, monthlySaving: 20_000 };

  it("targets the chosen months of essentials and reports the gap", () => {
    const r = emergencyFund(base);
    expect(r.targetFund).toBe(300_000);
    expect(r.shortfall).toBe(180_000);
    expect(r.monthsCovered).toBe(2.4);
    expect(r.funded).toBe(false);
    expect(r.monthsToFund).toBe(9);
  });

  it("rounds the time to fund up to a whole month", () => {
    // 180,000 / 17,000 = 10.59 months — the fund is only complete in month 11.
    expect(emergencyFund({ ...base, monthlySaving: 17_000 }).monthsToFund).toBe(11);
  });

  it("reports a funded fund rather than a negative gap", () => {
    const r = emergencyFund({ ...base, currentSavings: 400_000 });
    expect(r.shortfall).toBe(0);
    expect(r.funded).toBe(true);
    expect(r.monthsToFund).toBe(0);
    expect(r.monthsCovered).toBe(8);
  });

  it("never closes the gap when nothing is being saved", () => {
    expect(emergencyFund({ ...base, monthlySaving: 0 }).monthsToFund).toBeNull();
    expect(emergencyFund({ ...base, monthlySaving: -5_000 }).monthsToFund).toBeNull();
  });

  it("reads part months of cover as whole months", () => {
    expect(emergencyFund({ ...base, monthsOfCover: 3.7 }).targetFund).toBe(150_000);
  });

  it("treats negative input as zero instead of returning nonsense", () => {
    const r = emergencyFund({
      monthlyEssentials: -50_000,
      monthsOfCover: -6,
      currentSavings: -1_000,
      monthlySaving: -20_000,
    });
    expect(r).toEqual({ targetFund: 0, shortfall: 0, monthsCovered: 0, funded: true, monthsToFund: 0 });
  });

  it("survives zero essentials without dividing by zero", () => {
    const r = emergencyFund({ ...base, monthlyEssentials: 0 });
    expect(r.monthsCovered).toBe(0);
    expect(r.targetFund).toBe(0);
    expect(r.funded).toBe(true);
  });

  it("rounds the target to cents", () => {
    // 33,333.33 × 3 = 99,999.99 exactly; the float product is 99,999.98999999999.
    expect(emergencyFund({ ...base, monthlyEssentials: 33_333.33, monthsOfCover: 3 }).targetFund).toBe(99_999.99);
  });
});

/** Independent reference: draw the pot down month by month and report what is left. */
function drain(
  pot: number,
  firstPayment: number,
  months: number,
  annualReturnPct: number,
  annualInflationPct: number
): number {
  const r = Math.pow(1 + annualReturnPct / 100, 1 / 12) - 1;
  const g = Math.pow(1 + annualInflationPct / 100, 1 / 12) - 1;
  let balance = pot;
  let payment = firstPayment;
  for (let i = 0; i < months; i++) {
    balance = balance * (1 + r) - payment;
    payment *= 1 + g;
  }
  return balance;
}

describe("drawdownRequirement", () => {
  const cases: Array<[number, number, number, number]> = [
    [100_000, 240, 8, 6],
    [75_000, 300, 10, 4.5],
    [120_000, 180, 6, 6], // return and inflation equal — the cancelling branch
    [50_000, 120, 0, 0], // no return, no inflation
    [200_000, 60, 4, 9], // inflation above the return: the pot has to be bigger
    [60_000, 1, 8, 6],
  ];
  it.each(cases)("pays %d for %d months at %d%% with %d%% inflation and ends at zero", (payment, n, ret, infl) => {
    const pot = drawdownRequirement(payment, n, ret, infl);
    expect(pot).toBeGreaterThan(0);
    // Cents of rounding in `pot`, compounded over the term, is the whole tolerance.
    expect(Math.abs(drain(pot, payment, n, ret, infl))).toBeLessThan(0.1);
  });

  it("needs exactly the payments when nothing grows", () => {
    expect(drawdownRequirement(50_000, 120, 0, 0)).toBe(6_000_000);
  });

  it("matches the plain annuity formula when there is no inflation", () => {
    const r = Math.pow(1.08, 1 / 12) - 1;
    const expected = (100_000 * (1 - Math.pow(1 + r, -240))) / r;
    expect(drawdownRequirement(100_000, 240, 8, 0)).toBeCloseTo(expected, 2);
  });

  it("needs a bigger pot the longer the income has to last", () => {
    expect(drawdownRequirement(100_000, 300, 8, 6)).toBeGreaterThan(drawdownRequirement(100_000, 240, 8, 6));
  });

  it("needs nothing for no months or no income", () => {
    expect(drawdownRequirement(100_000, 0, 8, 6)).toBe(0);
    expect(drawdownRequirement(0, 240, 8, 6)).toBe(0);
    expect(drawdownRequirement(-100_000, 240, 8, 6)).toBe(0);
    expect(drawdownRequirement(100_000, -240, 8, 6)).toBe(0);
  });
});

describe("retirement", () => {
  const base: RetirementInputs = {
    currentAge: 30,
    retirementAge: 60,
    currentSavings: 500_000,
    monthlyContribution: 25_000,
    annualReturnPct: 8,
    desiredMonthlyIncome: 100_000,
    annualInflationPct: 6,
    retirementYears: 20,
  };

  it("grows the pot to the retirement date and inflates the income to meet it", () => {
    const r = retirement(base);
    expect(r.monthsToRetirement).toBe(360);
    // 100,000 a month in today's rupees, 30 years of 6% inflation away.
    expect(r.firstMonthlyWithdrawal).toBeCloseTo(100_000 * Math.pow(1.06, 30), 2);
    // The pot pays that rising income for 20 years and lands at zero.
    expect(Math.abs(drain(r.requiredPot, r.firstMonthlyWithdrawal, 240, 8, 6))).toBeLessThan(1);
    expect(r.projectedPot).toBeGreaterThan(0);
    expect(r.gap).toBe(Math.max(0, Math.round((r.requiredPot - r.projectedPot) * 100) / 100));
  });

  it("asks for a contribution that actually reaches the required pot", () => {
    const r = retirement(base);
    expect(r.onTrack).toBe(false);
    expect(r.gap).toBeGreaterThan(0);
    expect(Number.isInteger(r.requiredContribution)).toBe(true);
    const fixed = retirement({ ...base, monthlyContribution: r.requiredContribution });
    expect(fixed.onTrack).toBe(true);
    expect(fixed.gap).toBe(0);
    // And not more than it has to: a rupee less a month no longer gets there.
    expect(retirement({ ...base, monthlyContribution: r.requiredContribution - 1 }).onTrack).toBe(false);
  });

  it("is on track when the projected pot already covers the required one", () => {
    const r = retirement({ ...base, currentSavings: 50_000_000, desiredMonthlyIncome: 50_000 });
    expect(r.onTrack).toBe(true);
    expect(r.gap).toBe(0);
    expect(r.requiredContribution).toBe(0);
  });

  it("needs no pot at all without a target income", () => {
    const r = retirement({ ...base, desiredMonthlyIncome: 0 });
    expect(r.requiredPot).toBe(0);
    expect(r.firstMonthlyWithdrawal).toBe(0);
    expect(r.onTrack).toBe(true);
    expect(r.requiredContribution).toBe(0);
  });

  it("keeps the income in today's rupees when there is no inflation", () => {
    const r = retirement({ ...base, annualInflationPct: 0 });
    expect(r.firstMonthlyWithdrawal).toBe(100_000);
  });

  it("stops saving once the retirement age has passed", () => {
    const r = retirement({ ...base, currentAge: 65 });
    expect(r.monthsToRetirement).toBe(0);
    expect(r.projectedPot).toBe(500_000);
    // Nothing can be contributed over zero months, so the pot cannot be reached.
    expect(r.requiredContribution).toBe(Infinity);
    expect(r.onTrack).toBe(false);
  });

  it("works with no growth and no inflation at all", () => {
    const r = retirement({
      ...base,
      annualReturnPct: 0,
      annualInflationPct: 0,
      currentSavings: 0,
      monthlyContribution: 10_000,
    });
    expect(r.projectedPot).toBe(3_600_000); // 10,000 × 360
    expect(r.requiredPot).toBe(24_000_000); // 100,000 × 240
    expect(r.gap).toBe(20_400_000);
    expect(r.requiredContribution).toBe(Math.ceil(24_000_000 / 360));
  });

  it("returns finite numbers for negative and absurd input", () => {
    const r = retirement({
      currentAge: -30,
      retirementAge: -60,
      currentSavings: -500_000,
      monthlyContribution: -25_000,
      annualReturnPct: -500,
      desiredMonthlyIncome: -100_000,
      annualInflationPct: Number.NaN,
      retirementYears: -20,
    });
    expect(r.monthsToRetirement).toBe(0);
    expect(r.projectedPot).toBe(0);
    expect(r.requiredPot).toBe(0);
    expect(r.firstMonthlyWithdrawal).toBe(0);
    expect(r.gap).toBe(0);
    expect(r.requiredContribution).toBe(0);
  });
});

describe("retirementSeries", () => {
  const base: RetirementInputs = {
    currentAge: 30,
    retirementAge: 60,
    currentSavings: 500_000,
    monthlyContribution: 25_000,
    annualReturnPct: 8,
    desiredMonthlyIncome: 100_000,
    annualInflationPct: 6,
    retirementYears: 20,
  };

  it("runs from today to the final withdrawal", () => {
    const s = retirementSeries(base);
    expect(s.retirementMonth).toBe(360);
    expect(s.points).toHaveLength(360 + 240 + 1);
    expect(s.points[0]).toEqual({ month: 0, pot: 500_000, needed: retirement(base).requiredPot });
    expect(s.points[s.points.length - 1].month).toBe(600);
  });

  it("agrees with retirement() at the retirement date", () => {
    const r = retirement(base);
    const s = retirementSeries(base);
    expect(s.points[s.retirementMonth].pot).toBe(r.projectedPot);
    expect(s.points[s.retirementMonth].needed).toBe(r.requiredPot);
  });

  it("takes the first withdrawal in the month after the retirement date", () => {
    const r = retirement(base);
    const s = retirementSeries(base);
    const monthlyRate = Math.pow(1.08, 1 / 12) - 1;
    expect(s.points[s.retirementMonth + 1].needed).toBeCloseTo(
      r.requiredPot * (1 + monthlyRate) - r.firstMonthlyWithdrawal,
      2
    );
  });

  it("drains the pot it needs to zero on the final withdrawal, as the month-by-month reference does", () => {
    const r = retirement(base);
    const s = retirementSeries(base);
    const last = s.points[s.points.length - 1];
    expect(last.needed).toBeLessThan(1);
    // The same answer the independent reference gives for the same drawdown.
    expect(drain(r.requiredPot, r.firstMonthlyWithdrawal, 240, 8, 6)).toBeCloseTo(0, 0);
    // And at a month part-way through, what is left still buys the payments left.
    const halfway = s.points[s.retirementMonth + 120];
    const nextPayment = r.firstMonthlyWithdrawal * Math.pow(1.06, 120 / 12);
    expect(halfway.needed).toBeCloseTo(drawdownRequirement(nextPayment, 120, 8, 6), 0);
  });

  it("holds a short pot at zero and says which month it ran out", () => {
    const s = retirementSeries(base);
    expect(retirement(base).onTrack).toBe(false);
    expect(s.exhaustedMonth).not.toBeNull();
    expect(s.exhaustedMonth!).toBeGreaterThan(s.retirementMonth);
    expect(s.exhaustedMonth!).toBeLessThan(600);
    // Zero from the month it runs out onwards — never negative, never growing again.
    for (const p of s.points.slice(s.exhaustedMonth!)) expect(p.pot).toBe(0);
    expect(Math.min(...s.points.map((p) => p.pot))).toBe(0);
  });

  it("lasts the whole drawdown once the contribution is enough", () => {
    const fixed = { ...base, monthlyContribution: retirement(base).requiredContribution };
    const s = retirementSeries(fixed);
    expect(retirement(fixed).onTrack).toBe(true);
    expect(s.exhaustedMonth).toBeNull();
    expect(s.points[s.points.length - 1].pot).toBeLessThan(retirement(fixed).firstMonthlyWithdrawal);
  });

  it("is a drawdown alone once the retirement age has passed", () => {
    const s = retirementSeries({ ...base, currentAge: 65 });
    expect(s.retirementMonth).toBe(0);
    expect(s.points[0].pot).toBe(500_000);
    expect(s.points).toHaveLength(241);
  });

  it("returns a single point for absurd input rather than NaN", () => {
    const s = retirementSeries({
      currentAge: -30,
      retirementAge: -60,
      currentSavings: Number.NaN,
      monthlyContribution: -25_000,
      annualReturnPct: Number.NaN,
      desiredMonthlyIncome: -100_000,
      annualInflationPct: Number.NaN,
      retirementYears: -20,
    });
    expect(s.points).toEqual([{ month: 0, pot: 0, needed: 0 }]);
    expect(s.exhaustedMonth).toBeNull();
  });
});

describe("pawning", () => {
  const base = { sovereigns: 1.5, advancePerSovereign: 100_000, monthlyInterestPct: 1.75, months: 6 };

  it("prices the advance, the monthly interest and the redemption", () => {
    const r = pawning(base);
    expect(r.advance).toBe(150_000);
    expect(r.monthlyInterest).toBe(2_625);
    expect(r.totalInterest).toBe(15_750);
    expect(r.totalRepayment).toBe(165_750);
  });

  it("quotes the yearly cost both ways", () => {
    const r = pawning(base);
    expect(r.annualSimpleRatePct).toBe(21);
    expect(r.effectiveAnnualRatePct).toBeCloseTo((Math.pow(1.0175, 12) - 1) * 100, 2);
    // Letting it compound always costs more than paying it monthly.
    expect(r.effectiveAnnualRatePct).toBeGreaterThan(r.annualSimpleRatePct);
  });

  it("owes more when the interest is left to roll up than when it is serviced", () => {
    const r = pawning(base);
    expect(r.rolledUpRepayment).toBeCloseTo(150_000 * Math.pow(1.0175, 6), 2);
    expect(r.rolledUpRepayment).toBeGreaterThan(r.totalRepayment);
  });

  it("charges nothing at a zero rate", () => {
    const r = pawning({ ...base, monthlyInterestPct: 0 });
    expect(r.monthlyInterest).toBe(0);
    expect(r.totalInterest).toBe(0);
    expect(r.totalRepayment).toBe(150_000);
    expect(r.rolledUpRepayment).toBe(150_000);
    expect(r.annualSimpleRatePct).toBe(0);
    expect(r.effectiveAnnualRatePct).toBe(0);
  });

  it("charges nothing over a zero-month term", () => {
    const r = pawning({ ...base, months: 0 });
    expect(r.totalInterest).toBe(0);
    expect(r.totalRepayment).toBe(150_000);
    expect(r.rolledUpRepayment).toBe(150_000);
    // The monthly cost is still worth showing: it is what each month would add.
    expect(r.monthlyInterest).toBe(2_625);
  });

  it("reads part months as whole months", () => {
    expect(pawning({ ...base, months: 6.9 }).totalInterest).toBe(15_750);
  });

  it("clears float drift out of the advance", () => {
    // 0.333 × 100,000 is 33,300.000000000004 in binary floating point.
    expect(pawning({ ...base, sovereigns: 0.333 }).advance).toBe(33_300);
  });

  it("treats negative input as zero instead of paying the borrower", () => {
    const r = pawning({ sovereigns: -1.5, advancePerSovereign: -100_000, monthlyInterestPct: -5, months: -6 });
    expect(r.advance).toBe(0);
    expect(r.monthlyInterest).toBe(0);
    expect(r.totalRepayment).toBe(0);
    expect(r.rolledUpRepayment).toBe(0);
    expect(r.annualSimpleRatePct).toBe(0);
  });
});

describe("fixedDeposit", () => {
  const base = { deposit: 1_000_000, annualRatePct: 12, months: 12, payout: "monthly" as const, withholdingTaxPct: 10 };

  it("pays a monthly-payout deposit one twelfth of the annual rate, less tax", () => {
    const r = fixedDeposit(base);
    // 1,000,000 × 12% ÷ 12 = 10,000 a month gross; 10% withheld leaves 9,000.
    expect(r.monthlyNetPayout).toBe(9_000);
    expect(r.grossInterest).toBe(120_000);
    expect(r.tax).toBe(12_000);
    expect(r.netInterest).toBe(108_000);
    // The principal is untouched: nothing compounds, so the net yield is the flat 10.8%.
    expect(r.totalAtMaturity).toBe(1_000_000);
    expect(r.netEffectiveAnnualPct).toBe(10.8);
  });

  it("pays simple interest on a maturity deposit, taxed once at the end", () => {
    const r = fixedDeposit({ ...base, payout: "maturity" });
    // 1,000,000 × 12% for one year is 120,000; 10% withheld leaves 108,000.
    expect(r.grossInterest).toBe(120_000);
    expect(r.netInterest).toBe(108_000);
    expect(r.totalAtMaturity).toBe(1_108_000);
    expect(r.monthlyNetPayout).toBe(0);
    expect(r.netEffectiveAnnualPct).toBe(10.8);
  });

  // [bank, months, listed rate, the AER printed beside it], read 2026-12-25.
  it.each([
    ["People's Bank", 3, 7.5, 7.71],
    ["People's Bank", 12, 8.75, 8.75],
    ["People's Bank", 24, 9.5, 9.09],
    ["People's Bank", 60, 11, 9.16],
    ["Seylan", 60, 12.5, 10.2],
    ["NSB", 60, 9.75, 8.27],
  ])("reproduces the AER %s publishes for %i months at %f%%", (_bank, months, annualRatePct, aer) => {
    const r = fixedDeposit({ deposit: 1_000_000, annualRatePct, months, payout: "maturity", withholdingTaxPct: 0 });
    expect(r.netEffectiveAnnualPct).toBeCloseTo(aer, 2);
  });

  it("charges no tax at a zero rate", () => {
    const r = fixedDeposit({ ...base, payout: "maturity", withholdingTaxPct: 0 });
    expect(r.tax).toBe(0);
    expect(r.netInterest).toBe(r.grossInterest);
    expect(r.netInterest).toBe(120_000);
  });

  it("returns zeros for a term of no months rather than dividing by it", () => {
    const r = fixedDeposit({ ...base, months: 0 });
    expect(r.grossInterest).toBe(0);
    expect(r.monthlyNetPayout).toBe(0);
    expect(r.netEffectiveAnnualPct).toBe(0);
    expect(r.totalAtMaturity).toBe(1_000_000);
  });

  it("treats negative input as zero instead of paying the bank", () => {
    const r = fixedDeposit({ deposit: -5, annualRatePct: 12, months: -3, payout: "maturity", withholdingTaxPct: -10 });
    expect(r.grossInterest).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.totalAtMaturity).toBe(0);
  });
});

/** The rounding the result objects apply, so a derived expectation matches theirs. */
function roundTrip(amount: number): number {
  return Math.round(amount * 100) / 100;
}

describe("housingLoan", () => {
  const base = { amount: 10_000_000, annualRatePct: 12, months: 240 };

  it("works out the standard EMI", () => {
    const r = housingLoan(base);
    // 10m at 12% over 20 years: the textbook annuity payment.
    expect(r.monthlyInstalment).toBeCloseTo(110_108.6, 1);
    // Both totals come off the unrounded instalment, so they sit a rupee either
    // side of 240 × the displayed figure rather than exactly on it.
    expect(r.totalRepayment).toBeCloseTo(r.monthlyInstalment * 240, -1);
    expect(r.totalInterest).toBe(roundTrip(r.totalRepayment - 10_000_000));
  });

  it("splits the first instalment mostly into interest", () => {
    const r = housingLoan(base);
    // 10m × 1% = 100,000 of the first 110,108 goes to the bank, not the balance.
    expect(r.firstPaymentInterest).toBe(100_000);
    expect(r.firstPaymentPrincipal).toBeCloseTo(10_108.6, 1);
    expect(roundTrip(r.firstPaymentInterest + r.firstPaymentPrincipal)).toBe(r.monthlyInstalment);
  });

  it("splits the principal evenly at a zero rate", () => {
    const r = housingLoan({ ...base, annualRatePct: 0 });
    expect(r.monthlyInstalment).toBeCloseTo(41_666.67, 2);
    expect(r.totalInterest).toBe(0);
    expect(r.firstPaymentInterest).toBe(0);
  });

  it("returns zeros for no loan and for no term", () => {
    expect(housingLoan({ ...base, amount: 0 }).monthlyInstalment).toBe(0);
    expect(housingLoan({ ...base, months: 0 }).totalRepayment).toBe(0);
  });
});

describe("savingsGrowth", () => {
  const base = {
    startingAmount: 100_000,
    monthlyContribution: 10_000,
    years: 10,
    annualReturnPct: 12,
    annualInflationPct: 6,
  };

  it("separates what was paid in from what it grew to", () => {
    const r = savingsGrowth(base);
    expect(r.months).toBe(120);
    // 100,000 plus 120 payments of 10,000.
    expect(r.contributed).toBe(1_300_000);
    expect(r.nominalValue).toBeGreaterThan(r.contributed);
    expect(r.nominalGain).toBeCloseTo(r.nominalValue - r.contributed, 2);
  });

  it("reports a real value below the nominal one whenever prices rise", () => {
    const r = savingsGrowth(base);
    expect(r.realValue).toBeLessThan(r.nominalValue);
    // Ten years at 6% roughly halves what a rupee buys: 1.06^10 ≈ 1.7908.
    expect(r.realValue).toBeCloseTo(r.nominalValue / Math.pow(1.06, 10), 2);
  });

  it("leaves the real value equal to the nominal one when inflation is zero", () => {
    const r = savingsGrowth({ ...base, annualInflationPct: 0 });
    expect(r.realValue).toBe(r.nominalValue);
    expect(r.realAnnualReturnPct).toBeCloseTo(12, 10);
  });

  it("combines return and inflation instead of subtracting them", () => {
    // The shortcut 25 - 20 says 5%. The truth is 1.25/1.20 - 1 = 4.1666…%.
    const r = savingsGrowth({ ...base, annualReturnPct: 25, annualInflationPct: 20 });
    expect(r.realAnnualReturnPct).toBeCloseTo(4.166_666_7, 6);
    expect(r.realAnnualReturnPct).not.toBeCloseTo(5, 2);
  });

  it("says so when inflation outruns the return", () => {
    const r = savingsGrowth({ ...base, annualReturnPct: 4, annualInflationPct: 15 });
    expect(r.losesPurchasingPower).toBe(true);
    expect(r.realGain).toBeLessThan(0);
    expect(r.realAnnualReturnPct).toBeLessThan(0);
    // The nominal number still grows, which is the whole reason both are shown.
    expect(r.nominalValue).toBeGreaterThan(r.contributed);
  });

  it("adds nothing but the contributions at a zero return", () => {
    const r = savingsGrowth({ ...base, annualReturnPct: 0, annualInflationPct: 0 });
    expect(r.nominalValue).toBe(1_300_000);
    expect(r.nominalGain).toBe(0);
    expect(r.realGain).toBe(0);
    expect(r.losesPurchasingPower).toBe(false);
  });

  it("handles a negative return, which some listed funds publish", () => {
    const r = savingsGrowth({ ...base, annualReturnPct: -8 });
    expect(r.nominalValue).toBeLessThan(r.contributed);
    expect(r.nominalGain).toBeLessThan(0);
    expect(r.losesPurchasingPower).toBe(true);
    expect(Number.isFinite(r.nominalValue)).toBe(true);
  });

  it("returns the starting amount untouched for no time at all", () => {
    const r = savingsGrowth({ ...base, years: 0 });
    expect(r.months).toBe(0);
    expect(r.contributed).toBe(100_000);
    expect(r.nominalValue).toBe(100_000);
    expect(r.realValue).toBe(100_000);
    expect(r.realGain).toBe(0);
  });

  it("treats part years as whole months on both sides of the comparison", () => {
    const r = savingsGrowth({ ...base, years: 1.5 });
    expect(r.months).toBe(18);
    // Discounted over the same 18 months the growth used, not over two years.
    expect(r.realValue).toBeCloseTo(r.nominalValue / Math.pow(1.06, 18 / 12), 2);
  });

  it("clamps rubbish rather than letting NaN reach the screen", () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      const r = savingsGrowth({
        startingAmount: bad,
        monthlyContribution: bad,
        years: bad,
        annualReturnPct: bad,
        annualInflationPct: bad,
      });
      expect(Number.isFinite(r.nominalValue)).toBe(true);
      expect(Number.isFinite(r.realValue)).toBe(true);
      expect(Number.isFinite(r.realAnnualReturnPct)).toBe(true);
    }
    // A negative inflation figure is clamped, not honoured: see the note on the
    // function. The money must not appear to grow because prices fell.
    const deflation = savingsGrowth({ ...base, annualInflationPct: -5 });
    expect(deflation.realValue).toBe(deflation.nominalValue);
  });
});
