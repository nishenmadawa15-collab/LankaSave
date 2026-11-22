// Server-side error reporting to Sentry. Server-only: never import this from a
// client component.
//
// Inert unless SENTRY_DSN is set. With it unset (the default, and every local
// run and CI run), captureServerError parses nothing, allocates nothing and
// makes no network call — it returns on the first `if`.
//
// ponytail: no @sentry/nextjs. Three reasons, in order of weight:
//   1. It injects a browser SDK by default. The first-load JS budget is
//      600 KB raw / 190 KB gzip and the prose pages already sit at 599.0 KB —
//      about 1 KB of headroom. The lightest Sentry browser bundle is two
//      orders of magnitude over that. Switching it off is a config flag away
//      from being switched back on by a later upgrade; not installing it
//      cannot regress.
//   2. It wants `withSentryConfig` wrapped around next.config.ts and adds
//      build-time instrumentation (source-map upload, a webpack/Turbopack
//      plugin). That is a build-pipeline change on a host whose CI is already
//      fragile, to deliver something this file does in ~140 lines.
//   3. All it would buy us is the transport. We send one event shape, by
//      hand, to a documented HTTP endpoint.
// Upgrade path: if we ever want client-side errors, performance tracing,
// release health or source-map-resolved stacks, install @sentry/nextjs
// properly (with the browser SDK budgeted for) and delete this module. Until
// then this is the whole feature.
//
// Envelope format: https://develop.sentry.dev/sdk/data-model/envelopes/
// Not verified against a live DSN — none is configured in this repo or in
// .env.local — so the shape is pinned to the documented format and asserted in
// sentry.test.ts.

/** Short on purpose: this must never hold a request open. */
const TIMEOUT_MS = 2000;
/** The same error is reported at most once per window. */
const DEDUPE_MS = 5 * 60_000;
/** Hard ceiling on sends per rolling hour. The free tier allows 5,000 events
 *  per month (~7/hour averaged); 30/hour leaves room for a real burst while
 *  still capping a hot loop at a fraction of the quota and of the host's
 *  10 GB/month bandwidth. */
const HOUR_CAP = 30;
/** Error messages are truncated to this; stacks to MAX_FRAMES frames. */
const MAX_MESSAGE = 1000;
const MAX_FRAMES = 50;

// ---------------------------------------------------------------------------
// DSN

/**
 * The envelope endpoint for a DSN, or `undefined` if there is no usable DSN.
 *
 * `https://KEY@o1.ingest.sentry.io/42` becomes
 * `https://o1.ingest.sentry.io/api/42/envelope/?sentry_key=KEY&...`. The key is
 * Sentry's *public* key — it is designed to be published (browser SDKs ship it
 * in page source), so carrying it in the query string costs nothing.
 */
export function envelopeUrl(dsn: string | undefined): string | undefined {
  if (!dsn) return undefined;
  try {
    const url = new URL(dsn);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    const key = url.username;
    const segments = url.pathname.split("/").filter(Boolean);
    const projectId = segments.pop();
    if (!key || !projectId || !/^\d+$/.test(projectId)) return undefined;
    const prefix = segments.length > 0 ? `/${segments.join("/")}` : "";
    const auth = `sentry_key=${encodeURIComponent(key)}&sentry_version=7&sentry_client=lankasave/1`;
    return `${url.protocol}//${url.host}${prefix}/api/${projectId}/envelope/?${auth}`;
  } catch {
    return undefined;
  }
}

/** Whether errors are reported at all. False unless SENTRY_DSN is a usable DSN. */
export function sentryEnabled(): boolean {
  return envelopeUrl(process.env.SENTRY_DSN) !== undefined;
}

// ---------------------------------------------------------------------------
// Scrubbing
//
// Nothing from a request body, cookie or header is ever read, so there is
// nothing to strip there. What remains is free text an error message can carry,
// and that can carry anything: the app deliberately puts email and reset tokens
// in URL *fragments* (which never reach the server), but a message that quotes
// a URL at all is treated as hostile.

/** Everything from the first `?` or `#` of an http(s) URL. */
const URL_PARAMS = /\b(https?:\/\/[^\s"'`<>]*?)[?#][^\s"'`<>]*/g;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
/**
 * `scheme://user:password@host` in any scheme. The URL rule above is anchored
 * to http(s), so a connection string quoted into an error message - mysql://,
 * smtp:// - would otherwise have left the box intact, and this is the one
 * component that ships error text off it.
 */
const URL_CREDENTIALS = /\b([a-z][a-z0-9+.-]*:\/\/)[^\s:\/?#@"'`<>]+:[^\s:\/?#@"'`<>]+@/gi;

/** Free text with query strings, fragments and email addresses removed. */
export function scrub(text: string): string {
  const clean = text
    .replace(URL_CREDENTIALS, "$1[redacted]:[redacted]@")
    .replace(URL_PARAMS, "$1?[redacted]")
    .replace(EMAIL, "[redacted-email]");
  return clean.length > MAX_MESSAGE ? `${clean.slice(0, MAX_MESSAGE - 1)}…` : clean;
}

/** A request path with its query string and fragment dropped. */
export function scrubPath(path: string): string {
  const cut = path.search(/[?#]/);
  return cut < 0 ? path : path.slice(0, cut);
}

// ---------------------------------------------------------------------------
// Stack parsing

export interface SentryFrame {
  filename: string;
  function?: string;
  lineno: number;
  colno: number;
  in_app: boolean;
}

// "    at fn (/abs/file.ts:12:3)" and "    at /abs/file.ts:12:3".
const AT_LINE = /^\s*at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?\s*$/;

/**
 * V8 stack text as Sentry frames, innermost last — the order Sentry renders
 * (oldest call first, the throwing frame at the bottom). Lines it cannot parse
 * are dropped rather than guessed at.
 */
export function parseStack(stack: string | undefined): SentryFrame[] {
  if (!stack) return [];
  const frames: SentryFrame[] = [];
  for (const line of stack.split("\n")) {
    const match = AT_LINE.exec(line);
    if (!match) continue;
    const filename = match[2];
    frames.push({
      filename,
      function: match[1],
      lineno: Number(match[3]),
      colno: Number(match[4]),
      in_app: !filename.includes("node_modules") && !filename.startsWith("node:"),
    });
    if (frames.length >= MAX_FRAMES) break;
  }
  return frames.reverse();
}

// ---------------------------------------------------------------------------
// Event

export interface CaptureContext {
  /** Where the reporting `catch` lives, e.g. "account/export". */
  where?: string;
  /** Request path. Query string and fragment are dropped. */
  path?: string;
  method?: string;
  /** Next's route type: "render" | "route" | "action" | "proxy". */
  routeType?: string;
}

export interface SentryEvent {
  event_id: string;
  timestamp: number;
  platform: "node";
  level: "error";
  environment?: string;
  release?: string;
  transaction?: string;
  tags: Record<string, string>;
  contexts: { runtime: { name: string; version?: string } };
  exception: { values: [{ type: string; value: string; stacktrace?: { frames: SentryFrame[] } }] };
}

/** 32 lowercase hex characters, as Sentry requires — a UUID without dashes.
 *  The Web Crypto global, not node:crypto, so this module stays importable from
 *  any runtime Next may load instrumentation.ts in. */
export function newEventId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

/**
 * The Node version, when there is one.
 *
 * Next compiles instrumentation.ts for the Edge runtime as well as for Node,
 * and a bare `process.version` there is both a build warning and undefined at
 * run time. Reaching it through globalThis keeps this module importable in
 * either runtime — the field is simply left out where it does not exist.
 */
function nodeVersion(): string | undefined {
  const proc = (globalThis as { process?: { version?: string } }).process;
  return typeof proc?.version === "string" ? proc.version : undefined;
}

export function buildEvent(
  error: unknown,
  context: CaptureContext = {},
  eventId: string = newEventId(),
  now: number = Date.now(),
): SentryEvent {
  const isError = error instanceof Error;
  const frames = parseStack(isError ? error.stack : undefined);
  const tags: Record<string, string> = {};
  if (context.where) tags.where = scrub(context.where);
  if (context.method) tags.method = context.method;
  if (context.routeType) tags.route_type = context.routeType;

  return {
    event_id: eventId,
    timestamp: now / 1000,
    platform: "node",
    level: "error",
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || undefined,
    release: process.env.SENTRY_RELEASE || undefined,
    transaction: context.path ? scrubPath(context.path) : undefined,
    tags,
    contexts: { runtime: { name: "node", version: nodeVersion() } },
    exception: {
      values: [
        {
          type: isError ? error.name || "Error" : "NonError",
          value: scrub(isError ? error.message : String(error)),
          stacktrace: frames.length > 0 ? { frames } : undefined,
        },
      ],
    },
  };
}

/**
 * One event as a Sentry envelope: a newline-delimited header, item header and
 * payload. `length` is a *byte* count, so it is measured after encoding.
 * The optional `dsn` header field is left out — the endpoint already carries
 * the key.
 */
export function buildEnvelope(event: SentryEvent): string {
  const payload = JSON.stringify(event);
  const length = new TextEncoder().encode(payload).length;
  return [
    JSON.stringify({ event_id: event.event_id, sent_at: new Date(event.timestamp * 1000).toISOString() }),
    JSON.stringify({ type: "event", content_type: "application/json", length }),
    payload,
    "",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Throttle

/** What makes two reports "the same error": kind, message and throwing frame. */
export function fingerprint(event: SentryEvent): string {
  const value = event.exception.values[0];
  const frames = value.stacktrace?.frames;
  const top = frames?.[frames.length - 1];
  return `${value.type}|${value.value}|${top ? `${top.filename}:${top.lineno}:${top.colno}` : "-"}`;
}

const lastSeen = new Map<string, number>();
const sentAt: number[] = [];

/** Test hook, and the way a long-lived process would be reset if it ever needed to be. */
export function resetThrottle(): void {
  lastSeen.clear();
  sentAt.length = 0;
}

/**
 * Whether this error may be sent now. Two caps, both in-process (one Node
 * process per Passenger worker, so the budget below is per worker):
 * the same fingerprint at most once per DEDUPE_MS, and at most HOUR_CAP sends
 * in any rolling hour whatever the fingerprint — a loop that mutates its own
 * message would otherwise walk straight past the first cap.
 */
export function shouldSend(key: string, now: number = Date.now()): boolean {
  for (const [seen, at] of lastSeen) if (now - at >= DEDUPE_MS) lastSeen.delete(seen);
  // Bound the map even against a flood of all-distinct fingerprints: dropping
  // the whole window costs at most one duplicate report per error.
  if (lastSeen.size > 500) lastSeen.clear();
  const previous = lastSeen.get(key);
  if (previous !== undefined && now - previous < DEDUPE_MS) return false;

  while (sentAt.length > 0 && now - sentAt[0] >= 3_600_000) sentAt.shift();
  if (sentAt.length >= HOUR_CAP) return false;

  lastSeen.set(key, now);
  sentAt.push(now);
  return true;
}

// ---------------------------------------------------------------------------
// Send

async function post(url: string, body: string): Promise<void> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-sentry-envelope" },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      // Next.js patches fetch with a data cache. An error report is not a
      // cacheable read.
      cache: "no-store",
    });
    if (!response.ok) console.warn(`[sentry] report not delivered: HTTP ${response.status}`);
  } catch (error) {
    // Name only — never the envelope, which is the thing that went wrong.
    console.warn(`[sentry] report not delivered: ${error instanceof Error ? error.name : "unknown error"}`);
  }
}

/**
 * Report a server-side error. Safe to call from anywhere on the server,
 * including a `catch` block: it never throws, never awaits the network on the
 * request path, and does nothing at all when SENTRY_DSN is unset.
 *
 * The send is deliberately not awaited. This app runs as a long-lived Node
 * process behind Passenger, so a floating fetch finishes on its own; a request
 * that waited for Sentry would inherit Sentry's latency and outages.
 */
export function captureServerError(error: unknown, context: CaptureContext = {}): void {
  try {
    const url = envelopeUrl(process.env.SENTRY_DSN);
    if (!url) return;
    const event = buildEvent(error, context);
    if (!shouldSend(fingerprint(event))) return;
    void post(url, buildEnvelope(event));
  } catch {
    // Reporting an error must never become one.
  }
}
