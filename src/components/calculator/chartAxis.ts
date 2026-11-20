"use client";

// Axis bits shared by the hand-rolled SVG charts: the rupee tick format, the
// round number to step gridlines by, and the rendered width a chart needs to
// size its viewBox. Kept apart from either chart so that one chart can use them
// without pulling the other chart's animation library into its bundle.

import { useEffect, useRef, useState } from "react";

const lkr0 = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });

/** Axis labels round to the rupee: cents on a gridline are noise. */
export function formatTick(n: number): string {
  return lkr0.format(Math.round(n));
}

/** The nearest 1/2/2.5/5/10 × 10^n to `maxValue / maxTicks`, so gridlines land on round amounts. */
export function niceStep(maxValue: number, maxTicks: number): number {
  const raw = maxValue / Math.max(1, maxTicks);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const unit = raw / pow;
  const nice = unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10;
  return nice * pow;
}

/**
 * The wrapper's rendered width, so a chart's viewBox maps 1:1 to CSS pixels:
 * text stays a readable size at phone widths instead of being scaled down with
 * the drawing.
 */
export function useChartWidth(initial = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(260, Math.round(el.getBoundingClientRect().width)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}
