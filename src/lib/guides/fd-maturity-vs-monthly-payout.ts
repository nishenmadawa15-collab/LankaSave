import type { Guide } from "./types";

export const guide: Guide = {
  slug: "fd-maturity-vs-monthly-payout",
  title: "FD maturity versus monthly payout",
  summary:
    "The same fixed deposit, two different interest structures — and why the choice depends on whether you need income now or growth later.",
  readMinutes: 4,
  writtenOn: "2026-10-08",
  sections: [
    {
      heading: "The same deposit, two payout structures",
      body: [
        "Most Sri Lankan fixed deposits let you choose how interest is paid out: left to compound and paid in full at maturity, or paid out periodically (commonly monthly) as income while the principal stays fixed.",
        "The rate quoted by the bank is usually the same headline figure either way — the structure changes what happens to the interest, not the principal.",
      ],
    },
    {
      heading: "Maturity payout: compounding works for you",
      body: [
        "When interest is left to accumulate, each period's interest itself starts earning interest. Over a 12-month term this difference is modest; over several years, or with longer-tenure deposits, compounding noticeably widens the gap between the quoted rate and what you actually receive — which is the entire reason AER (see the companion guide) exists as a separate figure from the quoted rate.",
        "This structure suits a goal where you don't need the cash flow today — a target amount you're building toward, like the ones this calculator plans for.",
      ],
    },
    {
      heading: "Monthly payout: a fixed income stream",
      body: [
        "Taking interest monthly converts a lump sum into a predictable income stream without touching the principal — useful for retirees or anyone covering regular expenses from savings rather than a salary.",
        "The trade-off is that the payout amount stays fixed in rupee terms for the whole term even as prices rise, and you give up the compounding growth the maturity option would have provided.",
      ],
    },
    {
      heading: "Which one fits your goal",
      body: [
        "If you're accumulating toward a target amount and deadline — the scenario this calculator models — maturity payout (or reinvesting a monthly payout elsewhere) keeps your money compounding. If you're drawing an income from an existing balance, monthly payout removes the need to manually withdraw and reinvest each period.",
      ],
    },
  ],
};
