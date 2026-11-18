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
}

export function isNegativeRate(rate: string): boolean {
  return rate.trim().startsWith("-");
}

/** Parses a rate string like "8.50%" or "-8.0%" into a plain number (8.5, -8). */
export function parseRatePct(rate: string): number {
  const n = Number(rate.replace("%", "").trim());
  return Number.isFinite(n) ? n : 0;
}

export const products: Product[] = [
  {
    provider: "People's Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "8.50%",
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 9 June 2026",
    note: "Standard FD minimum LKR 5,000.",
    // Ordinary LKR FD table: "12 Months 8.50% (8.50% AER) at maturity",
    // "Minimum deposit Rs. 5,000/-", "w.e.f 09th June 2026" — all three match.
    source: { url: "https://www.peoplesbank.lk/interest-rates/", checkedOn: "2026-11-18" },
  },
  {
    provider: "Seylan Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 21 October 2026",
    note: "Standard minimum not stated for this term — verify with provider.",
    // "12 MONTHS 10.00, AER 10.00" under "w.e.f. 21.10.2026" — rate, AER and
    // date all match. The page states a minimum only for the 5- and 7-month
    // terms (LKR 0.5 million), so none is claimed here.
    source: { url: "https://www.seylan.lk/interest-rates", checkedOn: "2026-11-18" },
  },
  {
    provider: "NSB",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "7.25%",
    basis: "Annual rate and effective rate; paid at maturity",
    date: "Effective 2 June 2026",
    note: "Minimum LKR 1,000.",
    // "Fixed Deposit 12 Months | 1000/- | 07.25 ... | 07.25" under the heading
    // "Term Deposits W.E.F. 02/06/2026" — rate, minimum and date all match.
    source: { url: "https://www.nsb.lk/rates-tarriffs/rupee-deposit-rates", checkedOn: "2026-11-18" },
  },
  // The three NDB Wealth rows come from the issuer's own live "Fund Prices (LKR)"
  // table on ndbwealth.com, read 2026-11-18, which was headed
  // "As at 2026-11-17 | Return YTD (Non Annualized)" — the same measure as the
  // `basis` below, which is why that table and not the monthly factsheets is the
  // source here. The factsheets state a differently-measured YTD yield (31-Oct-26:
  // 6.88 / 6.91 / -10.58) and the two are not interchangeable; mixing them would
  // put a number next to a basis it does not belong to.
  //
  // These are live fund figures, not contracted rates: they move every day, so the
  // row carries the issuer's own as-at date and the date it was read. The fund
  // names below are the issuer's ("Money Fund", "Money Plus Fund"), not the
  // "Money Market" wording used earlier.
  {
    provider: "NDB Wealth",
    category: "Money Fund",
    kind: "money-market-fund",
    rate: "7.3%",
    basis: "Historical YTD, non-annualized",
    date: "As at 17 November 2026",
    note: "Variable fund return, not a contracted deposit rate.",
    source: { url: "https://www.ndbwealth.com/", checkedOn: "2026-11-18" },
  },
  {
    provider: "NDB Wealth",
    category: "Money Plus Fund",
    kind: "money-market-fund",
    rate: "7.4%",
    basis: "Historical YTD, non-annualized",
    date: "As at 17 November 2026",
    note: "Verify fund minimum, fees and redemption terms.",
    source: { url: "https://www.ndbwealth.com/", checkedOn: "2026-11-18" },
  },
  {
    provider: "NDB Wealth",
    category: "Growth Fund",
    kind: "growth-fund",
    rate: "-4.3%",
    basis: "Historical YTD, non-annualized",
    date: "As at 17 November 2026",
    note: "Evidence that growth investments can lose value.",
    source: { url: "https://www.ndbwealth.com/", checkedOn: "2026-11-18" },
  },
];
