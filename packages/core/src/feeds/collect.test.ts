import { describe, expect, it } from "vitest";
import type { Suggestion } from "../schemas/suggestion";
import { makeSuggestion } from "../test/factories";
import { collectEvents } from "./collect";
import type { EventFeed } from "./types";

const input = {
  window: { start: "2026-11-10", end: "2026-11-22" },
  timezone: "America/New_York",
  fetchJson: async () => null,
};
const feed = (id: string, pull: () => Promise<Suggestion[]>): EventFeed => ({
  id,
  complete: true,
  pull: async () => ({ events: await pull(), skipped: 0 }),
});

describe("collectEvents", () => {
  it("keeps going when one feed fails", async () => {
    const [good, bad] = await collectEvents(
      [
        feed("good", async () => [makeSuggestion()]),
        feed("bad", async () => {
          throw new Error("down");
        }),
      ],
      input,
    );
    expect(good).toMatchObject({ error: null });
    expect(good?.events).toHaveLength(1);
    expect(bad?.error).toBeInstanceOf(Error);
  });

  it("drops repeats, events outside the window, and invalid ones", async () => {
    const [report] = await collectEvents(
      [
        feed("mixed", async () => [
          makeSuggestion(),
          makeSuggestion(),
          makeSuggestion({ sourceId: "late", startsAt: "2027-02-01T00:00:00.000Z" }),
          makeSuggestion({ sourceId: "undated", startsAt: null }),
          makeSuggestion({ sourceId: "bad", url: "not a url" }),
        ]),
      ],
      input,
    );
    expect(report?.events.map((e) => e.sourceId)).toEqual(["item-1"]);
    expect(report?.skipped).toBe(2);
  });
});
