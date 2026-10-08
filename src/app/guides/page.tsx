import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { guides } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Learning guides — LankaSave",
  description: "Original, Sri Lanka-specific savings and investment explainers.",
};

export default function GuidesIndexPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <section className="bg-hero text-white">
          <div className="mx-auto max-w-5xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
            <Reveal className="max-w-2xl">
              <span className="block h-1 w-12 rounded-full bg-gold" aria-hidden="true" />
              <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">Learning guides</h1>
              <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">
                Original, Sri Lanka-specific explanations, written to be read once and still be accurate a year from
                now — not a thin page generated for every possible search term.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <Reveal stagger={0.07} className="grid gap-4 sm:grid-cols-2">
            {guides.map((guide) => (
              <RevealItem key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border-soft bg-surface-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                >
                  <h2 className="text-lg font-bold text-ink">{guide.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{guide.summary}</p>
                  <p className="mt-auto flex items-center justify-between pt-4 text-xs font-medium text-ink-muted">
                    {guide.readMinutes} min read
                    <span aria-hidden="true" className="text-base text-primary transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </p>
                </Link>
              </RevealItem>
            ))}
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
