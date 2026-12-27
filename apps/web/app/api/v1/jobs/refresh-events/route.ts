import { createHash, timingSafeEqual } from "node:crypto";
import {
  BIG_EVENTS_FEED_ID,
  parseBearerToken,
  refreshEventsResponseSchema,
} from "@fortyeight/core";
import { refreshEvents } from "@/lib/server/events";
import { jsonError, jsonOk } from "@/lib/server/http";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/** Calendars take seconds. The web search can take a few minutes. */
export const maxDuration = 300;

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * POST /api/v1/jobs/refresh-events
 * Pulls the event calendars into the shared list. Vercel calls this on the
 * schedule in vercel.json and sends CRON_SECRET as the bearer token.
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return jsonError("not_configured", "CRON_SECRET is not set.");
  const token = parseBearerToken(request.headers.get("authorization"));
  if (!token || !timingSafeEqual(digest(token), digest(secret))) {
    return jsonError("unauthorized", "This is only for the scheduled job.");
  }
  const db = createSupabaseAdminClient();
  if (!db) return jsonError("not_configured", "SUPABASE_SERVICE_ROLE_KEY is not set.");

  const result = await refreshEvents(db);
  // A warning, so it stands out in the Vercel logs. One line per run.
  console.warn("Event refresh", JSON.stringify(result));
  // Fail loudly when no outside calendar worked, so the run shows as an error in
  // Vercel. Our own list doesn't count: it has nothing to fetch, so it always works.
  const pulled = result.feeds.some((feed) => feed.ok && feed.id !== BIG_EVENTS_FEED_ID);
  const status = pulled ? 200 : 500;
  return jsonOk(refreshEventsResponseSchema, result, { status });
}
