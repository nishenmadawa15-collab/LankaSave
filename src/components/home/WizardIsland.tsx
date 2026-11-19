"use client";

import CalculatorWizard from "@/components/calculator/CalculatorWizard";
import MotionProvider from "@/components/motion/MotionProvider";

/**
 * The wizard plus the framer-motion provider it animates with, in one lazily
 * loaded chunk.
 *
 * The provider used to wrap the whole homepage, which put framer-motion's core
 * in that route's first-load JS even though the only things that animate with it
 * are loaded after hydration. Each of those islands now brings its own provider:
 * LazyMotion fetches the shared feature chunk once either way.
 */
export default function WizardIsland() {
  return (
    <MotionProvider>
      <CalculatorWizard />
    </MotionProvider>
  );
}
