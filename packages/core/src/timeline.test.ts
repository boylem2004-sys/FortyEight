import { describe, expect, it } from "vitest";
import { CATEGORIES } from "./schemas/enums";
import type { Plan, TimelineEntry } from "./schemas/plan";
import type { Suggestion } from "./schemas/suggestion";
import { makePlanRequest, makeSuggestion } from "./test/factories";
import {
  carryPlan,
  defaultPlacement,
  describeWhen,
  entryFromPlacement,
  farApart,
  formatStop,
  movePlacement,
  placementFromEntry,
  previewOnTimeline,
  putOnTimeline,
  takeOffTimeline,
  timelineDays,
  timeWindows,
  visibleHours,
  windowFor,
  windowMinutes,
} from "./timeline";

const TZ = "America/New_York";
const RANGE = { start: "2026-11-13", end: "2026-11-15" };
const windows = (item: Suggestion) => timeWindows(item, RANGE, TZ);

// Friday 7:30 PM to 9:30 PM.
const show = makeSuggestion({ sourceId: "show", endsAt: "2026-11-14T02:30:00.000Z" });
const noEnd = makeSuggestion({ sourceId: "no-end" });
const bar = makeSuggestion({ sourceId: "bar", category: "bar", startsAt: null });

describe("timeWindows", () => {
  it("uses an event's real start and end", () => {
    expect(windows(show)).toEqual([
      {
        date: "2026-11-13",
        startsAt: "2026-11-14T00:30:00.000Z",
        endsAt: "2026-11-14T02:30:00.000Z",
        estimated: false,
      },
    ]);
  });

  it("assumes 3 hours for a concert with no end, and says so", () => {
    expect(windows(noEnd)).toMatchObject([{ endsAt: "2026-11-14T03:30:00.000Z", estimated: true }]);
  });

  it("assumes usual hours when only the day is known", () => {
    const item = makeSuggestion({ startsAt: "2026-11-14T05:00:00.000Z", allDay: true });
    const [only, ...rest] = windows(item);
    expect(rest).toEqual([]);
    expect(formatStop(only!, only!.date, TZ)).toBe("Sat, Nov 14, 7:00 PM to 11:00 PM");
    expect(only!.estimated).toBe(true);
  });

  it("gives a place one window a day, and a bar's runs past midnight", () => {
    const open = windows(bar);
    expect(open.map((w) => w.date)).toEqual(["2026-11-13", "2026-11-14", "2026-11-15"]);
    expect(formatStop(open[0]!, open[0]!.date, TZ)).toBe("Fri, Nov 13, 4:00 PM to 2:00 AM");
  });

  it("gives a festival a window for each of its days inside the plan", () => {
    const festival = makeSuggestion({
      category: "festival",
      startsAt: "2026-11-14T05:00:00.000Z",
      endsAt: "2026-11-18T04:59:00.000Z",
      allDay: true,
    });
    expect(windows(festival).map((w) => w.date)).toEqual(["2026-11-14", "2026-11-15"]);
  });
});

describe("describeWhen", () => {
  const when = (item: Suggestion) => describeWhen(item, RANGE, TZ);

  it("gives real times as they are, and marks a guessed end", () => {
    expect(when(show)).toEqual({ days: "Fri, Nov 13", hours: "7:30 PM to 9:30 PM" });
    expect(when(noEnd)).toEqual({ days: "Fri, Nov 13", hours: "7:30 PM to about 10:30 PM" });
  });

  it("gives places and events with no time their usual hours, marked as a guess", () => {
    expect(when(bar)).toEqual({
      days: "Fri, Nov 13 to Sun, Nov 15",
      hours: "About 4:00 PM to 2:00 AM. Check hours.",
    });
    const noTime = makeSuggestion({ startsAt: "2026-11-14T05:00:00.000Z", allDay: true });
    expect(when(noTime)).toEqual({
      days: "Sat, Nov 14",
      hours: "About 7:00 PM to 11:00 PM. Check hours.",
    });
  });
});

describe("previewOnTimeline", () => {
  it("covers the whole event, or every day's hours for a place", () => {
    expect(previewOnTimeline(show, RANGE, TZ)).toEqual([
      { date: "2026-11-13", start: 19.5 * 60, end: 21.5 * 60 },
    ]);
    expect(previewOnTimeline(bar, RANGE, TZ)).toEqual(
      ["2026-11-13", "2026-11-14", "2026-11-15"].map((date) => ({
        date,
        start: 16 * 60,
        end: 26 * 60,
      })),
    );
  });
});

describe("placing a block", () => {
  it("starts inside the window for every kind of thing", () => {
    for (const category of CATEGORIES) {
      for (const startsAt of [null, "2026-11-14T00:30:00.000Z"]) {
        const item = makeSuggestion({ category, startsAt });
        for (const window of windows(item)) {
          const { start, end } = defaultPlacement(item, window, TZ);
          expect(start, category).toBeGreaterThanOrEqual(0);
          expect(end, category).toBeLessThanOrEqual(windowMinutes(window));
          expect(end - start, category).toBeGreaterThanOrEqual(30);
        }
      }
    }
  });

  it("fills a whole show, but only a normal visit to a place", () => {
    expect(defaultPlacement(show, windows(show)[0]!, TZ)).toEqual({ start: 0, end: 120 });
    // Open at 4 PM, so 8 PM is 240 minutes in.
    expect(defaultPlacement(bar, windows(bar)[0]!, TZ)).toEqual({ start: 240, end: 360 });
  });

  it("never leaves the window, and keeps at least half an hour", () => {
    const at = { start: 30, end: 90 };
    expect(movePlacement(at, "start", -50, 120)).toEqual({ start: 0, end: 90 });
    expect(movePlacement(at, "end", 500, 120)).toEqual({ start: 30, end: 120 });
    expect(movePlacement(at, "start", 75, 120)).toEqual({ start: 75, end: 105 });
    expect(movePlacement(at, "start", 120, 120)).toEqual({ start: 90, end: 120 });
    expect(movePlacement(at, "end", 45, 120)).toEqual({ start: 15, end: 45 });
    expect(movePlacement(at, "end", 0, 120)).toEqual({ start: 0, end: 30 });
    expect(movePlacement({ start: 0, end: 20 }, "start", 10, 20)).toEqual({ start: 0, end: 20 });
  });

  it("turns into an entry and back", () => {
    const window = windows(bar)[1]!;
    const entry = entryFromPlacement(bar.id, window, { start: 240, end: 375 });
    expect(formatStop(entry, window.date, TZ)).toBe("Sat, Nov 14, 8:00 PM to 10:15 PM");
    expect(windowFor(entry, windows(bar))).toEqual(window);
    expect(placementFromEntry(entry, window)).toEqual({ start: 240, end: 375 });
  });
});

const stop = (item: Suggestion, day: number, start: number, end: number) =>
  entryFromPlacement(item.id, windows(item)[day]!, { start, end });

function makePlan(items: Suggestion[], timeline: TimelineEntry[]): Plan {
  return {
    id: "3f1c2a52-5e0b-4f43-9a51-0c8b1c1f2d77",
    status: "ready",
    createdAt: "2026-11-11T12:00:00.000Z",
    input: makePlanRequest(),
    location: { label: "Philadelphia, PA", lat: 39.95, lng: -75.17, approximate: false },
    items,
    timeline,
    meta: { candidateCount: items.length, usedWebResearch: false, fixtureData: true },
  };
}

describe("changing the timeline", () => {
  it("adds in time order, moves instead of adding twice, and removes", () => {
    const late = stop(bar, 0, 360, 480);
    const both = putOnTimeline([late], stop(show, 0, 0, 120));
    expect(both.map((e) => e.itemId)).toEqual([show.id, bar.id]);
    const moved = putOnTimeline(both, stop(bar, 0, 0, 60));
    expect(moved.map((e) => e.itemId)).toEqual([bar.id, show.id]);
    expect(takeOffTimeline(moved, bar.id).map((e) => e.itemId)).toEqual([show.id]);
  });

  it("carries over to a new plan for the same dates, with any missing picks", () => {
    const from = makePlan([show, bar], [stop(show, 0, 0, 120)]);
    const next = carryPlan(from, makePlan([bar], []));
    expect(next.id).toBe(from.id);
    expect(next.timeline).toEqual(from.timeline);
    expect(next.items.map((i) => i.id)).toEqual([bar.id, show.id]);

    const otherDates = makePlan([bar], []);
    otherDates.input = makePlanRequest({ dateRange: { start: "2026-11-20", end: "2026-11-22" } });
    expect(carryPlan(from, otherDates)).toBe(otherDates);
    expect(carryPlan(undefined, otherDates)).toBe(otherDates);
  });
});

describe("timelineDays", () => {
  const cafe = makeSuggestion({ sourceId: "cafe", category: "restaurant", startsAt: null });

  it("puts a block that crosses midnight on the night it starts", () => {
    const [friday, saturday] = timelineDays(makePlan([bar], [stop(bar, 0, 480, 600)]));
    expect(friday!.blocks).toMatchObject([{ start: 1440, end: 1560, estimated: true }]);
    expect(saturday!.blocks).toEqual([]);
    expect(visibleHours(friday!.blocks)).toEqual({ from: 10, to: 26 });
  });

  it("marks the shared stretch when two overlap, and puts them side by side", () => {
    // Show 7:30 to 9:30, bar 9:00 to 11:00, cafe 11:00 AM to noon.
    const plan = makePlan(
      [show, bar, cafe],
      [stop(cafe, 0, 0, 60), stop(show, 0, 0, 120), stop(bar, 0, 300, 420)],
    );
    const [alone, first, second] = timelineDays(plan)[0]!.blocks;
    expect(alone).toMatchObject({ lane: 0, lanes: 1, overlaps: [] });
    const shared = [{ start: 21 * 60, end: 21.5 * 60 }];
    expect(first).toMatchObject({ lane: 0, lanes: 2, overlaps: shared });
    expect(second).toMatchObject({ lane: 1, lanes: 2, overlaps: shared });
    expect(first!.overlapsWith).toEqual([bar.title]);
  });

  it("does not call back-to-back stops an overlap", () => {
    const plan = makePlan([show, bar], [stop(show, 0, 0, 120), stop(bar, 0, 330, 420)]);
    for (const block of timelineDays(plan)[0]!.blocks) {
      expect(block).toMatchObject({ lanes: 1, overlaps: [] });
    }
  });
});

describe("farApart", () => {
  const farBar = { ...bar, title: "Far Bar", lat: 39.95, lng: -75.16 };
  const blocks = (barStart: number) =>
    timelineDays(
      makePlan([show, farBar], [stop(show, 0, 0, 120), stop(farBar, 0, barStart, barStart + 60)]),
    )[0]!.blocks;

  it("warns when there is little time to cover many miles", () => {
    expect(farApart(blocks(345))).toMatchObject([
      { from: show.title, to: "Far Bar", miles: 14.8, gap: 15 },
    ]);
  });

  it("stays quiet with an hour between, or no location", () => {
    expect(farApart(blocks(390))).toEqual([]);
    const unknown = { ...farBar, lat: null, lng: null };
    const plan = makePlan([show, unknown], [stop(show, 0, 0, 120), stop(unknown, 0, 330, 390)]);
    expect(farApart(timelineDays(plan)[0]!.blocks)).toEqual([]);
  });
});
