import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { draftNotices, LEGAL_LAST_UPDATED, legalUi, termsContent } from "@/lib/legalContent";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { JsonLd, legalPageNodes } from "@/lib/jsonLd";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const doc = termsContent[locale];
  return {
    title: doc.title,
    description: doc.summary,
    alternates: alternatesFor(locale, "/terms"),
  };
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const doc = termsContent[locale];
  return (
    <>
      {/* dateModified is the document's own version date, not build time. */}
      <JsonLd nodes={legalPageNodes(locale, "/terms", doc, LEGAL_LAST_UPDATED)} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {/* Only this language's document crosses into the client component. */}
        <LegalDocumentView
          kind="terms"
          locale={locale}
          doc={doc}
          ui={legalUi[locale]}
          notices={draftNotices}
        />
      </main>
      <SiteFooter />
    </>
  );
}
