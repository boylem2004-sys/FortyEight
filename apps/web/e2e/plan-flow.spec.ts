import { expect, test } from "@playwright/test";

test("plans a weekend end to end with sample data", async ({ page }) => {
  // Hand the page a share sheet, so sharing works the same on every browser.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: async () => {}, configurable: true });
  });
  await page.goto("/");

  await page.getByRole("link", { name: "Plan my weekend" }).click();

  // What sounds good
  await expect(page.getByRole("heading", { name: "What sounds good?" })).toBeVisible();
  for (const type of ["Concerts", "Bars and breweries", "Restaurants"]) {
    await page.getByText(type, { exact: true }).click();
  }

  // Group size (defaults to 4), budget, and dates (default to this weekend)
  await expect(page.getByRole("heading", { name: "Who, when, and how much?" })).toBeVisible();
  await expect(page.getByLabel("This weekend")).toBeChecked();
  await page.getByRole("button", { name: "One more person" }).click();
  await expect(page.getByLabel("People going, with you")).toHaveValue("5");
  const presets = page.getByRole("group", { name: /Budget per person/ });
  await presets.getByText("Under $100", { exact: true }).click();
  await expect(page.getByText("Up to $500 for your group of 5.")).toBeVisible();
  await presets.getByText("Under $50", { exact: true }).click();
  await expect(page.getByText("Up to $250 for your group of 5.")).toBeVisible();
  await page.getByRole("button", { name: "Show my options" }).click();

  // Results
  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /Your weekend near Philadelphia, PA/ }),
  ).toBeVisible();
  await expect(page.getByText("Sample data.")).toBeVisible();

  const cards = page.getByRole("article");
  const count = await cards.count();
  expect(count).toBeGreaterThanOrEqual(5);
  await expect(page.getByText(`${count} options, best first`)).toBeVisible();
  await expect(cards.first().getByText("Why this fits:")).toBeVisible();

  // Filters stay out of the way until asked for, then narrow the list
  await expect(page.getByLabel("Category")).toBeHidden();
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByLabel("Category").selectOption("restaurant");
  await expect(page.getByText(/^Showing \d+ of \d+ options$/)).toBeVisible();
  const restaurantCards = await cards.count();
  expect(restaurantCards).toBeLessThan(count);
  for (const card of await cards.all()) {
    await expect(card.getByText("Restaurant", { exact: true })).toBeVisible();
  }

  // The plan survives a reload on this device
  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: /Your weekend near Philadelphia, PA/ }),
  ).toBeVisible();
});

test("sharing a plan offers an account, once", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: async () => {}, configurable: true });
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Plan my weekend" }).click();
  await page.getByText("Concerts", { exact: true }).click();
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);

  // There is nothing to share until something is on the timeline.
  await expect(page.getByRole("button", { name: "Share plan" })).toBeHidden();
  await page.getByRole("button", { name: "Add to weekend" }).first().click();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  await page.getByRole("button", { name: "Share plan" }).click();
  const dialog = page.getByRole("dialog", { name: "Keep this plan" });
  await expect(dialog).toBeVisible();

  // Everything is checked before it is sent.
  await dialog.getByRole("button", { name: "Create account" }).click();
  await expect(dialog.getByText("Enter your name")).toBeVisible();
  await expect(dialog.getByText("Enter a valid email")).toBeVisible();
  await expect(dialog.getByText("Use at least 8 characters")).toBeVisible();
  await dialog.getByLabel("Name").fill("Sam");
  await dialog.getByLabel("Email").fill("sam@example.com");
  await dialog.getByLabel("Password").fill("a fine password");
  await dialog.getByRole("button", { name: "Create account" }).click();
  // The test server has no accounts set up, and says so instead of failing quietly.
  await expect(dialog.getByText(/Accounts aren't switched on yet/)).toBeVisible();

  // "Not now" is remembered, so the next share does not ask again.
  await dialog.getByRole("button", { name: "Not now" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Share plan" }).click();
  await expect(dialog).toBeHidden();
});

test("dates outside the allowed window are caught before planning", async ({ page }) => {
  await page.goto("/plan");
  await page.getByText("Concerts", { exact: true }).click();
  await page.getByText("Pick dates", { exact: true }).click();
  await page.getByLabel("From").fill("2020-01-03");
  await page.getByLabel("To", { exact: true }).fill("2020-01-05");
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(page.getByText("Pick a start date of today or later.")).toBeVisible();
  await expect(page).toHaveURL(/\/plan$/);
});

test("a city saved by an older version is replaced with Philadelphia", async ({ page }) => {
  await page.addInitScript(() => {
    const draft = {
      location: { label: "Pittsburgh, PA", lat: null, lng: null },
      radiusMiles: 5,
      interests: ["live_music"],
      interestsFreeform: "",
      eventTypes: ["concerts"],
      groupSize: 3,
      budget: { minCents: 0, maxCents: 10000 },
    };
    localStorage.setItem("fortyeight:onboarding", JSON.stringify({ state: { draft }, version: 1 }));
  });
  await page.goto("/");
  // Every answer is already there, so nothing needs filling in
  await page.getByRole("link", { name: "Plan my weekend" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.getByLabel("People going, with you")).toHaveValue("3");
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /near Philadelphia, PA/ }),
  ).toBeVisible();
});

test("the page will not continue until something is picked", async ({ page }) => {
  await page.goto("/plan");
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(page.getByText("Pick at least one")).toBeInViewport();
  await expect(page).toHaveURL(/\/plan$/);
});

test("old step links land on the planning page", async ({ page }) => {
  for (const path of ["", "/activities", "/budget", "/location"]) {
    await page.goto(`/onboarding${path}`);
    await expect(page).toHaveURL(/\/plan$/);
  }
});

test("changing a finished plan starts from its answers and dates", async ({ page }) => {
  await page.goto("/plan");
  await page.getByText("Restaurants", { exact: true }).click();
  await page.getByText("Pick dates", { exact: true }).click();
  const start = await page.getByLabel("From").getAttribute("min");
  await page.getByLabel("From").fill(start!);
  await page.getByLabel("To", { exact: true }).fill(start!);
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(page).toHaveURL(/\/results\/[0-9a-f-]{36}$/);
  await page.getByRole("link", { name: "Change answers" }).click();
  await expect(page.getByRole("checkbox", { name: "Restaurants" })).toBeChecked();
  await expect(page.getByLabel("From")).toHaveValue(start!);
  await expect(page.getByLabel("To", { exact: true })).toHaveValue(start!);
});

test("a tile on the home page starts the questions with it picked", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Comedy shows" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.getByRole("checkbox", { name: "Comedy shows" })).toBeChecked();
  await expect(page.getByText("1 picked, 4 going")).toBeVisible();
});
