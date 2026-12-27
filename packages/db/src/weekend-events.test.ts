import type { Suggestion } from "@fortyeight/core";
import { describe, expect, it } from "vitest";
import { weekendEventFromRow, weekendEventToRow, type WeekendEventRow } from "./weekend-events";

const event: Suggestion = {
  id: "public_calendar:flyers-1",
  source: "public_calendar",
  sourceId: "flyers-1",
  title: "Flyers vs. Boston Bruins",
  category: "sports",
  startsAt: "2027-01-03T00:00:00.000Z",
  endsAt: null,
  allDay: false,
  venueName: "Xfinity Mobile Arena",
  lat: 39.9012,
  lng: -75.172,
  distanceMiles: null,
  priceMinCents: null,
  priceMaxCents: null,
  priceKnown: false,
  priceEstimated: false,
  url: "https://www.nhl.com/flyers/schedule",
  imageUrl: null,
  fitScore: null,
  fitReason: null,
  verified: true,
};
const now = "2026-12-29T17:00:00.000Z";
const toFullRow = (e: Suggestion) =>
  ({
    ...weekendEventToRow(e, "sports-flyers", now),
    hidden: false,
    created_at: now,
  }) as WeekendEventRow;

describe("weekend event row mapping", () => {
  it("round-trips an event through a row", () => {
    expect(weekendEventFromRow(toFullRow(event))).toEqual(event);
  });

  it("never writes `hidden`, so a pull can't bring back a hidden event", () => {
    expect(weekendEventToRow(event, "sports-flyers", now)).not.toHaveProperty("hidden");
  });

  it("refuses an event with no start, and skips rows that no longer fit", () => {
    expect(() => weekendEventToRow({ ...event, startsAt: null }, "f", now)).toThrow("no start");
    expect(weekendEventFromRow({ ...toFullRow(event), category: "retired" })).toBeNull();
  });
});
