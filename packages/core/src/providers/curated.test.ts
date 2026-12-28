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
      const item = curatedPlacesProvider.normalize({ ...place, startsAt: null });
      expect(suggestionSchema.safeParse(item).success, place.slug).toBe(true);
      expect(haversineMiles(SERVICE_AREA.location, place), place.slug).toBeLessThan(
        SERVICE_AREA.radiusMiles,
      );
      expect(place.dollars[0]).toBeLessThanOrEqual(place.dollars[1]);
    }
  });

  it("lists the Saturday market on Saturdays only", async () => {
    const search = (start: string, end: string) =>
      curatedPlacesProvider.search({
        center: SERVICE_AREA.location,
        radiusMiles: 25,
        dateRange: { start, end },
        timezone: "America/New_York",
        categories: ["market"],
        interests: [],
        interestsFreeform: "",
      });
    const weekend = (await search("2027-01-01", "2027-01-03")).map(curatedPlacesProvider.normalize);
    expect(weekend.find((i) => i.title.startsWith("Clark Park"))).toMatchObject({
      startsAt: "2027-01-02T05:00:00.000Z",
      allDay: true,
    });
    const sunday = await search("2027-01-03", "2027-01-03");
    expect(sunday.some((p) => p.name.startsWith("Clark Park"))).toBe(false);
  });

  it("leaves restaurants and bars to the place list, not the event list", () => {
    const events = storedEventsProvider(async () => []);
    expect(events.supports("restaurant")).toBe(false);
    expect(events.supports("concert")).toBe(true);
    expect(curatedPlacesProvider.supports("restaurant")).toBe(true);
    expect(curatedPlacesProvider.supports("sports")).toBe(false);
  });
});
