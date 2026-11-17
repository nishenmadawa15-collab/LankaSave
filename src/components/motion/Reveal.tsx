"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type Tag = "div" | "ol" | "ul" | "li";

interface WrapperProps {
  as: Tag;
  className?: string;
  style?: CSSProperties;
  /** Callback ref — a plain function is assignable to every element's own ref type. */
  nodeRef?: (el: HTMLElement | null) => void;
  children?: ReactNode;
  "data-reveal"?: string;
  "data-reveal-group"?: string;
}

function Wrapper({ as, nodeRef, children, ...rest }: WrapperProps) {
  switch (as) {
    case "ol":
      return <ol ref={nodeRef} {...rest}>{children}</ol>;
    case "ul":
      return <ul ref={nodeRef} {...rest}>{children}</ul>;
    case "li":
      return <li ref={nodeRef} {...rest}>{children}</li>;
    default:
      return <div ref={nodeRef} {...rest}>{children}</div>;
  }
}

/**
 * Sets `data-shown` on the element the first time it scrolls into view, then
 * stops watching. The fade-and-slide itself lives in globals.css, so revealing
 * content costs an IntersectionObserver instead of framer-motion's in-view
 * tracking in the first-load JS of every page that reveals something.
 */
function useRevealOnce() {
  const node = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        el.dataset.shown = "true";
        observer.disconnect();
      },
      // Matches the viewport margin this replaces: hold off until the element's
      // edge is 80px inside the viewport.
      { rootMargin: "-80px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return useCallback((el: HTMLElement | null) => {
    node.current = el;
  }, []);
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

/**
 * Fades + slides content up as it scrolls into view. Respects
 * prefers-reduced-motion via the global rule in globals.css, which collapses the
 * transition so the content simply appears.
 */
export function Reveal({ children, className, stagger = 0, delay = 0, y = 24, as = "div" }: RevealProps) {
  const setNode = useRevealOnce();

  // A stagger group isn't animated itself — it only switches its <RevealItem>
  // children on, spaced out by --reveal-stagger.
  if (stagger > 0) {
    return (
      <Wrapper
        as={as}
        nodeRef={setNode}
        className={className}
        data-reveal-group=""
        style={{ "--reveal-delay": `${delay}s`, "--reveal-stagger": `${stagger}s` } as CSSProperties}
      >
        {children}
      </Wrapper>
    );
  }

  return (
    <Wrapper
      as={as}
      nodeRef={setNode}
      className={className}
      data-reveal=""
      style={{ "--reveal-delay": `${delay}s`, "--reveal-y": `${y}px` } as CSSProperties}
    >
      {children}
    </Wrapper>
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
    <Wrapper as={as} className={className} data-reveal="" style={{ "--reveal-y": `${y}px` } as CSSProperties}>
      {children}
    </Wrapper>
  );
}
