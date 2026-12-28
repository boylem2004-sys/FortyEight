import type { Plan, Suggestion } from "@fortyeight/core";
import { describe, expect, it } from "vitest";
import { planFromRows, planItemToRow, planToRow, type PlanItemRow, type PlanRow } from "./plans";

const item: Suggestion = {
  id: "public_calendar:show-1",
  source: "public_calendar",
  sourceId: "show-1",
  title: "A show",
  category: "concert",
  startsAt: "2027-01-03T00:00:00.000Z",
  endsAt: null,
  allDay: false,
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
  fitScore: 88,
  fitReason: "Live music.",
  verified: true,
};
const second = { ...item, id: "public_calendar:show-2", sourceId: "show-2", title: "Another" };

const plan: Plan = {
  id: "00000000-0000-4000-8000-000000000001",
  status: "ready",
  createdAt: "2027-01-01T17:00:00.000Z",
  input: {
    preferences: {
      location: { label: "Philadelphia, PA", lat: 39.95, lng: -75.17 },
      radiusMiles: 25,
      interests: ["live_music"],
      interestsFreeform: "",
      eventTypes: ["concerts"],
      groupSize: 4,
      budget: { minCents: 0, maxCents: 5000 },
    },
    dateRange: { start: "2027-01-02", end: "2027-01-03" },
    timezone: "America/New_York",
  },
  location: { label: "Philadelphia, PA", lat: 39.95, lng: -75.17, approximate: false },
  items: [item, second],
  timeline: [
    { itemId: second.id, startsAt: "2027-01-03T00:00:00.000Z", endsAt: "2027-01-03T02:00:00.000Z" },
  ],
  meta: { candidateCount: 12, usedWebResearch: false, fixtureData: false },
};

const row = planToRow("11111111-1111-1111-1111-111111111111", plan) as PlanRow;
const items = plan.items.map(
  (suggestion, i) =>
    planItemToRow(
      plan.id,
      suggestion,
      i + 1,
      plan.timeline.find((e) => e.itemId === suggestion.id),
    ) as PlanItemRow,
);

describe("plan row mapping", () => {
  it("round-trips a plan, in rank order whatever order the rows come in", () => {
    expect(planFromRows(row, [...items].reverse())).toEqual(plan);
  });

  it("skips a pick that no longer fits, and keeps the rest", () => {
    const [first, last] = items as [PlanItemRow, PlanItemRow];
    const back = planFromRows(row, [{ ...first, category: "retired" }, last]);
    expect(back?.items).toEqual([second]);
  });

  it("drops a timeline entry along with a pick that no longer fits", () => {
    const [first, last] = items as [PlanItemRow, PlanItemRow];
    const back = planFromRows(row, [first, { ...last, category: "retired" }]);
    expect(back?.items).toEqual([item]);
    expect(back?.timeline).toEqual([]);
  });

  it("returns null when the plan itself no longer fits", () => {
    expect(planFromRows({ ...row, input: {} }, items)).toBeNull();
  });
});
