import { localDateOf, type IsoDate } from "../dates";
import type { Suggestion } from "../schemas/suggestion";

/**
 * Ticket sites whose event pages we read for a start time and price. Each one
 * was checked: its robots.txt allows it, and its pages carry schema.org data.
 * Tixr blocks automated readers, so it stays off this list.
 */
const TICKET_PAGE_HOSTS: ReadonlySet<string> = new Set(["dice.fm", "tickets.citywinery.com"]);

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

const toCents = (value: unknown): number | null => {
  const text = typeof value === "number" ? String(value) : value;
  if (typeof text !== "string" || !/^\d+(\.\d+)?$/.test(text.trim())) return null;
  return Math.round(Number(text) * 100);
};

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
    const ms = Date.parse(start);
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
  return null;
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
