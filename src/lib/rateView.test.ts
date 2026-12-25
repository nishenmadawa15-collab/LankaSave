import { describe, expect, it } from "vitest";
import {
  DEFAULT_AMOUNT,
  DEFAULT_EXPLORER_STATE,
  aerMatchesListed,
  displayRate,
  explorerSearch,
  isDepositInterest,
  oldestCheckedOn,
  parseExplorerState,
  productReturn,
  rankByReturn,
  type ExplorerState,
  type PricedProduct,
} from "./rateView";
import type { Product } from "./products";

const deposit: PricedProduct = { kind: "fixed-deposit", ratePct: 10, termMonths: 12 };
const fund: PricedProduct = { kind: "money-market-fund", ratePct: 8.3 };
const losingFund: PricedProduct = { kind: "growth-fund", ratePct: -8 };

function product(over: Partial<Product> = {}): Product {
  return {
    provider: "Test Bank",
    category: "Fixed deposit · 12-month LKR",
    kind: "fixed-deposit",
    rate: "10.00%",
    aer: "10.00%",
    termMonths: 12,
    basis: "Annual rate and AER; paid at maturity",
    date: "Effective 1 January 2026",
    note: "",
    ...over,
  };
}

describe("productReturn", () => {
  it("pays a one-year deposit its listed rate, less a tenth when tax is on", () => {
    const net = productReturn(deposit, 1_000_000, true);
    const gross = productReturn(deposit, 1_000_000, false);
    expect(gross).toMatchObject({ amount: 100_000, effectiveAnnualPct: 10, tax: 0 });
    expect(net).toMatchObject({ amount: 90_000, effectiveAnnualPct: 9, tax: 10_000 });
  });

  it("prices a monthly-payout deposit, and nothing below a minimum", () => {
    const monthly: PricedProduct = { ...deposit, ratePct: 9.5, payout: "monthly", minDeposit: 25_000 };
    expect(productReturn(monthly, 100_000, true)).toMatchObject({ amount: 8_550, effectiveAnnualPct: 8.55 });
    expect(productReturn(monthly, 25_000, true)).not.toBeNull();
    expect(productReturn(monthly, 24_999, true)).toBeNull();
  });

  it("ranks every deposit above every fund, however good the fund's past year", () => {
    const low = { id: "low", priced: { ...deposit, ratePct: 5 } };
    const high = { id: "high", priced: deposit };
    const hot = { id: "fund", priced: { ...fund, ratePct: 40 } };
    expect(rankByReturn([hot, low, high], 100_000, true).map((r) => r.row.id)).toEqual(["high", "low", "fund"]);
  });

  it("marks a deposit as contracted and taxed", () => {
    const result = productReturn(deposit, 500_000, true);
    expect(result?.contracted).toBe(true);
    expect(result?.taxApplied).toBe(true);
  });

  it("leaves a unit trust's published return alone even with the tax toggle on", () => {
    const taxOn = productReturn(fund, 1_000_000, true);
    const taxOff = productReturn(fund, 1_000_000, false);

    // A unit trust is a pass-through, not deposit interest: the depositor's 10%
    // does not reach it, so the two must agree exactly.
    expect(taxOn).toEqual(taxOff);
    expect(taxOn?.amount).toBe(83_000);
    expect(taxOn?.taxApplied).toBe(false);
    // Flagged as not contracted, so the UI cannot present a past period return as
    // a rate promised for the year ahead.
    expect(taxOn?.contracted).toBe(false);
  });

  it("carries a negative fund return through as a loss", () => {
    expect(productReturn(losingFund, 1_000_000, true)?.amount).toBe(-80_000);
  });

  it("returns null rather than a zero that reads like an answer", () => {
    expect(productReturn(deposit, 0, true)).toBeNull();
    expect(productReturn(deposit, -5, true)).toBeNull();
    expect(productReturn(deposit, Number.NaN, true)).toBeNull();
    // A deposit with no term cannot be priced; it must not fall back to 12 months.
    expect(productReturn({ kind: "fixed-deposit", ratePct: 10 }, 1_000_000, true)).toBeNull();
  });
});

describe("isDepositInterest", () => {
  it("reaches deposits only", () => {
    expect(isDepositInterest("fixed-deposit")).toBe(true);
    expect(isDepositInterest("money-market-fund")).toBe(false);
    expect(isDepositInterest("growth-fund")).toBe(false);
  });
});

describe("rankByReturn", () => {
  const rows = [
    { id: "low", priced: { kind: "fixed-deposit", ratePct: 8, termMonths: 12 } as PricedProduct },
    { id: "high", priced: deposit },
    { id: "loss", priced: losingFund },
    { id: "unpriceable", priced: { kind: "fixed-deposit", ratePct: 9 } as PricedProduct },
  ];

  it("orders by the money, not the percentage, and sinks what it cannot price", () => {
    const ranked = rankByReturn(rows, 100_000, true);
    expect(ranked.map((entry) => entry.row.id)).toEqual(["high", "low", "loss", "unpriceable"]);
    // Nothing is dropped: a row visible unsorted stays visible sorted.
    expect(ranked).toHaveLength(rows.length);
    expect(ranked.at(-1)?.result).toBeNull();
  });
});

describe("displayRate and aerMatchesListed", () => {
  it("prints the provider's own figure and never substitutes one for the other", () => {
    const fd = product();
    expect(displayRate(fd, "listed")).toBe("10.00%");
    expect(displayRate(fd, "aer")).toBe("10.00%");

    // A fund publishes no AER, so the AER basis has nothing honest to show.
    const unitTrust = product({ kind: "money-market-fund", rate: "8.3%", aer: undefined, termMonths: undefined });
    expect(displayRate(unitTrust, "listed")).toBe("8.3%");
    expect(displayRate(unitTrust, "aer")).toBeNull();
  });

  it("notices the day a published AER stops matching its listed rate", () => {
    expect(aerMatchesListed([product()])).toBe(true);
    // A monthly-payout product: this is what makes the toggle change a number.
    expect(aerMatchesListed([product({ rate: "9.50%", aer: "9.92%" })])).toBe(false);
  });
});

describe("oldestCheckedOn", () => {
  it("reports the stalest row, not the freshest", () => {
    const list = [
      product({ source: { url: "https://a.example", checkedOn: "2026-12-25" } }),
      product({ source: { url: "https://b.example", checkedOn: "2026-11-18" } }),
      product({ source: { url: "https://c.example", checkedOn: "2026-12-01" } }),
    ];
    expect(oldestCheckedOn(list)).toBe("2026-11-18");
  });

  it("ignores rows that were never verified, and gives null when none was", () => {
    expect(oldestCheckedOn([product(), product({ source: { url: "https://a.example", checkedOn: "2026-12-25" } })])).toBe(
      "2026-12-25"
    );
    expect(oldestCheckedOn([product()])).toBeNull();
    expect(oldestCheckedOn([])).toBeNull();
  });
});

describe("explorer state in the URL", () => {
  it("leaves defaults out, so a shared link stays short", () => {
    expect(explorerSearch(DEFAULT_EXPLORER_STATE)).toBe("");
  });

  it("round-trips everything the reader can change", () => {
    const state: ExplorerState = { amount: 2_500_000, netOfTax: false, basis: "aer", kind: "money-market-fund" };
    const search = explorerSearch(state);
    expect(parseExplorerState(search)).toEqual(state);
    expect(search).toContain("amount=2500000");
  });

  it("falls back per field rather than failing on a mangled link", () => {
    const state = parseExplorerState("?amount=not-a-number&basis=sideways&kind=cash&tax=maybe");
    expect(state.amount).toBe(DEFAULT_AMOUNT);
    expect(state.basis).toBe("listed");
    expect(state.kind).toBe("all");
    // Anything that is not an explicit "0" leaves the deduction on: showing a
    // gross figure is the direction that misleads, so it is not the fallback.
    expect(state.netOfTax).toBe(true);
    expect(parseExplorerState("?tax=0").netOfTax).toBe(false);
  });

  it("clamps an absurd amount and refuses a negative one", () => {
    expect(parseExplorerState("?amount=999999999999999").amount).toBe(1e10);
    expect(parseExplorerState("?amount=-5").amount).toBe(DEFAULT_AMOUNT);
    expect(parseExplorerState("?amount=250000.75").amount).toBe(250_000);
  });

  it("carries a cleared field as zero instead of resetting it to the default", () => {
    // Otherwise emptying the amount box would silently refill it on the next read
    // of the URL, and the reader would fight the field.
    expect(parseExplorerState("?amount=0").amount).toBe(0);
    expect(explorerSearch({ ...DEFAULT_EXPLORER_STATE, amount: 0 })).toContain("amount=0");
  });

  it("opens the plain page with the defaults", () => {
    expect(parseExplorerState("")).toEqual(DEFAULT_EXPLORER_STATE);
  });
});
