import { expect, test } from "@playwright/test";

/**
 * The rate table as an instrument: an amount that re-ranks it in rupees, a
 * withholding-tax toggle, and a link that carries both.
 *
 * The figures asserted below are computed from the published rates in
 * src/lib/products.ts, so this suite fails loudly when a rate is re-read and the
 * arithmetic changes with it. That is deliberate — a silent change to what the
 * table claims a deposit pays is exactly the kind of thing that should not pass.
 *
 * Deposits rank above funds whatever the amounts: one is a contracted rate, the
 * other a past return.
 */

const AMOUNT = "Amount you would deposit";
const TAX_TOGGLE = "After 10% withholding tax";

/** The money column of the best-paying row. */
const topRowReturn = "#products table tbody tr:first-child td:nth-child(3)";

test("ranks the table in rupees and states the best in words", async ({ page }) => {
  await page.goto("/en");

  // The tax deduction is on by default: showing a gross figure first is the
  // direction that flatters, so it is not the default.
  await expect(page.getByRole("button", { name: TAX_TOGGLE })).toHaveAttribute("aria-pressed", "true");

  // LKR 100,000 at Cargills Bank's 10.25% for a year is 10,250, less 10% tax.
  await expect(page.locator(topRowReturn)).toContainText("LKR 9,225.00");
  await expect(page.locator("#products table tbody tr:first-child")).toContainText("Cargills Bank");
  await expect(page.getByText("Best for your money")).toBeVisible();
});

test("the amount field re-prices the table and lands in the URL", async ({ page }) => {
  await page.goto("/en");

  const amount = page.getByLabel(AMOUNT);
  // Grouped as it is typed, the way the calculators group their money fields.
  // Typed until it takes: text entered before hydration never reaches React.
  await expect(async () => {
    await amount.fill("");
    await amount.fill("1000000");
    await expect(amount).toHaveValue("1,000,000", { timeout: 1_000 });
  }).toPass();
  await expect(page.locator(topRowReturn)).toContainText("LKR 92,250.00");

  // Shareable over WhatsApp: no account, nothing stored, the state is the link.
  await expect(page).toHaveURL(/amount=1000000/);
});

test("the tax toggle changes a real number and is a real button", async ({ page }) => {
  await page.goto("/en");

  const toggle = page.getByRole("button", { name: TAX_TOGGLE });
  await toggle.click();

  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  // The same deposit, before tax.
  await expect(page.locator(topRowReturn)).toContainText("LKR 10,250.00");
  await expect(page).toHaveURL(/tax=0/);

  // Operable from the keyboard, not only the mouse.
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(topRowReturn)).toContainText("LKR 9,225.00");
});

test("a shared link opens the table someone else was looking at", async ({ page }) => {
  await page.goto("/en?amount=500000&tax=0&kind=fixed-deposit");

  await expect(page.getByLabel(AMOUNT)).toHaveValue("500,000");
  await expect(page.getByRole("button", { name: TAX_TOGGLE })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(topRowReturn)).toContainText("LKR 51,250.00");

  // Only the twelve verified fixed deposits survive that filter.
  await expect(page.locator("#products table tbody tr")).toHaveCount(12);
});

test("the AER toggle changes the rate of a deposit that pays monthly", async ({ page }) => {
  await page.goto("/en");
  const monthly = page.locator("#products table tbody tr", { hasText: "9.50%" });
  await expect(monthly).toContainText("paid out monthly");

  const toggle = page.getByRole("button", { name: "Show AER, not the listed rate" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/basis=aer/);
  await expect(page.locator("#products table tbody tr", { hasText: "9.92%" })).toContainText("Seylan Bank");
  // A fund publishes no AER, so its row states the absence instead of reusing its
  // listed return under another heading.
  await expect(page.getByText("No AER published").first()).toBeVisible();
});

test("every row's source affordance carries its freshness in its accessible name", async ({ page }) => {
  await page.goto("/en");

  // The accessible name is the summary's aria-label, so that is what is asserted:
  // a screen reader hears how old the figure is without opening anything.
  const summary = page.locator('summary[aria-label^="Source details for Seylan Bank, Fixed deposit · 12-month LKR."]');
  await expect(summary).toHaveAttribute(
    "aria-label",
    /^Source details for Seylan Bank, Fixed deposit · 12-month LKR\. Last checked Dec 25, 2026\.$/
  );

  // A native disclosure: focusable and operable from the keyboard with no script.
  const source = page.locator("details", { has: summary });
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(source.getByRole("link", { name: /Rate source for Seylan Bank/ })).toBeVisible();

  // And closable the same way.
  await page.keyboard.press("Enter");
  await expect(source.getByRole("link", { name: /Rate source for Seylan Bank/ })).toBeHidden();
});

test("a fund's past return is never called the best for your money", async ({ page }) => {
  await page.goto("/en?kind=money-market-fund");
  await expect(page.locator("#products table tbody tr")).toHaveCount(2);
  await expect(page.getByText("Best for your money")).toHaveCount(0);

  // With everything shown, the twelve deposits come first.
  await page.goto("/en");
  for (let n = 1; n <= 12; n++) {
    await expect(page.locator(`#products table tbody tr:nth-child(${n})`)).toContainText("Fixed deposit");
  }
});

test("an amount under a bank's minimum is told so, not priced", async ({ page }) => {
  await page.goto("/en?amount=20000&kind=fixed-deposit");
  // Seylan's and NSB's monthly deposits start at 25,000.
  await expect(page.locator("#products").getByText("Below the minimum deposit")).toHaveCount(2);
});
