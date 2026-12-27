import "server-only";
import {
  curatedPlacesProvider,
  fixtureGeocoder,
  heuristicRanker,
  storedEventsProvider,
  stubAiWebProvider,
  stubGooglePlacesProvider,
  stubTicketmasterProvider,
  type PipelineDeps,
  type Provider,
} from "@fortyeight/core";
import { listWeekendEvents } from "@fortyeight/db";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Wires the recommendation pipeline. With the service role key set, plans use
 * the shared event list plus our own places. Without it (local dev, tests)
 * they use sample data, labeled as such. The two are never mixed.
 */
export function getPipelineDeps(): PipelineDeps {
  const shared = {
    geocoder: fixtureGeocoder,
    ranker: heuristicRanker,
    newId: () => crypto.randomUUID(),
    now: () => new Date(),
    onProviderError: (providerId: string, error: unknown) =>
      console.error(`Provider ${providerId} failed`, error),
  };

  const db = createSupabaseAdminClient();
  if (db) {
    const events = storedEventsProvider(({ dateRange, timezone, categories }) =>
      listWeekendEvents(db, { range: dateRange, timezone, categories }),
    );
    return {
      ...shared,
      providers: [events, curatedPlacesProvider] as Provider<unknown>[],
      fixtureData: false,
    };
  }
  return {
    ...shared,
    providers: [stubTicketmasterProvider, stubGooglePlacesProvider] as Provider<unknown>[],
    webResearch: stubAiWebProvider as Provider<unknown>,
    fixtureData: true,
  };
}
