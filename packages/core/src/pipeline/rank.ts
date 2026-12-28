import { budgetLabel, formatCents, type Budget } from "../budget";
import { eventTypesMatchingCategory, interestsMatchingCategory } from "../categories";
import { isFree } from "../price";
import { INTEREST_LABELS, type Category, type EventType, type Interest } from "../schemas/enums";
import type { Suggestion } from "../schemas/suggestion";

/** What the ranker knows about the group. */
export interface RankingProfile {
  interests: Interest[];
  interestsFreeform: string;
  eventTypes: EventType[];
  groupSize: number;
  budget: Budget;
  radiusMiles: number;
}

export interface Ranking {
  /** Must be the id of one of the candidates passed in. */
  id: string;
  fitScore: number;
  fitReason: string;
}

export interface RankerInput {
  candidates: Suggestion[];
  profile: RankingProfile;
  limit: number;
}

/**
 * Picks and explains the best candidates. Phase 5 adds a Claude ranker that
 * implements this same interface.
 */
export interface Ranker {
  rank(input: RankerInput): Promise<Ranking[]>;
}

/** How many candidates the Claude ranker will read (Phase 5). Keeps its prompts small. */
export const MAX_RANKING_CANDIDATES = 40;
/** Fewer than this and we look for more with web research. */
export const MIN_PLAN_ITEMS = 5;
/**
 * People see everything that fits, best first. This only stops a runaway feed
 * from making a plan too big to send and save.
 */
export const MAX_PLAN_ITEMS = 500;

/* ------------------------------------------------------------------ */
/* Guardrail: the ranker may only return ids it was given.            */
/* ------------------------------------------------------------------ */

/**
 * Joins rankings back to candidates. Unknown ids (a model inventing an item)
 * and repeat ids are dropped. Result is sorted by fit score, best first.
 */
export function applyRanking(
  candidates: Suggestion[],
  rankings: Ranking[],
  limit = MAX_PLAN_ITEMS,
): Suggestion[] {
  const byId = new Map(candidates.map((c) => [c.id, c]));
  const used = new Set<string>();
  const out: Suggestion[] = [];
  for (const r of rankings) {
    const candidate = byId.get(r.id);
    if (!candidate || used.has(r.id)) continue;
    used.add(r.id);
    out.push({
      ...candidate,
      fitScore: clampScore(r.fitScore),
      fitReason: r.fitReason.trim() || null,
    });
  }
  return out.sort((a, b) => (b.fitScore ?? 0) - (a.fitScore ?? 0)).slice(0, limit);
}

const clampScore = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/* ------------------------------------------------------------------ */
/* Heuristic ranker (Phase 0, and the fallback if the AI call fails). */
/* ------------------------------------------------------------------ */

const GROUP_FRIENDLY: readonly Category[] = [
  "bar",
  "festival",
  "market",
  "outdoors",
  "sports",
  "attraction",
];

export function heuristicScore(item: Suggestion, profile: RankingProfile): number {
  let score = 35;
  if (eventTypesMatchingCategory(profile.eventTypes, item.category).length > 0) score += 25;
  score += Math.min(2, interestsMatchingCategory(profile.interests, item.category).length) * 10;
  // Calendars often leave the distance out. Unknown is not the same as far.
  if (item.distanceMiles === null) score += 5;
  else if (profile.radiusMiles > 0) {
    score += 10 * Math.max(0, 1 - item.distanceMiles / profile.radiusMiles);
  }
  // Something on this weekend beats a place that is there every weekend.
  if (item.startsAt !== null) score += 15;
  if (!item.priceKnown) score -= 5;
  else if (isFree(item)) score += 5;
  if (profile.groupSize >= 5 && GROUP_FRIENDLY.includes(item.category)) score += 5;
  if (!item.verified) score -= 5;
  return clampScore(score);
}

const joinWords = (words: string[]) =>
  words.length <= 1 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/** One or two plain sentences on why an item fits. */
export function heuristicReason(item: Suggestion, profile: RankingProfile): string {
  const interests = interestsMatchingCategory(profile.interests, item.category).map((i) =>
    INTEREST_LABELS[i].toLowerCase(),
  );
  const first =
    interests.length > 0
      ? `Lines up with your group's interest in ${joinWords(interests.slice(0, 2))}.`
      : eventTypesMatchingCategory(profile.eventTypes, item.category).length > 0
        ? "It's one of the event types your group likes."
        : "A wildcard pick that could mix up your weekend.";

  return `${first} ${priceSentence(item, profile)}`;
}

function priceSentence(item: Suggestion, profile: RankingProfile): string {
  if (!item.priceKnown || (item.priceMinCents === null && item.priceMaxCents === null)) {
    return "No price listed, so check before you go.";
  }
  if (isFree(item)) return profile.groupSize > 1 ? "Free for the whole group." : "It's free.";
  const min = item.priceMinCents ?? 0;
  const max = item.priceMaxCents ?? min;
  const amount =
    min > 0
      ? `${item.priceEstimated ? "About" : "From"} ${formatCents(min)}`
      : `${item.priceEstimated ? "Up to about" : "Up to"} ${formatCents(max)}`;
  return profile.budget.maxCents !== null
    ? `${amount} per person, inside your ${budgetLabel(profile.budget).toLowerCase()} budget.`
    : `${amount} per person.`;
}

const REPEAT_PENALTY = 6;

export const heuristicRanker: Ranker = {
  async rank({ candidates, profile, limit }) {
    const left = candidates
      .map((item) => ({ item, score: heuristicScore(item, profile) }))
      .sort((a, b) => b.score - a.score);
    const picked = new Map<Category, number>();
    const out: Ranking[] = [];
    while (left.length > 0 && out.length < limit) {
      // Each repeat of a category counts a little less, so a big concert
      // calendar can't fill the top of the list when the group likes other things too.
      const value = (c: (typeof left)[number]) =>
        c.score - REPEAT_PENALTY * (picked.get(c.item.category) ?? 0);
      let best = 0;
      left.forEach((c, i) => {
        if (value(c) > value(left[best]!)) best = i;
      });
      const [choice] = left.splice(best, 1);
      if (!choice) break;
      out.push({
        id: choice.item.id,
        fitScore: value(choice),
        fitReason: heuristicReason(choice.item, profile),
      });
      picked.set(choice.item.category, (picked.get(choice.item.category) ?? 0) + 1);
    }
    return out;
  },
};

/**
 * Trims a long candidate list down before ranking. Prefers items in a liked
 * category, then closer items. Takes turns between categories, so 200 concerts
 * downtown don't push out the one festival.
 */
export function selectCandidatesForRanking(
  candidates: Suggestion[],
  profile: RankingProfile,
  max = MAX_RANKING_CANDIDATES,
): Suggestion[] {
  if (candidates.length <= max) return candidates;
  const liked = (s: Suggestion) =>
    eventTypesMatchingCategory(profile.eventTypes, s.category).length > 0 ||
    interestsMatchingCategory(profile.interests, s.category).length > 0;
  const turns = new Map<Category, number>();
  return [...candidates]
    .sort((a, b) => {
      const da = a.distanceMiles ?? Infinity;
      const db = b.distanceMiles ?? Infinity;
      return da === db ? 0 : da - db;
    })
    .map((item) => {
      const turn = turns.get(item.category) ?? 0;
      turns.set(item.category, turn + 1);
      return { item, turn, liked: liked(item) };
    })
    .sort((a, b) => Number(b.liked) - Number(a.liked) || a.turn - b.turn)
    .slice(0, max)
    .map((c) => c.item);
}
