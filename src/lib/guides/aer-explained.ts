import type { Guide } from "./types";

export const guide: Guide = {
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
};
