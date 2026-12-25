"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/lib/i18n/locale";
import { formatLKR } from "@/lib/money";

const MIN = 1_000;
const MAX = 50_000;
const MONTHS = 60;

/** Every amount here is a whole number of rupees, so the cents are noise. */
const rupees = (amount: number, locale: Locale) => formatLKR(amount, locale).replace(/\.00$/, "");

/**
 * Drag the coin, and one drops into the clay till beside it. The sum is
 * deliberately only what the reader puts in: an interest rate here would be a
 * promise, and the calculator further down asks for one properly.
 */
export default function HeroSaver({
  locale,
  label,
  result,
  note,
}: {
  locale: Locale;
  label: string;
  result: string;
  note: string;
}) {
  const [monthly, setMonthly] = useState(10_000);
  const root = useRef<HTMLDivElement>(null);
  // Rendered only in the browser (ssr: false), after the server's markup exists.
  const [slot] = useState(() => document.getElementById("hero-coin-drop"));

  useEffect(() => {
    const scene = root.current?.closest<HTMLElement>("[data-hero-scene]");
    if (!scene) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = scene.getBoundingClientRect();
      scene.style.setProperty("--px", String((event.clientX - box.left) / box.width - 0.5));
      scene.style.setProperty("--py", String((event.clientY - box.top) / box.height - 0.5));
    };
    const rest = () => {
      scene.style.setProperty("--px", "0");
      scene.style.setProperty("--py", "0");
    };
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerleave", rest);
    return () => {
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", rest);
    };
  }, []);

  return (
    <div ref={root}>
      {/* The key restarts the drop for each new amount. */}
      {slot &&
        createPortal(
          // eslint-disable-next-line @next/next/no-img-element -- see HeroVisual
          <img key={monthly} src="/images/coin-face.webp" alt="" width={220} height={225} className="coin-drop w-full" />,
          slot
        )}
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="hero-saver" className="text-base font-semibold text-white">
          {label}
        </label>
        <span className="shrink-0 tabular-nums text-lg font-bold text-white">{rupees(monthly, locale)}</span>
      </div>
      <input
        id="hero-saver"
        type="range"
        min={MIN}
        max={MAX}
        step={1_000}
        value={monthly}
        onChange={(event) => setMonthly(Number(event.target.value))}
        aria-valuetext={rupees(monthly, locale)}
        aria-describedby="hero-saver-result"
        className="coin-range w-full"
        style={{ "--fill": `${((monthly - MIN) / (MAX - MIN)) * 100}%` } as CSSProperties}
      />
      <p id="hero-saver-result" className="mt-1 text-base text-white/85">
        {result}
        <strong className="block text-4xl font-extrabold tabular-nums tracking-tight text-gold sm:text-5xl">
          {rupees(monthly * MONTHS, locale)}
        </strong>
      </p>
      <p className="mt-2 text-sm text-white/75">{note}</p>
    </div>
  );
}
