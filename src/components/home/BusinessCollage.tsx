"use client";

import Image from "next/image";
import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import MotionProvider from "@/components/motion/MotionProvider";

/**
 * Two overlapping photos (shopkeeper + tailor) that drift at different speeds as the
 * section scrolls past, with a slow zoom on hover.
 *
 * Loaded on demand by HomePage, and it brings its own MotionProvider, so that
 * neither framer-motion nor next/image's runtime reaches the homepage's
 * first-load JS — see WizardIsland.
 */
export default function BusinessCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const backY = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const frontY = useTransform(scrollYProgress, [0, 1], [56, -40]);

  return (
    <MotionProvider>
      <div ref={ref} className="relative pb-[22%] pr-[14%]">
        <m.div
          style={{ y: backY }}
          className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-accent-soft shadow-lg ring-1 ring-ink/5"
        >
          <Image
            src="/images/shopkeeper-planning.jpg"
            alt="A Sri Lankan stationery shop owner smiling as he thinks ahead at his counter, with a notebook and laptop in front of him"
            fill
            sizes="(min-width: 1024px) 460px, 90vw"
            className="object-cover object-[75%_center] transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </m.div>

        <m.div
          style={{ y: frontY }}
          className="group absolute bottom-0 right-0 aspect-[16/10] w-[58%] overflow-hidden rounded-2xl border-4 border-surface-card bg-accent-soft shadow-2xl"
        >
          <Image
            src="/images/tailoring-studio.jpg"
            alt="A Sri Lankan tailor in her sunlit studio noting figures in a notebook beside a calculator, surrounded by fabric"
            fill
            sizes="(min-width: 1024px) 280px, 55vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </m.div>
      </div>
    </MotionProvider>
  );
}
