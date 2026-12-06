import { test, expect } from "@playwright/test";
test("student finds a backup, joins a table, confirms and collects a simulated order", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByText("Good food.")).toBeVisible();
  await page.screenshot({ path: "artifacts/meals-mobile.png" });
  await page.getByRole("button", { name: "Under ₹100", exact: true }).click();
  await expect(page.getByText("Rajma rice bowl", { exact: true })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.getByRole("button", { name: "View table", exact: true }).click();
  await expect(page.getByText("₹101", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Join the demo group instead" })
    .click();
  await page.getByRole("textbox", { name: "Table code" }).fill("wrong");
  await page
    .getByRole("button", { name: "Join demo table", exact: true })
    .click();
  await expect(
    page.getByText("That code does not match. Try MAPLE24."),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "Table code" }).fill("MAPLE24");
  await page
    .getByRole("button", { name: "Join demo table", exact: true })
    .click();
  await page.getByRole("button", { name: "Library Gate · 7 min walk" }).click();
  await page.getByRole("button", { name: "Review demo order" }).click();
  await page.getByRole("button", { name: "Place demo order · ₹101" }).click();
  await expect(page.getByText("Your table is confirmed")).toBeVisible();
  await page
    .getByRole("button", { name: "Simulate kitchen preparation" })
    .click();
  await page.getByRole("button", { name: "Simulate ready for pickup" }).click();
  await expect(page.getByText("4826", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Confirm demo collection" }).click();
  await expect(page.getByText("Collected. Enjoy your meal!")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Pickup", exact: true }).click();
  await expect(page.getByText("Collected. Enjoy your meal!")).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({
    path: "artifacts/pickup-mobile.png",
    fullPage: true,
  });
});
test("desktop discovery and search empty state", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.getByText("Good food.")).toBeVisible();
  await page.screenshot({
    path: "artifacts/meals-desktop.png",
    fullPage: true,
  });
  await page
    .getByLabel("Search meals", { exact: true })
    .fill("no-such-meal");
  await expect(page.getByText("No meals match just yet")).toBeVisible();
});
