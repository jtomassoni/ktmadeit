import { expect, test } from "@playwright/test";

test("homepage shows the brand and shop links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Who made that/i })).toBeVisible();
  await expect(page.getByText(/still under construction/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "See the cookies" })).toBeVisible();
});

test("shop page lists products", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "Shop" })).toBeVisible();
});

test("missing pages show a clean 404 with home and search", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to the homepage" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search the shop" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search the shop" }).fill("snickerdoodle");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/shop\?q=snickerdoodle/);
  await expect(page.getByRole("heading", { name: /Snickerdoodle/i }).first()).toBeVisible();

  await page.goto("/products/does-not-exist");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Back to the homepage" }).click();
  await expect(page.getByRole("heading", { name: /Who made that/i })).toBeVisible();
});
