/* eslint-disable @next/next/no-img-element -- static files at fixed sizes;
   next/image's client runtime costs 42.6 KB of first-load JS. See BrandLogo. */

import type { CSSProperties } from "react";
import { HeroSaver } from "@/components/home/HomeIslands";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";

/** How many discs make a coin's edge. Enough that no gap shows side on. */
const EDGE = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

/**
 * A coin with two faces and a real edge, so it can turn. It spins in from the
 * till as the page opens, once, then rests at the angle given: anything that
 * kept moving would need a pause button beside it (WCAG 2.2.2).
 */
function Coin({ className, depth, x, y, z }: { className: string; depth: number; x: number; y: number; z: number }) {
  const rest = { "--depth": `${depth}px`, "--from-x": depth === -34 ? "150%" : "-150%", "--rx": `${x}deg`, "--ry": `${y}deg`, "--rz": `${z}deg` } as CSSProperties;
  return (
    <div className={`till-layer absolute ${className}`} style={rest}>
      <div className="coin-3d">
        {EDGE.map((step) => (
          <span key={step} style={{ transform: `translateZ(${step}px)` }} />
        ))}
        <img src="/images/coin-face.webp" alt="" width={220} height={225} style={{ transform: "translateZ(5px)" }} />
        <img src="/images/coin-face.webp" alt="" width={220} height={225} style={{ transform: "rotateY(180deg) translateZ(5px)" }} />
      </div>
    </div>
  );
}

/**
 * A kataya, the clay till Sri Lankan children save coins in, with a slider that
 * feeds it. The renders were made in Figma ("LankaSave 3D redesign").
 *
 * Server markup, apart from HeroSaver, which arrives after hydration. It drops
 * its coins into #hero-coin-drop, whose bottom edge is the till's slot.
 */
export default function HeroVisual({
  locale,
  labels,
}: {
  locale: Locale;
  labels: Pick<Dictionary["hero"], "saverLabel" | "saverResult" | "saverNote">;
}) {
  const { saverLabel, saverResult, saverNote } = labels;
  return (
    <div data-hero-scene="" className="relative mx-auto max-w-md">
      <div aria-hidden="true" className="relative mx-auto w-[56%] pt-[12%] [perspective:1000px] sm:w-[62%] lg:w-[76%]">
        <div className="absolute -inset-x-[45%] -top-[5%] bottom-[-15%] bg-[radial-gradient(closest-side,rgb(246_185_59/0.26),transparent)]" />
        <div className="absolute -bottom-[3%] left-[14%] h-[9%] w-[72%] rounded-[50%] bg-black/45 blur-lg" />

        <Coin className="-left-[38%] top-[34%] w-[25%]" depth={-34} x={-14} y={-38} z={-18} />
        <Coin className="-right-[32%] top-[12%] w-[21%]" depth={-18} x={10} y={58} z={8} />

        <div className="till-body relative">
          <img
            src="/images/hero-till.webp"
            srcSet="/images/hero-till-sm.webp 400w, /images/hero-till.webp 640w"
            sizes="(min-width: 1024px) 340px, 240px"
            alt=""
            width={640}
            height={713}
            fetchPriority="high"
            decoding="async"
            className="w-full"
          />
          <div id="hero-coin-drop" className="absolute bottom-[70.6%] left-[37.5%] top-[-40%] w-[24%] overflow-hidden" />
        </div>

        <Coin className="-right-[32%] bottom-[6%] w-[31%]" depth={46} x={-8} y={-16} z={6} />
      </div>

      <div className="mt-7">
        <HeroSaver locale={locale} label={saverLabel} result={saverResult} note={saverNote} />
      </div>
    </div>
  );
}
