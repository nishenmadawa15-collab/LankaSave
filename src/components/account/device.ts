// Turn a session's stored User-Agent string into something a person can
// recognise in the device list ("Chrome", "Android").
//
// ponytail: a deliberately small lookup instead of a UA-parsing dependency.
// The ceiling is that an unlisted browser shows as the bare system, or as
// "Unknown device"; upgrade path if that ever matters is a real UA database.
// Brand names are not translated — the dictionary supplies the connector.

const BROWSERS: ReadonlyArray<readonly [RegExp, string]> = [
  // Order matters: every Chromium browser also claims Chrome and Safari.
  [/\bEdg(?:e|A|iOS)?\//, "Edge"],
  [/\b(?:OPR|Opera)\//, "Opera"],
  [/\bSamsungBrowser\//, "Samsung Internet"],
  [/\b(?:Firefox|FxiOS)\//, "Firefox"],
  [/\b(?:Chrome|CriOS)\//, "Chrome"],
  [/\bSafari\//, "Safari"],
];

const SYSTEMS: ReadonlyArray<readonly [RegExp, string]> = [
  // iPad and iPhone before Mac: iPadOS also sends "Macintosh".
  [/\bAndroid\b/, "Android"],
  [/\biPad\b/, "iPad"],
  [/\b(?:iPhone|iPod)\b/, "iPhone"],
  [/\bWindows\b/, "Windows"],
  [/\bCrOS\b/, "ChromeOS"],
  [/\b(?:Mac OS X|Macintosh)\b/, "Mac"],
  [/\bLinux\b/, "Linux"],
];

export interface DeviceParts {
  browser: string | null;
  system: string | null;
}

function firstMatch(userAgent: string, table: ReadonlyArray<readonly [RegExp, string]>): string | null {
  for (const [pattern, name] of table) if (pattern.test(userAgent)) return name;
  return null;
}

export function deviceParts(userAgent: string | null | undefined): DeviceParts {
  const ua = (userAgent ?? "").trim();
  if (!ua) return { browser: null, system: null };
  return { browser: firstMatch(ua, BROWSERS), system: firstMatch(ua, SYSTEMS) };
}
