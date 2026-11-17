import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { draftNotices, LEGAL_LAST_UPDATED, legalUi, privacyContent } from "@/lib/legalContent";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { JsonLd, legalPageNodes } from "@/lib/jsonLd";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const doc = privacyContent[locale];
  return {
    title: doc.title,
    description: doc.summary,
    alternates: alternatesFor(locale, "/privacy"),
  };
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const doc = privacyContent[locale];
  return (
    <>
      {/* dateModified is the document's own version date, not build time. */}
      <JsonLd nodes={legalPageNodes(locale, "/privacy", doc, LEGAL_LAST_UPDATED)} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {/* Only this language's document crosses into the client component. */}
        <LegalDocumentView
          kind="privacy"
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
