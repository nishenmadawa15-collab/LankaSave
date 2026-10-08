import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { legalMetadata } from "@/lib/legalContent";

export const metadata: Metadata = {
  title: legalMetadata.privacy.title,
  description: legalMetadata.privacy.description,
  alternates: { canonical: "/privacy" },
};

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
