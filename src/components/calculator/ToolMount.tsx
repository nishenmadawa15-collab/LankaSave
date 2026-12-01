"use client";

import dynamic from "next/dynamic";

// Each calculator is the only interactive thing on its page, and every word of
// the page's indexable copy — heading, lead, assumptions — renders on the
// server either way. So the form loads as its own chunk after the page is
// interactive, exactly as the homepage wizard does, and the route's first-load
// JS stays where a prose page's is.
const loading = () => (
  <div
    aria-hidden="true"
    className="min-h-[28rem] animate-pulse rounded-3xl border border-border-soft bg-surface-card shadow-lg shadow-primary/5"
  />
);

const tools = {
  emergencyFund: dynamic(() => import("./EmergencyFundCalculator"), { ssr: false, loading }),
  retirement: dynamic(() => import("./RetirementCalculator"), { ssr: false, loading }),
  pawning: dynamic(() => import("./PawningCalculator"), { ssr: false, loading }),
  fixedDeposit: dynamic(() => import("./FixedDepositCalculator"), { ssr: false, loading }),
  housingLoan: dynamic(() => import("./HousingLoanCalculator"), { ssr: false, loading }),
  savingsGrowth: dynamic(() => import("./SavingsGrowthCalculator"), { ssr: false, loading }),
};

export type ToolName = keyof typeof tools;

export default function ToolMount({ tool }: { tool: ToolName }) {
  const Tool = tools[tool];
  return <Tool />;
}
