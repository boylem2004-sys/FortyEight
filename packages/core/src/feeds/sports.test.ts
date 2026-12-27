import { describe, expect, it } from "vitest";
import { normalizeGame, PHILLY_TEAMS, sportsFeed } from "./sports";

const TZ = "America/New_York";
const flyers = PHILLY_TEAMS.find((t) => t.id === "flyers")!;

function game({
  id = "1",
  home = "PHI",
  status = "STATUS_SCHEDULED",
  ...match
}: Record<string, unknown> & { id?: string; home?: string; status?: string } = {}) {
  return {
    id,
    date: "2027-01-03T00:00Z",
    competitions: [
      {
        timeValid: true,
        venue: { fullName: "Xfinity Mobile Arena" },
        status: { type: { name: status } },
        competitors: [
          { homeAway: "home", team: { abbreviation: home, displayName: "Home Team" } },
          { homeAway: "away", team: { abbreviation: "BOS", displayName: "Boston Bruins" } },
        ],
        ...match,
      },
    ],
  };
}

describe("normalizeGame", () => {
  it("reads a home game", () => {
    expect(normalizeGame(game(), flyers, TZ)).toMatchObject({
      id: "public_calendar:flyers-1",
      title: "Flyers vs. Boston Bruins",
      startsAt: "2027-01-03T00:00:00.000Z",
      allDay: false,
      venueName: "Xfinity Mobile Arena",
      lat: flyers.venue.lat,
      priceKnown: false,
    });
  });

  it("skips away, neutral-site, and called-off games", () => {
    expect(normalizeGame(game({ home: "NYR" }), flyers, TZ)).toBeNull();
    expect(normalizeGame(game({ neutralSite: true }), flyers, TZ)).toBeNull();
    expect(normalizeGame(game({ status: "STATUS_POSTPONED" }), flyers, TZ)).toBeNull();
  });

  it("does not show a made-up time when the time is not set", () => {
    expect(normalizeGame(game({ timeValid: false }), flyers, TZ)).toMatchObject({
      allDay: true,
      startsAt: "2027-01-02T17:00:00.000Z",
    });
  });

  it("leaves the location empty for a home game played elsewhere", () => {
    const moved = normalizeGame(game({ venue: { fullName: "Beaver Stadium" } }), flyers, TZ);
    expect(moved).toMatchObject({ venueName: "Beaver Stadium", lat: null, lng: null });
  });
});

describe("sportsFeed", () => {
  const pull = (events: unknown[], seen: string[] = []) =>
    sportsFeed(flyers).pull({
      window: { start: "2026-12-29", end: "2027-01-10" },
      timezone: TZ,
      fetchJson: async (url) => {
        seen.push(url);
        return { events };
      },
    });

  it("asks for each month the window touches", async () => {
    const seen: string[] = [];
    await pull([], seen);
    expect(seen).toHaveLength(2);
    expect(seen[0]).toContain("hockey/nhl/scoreboard?dates=202612&");
    expect(seen[1]).toContain("hockey/nhl/scoreboard?dates=202701&");
  });

  it("allows an empty schedule but fails when nothing is readable", async () => {
    expect((await pull([])).events).toEqual([]);
    await expect(pull([{ nope: true }])).rejects.toThrow("No readable games");
    expect(await pull([game(), { nope: true }])).toMatchObject({ skipped: 2 });
  });
});
