// Verified product snapshot — section 2 of the spec.
// A limited, dated source snapshot, not an exhaustive market ranking.
// `kind` groups products for the plan-matching heuristic in lib/plans.ts.

export type ProductKind = "fixed-deposit" | "money-market-fund" | "growth-fund";

export interface Product {
  provider: string;
  category: string;
  kind: ProductKind;
  rate: string;
  basis: string;
  date: string;
  note: string;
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
  },
  {
    provider: "Seylan Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 22 July 2026",
    note: "Standard minimum not confirmed in the inspected table — verify with provider.",
  },
  {
    provider: "NSB",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "7.25%",
    basis: "Annual rate and effective rate; paid at maturity",
    date: "Effective 2 June 2026",
    note: "Minimum LKR 1,000.",
  },
  {
    provider: "NDB Wealth",
    category: "Money Market Fund",
    kind: "money-market-fund",
    rate: "6.1%",
    basis: "Historical YTD, non-annualized",
    date: "As at 1 October 2026",
    note: "Variable fund return, not a contracted deposit rate.",
  },
  {
    provider: "NDB Wealth",
    category: "Money Market Plus Fund",
    kind: "money-market-fund",
    rate: "6.2%",
    basis: "Historical YTD, non-annualized",
    date: "As at 1 October 2026",
    note: "Verify fund minimum, fees and redemption terms.",
  },
  {
    provider: "NDB Wealth",
    category: "Growth Fund",
    kind: "growth-fund",
    rate: "-8.0%",
    basis: "Historical YTD, non-annualized",
    date: "As at 1 October 2026",
    note: "Evidence that growth investments can lose value.",
  },
];
