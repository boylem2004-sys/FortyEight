import { expect, test, type Page } from "@playwright/test";

async function planWith(page: Page, ...types: string[]) {
  await page.goto("/plan");
  for (const type of types) await page.getByText(type, { exact: true }).click();
  await page.getByRole("button", { name: "Show my options" }).click();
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

  // The popup for setting times has the same link.
  const href = await link.getAttribute("href");
  await page.getByRole("button", { name: "Add to weekend" }).first().click();
  const inPopup = page.getByRole("dialog").getByRole("link", { name: /More info/ });
  await expect(inPopup).toHaveAttribute("href", href!);
  await expect(inPopup).toHaveAttribute("target", "_blank");
});

test("changing an answer keeps the timeline", async ({ page }) => {
  await planWith(page, "Restaurants");
  await page.getByRole("button", { name: "Add to weekend" }).first().click();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  const first = page.url();
  await page.getByRole("link", { name: "Change answers" }).click();
  await page.getByRole("button", { name: "One more person" }).click();
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);
  expect(page.url()).not.toBe(first);
  await expect(timeline(page).getByRole("button", { name: /Change or remove/ })).toHaveCount(1);
});

test("each end of the time slider can be dragged", async ({ page }) => {
  await planWith(page, "Restaurants");
  await cards(page, "Restaurant").first().getByRole("button", { name: "Add to weekend" }).click();
  const start = time(page, "Get there");
  const end = time(page, "Leave");
  await start.press("Home");
  await end.press("End");
  // Let the sheet finish sliding in before measuring it.
  await page.waitForTimeout(700);
  const box = (await start.boundingBox())!;
  const y = box.y + box.height / 2;
  const drag = async (from: number, to: number) => {
    await page.mouse.move(from, y);
    await page.mouse.down();
    await page.mouse.move(to, y, { steps: 5 });
    await page.mouse.up();
  };
  // It is open 11 AM to 10 PM, so the middle is 4:30 PM.
  await drag(box.x + 14, box.x + box.width / 2);
  await expect(start).toHaveAttribute("aria-valuetext", "4:30 PM");
  await expect(end).toHaveAttribute("aria-valuetext", "10:00 PM");
  // Both at the far right: the start has to be the one on top, or it is stuck.
  await drag(box.x + box.width / 2, box.x + box.width - 14);
  await expect(start).toHaveAttribute("aria-valuetext", "9:30 PM");
  await drag(box.x + box.width - 14 - 16, box.x + box.width / 2);
  await expect(start).toHaveAttribute("aria-valuetext", /^4:(15|30|45) PM$|^5:/);
});

test("pointing at an option shows its hours on the timeline", async ({ page, isMobile }) => {
  test.skip(isMobile, "needs a mouse");
  await planWith(page, "Restaurants", "Concerts");
  const preview = timeline(page).locator("[data-preview]");
  await expect(preview).toHaveCount(0);
  const height = async () => (await timeline(page).boundingBox())?.height;
  const before = await height();

  // A place is open every day, so it shows on all three.
  await cards(page, "Restaurant").first().hover();
  await expect(preview).toHaveText(Array(3).fill("11 AM to 10 PM"));
  // An event shows once. Nothing moves, and nothing is added.
  await cards(page, "Concert").first().hover();
  await expect(preview).toHaveCount(1);
  expect(await height()).toBe(before);
  await page.getByRole("heading", { level: 1 }).hover();
  await expect(preview).toHaveCount(0);
  await expect(timeline(page).getByText("Nothing here yet.")).toBeVisible();

  // Tabbing to it works too.
  await page.getByLabel("Day", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(preview).not.toHaveCount(0);
});
