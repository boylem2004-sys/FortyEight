import {
  addDays,
  suggestionSchema,
  zonedTimeToUtc,
  type Category,
  type DateRange,
  type Suggestion,
} from "@fortyeight/core";
import type { DbClient } from "./client";
import type { Tables, TablesInsert } from "./database.types";

export type WeekendEventRow = Tables<"weekend_events">;
export type WeekendEventInsert = TablesInsert<"weekend_events">;

/** `hidden` is left out on purpose, so a pull can't bring back an event someone hid. */
export function weekendEventToRow(
  event: Suggestion,
  feed: string,
  refreshedAt: string,
): WeekendEventInsert {
  if (event.startsAt === null) throw new Error(`Event ${event.id} has no start`);
  return {
    id: event.id,
    feed,
    source: event.source,
    source_id: event.sourceId,
    title: event.title,
    category: event.category,
    starts_at: event.startsAt,
    ends_at: event.endsAt ?? null,
    all_day: event.allDay ?? false,
    venue_name: event.venueName,
    lat: event.lat,
    lng: event.lng,
    price_min_cents: event.priceMinCents,
    price_max_cents: event.priceMaxCents,
    price_known: event.priceKnown,
    url: event.url,
    image_url: event.imageUrl,
    verified: event.verified,
    refreshed_at: refreshedAt,
  };
}

/** null when a stored row no longer matches the schema, so one bad row can't break a plan. */
export function weekendEventFromRow(row: WeekendEventRow): Suggestion | null {
  const parsed = suggestionSchema.safeParse({
    id: row.id,
    source: row.source,
    sourceId: row.source_id,
    title: row.title,
    category: row.category,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    allDay: row.all_day,
    venueName: row.venue_name,
    lat: row.lat,
    lng: row.lng,
    distanceMiles: null,
    priceMinCents: row.price_min_cents,
    priceMaxCents: row.price_max_cents,
    priceKnown: row.price_known,
    priceEstimated: false,
    url: row.url,
    imageUrl: row.image_url,
    fitScore: null,
    fitReason: null,
    verified: row.verified,
  });
  return parsed.success ? parsed.data : null;
}

/** Most rows one category returns. Supabase stops at 1,000 per request anyway. */
const PER_CATEGORY = 300;

/** Events on during the range. Asks per category, so concerts can't crowd out the rest. */
export async function listWeekendEvents(
  db: DbClient,
  { range, timezone, categories }: { range: DateRange; timezone: string; categories: Category[] },
): Promise<Suggestion[]> {
  const from = zonedTimeToUtc(range.start, "00:00", timezone);
  const until = zonedTimeToUtc(addDays(range.end, 1), "00:00", timezone);
  const lists = await Promise.all(
    categories.map(async (category) => {
      const { data, error } = await db
        .from("weekend_events")
        .select("*")
        .eq("hidden", false)
        .eq("category", category)
        .lt("starts_at", until)
        .or(`starts_at.gte.${from},ends_at.gte.${from}`)
        .order("starts_at")
        .limit(PER_CATEGORY);
      if (error) throw error;
      return data;
    }),
  );
  return lists.flat().flatMap((row) => weekendEventFromRow(row) ?? []);
}

const CHUNK = 200;

/**
 * Saves one feed's pull. When `complete`, events this feed listed before but
 * not now are removed: they were canceled, moved, or are over.
 */
export async function saveWeekendEvents(
  db: DbClient,
  feed: { id: string; complete: boolean },
  events: Suggestion[],
  refreshedAt: string,
): Promise<void> {
  const rows = events.map((event) => weekendEventToRow(event, feed.id, refreshedAt));
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { error } = await db.from("weekend_events").upsert(rows.slice(i, i + CHUNK));
    if (error) throw error;
  }
  if (!feed.complete) return;
  const { error } = await db
    .from("weekend_events")
    .delete()
    .eq("feed", feed.id)
    .lt("refreshed_at", refreshedAt);
  if (error) throw error;
}

/** Clears events that ended before the cutoff. */
export async function deletePastWeekendEvents(db: DbClient, cutoff: string): Promise<void> {
  const { error } = await db
    .from("weekend_events")
    .delete()
    .lt("starts_at", cutoff)
    .or(`ends_at.is.null,ends_at.lt.${cutoff}`);
  if (error) throw error;
}
