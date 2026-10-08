import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { legalMetadata } from "@/lib/legalContent";

export const metadata: Metadata = {
  title: legalMetadata.terms.title,
  description: legalMetadata.terms.description,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <LegalDocumentView kind="terms" />
      </main>
      <SiteFooter />
    </>
  );
}
