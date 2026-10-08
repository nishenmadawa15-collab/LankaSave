import { describe, expect, it } from "vitest";
import { buildPlanCsv } from "./exportPlan";
import { calculate } from "./calculator";
import { products } from "./products";

function csvFor(planName: string, rate = "8.50%") {
  return buildPlanCsv({
    generatedAt: new Date("2026-10-08T00:00:00Z"),
    targetAmount: 1_000_000,
    startingBalance: 0,
    months: 60,
    monthlyContribution: 15_000,
    annualReturnPct: 8,
    result: calculate({ targetAmount: 1_000_000, startingBalance: 0, months: 60, monthlyContribution: 15_000, annualReturnPct: 8 }),
    eligiblePlans: [{ name: planName, eligible: true, candidateProducts: [{ ...products[0], rate }] }],
  });
}

describe("buildPlanCsv", () => {
  it("starts with a UTF-8 byte-order mark so Excel reads Sinhala/Tamil correctly", () => {
    const csv = csvFor("මූලධන ආරක්ෂණය");
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("මූලධන ආරක්ෂණය");
  });

  it.each(["=HYPERLINK(\"http://evil\",\"x\")", "+1+1", "@SUM(A1)", "-cmd|' /C calc'!A0", "\tfoo"])(
    "neutralises spreadsheet formula %s",
    (name) => {
      const csv = csvFor(name);
      const row = csv.split("\r\n").find((line) => line.includes("People's Bank"))!;
      const firstCell = row.startsWith('"') ? row.slice(1) : row;
      expect(firstCell.startsWith("'")).toBe(true);
    }
  );

  it("leaves negative numbers such as fund returns as plain values", () => {
    const csv = csvFor("Long-term growth", "-8.0%");
    expect(csv).toContain(",-8.0%\r\n");
  });

  it("quotes cells containing commas, quotes and line breaks", () => {
    const csv = csvFor('Plan "A", line\nbreak');
    expect(csv).toContain('"Plan ""A"", line\nbreak"');
  });
});
