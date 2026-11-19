import { expect, test } from "@playwright/test";

const TITLE = "Saving LKR 1 million from a salary";

test("the guides index links through to a guide article", async ({ page }) => {
  await page.goto("/en/guides");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("link", { name: TITLE }).click();
  await expect(page).toHaveURL(/\/en\/guides\/saving-1-million-from-a-salary$/);
  await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
});
