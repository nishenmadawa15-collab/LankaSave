/**
 * Every standalone calculator's URL slug, and the tool it mounts.
 *
 * One list, because this used to be three. The slugs were written out
 * separately in the route's own TOOLS map, in the sitemap in site.ts, and in
 * the footer — and only the first of those is needed for the page to work. A
 * calculator added to the route but forgotten in the sitemap renders perfectly,
 * passes every test, and is invisible to a search engine, which for a page
 * whose whole purpose is to be found is the worst kind of bug: silent, and
 * costing exactly the thing it was built for.
 *
 * The route and the sitemap now read this. The footer still lists its links by
 * hand, because the order and the wording there are editorial choices rather
 * than a mapping — and a tool missing from the footer is visible to anyone who
 * looks at the page, which is not true of the sitemap.
 *
 * Slugs are search phrases, not internal names, so the two differ where that
 * serves the reader: `compound-interest` mounts `savingsGrowth`, because the
 * page answers the compound-interest question and the inflation question
 * together but only one of those is what gets typed into a search box.
 */
export const CALCULATOR_TOOLS = {
  "emergency-fund": "emergencyFund",
  retirement: "retirement",
  pawning: "pawning",
  "fixed-deposit": "fixedDeposit",
  "housing-loan": "housingLoan",
  "compound-interest": "savingsGrowth",
} as const;

export type CalculatorSlug = keyof typeof CALCULATOR_TOOLS;

export const CALCULATOR_SLUGS = Object.keys(CALCULATOR_TOOLS) as CalculatorSlug[];
