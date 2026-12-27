import { localDateOf, zonedTimeToUtc, type IsoDate } from "../dates";
import type { Suggestion } from "../schemas/suggestion";
import { plainText } from "../text";

/**
 * Ticket sites whose event pages we read for a start time and price. Each one
 * was checked: its robots.txt allows it, and its pages give a time we can read.
 * Tixr, Etix, TicketWeb, and AXS turn automated readers away, so they stay off
 * this list.
 */
const TICKET_PAGE_HOSTS: ReadonlySet<string> = new Set([
  "dice.fm",
  "tickets.citywinery.com",
  "events.ticketleap.com",
  "johnnybrendas.com",
  "kungfunecktie.com",
  "www.ensembleartsphilly.org",
]);

/** The page to read for details, or null when the link isn't to a site we read. */
export function ticketPageUrl(link: string | null): string | null {
  if (!link) return null;
  try {
    const url = new URL(link);
    if (url.protocol !== "https:" || !TICKET_PAGE_HOSTS.has(url.host)) return null;
    // Leaves off tracking codes.
    return url.origin + url.pathname;
  } catch {
    return null;
  }
}

export interface TicketDetails {
  /** ISO instant, or null when the page gives no time. */
  startsAt: string | null;
  priceMinCents: number | null;
  priceMaxCents: number | null;
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null;
const asList = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];

/** Every object in the page's schema.org blocks, however deeply nested. */
function schemaObjects(html: string): Json[] {
  const out: Json[] = [];
  const visit = (value: unknown) => {
    if (!isObject(value)) return;
    if (!Array.isArray(value)) out.push(value);
    Object.values(value).forEach(visit);
  };
  for (const block of html.matchAll(
    /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      visit(JSON.parse(block[1]!));
    } catch {
      // One broken block shouldn't lose the others.
    }
  }
  return out;
}

/**
 * null for 0 as well. Some venues put 0 in the data and the real price only on
 * the page, and calling a paid show free is worse than giving no price.
 */
const toCents = (value: unknown): number | null => {
  const text = typeof value === "number" ? String(value) : value;
  if (typeof text !== "string" || !/^\d+(\.\d+)?$/.test(text.trim())) return null;
  return Math.round(Number(text) * 100) || null;
};

/**
 * The time from text like "Jan 5, 2027 at 7:00PM", for pages with no schema.org
 * event. null unless the page gives exactly one time for that date.
 */
function writtenTime(html: string, date: IsoDate): string | null {
  const [year = "", month = "", day = ""] = date.split("-");
  const monthName = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec".split("|")[Number(month) - 1];
  const text = plainText(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")).replace(
    /\s+/g,
    " ",
  );
  const pattern = new RegExp(
    `\\b${monthName}[a-z]*\\.? ${Number(day)}, ?${year},? at (\\d{1,2}):([0-5]\\d) ?([ap])m\\b`,
    "gi",
  );
  const times = new Set(
    [...text.matchAll(pattern)].map((match) => {
      const hour = (Number(match[1]) % 12) + (match[3]!.toLowerCase() === "p" ? 12 : 0);
      return `${String(hour).padStart(2, "0")}:${match[2]}`;
    }),
  );
  return times.size === 1 ? [...times][0]! : null;
}

/**
 * Reads the show on `date` from a ticket page. null when the page has no show
 * that day, so a page for another night can't give the wrong time.
 */
export function readTicketPage(
  html: string,
  date: IsoDate,
  timezone: string,
): TicketDetails | null {
  for (const item of schemaObjects(html)) {
    if (!asList(item["@type"]).some((type) => typeof type === "string" && /Event$/.test(type))) {
      continue;
    }
    const start = item.startDate;
    // Needs a time and an offset. Without the offset we would be guessing the zone.
    if (typeof start !== "string" || !/T\d{2}:\d{2}.*(Z|[+-]\d{2}:?\d{2})$/.test(start)) continue;
    // "-0500" isn't standard, so make it "-05:00" first.
    const ms = Date.parse(start.replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
    if (Number.isNaN(ms)) continue;
    const startsAt = new Date(ms).toISOString();
    if (localDateOf(startsAt, timezone) !== date) continue;

    const prices = asList(item.offers)
      .filter(isObject)
      .flatMap((offer) => [offer.price, offer.lowPrice, offer.highPrice])
      .map(toCents)
      .filter((cents) => cents !== null);
    return {
      startsAt,
      priceMinCents: prices.length > 0 ? Math.min(...prices) : null,
      priceMaxCents: prices.length > 0 ? Math.max(...prices) : null,
    };
  }
  const time = writtenTime(html, date);
  return time
    ? { startsAt: zonedTimeToUtc(date, time, timezone), priceMinCents: null, priceMaxCents: null }
    : null;
}

/** Fills in only what the calendar left out. */
export function addTicketDetails(event: Suggestion, details: TicketDetails): Suggestion {
  const out = { ...event };
  if (event.allDay && !event.endsAt && details.startsAt) {
    out.startsAt = details.startsAt;
    out.allDay = false;
  }
  if (!event.priceKnown && details.priceMinCents !== null) {
    out.priceMinCents = details.priceMinCents;
    out.priceMaxCents = details.priceMaxCents;
    out.priceKnown = true;
  }
  return out;
}
