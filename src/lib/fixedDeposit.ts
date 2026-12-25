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
 * an AER.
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
   * `maturity` pays simple interest for the whole term in one go at the end;
   * `monthly` pays each month's interest out. Neither compounds within the term.
   */
  payout: "maturity" | "monthly";
  /** Withholding tax deducted at source when the interest is paid. */
  withholdingTaxPct: number;
}

export interface FixedDepositResult {
  /** Interest before tax, over the whole term. */
  grossInterest: number;
  tax: number;
  netInterest: number;
  /** What the bank hands back at the end: the principal, plus the interest if it was not paid out. */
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
 * Simple interest on the principal, for both payout structures.
 *
 * That is the basis banks here quote a maturity rate on, and their own published
 * AERs prove it: on 2026-12-25 People's Bank listed 24 months at 9.50% with an
 * AER of 9.09%, which is (1 + 0.095 × 2)^(1/2) − 1. Seylan and NSB agree. Until
 * that day this capitalised every month, and so overstated what a deposit pays.
 */
export function fixedDeposit(inputs: FixedDepositInputs): FixedDepositResult {
  const deposit = atLeastZero(inputs.deposit);
  const months = Math.floor(atLeastZero(inputs.months));
  const taxRate =
    Math.max(0, Math.min(100, Number.isFinite(inputs.withholdingTaxPct) ? inputs.withholdingTaxPct : 0)) / 100;

  const gross = deposit * nominalMonthlyRate(inputs.annualRatePct) * months;
  const tax = gross * taxRate;
  const netInterest = gross - tax;
  const monthlyNetPayout = inputs.payout === "monthly" && months > 0 ? netInterest / months : 0;

  let netEffectiveAnnualPct = 0;
  if (deposit > 0 && months > 0) {
    netEffectiveAnnualPct =
      inputs.payout === "maturity"
        ? (Math.pow(1 + netInterest / deposit, 12 / months) - 1) * 100
        : ((monthlyNetPayout * 12) / deposit) * 100;
  }

  return {
    grossInterest: roundToCents(gross),
    tax: roundToCents(tax),
    netInterest: roundToCents(netInterest),
    totalAtMaturity: roundToCents(inputs.payout === "maturity" ? deposit + netInterest : deposit),
    monthlyNetPayout: roundToCents(monthlyNetPayout),
    netEffectiveAnnualPct: roundToCents(netEffectiveAnnualPct),
  };
}
