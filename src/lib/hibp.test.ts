import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isPasswordPwned, pwnedCount } from "./hibp";

// A trimmed, real-shaped slice of GET /range/5BAA6 — the prefix of
// SHA-1("password"). CRLF line endings and `Add-Padding` decoys (count 0)
// are both what the live API actually returns.
const RANGE_5BAA6 = [
  "0025FA3BD3C58F8C47A48F42FC0CEE11B3B:0",
  "1E2AAA439972480CEC7F16C795BBB429372:1",
  "1E4C9B93F3F0682250B6CF8331B7EE68FD8:10382543",
  "1E3687A61BFCE35F69B7408158101C8E414:2",
  "not-a-line",
].join("\r\n");

const PASSWORD_SHA1 = createHash("sha1").update("password", "utf8").digest("hex").toUpperCase();
const PASSWORD_SUFFIX = PASSWORD_SHA1.slice(5);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("pwnedCount", () => {
  it("reads the count for a matching suffix", () => {
    expect(PASSWORD_SHA1).toBe("5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");
    expect(pwnedCount(RANGE_5BAA6, PASSWORD_SUFFIX)).toBe(10382543);
  });

  it("matches regardless of case", () => {
    expect(pwnedCount(RANGE_5BAA6, PASSWORD_SUFFIX.toLowerCase())).toBe(10382543);
  });

  it("returns 0 for a suffix that is not in the range", () => {
    expect(pwnedCount(RANGE_5BAA6, "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF")).toBe(0);
  });

  it("treats a padding entry (count 0) as not breached", () => {
    expect(pwnedCount(RANGE_5BAA6, "0025FA3BD3C58F8C47A48F42FC0CEE11B3B")).toBe(0);
  });

  it("ignores malformed lines and an empty suffix", () => {
    expect(pwnedCount("not-a-line\r\n:::\r\n", PASSWORD_SUFFIX)).toBe(0);
    expect(pwnedCount(RANGE_5BAA6, "")).toBe(0);
  });
});

describe("isPasswordPwned", () => {
  it("sends only the 5-character hash prefix and reports a breached password", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(RANGE_5BAA6, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(isPasswordPwned("password")).resolves.toBe(true);

    // Exactly the prefix, nothing else: not the full hash, not the suffix.
    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toBe("https://api.pwnedpasswords.com/range/5BAA6");
    expect(url).not.toContain(PASSWORD_SUFFIX);
  });

  it("reports a password that is not in the corpus", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(RANGE_5BAA6, { status: 200 })));
    // Shares no suffix with the fixture.
    await expect(isPasswordPwned("umbrella-kottu-7-thursday")).resolves.toBe(false);
  });

  it("fails open when the request errors or times out", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(Object.assign(new Error("boom"), { name: "TimeoutError" })));

    await expect(isPasswordPwned("password")).resolves.toBe(false);

    // The log says what went wrong and nothing about the password: no full
    // hash, no suffix, not even the prefix the request carried.
    const logged = warn.mock.calls.flat().join(" ");
    expect(logged).toContain("TimeoutError");
    expect(logged).not.toContain(PASSWORD_SHA1);
    expect(logged).not.toContain(PASSWORD_SUFFIX);
    expect(logged).not.toContain(PASSWORD_SHA1.slice(0, 5));
  });

  it("fails open on an HTTP error", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 503 })));
    await expect(isPasswordPwned("password")).resolves.toBe(false);
  });
});
