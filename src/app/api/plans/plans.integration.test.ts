// End-to-end test of Better Auth + the plans/account API against a real MySQL.
// Runs only when DATABASE_URL is available (env var or .env.local); otherwise
// the whole suite is skipped. Creates its own users and removes them afterwards.
import { afterAll, beforeAll, describe, expect, it } from "vitest";

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // no local env file — suite is skipped below
  }
}
process.env.EMAIL_TRANSPORT = "console";
// The API is gated on the accounts switch (http.ts guard, and the auth
// catch-all), so this suite has to turn it on: without it every handler here
// answers 404, which is exactly what it does on the live site today.
process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED = "true";

const hasDb = Boolean(process.env.DATABASE_URL);

type AuthModule = typeof import("@/lib/auth");
type Handlers = typeof import("./_lib/handlers");
type EmailModule = typeof import("@/lib/email");
type DbModule = typeof import("@/db");
type SchemaModule = typeof import("@/db/schema");

describe.skipIf(!hasDb)("auth + saved plans API (MySQL)", { timeout: 60_000 }, () => {
  let auth: AuthModule["auth"];
  let appOrigin: string;
  let h: Handlers;
  let email: EmailModule;
  let dbm: DbModule;
  let schema: SchemaModule;
  let drizzle: typeof import("drizzle-orm");

  const run = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const octet = () => 1 + Math.floor(Math.random() * 250);
  const ipBase = `10.${octet()}.${octet()}`;
  const ips: string[] = [];
  const ip = () => {
    const value = `${ipBase}.${1 + ips.length}`;
    ips.push(value);
    return value;
  };

  const user1 = { email: `it-a-${run}@example.com`, password: "correct horse battery", name: "Test <A>" };
  const user2 = { email: `it-b-${run}@example.com`, password: "another long password", name: "Test B" };
  let cookie1 = "";
  let cookie2 = "";

  function authRequest(path: string, init: { method?: string; body?: unknown; cookie?: string; ip?: string } = {}) {
    const headers = new Headers({ origin: appOrigin, "x-forwarded-for": init.ip ?? ip() });
    if (init.body !== undefined) headers.set("content-type", "application/json");
    if (init.cookie) headers.set("cookie", init.cookie);
    return auth.handler(
      new Request(`${appOrigin}/api/auth${path}`, {
        method: init.method ?? (init.body === undefined ? "GET" : "POST"),
        headers,
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      }),
    );
  }

  function apiRequest(
    path: string,
    init: { method?: string; body?: unknown; rawBody?: string; cookie?: string; origin?: string | null } = {},
  ) {
    const headers = new Headers();
    const origin = init.origin === undefined ? appOrigin : init.origin;
    if (origin) headers.set("origin", origin);
    if (init.cookie) headers.set("cookie", init.cookie);
    const body = init.rawBody ?? (init.body === undefined ? undefined : JSON.stringify(init.body));
    if (body !== undefined) headers.set("content-type", "application/json");
    return new Request(`${appOrigin}${path}`, { method: init.method ?? "GET", headers, body });
  }

  function cookieFrom(response: Response): string {
    return response.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .filter((c) => !c.endsWith("="))
      .join("; ");
  }

  // Emailed links carry the token in the fragment, so it never reaches a server
  // access log. The auth API itself still takes `?token=` (see the calls below).
  function tokenFrom(text: string, path: string): string {
    const match = new RegExp(`${path}#token=([^\\s&]+)`).exec(text);
    if (!match) throw new Error(`no ${path} link in email`);
    return decodeURIComponent(match[1]);
  }

  async function signIn(user: { email: string; password: string }) {
    return authRequest("/sign-in/email", { body: { email: user.email, password: user.password } });
  }

  async function cleanup() {
    const { inArray, like, or } = drizzle;
    await dbm.db.delete(schema.user).where(inArray(schema.user.email, [user1.email, user2.email]));
    if (ips.length > 0) {
      await dbm.db.delete(schema.rateLimit).where(or(...ips.map((value) => like(schema.rateLimit.key, `${value}|%`))));
    }
  }

  beforeAll(async () => {
    ({ auth, appOrigin } = await import("@/lib/auth").then((m) => ({ auth: m.auth, appOrigin: m.appOrigin() })));
    h = await import("./_lib/handlers");
    email = await import("@/lib/email");
    dbm = await import("@/db");
    schema = await import("@/db/schema");
    drizzle = await import("drizzle-orm");
  }, 180_000);

  afterAll(async () => {
    if (!dbm) return;
    await cleanup();
    await dbm.closeDb();
  }, 60_000);

  it("signs up, requires verification, verifies via the emailed link", async () => {
    email.clearCapturedEmails();
    const signUp = await authRequest("/sign-up/email", { body: { ...user1, locale: "si" } });
    expect(signUp.status).toBe(200);

    const message = email.getLastEmailTo(user1.email);
    expect(message?.subject).toBe("ඔබගේ LankaSave ඊමේල් ලිපිනය තහවුරු කරන්න");
    expect(message?.html).toContain("Test &lt;A&gt;");
    expect(message?.text).toContain(`${appOrigin}/verify-email#token=`);

    const early = await signIn(user1);
    expect(early.status).toBe(403);

    const bogus = await authRequest(`/verify-email?token=not-a-token`);
    expect(bogus.status).toBe(401);

    const verified = await authRequest(`/verify-email?token=${encodeURIComponent(tokenFrom(message!.text, "/verify-email"))}`);
    expect(verified.status).toBe(200);
    // Verifying must NOT mint a session: this token is the one that still
    // travels in a query string, so it reaches the host's access log, and a
    // session here would make a log read into account takeover.
    expect(cookieFrom(verified)).not.toContain("session_token=");

    const signedIn = await signIn(user1);
    expect(signedIn.status).toBe(200);
    cookie1 = cookieFrom(signedIn);
    const setCookie = signedIn.headers.getSetCookie().join("\n");
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);

    const session = await auth.api.getSession({ headers: new Headers({ cookie: cookie1 }) });
    expect(session?.user.email).toBe(user1.email);
    expect((session?.user as { locale?: string }).locale).toBe("si");
  });

  it("rejects a sign-up with an invalid locale and a too-short password", async () => {
    const badLocale = await authRequest("/sign-up/email", {
      body: { email: `it-x-${run}@example.com`, password: "long enough pw", name: "X", locale: "fr" },
    });
    expect(badLocale.status).toBe(400);
    const shortPassword = await authRequest("/sign-up/email", {
      body: { email: `it-y-${run}@example.com`, password: "short", name: "Y" },
    });
    expect(shortPassword.status).toBe(400);
  });

  it("signs in a second (DB-verified) user", async () => {
    const signUp = await authRequest("/sign-up/email", { body: user2 });
    expect(signUp.status).toBe(200);
    await dbm.db.update(schema.user).set({ emailVerified: true }).where(drizzle.eq(schema.user.email, user2.email));
    const signedIn = await signIn(user2);
    expect(signedIn.status).toBe(200);
    cookie2 = cookieFrom(signedIn);
  });

  let planId = "";

  it("creates, lists, reads and renames plans", async () => {
    const created = await h.handleCreatePlan(
      apiRequest("/api/plans", {
        method: "POST",
        cookie: cookie1,
        body: {
          name: "  House deposit  ",
          inputs: { targetAmount: "2,000,000", months: 48, monthlyContribution: "35000", liquidityNeed: "some", evil: 1 },
        },
      }),
    );
    expect(created.status).toBe(201);
    const { plan } = (await created.json()) as { plan: import("@/lib/planSchema").Plan };
    planId = plan.id;
    expect(plan.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(plan.name).toBe("House deposit");
    expect(plan.targetAmount).toBe(2_000_000);
    expect(plan.months).toBe(48);
    expect(plan.monthlyContribution).toBe(35000);
    expect(plan.inputs.months).toBe("48");
    expect(plan.inputs).not.toHaveProperty("evil");
    expect(new Date(plan.createdAt).toISOString()).toBe(plan.createdAt);

    const list = await h.handleListPlans(apiRequest("/api/plans", { cookie: cookie1 }));
    expect(list.status).toBe(200);
    const { plans } = (await list.json()) as { plans: Array<Record<string, unknown>> };
    expect(plans).toHaveLength(1);
    expect(plans[0].id).toBe(planId);
    expect(plans[0]).not.toHaveProperty("inputs");

    const one = await h.handleGetPlan(apiRequest(`/api/plans/${planId}`, { cookie: cookie1 }), planId);
    expect(one.status).toBe(200);

    const renamed = await h.handleUpdatePlan(
      apiRequest(`/api/plans/${planId}`, { method: "PATCH", cookie: cookie1, body: { name: "Wedding" } }),
      planId,
    );
    expect(renamed.status).toBe(200);
    const after = (await renamed.json()) as { plan: import("@/lib/planSchema").Plan };
    expect(after.plan.name).toBe("Wedding");
    expect(after.plan.inputs.targetAmount).toBe("2,000,000");
  });

  it("hides one user's plans from another (404, never 403)", async () => {
    const get = await h.handleGetPlan(apiRequest(`/api/plans/${planId}`, { cookie: cookie2 }), planId);
    expect(get.status).toBe(404);
    expect(await get.json()).toEqual({ error: "not_found" });
    const patch = await h.handleUpdatePlan(
      apiRequest(`/api/plans/${planId}`, { method: "PATCH", cookie: cookie2, body: { name: "Mine now" } }),
      planId,
    );
    expect(patch.status).toBe(404);
    const del = await h.handleDeletePlan(apiRequest(`/api/plans/${planId}`, { method: "DELETE", cookie: cookie2 }), planId);
    expect(del.status).toBe(404);
    const list = await h.handleListPlans(apiRequest("/api/plans", { cookie: cookie2 }));
    expect(((await list.json()) as { plans: unknown[] }).plans).toHaveLength(0);
    const stillThere = await h.handleGetPlan(apiRequest(`/api/plans/${planId}`, { cookie: cookie1 }), planId);
    expect(((await stillThere.json()) as { plan: { name: string } }).plan.name).toBe("Wedding");
  });

  it("rejects unauthenticated, cross-origin and malformed requests", async () => {
    expect((await h.handleListPlans(apiRequest("/api/plans"))).status).toBe(401);
    expect((await h.handleExport(apiRequest("/api/account/export"))).status).toBe(401);

    const body = { name: "x", inputs: {} };
    const crossOrigin = await h.handleCreatePlan(
      apiRequest("/api/plans", { method: "POST", cookie: cookie1, body, origin: "https://evil.example" }),
    );
    expect(crossOrigin.status).toBe(403);
    expect(await crossOrigin.json()).toEqual({ error: "forbidden_origin" });
    const noOrigin = await h.handleCreatePlan(apiRequest("/api/plans", { method: "POST", cookie: cookie1, body, origin: null }));
    expect(noOrigin.status).toBe(403);
    const crossDelete = await h.handleDeletePlan(
      apiRequest(`/api/plans/${planId}`, { method: "DELETE", cookie: cookie1, origin: "http://localhost:9999" }),
      planId,
    );
    expect(crossDelete.status).toBe(403);

    const post = (init: Parameters<typeof apiRequest>[1]) =>
      h.handleCreatePlan(apiRequest("/api/plans", { method: "POST", cookie: cookie1, ...init }));
    expect((await post({ rawBody: "{not json" })).status).toBe(400);
    expect((await post({ body: [1, 2] })).status).toBe(400);
    expect(await (await post({ body: { name: "", inputs: {} } })).json()).toEqual({ error: "invalid_name" });
    expect(await (await post({ body: { name: "a".repeat(81), inputs: {} } })).json()).toEqual({ error: "invalid_name" });
    expect(await (await post({ body: { name: "ok", inputs: "x" } })).json()).toEqual({ error: "invalid_inputs" });
    expect((await post({ body: { name: "ok", inputs: { pad: "x".repeat(20_000) } } })).status).toBe(413);

    const badId = await h.handleGetPlan(apiRequest("/api/plans/not-a-uuid", { cookie: cookie1 }), "not-a-uuid");
    expect(badId.status).toBe(404);
    const emptyPatch = await h.handleUpdatePlan(
      apiRequest(`/api/plans/${planId}`, { method: "PATCH", cookie: cookie1, body: {} }),
      planId,
    );
    expect(emptyPatch.status).toBe(400);
  });

  it("enforces the 50-plan limit", async () => {
    const userId = (await auth.api.getSession({ headers: new Headers({ cookie: cookie2 }) }))!.user.id;
    const now = new Date();
    await dbm.db.insert(schema.savedPlans).values(
      Array.from({ length: 49 }, (_, i) => ({
        id: crypto.randomUUID(),
        userId,
        name: `Bulk ${i}`,
        inputs: {},
        createdAt: now,
        updatedAt: now,
      })),
    );
    const create = () =>
      h.handleCreatePlan(apiRequest("/api/plans", { method: "POST", cookie: cookie2, body: { name: "n", inputs: {} } }));
    expect((await create()).status).toBe(201);
    const over = await create();
    expect(over.status).toBe(409);
    expect(await over.json()).toEqual({ error: "limit" });
  });

  it("exports the user's profile and plans", async () => {
    const response = await h.handleExport(apiRequest("/api/account/export", { cookie: cookie1 }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-disposition")).toMatch(/^attachment; filename="lankasave-export-\d{4}-\d{2}-\d{2}\.json"$/);
    const data = (await response.json()) as { user: Record<string, unknown>; plans: Array<{ id: string }> };
    expect(data.user.email).toBe(user1.email);
    expect(data.user).not.toHaveProperty("password");
    expect(data.plans.map((p) => p.id)).toEqual([planId]);
  });

  it("deletes a plan", async () => {
    const del = await h.handleDeletePlan(apiRequest(`/api/plans/${planId}`, { method: "DELETE", cookie: cookie1 }), planId);
    expect(del.status).toBe(204);
    const gone = await h.handleGetPlan(apiRequest(`/api/plans/${planId}`, { cookie: cookie1 }), planId);
    expect(gone.status).toBe(404);
  });

  it("resets a password through the emailed link", async () => {
    email.clearCapturedEmails();
    const request = await authRequest("/request-password-reset", { body: { email: user2.email } });
    expect(request.status).toBe(200);
    const unknown = await authRequest("/request-password-reset", { body: { email: `nobody-${run}@example.com` } });
    expect(unknown.status).toBe(200);
    const message = email.getLastEmailTo(user2.email);
    expect(message?.subject).toBe("Reset your LankaSave password");
    const token = tokenFrom(message!.text, "/reset-password");

    const tooShort = await authRequest("/reset-password", { body: { newPassword: "short", token } });
    expect(tooShort.status).toBe(400);
    const newPassword = "a brand new password";
    const reset = await authRequest("/reset-password", { body: { newPassword, token } });
    expect(reset.status).toBe(200);
    const reused = await authRequest("/reset-password", { body: { newPassword: "yet another password", token } });
    expect(reused.status).toBe(400);

    expect((await signIn(user2)).status).toBe(401);
    user2.password = newPassword;
    expect((await signIn(user2)).status).toBe(200);
    // Old sessions were revoked on reset.
    expect(await auth.api.getSession({ headers: new Headers({ cookie: cookie2 }) })).toBeNull();
  });

  it("deletes an account only with the password, cascading to plans", async () => {
    const { count, eq } = drizzle;
    const userId = (await auth.api.getSession({ headers: new Headers({ cookie: cookie1 }) }))!.user.id;
    await h.handleCreatePlan(apiRequest("/api/plans", { method: "POST", cookie: cookie1, body: { name: "Keep?", inputs: {} } }));

    const noPassword = await authRequest("/delete-user", { body: {}, cookie: cookie1 });
    expect(noPassword.status).toBe(400);
    const wrong = await authRequest("/delete-user", { body: { password: "wrong password!" }, cookie: cookie1 });
    expect(wrong.status).toBe(400);
    const deleted = await authRequest("/delete-user", { body: { password: user1.password }, cookie: cookie1 });
    expect(deleted.status).toBe(200);

    const [{ plans }] = await dbm.db
      .select({ plans: count() })
      .from(schema.savedPlans)
      .where(eq(schema.savedPlans.userId, userId));
    expect(plans).toBe(0);
    const users = await dbm.db.select().from(schema.user).where(eq(schema.user.id, userId));
    expect(users).toHaveLength(0);
    expect((await h.handleListPlans(apiRequest("/api/plans", { cookie: cookie1 }))).status).toBe(401);
  });

  it("signs other devices out only with the password", async () => {
    // freshAge is 0, so Better Auth's sensitiveSessionMiddleware is a no-op and
    // this endpoint would otherwise rest on the session cookie alone — which is
    // the move someone holding a stolen cookie makes to lock the real owner out
    // of every other device. The gate is a hooks.before in src/lib/auth.ts, and
    // this test is also what settles that ctx.body is populated for an endpoint
    // that declares no body schema.
    const first = cookieFrom(await signIn(user2));
    const second = cookieFrom(await signIn(user2));
    expect(first).not.toBe(second);
    const live = async (cookie: string) =>
      Boolean(await auth.api.getSession({ headers: new Headers({ cookie }) }));
    expect(await live(first)).toBe(true);
    expect(await live(second)).toBe(true);

    const noPassword = await authRequest("/revoke-other-sessions", { body: {}, cookie: second });
    expect(noPassword.status).toBe(400);
    const wrongPassword = await authRequest("/revoke-other-sessions", {
      body: { password: "not the password" },
      cookie: second,
    });
    expect(wrongPassword.status).toBe(400);
    // Neither refusal touched the other device.
    expect(await live(first)).toBe(true);

    const ok = await authRequest("/revoke-other-sessions", { body: { password: user2.password }, cookie: second });
    expect(ok.status).toBe(200);
    expect(await live(first)).toBe(false);
    expect(await live(second)).toBe(true);
  });

  it("signs other devices out when the second factor is turned on", async () => {
    // Better Auth rotates only the caller's own session on enrolment, so without
    // the hooks.after in src/lib/auth.ts a device that was signed in before 2FA
    // existed would keep working and would never be asked for a code — which
    // defeats the one thing someone does when they think another person is in
    // their account. This also pins down the deleteSessions signature: it takes
    // one argument, the tokens to remove, not (userId, keep).
    const { createOTP } = await import("@better-auth/utils/otp");
    const { base32 } = await import("@better-auth/utils/base32");
    const stale = cookieFrom(await signIn(user2));
    const active = cookieFrom(await signIn(user2));
    const live = async (cookie: string) =>
      Boolean(await auth.api.getSession({ headers: new Headers({ cookie }) }));
    expect(await live(stale)).toBe(true);

    const enable = await authRequest("/two-factor/enable", { body: { password: user2.password }, cookie: active });
    if (enable.status !== 200) throw new Error(`enable ${enable.status}: ${await enable.text()}`);
    const { totpURI } = (await enable.json()) as { totpURI: string };
    // The URI carries the secret base32-encoded; createOTP wants it raw, which
    // is what the server decrypts and verifies against.
    const encoded = new URL(totpURI.replace("otpauth://", "https://")).searchParams.get("secret")!;
    const secret = new TextDecoder().decode(base32.decode(encoded));

    // Until the first correct code the factor is unverified, so nothing is
    // revoked yet and the stale device still works.
    expect(await live(stale)).toBe(true);

    // enable may rotate this device's session cookie; use the newest one.
    const enrolling = cookieFrom(enable) || active;
    const code = await createOTP(secret, { digits: 6, period: 30 }).totp();
    const verify = await authRequest("/two-factor/verify-totp", { body: { code }, cookie: enrolling });
    if (verify.status !== 200) throw new Error(`verify ${verify.status}: ${await verify.text()}`);
    // The confirming device gets a fresh session in the response; the old one
    // on this device is rotated by the plugin either way.
    const confirmed = cookieFrom(verify) || enrolling;
    expect(await live(confirmed)).toBe(true);
    expect(await live(stale)).toBe(false);
  });

  it("rate-limits repeated bad sign-ins from one address", async () => {
    const attacker = ip();
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) {
      const response = await authRequest("/sign-in/email", {
        body: { email: user2.email, password: `wrong password ${i}` },
        ip: attacker,
      });
      statuses.push(response.status);
    }
    expect(statuses.slice(0, 10).every((s) => s === 401)).toBe(true);
    expect(statuses.slice(10)).toEqual([429, 429]);
    // A different address is unaffected.
    expect((await signIn(user2)).status).toBe(200);
  });
});
