import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePage from "@/components/home/HomePage";
import { guides } from "@/lib/guides";
import { localizeGuide } from "@/lib/guidesI18n";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { SITE_NAME } from "@/lib/site";

// Title and description come from the hero copy, which is already translated in
// all three languages — so each locale's page carries its own, not English.
export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { heading, paragraph } = dictionaries[locale].hero;
  return {
    title: { absolute: `${SITE_NAME} — ${heading}` },
    description: paragraph,
    alternates: alternatesFor(locale),
  };
}

export default async function LocaleHomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Only this language's guide titles cross into the client component.
  const guideCards = guides.map((guide) => {
    const { slug, title, readMinutes } = localizeGuide(guide, locale);
    return { slug, title, readMinutes };
  });
  return <HomePage guideCards={guideCards} />;
}
