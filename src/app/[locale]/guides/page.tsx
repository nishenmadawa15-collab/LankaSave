import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GuideIndex from "@/components/guides/GuideIndex";
import { guides } from "@/lib/guides";
import { formatMinRead, guideUi, localizeGuide } from "@/lib/guidesI18n";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { guidesIndexNodes, JsonLd } from "@/lib/jsonLd";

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

export default async function GuidesIndexPage({ params }: PageProps<"/[locale]/guides">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { learningGuides, indexIntro, reviewNotice } = guideUi[locale];
  // Only this language's copy crosses into the client component.
  const cards = guides.map((source) => {
    const guide = localizeGuide(source, locale);
    return {
      slug: guide.slug,
      title: guide.title,
      summary: guide.summary,
      minRead: formatMinRead(locale, guide.readMinutes),
    };
  });

  return (
    <>
      {/* Built from the same cards the page renders — no extra content. */}
      <JsonLd nodes={guidesIndexNodes(locale, { name: learningGuides, description: indexIntro }, cards)} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <GuideIndex locale={locale} ui={{ learningGuides, indexIntro, reviewNotice }} cards={cards} />
      </main>
      <SiteFooter />
    </>
  );
}
