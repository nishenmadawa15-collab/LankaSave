import { expect, test } from "@playwright/test";

for (const locale of ["si", "ta"] as const) {
  test(`/${locale} renders and serves lang="${locale}"`, async ({ page }) => {
    await page.goto(`/${locale}`);
    // Served markup, not a client effect — crawlers and the font rules depend on it.
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

test("the language switcher keeps you on the same page", async ({ page }) => {
  await page.goto("/en/methodology");
  // The page carries three switchers (utility bar, mobile menu, footer); the
  // first is the visible desktop one.
  await page.getByRole("link", { name: "සිංහල" }).first().click();
  await expect(page).toHaveURL(/\/si\/methodology$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
});

test("a broken link under /si is explained in Sinhala", async ({ page }) => {
  const response = await page.goto("/si/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/[\u0D80-\u0DFF]/);
});
