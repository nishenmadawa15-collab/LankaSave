import { describe, expect, it } from "vitest";
import { moneyCopy } from "./moneyCopy";

/** Every string with its path: "hero.until" → "…". */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  return Object.entries(value as object).flatMap(([key, child]) => strings(child, path ? `${path}.${key}` : key));
}
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe.each(["si", "ta"] as const)("the %s words of the money page", (locale) => {
  const translated = new Map(strings(moneyCopy[locale]));
  it("fill in the same blanks as the English", () => {
    for (const [path, text] of strings(moneyCopy.en)) {
      expect(translated.get(path), path).toBeTruthy();
      expect(holes(translated.get(path)!), path).toEqual(holes(text));
    }
    expect(translated.size).toBe(strings(moneyCopy.en).length);
  });
});
