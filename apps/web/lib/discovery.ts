import type { Plan, Suggestion } from "@fortyeight/core";

export function draw(pool: Suggestion[], previous: Suggestion[]) {
  const seen = new Set(previous.map(i => i.id));
  const fresh = pool.filter(i => !seen.has(i.id));
  const cards = fresh.length ? fresh : [...pool];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j]!, cards[i]!];
  }
  return cards.slice(0, 10);
}

type Player = { key: string; name: string; votes?: boolean[] };
export type Round = { plan: Plan; players: Player[]; closed: boolean };

export function change(round: Round, key: string, action: string, name?: string, votes?: boolean[]) {
  if (round.closed || action === "read") return;
  const player = round.players.find(p => p.key === key);
  if (action === "join" && !player) {
    if (!key || !name || round.players.length >= 50) return "Cannot join this round.";
    if (round.players.some(p => p.name.toLowerCase() === name.toLowerCase()))
      return "That name is taken. Try adding an initial.";
    round.players.push({ key, name });
  }
  if (action === "submit") {
    if (!player || !votes || votes.length !== round.plan.items.length) return "Incomplete ballot.";
    player.votes ??= votes;
    round.closed = round.players.length > 1 && round.players.every(p => p.votes);
  }
  if (action === "end") {
    if (!player || player !== round.players[0]) return "Only the host can end this round.";
    round.closed = true;
  }
}

export function view(round: Round, key: string, revision: number) {
  const player = round.players.find(p => p.key === key);
  const finished = round.players.filter(p => p.votes);
  return {
    revision,
    host: !!player && player === round.players[0],
    joined: !!player,
    submitted: !!player?.votes,
    total: round.players.length,
    done: finished.length,
    plan: round.plan,
    results: round.closed ? round.plan.items.map((item, index) => ({
      item,
      names: finished.filter(p => p.votes?.[index]).map(p => p.name),
    })).sort((a, b) => b.names.length - a.names.length) : null,
  };
}
export type Snapshot = ReturnType<typeof view>;
