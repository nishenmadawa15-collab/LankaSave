// The Sinhala and Tamil strings have to be byte-clean, not just correct to read.
//
// Found the hard way: eight Tamil characters in dictionary.ta.ts were stored
// decomposed — `சொ` as ெ + ா (U+0BC6 U+0BBE) instead of ொ (U+0BCA). It renders
// identically, so no reviewer saw it, but it makes the same word two different
// strings: a find-and-replace silently missed one copy of கடவுச்சொல், and
// grep, de-duplication and Intl.Collator all behave the same way. Text pasted
// from a browser or a PDF is where it comes from, so it will come back.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const FILES = [
  "src/lib/i18n/dictionary.en.ts",
  "src/lib/i18n/dictionary.si.ts",
  "src/lib/i18n/dictionary.ta.ts",
  "src/lib/i18n/dictionary.ts",
  "src/lib/legalContent.ts",
  "src/lib/infoContent.ts",
  "src/lib/guidesI18n.ts",
  "src/lib/products.ts",
  // One file per guide and one per translated locale, so a new guide or a new
  // language is covered without touching this list. Recursive because the
  // translations live in a subdirectory, and that is exactly where the pasted
  // Sinhala and Tamil this test exists to catch arrives.
  ...readdirSync("src/lib/guides", { recursive: true })
    .map((f) => String(f).replaceAll("\\", "/"))
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))
    .map((f) => `src/lib/guides/${f}`),
];

/** The character, its position, and enough text around it to find it by eye. */
function context(text: string, index: number): string {
  return JSON.stringify(text.slice(Math.max(0, index - 30), index + 30));
}

describe.each(FILES)("%s", (file) => {
  const text = readFileSync(file, "utf8");

  it("is in NFC — no decomposed vowel signs", () => {
    const normalized = text.normalize("NFC");
    if (normalized !== text) {
      // Name the first difference rather than printing two whole files.
      const at = [...text].findIndex((_, i) => text[i] !== normalized[i]);
      throw new Error(
        `not NFC at ${at}: ${context(text, at)} — run it through String.prototype.normalize("NFC")`
      );
    }
    expect(normalized).toBe(text);
  });

  it("uses the zero-width joiner only in Sinhala, where conjuncts need it", () => {
    // U+200D is required in Sinhala (්‍ර, ්‍ය) and meaningless in Tamil or Latin;
    // a stray one there is invisible and breaks matching the same way.
    const sinhala = /[඀-෿]/;
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== "‍") continue;
      const neighbours = text.slice(Math.max(0, i - 2), i + 3);
      expect(sinhala.test(neighbours), `ZWJ outside Sinhala at ${i}: ${context(text, i)}`).toBe(true);
    }
  });
});
