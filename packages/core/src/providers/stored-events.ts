import type { Category } from "../schemas/enums";
import type { Suggestion } from "../schemas/suggestion";
import type { Provider, ProviderSearchInput } from "./types";

const EVENT_CATEGORIES: readonly Category[] = [
  "concert",
  "sports",
  "movie",
  "theater",
  "comedy",
  "festival",
  "market",
  "nightlife",
  "outdoors",
  "class",
  "attraction",
  "other",
];

/**
 * Dated events from the shared list that the weekly pull fills. The list is
 * its own cache: a search never calls an outside calendar.
 */
export function storedEventsProvider(
  load: (input: ProviderSearchInput) => Promise<Suggestion[]>,
): Provider<Suggestion> {
  return {
    id: "public_calendar",
    supports: (category) => EVENT_CATEGORIES.includes(category),
    search: load,
    normalize: (event) => event,
  };
}
