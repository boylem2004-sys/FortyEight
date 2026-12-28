import { z } from "zod";
import { isMultiDay, localDateOf, zonedTimeToUtc } from "../dates";
import type { Category } from "../schemas/enums";
import { suggestionId, type Suggestion } from "../schemas/suggestion";
import { plainText } from "../text";
import { addTicketDetails, readTicketPage, ticketPageUrl } from "./ticket-page";
import type { EventFeed, FetchText } from "./types";
import { findVenue } from "./venues";

/** A site running The Events Calendar, a common WordPress plugin with a public JSON feed. */
export interface EventsCalendarSite {
  id: string;
  /** Site root, without a trailing slash. */
  baseUrl: string;
  defaultCategory: Category;
  /**
   * True when every event is the default kind. Then titles are left alone, so
   * a band called "Night Market" stays a concert.
   */
  oneKind: boolean;
  /** Category names that mean "around Philadelphia", for sites that sort events by region. */
  localCategories?: readonly string[];
  /** Skip volunteer shifts, meetings, and other things that aren't a weekend plan. */
  skipErrands?: boolean;
  /** Link to the calendar's own page. For sites whose outside links are someone's affiliate links. */
  linkToCalendar?: boolean;
}

export const PHILLY_CALENDAR_SITES: readonly EventsCalendarSite[] = [
  // WXPN, public radio. Lists concerts across the region.
  {
    id: "xpn",
    baseUrl: "https://xpn.org",
    defaultCategory: "concert",
    oneKind: true,
    localCategories: ["Philadelphia Area"],
    linkToCalendar: true,
  },
  // Grid magazine. Markets, festivals, outdoors, and arts.
  {
    id: "grid",
    baseUrl: "https://gridphilly.com",
    defaultCategory: "other",
    oneKind: false,
    skipErrands: true,
  },
];

const text = z.string().nullish();
const coordinate = z.union([z.number(), z.string()]).nullish();

const venueSchema = z.object({
  venue: text,
  city: text,
  state: text,
  stateprovince: text,
  geo_lat: coordinate,
  geo_lng: coordinate,
});

const eventSchema = z.object({
  id: z.union([z.number(), z.string()]),
  title: z.string(),
  url: text,
  website: text,
  status: text,
  all_day: z.boolean().nullish(),
  /** "YYYY-MM-DD HH:MM:SS" on the site's own clock. */
  start_date: z.string(),
  end_date: text,
  cost: text,
  description: text,
  categories: z.array(z.object({ name: z.string() })).nullish(),
  /** An empty array when the event has no venue. */
  venue: z.union([venueSchema, z.array(z.unknown())]).nullish(),
});

const pageSchema = z.object({
  events: z.array(z.unknown()),
  total_pages: z.number().nullish(),
});

const CATEGORY_WORDS: readonly [RegExp, Category][] = [
  [/\b(comedy|comedian|stand-?up|improv)\b/i, "comedy"],
  [/\b(market|flea|bazaar)\b/i, "market"],
  [
    /\b(festival|(fall|harv|winter|spring|summer)?fest|parade|fair|block party|celebration)\b/i,
    "festival",
  ],
  [/\b(concert|live music|dj set|orchestra)\b/i, "concert"],
  [/\b(theater|theatre|musical|ballet|opera)\b/i, "theater"],
  [/\b(film|movie|screening)\b/i, "movie"],
  [/\b(class|workshop|lesson|training)\b/i, "class"],
  [/\b(exhibit|exhibition|exhibitions|gallery|museum|art show)\b/i, "attraction"],
  [
    /\b(hikes?|walks?|gardens?|paddle|boating|bikes?|biking|birds?|birding|trails?|campfire|owls?|foliage|foraging|wildlife)\b/i,
    "outdoors",
  ],
  // Weaker clues, tried only when nothing above fits.
  [
    /\b(luminature|holiday lights|tree lighting|christmas village|kwanzaa|crawl|first fridays?|new year[\u2019']s (eve|day))\b/i,
    "festival",
  ],
  [/\b(swap|plant sale|sample sale|sip (&|\+|and) shop|farm stand|art mart)\b/i, "market"],
  [/\b(jam session|open mic|chorus|sing-?a-?long)\b/i, "concert"],
  [
    /\b((?<!book )tours?|open house|self-guided|mini golf|after hours|fridays after 5)\b/i,
    "attraction",
  ],
  [
    /\b(diy|make your own|sew|sewing|embroidery|crochet|bookbinding|printmaking|printing|painting|pottery|crafts?|terrarium|masterclass|how to|intro to|10[12])\b/i,
    "class",
  ],
];

const VOLUNTEERING = /\b(volunteers?|volunteering|clean-?ups?)\b/i;
const ERRANDS =
  /\b(stewardship|tree tenders|tree planting|planting day|community planting|giveaway|distribution day|recycling|styrofoam|shredding|processing event|constituent|senator|sen|state rep|voter|election|renter[\u2019']?s|meeting|symposium|summit|conference|seminar|cohort|careers?|financ\w*|liheap|business|information session|training|virtual|online|story ?(time|hour)|teens?|ages \d+|for students|little explorers|sold out|vendor app|cpr|community care)\b/i;

/** Things on a community calendar that nobody would pick as a weekend plan. */
export function isErrand(title: string, categories: readonly string[]): boolean {
  return VOLUNTEERING.test([title, ...categories].join(" ")) || ERRANDS.test(title);
}

/** Best guess from the words in a title and category names. */
export function guessCategory(words: string, fallback: Category): Category {
  return CATEGORY_WORDS.find(([pattern]) => pattern.test(words))?.[1] ?? fallback;
}

/** "$20 - $25" to cents. Unknown text gives nulls, never a guess. */
export function parseCost(cost: string | null | undefined): {
  min: number | null;
  max: number | null;
} {
  const clean = (cost ?? "").replace(/,/g, "").trim();
  const amounts = [...clean.matchAll(/\$?\s*(\d+(?:\.\d{1,2})?)/g)].map((m) =>
    Math.round(Number(m[1]) * 100),
  );
  const saysFree = /\bfree\b/i.test(clean);
  // Words around a number ("ages 21+", "2 for 1") make it unsafe to read as a price.
  if (amounts.length > 0 && !clean.includes("$") && !/^[\d.\s–—-]+$/.test(clean)) {
    return saysFree ? { min: 0, max: 0 } : { min: null, max: null };
  }
  if (saysFree) amounts.push(0);
  if (amounts.length === 0) return { min: null, max: null };
  return { min: Math.min(...amounts), max: Math.max(...amounts) };
}

const toNumber = (value: string | number | null | undefined) => {
  const n = typeof value === "string" ? Number.parseFloat(value) : value;
  return typeof n === "number" && Number.isFinite(n) && n !== 0 ? n : null;
};

const webUrl = z.url({ protocol: /^https?$/ });

/** null for anything that isn't a full web address. Feeds send "&amp;" and bare "www." links. */
function safeUrl(value: string | null | undefined): string | null {
  const parsed = webUrl.safeParse(value ? plainText(value) : "");
  return parsed.success ? parsed.data : null;
}

function localTimeToUtc(value: string, timezone: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/.exec(value);
  if (!match) throw new Error(`Unreadable date "${value}"`);
  return zonedTimeToUtc(match[1]!, match[2]!, timezone);
}

/** Towns within about 25 miles, for events that name a town but give no coordinates. */
const NEARBY_TOWNS = new Set(
  `philadelphia|ardmore|bala cynwyd|bensalem|blue bell|bristol|bryn mawr|camden|chester|
cherry hill|cheltenham|collingswood|conshohocken|darby|doylestown|elkins park|fort washington|
glenside|haddonfield|haddon heights|haddon township|hatboro|havertown|jenkintown|king of prussia|
langhorne|lansdale|lansdowne|malvern|manayunk|media|merchantville|moorestown|mount holly|
narberth|newtown square|norristown|oaks|philly|phoenixville|pitman|plymouth meeting|swarthmore|
upper darby|villanova|wayne|west chester|westmont|willow grove|wynnewood`
    .split("|")
    .map((town) => town.trim()),
);

export function isNearbyTown(city: string): boolean {
  return NEARBY_TOWNS.has(city.toLowerCase().replace(/[.,]/g, "").trim());
}

/**
 * The start time as HH:MM, when a listing only gives it in its text, like
 * "Show time: 8:00 PM". WXPN does this. Times before 6 AM are left out: "12:00
 * AM" could mean either night.
 */
export function parseShowTime(description: string | null | undefined): string | null {
  const match = /\bshow time:\s*(\d{1,2}):([0-5]\d)\s*([ap])m\b/i.exec(
    plainText(description ?? ""),
  );
  if (!match) return null;
  const hour = Number(match[1]);
  if (hour < 1 || hour > 12) return null;
  const hour24 = (hour % 12) + (match[3]!.toLowerCase() === "p" ? 12 : 0);
  return hour24 < 6 ? null : `${String(hour24).padStart(2, "0")}:${match[2]}`;
}

const SHORTEST_EVENT_MS = 15 * 60 * 1000;

/** null when the event is called off, or is somewhere we don't cover. */
export function normalizeCalendarEvent(
  raw: unknown,
  site: EventsCalendarSite,
  timezone: string,
): Suggestion | null {
  const event = eventSchema.parse(raw);
  const title = plainText(event.title);
  if (/\b(cancell?ed|postponed)\b/i.test(title)) return null;

  const venue = event.venue && !Array.isArray(event.venue) ? event.venue : null;
  const venueName = venue?.venue ? plainText(venue.venue) || null : null;
  const categories = (event.categories ?? []).map((c) => plainText(c.name));
  if (site.skipErrands && isErrand(title, categories)) return null;
  const lat = toNumber(venue?.geo_lat);
  const lng = toNumber(venue?.geo_lng);
  const spot =
    lat !== null && lng !== null ? { lat, lng } : venueName ? findVenue(venueName) : null;
  const local = site.localCategories
    ? categories.some((c) => site.localCategories?.includes(c))
    : isNearbyTown(venue?.city ?? "");
  // With no coordinates the distance filter can't help, so something must say it's local.
  if (!spot && !local) return null;

  const dateOnly = event.all_day === true;
  const dayStart = localTimeToUtc(event.start_date, timezone);
  const endsAt = event.end_date ? localTimeToUtc(event.end_date, timezone) : null;
  const runsForDays = isMultiDay({ startsAt: dayStart, endsAt, allDay: dateOnly }, timezone);
  // "All day" events end at 11:59 PM in the feed, which means nothing. Neither
  // does an end that is the same as the start.
  const hasRealEnd =
    endsAt !== null && !dateOnly && Date.parse(endsAt) - Date.parse(dayStart) >= SHORTEST_EVENT_MS;
  const showTime = dateOnly && !runsForDays ? parseShowTime(event.description) : null;
  const startsAt = showTime
    ? zonedTimeToUtc(localDateOf(dayStart, timezone), showTime, timezone)
    : dayStart;

  const cost = parseCost(event.cost ? plainText(event.cost) : null);
  const category = site.oneKind
    ? site.defaultCategory
    : guessCategory([title, ...categories].join(" "), site.defaultCategory);
  const sourceId = `${site.id}-${event.id}`;
  return {
    id: suggestionId("public_calendar", sourceId),
    source: "public_calendar",
    sourceId,
    title,
    category,
    startsAt,
    endsAt: runsForDays || hasRealEnd ? endsAt : null,
    allDay: dateOnly && showTime === null,
    venueName,
    lat: spot?.lat ?? null,
    lng: spot?.lng ?? null,
    distanceMiles: null,
    priceMinCents: cost.min,
    priceMaxCents: cost.max,
    priceKnown: cost.min !== null,
    priceEstimated: false,
    url: (site.linkToCalendar ? null : safeUrl(event.website)) ?? safeUrl(event.url),
    imageUrl: null,
    fitScore: null,
    fitReason: null,
    verified: true,
  };
}

const PAGE_SIZE = 50;
/** Stops a broken feed from looping forever. */
const MAX_PAGES = 30;
/** Limits on reading ticket pages, to be polite and to finish in time. */
const MAX_TICKET_PAGES = 60;
const TICKET_PAGES_AT_ONCE = 4;

interface Listing {
  event: Suggestion;
  ticketPage: string | null;
}

/** Fills in times and prices from ticket pages. A page that fails changes nothing. */
async function withTicketDetails(
  listings: Listing[],
  fetchText: FetchText,
  timezone: string,
): Promise<Suggestion[]> {
  const out = listings.map(({ event }) => event);
  const toRead = listings
    .flatMap(({ event, ticketPage }, index) =>
      ticketPage && event.startsAt && (event.allDay || !event.priceKnown)
        ? [{ index, event, ticketPage, date: localDateOf(event.startsAt, timezone) }]
        : [],
    )
    .slice(0, MAX_TICKET_PAGES);
  for (let i = 0; i < toRead.length; i += TICKET_PAGES_AT_ONCE) {
    await Promise.all(
      toRead.slice(i, i + TICKET_PAGES_AT_ONCE).map(async ({ index, event, ticketPage, date }) => {
        try {
          const details = readTicketPage(await fetchText(ticketPage), date, timezone);
          if (details) out[index] = addTicketDetails(event, details);
        } catch {
          // The event is still good without them.
        }
      }),
    );
  }
  return out;
}

export function eventsCalendarFeed(site: EventsCalendarSite): EventFeed {
  return {
    id: `calendar-${site.id}`,
    complete: true,
    async pull({ window, timezone, fetchJson, fetchText }) {
      const listings: Listing[] = [];
      let skipped = 0;
      let seen = 0;
      let totalPages = 1;
      for (let page = 1; page <= totalPages; page++) {
        const query = new URLSearchParams({
          page: String(page),
          per_page: String(PAGE_SIZE),
          start_date: `${window.start} 00:00:00`,
          end_date: `${window.end} 23:59:59`,
        });
        const body = pageSchema.parse(
          await fetchJson(`${site.baseUrl}/wp-json/tribe/events/v1/events?${query}`),
        );
        totalPages = body.total_pages ?? 1;
        if (totalPages > MAX_PAGES) throw new Error(`Too many pages (${totalPages})`);
        for (const raw of body.events) {
          seen++;
          try {
            const event = normalizeCalendarEvent(raw, site, timezone);
            if (!event) continue;
            const { website } = eventSchema.parse(raw);
            listings.push({ event, ticketPage: ticketPageUrl(safeUrl(website)) });
          } catch {
            skipped++;
          }
        }
      }
      // These calendars are never empty for two weekends. If one is, the feed broke.
      if (seen === 0 || skipped === seen) throw new Error("No readable events");
      const events = fetchText
        ? await withTicketDetails(listings, fetchText, timezone)
        : listings.map(({ event }) => event);
      return { events, skipped };
    },
  };
}
