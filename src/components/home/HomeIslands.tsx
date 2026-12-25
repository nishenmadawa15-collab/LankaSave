"use client";

import dynamic from "next/dynamic";

/**
 * The homepage's on-demand islands. They live here, behind a client
 * boundary, because HomePage itself is a server component now and
 * `dynamic(..., { ssr: false })` has to be declared on the client.
 *
 * This module is the only part of them in the homepage's first-load JS: the
 * `dynamic()` calls and the placeholders below. Everything they import —
 * framer-motion, next/image, the wizard's form state, chart and CSV export —
 * arrives in its own chunk after hydration.
 */

// The wizard is the heaviest thing on the page (its own form state, chart and
// CSV export) and every word in it belongs to a control, not to the page's
// indexable copy — the headings, worked example and guide links all render on
// the server either way. So it loads as its own chunk after the page is
// interactive, with a placeholder holding its space in the meantime.
export const WizardIsland = dynamic(() => import("@/components/home/WizardIsland"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="min-h-[32rem] animate-pulse rounded-3xl border border-border-soft bg-surface-card shadow-lg shadow-primary/5"
    />
  ),
});

// The sticky bottom bar and back-to-top button render nothing at all until the
// hero has scrolled away, so there is no server HTML to lose and nothing to hold
// space for — loading them separately keeps their scroll tracking out of the
// homepage's first-load JS.
export const FloatingActions = dynamic(() => import("@/components/home/FloatingActions"), { ssr: false });

// Decorative photos well below the fold. Loading them separately keeps both
// framer-motion's scroll tracking and next/image's runtime out of the first-load
// JS; the placeholder holds the same space, so nothing shifts when they arrive.
export const BusinessCollage = dynamic(() => import("@/components/home/BusinessCollage"), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="relative pb-[22%] pr-[14%]"><div className="aspect-[16/10] w-full rounded-2xl bg-accent-soft" /></div>,
});

// The slider that drops coins into the hero's clay till. The till itself is
// server-rendered, so the hero is complete before this arrives.
export const HeroSaver = dynamic(() => import("@/components/home/HeroSaver"), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-[11.5rem]" />,
});
