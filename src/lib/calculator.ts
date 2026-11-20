// Budget/goal calculation engine — spec section 9.
// Pure functions, no React/DOM — keeps the math independently testable
// against month-by-month iteration per the section 12 acceptance checks.

const MAX_MONTHS_SEARCH = 1200; // 100-year practical search cap

/** Round a money amount to the nearest cent, avoiding float drift across compounding/summation. */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export interface CalculationInputs {
  targetAmount: number;
  startingBalance: number;
  months: number;
  monthlyContribution: number;
  annualReturnPct: number;
}

export interface CalculationResult {
  monthlyRate: number;
  projectedBalance: number;
  contributed: number;
  modeledGrowth: number;
  requiredContribution: number;
  monthsToTarget: number | null;
  onTrack: boolean;
}

export function monthlyRateFromAnnual(annualReturnPct: number): number {
  return Math.pow(1 + annualReturnPct / 100, 1 / 12) - 1;
}

export function futureValue(
  startingBalance: number,
  monthlyContribution: number,
  annualReturnPct: number,
  months: number
): number {
  if (months <= 0) return roundToCents(startingBalance);
  if (annualReturnPct === 0) {
    return roundToCents(startingBalance + monthlyContribution * months);
  }
  const r = monthlyRateFromAnnual(annualReturnPct);
  const growth = Math.pow(1 + r, months);
  return roundToCents(startingBalance * growth + (monthlyContribution * (growth - 1)) / r);
}

/** Monthly contribution required to hit targetAmount in exactly `months`, clamped to zero. */
export function requiredMonthlyContribution(
  targetAmount: number,
  startingBalance: number,
  annualReturnPct: number,
  months: number
): number {
  if (months <= 0) {
    return targetAmount > startingBalance ? Infinity : 0;
  }
  if (annualReturnPct === 0) {
    return roundToCents(Math.max(0, (targetAmount - startingBalance) / months));
  }
  const r = monthlyRateFromAnnual(annualReturnPct);
  const growth = Math.pow(1 + r, months);
  const fvStart = startingBalance * growth;
  const required = ((targetAmount - fvStart) * r) / (growth - 1);
  return roundToCents(Math.max(0, required));
}

/** First whole month the balance reaches targetAmount, iterating month by month. Null if unreached within the search cap. */
export function monthsToReachTarget(
  targetAmount: number,
  startingBalance: number,
  monthlyContribution: number,
  annualReturnPct: number,
  maxMonths: number = MAX_MONTHS_SEARCH
): number | null {
  if (startingBalance >= targetAmount) return 0;
  const r = monthlyRateFromAnnual(annualReturnPct);
  let balance = startingBalance;
  for (let month = 1; month <= maxMonths; month++) {
    balance = roundToCents(
      annualReturnPct === 0 ? balance + monthlyContribution : balance * (1 + r) + monthlyContribution
    );
    if (balance >= targetAmount) return month;
  }
  return null;
}

export function calculate(inputs: CalculationInputs): CalculationResult {
  const { targetAmount, startingBalance, months, monthlyContribution, annualReturnPct } = inputs;
  const projectedBalance = futureValue(startingBalance, monthlyContribution, annualReturnPct, months);
  const contributed = roundToCents(startingBalance + monthlyContribution * months);
  const modeledGrowth = roundToCents(projectedBalance - contributed);
  const requiredContribution = requiredMonthlyContribution(targetAmount, startingBalance, annualReturnPct, months);
  const monthsToTarget = monthsToReachTarget(targetAmount, startingBalance, monthlyContribution, annualReturnPct);
  const onTrack = projectedBalance >= targetAmount - 0.005;

  return {
    monthlyRate: monthlyRateFromAnnual(annualReturnPct),
    projectedBalance,
    contributed,
    modeledGrowth,
    requiredContribution,
    monthsToTarget,
    onTrack,
  };
}

export function formatMonthsAsYears(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} month${m === 1 ? "" : "s"}`;
  if (m === 0) return `${y} year${y === 1 ? "" : "s"}`;
  return `${y}y ${m}m`;
}

/**
 * How each language writes the rupee. `LKR` is what Intl gives for en-LK and
 * what this site's English has always shown; `රු.` and `ரூ.` are what Sri Lankan
 * banks print on their own Sinhala and Tamil pages (People's Bank's Sinhala
 * tariff sheets, for one), so a Sinhala reader was previously seeing `LKR` in
 * the figures and `රු.` in the prose beside them.
 */
const RUPEE: Record<string, string> = { en: "LKR", si: "රු.", ta: "ரூ." };

/**
 * The digits are grouped the Sri Lankan way in every language: Intl's own
 * `ta-LK` and `ta` formats group in lakhs (`12,34,567.89`), which is Indian
 * convention and wrong on a rupee amount here. So the number is formatted once
 * with en-LK and the language's own symbol is put in front of it.
 */
export function formatLKR(amount: number, locale: string = "en"): string {
  if (!Number.isFinite(amount)) return "—";
  const digits = new Intl.NumberFormat("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(roundToCents(amount));
  return `${RUPEE[locale] ?? RUPEE.en} ${digits}`;
}

export interface ProjectionPoint {
  /** Month index, 0 = today (before any contribution). */
  month: number;
  /** Modeled balance at the end of this month. */
  balance: number;
  /** Starting balance plus contributions made so far (no growth). */
  contributed: number;
}

/**
 * Month-by-month balance path for charting, months 0..`months` inclusive. Uses the same
 * month-end compounding as futureValue (closed form per month, so it matches it exactly
 * at every point rather than accumulating rounding drift).
 */
export function projectionSeries(
  startingBalance: number,
  monthlyContribution: number,
  annualReturnPct: number,
  months: number
): ProjectionPoint[] {
  const total = Math.max(0, Math.floor(months));
  const points: ProjectionPoint[] = [];
  for (let month = 0; month <= total; month++) {
    points.push({
      month,
      balance: futureValue(startingBalance, monthlyContribution, annualReturnPct, month),
      contributed: roundToCents(startingBalance + monthlyContribution * month),
    });
  }
  return points;
}
