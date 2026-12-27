import { describe, expect, it } from "vitest";
import { normalizeResearchedEvent, pageKey, researchPrompt } from "./web-research";

const TZ = "America/New_York";
const seen = new Set(["visitphilly.com/mummers"]);
const found = {
  title: "Mummers Parade",
  category: "festival",
  startDate: "2027-01-01",
  endDate: null,
  startTime: "09:00",
  venueName: "Broad Street",
  priceMinDollars: 0,
  priceMaxDollars: null,
  sourceUrl: "https://www.visitphilly.com/mummers/?utm=1",
};

describe("normalizeResearchedEvent", () => {
  it("reads an event and marks it unverified", () => {
    expect(normalizeResearchedEvent(found, seen, TZ)).toMatchObject({
      id: "ai_web:2027-01-01-mummers-parade",
      startsAt: "2027-01-01T14:00:00.000Z",
      allDay: false,
      priceMinCents: 0,
      priceMaxCents: 0,
      priceKnown: true,
      verified: false,
    });
  });

  it("drops events whose source page was never in the search results", () => {
    const madeUp = { ...found, sourceUrl: "https://visitphilly.com/invented" };
    expect(normalizeResearchedEvent(madeUp, seen, TZ)).toBeNull();
  });

  it("drops bad dates", () => {
    expect(normalizeResearchedEvent({ ...found, startDate: "Jan 1" }, seen, TZ)).toBeNull();
    expect(normalizeResearchedEvent({ ...found, endDate: "2026-12-30" }, seen, TZ)).toBeNull();
  });

  it("flags a missing time instead of guessing one", () => {
    const event = normalizeResearchedEvent(
      { ...found, startTime: null, endDate: "2027-01-03", priceMinDollars: null },
      seen,
      TZ,
    );
    expect(event).toMatchObject({ allDay: true, priceKnown: false });
    expect(event?.endsAt).toBe("2027-01-03T17:00:00.000Z");
  });
});

describe("pageKey and researchPrompt", () => {
  it("compares pages, not exact links", () => {
    expect(pageKey("https://www.a.com/x/?q=1#top")).toBe("a.com/x");
    expect(pageKey("javascript:alert(1)")).toBeNull();
    expect(pageKey("nope")).toBeNull();
  });

  it("names the exact dates", () => {
    const prompt = researchPrompt({ start: "2027-01-01", end: "2027-01-03" });
    expect(prompt).toContain("2027-01-01 to 2027-01-03");
  });
});
