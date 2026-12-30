"use client";

import { EVENT_TYPES, EVENT_TYPE_LABELS, type EventType } from "@fortyeight/core";
import { Heart, RotateCcw, X } from "lucide-react";
import { useRef, useState } from "react";
import { CategoryImage } from "./category-image";
import { Button } from "./ui/button";

const examples: Record<EventType, string> = {
  concerts: "Live bands, acoustic sets and arena shows",
  sports_games: "Local teams and big games",
  movies: "New releases and special screenings",
  theater: "Plays, musicals and live performances",
  comedy_shows: "Stand-up, improv and open mics",
  festivals: "Street fairs, markets and food festivals",
  bars_breweries: "Taprooms, cocktails and nightlife",
  restaurants: "Brunch spots, casual bites and dinner dates",
  outdoor_activities: "Trails, parks and time on the water",
  classes_workshops: "Cooking, pottery and hands-on classes",
  museums_tours: "Exhibits, walking tours and local landmarks",
};

export function CategoryRound({ onFinish }: { onFinish: (types: EventType[]) => void }) {
  const [votes, setVotes] = useState<boolean[]>([]);
  const [offset, drag] = useState(0);
  const start = useRef<number | null>(null);
  const type = EVENT_TYPES[votes.length];
  const likes = EVENT_TYPES.filter((_, i) => votes[i]);

  function vote(yes: boolean) {
    const next = [...votes, yes];
    const chosen = EVENT_TYPES.filter((_, i) => next[i]);
    if (next.length === EVENT_TYPES.length && chosen.length) onFinish(chosen);
    else setVotes(next);
  }

  const undo = (
    <Button variant="outline" disabled={!votes.length} onClick={() => setVotes(votes.slice(0, -1))}>
      <RotateCcw aria-hidden /> Undo
    </Button>
  );

  if (!type) {
    return (
      <section className="mx-auto max-w-lg space-y-4 text-center">
        <h1 className="text-3xl font-bold">Nothing caught your eye?</h1>
        <p>Choose at least one category to see activities.</p>
        <div className="flex justify-center gap-3">
          {undo}
          <Button onClick={() => setVotes([])}>Try again</Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-lg space-y-4 overflow-hidden px-1 pb-8">
      <header className="space-y-1 text-center">
        <h1 className="text-4xl font-extrabold">What sounds fun?</h1>
        <p>Swipe right to explore a category or left to skip it.</p>
      </header>
      <div className="flex items-center justify-between">
        <span className="font-semibold">Category {votes.length + 1} of {EVENT_TYPES.length}</span>
        {undo}
      </div>
      <div className="flex gap-1" aria-hidden>
        {EVENT_TYPES.map((key, i) => (
          <span key={key} className={"h-1.5 flex-1 rounded-full " +
            (votes[i] ? "bg-primary" : i < votes.length ? "bg-foreground/30" :
              i === votes.length ? "bg-highlight" : "bg-foreground/10")} />
        ))}
      </div>
      <article key={type} aria-live="polite"
        className="relative flex min-h-[clamp(20rem,48svh,26rem)] touch-pan-y cursor-grab flex-col justify-end overflow-hidden rounded-card bg-emerald-950 p-6 text-white shadow-lg select-none"
        style={{ transform: "translateX(" + offset + "px) rotate(" + offset / 24 + "deg)" }}
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX;
        }}
        onPointerMove={e => {
          if (e.isPrimary && start.current !== null) drag(e.clientX - start.current);
        }}
        onPointerCancel={() => { start.current = null; drag(0); }}
        onPointerUp={e => {
          if (!e.isPrimary || start.current === null) return;
          const dx = e.clientX - start.current;
          start.current = null;
          drag(0);
          if (Math.abs(dx) >= 65) vote(dx > 0);
        }}>
        <CategoryImage type={type} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
        <div className="relative space-y-1">
          <h2 className="text-3xl leading-tight font-extrabold sm:text-4xl">{EVENT_TYPE_LABELS[type]}</h2>
          <p className="text-base font-semibold">{examples[type]}</p>
        </div>
        {Math.abs(offset) >= 30 && (
          <strong className={"absolute top-5 right-5 rounded-full px-4 py-2 " +
            (offset > 0 ? "bg-emerald-800" : "bg-rose-800")}>
            {offset > 0 ? "Explore" : "Skip"}
          </strong>
        )}
      </article>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => vote(false)}><X aria-hidden /> Skip</Button>
        <Button onClick={() => vote(true)}><Heart aria-hidden /> Explore</Button>
      </div>
      <p className="text-center text-sm">
        {likes.length ? "Your mix · " + likes.map(t => EVENT_TYPE_LABELS[t]).join(" · ") :
          "Your activity cards come next."}
      </p>
    </section>
  );
}
