import { describe, expect, it } from "vitest";
import type { Plan } from "./schemas/plan";
import { planShareText } from "./share";
import { makePlanRequest, makeSuggestion } from "./test/factories";

const show = makeSuggestion({ sourceId: "show", title: "A Show" });
const brunch = makeSuggestion({
  sourceId: "brunch",
  title: "Brunch",
  category: "restaurant",
  startsAt: null,
  venueName: null,
});
const plan: Plan = {
  id: "3f1c2a52-5e0b-4f43-9a51-0c8b1c1f2d77",
  status: "ready",
  createdAt: "2026-11-11T12:00:00.000Z",
  input: makePlanRequest(),
  location: { label: "Blue Bell, PA", lat: 40.15, lng: -75.26, approximate: false },
  items: [show, brunch, makeSuggestion({ sourceId: "other", title: "Not Chosen" })],
  timeline: [
    { itemId: show.id, startsAt: "2026-11-14T00:30:00.000Z", endsAt: "2026-11-14T03:30:00.000Z" },
    { itemId: brunch.id, startsAt: "2026-11-14T16:00:00.000Z", endsAt: "2026-11-14T17:30:00.000Z" },
  ],
  meta: { candidateCount: 3, usedWebResearch: false, fixtureData: true },
};

describe("planShareText", () => {
  it("lists what is on the timeline, by day, and nothing else", () => {
    expect(planShareText(plan)).toBe(
      [
        "Weekend plan near Blue Bell, PA, Fri, Nov 13 to Sun, Nov 15:",
        "",
        "Fri, Nov 13",
        "7:30 PM to 10:30 PM: A Show (Union Hall)",
        "",
        "Sat, Nov 14",
        "11:00 AM to 12:30 PM: Brunch",
        "",
        "Which ones are you in for?",
      ].join("\n"),
    );
  });
});
