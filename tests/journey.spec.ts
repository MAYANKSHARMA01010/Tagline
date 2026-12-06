import { expect, test } from "@playwright/test";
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
  await expect(page.getByText("Ready now", { exact: true })).toHaveCount(0);
  await expect(
    page.getByText("Use the button to advance this demo."),
  ).toHaveCount(0);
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
  await page.getByLabel("Search meals", { exact: true }).fill("no-such-meal");
  await expect(page.getByText("No meals match just yet")).toBeVisible();
});

test("empty cart has no checkout bar and reset clears filters and stale pickup", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("Good food.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "View table", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Maple Hostel", exact: true }).click();
  await page.getByRole("button", { name: "Cedar Hostel", exact: true }).click();
  await page.getByRole("button", { name: "Your table", exact: true }).click();
  await page.getByRole("button", { name: "Library Gate · 7 min walk" }).click();
  await page.getByRole("button", { name: "Meals", exact: true }).click();
  await page.getByRole("button", { name: "Under ₹100", exact: true }).click();
  await page
    .getByRole("switch", { name: "Show vegetarian meals only" })
    .check();
  await page.getByLabel("Search meals", { exact: true }).fill("no-such-meal");
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await expect(page.getByText("Start fresh?", { exact: true })).toBeVisible();
  await page.getByTestId("confirm-demo-reset").click();
  await expect(page.getByLabel("Search meals", { exact: true })).toHaveValue(
    "",
  );
  await expect(
    page.getByRole("switch", { name: "Show vegetarian meals only" }),
  ).not.toBeChecked();
  await expect(
    page.getByText("Chicken biryani", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cedar Hostel", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("North Gate pickup", { exact: false }),
  ).toBeVisible();
});

test("table expiry survives refresh and blocks an already-open checkout", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.getByRole("button", { name: "View table", exact: true }).click();
  await page.getByRole("button", { name: "Review demo order" }).click();
  await page.clock.fastForward(19 * 60 * 1000);
  await expect(
    page.getByRole("button", { name: "Place demo order · ₹101" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "Your table (1)", exact: true })
    .click();
  await expect(page.getByText("Session ended", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Review demo order" }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Start a new table", exact: true })
    .click();
  await expect(page.getByText("Good food.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "View table", exact: true }),
  ).toHaveCount(0);
});
