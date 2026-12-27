import { describe, expect, it } from "vitest";
import { suggestionSchema } from "../schemas/suggestion";
import { SERVICE_AREA } from "../service-area";
import { withDistance } from "../pipeline/filters";
import { BIG_EVENTS, bigEventsFeed, bigEventToSuggestion } from "./big-events";
import { collectEvents } from "./collect";

const TZ = "America/New_York";
const events = BIG_EVENTS.map((event) => bigEventToSuggestion(event, TZ));

const titlesIn = async (start: string, end: string) => {
  const input = {
    window: { start, end },
    timezone: TZ,
    fetchJson: async () => {
      throw new Error("The hand-made list never fetches");
    },
  };
  const [report] = await collectEvents([bigEventsFeed], input);
  return report!.events.map((event) => event.title);
};

describe("big events", () => {
  it("are all valid, unique, in order, and in the service area", () => {
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
    for (const event of events) {
      expect(suggestionSchema.safeParse(event).success).toBe(true);
      if (event.endsAt) expect(event.endsAt > event.startsAt!).toBe(true);
      const { distanceMiles } = withDistance(event, SERVICE_AREA.location);
      expect(distanceMiles).toBeLessThanOrEqual(SERVICE_AREA.radiusMiles);
    }
  });

  it("uses local time and marks free events as free", () => {
    expect(events.find((e) => e.title === "Mummers Parade")).toMatchObject({
      startsAt: "2027-01-01T14:00:00.000Z",
      allDay: false,
      priceKnown: true,
      priceMinCents: 0,
    });
  });

  it("only saves events in the window, including ones already under way", async () => {
    expect(await titlesIn("2027-01-01", "2027-01-03")).toEqual(["Mummers Parade"]);
    expect(await titlesIn("2027-01-20", "2027-01-22")).toEqual(["Philadelphia Auto Show"]);
    expect(await titlesIn("2027-06-01", "2027-06-10")).toEqual([]);
  });
});
