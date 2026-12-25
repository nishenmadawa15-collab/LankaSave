/* eslint-disable @next/next/no-img-element -- a fixed-size static file; see BrandLogo. */

/**
 * The hero's clay till as a gauge: the clay is grey until the money fills it.
 * Decorative by itself — whoever places it says the number in words, or gives
 * it `label`, which makes it a progress bar.
 */
export default function TillGauge({ ratio, label, className = "" }: { ratio: number; label?: string; className?: string }) {
  const pct = Number.isFinite(ratio) ? Math.round(Math.max(0, Math.min(1, ratio)) * 100) : 0;
  const image = { src: "/images/hero-till-sm.webp", alt: "", width: 400, height: 445 };
  return (
    <div
      className={`relative ${className}`}
      {...(label
        ? { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct }
        : { "aria-hidden": true })}
    >
      <img {...image} alt="" className="w-full opacity-35 grayscale" />
      <img {...image} alt="" className="till-fill absolute inset-0 w-full" style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }} />
    </div>
  );
}
