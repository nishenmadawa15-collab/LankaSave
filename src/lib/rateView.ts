// How the verified snapshot is shown once the reader starts driving it: which
// published figure a rate column holds, what a given amount actually earns, the
// order that puts the best of them first, and the share link that reproduces it.
//
// All of it is pure, and none of it invents a rate. Every percentage here is read
// off a `Product` field that came from a provider's own page; the only arithmetic
// is applying one of those percentages to an amount the reader typed. Where a
// provider publishes no figure the function returns null and the UI says so,
// rather than filling the hole with a plausible number.

import { roundToCents } from "./money";
// Straight from the fixed deposit's own module, not through calculatorTools:
// that re-export would pull the pawning, housing loan and retirement maths into
// the homepage's first-load JS. See the note at the top of ./fixedDeposit.
import { fixedDeposit } from "./fixedDeposit";
import type { Product, ProductKind } from "./products";

/**
 * Advance Income Tax on interest and discounts, deducted at source by the bank.
 *
 * 10 per cent since 1 April 2025 (IRD circular SEC/2025/E/02, still listed at the
 * same rate in SEC/2026/E/04 of June 2026) — the figure and the sourcing are set
 * out in the "Withholding tax on deposit interest" guide, which is where a reader
 * who wants to check it is sent. Tax policy sets it, so it is a constant in one
 * place rather than a literal sprinkled through the UI.
 */
export const DEPOSIT_WHT_PCT = 10;

/**
 * Whether the 10% deduction above reaches this product at all.
 *
 * It is a tax on interest, and only a deposit pays interest. A unit trust is a
 * pass-through: the fund issues each holder a certificate of income, exempt
 * amounts and withholding tax, and where it does not, the fund is treated as a
 * company and pays the tax itself so the holder makes no deduction — see the
 * "Money market fund vs fixed deposit" guide. Applying a depositor's 10% to a
 * published fund return would therefore be wrong in both directions at once, so
 * the toggle leaves fund rows alone and the UI explains why instead.
 */
export function isDepositInterest(kind: ProductKind): boolean {
  return kind === "fixed-deposit";
}

/** Which published figure the rate column is showing. */
export type RateBasis = "listed" | "aer";

/**
 * The figure to print in the rate column, exactly as the provider published it,
 * or null when the provider published none on that basis.
 *
 * Returning null for a missing AER is the whole point: a fund has no AER, and
 * rendering its listed return in an AER column would relabel one measure as
 * another.
 */
export function displayRate(product: Product, basis: RateBasis): string | null {
  return basis === "aer" ? (product.aer ?? null) : product.rate;
}

/**
 * True when no product in the list publishes an AER that differs from its listed
 * rate — i.e. when the AER toggle would move no number on screen.
 *
 * Asked at render time rather than written into the copy as a claim, so the day a
 * monthly-payout product is added the UI stops saying the two agree without
 * anyone having to remember to edit a sentence.
 */
export function aerMatchesListed(list: readonly Product[]): boolean {
  return list.every((product) => product.aer === undefined || product.aer === product.rate);
}

/**
 * The three facts pricing a row actually needs, with the rate already parsed.
 *
 * Narrower than `Product` on purpose. The rate table recomputes in the browser as
 * the reader types, so this type is what crosses into the client bundle — and
 * because `parseRatePct` stays on the server, importing this module there brings
 * no product prose and no product array with it. Everything the reader reads is
 * still rendered on the server.
 */
export interface PricedProduct {
  kind: ProductKind;
  /** `Product.rate` through `parseRatePct` — 8.75, 10, -8. Never re-derived here. */
  ratePct: number;
  /** `Product.termMonths`; absent for a fund. */
  termMonths?: number;
  /** `Product.payout`; absent means at maturity. */
  payout?: "monthly";
  /** `Product.minDeposit`; below it the provider does not offer the rate. */
  minDeposit?: number;
}

export interface ProductReturn {
  /** Interest or gain on the amount, in rupees, over the period `annualised` describes. */
  amount: number;
  /** The same thing as a percentage of the deposit — net of tax when it was applied. */
  effectiveAnnualPct: number;
  /** Tax that was taken off; zero when none applies or the toggle is off. */
  tax: number;
  /** True when the 10% deduction was actually applied to this row. */
  taxApplied: boolean;
  /**
   * False for a fund: the published figure is a past, non-annualized period
   * return applied to the amount, not a rate contracted for a year ahead. The UI
   * must label these two differently, which is what this flag is for.
   */
  contracted: boolean;
}

/**
 * What `amount` placed in this product comes to, using only the rate the provider
 * published for it.
 *
 * Deposits go through `fixedDeposit`, so this table and
 * /calculators/fixed-deposit always answer alike.
 *
 * Funds get the published period return applied to the amount and nothing more.
 * Compounding a historical non-annualized YTD figure would manufacture a forecast
 * the source does not support.
 *
 * Returns null when the product carries no usable figure, so the caller renders an
 * absence instead of a zero that reads like a real answer.
 */
export function productReturn(product: PricedProduct, amount: number, netOfTax: boolean): ProductReturn | null {
  const pct = product.ratePct;
  if (!Number.isFinite(amount) || amount <= 0 || amount < (product.minDeposit ?? 0)) return null;

  if (isDepositInterest(product.kind)) {
    if (!product.termMonths) return null;
    const withholdingTaxPct = netOfTax ? DEPOSIT_WHT_PCT : 0;
    const result = fixedDeposit({
      deposit: amount,
      annualRatePct: pct,
      months: product.termMonths,
      payout: product.payout ?? "maturity",
      withholdingTaxPct,
    });
    return {
      amount: result.netInterest,
      effectiveAnnualPct: result.netEffectiveAnnualPct,
      tax: result.tax,
      taxApplied: netOfTax,
      contracted: true,
    };
  }

  return {
    amount: roundToCents((amount * pct) / 100),
    effectiveAnnualPct: pct,
    tax: 0,
    taxApplied: false,
    contracted: false,
  };
}

export interface RankedProduct<T> {
  row: T;
  result: ProductReturn | null;
}

/**
 * The shown products, best first: deposits, then funds, each by what they pay.
 *
 * The two are never interleaved. A deposit figure is a rate contracted for the
 * year ahead and a fund figure is what already happened over part of one, so
 * ranking them against each other would be the blend /methodology rules out.
 *
 * Rows with no computable figure sink to the bottom rather than being dropped: a
 * product the reader can see in the unsorted table must not vanish because the
 * ranking could not price it.
 */
export function rankByReturn<T extends { priced: PricedProduct }>(
  rows: readonly T[],
  amount: number,
  netOfTax: boolean
): RankedProduct<T>[] {
  return rows
    .map((row) => ({ row, result: productReturn(row.priced, amount, netOfTax) }))
    .sort((a, b) => {
      if (a.result === null) return b.result === null ? 0 : 1;
      if (b.result === null) return -1;
      if (a.result.contracted !== b.result.contracted) return a.result.contracted ? -1 : 1;
      return b.result.amount - a.result.amount;
    });
}

/**
 * The oldest check date across the rows — the age of the snapshot as a whole.
 *
 * Deliberately the oldest and not the newest: the question a reader is asking is
 * "how out of date might this be", and the newest date answers a flattering
 * version of it. ISO dates sort lexicographically, so a string compare is the
 * whole thing. Null when nothing in the list is verified at all.
 */
export function oldestCheckedOn(list: readonly Product[]): string | null {
  let oldest: string | null = null;
  for (const product of list) {
    const checkedOn = product.source?.checkedOn;
    if (checkedOn && (oldest === null || checkedOn < oldest)) oldest = checkedOn;
  }
  return oldest;
}

// ------------------------------------------------------------------ URL state

/** Everything the reader can change about the table, and therefore everything a link has to carry. */
export interface ExplorerState {
  /** Rupees, as a plain number. */
  amount: number;
  netOfTax: boolean;
  basis: RateBasis;
  kind: "all" | ProductKind;
}

/**
 * Clears every product's stated minimum and is a sum a salaried saver might
 * actually place, which a round million is not. It only seeds the field.
 */
export const DEFAULT_AMOUNT = 100_000;

export const DEFAULT_EXPLORER_STATE: ExplorerState = {
  amount: DEFAULT_AMOUNT,
  netOfTax: true,
  basis: "listed",
  kind: "all",
};

/** Ten billion rupees — past any real deposit, and it keeps the field's arithmetic sane. */
const MAX_AMOUNT = 1e10;

function isKind(value: string | null): value is "all" | ProductKind {
  return (
    value === "all" ||
    value === "fixed-deposit" ||
    value === "money-market-fund" ||
    value === "growth-fund"
  );
}

/**
 * Reads a shared link back into table state. Anything missing, malformed or out
 * of range falls back to the default for that one field, so a link mangled by a
 * chat app still opens a working table rather than an error.
 */
export function parseExplorerState(search: string): ExplorerState {
  const params = new URLSearchParams(search);
  const rawAmount = Number(params.get("amount"));
  const kind = params.get("kind");
  const basis = params.get("basis");
  const tax = params.get("tax");

  return {
    // Zero is a real state, not a missing one: it is what a cleared field holds,
    // and a link has to be able to carry it back. Only a negative or unparseable
    // value falls back to the default.
    amount:
      params.get("amount") !== null && Number.isFinite(rawAmount) && rawAmount >= 0
        ? Math.min(Math.floor(rawAmount), MAX_AMOUNT)
        : DEFAULT_AMOUNT,
    netOfTax: tax === null ? DEFAULT_EXPLORER_STATE.netOfTax : tax !== "0",
    basis: basis === "aer" ? "aer" : "listed",
    kind: isKind(kind) ? kind : "all",
  };
}

/**
 * The query string for the current table, with defaults left out so a link stays
 * short enough to read in a WhatsApp message. Empty when nothing has been changed.
 */
export function explorerSearch(state: ExplorerState): string {
  const params = new URLSearchParams();
  if (state.amount !== DEFAULT_AMOUNT) params.set("amount", String(state.amount));
  if (state.netOfTax !== DEFAULT_EXPLORER_STATE.netOfTax) params.set("tax", state.netOfTax ? "1" : "0");
  if (state.basis !== "listed") params.set("basis", state.basis);
  if (state.kind !== "all") params.set("kind", state.kind);
  const query = params.toString();
  return query ? `?${query}` : "";
}
