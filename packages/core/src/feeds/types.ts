import type { DateRange } from "../dates";
import type { Suggestion } from "../schemas/suggestion";

/** Gets a URL and returns parsed JSON. Throws on any failure. Passed in, so core stays portable. */
export type FetchJson = (url: string) => Promise<unknown>;

/** Gets a web page as text. Throws on any failure. */
export type FetchText = (url: string) => Promise<string>;

export interface FeedInput {
  window: DateRange;
  /** IANA zone the events are in. */
  timezone: string;
  fetchJson: FetchJson;
  /** Leave out to skip reading ticket pages. */
  fetchText?: FetchText;
}

export interface FeedResult {
  events: Suggestion[];
  /** Items the feed returned that we could not read. */
  skipped: number;
}

/**
 * A source of dated events, pulled on a schedule into one shared list. This is
 * separate from `Provider`, which answers one person's search.
 */
export interface EventFeed {
  id: string;
  /**
   * True when the feed lists everything it has for the window every time. Then
   * an event missing from the next pull was canceled or moved, and is removed.
   */
  complete: boolean;
  pull(input: FeedInput): Promise<FeedResult>;
}
