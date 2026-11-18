import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { contactContent } from "@/lib/infoContent";
import { legalUi } from "@/lib/legalContent";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { docPageNodes, JsonLd } from "@/lib/jsonLd";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const doc = contactContent[locale];
  return {
    title: doc.title,
    description: doc.summary,
    alternates: alternatesFor(locale, "/contact"),
  };
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const doc = contactContent[locale];
  return (
    <>
      {/* No dateModified: this page has no version date of its own, unlike the legal documents. */}
      <JsonLd nodes={docPageNodes(locale, "/contact", doc)} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {/* Only this language's document crosses into the client component. */}
        <LegalDocumentView locale={locale} doc={doc} ui={legalUi[locale]} />
      </main>
      <SiteFooter />
    </>
  );
}
