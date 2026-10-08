"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useDictionary } from "@/lib/i18n/useDictionary";

/**
 * Sticky in-page tabs under the header that highlight the section in view.
 * Scrolls horizontally on phones and keeps the active tab visible.
 */
export default function SectionTabs() {
  const dict = useDictionary();
  const tabs = [
    { id: "calculator", label: dict.calculatorSection.heading },
    { id: "products", label: dict.nav.products },
    { id: "how-it-works", label: dict.nav.howItWorks },
    { id: "learning", label: dict.nav.learning },
    { id: "reviews", label: dict.nav.reviews },
  ];
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = tabs
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => el !== null);
    // The current section is the last one whose top has passed just below the
    // sticky header + tabs (with a little slack so a tab click lands on its own tab).
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 160;
      let current: string | null = null;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Also re-check when the page height changes (e.g. a restored calculator draft).
    const resizeObserver = new ResizeObserver(onScroll);
    resizeObserver.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
    // Section ids are static; labels changing with the locale doesn't affect this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!active || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  return (
    <nav
      aria-label={dict.header.sectionTabsLabel}
      className="sticky top-16 z-40 border-b border-border-soft bg-surface/90 backdrop-blur-md"
    >
      <ul ref={listRef} className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <li key={tab.id} data-tab={tab.id} className="shrink-0">
              <a
                href={`#${tab.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`relative flex h-12 items-center whitespace-nowrap px-3 text-sm font-semibold transition-colors ${
                  isActive ? "text-primary" : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.span
                    layoutId="section-tab-underline"
                    className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-gold"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
