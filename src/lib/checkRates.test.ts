import { describe, expect, it } from "vitest";
import { READERS, pageText, readRow, writeRow } from "../../scripts/check-rates.mjs";
import { products } from "./products";

const FD = "Fixed deposit · 12-month LKR";

describe("the rate checker", () => {
  it("has a reader for every row on the site", () => {
    expect(Object.keys(READERS).sort()).toEqual(products.map((p) => `${p.provider}|${p.category}`).sort());
  });

  it("reads the rate, the AER and the date from a page", () => {
    const text = pageText(
      "<h3>Term Deposits W.E.F. 03/12/2026</h3><tr><td>Fixed Deposit 12 Months</td><td>1000/-</td><td>08.25</td><td>Maturity</td><td>Maturity</td><td>08.25</td></tr>"
    );
    expect(readRow(`NSB|${FD}`, text)).toEqual({ rate: "8.25%", aer: "8.25%", date: "Effective 3 December 2026" });
  });

  it("reads a negative fund return", () => {
    const text = "As at 2026-12-23 | Return YTD (Non Annualized) BUY SELL NDB Wealth Growth Fund -8.0% 22.58";
    expect(readRow("NDB Wealth|Growth Fund", text)).toMatchObject({ rate: "-8.0%", date: "As at 23 December 2026" });
  });

  it("pairs each DFCC line with its own AER, from the one-year-and-below table", () => {
    const line = (category: string, year: string) => `"title":"FD Rates 1 year and Below","content":{"category":"${category}","6_month":"9.75%","1_year":"${year}"},"x":null},{`;
    const text = `"title":"FD Rates 1 year and Below","content":{"from_date":"2026-12-01T02:00:00.000Z"},${line("Nominal", "10.00%")}${line("AER", "10.01%")}${line("Monthly", "9.57%")}${line("AER", "10.02%")}`;
    const date = "Effective 1 December 2026";
    expect(readRow(`DFCC Bank|${FD}`, text)).toEqual({ rate: "10.00%", aer: "10.01%", date });
    expect(readRow(`DFCC Bank|${FD}, monthly interest`, text)).toEqual({ rate: "9.57%", aer: "10.02%", date });
  });

  it("reports nothing rather than guess when the page has changed", () => {
    expect(readRow(`NSB|${FD}`, "Our rates have moved")).toBeNull();
    expect(readRow(`Commercial Bank|${FD}`, "12 Months -Interest at maturity (LKR) 92.04 92.04")).toBeNull();
  });

  it("changes only the row it was asked to", () => {
    const row = (p: string) => `  {\n    provider: "${p}",\n    category: "${FD}",\n    rate: "8.00%",\n    aer: "8.00%",\n    date: "x",\n    source: { url: "u", checkedOn: "2026-01-01" },\n  },\n`;
    const out = writeRow(row("A") + row("B"), { provider: "B", category: FD }, { rate: "9.00%", aer: "9.00%" }, "2026-02-02");
    expect(out.startsWith(row("A"))).toBe(true);
    expect(out).toContain('rate: "9.00%",\n    aer: "9.00%",\n    date: "x",\n    source: { url: "u", checkedOn: "2026-02-02" }');
  });
});
