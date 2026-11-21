import type { Guide } from "./types";

export const guide: Guide = {
  slug: "tax-and-inflation-effect-on-goal",
  title: "How tax and inflation affect your goal",
  summary:
    "The number on your statement and the number that matters are not the same — two adjustments worth making before you trust a plan.",
  readMinutes: 5,
  writtenOn: "2026-10-08",
  sections: [
    {
      heading: "Nominal versus real return",
      body: [
        "The rate a bank quotes is a nominal return — the rupee growth on your balance before accounting for tax or inflation. What actually matters for your purchasing power is the real return: nominal return, minus tax on that return, minus the rate at which prices are rising. All three figures move independently, and a healthy-looking nominal rate can still leave you worse off in real terms in a high-inflation period.",
      ],
    },
    {
      heading: "Tax on interest",
      body: [
        "Interest income on deposits in Sri Lanka is generally subject to a withholding tax deducted at source by the bank, so the amount credited to your account is already net of it in most cases. The applicable rate and any thresholds or exemptions change with tax policy, so treat any specific percentage as something to confirm with your bank or a tax adviser at the time, not as a fixed constant — this calculator's illustrative figures exclude tax deliberately, for that reason.",
      ],
    },
    {
      heading: "Inflation erodes a fixed rupee target",
      body: [
        "A target of LKR 1,000,000 set today buys less in five years than it does now, because prices rise over time. If your goal is to afford something specific in the future — a deposit, a fixed cost — consider whether that cost itself is likely to rise, and whether your target should be inflated accordingly rather than left as a fixed number from today's prices.",
      ],
    },
    {
      heading: "What this means for your plan",
      body: [
        "None of this is a reason not to save — it's a reason to revisit the plan periodically rather than treat a single calculation as permanent. Re-running this calculator every six to twelve months with updated income, rates and a target amount adjusted for how prices have actually moved keeps the plan honest, instead of discovering the gap only when the deadline arrives.",
      ],
    },
  ],
};
