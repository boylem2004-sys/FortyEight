import { createApiClient } from "@fortyeight/api-client";
import type { Plan, Preferences } from "@fortyeight/core";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

/**
 * Real accounts against a local Supabase (`pnpm db:start`). Skipped without one.
 * Never point this at the live project: it creates and deletes accounts.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost):/.test(url);
test.skip(!isLocal, "needs a local Supabase");

const PASSWORD = "a fine password";
const newEmail = (name: string) => `${name}-${randomUUID()}@example.com`;

const prefs: Preferences = {
  location: { label: "Philadelphia, PA", lat: 39.9526, lng: -75.1652 },
  radiusMiles: 25,
  interests: ["live_music"],
  interestsFreeform: "",
  eventTypes: ["concerts"],
  groupSize: 3,
  budget: { minCents: 0, maxCents: 5000 },
};

function makePlan(title = "A show"): Plan {
  return {
    id: randomUUID(),
    status: "ready",
    createdAt: "2027-01-01T17:00:00.000Z",
    input: {
      preferences: prefs,
      dateRange: { start: "2027-01-02", end: "2027-01-03" },
      timezone: "America/New_York",
    },
    location: { label: "Philadelphia, PA", lat: 39.9526, lng: -75.1652, approximate: false },
    timeline: [
      {
        itemId: "public_calendar:show-1",
        startsAt: "2027-01-03T00:00:00.000Z",
        endsAt: "2027-01-03T03:00:00.000Z",
      },
    ],
    items: [
      {
        id: "public_calendar:show-1",
        source: "public_calendar",
        sourceId: "show-1",
        title,
        category: "concert",
        startsAt: "2027-01-03T00:00:00.000Z",
        endsAt: "2027-01-04T03:00:00.000Z",
        allDay: true,
        venueName: "Union Transfer",
        lat: 39.9614,
        lng: -75.1553,
        distanceMiles: 0.8,
        priceMinCents: 2500,
        priceMaxCents: null,
        priceKnown: true,
        priceEstimated: false,
        url: "https://example.com/show",
        imageUrl: null,
        fitScore: 88.5,
        fitReason: "Live music.",
        verified: true,
      },
    ],
    meta: { candidateCount: 12, usedWebResearch: false, fixtureData: false },
  };
}

/** A new person: our API, plus Supabase directly, the way an attacker would use it. */
async function newPerson(name: string, baseURL: string) {
  const supabase = createClient(url, anonKey, { auth: { persistSession: false } });
  const { data, error } = await supabase.auth.signUp({ email: newEmail(name), password: PASSWORD });
  if (error || !data.session) throw error ?? new Error("Sign up gave no session");
  const token = data.session.access_token;
  return {
    id: data.session.user.id,
    supabase,
    api: createApiClient({ baseUrl: baseURL, getToken: () => token }),
  };
}

test.describe("one account can't reach another's", () => {
  test("plans round-trip for their owner and are invisible to anyone else", async ({ baseURL }) => {
    const ann = await newPerson("ann", baseURL!);
    const bob = await newPerson("bob", baseURL!);
    const plan = makePlan();

    await ann.api.plans.save(plan);
    await ann.api.plans.save(plan); // saving twice is fine
    const { plan: back } = await ann.api.plans.get(plan.id);
    expect(Date.parse(back.items[0]!.endsAt!)).toBe(Date.parse(plan.items[0]!.endsAt!));
    expect({
      ...back,
      createdAt: plan.createdAt,
      items: [
        { ...back.items[0], startsAt: plan.items[0]!.startsAt, endsAt: plan.items[0]!.endsAt },
      ],
    }).toEqual(plan);
    expect((await ann.api.plans.list()).plans).toMatchObject([
      { id: plan.id, picks: ["A show"], dateRange: plan.input.dateRange },
    ]);

    expect((await bob.api.plans.list()).plans).toEqual([]);
    await expect(bob.api.plans.get(plan.id)).rejects.toMatchObject({ status: 404 });
    await expect(bob.api.plans.remove(plan.id)).rejects.toMatchObject({ status: 404 });
    await expect(
      bob.api.plans.save({ ...makePlan("Taken over"), id: plan.id }),
    ).rejects.toMatchObject({ status: 404 });
    expect((await ann.api.plans.get(plan.id)).plan.items[0]!.title).toBe("A show");

    await ann.api.plans.remove(plan.id);
    await expect(ann.api.plans.get(plan.id)).rejects.toMatchObject({ status: 404 });
  });

  test("saving again replaces the options and answers", async ({ baseURL }) => {
    const ann = await newPerson("ann", baseURL!);
    const plan = makePlan();
    const second = { ...plan.items[0]!, id: "public_calendar:show-2", sourceId: "show-2" };
    await ann.api.plans.save({ ...plan, items: [plan.items[0]!, second] });

    const changed = makePlan("Another show");
    changed.id = plan.id;
    changed.input = { ...changed.input, preferences: { ...prefs, groupSize: 8 } };
    await ann.api.plans.save(changed);
    const { plan: back } = await ann.api.plans.get(plan.id);
    expect(back.items.map((i) => i.title)).toEqual(["Another show"]);
    expect(back.input.preferences.groupSize).toBe(8);
    expect((await ann.api.plans.list()).plans).toHaveLength(1);

    await ann.api.plans.save({ ...changed, items: [], timeline: [] });
    expect((await ann.api.plans.get(plan.id)).plan.items).toEqual([]);
  });

  test("answers stay with their owner", async ({ baseURL }) => {
    const ann = await newPerson("ann", baseURL!);
    const bob = await newPerson("bob", baseURL!);
    await ann.api.preferences.put(prefs);
    expect((await bob.api.preferences.get()).preferences).toBeNull();
    await bob.api.preferences.put({ ...prefs, groupSize: 9 });
    expect((await ann.api.preferences.get()).preferences?.groupSize).toBe(3);
  });

  test("going around our API to the database doesn't help", async ({ baseURL }) => {
    const ann = await newPerson("ann", baseURL!);
    const bob = await newPerson("bob", baseURL!);
    const plan = makePlan();
    await ann.api.plans.save(plan);
    await ann.api.preferences.put(prefs);

    for (const table of ["plans", "plan_items", "preferences"]) {
      const { data, error } = await bob.supabase.from(table).select("*");
      expect(error, table).toBeNull();
      expect(data, table).toEqual([]);
    }
    await bob.supabase.from("plans").delete().eq("id", plan.id);
    await bob.supabase.from("preferences").update({ group_size: 9 }).eq("user_id", ann.id);
    const writes = [
      bob.supabase.from("preferences").insert({ user_id: ann.id }),
      bob.supabase.from("plan_items").update({ title: "Hacked" }).eq("plan_id", plan.id),
      bob.supabase.from("entitlements").update({ tier: "pro" }).eq("user_id", bob.id),
      bob.supabase.from("weekend_events").select("*"),
    ];
    for (const { error } of await Promise.all(writes)) expect(error).not.toBeNull();

    expect((await ann.api.plans.get(plan.id)).plan.items[0]!.title).toBe("A show");
    expect((await ann.api.preferences.get()).preferences?.groupSize).toBe(3);
  });

  test("a saved plan can't carry a script link", async ({ baseURL }) => {
    const ann = await newPerson("ann", baseURL!);
    const plan = makePlan();
    const res = await fetch(`${baseURL}/api/v1/plans/${plan.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${(await ann.supabase.auth.getSession()).data.session!.access_token}`,
      },
      body: JSON.stringify({ ...plan, items: [{ ...plan.items[0], url: "javascript:alert(1)" }] }),
    });
    expect(res.status).toBe(400);
  });
});

async function answerAndPlan(page: Page, people: number) {
  await page.goto("/?planner=1");
  await page.getByText("Restaurants", { exact: true }).click();
  await page.getByLabel("People going, with you").fill(String(people));
  await page.getByRole("button", { name: "Show my options" }).click();
  await expect(page.getByRole("button", { name: "Change answers" })).toBeVisible();
}

const saveButton = (page: Page) => page.getByRole("button", { name: "Save plan to my account" });

async function savePlan(page: Page) {
  await page.goto("/?planner=1");
  await saveButton(page).click();
  await expect(page.getByText("Saved to your account")).toBeVisible();
}

async function signUp(page: Page, name: string, email: string) {
  await page.goto("/account");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `Hi, ${name}` })).toBeVisible();
}

async function signIn(page: Page, email: string) {
  await page.goto("/account");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Hi, / })).toBeVisible();
}

async function signOut(page: Page) {
  await page.goto("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
}

test("two people sharing a browser never get each other's data", async ({ page }) => {
  const ann = newEmail("ann");
  const bob = newEmail("bob");

  // Ann plans signed out, then signs up. The answers move in, and the plan once it is saved.
  await answerAndPlan(page, 7);
  await signUp(page, "Ann", ann);
  await expect(page.getByText("7 people")).toBeVisible();
  await expect(page.getByText("No plans yet.")).toBeVisible();
  await savePlan(page);
  await page.goto("/account");
  const link = page.locator('a[href^="/?plan="]');
  await expect(link).toHaveCount(1);
  const annsPlan = (await link.getAttribute("href"))!;

  // Signing out clears the browser.
  await signOut(page);
  await page.goto("/?planner=1");
  await expect(page.getByRole("button", { name: "Show my options" })).toBeVisible();
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
  await page.goto(annsPlan);
  await expect(page.getByRole("heading", { name: "Plan not found" })).toBeVisible();

  // Bob starts empty, and can't open Ann's plan even with the link.
  await signUp(page, "Bob", bob);
  await expect(page.getByText("No plans yet.")).toBeVisible();
  await expect(page.getByText("You haven't answered the questions yet.")).toBeVisible();
  await page.goto(annsPlan);
  await expect(page.getByRole("heading", { name: "Plan not found" })).toBeVisible();
  await answerAndPlan(page, 2);
  await page.goto("/account");
  await expect(page.getByText("2 people")).toBeVisible();
  await signOut(page);

  // Ann's are just as they were.
  await signIn(page, ann);
  await expect(page.getByText("7 people")).toBeVisible();
  await page.goto(annsPlan);
  await expect(page.getByRole("heading", { level: 1, name: /Your weekend near/ })).toBeVisible();
});

test("plans and answers follow you to another device", async ({ page, browser }) => {
  const email = newEmail("cat");
  await signUp(page, "Cat", email);
  await answerAndPlan(page, 5);
  await page.getByRole("button", { name: "Add to weekend" }).first().click();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  await savePlan(page);

  const other = await browser.newContext();
  const phone = await other.newPage();
  await signIn(phone, email);
  await expect(phone.getByText("5 people")).toBeVisible();
  // The latest plan opens on its own.
  await phone.goto("/?planner=1");
  await expect(phone.getByRole("button", { name: /Change or remove/ })).toHaveCount(1);

  // Taking the pick off there, and saving, takes it off here too.
  await phone.getByRole("button", { name: /Change or remove/ }).click();
  await phone.getByRole("button", { name: "Remove from my weekend" }).click();
  await savePlan(phone);
  await page.reload();
  await expect(page.getByText("Nothing here yet.")).toBeVisible();

  // An answer changed there is here after a reload.
  await phone.getByRole("button", { name: "Change answers" }).click();
  await expect(phone.getByLabel("People going, with you")).toHaveValue("5");
  await phone.getByLabel("People going, with you").fill("6");
  await phone.getByRole("button", { name: "Save changes" }).click();
  await phone.waitForResponse(
    (r) => r.request().method() === "PUT" && r.url().endsWith("/preferences"),
  );
  await other.close();
  await page.goto("/account");
  await expect(page.getByText("6 people")).toBeVisible();
});

test("a wrong password and a taken email are explained", async ({ page }) => {
  const email = newEmail("dee");
  await signUp(page, "Dee", email);
  await signOut(page);

  await page.goto("/account");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("That email and password don't match. Try again.")).toBeVisible();

  await page.getByRole("button", { name: "Create an account" }).click();
  await page.getByLabel("Name").fill("Dee");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("That email already has an account.")).toBeVisible();
});

test("deleting a plan, then the account", async ({ page }) => {
  const email = newEmail("eve");
  await answerAndPlan(page, 4);
  await signUp(page, "Eve", email);
  await savePlan(page);
  await page.goto("/account");
  await page.getByRole("button", { name: /^Delete the plan for/ }).click();
  await expect(page.getByText("No plans yet.")).toBeVisible();

  await page.getByRole("button", { name: "Delete account" }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Plan My Weekend", exact: true }).click();
  await expect(page.getByRole("button", { name: "Show my options" })).toBeVisible();

  await page.goto("/account");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("That email and password don't match. Try again.")).toBeVisible();
});

test("a plan is only saved when asked, and changes update it", async ({ page }) => {
  const saves: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "PUT" && r.url().includes("/plans/")) saves.push(r.url());
  });
  await signUp(page, "Fay", newEmail("fay"));
  await answerAndPlan(page, 4);
  const change = async () => {
    await page.getByRole("button", { name: "Change answers" }).click();
    await page.getByRole("button", { name: "One more person" }).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(saveButton(page)).toBeVisible();
  };
  await change();
  await change();
  // Long enough for a save on its own to have happened.
  await page.waitForTimeout(1500);
  expect(saves).toEqual([]);
  await page.goto("/account");
  await expect(page.getByText("No plans yet.")).toBeVisible();

  // Saved, changed, and saved again is still one plan.
  await savePlan(page);
  await change();
  await savePlan(page);
  await page.goto("/account");
  await expect(page.locator('a[href^="/?plan="]')).toHaveCount(1);
  await page.locator('a[href^="/?plan="]').click();
  await expect(page.getByText("7 people")).toBeVisible();
  await expect(page.getByText("Saved to your account")).toBeVisible();

  // New dates make another plan. The saved one stays, and nothing is saved yet.
  await page.getByRole("button", { name: "Change answers" }).click();
  await page.getByText("Pick dates", { exact: true }).click();
  const today = (await page.getByLabel("From").getAttribute("min"))!;
  await page.getByLabel("From").fill(today);
  await page.getByLabel("To", { exact: true }).fill(today);
  await page.getByRole("button", { name: "Save changes" }).click();
  await savePlan(page);
  await page.goto("/account");
  await expect(page.locator('a[href^="/?plan="]')).toHaveCount(2);
});

test("saving while signed out makes the account, then saves the plan", async ({ page }) => {
  await answerAndPlan(page, 4);
  await page.getByRole("button", { name: "Add to weekend" }).first().click();
  await page.getByRole("button", { name: "Add to my weekend" }).click();
  await saveButton(page).click();
  const dialog = page.getByRole("dialog", { name: "Keep this plan" });
  await dialog.getByLabel("Name").fill("Gil");
  await dialog.getByLabel("Email").fill(newEmail("gil"));
  await dialog.getByLabel("Password").fill(PASSWORD);
  await dialog.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Plan saved" })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText("Saved to your account")).toBeVisible();
  await page.goto("/account");
  await expect(page.locator('a[href^="/?plan="]')).toHaveCount(1);
});
