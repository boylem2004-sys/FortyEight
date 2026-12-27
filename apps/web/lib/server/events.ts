import "server-only";
import {
  bigEventsFeed,
  collectEvents,
  eventsCalendarFeed,
  PHILLY_CALENDAR_SITES,
  PHILLY_TEAMS,
  refreshWindow,
  sportsFeed,
  todayInTimeZone,
  type EventFeed,
  type FetchJson,
  type FetchText,
  type RefreshEventsResponse,
} from "@fortyeight/core";
import { deletePastWeekendEvents, saveWeekendEvents, type DbClient } from "@fortyeight/db";
import { webResearchFeed } from "./web-research";

/** The area's clock. The schedule in vercel.json uses the same one. */
export const AREA_TIME_ZONE = "America/New_York";

async function get(url: string, accept: string, timeoutMs: number): Promise<Response> {
  const response = await fetch(url, {
    headers: { Accept: accept, "User-Agent": "event-calendar-reader/1.0" },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
  return response;
}

const fetchJson: FetchJson = async (url) => (await get(url, "application/json", 20_000)).json();
/** Ticket pages are a nice extra, so they get less time. */
const fetchText: FetchText = async (url) => (await get(url, "text/html", 8_000)).text();

/** Every place events come from. Adding a calendar means adding it here. */
export function getEventFeeds(): EventFeed[] {
  const research = webResearchFeed();
  return [
    bigEventsFeed,
    ...PHILLY_TEAMS.map(sportsFeed),
    ...PHILLY_CALENDAR_SITES.map(eventsCalendarFeed),
    ...(research ? [research] : []),
  ];
}

/** Pulls every calendar into the shared list. Safe to run again at any time. */
export async function refreshEvents(
  db: DbClient,
  feeds: EventFeed[] = getEventFeeds(),
  now: Date = new Date(),
): Promise<RefreshEventsResponse> {
  const window = refreshWindow(todayInTimeZone(now, AREA_TIME_ZONE));
  const refreshedAt = now.toISOString();
  const reports = await collectEvents(feeds, {
    window,
    timezone: AREA_TIME_ZONE,
    fetchJson,
    fetchText,
  });

  const results: RefreshEventsResponse["feeds"] = [];
  for (const { feed, events, skipped, error: pullError } of reports) {
    let error: unknown = pullError;
    if (!error) {
      try {
        await saveWeekendEvents(db, feed, events, refreshedAt);
      } catch (saveError) {
        error = saveError;
      }
    }
    if (error) console.error(`Event feed ${feed.id} failed`, error);
    results.push({
      id: feed.id,
      ok: !error,
      saved: error ? 0 : events.length,
      skipped,
      error: error ? errorMessage(error) : null,
    });
  }

  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  await deletePastWeekendEvents(db, dayAgo).catch((error: unknown) =>
    console.error("Could not clear past events", error),
  );
  return { window, feeds: results };
}

function errorMessage(error: unknown): string {
  // Supabase errors are plain objects with a message, not Error instances.
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }
  return String(error);
}
