export type Locale = "en" | "si" | "ta";

export const LOCALES: Locale[] = ["en", "si", "ta"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

/** Open Graph locale codes. Sri Lanka is the only territory the site publishes for. */
export const OG_LOCALES: Record<Locale, string> = {
  en: "en_LK",
  si: "si_LK",
  ta: "ta_LK",
};

export const LOCALE_STORAGE_KEY = "lankasave.locale.v1";

export function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "si" || value === "ta";
}
