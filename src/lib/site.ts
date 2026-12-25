import { LOCALES } from "./i18n/locale";
import { localePath } from "./i18n/routes";
import { CALCULATOR_SLUGS } from "./calculatorRoutes";

// Public site identity used by metadata, the sitemap, robots.txt and the manifest.
//
// The production domain isn't bought yet. Everything that needs an absolute URL
// reads SITE_URL, so switching domain later is one environment variable:
//   NEXT_PUBLIC_SITE_URL=https://lankasave.lk
// (set it on every deployment — the real host AND the Netlify preview — so
// canonical URLs always point at the real domain).

export const DEFAULT_SITE_URL = "https://lankasave.netlify.app";

export const SITE_NAME = "LankaSave";

export const SITE_DESCRIPTION =
  "Plan your savings goal in LKR — in Sinhala, English and Tamil. Enter your budget, set a goal and compare dated, sourced Sri Lankan deposit and savings products.";

/**
 * The one share card, drawn by src/app/opengraph-image.tsx and used by every
 * page. The two root layouts (see src/app/rootDocument.tsx) sit in different
 * branches of the app tree from that file, so neither picks it up by Next's
 * file convention; rootMetadata names it instead, and this is what both sides
 * agree on.
 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  alt: "LankaSave — Plan your savings goal in Sinhala, English and Tamil",
  type: "image/png",
  width: 1200,
  height: 630,
} as const;

/** Normalise an origin: trim, require http(s), drop any trailing slash/path. Falls back on bad input. */
export function resolveSiteUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return DEFAULT_SITE_URL;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return DEFAULT_SITE_URL;
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export function isNetlifyHost(siteUrl: string): boolean {
  try {
    return new URL(siteUrl).hostname.endsWith(".netlify.app");
  } catch {
    return false;
  }
}

/**
 * Whether search engines may index this deployment.
 *
 * - `SITE_NOINDEX=true` always blocks indexing (any host — e.g. a staging copy).
 * - A build running on Netlify (Netlify sets `NETLIFY=true`) whose SITE_URL is
 *   NOT a *.netlify.app address is a preview mirror of the real domain: it must
 *   not compete with it in search, so it is noindexed (its canonical URLs already
 *   point at the real domain).
 * - Otherwise indexing is allowed. Today, with no domain bought, the Netlify site
 *   is the only public copy, so it stays indexable.
 */
export function isIndexable(env: Record<string, string | undefined>, siteUrl: string): boolean {
  if (env.SITE_NOINDEX === "true") return false;
  if (env.NETLIFY === "true" && !isNetlifyHost(siteUrl)) return false;
  return true;
}

export const SITE_INDEXABLE = isIndexable(process.env, SITE_URL);

/** Public, crawlable routes (besides the individual guides). */
export const PUBLIC_ROUTES = [
  "/",
  "/guides",
  "/about",
  "/methodology",
  "/editorial",
  "/contact",
  "/privacy",
  "/terms",
] as const;

/** Private or utility routes that must never be indexed. */
export const PRIVATE_ROUTE_PREFIXES = [
  "/api/",
  "/account",
  "/sign-in",
  "/sign-up",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
] as const;

export function absoluteUrl(path: string, siteUrl: string = SITE_URL): string {
  return new URL(path, siteUrl).toString();
}

// ---- sitemap.xml / robots.txt builders (pure, so they can be unit-tested) ----

export interface SitemapEntry {
  url: string;
  lastModified?: string;
  changeFrequency?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
  /** hreflang → URL, so every language of a page is listed with the page itself. */
  alternates?: { languages: Record<string, string> };
}

/**
 * One entry per page per language. Each carries the full hreflang set, which is
 * how a sitemap tells search engines that /en/guides, /si/guides and /ta/guides
 * are the same page in three languages rather than three competing pages.
 */
export function buildSitemap(siteUrl: string, guideSlugs: string[], legalUpdated: string): SitemapEntry[] {
  const pages: { path: string; changeFrequency: SitemapEntry["changeFrequency"]; priority: number; lastModified?: string }[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/money", changeFrequency: "monthly", priority: 0.9 },
    { path: "/guides", changeFrequency: "monthly", priority: 0.8 },
    // The standalone calculators: tools, so they change with the engine, not
    // with a date. Read from the same list the route builds its pages from, so
    // a new calculator cannot be published and left out of the sitemap.
    ...CALCULATOR_SLUGS.map((slug) => ({
      path: `/calculators/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...guideSlugs.map((slug) => ({ path: `/guides/${slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    // The trust pages carry no version date of their own, so no lastModified.
    { path: "/about", changeFrequency: "yearly" as const, priority: 0.5 },
    { path: "/methodology", changeFrequency: "yearly" as const, priority: 0.5 },
    { path: "/editorial", changeFrequency: "yearly" as const, priority: 0.5 },
    { path: "/contact", changeFrequency: "yearly" as const, priority: 0.5 },
    { path: "/disclaimer", changeFrequency: "yearly" as const, priority: 0.5, lastModified: legalUpdated },
    { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3, lastModified: legalUpdated },
    { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3, lastModified: legalUpdated },
  ];

  return pages.flatMap((page) => {
    const languages: Record<string, string> = {};
    for (const locale of LOCALES) languages[locale] = absoluteUrl(localePath(locale, page.path), siteUrl);
    languages["x-default"] = languages.en;

    return LOCALES.map((locale) => ({
      url: absoluteUrl(localePath(locale, page.path), siteUrl),
      ...(page.lastModified ? { lastModified: page.lastModified } : {}),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages },
    }));
  });
}

export interface RobotsConfig {
  rules: { userAgent: string; allow: string; disallow: string[] };
  sitemap?: string;
  host?: string;
}

/**
 * Crawling stays allowed even on a noindexed preview: crawlers must be able to
 * fetch pages to see their `noindex` tag (a robots.txt block alone can leave bare
 * URLs in search results). Only indexable deployments advertise a sitemap.
 */
export function buildRobots(siteUrl: string, indexable: boolean): RobotsConfig {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...PRIVATE_ROUTE_PREFIXES] },
    ...(indexable ? { sitemap: absoluteUrl("/sitemap.xml", siteUrl), host: siteUrl } : {}),
  };
}
