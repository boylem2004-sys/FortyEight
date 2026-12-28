import { describe, expect, it } from "vitest";
import { SAVED_PLAN_MAX_ITEMS, savePlanRequestSchema, type Plan } from "./plan";

const item: Plan["items"][number] = {
  id: "curated:a",
  source: "curated",
  sourceId: "a",
  title: "A park",
  category: "outdoors",
  startsAt: null,
  venueName: null,
  lat: null,
  lng: null,
  distanceMiles: null,
  priceMinCents: 0,
  priceMaxCents: 0,
  priceKnown: true,
  priceEstimated: false,
  url: "https://example.com",
  imageUrl: null,
  fitScore: null,
  fitReason: null,
  verified: true,
};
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
  items: [item],
  timeline: [],
  meta: { candidateCount: 1, usedWebResearch: false, fixtureData: false },
};
const ok = (p: unknown) => savePlanRequestSchema.safeParse(p).success;

describe("savePlanRequestSchema", () => {
  it("takes a finished plan, and only a finished one", () => {
    expect(ok(plan)).toBe(true);
    expect(ok({ ...plan, status: "pending" })).toBe(false);
  });

  it("refuses links that aren't web pages", () => {
    expect(ok({ ...plan, items: [{ ...item, url: "javascript:alert(1)" }] })).toBe(false);
    expect(ok({ ...plan, items: [{ ...item, imageUrl: "data:text/html,hi" }] })).toBe(false);
    expect(ok({ ...plan, items: [{ ...item, url: null }] })).toBe(true);
  });

  it("keeps the timeline to this plan's own picks, once each", () => {
    const stop = {
      itemId: item.id,
      startsAt: "2027-01-02T15:00:00.000Z",
      endsAt: "2027-01-02T17:00:00.000Z",
    };
    expect(ok({ ...plan, timeline: [stop] })).toBe(true);
    expect(ok({ ...plan, timeline: [stop, stop] })).toBe(false);
    expect(ok({ ...plan, timeline: [{ ...stop, itemId: "curated:other" }] })).toBe(false);
    expect(ok({ ...plan, timeline: [{ ...stop, endsAt: stop.startsAt }] })).toBe(false);
  });

  it("limits how many picks one plan can hold", () => {
    const many = (n: number) => ({ ...plan, items: Array.from({ length: n }, () => item) });
    expect(ok(many(SAVED_PLAN_MAX_ITEMS))).toBe(true);
    expect(ok(many(SAVED_PLAN_MAX_ITEMS + 1))).toBe(false);
  });
});
