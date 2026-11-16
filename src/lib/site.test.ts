import { describe, expect, it } from "vitest";
import { guides } from "./guides";
import { LEGAL_LAST_UPDATED, legalUi, privacyContent, splitPlaceholders, termsContent } from "./legalContent";
import { LOCALES } from "./i18n/locale";
import {
  buildRobots,
  buildSitemap,
  DEFAULT_SITE_URL,
  isIndexable,
  isNetlifyHost,
  PRIVATE_ROUTE_PREFIXES,
  resolveSiteUrl,
} from "./site";

describe("resolveSiteUrl", () => {
  it("falls back to the Netlify preview when unset or invalid", () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("not a url")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("ftp://lankasave.lk")).toBe(DEFAULT_SITE_URL);
  });

  it("normalises to an origin without a trailing slash", () => {
    expect(resolveSiteUrl(" https://lankasave.lk/ ")).toBe("https://lankasave.lk");
    expect(resolveSiteUrl("https://lankasave.lk/some/path")).toBe("https://lankasave.lk");
  });
});

describe("isIndexable", () => {
  it("indexes the Netlify site while it is the only public copy", () => {
    expect(isNetlifyHost(DEFAULT_SITE_URL)).toBe(true);
    expect(isIndexable({ NETLIFY: "true" }, DEFAULT_SITE_URL)).toBe(true);
  });

  it("noindexes a Netlify build that mirrors a real domain", () => {
    expect(isIndexable({ NETLIFY: "true" }, "https://lankasave.lk")).toBe(false);
  });

  it("indexes the real host and honours SITE_NOINDEX", () => {
    expect(isIndexable({}, "https://lankasave.lk")).toBe(true);
    expect(isIndexable({ SITE_NOINDEX: "true" }, "https://lankasave.lk")).toBe(false);
  });
});

describe("buildSitemap", () => {
  const site = "https://lankasave.lk";
  const entries = buildSitemap(
    site,
    guides.map((g) => g.slug),
    LEGAL_LAST_UPDATED,
  );
  const urls = entries.map((e) => e.url);

  it("lists home, guides, every guide, privacy and terms in every language", () => {
    for (const locale of LOCALES) {
      expect(urls).toContain(`${site}/${locale}`);
      expect(urls).toContain(`${site}/${locale}/guides`);
      for (const g of guides) expect(urls).toContain(`${site}/${locale}/guides/${g.slug}`);
      expect(urls).toContain(`${site}/${locale}/privacy`);
      expect(urls).toContain(`${site}/${locale}/terms`);
    }
    expect(urls).toHaveLength((guides.length + 4) * LOCALES.length);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("gives every entry the full hreflang set, with English as x-default", () => {
    for (const entry of entries) {
      const languages = entry.alternates?.languages ?? {};
      expect(Object.keys(languages).sort()).toEqual(["en", "si", "ta", "x-default"]);
      expect(languages["x-default"]).toBe(languages.en);
      // Every alternate is the same page, just under a different locale segment.
      const paths = LOCALES.map((l) => new URL(languages[l]).pathname.replace(`/${l}`, "") || "/");
      expect(new Set(paths).size).toBe(1);
    }
  });

  it("lists the unprefixed root nowhere — it only redirects", () => {
    expect(urls).not.toContain(`${site}/`);
  });

  it("never lists private routes", () => {
    for (const url of urls) {
      const path = new URL(url).pathname;
      for (const prefix of PRIVATE_ROUTE_PREFIXES) expect(path.startsWith(prefix)).toBe(false);
    }
  });
});

describe("buildRobots", () => {
  it("disallows the API, account and auth pages and points to the sitemap", () => {
    const robots = buildRobots("https://lankasave.lk", true);
    expect(robots.rules.allow).toBe("/");
    expect(robots.rules.disallow).toEqual(
      expect.arrayContaining(["/api/", "/account", "/sign-in", "/sign-up", "/verify-email", "/forgot-password", "/reset-password"]),
    );
    expect(robots.sitemap).toBe("https://lankasave.lk/sitemap.xml");
  });

  it("does not advertise a sitemap on a noindexed deployment", () => {
    expect(buildRobots("https://lankasave.lk", false).sitemap).toBeUndefined();
  });
});

describe("legal content", () => {
  it("has the same section structure in every language", () => {
    for (const content of [privacyContent, termsContent]) {
      const ids = content.en.sections.map((s) => s.id);
      for (const locale of LOCALES) {
        expect(content[locale].sections.map((s) => s.id)).toEqual(ids);
        expect(content[locale].highlights).toHaveLength(content.en.highlights.length);
        content[locale].sections.forEach((section, i) => {
          const en = content.en.sections[i];
          expect(section.blocks.length).toBe(en.blocks.length);
          section.blocks.forEach((block, j) => {
            const enBlock = en.blocks[j];
            expect(typeof block).toBe(typeof enBlock);
            if (typeof block !== "string" && typeof enBlock !== "string") {
              expect(block.list).toHaveLength(enBlock.list.length);
            }
          });
        });
      }
    }
  });

  it("has a draft notice in every language and no empty strings", () => {
    for (const locale of LOCALES) {
      expect(legalUi[locale].draftNotice.length).toBeGreaterThan(10);
      const json = JSON.stringify([legalUi[locale], privacyContent[locale], termsContent[locale]]);
      expect(json).not.toMatch(/""/);
    }
  });

  it("splits [[placeholders]] for highlighting", () => {
    expect(splitPlaceholders("Email [[contact — tbd]] now")).toEqual([
      { text: "Email ", placeholder: false },
      { text: "[contact — tbd]", placeholder: true },
      { text: " now", placeholder: false },
    ]);
    expect(splitPlaceholders("plain")).toEqual([{ text: "plain", placeholder: false }]);
  });
});
