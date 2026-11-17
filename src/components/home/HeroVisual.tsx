"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { m, useScroll, useTransform } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Hero photo with layered motion: a slow zoom-in on load, scroll parallax, a gentle
 * pointer tilt on desktop, and two floating info cards. All transforms are switched
 * off for prefers-reduced-motion by the root <MotionConfig reducedMotion="user">.
 */
export default function HeroVisual({ badgeLine1, badgeLine2 }: { badgeLine1: string; badgeLine2: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  // The pointer tilt is two angles that ease towards wherever the mouse is, which
  // a CSS transition does as well as a spring — and without putting
  // framer-motion's animation driver in the homepage's first-load JS. Same
  // ranges as before: ±5deg on X (inverted), ±6deg on Y.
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
    <div ref={ref} className="relative [perspective:1200px]" onPointerMove={handlePointerMove} onPointerLeave={resetTilt}>
      {/* Soft colour wash behind the photo */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-6 -z-10">
        <m.div
          className="absolute right-0 top-0 h-48 w-48 rounded-full bg-gold/25 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <m.div
          className="absolute bottom-0 left-4 h-40 w-40 rounded-full bg-teal-300/20 blur-3xl"
          animate={{ scale: [1.1, 1, 1.1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div
        ref={cardRef}
        className="hero-tilt relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-accent-soft shadow-2xl shadow-black/30 ring-1 ring-white/15"
      >
        <m.div
          className="absolute inset-[-8%]"
          style={{ y: imageY }}
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease }}
        >
          <Image
            src="/images/family-planning-together.jpg"
            alt="A Sri Lankan family — a girl, her mother and father — smiling together as they plan their savings with a notebook and laptop at home"
            fill
            priority
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover object-[70%_center]"
          />
        </m.div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
      </div>

      {/* Goal ring card */}
      <m.div
        aria-hidden="true"
        initial={{ opacity: 0, y: -16, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.6, ease }}
        className="absolute right-3 top-3 sm:-right-5 sm:-top-5"
      >
        <m.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur"
        >
          <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90">
            <circle cx="20" cy="20" r="16" fill="none" stroke="var(--accent-soft)" strokeWidth="5" />
            <m.circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 0.68 }}
              transition={{ delay: 0.9, duration: 1.4, ease }}
            />
          </svg>
          <div className="leading-tight">
            <p className="tabular-nums text-sm font-bold text-ink">1,000,000.00 LKR</p>
            <p className="tabular-nums text-xs font-semibold text-primary">68%</p>
          </div>
        </m.div>
      </m.div>

      {/* Live calculator badge */}
      <m.div
        initial={{ opacity: 0, y: 16, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.8, duration: 0.6, ease }}
        className="absolute -bottom-6 left-3 sm:-bottom-7 sm:-left-6"
      >
        <m.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-card/95 px-4 py-3 shadow-lg backdrop-blur"
        >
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
        </m.div>
      </m.div>
    </div>
  );
}
