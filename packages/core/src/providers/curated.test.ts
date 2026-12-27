import { describe, expect, it } from "vitest";
import { haversineMiles } from "../geo";
import { suggestionSchema } from "../schemas/suggestion";
import { SERVICE_AREA } from "../service-area";
import { CURATED_PLACES, curatedPlacesProvider } from "./curated";
import { storedEventsProvider } from "./stored-events";

describe("curated places", () => {
  it("are all valid, unique, and inside the service area", () => {
    expect(new Set(CURATED_PLACES.map((p) => p.slug)).size).toBe(CURATED_PLACES.length);
    for (const place of CURATED_PLACES) {
      const item = curatedPlacesProvider.normalize(place);
      expect(suggestionSchema.safeParse(item).success, place.slug).toBe(true);
      expect(haversineMiles(SERVICE_AREA.location, place), place.slug).toBeLessThan(
        SERVICE_AREA.radiusMiles,
      );
      expect(place.dollars[0]).toBeLessThanOrEqual(place.dollars[1]);
    }
  });

  it("leaves restaurants and bars to the place list, not the event list", () => {
    const events = storedEventsProvider(async () => []);
    expect(events.supports("restaurant")).toBe(false);
    expect(events.supports("concert")).toBe(true);
    expect(curatedPlacesProvider.supports("restaurant")).toBe(true);
    expect(curatedPlacesProvider.supports("sports")).toBe(false);
  });
});
