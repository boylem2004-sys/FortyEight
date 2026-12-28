import { expect, test, type Page } from "@playwright/test";

async function planWith(page: Page, ...types: string[]) {
  await page.goto("/onboarding/activities");
  for (const type of types) await page.getByText(type, { exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Plan my weekend" }).click();
  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);
}

const timeline = (page: Page) => page.getByRole("region", { name: "Your timeline" });
const cards = (page: Page, category: string) =>
  page.getByRole("article").filter({ has: page.getByText(category, { exact: true }) });
const time = (page: Page, label: string) => page.getByRole("slider", { name: label });

test("nothing is on the timeline until it is added and placed", async ({ page }) => {
  await planWith(page, "Restaurants");
  await expect(timeline(page).getByText("Nothing here yet.")).toBeVisible();

  const card = cards(page, "Restaurant").first();
  const title = await card.getByRole("heading").innerText();
  await card.getByRole("button", { name: "Add to weekend" }).click();
  const dialog = page.getByRole("dialog", { name: title });
  await expect(dialog.getByText("Estimated times.")).toBeVisible();

  // Closing without adding changes nothing.
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(timeline(page).getByText("Nothing here yet.")).toBeVisible();

  // The sliders stop at the hours it is open, and the keyboard works them.
  await card.getByRole("button", { name: "Add to weekend" }).click();
  await time(page, "Get there").press("Home");
  await expect(time(page, "Get there")).toHaveAttribute("aria-valuetext", "11:00 AM");
  await time(page, "Leave").press("End");
  await expect(time(page, "Leave")).toHaveAttribute("aria-valuetext", "10:00 PM");
  await time(page, "Leave").press("Home");
  await expect(time(page, "Leave")).toHaveAttribute("aria-valuetext", "11:30 AM");
  await time(page, "Leave").press("ArrowRight");
  await expect(time(page, "Leave")).toHaveAttribute("aria-valuetext", "11:45 AM");
  await dialog.getByRole("button", { name: "Add to my weekend" }).click();

  const block = timeline(page).getByRole("button", { name: /11:00 AM to 11:45 AM/ });
  await expect(block).toBeVisible();
  await expect(
    card.getByRole("button", { name: /^Change time:.*11:00 AM to 11:45 AM/ }),
  ).toBeVisible();

  // Still there after a reload, and it can come off again.
  await page.reload();
  await block.click();
  await expect(time(page, "Leave")).toHaveAttribute("aria-valuetext", "11:45 AM");
  await page.getByRole("button", { name: "Remove from my weekend" }).click();
  await expect(timeline(page).getByText("Nothing here yet.")).toBeVisible();
});

test("overlapping picks are allowed, and the shared part is orange", async ({ page }) => {
  await planWith(page, "Restaurants");
  const add = cards(page, "Restaurant").getByRole("button", { name: "Add to weekend" });
  // Both start out at 6:30 PM on the same day.
  await add.first().click();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  await expect(page.locator("[data-overlap]")).toHaveCount(0);
  await add.first().click();
  await expect(page.getByText(/^Overlaps with .+ You can still add it\.$/)).toBeVisible();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  await expect(page.locator("[data-overlap]")).toHaveCount(2);
  await expect(page.locator("[data-overlap]").first()).toHaveCSS(
    "background-color",
    "rgb(245, 154, 75)",
  );
  await expect(page.getByText("Orange means two picks overlap.")).toBeVisible();
});

test("the website link opens the site without adding the pick", async ({ page }) => {
  await planWith(page, "Restaurants");
  const link = page.getByRole("link", { name: /^Website for/ }).first();
  await expect(link).toHaveAttribute("target", "_blank");
  await link.evaluate((a: HTMLAnchorElement) =>
    a.addEventListener("click", (e) => e.preventDefault()),
  );
  await link.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("changing an answer keeps the timeline", async ({ page }) => {
  await planWith(page, "Restaurants");
  await page.getByRole("button", { name: "Add to weekend" }).first().click();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  const first = page.url();
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("button", { name: "One more person" }).click();
  await page.getByRole("button", { name: "Plan my weekend" }).click();
  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);
  expect(page.url()).not.toBe(first);
  await expect(timeline(page).getByRole("button", { name: /Change or remove/ })).toHaveCount(1);
});
