import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import NotFoundContent from "@/components/document/NotFoundContent";
import en from "@/lib/i18n/dictionary.en";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { SITE_NAME } from "@/lib/site";
import RootDocument, { rootMetadata, rootViewport } from "./rootDocument";

/**
 * The 404 for an address that matches no route at all.
 *
 * It exists because the app has two root layouts (see rootDocument.tsx): there
 * is no single layout Next could compose a root not-found.tsx into, so without
 * this file Next wraps its own bare <html><body> around the 404 — no lang, no
 * fonts, and no theme script, which leaves the page permanently in light mode.
 * This is the case next.config.ts's `experimental.globalNotFound` is for, and
 * why that flag is on.
 *
 * notFound() raised inside a route keeps using the ordinary not-found boundary
 * of its own segment — src/app/[locale]/not-found.tsx.
 */
export const metadata: Metadata = {
  ...rootMetadata,
  title: `Page not found — ${SITE_NAME}`,
  robots: { index: false, follow: true },
};

export const viewport = rootViewport;

// An unmatched URL carries no locale, so this renders in English and switches to
// the visitor's stored preference once mounted (see LocaleProvider).
export default function GlobalNotFound() {
  return (
    <RootDocument lang="en">
      <LocaleProvider dictionary={en}>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          <NotFoundContent />
        </main>
        <SiteFooter />
      </LocaleProvider>
    </RootDocument>
  );
}
