import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolMount, { type ToolName } from "@/components/calculator/ToolMount";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { ToolPageCopy } from "@/lib/i18n/dictionary";
import { isLocale, type Locale } from "@/lib/i18n/locale";
import { alternatesFor } from "@/lib/i18n/routes";
import { docPageNodes, JsonLd } from "@/lib/jsonLd";

/**
 * One page for all three standalone calculators: they differ only in their copy
 * and in which form is mounted, and the slug is what the URL has to spell out.
 */
const TOOLS: Record<string, ToolName> = {
  "emergency-fund": "emergencyFund",
  retirement: "retirement",
  pawning: "pawning",
  "fixed-deposit": "fixedDeposit",
  "housing-loan": "housingLoan",
};

export function generateStaticParams() {
  return Object.keys(TOOLS).map((tool) => ({ tool }));
}

/** The one language this URL is for, or null when either segment is not a page we publish. */
function readCopy(locale: string, tool: string): { locale: Locale; name: ToolName; copy: ToolPageCopy } | null {
  const name = TOOLS[tool];
  if (!isLocale(locale) || !name) return null;
  return { locale, name, copy: dictionaries[locale].tools[name] };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/calculators/[tool]">): Promise<Metadata> {
  const { locale, tool } = await params;
  const page = readCopy(locale, tool);
  if (!page) return {};
  return {
    title: page.copy.title,
    description: page.copy.lead,
    alternates: alternatesFor(page.locale, `/calculators/${tool}`),
  };
}

export default async function CalculatorToolPage({ params }: PageProps<"/[locale]/calculators/[tool]">) {
  const { locale, tool } = await params;
  const page = readCopy(locale, tool);
  if (!page) notFound();
  const { copy } = page;
  const dict = dictionaries[page.locale];

  return (
    <>
      {/* No dateModified: the calculator has no version date of its own. */}
      <JsonLd
        nodes={docPageNodes(page.locale, `/calculators/${tool}`, { title: copy.title, summary: copy.lead })}
      />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <span className="block h-1 w-12 rounded-full bg-gold" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-ink sm:text-[2.1rem]">{copy.title}</h1>
          <p className="mt-3 leading-relaxed text-ink-muted sm:text-lg">{copy.lead}</p>

          <div className="mt-8">
            <ToolMount tool={page.name} />
          </div>

          <h2 className="mt-12 text-xl font-bold text-ink">{dict.tools.assumptionsHeading}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            {copy.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-ink-muted">{dict.hero.disclaimer}</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
