import type { Guide } from "./types";

export const guide: Guide = {
  slug: "money-market-accounts-vs-unit-trusts",
  title: "Bank money-market accounts versus unit trusts",
  summary:
    "Both promise easy access to your cash with a return above a savings account — but one is a bank deposit and the other isn't.",
  readMinutes: 5,
  writtenOn: "2026-10-08",
  sections: [
    {
      heading: "Two different legal structures",
      body: [
        "A bank money-market or savings account is a deposit — the bank owes you that exact rupee balance, and licensed banks' deposits are covered (up to a limit) under Sri Lanka's deposit insurance scheme.",
        "A money-market unit trust is a collective investment scheme: your money is pooled with other investors and invested in short-term instruments by a licensed fund manager, regulated by the Securities and Exchange Commission of Sri Lanka rather than under banking deposit rules. You own units in the fund, not a fixed deposit balance — deposit insurance does not apply.",
      ],
    },
    {
      heading: "Why the return looks different",
      body: [
        "A bank account's rate is set by the bank and contractual for the period it applies. A unit trust's return reflects the actual performance of its underlying holdings, published as a historical, non-annualized figure — it can be higher or lower than a comparable bank rate, and past performance is exactly that: past.",
        "The verified product snapshot marks each product's basis (contracted rate versus historical fund return) for this reason — they are not directly interchangeable figures.",
      ],
    },
    {
      heading: "Liquidity and fees",
      body: [
        "Both are generally easier to access than a fixed deposit, but a unit trust typically carries a management fee deducted from the fund's returns before you see them, and redemption can take a business day or more to settle into your bank account — read the fund's fact sheet for the specifics rather than assuming same-day access.",
      ],
    },
    {
      heading: "Where each fits",
      body: [
        "A bank money-market or savings account suits money you may need at very short notice and want principal certainty on. A unit trust suits a slightly longer horizon where a modest amount of return variability is acceptable in exchange for potentially better yield — which is exactly the trade-off this calculator's liquidity and loss-tolerance questions are designed to surface.",
      ],
    },
  ],
};
