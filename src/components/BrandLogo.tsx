/* eslint-disable @next/next/no-img-element -- deliberate, and the reason is the
   whole point of this file: see the note below. */

/**
 * The LankaSave wordmark. "auto" swaps to the light version in the dark theme;
 * "light" always uses it (for placing on the dark green brand band).
 *
 * Plain <img>, not next/image: the mark renders at one fixed size in the header
 * and the footer, so there is nothing for an image component to decide, and
 * next/image's client runtime is 42.6 KB in the first-load JS of every page that
 * has a header. The files it points at are 480px-wide WebP — the same width and
 * quality next/image was already serving a 2x screen — so the bytes on the wire
 * are unchanged there and a little larger on a 1x screen, which buys back more
 * than three times as much JavaScript. The 800px PNG originals stay for the
 * Organization logo in structured data (src/lib/jsonLd.tsx).
 *
 * ponytail: no WebP fallback. Every browser since Safari 14 (2020) reads it;
 * if one that does not ever matters, add a <picture> with the PNG as <img src>.
 */
export default function BrandLogo({
  variant = "auto",
  className = "h-8 w-auto",
  priority,
}: {
  variant?: "auto" | "light";
  className?: string;
  priority?: boolean;
}) {
  // The header's logo is above the fold on every page, so it loads eagerly and
  // early; anywhere else it can wait its turn. (next/image's `priority` did the
  // same two things.)
  const loading = priority ? undefined : ("lazy" as const);
  const fetchPriority = priority ? ("high" as const) : undefined;
  const light = (
    <img
      src="/images/lankasave-logo-light-480.webp"
      alt="LankaSave"
      width={240}
      height={80}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      className={`${className} ${variant === "auto" ? "hidden dark:block" : ""}`}
    />
  );
  if (variant === "light") return light;
  return (
    <>
      <img
        src="/images/lankasave-logo-480.webp"
        alt="LankaSave"
        width={240}
        height={80}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        className={`${className} dark:hidden`}
      />
      {light}
    </>
  );
}
