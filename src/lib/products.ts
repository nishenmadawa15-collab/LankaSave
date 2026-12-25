// Verified product snapshot — section 2 of the spec.
// A limited, dated source snapshot, not an exhaustive market ranking.
// `kind` groups products for the plan-matching heuristic in lib/plans.ts.

export type ProductKind = "fixed-deposit" | "money-market-fund" | "growth-fund";

/**
 * Where a published rate was read from, and when it was last read there.
 * The two are one field on purpose: a link with no checked date, or a date with
 * no link, is not provenance. Absent `source` means nobody has verified this
 * row against the provider's own page — the UI says so rather than linking to
 * an aggregator or a news article and calling it the provider's figure.
 *
 * DB-ready as two nullable columns (source_url, source_checked_on) with a
 * "both or neither" check constraint; nothing here needs to change for that.
 */
export interface ProductSource {
  /** The provider's own published rate page. Never a pattern-guessed URL. */
  url: string;
  /** ISO 8601 date (YYYY-MM-DD) the page above was last checked. */
  checkedOn: string;
}

export interface Product {
  provider: string;
  category: string;
  kind: ProductKind;
  rate: string;
  basis: string;
  /** The rate's own effective date, as the provider states it. */
  date: string;
  note: string;
  /** Provenance for `rate` — distinct from `date`. Omitted when unverified. */
  source?: ProductSource;
  /**
   * The provider's OWN published AER, copied from the same page as `rate` — never
   * computed here from it.
   *
   * A maturity-paid deposit and a monthly-payout deposit at the same listed rate
   * do not pay on the same terms, and AER is the figure that compares them. It is
   * a field and not a derivation so that every row shows the provider's own.
   *
   * Omitted where the provider publishes none — a unit trust's past return is not
   * an AER, and the UI renders that absence rather than filling it in.
   */
  aer?: string;
  /**
   * The deposit's term in months, as `category` already states it in words.
   * Carried as a number so the rupee-return maths needs no parsed string and no
   * hardcoded 12. Omitted for funds, which have no term.
   */
  termMonths?: number;
  /** When a deposit pays its interest. Omitted means at maturity. */
  payout?: "monthly";
  /** The smallest deposit, in rupees, that gets this rate. Omitted where the provider states none. */
  minDeposit?: number;
}

export function isNegativeRate(rate: string): boolean {
  return rate.trim().startsWith("-");
}

/** Parses a rate string like "8.50%" or "-8.0%" into a plain number (8.5, -8). */
export function parseRatePct(rate: string): number {
  const n = Number(rate.replace("%", "").trim());
  return Number.isFinite(n) ? n : 0;
}

// `npm run rates` compares every row with its source page; a new row needs a
// reader in scripts/check-rates.mjs. A test fails without one.
export const products: Product[] = [
  {
    provider: "People's Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "8.75%",
    aer: "8.75%",
    termMonths: 12,
    minDeposit: 5000,
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 27 November 2026",
    note: "Standard FD minimum LKR 5,000.",
    // The ordinary LKR table, headed "Fixed deposits (Minimum deposit Rs. 5,000/-)".

    source: { url: "https://www.peoplesbank.lk/interest-rates/", checkedOn: "2026-12-25" },
  },
  {
    provider: "People's Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "8.45%",
    aer: "8.79%",
    termMonths: 12,
    payout: "monthly",
    minDeposit: 5000,
    basis: "Annual rate and AER; paid monthly",
    date: "Effective 27 November 2026",
    note: "Standard FD minimum LKR 5,000.",
    // The "Monthly p.a." column of the same table.
    source: { url: "https://www.peoplesbank.lk/interest-rates/", checkedOn: "2026-12-25" },
  },
  {
    provider: "Seylan Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    aer: "10.00%",
    termMonths: 12,
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 21 October 2026",
    note: "Standard minimum not stated for this term — verify with provider.",
    // "Fixed Deposits - Interest Paid At Maturity". The page states a minimum only
    // for the 5- and 7-month terms, so none is claimed here.
    source: { url: "https://www.seylan.lk/interest-rates", checkedOn: "2026-12-25" },
  },
  {
    provider: "Seylan Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "9.50%",
    aer: "9.92%",
    termMonths: 12,
    payout: "monthly",
    minDeposit: 25001,
    basis: "Annual rate and AER; paid monthly",
    date: "Effective 21 October 2026",
    note: "Only for deposits of over LKR 25,000.",
    // "Rupee Fixed Deposit Interest Paid Monthly (Only for deposits of over LKR
    // 25,000/-)". Over, so 25,001.
    source: { url: "https://www.seylan.lk/interest-rates", checkedOn: "2026-12-25" },
  },
  {
    provider: "NSB",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "8.00%",
    // The page prints the same figure twice, under "Rate" and under the
    // effective-rate column, which is why this is copied and not derived.
    aer: "8.00%",
    termMonths: 12,
    minDeposit: 1000,
    basis: "Annual rate and effective rate; paid at maturity",
    date: "Effective 3 December 2026",
    note: "Minimum LKR 1,000.",
    // "Term Deposits" table, "Fixed Deposit 12 Months", minimum 1000/-.
    source: { url: "https://www.nsb.lk/rates-tarriffs/rupee-deposit-rates", checkedOn: "2026-12-25" },
  },
  {
    provider: "NSB",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "7.75%",
    aer: "8.03%",
    termMonths: 12,
    payout: "monthly",
    minDeposit: 25000,
    basis: "Annual rate and effective rate; paid monthly",
    date: "Effective 3 December 2026",
    note: "Minimum LKR 25,000.",
    // "Term Deposits" table, "12 Months -Monthly", minimum 25,000/-.
    source: { url: "https://www.nsb.lk/rates-tarriffs/rupee-deposit-rates", checkedOn: "2026-12-25" },
  },
  {
    provider: "Bank of Ceylon",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "8.00%",
    aer: "8.00%",
    termMonths: 12,
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 26 November 2026",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "FIXED DEPOSITS" table, "1 Year - Interest at maturity".
    source: { url: "https://www.boc.lk/rates-tariff", checkedOn: "2026-12-25" },
  },
  {
    provider: "Bank of Ceylon",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "7.75%",
    aer: "8.03%",
    termMonths: 12,
    payout: "monthly",
    basis: "Annual rate and AER; paid monthly",
    date: "Effective 26 November 2026",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "FIXED DEPOSITS" table, "1 Year - Interest paid monthly".
    source: { url: "https://www.boc.lk/rates-tariff", checkedOn: "2026-12-25" },
  },
  {
    provider: "Commercial Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    aer: "10.00%",
    termMonths: 12,
    basis: "Annual rate and effective rate; paid at maturity",
    date: "Date not stated by the provider",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "Fixed Deposits" table, branch columns. The eFD column (online) pays more.
    source: { url: "https://www.combank.lk/rates-tariff", checkedOn: "2026-12-25" },
  },
  {
    provider: "Commercial Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "9.55%",
    aer: "9.98%",
    termMonths: 12,
    payout: "monthly",
    basis: "Annual rate and effective rate; paid monthly",
    date: "Date not stated by the provider",
    note: "Minimum not stated beside the rate — verify with provider.",
    // Same table, "12 Months - Interest paid monthly (LKR)".
    source: { url: "https://www.combank.lk/rates-tariff", checkedOn: "2026-12-25" },
  },
  {
    provider: "Cargills Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.25%",
    aer: "10.25%",
    termMonths: 12,
    basis: "Annual rate and AER; paid at maturity",
    date: "Date not stated by the provider",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "Fixed Deposits (LKR)" table, "1 Year", Maturity and its A.E.R.
    source: { url: "https://www.cargillsbank.com/deposit-interest-rates", checkedOn: "2026-12-25" },
  },
  {
    provider: "Cargills Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "9.80%",
    aer: "10.25%",
    termMonths: 12,
    payout: "monthly",
    basis: "Annual rate and AER; paid monthly",
    date: "Date not stated by the provider",
    note: "Minimum not stated beside the rate — verify with provider.",
    // Same row, Monthly and its A.E.R.
    source: { url: "https://www.cargillsbank.com/deposit-interest-rates", checkedOn: "2026-12-25" },
  },
  {
    provider: "Union Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.50%",
    aer: "10.50%",
    termMonths: 12,
    minDeposit: 10000,
    basis: "Annual rate and AER; paid at maturity",
    date: "Last updated 03/11/2026, as the provider writes it",
    note: "Minimum LKR 10,000.",
    // Row "12", MATURITY and its AER. Not the "12 (Senior Citizens)" row.
    source: { url: "https://www.unionb.com/interest-rates/fixed-deposits/", checkedOn: "2026-12-25" },
  },
  {
    provider: "Union Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "9.85%",
    aer: "10.31%",
    termMonths: 12,
    payout: "monthly",
    minDeposit: 10000,
    basis: "Annual rate and AER; paid monthly",
    date: "Last updated 03/11/2026, as the provider writes it",
    note: "Minimum LKR 10,000.",
    // Same row, MONTHLY and its AER.
    source: { url: "https://www.unionb.com/interest-rates/fixed-deposits/", checkedOn: "2026-12-25" },
  },
  {
    provider: "DFCC Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    aer: "10.00%",
    termMonths: 12,
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 1 December 2026",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "FD Rates 1 Year and Below", 1 Year, Nominal and the AER under it.
    source: { url: "https://www.dfcc.lk/rates-and-tariff?tab=fixed_deposits", checkedOn: "2026-12-25" },
  },
  {
    provider: "DFCC Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "9.57%",
    aer: "10.00%",
    termMonths: 12,
    payout: "monthly",
    basis: "Annual rate and AER; paid monthly",
    date: "Effective 1 December 2026",
    note: "Minimum not stated beside the rate — verify with provider.",
    // Same table, 1 Year, Monthly and the AER under it.
    source: { url: "https://www.dfcc.lk/rates-and-tariff?tab=fixed_deposits", checkedOn: "2026-12-25" },
  },
  {
    provider: "NDB Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    aer: "10.00%",
    termMonths: 12,
    basis: "Annual rate and effective rate; paid at maturity",
    date: "As at 18 December 2026",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "Fixed Deposits", 1 year, "Interest Payable at Maturity". Neos FD (online) pays more.
    source: { url: "https://www.ndbbank.com/rates/interest-rates-on-deposits", checkedOn: "2026-12-25" },
  },
  {
    provider: "NDB Bank",
    category: "Fixed deposit · 12-month LKR, monthly interest",
    kind: "fixed-deposit",
    rate: "9.55%",
    aer: "9.98%",
    termMonths: 12,
    payout: "monthly",
    basis: "Annual rate and effective rate; paid monthly",
    date: "As at 18 December 2026",
    note: "Minimum not stated beside the rate — verify with provider.",
    // "Fixed Deposits", 1 year, "Interest Payable Monthly".
    source: { url: "https://www.ndbbank.com/rates/interest-rates-on-deposits", checkedOn: "2026-12-25" },
  },
  // The three NDB Wealth rows come from the issuer's own live "Fund Prices (LKR)"
  // table on ndbwealth.com, which is headed
  // "As at (date) | Return YTD (Non Annualized)" — the same measure as the
  // `basis` below, which is why that table and not the monthly factsheets is the
  // source here. The factsheets state a differently-measured YTD yield and the two
  // are not interchangeable; mixing them would put a number next to a basis it
  // does not belong to, so a factsheet figure is never copied into these rows.
  //
  // These are live fund figures, not contracted rates: they move every day, so the
  // row carries the issuer's own as-at date and the date it was read. The fund
  // names below are the issuer's ("Money Fund", "Money Plus Fund"), not the
  // "Money Market" wording used earlier.
  {
    provider: "NDB Wealth",
    category: "Money Fund",
    kind: "money-market-fund",
    rate: "8.2%",
    basis: "Historical YTD, non-annualized",
    date: "As at 23 December 2026",
    note: "Variable fund return, not a contracted deposit rate.",
    source: { url: "https://www.ndbwealth.com/", checkedOn: "2026-12-25" },
  },
  {
    provider: "NDB Wealth",
    category: "Money Plus Fund",
    kind: "money-market-fund",
    rate: "8.3%",
    basis: "Historical YTD, non-annualized",
    date: "As at 23 December 2026",
    note: "Verify fund minimum, fees and redemption terms.",
    source: { url: "https://www.ndbwealth.com/", checkedOn: "2026-12-25" },
  },
  {
    provider: "NDB Wealth",
    category: "Growth Fund",
    kind: "growth-fund",
    rate: "-8.0%",
    basis: "Historical YTD, non-annualized",
    date: "As at 23 December 2026",
    note: "Evidence that growth investments can lose value.",
    source: { url: "https://www.ndbwealth.com/", checkedOn: "2026-12-25" },
  },
];
