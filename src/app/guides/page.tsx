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
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <Reveal className="max-w-2xl">
            <h1 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">Learning guides</h1>
            <p className="mt-3 text-base text-ink-muted sm:text-lg">
              Original, Sri Lanka-specific explanations, written to be read once and still be accurate a year from
              now — not a thin page generated for every possible search term.
            </p>
          </Reveal>

          <Reveal stagger={0.07} className="mt-10 grid gap-4 sm:grid-cols-2">
            {guides.map((guide) => (
              <RevealItem key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="block h-full rounded-xl border border-border-soft bg-surface-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                >
                  <h2 className="font-semibold text-ink">{guide.title}</h2>
                  <p className="mt-2 text-sm text-ink-muted">{guide.summary}</p>
                  <p className="mt-3 text-xs font-medium text-ink-muted">{guide.readMinutes} min read</p>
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
