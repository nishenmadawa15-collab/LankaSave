"use client";

import { useEffect, useState } from "react";

/**
 * Which of the given page sections is currently being read: the last one whose
 * top has passed just below the sticky header. At the very bottom of the page the
 * last section wins (the footer can be too short to ever reach that line).
 * Read-only — it never scrolls the page itself.
 */
export function useActiveSection(ids: string[], enabled = true, offset = 96): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    if (!enabled) return;
    const sectionIds = key.split("|");
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && current) current = sectionIds[sectionIds.length - 1];
      setActive(current);
    };
    const onChange = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Re-check when the page height changes too (e.g. a restored calculator draft).
    const resizeObserver = new ResizeObserver(onChange);
    resizeObserver.observe(document.body);
    window.addEventListener("scroll", onChange, { passive: true });
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onChange);
      cancelAnimationFrame(frame);
    };
  }, [key, enabled, offset]);

  return enabled ? active : null;
}
