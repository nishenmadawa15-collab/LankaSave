import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { privacyContent } from "@/lib/legalContent";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";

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

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <LegalDocumentView kind="privacy" />
      </main>
      <SiteFooter />
    </>
  );
}
