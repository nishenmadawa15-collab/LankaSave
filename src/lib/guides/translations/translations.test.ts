import { describe, expect, it } from "vitest";
import { guides } from "../index";
import { si } from "./si";
import { ta } from "./ta";

// A translation that is the wrong SHAPE does not fail, it silently serves
// English: localizeGuide() falls back per field and per section, so a short
// `sections` array, a reordered one, or a `body` with fewer paragraphs than the
// English leaves part of the page in English with nothing to show that it did.
// Every agent that has written a translation so far verified this by hand and
// threw the script away; this is that check, kept.
//
// It deliberately does NOT require a guide to be translated — a language is
// allowed to be behind. It only holds the translations that do exist to the
// shape of their English source.

const locales = { si, ta };

describe.each(Object.entries(locales))("%s", (_locale, translations) => {
  it("translates only guides that exist", () => {
    const slugs = guides.map((g) => g.slug);
    // Without this the loops below pass an empty object, so a locale file that
    // failed to export would look like a clean run.
    expect(Object.keys(translations).length).toBeGreaterThan(0);
    for (const slug of Object.keys(translations)) {
      expect(slugs, `${slug}: no English guide with this slug`).toContain(slug);
    }
  });

  it("matches the English section and paragraph shape", () => {
    for (const [slug, t] of Object.entries(translations)) {
      const guide = guides.find((g) => g.slug === slug);
      if (!guide || !t.sections) continue;
      expect(t.sections.length, `${slug}: section count`).toBe(guide.sections.length);
      guide.sections.forEach((section, i) => {
        const translated = t.sections?.[i];
        expect(translated?.heading, `${slug}: section ${i} heading missing`).toBeTruthy();
        expect(translated?.body.length, `${slug}: section ${i} paragraph count`).toBe(section.body.length);
        translated?.body.forEach((paragraph, j) => {
          expect(paragraph.trim(), `${slug}: section ${i} paragraph ${j} is empty`).not.toBe("");
        });
      });
    }
  });

  it("gives every translated guide a title and a summary", () => {
    for (const [slug, t] of Object.entries(translations)) {
      expect(t.title?.trim(), `${slug}: title`).toBeTruthy();
      expect(t.summary?.trim(), `${slug}: summary`).toBeTruthy();
    }
  });
});
