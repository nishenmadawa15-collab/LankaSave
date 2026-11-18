import { describe, expect, it } from "vitest";
import { guides } from "./guides";

// Shape, not truth: this cannot tell whether a guide really was written on the
// day it claims. It exists because the date is published as the Article's
// datePublished (src/lib/jsonLd.tsx), and a malformed or future date there is
// worse than the warning it was added to silence.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

describe("guide dates", () => {
  it("states a real calendar day that is not in the future", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const guide of guides) {
      const { slug, writtenOn } = guide;
      expect(writtenOn, `${slug}: written on`).toMatch(ISO_DATE);
      // Rejects 2026-02-31 and friends: a round trip through Date must be identical.
      expect(new Date(`${writtenOn}T00:00:00Z`).toISOString().slice(0, 10), slug).toBe(writtenOn);
      // ISO dates sort lexicographically, so a string compare is the whole check.
      expect(writtenOn <= today, `${slug}: written in the future`).toBe(true);
    }
  });
});
