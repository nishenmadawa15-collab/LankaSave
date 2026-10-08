"use client";

import { dictionaries, type Dictionary } from "./dictionary";
import { useLocale } from "./LocaleProvider";

export function useDictionary(): Dictionary {
  const { locale } = useLocale();
  return dictionaries[locale];
}
