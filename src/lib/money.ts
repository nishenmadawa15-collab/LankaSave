// Rounding and rupee formatting — the two things every surface on the site
// needs, independent of any projection it is doing.
//
// Split out of calculator.ts for the same reason fixedDeposit.ts was split out
// of calculatorTools.ts: the bundler keeps a module whole, so a client component
// that only wants `formatLKR` would otherwise ship the goal projection, the
// required-contribution solver and the months-to-target search with it. The
// homepage's rate table formats money in the browser and projects nothing.
//
// calculator.ts re-exports both, so every existing importer is unchanged.

/** Round a money amount to the nearest cent, avoiding float drift across compounding/summation. */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * How each language writes the rupee. `LKR` is what Intl gives for en-LK and
 * what this site's English has always shown; `රු.` and `ரூ.` are what Sri Lankan
 * banks print on their own Sinhala and Tamil pages (People's Bank's Sinhala
 * tariff sheets, for one), so a Sinhala reader was previously seeing `LKR` in
 * the figures and `රු.` in the prose beside them.
 */
const RUPEE: Record<string, string> = { en: "LKR", si: "රු.", ta: "ரூ." };

/**
 * The digits are grouped the Sri Lankan way in every language: Intl's own
 * `ta-LK` and `ta` formats group in lakhs (`12,34,567.89`), which is Indian
 * convention and wrong on a rupee amount here. So the number is formatted once
 * with en-LK and the language's own symbol is put in front of it.
 */
export function formatLKR(amount: number, locale: string = "en"): string {
  if (!Number.isFinite(amount)) return "—";
  const digits = new Intl.NumberFormat("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(roundToCents(amount));
  return `${RUPEE[locale] ?? RUPEE.en} ${digits}`;
}
