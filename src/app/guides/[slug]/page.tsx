import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Reveal } from "@/components/motion/Reveal";
import { getGuide, guides } from "@/lib/guides";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} — LankaSave`,
    description: guide.summary,
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const otherGuides = guides.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <Link href="/#learning" className="text-sm font-medium text-primary hover:underline">
            ← Learning guides
          </Link>

          <Reveal className="mt-4">
            <h1 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">{guide.title}</h1>
            <p className="mt-3 text-base text-ink-muted sm:text-lg">{guide.summary}</p>
            <p className="mt-3 text-xs text-ink-muted">{guide.readMinutes} min read</p>
          </Reveal>

          <Reveal stagger={0.08} className="mt-10 space-y-8">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold text-ink">{section.heading}</h2>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph, i) => (
                    <p key={i} className="text-ink-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </Reveal>

          <div className="mt-10 rounded-xl border border-border-soft bg-accent-soft/60 p-5 text-sm text-ink-muted">
            Original, Sri Lanka-specific explanation — not personalized financial advice, and not a substitute for
            checking current rates, tax rules and product terms with your provider.
          </div>

          {otherGuides.length > 0 && (
            <div className="mt-14">
              <h2 className="text-lg font-bold text-ink">More guides</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {otherGuides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/guides/${g.slug}`}
                      className="block h-full rounded-xl border border-border-soft bg-surface-card p-4 text-sm font-medium text-ink transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                    >
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
