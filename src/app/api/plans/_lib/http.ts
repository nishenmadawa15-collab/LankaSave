// Request/response helpers shared by the plans and account API routes (server-only).
import { auth, appOrigin } from "@/lib/auth";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { captureServerError } from "@/lib/sentry";

export const BODY_LIMIT_BYTES = 16 * 1024;

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } as const;

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...NO_STORE, ...headers },
  });
}

export function errorResponse(code: string, status: number): Response {
  return json({ error: code }, status);
}

export function noContent(): Response {
  return new Response(null, { status: 204, headers: NO_STORE });
}

/** Signed-in user's id, or null. */
export async function getUserId(request: Request): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user?.id ?? null;
}

/**
 * Per-user request budget for the plans and account routes.
 *
 * better-auth's rate limiter only wraps /api/auth/*, so without this one
 * signed-in account can loop a read endpoint, hold all five pooled database
 * connections and stall everyone else's sign-in.
 *
 * ponytail: an in-process counter, which is enough because Passenger runs a
 * single Node process for the app. If the host is ever scaled to more than one
 * process, move the counter into the rate_limit table better-auth creates.
 */
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

/**
 * The client address for an IP-keyed budget.
 *
 * The LAST entry of X-Forwarded-For, not the first: Plesk's nginx appends the
 * real client to whatever header the visitor sent, so a caller who spoofs
 * `X-Forwarded-For: 1.2.3.4` arrives as `1.2.3.4, <their real address>` and the
 * last entry is still theirs. That makes this spoof-proof on this host without
 * needing a trusted-proxy list of its own. If a CDN is ever put in front, the
 * last entry becomes the CDN node rather than the visitor, which degrades the
 * bucket to per-node instead of breaking it — and TRUSTED_PROXIES, which the
 * app now refuses to start without, is what keeps better-auth's own limiter
 * (the one that matters for sign-in) correct in that case.
 */
export function clientIp(request: Request): string {
  const last = request.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return last || "unknown";
}

export function withinRateLimit(key: string, budget = 60): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (entry && now < entry.resetAt) {
    if (entry.count >= budget) return false;
    entry.count += 1;
    return true;
  }
  // Expired or new: drop the other expired entries so an attacker cycling
  // accounts cannot grow the map without bound.
  if (hits.size > 5000) {
    for (const [other, value] of hits) if (now >= value.resetAt) hits.delete(other);
  }
  hits.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
  return true;
}

/** Test hook: forget every counted request. */
export function resetRateLimits(): void {
  hits.clear();
}

/** State-changing requests must come from our own pages (CSRF defence). */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === appOrigin();
}

export type BodyResult = { ok: true; value: unknown } | { ok: false; response: Response };

/** Read a JSON body of at most BODY_LIMIT_BYTES without buffering more than that. */
export async function readJsonBody(request: Request): Promise<BodyResult> {
  const type = request.headers.get("content-type") ?? "";
  if (!/^application\/json\b/i.test(type)) {
    return { ok: false, response: errorResponse("unsupported_media_type", 415) };
  }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > BODY_LIMIT_BYTES) {
    return { ok: false, response: errorResponse("too_large", 413) };
  }
  if (!request.body) return { ok: false, response: errorResponse("invalid_json", 400) };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > BODY_LIMIT_BYTES) {
      await reader.cancel().catch(() => {});
      return { ok: false, response: errorResponse("too_large", 413) };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { ok: true, value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) };
  } catch {
    return { ok: false, response: errorResponse("invalid_json", 400) };
  }
}

/**
 * Run a handler, turning unexpected exceptions into a generic 500.
 *
 * It also carries the server-side half of the accounts switch. ACCOUNTS_ENABLED
 * was only ever read by pages, so with accounts "coming soon" the UI hid the
 * buttons while every plans and export endpoint stayed fully functional for
 * anyone who called it directly. Every handler in ./handlers.ts goes through
 * here, so this one check closes all six at once. 404 rather than 403: a route
 * that is switched off should look absent, not guarded.
 */
export async function guard(request: Request, handler: () => Promise<Response>): Promise<Response> {
  if (!ACCOUNTS_ENABLED) return errorResponse("not_found", 404);
  // Before the session lookup, because the per-user budget below it can only
  // start counting once a session exists. A forged cookie costs only an HMAC
  // verify (better-auth returns null before touching the database), but anyone
  // holding one previously-valid signed cookie — an expired or revoked session
  // of their own — would otherwise get an unmetered findSession query per
  // request against a pool of five connections, on routes marked
  // force-dynamic so no cache absorbs them. Generous, because Sri Lankan
  // mobile users share carrier-NAT addresses and the "unknown" bucket is
  // shared by everyone whose address could not be read at all.
  if (!withinRateLimit(`ip:${clientIp(request)}`, 120)) return errorResponse("rate_limited", 429);
  try {
    return await handler();
  } catch (error) {
    // Next's onRequestError never sees this — the exception stops here — so
    // without this call the only server errors Sentry would ever report are
    // render-time ones, and a database outage would show up in the host's log
    // alone. Safe to call unconditionally: it returns early with no DSN set.
    captureServerError(error, { where: "api/plans", routeType: "route" });
    console.error("[api] unexpected error:", error instanceof Error ? error.message : error);
    return errorResponse("server_error", 500);
  }
}
