import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import GuideArticle from "@/components/guides/GuideArticle";
import { getGuide, guides } from "@/lib/guides";
import { getLocalizedGuide } from "@/lib/guidesI18n";
import { isLocale, LOCALES } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";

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
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <GuideArticle slug={guide.slug} />
      </main>
      <SiteFooter />
    </>
  );
}
