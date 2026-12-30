"use client";

import {
  EVENT_TYPE_LABELS, EVENT_TYPE_CATEGORIES, CATEGORY_LABELS, describePrice, describeWhen, firstSentence, formatDistance,
  formatDateRange, putOnTimeline, takeOffTimeline, type Plan, type Suggestion,
} from "@fortyeight/core";
import { Heart, RotateCcw, X, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_LOOKS } from "@/lib/activity-icons";
import { draw, type Snapshot } from "@/lib/discovery";
import { usePlansStore } from "@/lib/stores/plans-store";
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
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, action, secret: secret ?? undefined, ...fields }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Try again later.");
  return data;
}

function Details({ item, plan }: { item: Suggestion; plan: Plan }) {
  const when = describeWhen(item, plan.input.dateRange, plan.input.timezone);
  const destination = item.lat != null && item.lng != null
    ? item.lat + "," + item.lng : (item.venueName || item.title) + ", Philadelphia";
  return <div className="space-y-2 text-sm">
    <p>{[item.venueName || plan.location.label, formatDistance(item.distanceMiles)].filter(Boolean).join(" · ")}</p>
    <p>{when.days} {when.hours} · {describePrice(item, 1).perPerson}</p>
    <p>{item.fitReason}</p>
    {!item.verified && <p>Unverified · Confirm details before going.</p>}
    <div className="flex flex-wrap gap-4">
      <a className={link} target="_blank" rel="noreferrer"
        href={"https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination)}>Directions</a>
      {item.url && /^https?:\/\//i.test(item.url) &&
        <a className={link} target="_blank" rel="noreferrer" href={item.url}>
          {item.startsAt ? "Event & tickets" : "Website & reservations"}
        </a>}
    </div>
  </div>;
}

function Swipe({ item, plan, vote }: { item: Suggestion; plan: Plan; vote: (yes: boolean) => void }) {
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const [offset, drag] = useState(0);
  const [open, expand] = useState(false);
  const [broken, fail] = useState(false);
  const Icon = CATEGORY_LOOKS[item.category].icon;
  const when = describeWhen(item, plan.input.dateRange, plan.input.timezone);
  return <div className="overflow-hidden rounded-card glass">
    <button type="button" aria-expanded={open}
      className="block w-full touch-pan-y cursor-grab text-left select-none active:cursor-grabbing"
      style={{ transform: "translateX(" + offset + "px) rotate(" + offset / 24 + "deg)" }}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        moved.current = false;
        start.current = e.clientX;
      }}
      onPointerMove={e => {
        if (start.current === null || !e.isPrimary) return;
        const dx = e.clientX - start.current;
        if (Math.abs(dx) > 8) moved.current = true;
        drag(dx);
      }}
      onPointerCancel={() => { start.current = null; drag(0); }}
      onPointerUp={e => {
        if (start.current === null || !e.isPrimary) return;
        const dx = e.clientX - start.current;
        start.current = null;
        drag(0);
        if (Math.abs(dx) >= 70) { moved.current = true; vote(dx > 0); }
      }}
      onClick={e => { if (!moved.current || !e.detail) expand(!open); }}>
      <span className="relative grid h-44 place-items-center overflow-hidden bg-gradient-to-br from-primary to-teal-700 text-primary-foreground sm:h-56">
        {item.imageUrl?.startsWith("https://") && !broken ?
          // eslint-disable-next-line @next/next/no-img-element
          <img className="absolute inset-0 size-full object-cover" alt="" draggable={false}
            referrerPolicy="no-referrer" src={item.imageUrl} onError={() => fail(true)} /> :
          <Icon className="size-20" aria-hidden />}
        <span className="absolute bottom-4 left-4 rounded-full bg-black/75 px-4 py-1 text-sm font-bold text-white">
          {Math.abs(offset) > 20 ? offset > 0 ? "Interested" : "Pass" : CATEGORY_LABELS[item.category]}
        </span>
      </span>
      <span className="block space-y-2 p-5">
        <span className="block text-3xl leading-tight font-extrabold">{item.title}</span>
        <span className="block">{[item.venueName || plan.location.label, formatDistance(item.distanceMiles)].filter(Boolean).join(" · ")}</span>
        <span className="block font-semibold">{when.days} {when.hours} · {describePrice(item, 1).perPerson}</span>
        {item.fitReason && !open && <span className="block">{firstSentence(item.fitReason)}</span>}
        <span className={link}>{open ? "Less info" : "View details"}</span>
      </span>
    </button>
    {open && <div className="px-5 pb-5"><Details item={item} plan={plan} /></div>}
  </div>;
}

export function Discover({ plan, room, existing, restart }: {
  plan?: Plan;
  room?: string;
  existing?: Plan;
  restart?: () => void;
}) {
  function bucket(item: Suggestion) {
    return plan?.input.preferences.eventTypes.find(type =>
      EVENT_TYPE_CATEGORIES[type].includes(item.category)) ?? item.category;
  }
  const after = useSearchParams().get("after");
  const [state, update] = useState<Snapshot>();
  const [error, report] = useState("");
  const [busy, working] = useState(false);
  const [name, rename] = useState("");
  const [hosting, host] = useState(false);
  const [deck, deal] = useState(() => {
    const previous: string[] = after ? JSON.parse(localStorage.getItem("discover:deck:" + after) || "[]") : [];
    const pool = plan?.items ?? [];
    return draw(pool, pool.filter(i => previous.includes(i.id)), bucket);
  });
  const [seen, remember] = useState<Suggestion[]>([]);
  const [votes, setVotes] = useState<boolean[]>(() =>
    room ? JSON.parse(localStorage.getItem("discover:votes:" + room) || "[]") : []);
  const [placing, place] = useState<Suggestion>();
  const [saved, save] = useState<string[]>(() => JSON.parse(localStorage.getItem("discover:saved:" + (room || plan?.id)) || "[]"));
  const plans = usePlansStore(s => s.plans);
  const order = usePlansStore(s => s.order);
  const setTimeline = usePlansStore(s => s.setTimeline);
  const closed = !!state?.results;

  function accept(next: Snapshot) {
    update(old => old && old.revision > next.revision ? old : next);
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
    const timer = setInterval(() => { if (!document.hidden) void poll(room); }, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [room, closed]);

  async function run(task: () => Promise<void>) {
    working(true);
    report("");
    try { await task(); }
    catch (err) { report(err instanceof Error ? err.message : "Please try again."); }
    finally { working(false); }
  }

  const source = plan ?? state?.plan;
  if (!source) return <p role="status">{error || "Opening your invitation…"}</p>;
  const cards = state?.plan.items ?? deck;
  const { dateRange, timezone } = source.input;
  const original = room && localStorage.getItem("discover:source:" + room);
  const nextPlan = original && plans[original] ? original : null;
  const target = existing ?? (plan && (plans[plan.id] ?? plan)) ?? (nextPlan ? plans[nextPlan] : undefined) ?? order.map(id => plans[id]).find(p => p && p.input.timezone === timezone &&
    p.input.dateRange.start === dateRange.start && p.input.dateRange.end === dateRange.end) ?? source;
  const timeline = placing && !target.items.some(i => i.id === placing.id)
    ? { ...target, items: [...target.items, placing] } : target;
  const current = cards[votes.length];
  const results = state?.results ?? cards.filter((_, i) => votes[i]).map(item => ({ item, names: [] as string[] }));
  const invite = location.origin + "/?round=" + room;
  const showName = hosting || (state && !state.joined && !closed);
  function choose(next: boolean[]) {
    setVotes(next);
    if (room) localStorage.setItem("discover:votes:" + room, JSON.stringify(next));
  }
  function share(text: string) {
    return run(async () => {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); report("Copied to clipboard."); }
    });
  }
  function again() {
    if (!plan) return;
    const history = [...seen, ...deck];
    const exhausted = plan.items.every(i => history.some(h => h.id === i.id));
    deal(draw(plan.items, history, bucket));
    remember(exhausted ? [] : history);
    choose([]);
    report("");
  }
  const archive = source.items.filter(i => saved.includes(i.id));
  return <section className="mx-auto max-w-lg space-y-4 pb-10">
    <header className="space-y-1 text-center">
      <h1 className="text-4xl font-extrabold">{closed ? "Group matches" : room ? "Discover with friends" : "Discover"}</h1>
      <p>{source.location.label} · {formatDateRange(dateRange)} {source.meta.fixtureData && "· Sample data"}</p>
      {plan && <p className="text-sm">{plan.input.preferences.eventTypes.map(t => EVENT_TYPE_LABELS[t]).join(" · ")}</p>}
      {restart && <button className={link + " mr-4"} onClick={restart}>Change categories</button>}
      {plan && <Link className={link} href={existing ? "/?discover=1&edit=1&plan=" + existing.id : "/?discover=1&edit=1"}>Customize my cards</Link>}
    </header>
    {error && <p role="status" className={panel}>{error}</p>}
    {state && <div className={panel}>
      <p aria-live="polite" className="font-bold">{state.done} of {state.total} finished {closed && "· Round closed"}</p>
      {!closed && state.joined && <>
        <p className="text-sm">Votes stay private until everyone finishes or the host ends the round. Anyone with the link can then see names and likes.</p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy} onClick={() => share(invite)}>Share invite</Button>
          {state.host && <Button variant="outline" disabled={busy} onClick={() => {
            if (confirm("Close voting now? Only submitted ballots will count.")) void run(async () => accept(await request(room!, "end")));
          }}>End round</Button>}
        </div>
      </>}
    </div>}
    {plan && cards.length > 0 && !hosting &&
      <Button className="w-full" variant="outline" onClick={() => host(true)}><Users />Discover With Friends</Button>}
    {state?.host && !closed && <input readOnly aria-label="Invitation link" value={invite}
      className="w-full rounded-xl bg-white p-3 text-sm" onFocus={e => e.target.select()} />}
    {showName ? <form className={panel} onSubmit={e => {
      e.preventDefault();
      void run(async () => {
        if (room) accept(await request(room, "join", { name }));
        else {
          const id = crypto.randomUUID();
          await request(id, "create", { name, plan: { ...source, items: cards, timeline: [] } });
          localStorage.setItem("discover:source:" + id, target.id);
          localStorage.setItem("discover:deck:" + id, JSON.stringify(cards.map(i => i.id)));
          location.assign("/?round=" + id);
        }
      });
    }}>
      <p>Everyone gets the same {cards.length} cards. Anyone with the link can see names and likes after voting closes. Links last seven days.</p>
      <label className="block font-bold">Display name
        <input className="mt-2 block w-full rounded-xl border bg-white p-3" required maxLength={32}
          value={name} onChange={e => rename(e.target.value)} autoComplete="nickname" />
      </label>
      <Button type="submit" disabled={busy || !name.trim()}>{room ? "Join round" : "Create invite"}</Button>
      {hosting && <Button type="button" variant="outline" onClick={() => host(false)}>Cancel</Button>}
    </form> : !cards.length ? <p>No matches yet. Try different dates or a wider budget.</p> :
      !closed && state?.submitted ? <p className={panel}>Your votes are in. Return with this link to check results.</p> :
      !closed && current ? <>
        <div className="flex items-center justify-between">
          <span aria-live="polite">{votes.length + 1} / {cards.length}</span>
          <Button variant="outline" disabled={!votes.length} onClick={() => choose(votes.slice(0, -1))}><RotateCcw />Undo</Button>
        </div>
        <Swipe key={current.id} plan={source} item={current} vote={yes => choose([...votes, yes])} />
        <div className="grid grid-cols-2 gap-3 [&_button]:px-2">
          <Button variant="outline" onClick={() => choose([...votes, false])}><X />Pass</Button>
          <Button onClick={() => choose([...votes, true])}><Heart />Interested</Button>
        </div>
        <p className="text-center text-sm">Swipe left to pass or right to like. Tap for details.</p>
      </> : room && !closed ? <div className={panel}>
        <p>All cards reviewed. Submit to lock in your choices.</p>
        <Button disabled={busy} onClick={() => run(async () => accept(await request(room, "submit", { votes })))}>Submit votes</Button>
        <Button disabled={busy} variant="outline" onClick={() => choose(votes.slice(0, -1))}>Undo</Button>
      </div> : <>
        {!room && <h2 className="text-2xl font-bold">Your likes · {results.length}</h2>}
        {closed && !state?.done && <p>No ballots were submitted.</p>}
        <div className="flex flex-wrap gap-2">
          {!room && <Button variant="outline" onClick={() => choose(votes.slice(0, -1))}>Undo</Button>}
          {(room || results.length > 0) && <Button onClick={() => share(room ? invite :
            results.map(({ item }) => [item.title, item.url].filter(Boolean).join(" ")).join("\n"))}>Share results</Button>}
          {plan ? <Button variant="outline" onClick={again}>Another round</Button> :
            <Button asChild variant="outline"><Link href={"/?discover=1&after=" + room + (nextPlan ? "&plan=" + nextPlan : "")}>Start another round</Link></Button>}
          {plans[target.id] && <Link className={link} href={"/?plan=" + target.id + "#timeline"}>View timeline</Link>}
        </div>
        {results.map(({ item, names }) => {
          const count = state?.done ?? 0;
          const score = count ? Math.round(names.length * 100 / count) : 0;
          const perfect = count > 0 && names.length === count;
          const liked = saved.includes(item.id);
          return <article key={item.id} className={panel + (perfect ? " ring-2 ring-green-700" : "")}>
            {count > 0 && <p className={"font-bold " + (score >= 80 ? "text-green-800" : score >= 50 ? "text-amber-800" : "text-red-800")}>
              {perfect && "Perfect Match · "}{names.length}/{count} interested · {score}%
            </p>}
            <details>
              <summary className="cursor-pointer text-xl font-bold">{item.title}</summary>
              {room && <p className="my-2 font-semibold">{names.join(", ") || "No likes"}</p>}
              <Details plan={source} item={item} />
            </details>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => place(item)}>{target.timeline.some(e => e.itemId === item.id) ? "Edit time" : "Add to timeline"}</Button>
              <Button variant="outline" aria-pressed={liked} onClick={() => {
                const next = liked ? saved.filter(id => id !== item.id) : [...saved, item.id];
                localStorage.setItem("discover:saved:" + (room || source.id), JSON.stringify(next));
                save(next);
              }}>{liked ? "Saved" : "Save"}</Button>
            </div>
          </article>;
        })}
      </>}
    {archive.length > 0 && <details className={panel}>
      <summary className="cursor-pointer font-bold">Saved on this device · {archive.length}</summary>
      {archive.map(item => <button className={"block " + link} key={item.id} onClick={() => place(item)}>{item.title}</button>)}
    </details>}
    {placing && <PlaceDialog plan={timeline} item={placing} onClose={() => place(undefined)}
      onSave={entry => { setTimeline(timeline, putOnTimeline(timeline.timeline, entry)); place(undefined); }}
      onRemove={() => { setTimeline(timeline, takeOffTimeline(timeline.timeline, placing.id)); place(undefined); }} />}
  </section>;
}
