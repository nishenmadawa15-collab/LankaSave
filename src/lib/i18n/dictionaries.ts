import type { Dictionary } from "./dictionary";
import type { Locale } from "./locale";
import en from "./dictionary.en";
import si from "./dictionary.si";
import ta from "./dictionary.ta";

/**
 * Every language at once — for the server only (page metadata, and the
 * dictionary a route hands to LocaleProvider). Importing this from a client
 * component would ship all three languages to every visitor.
 */
export const dictionaries: Record<Locale, Dictionary> = { en, si, ta };
