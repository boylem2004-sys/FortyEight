import { z } from "zod";
import { listDates, localDateOf, zonedTimeToUtc } from "../dates";
import { suggestionId, type Suggestion } from "../schemas/suggestion";
import type { EventFeed } from "./types";

interface Venue {
  name: string;
  lat: number;
  lng: number;
}

const ARENA: Venue = { name: "Xfinity Mobile Arena", lat: 39.9012, lng: -75.172 };

export interface HomeTeam {
  id: string;
  /** Path on the public scoreboard, "sport/league". */
  league: string;
  abbreviation: string;
  name: string;
  venue: Venue;
  scheduleUrl: string;
}

export const PHILLY_TEAMS: readonly HomeTeam[] = [
  {
    id: "eagles",
    league: "football/nfl",
    abbreviation: "PHI",
    name: "Eagles",
    venue: { name: "Lincoln Financial Field", lat: 39.9008, lng: -75.1675 },
    scheduleUrl: "https://www.philadelphiaeagles.com/schedule/",
  },
  {
    id: "phillies",
    league: "baseball/mlb",
    abbreviation: "PHI",
    name: "Phillies",
    venue: { name: "Citizens Bank Park", lat: 39.9061, lng: -75.1665 },
    scheduleUrl: "https://www.mlb.com/phillies/schedule",
  },
  {
    id: "sixers",
    league: "basketball/nba",
    abbreviation: "PHI",
    name: "76ers",
    venue: ARENA,
    scheduleUrl: "https://www.nba.com/sixers/schedule",
  },
  {
    id: "flyers",
    league: "hockey/nhl",
    abbreviation: "PHI",
    name: "Flyers",
    venue: ARENA,
    scheduleUrl: "https://www.nhl.com/flyers/schedule",
  },
  {
    id: "union",
    league: "soccer/usa.1",
    abbreviation: "PHI",
    name: "Union",
    venue: { name: "Subaru Park", lat: 39.8328, lng: -75.3789 },
    scheduleUrl: "https://www.philadelphiaunion.com/schedule/",
  },
];

/** Only the scoreboard fields we use. */
const gameSchema = z.object({
  id: z.string(),
  date: z.string(),
  competitions: z
    .array(
      z.object({
        neutralSite: z.boolean().optional(),
        timeValid: z.boolean().optional(),
        venue: z.object({ fullName: z.string().optional() }).optional(),
        status: z.object({ type: z.object({ name: z.string() }) }).optional(),
        competitors: z.array(
          z.object({
            homeAway: z.string(),
            team: z.object({ abbreviation: z.string().optional(), displayName: z.string() }),
          }),
        ),
      }),
    )
    .min(1),
});

const scoreboardSchema = z.object({ events: z.array(z.unknown()) });

const NOT_HAPPENING = /POSTPONED|CANCELED|CANCELLED|SUSPENDED|FORFEIT/;

/** null when it is not a home game, or is off. */
export function normalizeGame(raw: unknown, team: HomeTeam, timezone: string): Suggestion | null {
  const game = gameSchema.parse(raw);
  const match = game.competitions[0]!;
  const home = match.competitors.find((c) => c.homeAway === "home");
  const away = match.competitors.find((c) => c.homeAway === "away");
  if (!home || !away || home.team.abbreviation !== team.abbreviation) return null;
  if (match.neutralSite || NOT_HAPPENING.test(match.status?.type.name ?? "")) return null;

  // Feed times look like "2026-12-31T00:00Z", without seconds.
  const instant = new Date(game.date).toISOString();
  const timeKnown = match.timeValid !== false;
  const venueName = match.venue?.fullName ?? team.venue.name;
  // A one-off home game somewhere else (a stadium series) has no known spot.
  const usual = venueName === team.venue.name;
  return {
    id: suggestionId("public_calendar", `${team.id}-${game.id}`),
    source: "public_calendar",
    sourceId: `${team.id}-${game.id}`,
    title: `${team.name} vs. ${away.team.displayName}`,
    category: "sports",
    startsAt: timeKnown
      ? instant
      : zonedTimeToUtc(localDateOf(instant, timezone), "12:00", timezone),
    allDay: !timeKnown,
    venueName,
    lat: usual ? team.venue.lat : null,
    lng: usual ? team.venue.lng : null,
    distanceMiles: null,
    priceMinCents: null,
    priceMaxCents: null,
    priceKnown: false,
    priceEstimated: false,
    url: team.scheduleUrl,
    imageUrl: null,
    fitScore: null,
    fitReason: null,
    verified: true,
  };
}

/** Above any league's games in a month. The default of 100 cuts busy months short. */
const LIMIT = 1000;

/** Home games for one team, from the public league scoreboard. */
export function sportsFeed(team: HomeTeam): EventFeed {
  return {
    id: `sports-${team.id}`,
    complete: true,
    async pull({ window, timezone, fetchJson }) {
      // It takes a day or a month, not a range.
      const months = new Set(listDates(window).map((day) => day.slice(0, 7).replace("-", "")));
      const pages = await Promise.all(
        [...months].map(async (month) =>
          scoreboardSchema.parse(
            await fetchJson(
              `https://site.api.espn.com/apis/site/v2/sports/${team.league}/scoreboard?dates=${month}&limit=${LIMIT}`,
            ),
          ),
        ),
      );
      const games = pages.flatMap((page) => page.events);
      const events: Suggestion[] = [];
      let skipped = 0;
      for (const raw of games) {
        try {
          const event = normalizeGame(raw, team, timezone);
          if (event) events.push(event);
        } catch {
          skipped++;
        }
      }
      // Every item unreadable means the feed changed shape. Fail, so nothing gets deleted.
      if (skipped > 0 && skipped === games.length) throw new Error("No readable games");
      return { events, skipped };
    },
  };
}
