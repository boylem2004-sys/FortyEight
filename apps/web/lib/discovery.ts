import type { Plan, Suggestion } from "@fortyeight/core";

function shuffle<T>(cards: T[]) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j]!, cards[i]!];
  }
  return cards;
}

export function draw(
  pool: Suggestion[],
  previous: Suggestion[],
  bucket: (item: Suggestion) => string = (item) => item.category,
) {
  const seen = new Set(previous.map((i) => i.id));
  const fresh = pool.filter((i) => !seen.has(i.id));
  const groups = new Map<string, Suggestion[]>();
  for (const item of shuffle(fresh.length ? fresh : [...pool])) {
    const key = bucket(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  // One per available category before repeats, including an eleventh if all are liked.
  const limit = Math.max(10, groups.size);
  const deck: Suggestion[] = [];
  while (groups.size && deck.length < limit) {
    for (const [key, group] of shuffle([...groups])) {
      deck.push(group.pop()!);
      if (!group.length) groups.delete(key);
      if (deck.length === limit) break;
    }
  }
  return deck;
}

type Player = { key: string; name: string; votes?: boolean[] };
export type Round = { plan: Plan; players: Player[]; closed: boolean };

export function change(
  round: Round,
  key: string,
  action: string,
  name?: string,
  votes?: boolean[],
) {
  if (round.closed || action === "read") return;
  const player = round.players.find((p) => p.key === key);
  if (action === "join" && !player) {
    if (!key || !name || round.players.length >= 50) return "Cannot join this round.";
    if (round.players.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return "That name is taken. Try adding an initial.";
    round.players.push({ key, name });
  }
  if (action === "submit") {
    if (!player || !votes || votes.length !== round.plan.items.length) return "Incomplete ballot.";
    player.votes ??= votes;
    round.closed = round.players.length > 1 && round.players.every((p) => p.votes);
  }
  if (action === "end") {
    if (!player || player !== round.players[0]) return "Only the host can end this round.";
    round.closed = true;
  }
}

export function view(round: Round, key: string, revision: number) {
  const player = round.players.find((p) => p.key === key);
  const finished = round.players.filter((p) => p.votes);
  return {
    revision,
    host: !!player && player === round.players[0],
    joined: !!player,
    submitted: !!player?.votes,
    total: round.players.length,
    done: finished.length,
    plan: round.plan,
    results: round.closed
      ? round.plan.items
          .map((item, index) => ({
            item,
            names: finished.filter((p) => p.votes?.[index]).map((p) => p.name),
          }))
          .sort((a, b) => b.names.length - a.names.length)
      : null,
  };
}
export type Snapshot = ReturnType<typeof view>;
