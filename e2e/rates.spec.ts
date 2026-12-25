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
 * Seylan's 12-month FD is the top row under both tax states, which is why the
 * assertions anchor on it; the middle of the order is left alone, because with
 * tax off NSB and the Money Plus Fund land five cents apart and asserting that
 * sequence would be testing floating point rather than behaviour.
 */

const AMOUNT = "Amount you would deposit";
const TAX_TOGGLE = "After 10% withholding tax";

/** The money column of the best-paying row. */
const topRowReturn = "table tbody tr:first-child td:nth-child(3)";

test("ranks the table in rupees and states the best in words", async ({ page }) => {
  await page.goto("/en");

  // The tax deduction is on by default: showing a gross figure first is the
  // direction that flatters, so it is not the default.
  await expect(page.getByRole("button", { name: TAX_TOGGLE })).toHaveAttribute("aria-pressed", "true");

  // LKR 100,000 at Seylan's 10.00%, paid at maturity, with the 10% deducted each
  // time interest is credited. NOT 9,000: taking a tenth off the headline rate is
  // the shortcut the withholding-tax guide warns against, and this number is the
  // whole reason the figure is computed rather than multiplied.
  await expect(page.locator(topRowReturn)).toContainText("LKR 9,380.69");
  await expect(page.locator("table tbody tr:first-child")).toContainText("Seylan Bank");
  await expect(page.getByText("Best for your money")).toBeVisible();
});

test("the amount field re-prices the table and lands in the URL", async ({ page }) => {
  await page.goto("/en");

  const amount = page.getByLabel(AMOUNT);
  await amount.fill("");
  await amount.fill("1000000");

  // Grouped as it is typed, the way the calculators group their money fields.
  await expect(amount).toHaveValue("1,000,000");
  await expect(page.locator(topRowReturn)).toContainText("LKR 93,806.90");

  // Shareable over WhatsApp: no account, nothing stored, the state is the link.
  await expect(page).toHaveURL(/amount=1000000/);
});

test("the tax toggle changes a real number and is a real button", async ({ page }) => {
  await page.goto("/en");

  const toggle = page.getByRole("button", { name: TAX_TOGGLE });
  await toggle.click();

  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  // The same deposit, before tax.
  await expect(page.locator(topRowReturn)).toContainText("LKR 10,471.31");
  await expect(page).toHaveURL(/tax=0/);

  // Operable from the keyboard, not only the mouse.
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(topRowReturn)).toContainText("LKR 9,380.69");
});

test("a shared link opens the table someone else was looking at", async ({ page }) => {
  await page.goto("/en?amount=500000&tax=0&kind=fixed-deposit");

  await expect(page.getByLabel(AMOUNT)).toHaveValue("500,000");
  await expect(page.getByRole("button", { name: TAX_TOGGLE })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(topRowReturn)).toContainText("LKR 52,356.53");

  // Only the three verified fixed deposits survive that filter.
  await expect(page.locator("table tbody tr")).toHaveCount(3);
});

test("the AER toggle says what it does rather than silently doing nothing", async ({ page }) => {
  await page.goto("/en");

  const toggle = page.getByRole("button", { name: "Show AER, not the listed rate" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/basis=aer/);

  // Every product here is maturity-paid, so no number moves — and the UI says so.
  await expect(page.getByText(/this switch moves no number today/)).toBeVisible();
  // A fund publishes no AER, so its row states the absence instead of reusing its
  // listed return under another heading.
  await expect(page.getByText("No AER published").first()).toBeVisible();
});

test("every row's source affordance carries its freshness in its accessible name", async ({ page }) => {
  await page.goto("/en");

  // The accessible name is the summary's aria-label, so that is what is asserted:
  // a screen reader hears how old the figure is without opening anything.
  const summary = page.locator('summary[aria-label^="Source details for Seylan Bank"]');
  await expect(summary).toHaveAttribute(
    "aria-label",
    /^Source details for Seylan Bank, Fixed deposit · 12-month LKR\. Last checked \d+ \w+ \d{4}\.$/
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
