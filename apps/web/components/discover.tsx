"use client";

import {
  EVENT_TYPE_LABELS,
  EVENT_TYPE_CATEGORIES,
  CATEGORY_LABELS,
  describePrice,
  describeWhen,
  formatDistance,
  formatDateRange,
  putOnTimeline,
  takeOffTimeline,
  type Plan,
  type Suggestion,
} from "@fortyeight/core";
import { UserRound, FlipHorizontal2, RotateCcw, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_LOOKS } from "@/lib/activity-icons";
import { draw, type Snapshot } from "@/lib/discovery";
import { usePlansStore } from "@/lib/stores/plans-store";
import { SwipeStack } from "./swipe-stack";
import { CategoryImage } from "./category-image";
import { activityImage } from "@/lib/activity-image";
import { VenueVisual } from "./venue-visual";
import { PlaceDialog } from "./results/place-dialog";
import { Button } from "./ui/button";

const panel = "glass rounded-card p-5 space-y-3";
const link = "font-bold text-primary underline underline-offset-4";

async function request(id: string, action: string, fields: object = {}): Promise<Snapshot> {
  const storage = "discover:key:" + id;
  let secret = localStorage.getItem(storage);
  if (!secret && (action === "join" || action === "create")) {
    secret = crypto.randomUUID();
    localStorage.setItem(storage, secret);
  }
  const response = await fetch("/api/v1/discover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, action, secret: secret ?? undefined, ...fields }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Try again later.");
  return data;
}

function Meter({ value }: { value: number }) {
  return (
    <div className="completion" aria-hidden>
      <span style={{ width: value + "%" }} />
    </div>
  );
}

function Percentage({ value }: { value: number }) {
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = label.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    function count(time: number) {
      const progress = Math.min(1, Math.max(0, (time - start) / 650));
      if (element) element.textContent = Math.round(value * (1 - (1 - progress) ** 3)) + "%";
      if (progress < 1) frame = requestAnimationFrame(count);
    }
    frame = requestAnimationFrame(count);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span ref={label}>{value}%</span>;
}

function Details({ item, plan }: { item: Suggestion; plan: Plan }) {
  const when = describeWhen(item, plan.input.dateRange, plan.input.timezone);
  const destination =
    item.lat != null && item.lng != null
      ? item.lat + "," + item.lng
      : (item.venueName || item.title) + ", Philadelphia";
  return (
    <div className="space-y-2 text-sm">
      <p>
        {[item.venueName || plan.location.label, formatDistance(item.distanceMiles)]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <p>
        {when.days} {when.hours} · {describePrice(item, 1).perPerson}
      </p>
      <p>{item.fitReason}</p>
      {!item.verified && <p>Unverified · Confirm details before going.</p>}
      <div className="flex flex-wrap gap-4">
        <a
          className={link}
          target="_blank"
          rel="noreferrer"
          href={
            "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination)
          }
        >
          Directions
        </a>
        {item.url && /^https?:\/\//i.test(item.url) && (
          <a className={link} target="_blank" rel="noreferrer" href={item.url}>
            {item.startsAt ? "Event & tickets" : "Website & reservations"}
          </a>
        )}
      </div>
    </div>
  );
}

function Swipe({ item, plan }: { item: Suggestion; plan: Plan }) {
  const [open, flip] = useState(false);
  const Icon = CATEGORY_LOOKS[item.category].icon;
  const category = CATEGORY_LABELS[item.category];
  const face =
    "col-start-1 row-start-1 relative overflow-hidden rounded-card [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
  const locationLabel = [item.venueName || plan.location.label, formatDistance(item.distanceMiles)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      aria-label={item.title}
      className="relative touch-pan-y cursor-grab select-none active:cursor-grabbing [perspective:1200px]"
      onClick={(e) => {
        if ((e.target as Element).closest("a")) return;
        flip((value) => !value);
      }}
    >
      <div
        className="grid min-h-[clamp(20rem,48svh,26rem)] [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-500"
        style={{ transform: open ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <div
          aria-hidden={open}
          inert={open}
          className={face + " bg-emerald-950 text-white shadow-lg"}
        >
          <VenueVisual item={item} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.18),transparent_32%,rgba(0,0,0,0.15)_45%,rgba(0,0,0,0.94)_100%)]" />
          <div className="relative flex h-full flex-col items-start justify-between gap-28 p-5">
            <span className="inline-flex max-w-[55%] items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-xs font-bold">
              <Icon aria-hidden className="size-4" /> {category}
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl leading-tight font-extrabold text-white drop-shadow-md sm:text-3xl">
                {item.title}
              </h2>
              <p className="font-semibold">{locationLabel}</p>
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                <FlipHorizontal2 aria-hidden className="size-4" /> Tap to flip
              </span>
            </div>
          </div>
        </div>
        <div
          aria-hidden={!open}
          inert={!open}
          className={
            face +
            " flex flex-col justify-between gap-4 bg-white p-6 shadow-lg [transform:rotateY(180deg)]"
          }
        >
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-primary">
              <Icon aria-hidden className="size-5" /> {category}
            </span>
            <h2 className="text-2xl leading-tight font-extrabold">{item.title}</h2>
            <Details item={item} plan={plan} />
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-bold text-primary">
            <FlipHorizontal2 aria-hidden className="size-4" /> Tap to flip back
          </span>
        </div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-2 focus-visible:rounded-full focus-visible:bg-white focus-visible:px-4 focus-visible:py-2"
      >
        {open ? "Show activity visual" : "Show activity details"}
      </button>
    </article>
  );
}

export function Discover({
  plan,
  room,
  existing,
  restart,
}: {
  plan?: Plan;
  room?: string;
  existing?: Plan;
  restart?: () => void;
}) {
  function bucket(item: Suggestion) {
    return (
      plan?.input.preferences.eventTypes.find((type) =>
        EVENT_TYPE_CATEGORIES[type].includes(item.category),
      ) ?? item.category
    );
  }
  const after = useSearchParams().get("after");
  const [state, update] = useState<Snapshot>();
  const [error, report] = useState("");
  const [busy, working] = useState(false);
  const [name, rename] = useState("");
  const [hosting, host] = useState(false);
  const [deck, deal] = useState(() => {
    const previous: string[] = after
      ? JSON.parse(localStorage.getItem("discover:deck:" + after) || "[]")
      : [];
    const pool = plan?.items ?? [];
    return draw(
      pool,
      pool.filter((i) => previous.includes(i.id)),
      bucket,
    );
  });
  const [seen, remember] = useState<Suggestion[]>([]);
  const [votes, setVotes] = useState<boolean[]>(() =>
    room ? JSON.parse(localStorage.getItem("discover:votes:" + room) || "[]") : [],
  );
  const [placing, place] = useState<Suggestion>();
  const [saved, save] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("discover:saved:" + (room || plan?.id)) || "[]"),
  );
  const plans = usePlansStore((s) => s.plans);
  const order = usePlansStore((s) => s.order);
  const setTimeline = usePlansStore((s) => s.setTimeline);
  const closed = !!state?.results;

  function accept(next: Snapshot) {
    update((old) => (old && old.revision > next.revision ? old : next));
  }

  useEffect(() => {
    if (!room || closed) return;
    let active = true;
    async function poll(id: string) {
      try {
        const next = await request(id, "read");
        if (active) accept(next);
      } catch (err) {
        if (active) report(err instanceof Error ? err.message : "Could not refresh.");
      }
    }
    void poll(room);
    const timer = setInterval(() => {
      if (!document.hidden) void poll(room);
    }, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [room, closed]);

  async function run(task: () => Promise<void>) {
    working(true);
    report("");
    try {
      await task();
    } catch (err) {
      report(err instanceof Error ? err.message : "Please try again.");
    } finally {
      working(false);
    }
  }

  const source = plan ?? state?.plan;
  if (!source) return <p role="status">{error || "Opening your invitation…"}</p>;
  const cards = state?.plan.items ?? deck;
  const { dateRange, timezone } = source.input;
  const original = room && localStorage.getItem("discover:source:" + room);
  const nextPlan = original && plans[original] ? original : null;
  const target =
    existing ??
    (plan && plans[plan.id]) ??
    (nextPlan ? plans[nextPlan] : undefined) ??
    order
      .map((id) => plans[id])
      .find(
        (p) =>
          p &&
          p.input.timezone === timezone &&
          p.input.dateRange.start === dateRange.start &&
          p.input.dateRange.end === dateRange.end,
      ) ??
    source;
  const timeline =
    placing && !target.items.some((i) => i.id === placing.id)
      ? { ...target, items: [...target.items, placing] }
      : target;
  const current = cards[votes.length];
  const results =
    state?.results ??
    cards.filter((_, i) => votes[i]).map((item) => ({ item, names: [] as string[] }));
  const invite = location.origin + "/?round=" + room;
  const showName = hosting || (state && !state.joined && !closed);
  function choose(next: boolean[]) {
    setVotes(next);
    if (room) localStorage.setItem("discover:votes:" + room, JSON.stringify(next));
  }
  function share(text: string) {
    return run(async () => {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        report("Copied to clipboard.");
      }
    });
  }
  function again() {
    if (!plan) return;
    const history = [...seen, ...deck];
    const exhausted = plan.items.every((i) => history.some((h) => h.id === i.id));
    deal(draw(plan.items, history, bucket));
    remember(exhausted ? [] : history);
    choose([]);
    report("");
  }
  const archive = source.items.filter((i) => saved.includes(i.id));
  return (
    <section className="mx-auto max-w-lg space-y-4 pb-10 discovery">
      <header className="space-y-1 text-center">
        <h1 className="text-4xl font-extrabold">
          {closed ? "Group matches" : room ? "Discover with friends" : "Discover"}
        </h1>
        <p>
          {source.location.label} · {formatDateRange(dateRange)}{" "}
          {source.meta.fixtureData && "· Sample data"}
        </p>
        {plan && (
          <details className="mix-details">
            <summary>Your mix · {plan.input.preferences.eventTypes.length} selected</summary>
            <p>{plan.input.preferences.eventTypes.map((t) => EVENT_TYPE_LABELS[t]).join(" · ")}</p>
          </details>
        )}
        {restart && (
          <button className={link + " mr-4"} onClick={restart}>
            Change categories
          </button>
        )}
        {plan && (
          <Link
            className={link}
            href={existing ? "/?discover=1&edit=1&plan=" + existing.id : "/?discover=1&edit=1"}
          >
            Customize my cards
          </Link>
        )}
      </header>
      {error && (
        <p role="status" className={panel}>
          {error}
        </p>
      )}
      {state && (
        <div className={panel}>
          <div className="avatar-row" aria-hidden>
            {Array.from({ length: Math.min(8, state.total) }, (_, i) => (
              <span
                key={i}
                className={i < state.done ? "complete" : ""}
                style={{ animationDelay: i * 60 + "ms" }}
              >
                {i < state.done ? "✓" : <UserRound size={16} />}
              </span>
            ))}
            {state.total > 8 && <span>+{state.total - 8}</span>}
          </div>
          <Meter value={(100 * state.done) / state.total} />
          <p aria-live="polite" className="font-bold">
            {state.done} of {state.total} finished {closed && "· Round closed"}
          </p>
          {!closed && state.joined && (
            <>
              <p className="text-sm">
                Votes stay private until everyone finishes or the host ends the round. Anyone with
                the link can then see names and likes.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button disabled={busy} onClick={() => share(invite)}>
                  Share invite
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(invite);
                      report("Invite copied.");
                    })
                  }
                >
                  Copy link
                </Button>
                {state.host && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Close voting now? Only submitted ballots will count."))
                        void run(async () => accept(await request(room!, "end")));
                    }}
                  >
                    End round
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {plan && cards.length > 0 && !hosting && (
        <Button
          className="w-full"
          variant="outline"
          onClick={() => {
            host(true);
            report("");
          }}
        >
          <Users />
          Discover With Friends
        </Button>
      )}
      {state?.host && !closed && (
        <input
          readOnly
          aria-label="Invitation link"
          value={invite}
          className="w-full rounded-xl bg-white p-3 text-sm"
          onFocus={(e) => e.target.select()}
        />
      )}
      {showName ? (
        <form
          className={panel}
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              if (room) accept(await request(room, "join", { name }));
              else {
                const id = crypto.randomUUID();
                await request(id, "create", {
                  name,
                  plan: { ...source, items: cards, timeline: [] },
                });
                localStorage.setItem("discover:source:" + id, target.id);
                localStorage.setItem("discover:deck:" + id, JSON.stringify(cards.map((i) => i.id)));
                location.assign("/?round=" + id);
              }
            });
          }}
        >
          <p>
            Everyone gets the same {cards.length} cards. Anyone with the link can see names and
            likes after voting closes. Links last seven days.
          </p>
          <label className="block font-bold">
            Display name
            <input
              className="mt-2 block w-full rounded-xl border bg-white p-3"
              required
              maxLength={32}
              value={name}
              onChange={(e) => rename(e.target.value)}
              autoComplete="nickname"
            />
          </label>
          <Button type="submit" disabled={busy || !name.trim()}>
            {room ? "Join round" : "Create invite"}
          </Button>
          {hosting && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                host(false);
                report("");
              }}
            >
              Cancel
            </Button>
          )}
        </form>
      ) : !cards.length ? (
        <p>No matches yet. Try different dates or a wider budget.</p>
      ) : !closed && state?.submitted ? (
        <p className={panel}>Your votes are in. Return with this link to check results.</p>
      ) : !closed && current ? (
        <>
          <div className="flex items-center justify-between">
            <span aria-live="polite">
              {votes.length + 1} / {cards.length}
            </span>
            <Button
              variant="outline"
              disabled={!votes.length}
              onClick={() => choose(votes.slice(0, -1))}
            >
              <RotateCcw />
              Undo
            </Button>
          </div>
          <SwipeStack
            key={current.id}
            vote={(yes) => choose([...votes, yes])}
            behind={cards.slice(votes.length + 1, votes.length + 3).map((next) => (
              <CategoryImage key={next.id} type={activityImage(next)} />
            ))}
          >
            <Swipe plan={source} item={current} />
          </SwipeStack>
          <p className="text-center text-sm">Swipe left to pass or right to like. Tap to flip.</p>
        </>
      ) : room && !closed ? (
        <div className={panel}>
          <p>All cards reviewed. Submit to lock in your choices.</p>
          <Button
            disabled={busy}
            onClick={() => run(async () => accept(await request(room, "submit", { votes })))}
          >
            Submit votes
          </Button>
          <Button disabled={busy} variant="outline" onClick={() => choose(votes.slice(0, -1))}>
            Undo
          </Button>
        </div>
      ) : (
        <>
          {!room && <h2 className="text-2xl font-bold">Your likes · {results.length}</h2>}
          {closed && !state?.done && <p>No ballots were submitted.</p>}
          <div className="flex flex-wrap gap-2">
            {!room && (
              <Button variant="outline" onClick={() => choose(votes.slice(0, -1))}>
                Undo
              </Button>
            )}
            {(room || results.length > 0) && (
              <Button
                onClick={() =>
                  share(
                    room
                      ? invite
                      : results
                          .map(({ item }) => [item.title, item.url].filter(Boolean).join(" "))
                          .join("\n"),
                  )
                }
              >
                Share results
              </Button>
            )}
            {plan ? (
              <Button variant="outline" onClick={again}>
                Another round
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href={"/?discover=1&after=" + room + (nextPlan ? "&plan=" + nextPlan : "")}>
                  Start another round
                </Link>
              </Button>
            )}
            {plans[target.id] && (
              <Link className={link} href={"/?plan=" + target.id + "#timeline"}>
                View timeline
              </Link>
            )}
          </div>
          {results.map(({ item, names }, rank) => {
            const count = state?.done ?? 0;
            const score = count ? Math.round((names.length * 100) / count) : 0;
            const perfect = count > 0 && names.length === count;
            const liked = saved.includes(item.id);
            return (
              <article
                key={item.id}
                style={{ animationDelay: Math.min(rank * 65, 420) + "ms" }}
                className={panel + " match-row" + (perfect ? " unanimous" : "")}
              >
                <div className="match-photo">
                  <VenueVisual item={item} />
                </div>
                {count > 0 && <Meter value={score} />}
                {count > 0 && (
                  <p
                    className={
                      "font-bold " +
                      (score >= 80
                        ? "text-green-800"
                        : score >= 50
                          ? "text-amber-800"
                          : "text-red-800")
                    }
                  >
                    {perfect && "Perfect Match · "}
                    {names.length}/{count} interested · <Percentage value={score} />
                  </p>
                )}
                <details>
                  <summary className="cursor-pointer text-xl font-bold">{item.title}</summary>
                  {room && (
                    <div className="my-3 flex flex-wrap gap-2">
                      {!names.length && <p>No likes</p>}
                      {names.map((person, i) => (
                        <span
                          className="inline-flex items-center gap-2 rounded-full bg-white pr-3 font-semibold"
                          key={person}
                        >
                          <span
                            aria-hidden
                            className="grid size-8 place-items-center rounded-full bg-primary text-white"
                            style={{ animation: "pop-in .35s " + i * 45 + "ms backwards" }}
                          >
                            {person.slice(0, 1).toUpperCase()}
                          </span>
                          {person}
                        </span>
                      ))}
                    </div>
                  )}
                  <Details plan={source} item={item} />
                </details>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => place(item)}>
                    {target.timeline.some((e) => e.itemId === item.id)
                      ? "Edit time"
                      : "Add to timeline"}
                  </Button>
                  <Button
                    variant="outline"
                    aria-pressed={liked}
                    onClick={() => {
                      const next = liked
                        ? saved.filter((id) => id !== item.id)
                        : [...saved, item.id];
                      localStorage.setItem(
                        "discover:saved:" + (room || source.id),
                        JSON.stringify(next),
                      );
                      save(next);
                    }}
                  >
                    {liked ? "Saved" : "Save"}
                  </Button>
                </div>
              </article>
            );
          })}
        </>
      )}
      {archive.length > 0 && (
        <details className={panel}>
          <summary className="cursor-pointer font-bold">
            Saved on this device · {archive.length}
          </summary>
          {archive.map((item) => (
            <button className={"block " + link} key={item.id} onClick={() => place(item)}>
              {item.title}
            </button>
          ))}
        </details>
      )}
      {placing && (
        <PlaceDialog
          plan={timeline}
          item={placing}
          onClose={() => place(undefined)}
          onSave={(entry) => {
            setTimeline(timeline, putOnTimeline(timeline.timeline, entry));
            place(undefined);
          }}
          onRemove={() => {
            setTimeline(timeline, takeOffTimeline(timeline.timeline, placing.id));
            place(undefined);
          }}
        />
      )}
    </section>
  );
}
