// Fixed deposit arithmetic, and the numeric guards the other calculators share
// with it.
//
// Split out of calculatorTools.ts so that importing a fixed deposit does not
// import a pawning advance, a housing loan and a retirement drawdown with it.
// That is not hypothetical tidiness: the homepage's rate table recomputes in the
// browser as the reader types, and when it reached `fixedDeposit` through
// calculatorTools the whole 22 KB module came along — 13.2 KB of first-load JS on
// a page with under 2 KB of budget left. The bundler keeps a module whole, so the
// only way to import part of one is for that part to be its own module.
//
// calculatorTools.ts re-exports everything below, so nothing that already
// imported it from there had to change.

import { roundToCents } from "./money";

/**
 * Amounts, ages and month counts are never meaningfully negative, and the forms
 * clamp them too — but a stray "-" must still produce a sane number rather than
 * NaN all the way through to the screen.
 */
export function atLeastZero(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Keeps `1 + monthly rate` safely positive so the closed forms in the other
 * calculators cannot divide by zero, whatever a rate field is handed.
 */
export function ratePct(pct: number): number {
  if (!Number.isFinite(pct)) return 0;
  return Math.max(-99, Math.min(1000, pct));
}

/**
 * The monthly rate a Sri Lankan bank actually applies to a deposit or a loan:
 * the quoted annual rate divided by twelve.
 *
 * Deliberately NOT `monthlyRateFromAnnual` from ./calculator, which is the
 * geometric conversion ((1+a)^(1/12)-1) used where the quoted figure is already
 * an AER. Banks here quote a nominal annual rate and divide it by twelve, which
 * is exactly why their published AER column is higher than the headline rate.
 */
export function nominalMonthlyRate(annualRatePct: number): number {
  return ratePct(annualRatePct) / 100 / 12;
}

export interface FixedDepositInputs {
  deposit: number;
  /** The bank's quoted annual rate, not its AER. */
  annualRatePct: number;
  months: number;
  /**
   * `maturity` capitalises each month's interest and pays the lot at the end;
   * `monthly` pays each month's interest out and leaves the principal alone.
   */
  payout: "maturity" | "monthly";
  /** Withholding tax deducted at source each time interest is credited. */
  withholdingTaxPct: number;
}

export interface FixedDepositResult {
  /** Interest before tax, over the whole term. */
  grossInterest: number;
  tax: number;
  netInterest: number;
  /** Principal plus whatever interest stayed in the deposit. */
  totalAtMaturity: number;
  /** Net interest paid out each month; zero on a maturity deposit. */
  monthlyNetPayout: number;
  /**
   * The net return as an annual percentage, so the two payout structures can be
   * compared: compounded (AER after tax) for a maturity deposit, and the simple
   * yield on the cash received for a monthly-payout one, because that interest
   * leaves the deposit and earns nothing further here.
   */
  netEffectiveAnnualPct: number;
}

/**
 * Walks the term month by month rather than using a closed form, because tax is
 * deducted when interest is credited — so on a maturity deposit it is the NET
 * interest that compounds, and a gross-then-tax formula overstates the result.
 */
export function fixedDeposit(inputs: FixedDepositInputs): FixedDepositResult {
  const deposit = atLeastZero(inputs.deposit);
  const months = Math.floor(atLeastZero(inputs.months));
  const r = nominalMonthlyRate(inputs.annualRatePct);
  const taxRate =
    Math.max(0, Math.min(100, Number.isFinite(inputs.withholdingTaxPct) ? inputs.withholdingTaxPct : 0)) / 100;

  let balance = deposit;
  let gross = 0;
  let tax = 0;

  for (let month = 0; month < months; month++) {
    // A monthly-payout deposit never grows, so its interest is always on the principal.
    const interest = (inputs.payout === "maturity" ? balance : deposit) * r;
    const monthTax = interest * taxRate;
    gross += interest;
    tax += monthTax;
    if (inputs.payout === "maturity") balance += interest - monthTax;
  }

  const netInterest = gross - tax;
  const monthlyNetPayout = inputs.payout === "monthly" && months > 0 ? netInterest / months : 0;

  let netEffectiveAnnualPct = 0;
  if (deposit > 0 && months > 0) {
    netEffectiveAnnualPct =
      inputs.payout === "maturity"
        ? (Math.pow(balance / deposit, 12 / months) - 1) * 100
        : ((monthlyNetPayout * 12) / deposit) * 100;
  }

  return {
    grossInterest: roundToCents(gross),
    tax: roundToCents(tax),
    netInterest: roundToCents(netInterest),
    totalAtMaturity: roundToCents(inputs.payout === "maturity" ? balance : deposit),
    monthlyNetPayout: roundToCents(monthlyNetPayout),
    netEffectiveAnnualPct: roundToCents(netEffectiveAnnualPct),
  };
}
