// Learning guide content — original explainers, Sri Lanka-specific where it
// matters. Deliberately avoids quoting specific current rates or tax
// percentages as fact (those date quickly); points readers to the verified
// product snapshot and their own provider for anything time-sensitive.

export interface GuideSection {
  heading: string;
  body: string[];
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  readMinutes: number;
  /**
   * ISO 8601 date (YYYY-MM-DD) the guide's text was written, which is what the
   * Article's `datePublished` declares. Taken from this file's own git history
   * ("Add plan export (CSV/PDF) and real learning guide content", 2026-10-08),
   * not from a launch date: the text is what the date is about. A guide whose
   * prose is later rewritten gets a new date here, and the structured data
   * follows.
   */
  writtenOn: string;
  sections: GuideSection[];
}

export const guides: Guide[] = [
  {
    slug: "saving-1-million-from-a-salary",
    title: "Saving LKR 1 million from a salary",
    summary:
      "What it actually takes to reach a round-number goal from ordinary take-home pay — and the habits that make or break it.",
    readMinutes: 5,
    writtenOn: "2026-10-08",
    sections: [
      {
        heading: "Why LKR 1 million is a useful benchmark, not a magic number",
        body: [
          "LKR 1 million shows up often as a first savings goal because it's round and large enough to matter — a deposit for land, a business cash buffer, or simply proof that a savings habit sticks. The number itself isn't special; what matters is working out how it maps onto your own income, timeline and risk appetite.",
          "The calculator on this page does exactly that: enter your own target, and it works backward to a monthly contribution instead of asking you to start from someone else's.",
        ],
      },
      {
        heading: "Three levers, not one",
        body: [
          "Every savings goal is a function of three things: how much you contribute each month, how long you give it, and the return your money earns. Most people only ever adjust the first — but moving the deadline out by a year or two, or choosing a product with a meaningfully different rate, often changes the required monthly amount more than squeezing the budget further.",
          "The worked example further up this page shows this directly: at a 0% return a LKR 10,000 monthly saver needs over 8 years to reach LKR 1 million, but a realistic positive return cuts well over a year off that, with no change in the monthly amount.",
        ],
      },
      {
        heading: "What derails a savings plan",
        body: [
          "The most common failure mode isn't a market event — it's lifestyle inflation quietly absorbing a raise that was meant to go toward the goal, or a shared account that makes 'just this once' withdrawals invisible until the balance stalls.",
          "A dedicated account that isn't linked to a debit card you carry daily, and a standing instruction that moves money the day you're paid, removes most of the decision-making that causes plans to slip.",
        ],
      },
      {
        heading: "Revisit, don't set and forget",
        body: [
          "Income, expenses and available rates all change. Treat the plan as a living document — revisit it every six to twelve months, update the inputs, and adjust the monthly contribution rather than discovering a large gap in month 58 of a 60-month plan.",
        ],
      },
    ],
  },
  {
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
  },
  {
    slug: "aer-explained",
    title: "AER explained",
    summary:
      "Why two deposits with the same quoted rate can pay you different amounts — and the one figure that lets you compare them honestly.",
    readMinutes: 4,
    writtenOn: "2026-10-08",
    sections: [
      {
        heading: "The quoted rate isn't always what you earn",
        body: [
          "Banks quote an annual interest rate, but how often that interest compounds — monthly, quarterly, or only once at maturity — changes how much you actually end up with. AER (Annual Equivalent Rate) restates any compounding schedule as a single, comparable annual figure, as if interest compounded exactly once a year.",
        ],
      },
      {
        heading: "Why compounding frequency matters",
        body: [
          "A deposit that compounds monthly pays interest on interest eleven more times a year than one that compounds annually, at the same quoted rate. The more frequently interest compounds, the higher the AER climbs above the quoted rate — the gap is small on short terms and modest annual rates, but it's never zero.",
        ],
      },
      {
        heading: "Using it to compare offers",
        body: [
          "When two products quote different headline rates, the one with the higher quoted rate isn't automatically the better deal if its compounding is less frequent. AER strips that variable out — it's the number to compare, not the advertised percentage on the poster.",
          "The verified product snapshot on this page lists AER alongside the quoted annual rate wherever a provider publishes it, specifically so this comparison doesn't require you to do the math yourself.",
        ],
      },
      {
        heading: "What AER doesn't capture",
        body: [
          "AER assumes you leave the deposit untouched for a full year and reinvest interest at the same rate — it doesn't account for withholding tax, early-withdrawal penalties, or a rate that resets at renewal. Those still need checking against the actual terms before you commit.",
        ],
      },
    ],
  },
  {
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
  },
  {
    slug: "gold-purchase-and-resale-costs",
    title: "Gold purchase and resale costs",
    summary:
      "The price on the scale isn't the price you pay, and it isn't the price you'll get back — here's what sits in between.",
    readMinutes: 4,
    writtenOn: "2026-10-08",
    sections: [
      {
        heading: "What you're actually buying",
        body: [
          "Gold in Sri Lanka is typically held as jewellery, coins or bars, or through a jeweller's gold savings scheme. Purity is usually expressed in karats — 24k is (nominally) pure gold, 22k and 18k are alloyed with other metals, and purity materially affects both price and resale value.",
        ],
      },
      {
        heading: "The costs layered on top of the spot price",
        body: [
          "Jewellery carries making charges — the cost of fabrication — which can be a significant percentage on top of the metal value and is rarely recovered on resale. Coins and bars carry a smaller premium over spot but still have a buy-sell spread: the price a dealer sells to you at is higher than the price they'll buy back at, even on the same day.",
          "VAT and any applicable duties add further to the purchase price depending on the form and channel.",
        ],
      },
      {
        heading: "Resale: purity has to be re-verified",
        body: [
          "When you sell, the buyer will typically test or assay the purity rather than take the original receipt's word for it, and will quote based on the gold content they verify, less their margin. This is one reason jewellery resells for less relative to its purchase price than investment-grade coins or bars.",
        ],
      },
      {
        heading: "Gold as savings versus gold as consumption",
        body: [
          "Jewellery serves a dual purpose — ornamental and store-of-value — and its cost structure reflects that. If the goal is purely financial savings, gold coins or bars (or a reputable gold savings scheme) carry a smaller spread than jewellery and are a cleaner comparison against the liquid, deposit-based options this calculator plans around. Either way, gold's resale value moves with the market price at the time you sell, which is a different kind of uncertainty than a fixed deposit's contracted rate.",
        ],
      },
    ],
  },
  {
    slug: "building-an-emergency-fund",
    title: "Building an emergency fund",
    summary:
      "The one savings goal that should usually come before the others — sized right, and kept somewhere you can actually reach it.",
    readMinutes: 4,
    writtenOn: "2026-10-08",
    sections: [
      {
        heading: "What counts as an emergency",
        body: [
          "An emergency fund covers unplanned, necessary costs — a medical bill, a job loss, an urgent repair — not a planned purchase that's merely inconvenient to pay for immediately. Mixing the two is the most common reason an emergency fund quietly disappears before it's ever needed for its actual purpose.",
        ],
      },
      {
        heading: "How much is usually enough",
        body: [
          "A common starting rule of thumb is three to six months of essential expenses — rent, food, utilities, transport and debt repayments — not your full income. Households with irregular or freelance income, or a single income earner supporting dependents, often sit toward the higher end or beyond, since income disruption is both more likely and harder to predict.",
          "Use the 'Monthly essential expenses' figure from this calculator's budget step as the base for that multiple — it's already the number that matters for this calculation.",
        ],
      },
      {
        heading: "Where to keep it",
        body: [
          "Accessibility matters more than yield here. A savings or money-market account you can reach same-day is the usual choice; locking the whole fund into a 12-month fixed deposit defeats the purpose if accessing it early means an interest penalty. Some people ladder a portion into short-term deposits once the fund is large, while keeping a baseline instantly accessible.",
        ],
      },
      {
        heading: "Building it without stalling everything else",
        body: [
          "An emergency fund and a longer-term goal can be built in parallel, but if the budget is tight, most planners suggest filling the emergency fund first, or at least to a baseline of one month's expenses, before directing meaningful amounts elsewhere — an emergency without a buffer tends to be funded by debt or by raiding the other goal anyway.",
        ],
      },
    ],
  },
  {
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
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
