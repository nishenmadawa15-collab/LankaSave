import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildEnvelope,
  buildEvent,
  captureServerError,
  envelopeUrl,
  fingerprint,
  newEventId,
  parseStack,
  resetThrottle,
  scrub,
  scrubPath,
  sentryEnabled,
  shouldSend,
} from "./sentry";

const DSN = "https://abc123def456@o4500000.ingest.de.sentry.io/4599999";

beforeEach(() => {
  resetThrottle();
  // Reporting is off unless a DSN is configured; these tests opt in explicitly.
  vi.stubEnv("SENTRY_DSN", undefined);
  vi.stubEnv("SENTRY_RELEASE", undefined);
  vi.stubEnv("SENTRY_ENVIRONMENT", undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("envelopeUrl / sentryEnabled", () => {
  it("is disabled when SENTRY_DSN is unset — the default", () => {
    expect(sentryEnabled()).toBe(false);
    expect(envelopeUrl(undefined)).toBeUndefined();
    expect(envelopeUrl("")).toBeUndefined();
  });

  it("builds the documented envelope endpoint from a DSN", () => {
    expect(envelopeUrl(DSN)).toBe(
      "https://o4500000.ingest.de.sentry.io/api/4599999/envelope/" +
        "?sentry_key=abc123def456&sentry_version=7&sentry_client=lankasave/1",
    );
  });

  it("keeps a self-hosted DSN's path prefix", () => {
    expect(envelopeUrl("https://key@sentry.example.com/some/prefix/7")).toBe(
      "https://sentry.example.com/some/prefix/api/7/envelope/" +
        "?sentry_key=key&sentry_version=7&sentry_client=lankasave/1",
    );
  });

  it("rejects a DSN it cannot use instead of throwing", () => {
    expect(envelopeUrl("not a url")).toBeUndefined();
    // No public key.
    expect(envelopeUrl("https://o1.ingest.sentry.io/42")).toBeUndefined();
    // No project id.
    expect(envelopeUrl("https://key@o1.ingest.sentry.io/")).toBeUndefined();
    // Project id is not numeric.
    expect(envelopeUrl("https://key@o1.ingest.sentry.io/project")).toBeUndefined();
    expect(envelopeUrl("ftp://key@o1.ingest.sentry.io/42")).toBeUndefined();
  });

  it("is enabled only once SENTRY_DSN holds a usable DSN", () => {
    vi.stubEnv("SENTRY_DSN", "nonsense");
    expect(sentryEnabled()).toBe(false);
    vi.stubEnv("SENTRY_DSN", DSN);
    expect(sentryEnabled()).toBe(true);
  });
});

describe("scrub", () => {
  it("removes email addresses", () => {
    expect(scrub("no row for nimal.perera+test@example.co.uk")).toBe("no row for [redacted-email]");
  });

  it("removes a query string or fragment from a URL, keeping the path", () => {
    expect(scrub("GET https://lankasave.lk/reset?token=SECRET123 failed")).toBe(
      "GET https://lankasave.lk/reset?[redacted] failed",
    );
    expect(scrub("https://lankasave.lk/verify#token=SECRET123")).toBe("https://lankasave.lk/verify?[redacted]");
  });

  it("removes the credentials from a connection string in any scheme", () => {
    // The URL rule is anchored to http(s), so before this a DATABASE_URL or an
    // SMTP URL quoted into an error message would have gone to Sentry whole.
    expect(scrub("connect ECONNREFUSED mysql://lsapp:s3cr3t@localhost:3306/lankasave")).toBe(
      "connect ECONNREFUSED mysql://[redacted]:[redacted]@localhost:3306/lankasave",
    );
    expect(scrub("smtp://hello%40lankasave.lk:pw@mail.lankasave.lk:465 timed out")).toBe(
      "smtp://[redacted]:[redacted]@mail.lankasave.lk:465 timed out",
    );
    // A URL with no credentials in it keeps its host.
    expect(scrub("GET https://api.pwnedpasswords.com/range/ABCDE failed")).toBe(
      "GET https://api.pwnedpasswords.com/range/ABCDE failed",
    );
  });

  it("leaves ordinary text alone", () => {
    expect(scrub("Connection lost at step 3 of 4")).toBe("Connection lost at step 3 of 4");
  });

  it("truncates a very long message", () => {
    const long = scrub("x".repeat(5000));
    expect(long.length).toBe(1000);
    expect(long.endsWith("…")).toBe(true);
  });

  it("drops the query string and fragment from a path", () => {
    expect(scrubPath("/account?token=SECRET123")).toBe("/account");
    expect(scrubPath("/account#token=SECRET123")).toBe("/account");
    expect(scrubPath("/account")).toBe("/account");
  });
});

describe("parseStack", () => {
  const stack = [
    "Error: boom",
    "    at savePlan (/var/www/app/.next/server/chunks/plans.js:12:9)",
    "    at async POST (/var/www/app/.next/server/app/api/plans/route.js:44:21)",
    "    at /var/www/app/node_modules/next/dist/server/base-server.js:900:1",
    "    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)",
    "    at Object.<anonymous> (/var/www/app/no-line-numbers.js)",
  ].join("\n");

  it("parses frames innermost-last, the order Sentry renders", () => {
    const frames = parseStack(stack);
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]).toEqual({
      filename: "/var/www/app/.next/server/chunks/plans.js",
      function: "savePlan",
      lineno: 12,
      colno: 9,
      in_app: true,
    });
    expect(frames[0].filename).toBe("node:internal/process/task_queues");
  });

  it("marks node_modules and node: internals as not in_app", () => {
    const byFile = new Map(parseStack(stack).map((f) => [f.filename, f.in_app]));
    expect(byFile.get("/var/www/app/node_modules/next/dist/server/base-server.js")).toBe(false);
    expect(byFile.get("node:internal/process/task_queues")).toBe(false);
    expect(byFile.get("/var/www/app/.next/server/app/api/plans/route.js")).toBe(true);
  });

  it("handles a frame with no function name", () => {
    const [frame] = parseStack("Error: x\n    at /a/b.js:3:4");
    expect(frame).toEqual({ filename: "/a/b.js", function: undefined, lineno: 3, colno: 4, in_app: true });
  });

  it("returns nothing for a missing or unparseable stack", () => {
    expect(parseStack(undefined)).toEqual([]);
    expect(parseStack("Error: no frames at all")).toEqual([]);
  });

  it("caps the number of frames", () => {
    const deep = ["Error: deep", ...Array.from({ length: 200 }, (_, i) => `    at f${i} (/a/b.js:${i + 1}:1)`)];
    expect(parseStack(deep.join("\n"))).toHaveLength(50);
  });
});

describe("buildEvent", () => {
  const error = Object.assign(new TypeError("plan for nimal@example.com is invalid"), {
    stack: "TypeError: plan for nimal@example.com is invalid\n    at savePlan (/var/www/app/plans.js:12:9)",
  });

  it("builds the documented event shape", () => {
    vi.stubEnv("SENTRY_ENVIRONMENT", "production");
    vi.stubEnv("SENTRY_RELEASE", "lankasave@e4ab2a7");
    const event = buildEvent(error, { where: "plans/save", path: "/api/plans", method: "POST", routeType: "route" }, "a".repeat(32), 1_700_000_000_000);

    expect(event.event_id).toBe("a".repeat(32));
    expect(event.timestamp).toBe(1_700_000_000);
    expect(event.platform).toBe("node");
    expect(event.level).toBe("error");
    expect(event.environment).toBe("production");
    expect(event.release).toBe("lankasave@e4ab2a7");
    expect(event.transaction).toBe("/api/plans");
    expect(event.tags).toEqual({ where: "plans/save", method: "POST", route_type: "route" });
    expect(event.contexts.runtime.name).toBe("node");
    expect(event.exception.values[0].type).toBe("TypeError");
    expect(event.exception.values[0].stacktrace?.frames).toHaveLength(1);
  });

  it("scrubs the message and the path", () => {
    const event = buildEvent(error, { path: "/reset?token=SECRET123" });
    expect(event.exception.values[0].value).toBe("plan for [redacted-email] is invalid");
    expect(event.transaction).toBe("/reset");
    expect(JSON.stringify(event)).not.toContain("nimal@example.com");
    expect(JSON.stringify(event)).not.toContain("SECRET123");
  });

  it("omits release and environment when neither is configured", () => {
    vi.stubEnv("NODE_ENV", "");
    const event = buildEvent(error);
    expect(event.release).toBeUndefined();
    expect(event.environment).toBeUndefined();
    expect(event.tags).toEqual({});
    expect(event.transaction).toBeUndefined();
  });

  it("reports a thrown non-Error without a stack", () => {
    const event = buildEvent("just a string");
    expect(event.exception.values[0]).toEqual({
      type: "NonError",
      value: "just a string",
      stacktrace: undefined,
    });
  });

  it("mints a 32-hex-character event id", () => {
    expect(newEventId()).toMatch(/^[0-9a-f]{32}$/);
    expect(newEventId()).not.toBe(newEventId());
  });
});

describe("buildEnvelope", () => {
  it("is three newline-delimited lines with a byte-accurate item length", () => {
    const event = buildEvent(new Error("රුපියල්"), {}, "b".repeat(32), 1_700_000_000_000);
    const envelope = buildEnvelope(event);
    const [header, itemHeader, payload, trailing] = envelope.split("\n");

    expect(JSON.parse(header)).toEqual({ event_id: "b".repeat(32), sent_at: "2023-11-14T22:13:20.000Z" });
    const parsedItemHeader = JSON.parse(itemHeader);
    expect(parsedItemHeader.type).toBe("event");
    expect(parsedItemHeader.content_type).toBe("application/json");
    // Bytes, not characters: the Sinhala message is multi-byte UTF-8.
    expect(parsedItemHeader.length).toBe(new TextEncoder().encode(payload).length);
    expect(parsedItemHeader.length).toBeGreaterThan(payload.length);
    expect(JSON.parse(payload).event_id).toBe("b".repeat(32));
    expect(trailing).toBe("");
  });
});

describe("shouldSend", () => {
  it("sends the first report and suppresses an identical one", () => {
    expect(shouldSend("same", 0)).toBe(true);
    expect(shouldSend("same", 1_000)).toBe(false);
    expect(shouldSend("same", 299_999)).toBe(false);
  });

  it("sends an identical report again once the window has passed", () => {
    expect(shouldSend("same", 0)).toBe(true);
    expect(shouldSend("same", 300_000)).toBe(true);
  });

  it("does not let one error suppress a different one", () => {
    expect(shouldSend("a", 0)).toBe(true);
    expect(shouldSend("b", 0)).toBe(true);
  });

  it("caps distinct errors at 30 per rolling hour", () => {
    for (let i = 0; i < 30; i++) expect(shouldSend(`error-${i}`, i)).toBe(true);
    expect(shouldSend("error-30", 30)).toBe(false);
    // The oldest send ages out an hour later, freeing exactly one slot.
    expect(shouldSend("error-31", 3_600_000)).toBe(true);
    expect(shouldSend("error-32", 3_600_000)).toBe(false);
  });

  it("fingerprints on kind, message and throwing frame", () => {
    const stack = "Error: boom\n    at f (/a/b.js:1:2)";
    const first = fingerprint(buildEvent(Object.assign(new Error("boom"), { stack })));
    const same = fingerprint(buildEvent(Object.assign(new Error("boom"), { stack })));
    const elsewhere = fingerprint(
      buildEvent(Object.assign(new Error("boom"), { stack: "Error: boom\n    at f (/a/b.js:9:9)" })),
    );
    expect(first).toBe(same);
    expect(first).not.toBe(elsewhere);
    expect(fingerprint(buildEvent("no stack"))).toContain("|-");
  });
});

describe("captureServerError", () => {
  it("makes no network call when SENTRY_DSN is unset", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    captureServerError(new Error("boom"), { where: "test" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts one envelope and leaks neither headers nor an email address", async () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    captureServerError(new Error("no account for nimal@example.com"), {
      where: "plans/save",
      path: "/account?token=SECRET123",
      method: "POST",
      routeType: "route",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(envelopeUrl(DSN));
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/x-sentry-envelope" });
    const body = String(init.body);
    expect(body).not.toContain("nimal@example.com");
    expect(body).not.toContain("SECRET123");
    expect(body).toContain('"type":"event"');
    expect(body).toContain('"platform":"node"');
  });

  it("sends an identical error only once", () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const stack = "Error: loop\n    at f (/a/b.js:1:2)";
    for (let i = 0; i < 100; i++) captureServerError(Object.assign(new Error("loop"), { stack }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not throw or wait when the send fails", () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(Object.assign(new Error("slow"), { name: "TimeoutError" })),
    );
    expect(() => captureServerError(new Error("boom"))).not.toThrow();
    return Promise.resolve().then(() => {
      expect(warn.mock.calls.flat().join(" ")).toContain("TimeoutError");
    });
  });

  it("does not throw when fetch itself is missing", () => {
    vi.stubEnv("SENTRY_DSN", DSN);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", undefined);
    expect(() => captureServerError(new Error("boom"))).not.toThrow();
  });
});
