import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GuideIndex from "@/components/guides/GuideIndex";

export const metadata: Metadata = {
  title: "Learning guides",
  alternates: { canonical: "/guides" },
  description: "Original, Sri Lanka-specific savings and investment explainers.",
};

export default function GuidesIndexPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <GuideIndex />
      </main>
      <SiteFooter />
    </>
  );
}
