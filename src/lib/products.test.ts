import { describe, expect, it } from "vitest";
import { products } from "./products";

// These checks are about shape, not truth: they cannot tell whether a link is
// reachable or whether the page still shows the rate. They exist so a
// half-filled row — a link with no checked date, or a date with no link —
// cannot ship and quietly look verified.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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

  it("keeps the effective date as its own fact, separate from the check", () => {
    // "Effective on" and "we checked on" are different things; every row still
    // states the first, whether or not anyone has verified the second.
    for (const product of products) {
      expect(product.date.trim().length, `${product.provider} — ${product.category}`).toBeGreaterThan(0);
    }
  });
});
