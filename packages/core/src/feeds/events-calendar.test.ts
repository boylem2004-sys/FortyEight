import { describe, expect, it } from "vitest";
import {
  eventsCalendarFeed,
  guessCategory,
  isErrand,
  isNearbyTown,
  normalizeCalendarEvent,
  parseCost,
  parseShowTime,
  type EventsCalendarSite,
} from "./events-calendar";

const TZ = "America/New_York";
const site: EventsCalendarSite = {
  id: "xpn",
  baseUrl: "https://example.org",
  defaultCategory: "concert",
  oneKind: false,
};

const event = (overrides: Record<string, unknown> = {}) => ({
  id: 7,
  title: "Japanese Breakfast &#8211; Night 2",
  url: "https://example.org/event/7",
  all_day: false,
  start_date: "2027-01-02 20:00:00",
  end_date: "2027-01-02 23:00:00",
  cost: "$25 &#8211; $40",
  categories: [],
  venue: { venue: "Union Transfer", city: "Philadelphia" },
  ...overrides,
});

describe("normalizeCalendarEvent", () => {
  it("reads an event, using the local clock", () => {
    expect(normalizeCalendarEvent(event(), site, TZ)).toMatchObject({
      id: "public_calendar:xpn-7",
      title: "Japanese Breakfast – Night 2",
      category: "concert",
      startsAt: "2027-01-03T01:00:00.000Z",
      endsAt: "2027-01-03T04:00:00.000Z",
      venueName: "Union Transfer",
      priceMinCents: 2500,
      priceMaxCents: 4000,
      priceKnown: true,
    });
  });

  it("drops events that are off, or in a town we don't know", () => {
    expect(normalizeCalendarEvent(event({ title: "CANCELED: Show" }), site, TZ)).toBeNull();
    expect(
      normalizeCalendarEvent(event({ venue: { venue: "Hall", city: "Lancaster" } }), site, TZ),
    ).toBeNull();
    expect(normalizeCalendarEvent(event({ venue: [] }), site, TZ)).toBeNull();
  });

  it("keeps a far town when it has coordinates, for the distance filter to judge", () => {
    const venue = { venue: "Hall", city: "Lancaster", geo_lat: "40.04", geo_lng: -76.3 };
    expect(normalizeCalendarEvent(event({ venue }), site, TZ)).toMatchObject({ lat: 40.04 });
  });

  it("keeps a real end, and drops ones that mean nothing", () => {
    const end = (overrides: Record<string, unknown>) =>
      normalizeCalendarEvent(event(overrides), site, TZ)?.endsAt ?? null;
    expect(end({ end_date: "2027-01-03 01:00:00" })).toBe("2027-01-03T06:00:00.000Z");
    expect(end({ end_date: "2027-01-02 20:00:00" })).toBeNull();
    // The feed's stand-in for "no end given".
    expect(end({ all_day: true, end_date: "2027-01-02 23:59:59" })).toBeNull();
    const festival = event({ all_day: true, end_date: "2027-01-04 23:59:59" });
    expect(normalizeCalendarEvent(festival, site, TZ)?.endsAt).toBe("2027-01-05T04:59:00.000Z");
  });

  it("reads a start time that is only in the description", () => {
    const listing = {
      all_day: true,
      start_date: "2027-01-02 00:00:00",
      end_date: "2027-01-02 23:59:59",
      description: "<p>Show time: 8:00 PM</p>",
    };
    expect(normalizeCalendarEvent(event(listing), site, TZ)).toMatchObject({
      startsAt: "2027-01-03T01:00:00.000Z",
      allDay: false,
    });
    expect(normalizeCalendarEvent(event({ ...listing, description: "" }), site, TZ)).toMatchObject({
      startsAt: "2027-01-02T05:00:00.000Z",
      allDay: true,
    });
  });

  it("uses a site's own region labels when it has them", () => {
    const radio = { ...site, oneKind: true, localCategories: ["Philadelphia Area"] };
    const show = (region: string, venue: string) =>
      normalizeCalendarEvent(
        event({ title: "Night Market", categories: [{ name: region }], venue: { venue } }),
        radio,
        TZ,
      );
    expect(show("Philadelphia Area", "Some Bar")).toMatchObject({ category: "concert", lat: null });
    expect(show("Lehigh Valley", "Some Bar")).toBeNull();
    // Known venues get coordinates.
    expect(show("Philadelphia Area", "Johnny Brenda&#8217;s")?.lat).toBeCloseTo(39.97, 1);
  });

  it("cleans links, and can skip outside ones", () => {
    const links = event({ website: "https://tickets.example/x?a=1&amp;ref=affiliate" });
    expect(normalizeCalendarEvent(links, site, TZ)?.url).toBe(
      "https://tickets.example/x?a=1&ref=affiliate",
    );
    expect(normalizeCalendarEvent(links, { ...site, linkToCalendar: true }, TZ)?.url).toBe(
      "https://example.org/event/7",
    );
    expect(normalizeCalendarEvent(event({ website: "www.bare.com" }), site, TZ)?.url).toBe(
      "https://example.org/event/7",
    );
  });

  it("throws on an unreadable date", () => {
    expect(() => normalizeCalendarEvent(event({ start_date: "soon" }), site, TZ)).toThrow();
  });
});

describe("parseShowTime", () => {
  it.each([
    ["<p>Show time: 7:30 PM</p>", "19:30"],
    ["Show time: 11:00 AM", "11:00"],
    ["Show time: 12:15 pm", "12:15"],
    ["Show time: 12:00 AM", null],
    ["Show time: 25:00 PM", null],
    ["Doors at 7", null],
    [null, null],
  ])("%s", (description, time) => {
    expect(parseShowTime(description)).toBe(time);
  });
});

describe("parseCost", () => {
  it.each([
    ["$20", 2000, 2000],
    ["20 – 25.50", 2000, 2550],
    ["$1,200", 120000, 120000],
    ["Free", 0, 0],
    ["Free - $10", 0, 1000],
    ["Ages 21+", null, null],
    ["Free, 21+", 0, 0],
    ["", null, null],
    [null, null, null],
  ])("%s", (cost, min, max) => {
    expect(parseCost(cost)).toEqual({ min, max });
  });
});

describe("guessCategory and isNearbyTown", () => {
  it("reads the words, then falls back", () => {
    expect(guessCategory("Mummers Parade", "other")).toBe("festival");
    expect(guessCategory("Holiday Market", "other")).toBe("market");
    expect(guessCategory("The Beths", "concert")).toBe("concert");
  });

  it.each([
    ["LumiNature presented by PNC Bank", "festival"],
    ["FallFest at Historic RittenhouseTown", "festival"],
    ["Passyunk Ave Hot Chocolate Crawl", "festival"],
    ["New Year’s Eve, Steeped.", "festival"],
    ["New Year’s Resolution Nature Walk", "outdoors"],
    ["Thursday Noon Bird Walks", "outdoors"],
    ["Early Morning Owl Prowl", "outdoors"],
    ["Winter Campfire Elevenses", "outdoors"],
    ["Plant Swap", "market"],
    ["Art of Alchemy Self-Guided Visit", "attraction"],
    ["Schooling Against The Prison Book Tour", "other"],
    ["DIY Tropical Terrarium", "class"],
    ["Making Politics Legible", "other"],
  ])("sorts %s as %s", (title, category) => {
    expect(guessCategory(title, "other")).toBe(category);
  });

  it("matches towns loosely", () => {
    expect(isNearbyTown(" philadelphia ")).toBe(true);
    expect(isNearbyTown("Camden")).toBe(true);
    expect(isNearbyTown("Allentown")).toBe(false);
    expect(isNearbyTown("")).toBe(false);
  });
});

describe("isErrand", () => {
  it.each([
    "One Day Styrofoam Collection at Shift",
    "Volunteer – Winter Gardening",
    "Mobile Constituent Services with State Rep Regina Young",
    "Story Time with Fairmount Water Works",
    "Community Care with Southwest CDC",
  ])("skips %s", (title) => {
    expect(isErrand(title, [])).toBe(true);
  });

  it("skips events tagged as volunteering, and keeps real plans", () => {
    expect(isErrand("Leaf & Learn", ["Volunteer Opportunities"])).toBe(true);
    for (const title of ["LumiNature", "Night Hike: Starlight Hike", "Senegalese Drumming"]) {
      expect(isErrand(title, ["Family and Kids"])).toBe(false);
    }
  });

  it("only applies to sites that ask for it", () => {
    const shift = event({ title: "Volunteer Day" });
    expect(normalizeCalendarEvent(shift, site, TZ)).not.toBeNull();
    expect(normalizeCalendarEvent(shift, { ...site, skipErrands: true }, TZ)).toBeNull();
  });
});

describe("eventsCalendarFeed", () => {
  const pull = (fetchJson: (url: string) => Promise<unknown>) =>
    eventsCalendarFeed(site).pull({
      window: { start: "2026-12-29", end: "2027-01-10" },
      timezone: TZ,
      fetchJson,
    });

  it("reads every page", async () => {
    const result = await pull(async (url) => ({
      events: [event({ id: url.includes("page=1&") ? 1 : 2 })],
      total_pages: 2,
    }));
    expect(result.events.map((e) => e.sourceId)).toEqual(["xpn-1", "xpn-2"]);
  });

  it("adds times and prices from ticket pages, and shrugs off ones that fail", async () => {
    const show = (id: number) =>
      event({
        id,
        all_day: true,
        start_date: "2027-01-02 00:00:00",
        end_date: null,
        cost: "",
        website: `https://dice.fm/event/${id}`,
      });
    const { events } = await eventsCalendarFeed(site).pull({
      window: { start: "2026-12-29", end: "2027-01-10" },
      timezone: TZ,
      fetchJson: async () => ({ events: [show(1), show(2)] }),
      fetchText: async (url) => {
        if (url.endsWith("/2")) throw new Error("HTTP 500");
        return '<script type="application/ld+json">{"@type":"MusicEvent","startDate":"2027-01-02T20:00:00-05:00","offers":{"price":"25"}}</script>';
      },
    });
    expect(events[0]).toMatchObject({
      startsAt: "2027-01-03T01:00:00.000Z",
      allDay: false,
      priceMinCents: 2500,
    });
    expect(events[1]).toMatchObject({ allDay: true, priceKnown: false });
  });

  it("fails when the feed is empty or unreadable, so saved events are kept", async () => {
    await expect(pull(async () => ({ events: [] }))).rejects.toThrow("No readable events");
    await expect(pull(async () => ({ events: [{ id: 1 }] }))).rejects.toThrow();
    await expect(pull(async () => ({ events: [], total_pages: 999 }))).rejects.toThrow("Too many");
  });
});
