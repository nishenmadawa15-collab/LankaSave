import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MoneyMount from "@/components/money/MoneyMount";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { isLocale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { docPageNodes, JsonLd } from "@/lib/jsonLd";
import { moneyCopy } from "@/lib/moneyCopy";

export async function generateMetadata({ params }: PageProps<"/[locale]/money">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = moneyCopy[locale];
  return { title: copy.title, description: copy.lead, alternates: alternatesFor(locale, "/money") };
}

export default async function MoneyPage({ params }: PageProps<"/[locale]/money">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = moneyCopy[locale];
  return (
    <>
      <JsonLd nodes={docPageNodes(locale, "/money", { title: copy.title, summary: copy.lead })} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{copy.title}</h1>
          <p className="mt-2 max-w-2xl text-ink-muted sm:text-lg">{copy.lead}</p>
          <div className="mt-6">
            {/* Only this language's words cross into the browser. */}
            <MoneyMount copy={copy} />
          </div>
          <h2 className="mt-12 text-xl font-bold text-ink">{copy.howTitle}</h2>
          <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            {copy.how.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
