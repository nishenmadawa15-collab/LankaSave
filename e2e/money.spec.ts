import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

// Noon in Colombo, so that no test sits on a midnight.
const NOW = new Date("2026-12-25T06:30:00Z");
const perDay = (page: Page) => page.getByTestId("per-day");
const stored = (page: Page) => page.evaluate(() => localStorage.getItem("lankasave.money.v1"));

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOW);
});

async function begin(page: Page, { keep }: { keep: boolean }) {
  await page.goto("/en/money");
  await page.getByLabel("Money you have in hand now").fill("30000");
  await page.getByLabel("Your next income").fill("100000");
  await page.getByLabel("When do you expect it?").fill("2027-01-04");
  await page.getByLabel("Rent", { exact: true }).fill("10000");
  await page.getByLabel("Day of the month").first().fill("1");
  if (keep) await page.getByLabel("Keep this on this device").check();
  await page.getByRole("button", { name: "Show my daily amount" }).click();
  // (30,000 - 10,000) over 10 days.
  await expect(perDay(page)).toHaveText(/LKR\s2,000/);
}

test("three questions give a daily amount, and nothing is stored without asking", async ({ page }) => {
  await page.goto("/en/money");
  await page.getByRole("button", { name: "Show my daily amount" }).click();
  await expect(page.getByText("Enter an amount, or 0 if you have none.")).toHaveCount(2);
  await expect(page.getByLabel("Money you have in hand now")).toBeFocused();

  await begin(page, { keep: false });
  expect(await stored(page)).toBeNull();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Start with three questions" })).toBeVisible();
});

test("spending, a bill and undo all move the daily amount, and it survives a reload", async ({ page }) => {
  await begin(page, { keep: true });

  await page.getByLabel("Amount", { exact: true }).fill("5000");
  await page.getByText("Travel", { exact: true }).click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(perDay(page)).toHaveText(/1,500/);
  await expect(page.getByRole("status").filter({ hasText: "5,000 added" })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(perDay(page)).toHaveText(/2,000/);

  // Paying a bill that was already set aside changes nothing about the day.
  await page.getByRole("button", { name: "Rent: Paid" }).click();
  await expect(perDay(page)).toHaveText(/2,000/);
  await expect(page.getByText("Feb 1", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Add a bill" }).click();
  await page.getByRole("dialog").getByLabel("What is it for?").fill("Insurance");
  await page.getByRole("dialog").getByLabel("Amount").fill("4000");
  await page.getByRole("dialog").getByLabel("Day of the month").fill("30");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(perDay(page)).toHaveText(/1,600/);

  await page.reload();
  await expect(perDay(page)).toHaveText(/1,600/);
});

test("a till fills, gives money back, and can be broken open", async ({ page }) => {
  await begin(page, { keep: false });
  await page.getByRole("button", { name: "Make a new till" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "A trip" }).click();
  await dialog.getByLabel("How much do you need?").fill("12000");
  await expect(dialog.getByText("That is LKR 1,000 a month")).toBeVisible();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(perDay(page)).toHaveText(/2,000/);

  await page.getByRole("button", { name: "A trip: Put in LKR 1,000" }).click();
  await expect(perDay(page)).toHaveText(/1,900/);
  await expect(page.getByText("8%", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "A trip: Another amount" }).click();
  await dialog.getByLabel("Amount").fill("5000");
  await dialog.getByRole("button", { name: "Take out" }).click();
  await expect(dialog.getByText("There is only LKR 1,000 in the till.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "A trip: Change" }).click();
  await dialog.getByRole("button", { name: "Break open this till" }).click();
  await expect(perDay(page)).toHaveText(/2,000/);
});

test("asks about the income when its day comes", async ({ page }) => {
  await begin(page, { keep: true });
  await page.clock.setFixedTime(new Date("2027-01-04T06:30:00Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Has your income arrived?" })).toBeVisible();
  await expect(perDay(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Yes, it arrived" }).click();
  // 130,000 less the overdue rent and February's, over 31 days.
  await expect(perDay(page)).toHaveText(/3,548/);
});

test("the example is never saved, and what is saved can be backed up, restored and erased", async ({ page }) => {
  await page.goto("/en/money");
  await page.getByRole("button", { name: "Look at an example first" }).click();
  await expect(perDay(page)).toHaveText(/2,387/);
  expect(await stored(page)).toBeNull();
  await page.getByRole("button", { name: "Use my own figures" }).click();

  await begin(page, { keep: true });
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download a backup" }).click();
  const file = await (await downloading).path();
  await page.getByRole("button", { name: "Erase from this device" }).click();
  await page.getByRole("button", { name: "Yes, erase everything" }).click();
  await expect(page.getByRole("heading", { name: "Start with three questions" })).toBeVisible();
  expect(await stored(page)).toBeNull();

  await page.getByLabel("Restore a backup").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"format":"lankasave-money","state":{}}') });
  await expect(page.getByText("That file is not a LankaSave backup")).toBeVisible();
  await page.getByLabel("Restore a backup").setInputFiles({ name: "b.json", mimeType: "application/json", buffer: await readFile(file) });
  await expect(perDay(page)).toHaveText(/2,000/);
});

test("damaged figures are reported and left alone", async ({ page }) => {
  await page.goto("/en/money");
  await page.evaluate(() => localStorage.setItem("lankasave.money.v1", '{"v":1,"opening":{}}'));
  await page.reload();
  await expect(page.getByText("could not be read")).toBeVisible();
  expect(await stored(page)).toBe('{"v":1,"opening":{}}');
});

for (const [locale, heading] of [["si", "දිනකට වියදම් කළ හැක්කේ"], ["ta", "ஒரு நாளைக்குச் செலவிடக்கூடியது"]] as const) {
  test(`works in ${locale} on a narrow phone without scrolling sideways`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`/${locale}/money`);
    await page.getByRole("button", { name: locale === "si" ? "මුලින් උදාහරණයක් බලන්න" : "முதலில் ஓர் எடுத்துக்காட்டைப் பார்க்கவும்" }).click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
