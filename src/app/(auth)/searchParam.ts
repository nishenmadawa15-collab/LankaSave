/** First value of a query parameter from a page's searchParams, capped in length. */
export function firstParam(value: string | string[] | undefined, max = 2048): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string" || raw.length === 0 || raw.length > max) return undefined;
  return raw;
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
