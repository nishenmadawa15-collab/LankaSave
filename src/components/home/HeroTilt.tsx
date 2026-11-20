"use client";

import type { PointerEvent, ReactNode } from "react";

/**
 * The hero photo's pointer tilt, and the only part of HeroVisual that needs the
 * browser — everything inside it is server markup.
 *
 * It sets `--tilt-x` / `--tilt-y` on itself rather than on the card: custom
 * properties inherit, so `.hero-tilt` below picks them up exactly as it did when
 * they were set on the card directly (see globals.css). Same element, same
 * handlers, same ±10deg / ±12deg ranges as before.
 */
export default function HeroTilt({ children }: { children: ReactNode }) {
  function setTilt(el: HTMLElement, x: number, y: number) {
    el.style.setProperty("--tilt-x", `${y * -10}deg`);
    el.style.setProperty("--tilt-y", `${x * 12}deg`);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt(
      e.currentTarget,
      (e.clientX - rect.left) / rect.width - 0.5,
      (e.clientY - rect.top) / rect.height - 0.5
    );
  }

  function resetTilt(e: PointerEvent<HTMLDivElement>) {
    setTilt(e.currentTarget, 0, 0);
  }

  return (
    <div className="relative [perspective:1200px]" onPointerMove={handlePointerMove} onPointerLeave={resetTilt}>
      {children}
    </div>
  );
}
