import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GuideIndex from "@/components/guides/GuideIndex";
import { guideUi } from "@/lib/guidesI18n";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";

export async function generateMetadata({ params }: PageProps<"/[locale]/guides">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = guideUi[locale];
  return {
    title: ui.learningGuides,
    description: ui.indexIntro,
    alternates: alternatesFor(locale, "/guides"),
  };
}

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
