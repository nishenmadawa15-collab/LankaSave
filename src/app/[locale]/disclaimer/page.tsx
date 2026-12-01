import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DocumentView from "@/components/document/DocumentView";
import { disclaimerContent, draftNotices, LEGAL_LAST_UPDATED, legalUi } from "@/lib/legalContent";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { docPageNodes, JsonLd } from "@/lib/jsonLd";

export async function generateMetadata({ params }: PageProps<"/[locale]/disclaimer">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const doc = disclaimerContent[locale];
  return {
    title: doc.title,
    description: doc.summary,
    alternates: alternatesFor(locale, "/disclaimer"),
  };
}

export default async function DisclaimerPage({ params }: PageProps<"/[locale]/disclaimer">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const doc = disclaimerContent[locale];
  return (
    <>
      {/* dateModified is the document's own version date, not build time. */}
      <JsonLd nodes={docPageNodes(locale, "/disclaimer", doc, LEGAL_LAST_UPDATED)} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {/* Only this language's document crosses into the client component. */}
        <DocumentView
          kind="disclaimer"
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
