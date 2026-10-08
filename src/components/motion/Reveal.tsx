"use client";

import { motion, type Transition, type Variants } from "framer-motion";
import type { ReactNode } from "react";

type Tag = "div" | "ol" | "ul" | "li";

interface MotionWrapperProps {
  as: Tag;
  className?: string;
  variants: Variants;
  initial?: string;
  whileInView?: string;
  viewport?: { once?: boolean; margin?: string };
  transition?: Transition;
  children?: ReactNode;
}

function MotionWrapper({ as, children, ...rest }: MotionWrapperProps) {
  switch (as) {
    case "ol":
      return <motion.ol {...rest}>{children}</motion.ol>;
    case "ul":
      return <motion.ul {...rest}>{children}</motion.ul>;
    case "li":
      return <motion.li {...rest}>{children}</motion.li>;
    default:
      return <motion.div {...rest}>{children}</motion.div>;
  }
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger each direct child by this many seconds. Omit for a single fade-up block. */
  stagger?: number;
  delay?: number;
  y?: number;
  /** HTML tag to render — use for semantic lists ("ol"/"ul") so entrance motion doesn't break a11y structure. */
  as?: Tag;
}

const container = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: {
    transition: { staggerChildren: stagger, delayChildren: delay },
  },
});

const item = (y: number): Variants => ({
  hidden: { opacity: 0, y },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
});

/** Fades + slides content up as it scrolls into view. Respects prefers-reduced-motion globally via <MotionConfig reducedMotion="user"> in the root layout. */
export function Reveal({ children, className, stagger = 0, delay = 0, y = 24, as = "div" }: RevealProps) {
  if (stagger > 0) {
    return (
      <MotionWrapper
        as={as}
        className={className}
        variants={container(stagger, delay)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
      >
        {children}
      </MotionWrapper>
    );
  }

  return (
    <MotionWrapper
      as={as}
      className={className}
      variants={item(y)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ delay }}
    >
      {children}
    </MotionWrapper>
  );
}

/** A single staggered child — use inside a <Reveal stagger> container. */
export function RevealItem({
  children,
  className,
  y = 24,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  as?: Tag;
}) {
  return (
    <MotionWrapper as={as} className={className} variants={item(y)}>
      {children}
    </MotionWrapper>
  );
}
