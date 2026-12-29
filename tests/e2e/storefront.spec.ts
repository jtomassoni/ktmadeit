import { expect, test } from "@playwright/test";

test("homepage shows the brand and shop links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Who made that/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "See the cookies" })).toBeVisible();
});

test("shop page lists products", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "Shop" })).toBeVisible();
});
