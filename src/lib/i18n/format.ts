// Small string helpers used alongside the dictionary. They live apart from the
// strings themselves so that importing one does not pull a language into the
// bundle.

import type { Dictionary } from "./dictionary";

/** The confirmation word typed to delete an account — Latin letters in every language, so any keyboard can type it. */
export const DELETE_CONFIRM_WORD = "DELETE";

/** Localized duration for a whole number of months: "3 years", "අවුරුදු 2", "1 ஆண்டு 4 மாதம்". */
export function formatDuration(d: Dictionary["duration"], totalMonths: number): string {
  const months = Math.max(0, Math.round(totalMonths));
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return formatTemplate(m === 1 ? d.month : d.months, { n: m });
  if (m === 0) return formatTemplate(y === 1 ? d.year : d.years, { n: y });
  return formatTemplate(d.yearsMonths, { y, m });
}

export function formatTemplate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template
  );
}
