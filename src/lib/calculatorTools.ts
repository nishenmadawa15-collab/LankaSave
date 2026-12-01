// Math for the standalone calculators: an emergency fund, retirement, pawning
// (borrowing against gold jewellery at a per-sovereign advance, the way it is
// quoted in Sri Lanka), a fixed deposit, a housing loan, and savings growth.
//
// Same conventions as calculator.ts — pure functions, month-end amounts, cents
// rounded once at the edge — and it reuses that file wherever the question is
// already answered there rather than restating the formula.

import { futureValue, monthlyRateFromAnnual, requiredMonthlyContribution, roundToCents } from "./calculator";

/**
 * Amounts, ages and month counts are never meaningfully negative here, and the
 * forms clamp them too — but a stray "-" must still produce a sane number
 * rather than NaN all the way through to the screen.
 */
function atLeastZero(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Keeps `1 + monthly rate` safely positive so the closed forms below cannot
 * divide by zero, whatever a rate field is handed.
 */
function ratePct(pct: number): number {
  if (!Number.isFinite(pct)) return 0;
  return Math.max(-99, Math.min(1000, pct));
}

// ---------------------------------------------------------------- emergency fund

export interface EmergencyFundInputs {
  /** Rent, food, utilities, transport, medicine — what must be paid with no income. */
  monthlyEssentials: number;
  /** Months of essentials the fund should cover. */
  monthsOfCover: number;
  currentSavings: number;
  monthlySaving: number;
}

export interface EmergencyFundResult {
  targetFund: number;
  /** Still missing; zero once the fund is covered. */
  shortfall: number;
  /** Months of essentials the current savings already cover, part months included. */
  monthsCovered: number;
  funded: boolean;
  /** Whole months of saving to close the shortfall. Null when nothing is being saved, so it never closes. */
  monthsToFund: number | null;
}

/**
 * ponytail: no investment return is modelled. An emergency fund belongs in cash
 * you can withdraw the same day, where the return is rounding error against the
 * point of holding it. Add a rate here only if the site starts modelling
 * savings-account interest on instant-access balances.
 */
export function emergencyFund(inputs: EmergencyFundInputs): EmergencyFundResult {
  const essentials = atLeastZero(inputs.monthlyEssentials);
  // Part months of cover are not a thing people plan in, so 3.7 reads as 3.
  const monthsOfCover = Math.floor(atLeastZero(inputs.monthsOfCover));
  const saved = atLeastZero(inputs.currentSavings);
  const monthly = atLeastZero(inputs.monthlySaving);

  const targetFund = roundToCents(essentials * monthsOfCover);
  const shortfall = roundToCents(Math.max(0, targetFund - saved));

  return {
    targetFund,
    shortfall,
    monthsCovered: essentials === 0 ? 0 : roundToCents(saved / essentials),
    funded: shortfall === 0,
    monthsToFund: shortfall === 0 ? 0 : monthly === 0 ? null : Math.ceil(shortfall / monthly),
  };
}

// ------------------------------------------------------------------- retirement

export interface RetirementInputs {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyContribution: number;
  /** Assumed return while saving and while drawing down — see the ponytail note on `retirement`. */
  annualReturnPct: number;
  /** Monthly income wanted in retirement, in today's rupees. */
  desiredMonthlyIncome: number;
  annualInflationPct: number;
  /** Years the pot has to last from the retirement date. */
  retirementYears: number;
}

export interface RetirementResult {
  monthsToRetirement: number;
  /** What today's savings plus the monthly contributions grow to by the retirement date. */
  projectedPot: number;
  /** The first monthly withdrawal, in the rupees of the retirement year. */
  firstMonthlyWithdrawal: number;
  /** Pot needed on the retirement date to pay an inflation-matched income for `retirementYears`. */
  requiredPot: number;
  /** How far the projected pot falls short; zero when it does not. */
  gap: number;
  onTrack: boolean;
  /** Monthly contribution that would reach `requiredPot`. Infinity when the retirement date has already passed. */
  requiredContribution: number;
}

/**
 * Pot needed on day one of retirement to pay `firstPayment` at the end of every
 * month for `months`, raising each payment with inflation while the remainder
 * keeps earning. Present value of a growing annuity; the pot lands at zero on
 * the final payment.
 */
export function drawdownRequirement(
  firstPayment: number,
  months: number,
  annualReturnPct: number,
  annualInflationPct: number
): number {
  const payment = atLeastZero(firstPayment);
  const n = Math.floor(atLeastZero(months));
  if (payment === 0 || n === 0) return 0;
  const r = monthlyRateFromAnnual(ratePct(annualReturnPct));
  const g = monthlyRateFromAnnual(ratePct(annualInflationPct));
  // Return and inflation cancel: every payment costs the same in real terms.
  if (Math.abs(r - g) < 1e-12) return roundToCents((payment * n) / (1 + r));
  const q = (1 + g) / (1 + r);
  return roundToCents((payment * (1 - Math.pow(q, n))) / (r - g));
}

/**
 * ponytail: one return assumption covers both saving and drawing down. A
 * separate, lower post-retirement return is the usual refinement, and it is a
 * second rate field plus a second rate in `drawdownRequirement` when the plan
 * asks for it.
 */
export function retirement(inputs: RetirementInputs): RetirementResult {
  const annualReturnPct = ratePct(inputs.annualReturnPct);
  const annualInflationPct = ratePct(inputs.annualInflationPct);
  const savings = atLeastZero(inputs.currentSavings);
  const contribution = atLeastZero(inputs.monthlyContribution);
  const income = atLeastZero(inputs.desiredMonthlyIncome);
  const drawdownMonths = Math.round(atLeastZero(inputs.retirementYears) * 12);
  // A retirement age at or below today's age means the date has passed: nothing
  // is left to save, so the pot is whatever is already there.
  const monthsToRetirement = Math.max(
    0,
    Math.round((atLeastZero(inputs.retirementAge) - atLeastZero(inputs.currentAge)) * 12)
  );

  // The income is given in today's rupees; the first withdrawal is that income
  // after inflation has run for the whole wait.
  const firstMonthlyWithdrawal = roundToCents(
    income * Math.pow(1 + annualInflationPct / 100, monthsToRetirement / 12)
  );
  const requiredPot = drawdownRequirement(
    firstMonthlyWithdrawal,
    drawdownMonths,
    annualReturnPct,
    annualInflationPct
  );
  const projectedPot = futureValue(savings, contribution, annualReturnPct, monthsToRetirement);

  return {
    monthsToRetirement,
    projectedPot,
    firstMonthlyWithdrawal,
    requiredPot,
    gap: roundToCents(Math.max(0, requiredPot - projectedPot)),
    onTrack: projectedPot >= requiredPot - 0.005,
    // Rounded up to the whole rupee, not to cents: over a 30-year horizon the
    // cents a rounded-down contribution drops compound into a pot that lands
    // visibly short, and "save at least this much" has to actually get there.
    requiredContribution: Math.ceil(
      requiredMonthlyContribution(requiredPot, savings, annualReturnPct, monthsToRetirement)
    ),
  };
}

export interface RetirementSeriesPoint {
  /** Months from today. */
  month: number;
  /** The projected pot at the end of this month, held at zero once it is spent. */
  pot: number;
  /** What the pot must hold at this month for the income to last: `requiredPot` until the retirement date, then the remainder of it. */
  needed: number;
}

export interface RetirementSeries {
  /** Month 0 (today) to the final withdrawal, inclusive. */
  points: RetirementSeriesPoint[];
  /** Index of the retirement date in `points` — the peak, where saving stops and drawing starts. */
  retirementMonth: number;
  /** Months from today when the projected pot is spent; null when it lasts the whole drawdown. */
  exhaustedMonth: number | null;
}

/**
 * The same plan as `retirement`, month by month, for charting: the pot built up
 * to the retirement date and then drawn down.
 *
 * ponytail: the accumulation half reuses `futureValue` per month, so it lands on
 * `projectedPot` exactly rather than drifting there. The drawdown half is the
 * only new arithmetic — balance earns a month's return, the withdrawal comes
 * out, the next withdrawal rises with inflation — and it runs on `requiredPot`
 * alongside the projected pot, which is what makes the dashed line reach zero on
 * the final withdrawal the way `drawdownRequirement` promises.
 */
export function retirementSeries(inputs: RetirementInputs): RetirementSeries {
  const annualReturnPct = ratePct(inputs.annualReturnPct);
  const savings = atLeastZero(inputs.currentSavings);
  const contribution = atLeastZero(inputs.monthlyContribution);
  // Rounded exactly as `retirement` rounds it, so the dashed line runs for the
  // months `requiredPot` was priced over and lands on zero.
  const drawdownMonths = Math.round(atLeastZero(inputs.retirementYears) * 12);
  const { monthsToRetirement, projectedPot, requiredPot, firstMonthlyWithdrawal } = retirement(inputs);

  const points: RetirementSeriesPoint[] = [];
  for (let month = 0; month <= monthsToRetirement; month++) {
    points.push({
      month,
      pot: futureValue(savings, contribution, annualReturnPct, month),
      needed: requiredPot,
    });
  }

  const r = monthlyRateFromAnnual(annualReturnPct);
  const g = monthlyRateFromAnnual(ratePct(inputs.annualInflationPct));
  let pot = projectedPot;
  let needed = requiredPot;
  let withdrawal = firstMonthlyWithdrawal;
  let exhaustedMonth: number | null = null;
  for (let i = 1; i <= drawdownMonths; i++) {
    if (exhaustedMonth === null) {
      pot = pot * (1 + r) - withdrawal;
      // Once the pot is spent it stays spent: no return is earned on an empty
      // pot, and the line must sit on zero rather than dive below it.
      if (pot <= 0) {
        pot = 0;
        exhaustedMonth = monthsToRetirement + i;
      }
    }
    needed = Math.max(0, needed * (1 + r) - withdrawal);
    withdrawal *= 1 + g;
    points.push({ month: monthsToRetirement + i, pot: roundToCents(pot), needed: roundToCents(needed) });
  }

  return { points, retirementMonth: monthsToRetirement, exhaustedMonth };
}

// ---------------------------------------------------------------------- pawning

export interface PawningInputs {
  /** Sovereigns of jewellery pawned. One sovereign is 8 g. */
  sovereigns: number;
  /** Rupees the pawnbroker advances per sovereign. */
  advancePerSovereign: number;
  /** Interest per month, the way pawning is quoted here — not per year. */
  monthlyInterestPct: number;
  /** Months until the jewellery is redeemed. */
  months: number;
}

export interface PawningResult {
  advance: number;
  monthlyInterest: number;
  /** Interest over the whole term when it is paid every month, so it never joins the debt. */
  totalInterest: number;
  totalRepayment: number;
  /** Owed instead when nothing is paid and each month's interest is added to the debt. */
  rolledUpRepayment: number;
  /** The monthly rate × 12 — the yearly cost as quoted. */
  annualSimpleRatePct: number;
  /** The yearly cost of leaving the interest to compound. */
  effectiveAnnualRatePct: number;
}

export function pawning(inputs: PawningInputs): PawningResult {
  const advance = roundToCents(atLeastZero(inputs.sovereigns) * atLeastZero(inputs.advancePerSovereign));
  const months = Math.floor(atLeastZero(inputs.months));
  // A negative pawning rate does not exist; 100% a month is already far past any real broker.
  const monthlyPct = Math.min(100, atLeastZero(inputs.monthlyInterestPct));
  const m = monthlyPct / 100;

  // Rounded once, then multiplied: this is the instalment actually handed over
  // each month, so the term total is a whole number of those payments.
  const monthlyInterest = roundToCents(advance * m);
  const totalInterest = roundToCents(monthlyInterest * months);

  return {
    advance,
    monthlyInterest,
    totalInterest,
    totalRepayment: roundToCents(advance + totalInterest),
    rolledUpRepayment: roundToCents(advance * Math.pow(1 + m, months)),
    annualSimpleRatePct: roundToCents(monthlyPct * 12),
    effectiveAnnualRatePct: roundToCents((Math.pow(1 + m, 12) - 1) * 100),
  };
}

// -------------------------------------------------------------- fixed deposit

/**
 * The monthly rate a Sri Lankan bank actually applies to a deposit or a loan:
 * the quoted annual rate divided by twelve.
 *
 * Deliberately NOT `monthlyRateFromAnnual` from ./calculator, which is the
 * geometric conversion ((1+a)^(1/12)-1) used where the quoted figure is already
 * an AER. Banks here quote a nominal annual rate and divide it by twelve, which
 * is exactly why their published AER column is higher than the headline rate.
 */
function nominalMonthlyRate(annualRatePct: number): number {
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
  const taxRate = Math.max(0, Math.min(100, Number.isFinite(inputs.withholdingTaxPct) ? inputs.withholdingTaxPct : 0)) / 100;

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

// --------------------------------------------------------------- housing loan

export interface HousingLoanInputs {
  /** The amount borrowed, after any down payment. */
  amount: number;
  annualRatePct: number;
  months: number;
}

export interface HousingLoanResult {
  /** The equal monthly instalment (EMI) that clears the loan in `months`. */
  monthlyInstalment: number;
  totalInterest: number;
  totalRepayment: number;
  /** How the very first instalment splits — the part that shows why early years move the balance so little. */
  firstPaymentInterest: number;
  firstPaymentPrincipal: number;
}

export function housingLoan(inputs: HousingLoanInputs): HousingLoanResult {
  const amount = atLeastZero(inputs.amount);
  const months = Math.floor(atLeastZero(inputs.months));
  const r = nominalMonthlyRate(inputs.annualRatePct);

  if (amount === 0 || months === 0) {
    return {
      monthlyInstalment: 0,
      totalInterest: 0,
      totalRepayment: 0,
      firstPaymentInterest: 0,
      firstPaymentPrincipal: 0,
    };
  }

  // r === 0 is an interest-free loan: the instalment is just the principal split evenly.
  const instalment = r === 0 ? amount / months : (amount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalRepayment = instalment * months;
  const firstInterest = amount * r;

  return {
    monthlyInstalment: roundToCents(instalment),
    totalInterest: roundToCents(totalRepayment - amount),
    totalRepayment: roundToCents(totalRepayment),
    firstPaymentInterest: roundToCents(firstInterest),
    firstPaymentPrincipal: roundToCents(instalment - firstInterest),
  };
}

// --------------------------------------------------------------- savings growth

export interface SavingsGrowthInputs {
  startingAmount: number;
  monthlyContribution: number;
  /** Whole and part years; converted to whole months before compounding. */
  years: number;
  /** Assumed annual return. Negative is allowed: some listed funds publish one. */
  annualReturnPct: number;
  /** Assumed annual inflation, as a positive number. */
  annualInflationPct: number;
}

export interface SavingsGrowthResult {
  months: number;
  /** Everything paid in: the starting amount plus every contribution. */
  contributed: number;
  /** What the balance would read at the end, in that year's rupees. */
  nominalValue: number;
  /** nominalValue less contributed — the gain before inflation is taken out. */
  nominalGain: number;
  /** nominalValue expressed in today's rupees: what it would actually buy. */
  realValue: number;
  /** realValue less contributed. Negative when inflation outran the return. */
  realGain: number;
  /** True when the money ends up buying less than was paid in. */
  losesPurchasingPower: boolean;
  /** Return and inflation combined properly, not subtracted. See below. */
  realAnnualReturnPct: number;
}

/**
 * What a sum grows to, and what that sum is worth.
 *
 * Two questions the plan this site was specified from listed as two separate
 * calculators — compound interest, and inflation. They are answered together
 * here on purpose. A compound-interest calculator that ignores inflation is the
 * standard way these tools mislead people: it reports "Rs. 5,000,000 in twenty
 * years" and never says what that would buy, which in a country whose
 * inflation has run in double digits is most of the answer missing. Splitting
 * them would let a reader take the flattering number and leave the honest one
 * on another page.
 *
 * ponytail: deflation is not modelled — a negative inflation figure is clamped
 * to zero. Sri Lanka did briefly record negative CPI, so this is a deliberate
 * choice rather than an oversight: a savings projection that assumes prices
 * will fall tells the reader their money grows by doing nothing, which is the
 * one direction a planning tool must not err in. Allow it only if this ever
 * becomes a historical calculator rather than a forward-looking one.
 */
export function savingsGrowth(inputs: SavingsGrowthInputs): SavingsGrowthResult {
  const starting = atLeastZero(inputs.startingAmount);
  const monthly = atLeastZero(inputs.monthlyContribution);
  const months = Math.round(atLeastZero(inputs.years) * 12);
  const returnPct = ratePct(inputs.annualReturnPct);
  const inflationPct = atLeastZero(ratePct(inputs.annualInflationPct));

  const contributed = roundToCents(starting + monthly * months);
  const nominalValue = futureValue(starting, monthly, returnPct, months);

  // Discount by inflation over the same number of months, so a part year is
  // treated the same way the growth above treats it.
  const inflationFactor = Math.pow(1 + inflationPct / 100, months / 12);
  const realValue = roundToCents(nominalValue / inflationFactor);

  // (1 + r) / (1 + i) - 1, not r - i. Subtracting is the common shortcut and it
  // overstates the real return whenever either number is large — at 25% return
  // and 20% inflation it claims 5% when the truth is 4.17%. Sri Lankan rates
  // are exactly the size where that gap stops being academic.
  const realAnnualReturnPct = ((1 + returnPct / 100) / (1 + inflationPct / 100) - 1) * 100;

  return {
    months,
    contributed,
    nominalValue,
    nominalGain: roundToCents(nominalValue - contributed),
    realValue,
    realGain: roundToCents(realValue - contributed),
    losesPurchasingPower: realValue < contributed,
    realAnnualReturnPct,
  };
}
