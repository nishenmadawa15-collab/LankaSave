// Client-side plan export — CSV generation and a generic file-download helper.
// No backend: everything here runs in the browser against data already on screen.

import { formatLKR, formatMonthsAsYears, type CalculationResult } from "./calculator";
import type { Product } from "./products";

export interface PlanExportData {
  generatedAt: Date;
  targetAmount: number;
  startingBalance: number;
  months: number;
  monthlyContribution: number;
  annualReturnPct: number;
  result: CalculationResult;
  /** Plan names already resolved to the user's language by the caller. */
  eligiblePlans: { name: string; eligible: boolean; candidateProducts: Product[] }[];
}

function csvEscape(value: string): string {
  // Spreadsheet formula injection: a cell starting with = + @ (or a tab/CR, or "-"
  // not followed by a number) can run as a formula when the CSV is opened in Excel.
  // Prefix those with an apostrophe so they're always shown as text.
  if (/^[=+@\t\r]/.test(value) || /^-(?![\d.])/.test(value)) {
    value = `'${value}`;
  }
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function csvRow(cells: Array<string | number> = []): string {
  return cells.map((c) => csvEscape(String(c))).join(",") + "\r\n";
}

export function buildPlanCsv(data: PlanExportData): string {
  // UTF-8 byte-order mark so Excel shows Sinhala/Tamil plan names correctly
  // instead of mis-decoding them as a legacy code page.
  let csv = "﻿";
  csv += csvRow(["LankaSave — Your Savings Plan"]);
  csv += csvRow(["Generated", data.generatedAt.toISOString()]);
  csv += csvRow();
  csv += csvRow(["Input", "Value"]);
  csv += csvRow(["Target amount", formatLKR(data.targetAmount)]);
  csv += csvRow(["Starting balance", formatLKR(data.startingBalance)]);
  csv += csvRow(["Deadline", formatMonthsAsYears(data.months)]);
  csv += csvRow(["Monthly contribution", formatLKR(data.monthlyContribution)]);
  csv += csvRow(["Assumed annual return", `${data.annualReturnPct}%`]);
  csv += csvRow();
  csv += csvRow(["Result", "Value"]);
  csv += csvRow(["On track", data.result.onTrack ? "Yes" : "No"]);
  csv += csvRow(["Projected balance", formatLKR(data.result.projectedBalance)]);
  csv += csvRow(["Total contributed", formatLKR(data.result.contributed)]);
  csv += csvRow(["Modeled growth", formatLKR(data.result.modeledGrowth)]);
  if (!data.result.onTrack) {
    csv += csvRow(["Contribution needed instead", `${formatLKR(data.result.requiredContribution)}/mo`]);
  }
  if (data.result.monthsToTarget !== null) {
    csv += csvRow(["Months to reach target", data.result.monthsToTarget]);
  }

  const eligible = data.eligiblePlans.filter((p) => p.eligible);
  if (eligible.length > 0) {
    csv += csvRow();
    csv += csvRow(["Matched plan type", "Candidate product", "Category", "Rate"]);
    for (const plan of eligible) {
      if (plan.candidateProducts.length === 0) {
        csv += csvRow([plan.name, "—", "—", "—"]);
        continue;
      }
      for (const product of plan.candidateProducts) {
        csv += csvRow([plan.name, product.provider, product.category, product.rate]);
      }
    }
  }

  csv += csvRow();
  csv += csvRow(["Illustrative, deterministic calculation — not a promised return. Taxes, fees and inflation are excluded."]);
  csv += csvRow(["Verified product rates are dated snapshots — always confirm current rates with the provider before investing."]);
  return csv;
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function planFileBaseName(generatedAt: Date): string {
  return `lankasave-plan-${generatedAt.toISOString().slice(0, 10)}`;
}
