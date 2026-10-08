export type Locale = "en" | "si" | "ta";

export const LOCALES: Locale[] = ["en", "si", "ta"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

export const LOCALE_STORAGE_KEY = "lankasave.locale.v1";

export function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "si" || value === "ta";
}
