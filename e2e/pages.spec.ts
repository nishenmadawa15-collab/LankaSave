import { expect, test } from "@playwright/test";

// The four trust pages a reader checks before believing the numbers, plus the
// three legal documents.
const PATHS = [
  "/en/about",
  "/en/methodology",
  "/en/editorial",
  "/en/contact",
  "/en/disclaimer",
  "/en/privacy",
  "/en/terms",
];

for (const path of PATHS) {
  test(`${path} loads with a heading and no console errors`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") problems.push(msg.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(problems).toEqual([]);
  });
}
