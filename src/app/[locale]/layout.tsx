import { notFound } from "next/navigation";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { isLocale, LOCALES } from "@/lib/i18n/locale";

/** Only the three published languages exist as URLs; anything else is a 404. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>;
}
