import { expect, test } from "@playwright/test";

// Rendering only, plus the client-side validation that runs before any request
// is made: nothing here creates an account or touches the database.
test("the sign-in page renders", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
});

test("sign-up rejects a bad email without calling the server", async ({ page }) => {
  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Wait for React to attach before typing. Dev mode streams the page and
  // hydrates late, and on 2026-11-21 a cold server hydrated midway through the
  // fills below: the name and email were wiped and only the password survived,
  // so the suite failed here while this spec passed on its own. The show/hide
  // toggle is pure client state, so a toggle that works is proof that typed
  // values will now stay typed.
  const reveal = page.getByRole("button", { name: "Show password" });
  // Clicked until it takes: a click that lands before hydration is simply lost.
  await expect(async () => {
    await reveal.click({ timeout: 1_000 });
    await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text", { timeout: 1_000 });
  }).toPass();

  // Everything else valid, so the email is the only thing left to complain about.
  await page.getByLabel("Your name").fill("Smoke Test");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByLabel("Password", { exact: true }).fill("correct horse battery");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();

  // The message shows twice (error summary and under the field), and dev mode
  // injects its own alert region, so neither a bare getByText nor getByRole
  // ("alert") is unique here.
  await expect(page.getByText("Enter a valid email address").first()).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveAttribute("aria-invalid", "true");
});

test("empty forms name the field to fix and take you to it", async ({ page }) => {
  for (const [url, label, message] of [
    ["/sign-in", "Email address", "Enter your email address."],
    ["/forgot-password", "Email address", "Enter your email address."],
    ["/reset-password?token=x", "New password", "Your password needs at least 10 characters."],
  ] as const) {
    await page.goto(url);
    const field = page.getByLabel(label, { exact: true });
    // Pressed until it takes: a press before hydration is lost.
    await expect(async () => {
      await page.locator("main form button[type=submit]").click({ timeout: 1_000 });
      await expect(field).toBeFocused({ timeout: 1_000 });
    }).toPass();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(message);
  }
});

test("no page scrolls sideways on a 320px screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const url of ["/en", "/si", "/ta", "/si/money", "/ta/guides", "/sign-in"]) {
    await page.goto(url);
    // Sections below the fold are skipped by layout until near; lay them out.
    await page.addStyleTag({ content: ".defer-layout,.defer-layout-short{content-visibility:visible!important}" });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: url }).toBe(320);
  }
});
