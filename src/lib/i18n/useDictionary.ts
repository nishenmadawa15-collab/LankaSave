"use client";

import { useContext } from "react";
import type { Dictionary } from "./dictionary";
import { DictionaryContext } from "./LocaleProvider";

/** The strings for the language on screen. Supplied by LocaleProvider. */
export function useDictionary(): Dictionary {
  const dict = useContext(DictionaryContext);
  if (!dict) throw new Error("useDictionary() needs a <LocaleProvider> above it");
  return dict;
}
