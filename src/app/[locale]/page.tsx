import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
import { dictionaries } from "@/lib/i18n/dictionary";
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

export default function LocaleHomePage() {
  return <HomePage />;
}
