import assert from "node:assert/strict";
import { change, draw, view } from "./discovery.ts";

const items = Array.from({ length: 15 }, (_, i) => ({ id: String(i) }));
const first = draw(items, []);
assert.equal(new Set(first).size, 10);
assert.equal(draw(items, first).filter((i) => !first.includes(i)).length, 5);
assert.equal(draw(items, items).length, 10);
const round = {
  plan: { items: items.slice(0, 3) },
  players: [{ key: "host", name: "A" }],
  closed: false,
};
change(round, "host", "submit", undefined, [false, true, true]);
assert.equal(round.closed, false);
change(round, "b", "join", "B");
assert.ok(change(round, "c", "join", "b"));
assert.ok(change(round, "b", "end"));
assert.ok(change(round, "b", "submit", undefined, [true]));
change(round, "host", "submit", undefined, [true, true, true]);
const open = view(round, "b", 3);
assert.equal(open.done, 1);
assert.equal(open.results, null);
assert.equal(JSON.stringify(open).includes('"key"'), false);
const early = structuredClone(round);
change(early, "host", "end");
assert.equal(view(early, "", 4).results[0].names.length, 1);
change(round, "b", "submit", undefined, [false, false, true]);
assert.equal(round.closed, true);
assert.deepEqual(
  view(round, "", 4).results.map((r) => r.names),
  [["A", "B"], ["A"], []],
);
change(round, "c", "join", "C");
assert.equal(round.players.length, 2);
console.log("Discovery checks passed");

const many = items.map((item) => ({ ...item, category: "concert" }));
const rare = { id: "rare", category: "movie" };
const mixed = draw([...many, rare], []);
assert.ok(mixed.slice(0, 2).includes(rare));
assert.equal(
  draw([...many, rare], mixed).some((i) => mixed.includes(i)),
  false,
);
assert.equal(draw([], []).length, 0);
assert.equal(draw(items.slice(0, 11), [], (i) => i.id).length, 11);
