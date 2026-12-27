import { zonedTimeToUtc, type IsoDate } from "../dates";
import type { Category } from "../schemas/enums";
import { suggestionId, type Suggestion } from "../schemas/suggestion";
import type { EventFeed } from "./types";

export const BIG_EVENTS_FEED_ID = "big-events";

/** One big event we added by hand, because the free calendars miss these. */
export interface BigEvent {
  slug: string;
  title: string;
  category: Category;
  start: IsoDate;
  /** Last day, for events that run more than one. */
  end?: IsoDate;
  /** 24-hour HH:MM. Leave out when hours change by day. */
  time?: string;
  venue: string;
  lat: number;
  lng: number;
  /** Dollars per person, [low, high]. [0, 0] is free. Leave out when unsure. */
  dollars?: readonly [low: number, high: number];
  url: string;
}

/**
 * Edit this list by hand. Only add an event once this year's date is
 * announced. Past events drop off on their own.
 */
export const BIG_EVENTS: readonly BigEvent[] = [
  {
    slug: "nye-fireworks",
    title: "New Year's Eve Fireworks on the Delaware (6 PM and midnight)",
    category: "festival",
    start: "2026-12-31",
    time: "18:00",
    venue: "Penn's Landing",
    lat: 39.9465,
    lng: -75.1405,
    dollars: [0, 0],
    url: "https://wmmr.com/2026/12/14/celebrate-new-years-eve-on-philadelphias-waterfront-with-free-fireworks-and-a-rocky-tribute/",
  },
  {
    slug: "mummers-parade",
    title: "Mummers Parade",
    category: "festival",
    start: "2027-01-01",
    time: "09:00",
    venue: "City Hall and South Broad Street",
    lat: 39.9524,
    lng: -75.1636,
    // Free along the street. Bleacher seats cost extra.
    dollars: [0, 0],
    url: "https://www.visitphilly.com/things-to-do/events/the-mummers-parade/",
  },
  {
    slug: "tattoo-arts-festival",
    title: "Philadelphia Tattoo Arts Festival",
    category: "festival",
    start: "2027-01-08",
    end: "2027-01-10",
    venue: "Pennsylvania Convention Center",
    lat: 39.9546,
    lng: -75.1597,
    dollars: [25, 25],
    url: "https://villainarts.com/tattoo-conventions-villain-arts/philadelphia-tattoo-arts-convention/",
  },
  {
    slug: "auto-show",
    title: "Philadelphia Auto Show",
    category: "festival",
    start: "2027-01-16",
    end: "2027-01-24",
    venue: "Pennsylvania Convention Center",
    lat: 39.9546,
    lng: -75.1597,
    dollars: [20, 22],
    url: "https://phillyautoshow.com/info/",
  },
  {
    slug: "restaurant-week",
    title: "Center City District Restaurant Week",
    // Not "restaurant": plans fill that from our place list only.
    category: "festival",
    start: "2027-01-24",
    end: "2027-02-06",
    venue: "Center City",
    lat: 39.9509,
    lng: -75.1652,
    dollars: [20, 60],
    url: "https://centercityphila.org/explore/restaurant-week/",
  },
  {
    slug: "flower-show",
    title: "PHS Philadelphia Flower Show",
    category: "festival",
    start: "2027-03-13",
    end: "2027-03-21",
    venue: "Pennsylvania Convention Center",
    lat: 39.9546,
    lng: -75.1597,
    // Sources disagree on ticket prices, so none is listed.
    url: "https://phsonline.org/the-flower-show/",
  },
];

export function bigEventToSuggestion(event: BigEvent, timezone: string): Suggestion {
  const sourceId = `big-${event.start}-${event.slug}`;
  const cents = event.dollars?.map((d) => Math.round(d * 100));
  return {
    id: suggestionId("public_calendar", sourceId),
    source: "public_calendar",
    sourceId,
    title: event.title,
    category: event.category,
    startsAt: zonedTimeToUtc(event.start, event.time ?? "00:00", timezone),
    endsAt: event.end ? zonedTimeToUtc(event.end, "23:59", timezone) : null,
    allDay: event.time === undefined,
    venueName: event.venue,
    lat: event.lat,
    lng: event.lng,
    distanceMiles: null,
    priceMinCents: cents?.[0] ?? null,
    priceMaxCents: cents?.[1] ?? null,
    priceKnown: cents !== undefined,
    priceEstimated: false,
    url: event.url,
    imageUrl: null,
    fitScore: null,
    fitReason: null,
    verified: true,
  };
}

/** The hand-made list, as a feed. `collectEvents` keeps the ones in the window. */
export const bigEventsFeed: EventFeed = {
  id: BIG_EVENTS_FEED_ID,
  complete: true,
  pull: async ({ timezone }) => ({
    events: BIG_EVENTS.map((event) => bigEventToSuggestion(event, timezone)),
    skipped: 0,
  }),
};
