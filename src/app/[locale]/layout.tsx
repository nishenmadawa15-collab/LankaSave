import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { isLocale, LOCALES, OG_LOCALES } from "@/lib/i18n/locale";
import { JsonLd, siteNodes } from "@/lib/jsonLd";
import RootDocument, { rootMetadata, rootViewport } from "../rootDocument";

/**
 * The root metadata, with the share card declaring the language this URL serves
 * rather than English for all three. Pages set their own title, description and
 * alternates on top and never touch openGraph, so this is the only place it is
 * decided.
 */
export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return rootMetadata;
  return {
    ...rootMetadata,
    openGraph: {
      ...rootMetadata.openGraph,
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((code) => code !== locale).map((code) => OG_LOCALES[code]),
    },
  };
}

export const viewport = rootViewport;

/** Only the three published languages exist as URLs; anything else is a 404. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

/**
 * Root layout for the public pages. It owns <html> so the served markup declares
 * the language this URL is for — a client effect would be too late for crawlers,
 * screen readers and the html:lang(si) / html:lang(ta) font rules.
 */
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // The server picks the one language this URL is for: the other two never
  // reach the browser.
  const dictionary = dictionaries[locale];
  return (
    <RootDocument lang={locale}>
      <LocaleProvider initialLocale={locale} dictionary={dictionary}>
        {/* Organization + WebSite, in this page's language. Pages add their own
            Article / WebPage / BreadcrumbList nodes on top. */}
        <JsonLd nodes={siteNodes(locale, dictionary.hero.paragraph)} />
        {children}
      </LocaleProvider>
    </RootDocument>
  );
}
