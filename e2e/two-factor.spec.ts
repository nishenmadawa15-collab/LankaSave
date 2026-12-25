import { expect, test } from "@playwright/test";

// The auth API is answered here rather than by a server, so this needs no
// database and creates no account. The secret is the RFC 6238 test value.
const SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
const URI = `otpauth://totp/LankaSave:reader%40example.com?secret=${SECRET}&issuer=LankaSave&digits=6&period=30`;

test("two-step enrolment offers a QR code and the same key as text", async ({ page }) => {
  const now = new Date().toISOString();
  const later = new Date(Date.now() + 86_400_000).toISOString();
  await page.route("**/api/auth/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/get-session")) {
      return route.fulfill({
        json: {
          session: { id: "s1", userId: "u1", token: "t1", createdAt: now, updatedAt: now, expiresAt: later },
          user: { id: "u1", name: "Reader", email: "reader@example.com", emailVerified: true, twoFactorEnabled: false, createdAt: now, updatedAt: now },
        },
      });
    }
    if (path.endsWith("/list-accounts")) {
      return route.fulfill({ json: [{ id: "a1", providerId: "credential", accountId: "u1", userId: "u1", scopes: [], createdAt: now, updatedAt: now }] });
    }
    if (path.endsWith("/two-factor/enable")) {
      return route.fulfill({ json: { totpURI: URI, backupCodes: ["aaaaa-bbbbb"] } });
    }
    return route.fulfill({ json: [] });
  });

  // The real server would answer 401, and the page would rightly leave for the
  // sign-in form: on a slow machine, in the middle of this test.
  await page.route("**/api/plans", (route) => route.fulfill({ json: { plans: [] } }));

  // The secret is in the code, so nothing may fetch it from anywhere else.
  const leaks: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("data:") && request.url().includes(SECRET)) leaks.push(request.url());
  });

  await page.goto("/account");
  const panel = page.getByRole("region", { name: "Two-step verification" });
  await panel.getByRole("button", { name: "Turn on two-step verification" }).click();
  await panel.getByLabel("Password", { exact: true }).fill("correct horse battery");
  await panel.getByRole("button", { name: "Continue" }).click();

  const qr = panel.getByRole("img", { name: /^QR code/ });
  await expect(qr).toBeVisible();
  await expect(qr).toHaveAttribute("src", /^data:image\/png;base64,/);
  await expect(panel.getByLabel("Setup key")).toHaveValue(SECRET);
  expect(leaks).toEqual([]);
});
