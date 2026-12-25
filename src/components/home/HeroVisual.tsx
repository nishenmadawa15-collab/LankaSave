/* eslint-disable @next/next/no-img-element -- static files at fixed sizes;
   next/image's client runtime costs 42.6 KB of first-load JS. See BrandLogo. */

import type { CSSProperties } from "react";
import { HeroSaver } from "@/components/home/HomeIslands";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";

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

        <div className="till-layer absolute -left-[36%] top-[34%] w-[25%]" style={{ "--depth": "-34px" } as CSSProperties}>
          <img src="/images/coin-tilt.webp" alt="" width={200} height={205} className="w-full" />
        </div>
        <div className="till-layer absolute -right-[27%] top-[14%] w-[13%]" style={{ "--depth": "-18px" } as CSSProperties}>
          <img src="/images/coin-edge.webp" alt="" width={110} height={254} className="w-full" />
        </div>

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

        <div className="till-layer absolute -right-[30%] bottom-[6%] w-[31%]" style={{ "--depth": "46px" } as CSSProperties}>
          <img src="/images/coin-face.webp" alt="" width={220} height={225} className="w-full drop-shadow-xl" />
        </div>
      </div>

      <div className="mt-7">
        <HeroSaver locale={locale} label={saverLabel} result={saverResult} note={saverNote} />
      </div>
    </div>
  );
}
