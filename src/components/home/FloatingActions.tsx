"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "framer-motion";
import MotionProvider from "@/components/motion/MotionProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";

/**
 * Phones: a thumb-reach bottom bar with the main call to action, shown once the
 * hero has scrolled away and hidden while the calculator itself is on screen.
 * Larger screens: just a floating back-to-top button.
 *
 * Loaded on demand by HomePage, and it brings its own MotionProvider so that
 * framer-motion stays out of the homepage's first-load JS — see WizardIsland.
 */
export default function FloatingActions() {
  const dict = useDictionary();
  const { scrollY } = useScroll();
  const [pastHero, setPastHero] = useState(false);
  const [calculatorInView, setCalculatorInView] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setPastHero(y > 560));

  useEffect(() => {
    // Watch the calculator itself, not its whole section: on phones the section
    // (with the worked example and business panel) is several screens tall.
    const calc = document.getElementById("calculator-tool");
    if (!calc) return;
    const observer = new IntersectionObserver(([entry]) => setCalculatorInView(entry.isIntersecting), {
      rootMargin: "-20% 0px -20% 0px",
    });
    observer.observe(calc);
    return () => observer.disconnect();
  }, []);

  const showBar = pastHero && !calculatorInView;

  function toTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <MotionProvider>
      <AnimatePresence>
        {showBar && (
          <m.div
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border-soft bg-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden"
          >
            <div className="flex items-center gap-3">
              <a
                href="#calculator"
                className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-gold px-4 text-sm font-bold text-gold-foreground shadow-md shadow-gold/30"
              >
                <span className="truncate">{dict.header.planMyGoal}</span>
                <span aria-hidden="true">→</span>
              </a>
              <button
                type="button"
                onClick={toTop}
                aria-label={dict.header.backToTop}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border-soft text-ink"
              >
                <UpIcon />
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pastHero && (
          <m.button
            type="button"
            onClick={toTop}
            aria-label={dict.header.backToTop}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.92 }}
            className="fixed bottom-6 right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 md:flex"
          >
            <UpIcon />
          </m.button>
        )}
      </AnimatePresence>
    </MotionProvider>
  );
}

function UpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
