/* eslint-disable @next/next/no-img-element -- deliberate: the <img> below still
   goes through Next's image optimizer, it just builds the srcset at build time
   instead of shipping 42.6 KB of client runtime to do it. See the note on the
   component. */

"use client";

import { useRef, type PointerEvent } from "react";

/** Widths the Next image optimizer is configured to serve (its default deviceSizes). */
const PHOTO = "/images/family-planning-together.jpg";
const optimized = (width: number) => `/_next/image?url=${encodeURIComponent(PHOTO)}&w=${width}&q=75`;

/**
 * Hero photo with layered motion: a slow zoom-in on load, scroll parallax, a gentle
 * pointer tilt on desktop, and two floating info cards.
 *
 * Every animation here is CSS (globals.css, `hero-*`), not framer-motion: this is
 * the one visual above the fold on the homepage, and anything it imports lands in
 * that route's first-load JS. prefers-reduced-motion is honoured by the global
 * reduce rule in globals.css, as <MotionConfig reducedMotion="user"> used to do.
 *
 * The photo is a plain <img> pointed at the image optimizer rather than
 * next/image, for the same reason BrandLogo is: next/image's client runtime costs
 * 42.6 KB of first-load JS to produce the srcset below, which is static.
 * ponytail: the optimizer runs on the server, so a static export would need
 * pre-generated WebP files here instead.
 */
export default function HeroVisual({ badgeLine1, badgeLine2 }: { badgeLine1: string; badgeLine2: string }) {
  // The pointer tilt is two angles that ease towards wherever the mouse is, which
  // a CSS transition does as well as a spring. Same ranges as before: ±5deg on X
  // (inverted), ±6deg on Y.
  const cardRef = useRef<HTMLDivElement>(null);

  function setTilt(x: number, y: number) {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--tilt-x", `${y * -10}deg`);
    card.style.setProperty("--tilt-y", `${x * 12}deg`);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt((e.clientX - rect.left) / rect.width - 0.5, (e.clientY - rect.top) / rect.height - 0.5);
  }

  function resetTilt() {
    setTilt(0, 0);
  }

  return (
    <div className="relative [perspective:1200px]" onPointerMove={handlePointerMove} onPointerLeave={resetTilt}>
      {/* Soft colour wash behind the photo */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-6 -z-10">
        <div className="hero-blob-a absolute right-0 top-0 h-48 w-48 rounded-full bg-gold/25 blur-3xl" />
        <div className="hero-blob-b absolute bottom-0 left-4 h-40 w-40 rounded-full bg-teal-300/20 blur-3xl" />
      </div>

      <div
        ref={cardRef}
        className="hero-tilt relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-accent-soft shadow-2xl shadow-black/30 ring-1 ring-white/15"
      >
        {/* Two nested elements because each animates `transform`: the outer one
            drifts with the scroll, the inner one settles out of its zoom. */}
        <div className="hero-parallax absolute inset-[-8%]">
          <div className="hero-photo h-full w-full">
            <img
              src={optimized(1200)}
              srcSet={`${optimized(640)} 640w, ${optimized(828)} 828w, ${optimized(1200)} 1200w`}
              sizes="(min-width: 1024px) 600px, 100vw"
              alt="A Sri Lankan family — a girl, her mother and father — smiling together as they plan their savings with a notebook and laptop at home"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-[70%_center]"
            />
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
      </div>

      {/* Goal ring card */}
      <div aria-hidden="true" className="hero-card-top absolute right-3 top-3 sm:-right-5 sm:-top-5">
        <div className="hero-bob-up flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur">
          <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90">
            <circle cx="20" cy="20" r="16" fill="none" stroke="var(--accent-soft)" strokeWidth="5" />
            {/* 68% of the circle, drawn on with stroke-dashoffset — see .hero-ring. */}
            <circle className="hero-ring" cx="20" cy="20" r="16" fill="none" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <div className="leading-tight">
            <p className="tabular-nums text-sm font-bold text-ink">1,000,000.00 LKR</p>
            <p className="tabular-nums text-xs font-semibold text-primary">68%</p>
          </div>
        </div>
      </div>

      {/* Live calculator badge */}
      <div className="hero-card-bottom absolute -bottom-6 left-3 sm:-bottom-7 sm:-left-6">
        <div className="hero-bob-down flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-card/95 px-4 py-3 shadow-lg backdrop-blur">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/15 motion-reduce:animate-none" />
            <svg viewBox="0 0 24 24" aria-hidden="true" className="relative h-6 w-6">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-medium text-ink-muted">{badgeLine1}</p>
            <p className="text-sm font-bold text-ink">{badgeLine2}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
