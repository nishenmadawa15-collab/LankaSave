import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GuideArticle from "@/components/guides/GuideArticle";
import { guides } from "@/lib/guides";
import { formatMinRead, getLocalizedGuide, guideUi, isGuideTranslated, localizeGuide } from "@/lib/guidesI18n";
import { isLocale, LOCALES } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { guideArticleNodes, JsonLd } from "@/lib/jsonLd";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => guides.map((g) => ({ locale, slug: g.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/guides/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  // Falls back to the English guide where no translation exists yet.
  const guide = getLocalizedGuide(slug, locale);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.summary,
    alternates: alternatesFor(locale, `/guides/${slug}`),
  };
}

export default async function GuidePage({ params }: PageProps<"/[locale]/guides/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const guide = getLocalizedGuide(slug, locale);
  if (!guide) notFound();

  const { backToGuides, reviewNotice, disclaimer, moreGuides, learningGuides, sourcesHeading, checkedOn } =
    guideUi[locale];
  const translated = isGuideTranslated(guide.slug, locale);
  // What the reader actually gets: an untranslated guide falls back to English,
  // so the structured data must not claim Sinhala or Tamil for English prose.
  const contentLocale = locale === "en" || translated ? locale : "en";
  // Only this guide, in this language, crosses into the client component.
  const otherGuides = guides
    .filter((g) => g.slug !== guide.slug)
    .slice(0, 3)
    .map((g) => ({ slug: g.slug, title: localizeGuide(g, locale).title }));

  return (
    <>
      {/* Title and summary only — the article body is not duplicated here. */}
      <JsonLd nodes={guideArticleNodes(locale, contentLocale, guide, learningGuides)} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <GuideArticle
          locale={locale}
          guide={guide}
          minRead={formatMinRead(locale, guide.readMinutes)}
          ui={{ backToGuides, reviewNotice, disclaimer, moreGuides, sourcesHeading, checkedOn }}
          translated={translated}
          otherGuides={otherGuides}
        />
      </main>
      <SiteFooter />
    </>
  );
}
