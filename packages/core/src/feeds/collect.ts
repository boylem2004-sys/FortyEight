import type { Suggestion } from "../schemas/suggestion";
import { suggestionSchema } from "../schemas/suggestion";
import { isOnDuring } from "../pipeline/filters";
import type { EventFeed, FeedInput } from "./types";

export interface FeedReport {
  feed: EventFeed;
  events: Suggestion[];
  skipped: number;
  /** null when the pull worked. */
  error: unknown;
}

/**
 * Pulls every feed at once. One feed failing never stops the others, and it is
 * reported so its saved events are kept instead of wiped.
 */
export async function collectEvents(feeds: EventFeed[], input: FeedInput): Promise<FeedReport[]> {
  return Promise.all(
    feeds.map(async (feed): Promise<FeedReport> => {
      try {
        const { events, skipped } = await feed.pull(input);
        const byId = new Map<string, Suggestion>();
        let invalid = 0;
        for (const event of events) {
          const parsed = suggestionSchema.safeParse(event);
          if (!parsed.success || parsed.data.startsAt === null) invalid++;
          else if (isOnDuring(parsed.data, input.window, input.timezone)) {
            byId.set(parsed.data.id, parsed.data);
          }
        }
        return { feed, events: [...byId.values()], skipped: skipped + invalid, error: null };
      } catch (error) {
        return { feed, events: [], skipped: 0, error };
      }
    }),
  );
}
