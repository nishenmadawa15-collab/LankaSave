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
        <header className="bg-hero text-white">
          <div className="mx-auto max-w-3xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
            <Link
              href="/#learning"
              className="inline-flex min-h-9 items-center rounded-full bg-white/10 px-3.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
            >
              ← Learning guides
            </Link>
            <Reveal className="mt-6">
              <h1 className="text-3xl font-extrabold leading-tight sm:text-[2.6rem]">{guide.title}</h1>
              <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">{guide.summary}</p>
              <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gold">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                {guide.readMinutes} min read
              </p>
            </Reveal>
          </div>
        </header>

        <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <Reveal stagger={0.08} className="space-y-10">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="border-l-4 border-gold pl-4 text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph, i) => (
                    <p key={i} className="text-[1.05rem] leading-relaxed text-ink-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </Reveal>

          <div className="mt-12 rounded-2xl border border-border-soft bg-accent-soft/60 p-5 text-sm leading-relaxed text-ink-muted">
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
                      className="block h-full rounded-2xl border border-border-soft bg-surface-card p-4 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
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
