// JSON-LD structured data for the public, per-locale pages.
//
// HARD RULE: every value here must come from content that already exists in the
// repo and is visible to the reader. Nothing is invented to satisfy a schema.
// Deliberately absent, because the site has no honest source for them:
//   - aggregateRating / review / ratingValue — there are no reviews at all, and
//     nowhere on the site collects one.
//   - dateModified on guides — no guide's prose has been rewritten since it was
//     written, so there is nothing to declare that datePublished does not
//     already say. A rewritten guide gets a new writtenOn and this comment goes.
//   - FAQPage — no page has question-and-answer content; guide sections are
//     headings with prose, not Q&A pairs.
//   - sameAs / contactPoint / address / telephone — there is no social account,
//     postal address or phone line, and the one email address (infoContent.ts)
//     is a pre-launch placeholder whose mailbox does not exist yet, so it is not
//     declared as machine-readable contact data. The legal text still carries
//     [[placeholder]] markers for the rest.
//   - potentialAction / SearchAction — the site has no search.
//
// Rendered by server components only, so none of this reaches the client bundle,
// and only each guide's title and summary are included — never the article body,
// which would ship the whole guide to the browser a second time.
import { LOCALES, type Locale } from "./i18n/locale";
import { localePath } from "./i18n/routes";
import { absoluteUrl, SITE_NAME, SITE_URL } from "./site";

/** One node of a page's @graph. */
type Node = Record<string, unknown>;

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** A crumb between the home page and the current page. */
export interface Crumb {
  name: string;
  /** Locale-less path, e.g. "/guides" — the locale segment is added here. */
  path: string;
}

/**
 * Organization and WebSite, emitted once per page by the locale layout.
 *
 * `description` is the locale's own hero paragraph, so a /si page describes
 * itself in Sinhala rather than in English.
 */
export function siteNodes(locale: Locale, description: string): Node[] {
  return [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: SITE_URL,
      description,
      // The brand mark the header renders (src/components/BrandLogo.tsx); the
      // dimensions are the PNG's own pixel size.
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/images/lankasave-logo.png"),
        width: 800,
        height: 267,
      },
      knowsLanguage: [...LOCALES],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: SITE_NAME,
      url: absoluteUrl(localePath(locale)),
      description,
      inLanguage: locale,
      publisher: { "@id": ORGANIZATION_ID },
    },
  ];
}

function breadcrumbNode(locale: Locale, pageUrl: string, trail: readonly Crumb[]): Node {
  const crumbs: Crumb[] = [{ name: SITE_NAME, path: "/" }, ...trail];
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(localePath(locale, crumb.path)),
    })),
  };
}

/** The guide index: the collection itself, the guides it lists, and the trail to it. */
export function guidesIndexNodes(
  locale: Locale,
  page: { name: string; description: string },
  guides: readonly { slug: string; title: string }[],
): Node[] {
  const url = absoluteUrl(localePath(locale, "/guides"));
  return [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: page.name,
      description: page.description,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: guides.map((guide, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: guide.title,
          url: absoluteUrl(localePath(locale, `/guides/${guide.slug}`)),
        })),
      },
    },
    breadcrumbNode(locale, url, [{ name: page.name, path: "/guides" }]),
  ];
}

/**
 * A single guide, as an Article.
 *
 * `contentLocale` is the language of the text actually rendered, which is not
 * always `locale`: an untranslated guide falls back to English (see
 * getLocalizedGuide), and claiming Sinhala for English prose would be a lie.
 *
 * `author` is the organization, not a person: the guides are the site's own
 * original explainers (src/lib/guides.ts) and no page carries a byline, so
 * there is no person to name.
 *
 * `datePublished` comes from the guide's own `writtenOn`, which is why Google
 * no longer warns about a dateless Article.
 */
export function guideArticleNodes(
  locale: Locale,
  contentLocale: Locale,
  guide: { slug: string; title: string; summary: string; writtenOn: string },
  guidesLabel: string,
): Node[] {
  const url = absoluteUrl(localePath(locale, `/guides/${guide.slug}`));
  return [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      url,
      headline: guide.title,
      description: guide.summary,
      // The date the English text was written (src/lib/guides.ts). A translation
      // of it is the same article in another language, not a newer one, so the
      // date does not move when `contentLocale` differs.
      datePublished: guide.writtenOn,
      inLanguage: contentLocale,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntityOfPage: url,
      breadcrumb: { "@id": `${url}#breadcrumb` },
      author: { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
    },
    breadcrumbNode(locale, url, [
      { name: guidesLabel, path: "/guides" },
      { name: guide.title, path: `/guides/${guide.slug}` },
    ]),
  ];
}

/**
 * A single standing page — the legal documents and the trust pages (about,
 * methodology, editorial policy, contact) — plus the trail to it. WebPage, the
 * same type for all of them: `dateModified` is only passed where the document
 * itself carries a version date.
 */
export function docPageNodes(
  locale: Locale,
  path: string,
  doc: { title: string; summary: string },
  dateModified?: string,
): Node[] {
  const url = absoluteUrl(localePath(locale, path));
  return [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: doc.title,
      description: doc.summary,
      inLanguage: locale,
      ...(dateModified ? { dateModified } : {}),
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      publisher: { "@id": ORGANIZATION_ID },
    },
    breadcrumbNode(locale, url, [{ name: doc.title, path }]),
  ];
}

/**
 * Renders a page's nodes as one `application/ld+json` block.
 *
 * A script element with a non-JavaScript type is never executed, so this is
 * data rather than an inline script — it needs no CSP nonce and would survive
 * tightening next.config.ts's `script-src` to nonces. "<" is escaped anyway so
 * no content can close the element early.
 */
export function JsonLd({ nodes }: { nodes: Node[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
