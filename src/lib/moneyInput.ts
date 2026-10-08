// Helpers for the formatted money inputs in the calculator.
// Form state keeps the raw value (digits and an optional ".", no commas) so
// existing parsing (toNumber) and saved drafts keep working; these only shape
// what the user sees and types.

// Currency markers people paste with an amount: "Rs. 5,000", "LKR 5,000", "රු. 5,000",
// "ரூ. 5,000", "5,000 LKR". Removed first so the dot in "Rs." isn't read as a decimal point.
const CURRENCY_MARKER = /(?:^|\s)(?:lkr|rs\.?|රු\.?|ரூ\.?)(?=\s|\d|$)/giu;

/** Up to LKR 9,999,999,999,999 — far beyond any personal goal, but keeps amounts sane. */
const MAX_INTEGER_DIGITS = 13;

/** Keep digits and a single ".", at most 2 decimals and 13 whole digits, no redundant leading zeros. */
export function sanitizeMoney(input: string): string {
  input = input.replace(CURRENCY_MARKER, " ");
  let out = "";
  let seenDot = false;
  let decimals = 0;
  for (const ch of input) {
    if (ch >= "0" && ch <= "9") {
      if (seenDot) {
        if (decimals >= 2) continue;
        decimals++;
      }
      out += ch;
    } else if (ch === "." && !seenDot) {
      seenDot = true;
      out += ch;
    }
  }
  if (out.startsWith(".")) out = "0" + out;
  // "007" -> "7", but keep "0" and "0.5".
  out = out.replace(/^0+(?=\d)/, "");
  const dot = out.indexOf(".");
  const intPart = dot === -1 ? out : out.slice(0, dot);
  if (intPart.length > MAX_INTEGER_DIGITS) {
    out = intPart.slice(0, MAX_INTEGER_DIGITS) + (dot === -1 ? "" : out.slice(dot));
  }
  return out;
}

/** Insert thousands separators into the integer part: "1000000.5" -> "1,000,000.5". */
export function groupMoney(raw: string): string {
  if (raw === "") return "";
  const [intPart, decPart] = raw.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decPart === undefined ? grouped : `${grouped}.${decPart}`;
}

/** Normalise to exactly two decimals: "100000" -> "100000.00". Empty stays empty. */
export function fixMoney(raw: string): string {
  const clean = sanitizeMoney(raw.replace(/,/g, ""));
  if (clean === "") return "";
  const n = Number(clean);
  return Number.isFinite(n) ? n.toFixed(2) : clean;
}

/** Count of digits and "." before `caret` — position-independent of commas. */
export function significantBefore(text: string, caret: number): number {
  let count = 0;
  for (let i = 0; i < caret && i < text.length; i++) {
    if (/[\d.]/.test(text[i])) count++;
  }
  return count;
}

/** Caret index in `text` that sits just after `count` digits/dots. */
export function caretAfterSignificant(text: string, count: number): number {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/[\d.]/.test(text[i])) seen++;
    if (seen === count) return i + 1;
  }
  return text.length;
}
