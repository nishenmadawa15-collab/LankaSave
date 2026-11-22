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

const INDIC = /[\u0B80-\u0BFF\u0D80-\u0DFF]/;

// Every file under src/ that actually holds Sinhala or Tamil, found by looking
// rather than by keeping a list. The list this replaces was wrong twice: it
// globbed src/lib/guides one level deep, so the per-locale translation files
// were invisible to it, and it never named src/lib/email.ts at all — 1,200
// characters of Sinhala and Tamil that go to real inboxes. A list of filenames
// goes stale every time the site grows a page; a file that gains its first
// Sinhala word is covered here the moment it does.
//
// Tests are left out on purpose: a fixture is compared against the source it
// came from, so a bad paste there fails its own test, and this file's own
// header quotes a decomposed pair deliberately.
const FILES = readdirSync("src", { recursive: true })
  .map((f) => `src/${String(f).replaceAll("\\", "/")}`)
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
  .filter((f) => INDIC.test(readFileSync(f, "utf8")));

it("finds the files to check", () => {
  // Guards the discovery above: a moved directory or a changed extension would
  // otherwise empty the list, and describe.each of nothing passes silently.
  expect(FILES).toContain("src/lib/i18n/dictionary.ta.ts");
  expect(FILES).toContain("src/lib/guides/translations/si.ts");
  expect(FILES).toContain("src/lib/email.ts");
  expect(FILES.length).toBeGreaterThan(10);
});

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

  it("keeps Tamil and Sinhala out of each other's words", () => {
    // Found the hard way a second time, on 2026-11-22. Four words were half in
    // the wrong script: the glossary's Tamil for trustee, அறங்காவலர், ended in
    // a Sinhala al-lakuna (U+0DCA) where the Tamil virama (U+0BCD) belongs, and
    // so did தமிழ் in the Sinhala About page — shipped text. Every character is
    // individually valid, the rendering is pixel-identical, and the two checks
    // in this file pass, so nothing caught it. The cost is the same as a
    // decomposed vowel sign: a correctly typed search never finds the word, so
    // a reviewer's find-and-replace silently skips it.
    //
    // A run is characters of either block, plus ZWJ, with nothing between them.
    // Latin letters, digits, punctuation and spaces all end one, so "සිංහල,
    // English සහ தமிழ்" is two runs rather than one mixed word.
    const RUN = /[\u0B80-\u0BFF\u0D80-\u0DFF\u200D]+/g;
    const tamil = /[\u0B80-\u0BFF]/;
    const sinhala = /[\u0D80-\u0DFF]/;
    for (const match of text.matchAll(RUN)) {
      const word = match[0];
      const both = tamil.test(word) && sinhala.test(word);
      expect(
        both,
        `Tamil and Sinhala in one word at ${match.index}: ${context(text, match.index)}`
      ).toBe(false);
    }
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
