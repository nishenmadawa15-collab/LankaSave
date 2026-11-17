"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Wraps the whole app so every `m.*` component in it can animate.
 *
 * `m` is framer-motion's minimal component: it renders markup and reads motion
 * values, but carries no animation code of its own. `LazyMotion` supplies that
 * code, and because `features` is a function the bundler splits it into its own
 * chunk that is fetched after hydration instead of landing in the first-load JS
 * of every route. Server-rendered HTML is unaffected — `m` renders its `initial`
 * styles inline exactly as `motion` did; animations simply start once the chunk
 * has arrived, a moment after the page is interactive.
 *
 * `reducedMotion="user"` is the accessibility baseline: it makes framer-motion
 * honour prefers-reduced-motion for every descendant, and it is what
 * `useReducedMotion()` reads in ProjectionChart and CalculatorWizard.
 */
const loadFeatures = () => import("./features").then((mod) => mod.default);

export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
