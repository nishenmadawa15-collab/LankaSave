import { describe, expect, it } from "vitest";
import { products } from "./products";

// These checks are about shape, not truth: they cannot tell whether a link is
// reachable or whether the page still shows the rate. They exist so a
// half-filled row — a link with no checked date, or a date with no link —
// cannot ship and quietly look verified.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * How long a verified rate may sit unrechecked before this suite fails.
 *
 * Published deposit and fund rates move, and nothing in the application
 * notices when one goes out of date: the row keeps rendering with its source
 * link and its check date, looking exactly as verified as it did the day it was
 * read. The reader who walks into a branch expecting the number on this page
 * and finds a different one is the most likely real harm this project can do,
 * and it needs no attacker.
 *
 * So the ceiling is a hard failure rather than a warning. A warning in a log
 * nobody reads is how the Playwright suite in e2e/ sat switched off for weeks.
 * Ninety days is a quarter: long enough not to interrupt unrelated work, short
 * enough that a rate cannot drift a whole year.
 *
 * When this fails, the fix is to re-read the provider's own page and update
 * both `rate` and `checkedOn` - not to move this number.
 */
const RECHECK_DAYS = 90;

describe("product provenance", () => {
  it("carries a source URL and a checked date together, or neither", () => {
    for (const product of products) {
      const label = `${product.provider} — ${product.category}`;
      if (!product.source) continue; // Honestly unverified; the UI says so.

      const { url, checkedOn } = product.source;
      expect(url, `${label}: source URL`).toMatch(/^https:\/\/\S+$/);
      expect(checkedOn, `${label}: checked date`).toMatch(ISO_DATE);
    }
  });

  it("records a real calendar day that is not in the future", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const product of products) {
      if (!product.source) continue;
      const label = `${product.provider} — ${product.category}`;
      const { checkedOn } = product.source;

      // Rejects 2026-02-31 and friends: a round trip through Date must be identical.
      expect(new Date(`${checkedOn}T00:00:00Z`).toISOString().slice(0, 10), label).toBe(checkedOn);
      // ISO dates sort lexicographically, so a string compare is the whole check.
      expect(checkedOn <= today, `${label}: checked in the future`).toBe(true);
    }
  });

  it("has not left a verified rate unrechecked for longer than a quarter", () => {
    const cutoff = new Date(Date.now() - RECHECK_DAYS * 86_400_000).toISOString().slice(0, 10);
    const stale = products
      .filter((product) => product.source && product.source.checkedOn < cutoff)
      .map((product) => `${product.provider} — ${product.category} (checked ${product.source?.checkedOn})`);

    // Named in the message, so the failure says which provider to go and read
    // rather than only that something is old.
    expect(
      stale,
      `unrechecked for more than ${RECHECK_DAYS} days — re-read the provider's own page, then update rate and checkedOn: ${stale.join("; ")}`,
    ).toEqual([]);
  });

  it("gives every deposit the AER and the term the rupee ranking needs", () => {
    // Both are read off the provider's own page, and without them a deposit row
    // cannot be priced or shown on the AER basis — it would render as an absence
    // on a page whose whole claim is that the figures are there and sourced.
    for (const product of products.filter((p) => p.kind === "fixed-deposit")) {
      const label = `${product.provider} — ${product.category}`;
      expect(product.aer, `${label}: published AER`).toMatch(/^-?\d+(\.\d+)?%$/);
      expect(product.termMonths, `${label}: term in months`).toBeGreaterThan(0);
    }
  });

  it("claims no AER for a product that has none", () => {
    // A unit trust's past period return is not an annual equivalent rate. Copying
    // it into the AER field would relabel one measure as another, which is the
    // single thing the AER toggle exists to prevent.
    for (const product of products.filter((p) => p.kind !== "fixed-deposit")) {
      expect(product.aer, `${product.provider} — ${product.category}`).toBeUndefined();
    }
  });

  it("keeps the effective date as its own fact, separate from the check", () => {
    // "Effective on" and "we checked on" are different things; every row still
    // states the first, whether or not anyone has verified the second.
    for (const product of products) {
      expect(product.date.trim().length, `${product.provider} — ${product.category}`).toBeGreaterThan(0);
    }
  });
});
