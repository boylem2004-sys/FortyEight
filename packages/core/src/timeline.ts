import {
  formatClock,
  formatDateRange,
  formatDayLabel,
  isMultiDay,
  listDates,
  localDateOf,
  zonedTimeToUtc,
  type DateRange,
  type IsoDate,
} from "./dates";
import { haversineMiles, roundMiles } from "./geo";
import type { Category } from "./schemas/enums";
import type { Plan, PlanRequest, TimelineEntry } from "./schemas/plan";
import type { Suggestion } from "./schemas/suggestion";

const MS_PER_MINUTE = 60_000;

/** The sliders move in steps of this many minutes. */
export const TIMELINE_STEP = 15;
/** Shortest stop a person can put on the timeline, in minutes. */
export const MIN_STOP = 30;

/* ------------------------------------------------------------------ */
/* Assumed times                                                      */
/* ------------------------------------------------------------------ */

interface TypicalTimes {
  /** Usual hours on a local clock. Past 24 is after midnight, so 26 is 2 AM. */
  open: number;
  close: number;
  /** How long an event of this kind runs when no end is listed, in minutes. */
  length: number;
  /** Where a new block starts out: a normal arrival time, and how long people stay. */
  arrive: number;
  stay: number;
}

const typical = (
  open: number,
  close: number,
  length: number,
  arrive: number,
  stay: number,
): TypicalTimes => ({ open, close, length, arrive, stay });

/**
 * Stand-ins until we have real hours (Phase 4). Anything that uses one of
 * these is marked "estimated" on screen.
 */
const TYPICAL_TIMES: Record<Category, TypicalTimes> = {
  concert: typical(19, 23, 180, 19, 180),
  sports: typical(12, 22, 180, 19, 180),
  movie: typical(12, 23, 150, 19, 150),
  theater: typical(14, 23, 150, 19.5, 150),
  comedy: typical(19, 23, 120, 20, 120),
  festival: typical(11, 20, 240, 13, 120),
  market: typical(9, 17, 240, 10, 90),
  bar: typical(16, 26, 180, 20, 120),
  restaurant: typical(11, 22, 120, 18.5, 90),
  nightlife: typical(21, 26, 240, 22, 180),
  outdoors: typical(8, 17, 120, 10, 120),
  class: typical(10, 20, 120, 11, 90),
  attraction: typical(10, 17, 120, 13, 120),
  other: typical(10, 20, 120, 14, 120),
};

const clock = (hours: number) =>
  `${Math.floor(hours)}:${String(Math.round((hours % 1) * 60)).padStart(2, "0")}`;

/* ------------------------------------------------------------------ */
/* When a pick can go on the timeline                                 */
/* ------------------------------------------------------------------ */

/** One stretch a pick is on or open. A block for it has to stay inside. */
export interface TimeWindow {
  /** The day it belongs to. A bar open until 2 AM is all one evening. */
  date: IsoDate;
  startsAt: string;
  endsAt: string;
  /** True when either end is our guess. */
  estimated: boolean;
}

const plusMinutes = (instant: string, minutes: number) =>
  new Date(Date.parse(instant) + minutes * MS_PER_MINUTE).toISOString();

const iso = (instant: string) => new Date(instant).toISOString();

/** Every stretch a pick could fill during the plan: one for an event, one a day for a place. */
export function timeWindows(item: Suggestion, range: DateRange, timezone: string): TimeWindow[] {
  const { open, close, length } = TYPICAL_TIMES[item.category];
  const typicalDay = (date: IsoDate): TimeWindow => ({
    date,
    startsAt: zonedTimeToUtc(date, clock(open), timezone),
    endsAt: zonedTimeToUtc(date, clock(close), timezone),
    estimated: true,
  });

  if (item.startsAt === null) return listDates(range).map(typicalDay);

  const first = localDateOf(item.startsAt, timezone);
  if (isMultiDay(item, timezone)) {
    // We know the days but not each day's hours.
    const last = localDateOf(item.endsAt!, timezone);
    return listDates(range)
      .filter((date) => date >= first && date <= last)
      .map(typicalDay);
  }
  if (item.allDay) return [typicalDay(first)];

  return [
    {
      date: first,
      startsAt: iso(item.startsAt),
      endsAt: item.endsAt ? iso(item.endsAt) : plusMinutes(item.startsAt, length),
      estimated: !item.endsAt,
    },
  ];
}

/**
 * The day and time lines on a card. Every option gets both. Times we assumed
 * say so, with "about".
 */
export function describeWhen(
  item: Suggestion,
  range: DateRange,
  timezone: string,
): { days: string; hours: string | null } {
  const windows = timeWindows(item, range, timezone);
  const first = windows[0];
  const last = windows.at(-1);
  if (!first || !last) {
    // Runs on days outside the plan.
    const start = localDateOf(item.startsAt!, timezone);
    const end = item.endsAt ? localDateOf(item.endsAt, timezone) : start;
    return { days: formatDateRange({ start, end }), hours: null };
  }
  const days =
    first === last
      ? formatDayLabel(first.date)
      : formatDateRange({ start: first.date, end: last.date });
  const from = formatClock(first.startsAt, timezone);
  const to = formatClock(first.endsAt, timezone);
  if (!first.estimated) return { days, hours: `${from} to ${to}` };
  const startIsReal =
    item.startsAt !== null &&
    !item.allDay &&
    Date.parse(item.startsAt) === Date.parse(first.startsAt);
  return {
    days,
    hours: startIsReal ? `${from} to about ${to}` : `About ${from} to ${to}. Check hours.`,
  };
}

/** Which of a pick's windows a block sits in. null when it is in none. */
export function windowFor(
  entry: Pick<TimelineEntry, "startsAt" | "endsAt">,
  windows: TimeWindow[],
): TimeWindow | null {
  const start = Date.parse(entry.startsAt);
  const end = Date.parse(entry.endsAt);
  return (
    windows.find((w) => start >= Date.parse(w.startsAt) && end <= Date.parse(w.endsAt)) ?? null
  );
}

/* ------------------------------------------------------------------ */
/* Placing a block. Minutes count from the window's start.            */
/* ------------------------------------------------------------------ */

export interface Placement {
  start: number;
  end: number;
}

export function windowMinutes(window: TimeWindow): number {
  return Math.round((Date.parse(window.endsAt) - Date.parse(window.startsAt)) / MS_PER_MINUTE);
}

/** Where a new block starts out: the whole event, or a normal visit to a place. */
export function defaultPlacement(
  item: Suggestion,
  window: TimeWindow,
  timezone: string,
): Placement {
  const total = windowMinutes(window);
  const { arrive, stay } = TYPICAL_TIMES[item.category];
  const isShow = item.startsAt !== null && !isMultiDay(item, timezone) && !item.allDay;
  // A show with a time is one sitting. A long market or festival is come and go.
  if (total <= stay || (isShow && total <= 240)) return { start: 0, end: total };
  const arriveAt = Date.parse(zonedTimeToUtc(window.date, clock(arrive), timezone));
  const wanted = Math.round((arriveAt - Date.parse(window.startsAt)) / MS_PER_MINUTE);
  const onStep = Math.round(wanted / TIMELINE_STEP) * TIMELINE_STEP;
  const start = Math.max(0, Math.min(onStep, total - stay));
  return { start, end: start + stay };
}

/**
 * Moves one end of a block. It never leaves the window, and pushes the other
 * end along when the two get closer than the shortest stop.
 */
export function movePlacement(
  placement: Placement,
  edge: "start" | "end",
  minutes: number,
  total: number,
): Placement {
  const shortest = Math.min(MIN_STOP, total);
  if (edge === "start") {
    const start = Math.max(0, Math.min(minutes, total - shortest));
    return { start, end: Math.max(placement.end, start + shortest) };
  }
  const end = Math.min(total, Math.max(minutes, shortest));
  return { start: Math.min(placement.start, end - shortest), end };
}

export function entryFromPlacement(
  itemId: string,
  window: TimeWindow,
  { start, end }: Placement,
): TimelineEntry {
  return {
    itemId,
    startsAt: plusMinutes(window.startsAt, start),
    endsAt: plusMinutes(window.startsAt, end),
  };
}

export function placementFromEntry(entry: TimelineEntry, window: TimeWindow): Placement {
  const from = Date.parse(window.startsAt);
  return {
    start: Math.round((Date.parse(entry.startsAt) - from) / MS_PER_MINUTE),
    end: Math.round((Date.parse(entry.endsAt) - from) / MS_PER_MINUTE),
  };
}

/** Adds a pick, or moves it when it is already there. In time order. */
export function putOnTimeline(timeline: TimelineEntry[], entry: TimelineEntry): TimelineEntry[] {
  return [...timeline.filter((e) => e.itemId !== entry.itemId), entry].sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  );
}

export function takeOffTimeline(timeline: TimelineEntry[], itemId: string): TimelineEntry[] {
  return timeline.filter((e) => e.itemId !== itemId);
}

/**
 * Keeps it the same plan when someone changes an answer but not the dates: the
 * id stays, so saving updates the saved copy, and so does the timeline. Picks
 * missing from the new results come along too. Other dates make a new plan.
 */
export function carryPlan(from: Plan | undefined, to: Plan): Plan {
  if (!from) return to;
  const a = from.input.dateRange;
  const b = to.input.dateRange;
  if (a.start !== b.start || a.end !== b.end) return to;
  const known = new Set(to.items.map((i) => i.id));
  const planned = new Set(from.timeline.map((e) => e.itemId));
  const missing = from.items.filter((i) => planned.has(i.id) && !known.has(i.id));
  return { ...to, id: from.id, items: [...to.items, ...missing], timeline: from.timeline };
}

/* ------------------------------------------------------------------ */
/* Drawing the weekend                                                */
/* ------------------------------------------------------------------ */

export interface TimelineBlock {
  entry: TimelineEntry;
  item: Suggestion;
  date: IsoDate;
  estimated: boolean;
  /** Minutes since midnight on `date`. Can pass 1440 for a late night. */
  start: number;
  end: number;
  /** Side-by-side column when blocks overlap, out of `lanes`. */
  lane: number;
  lanes: number;
  /** Stretches another block also covers, in the same minutes. */
  overlaps: Placement[];
  overlapsWith: string[];
}

/** Minutes since midnight on `date`, by the clock on the wall. */
function minutesInto(date: IsoDate, instant: string, timezone: string): number {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(instant));
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m + (localDateOf(instant, timezone) > date ? 1440 : 0);
}

/** Before this hour still counts as the night before. */
const DAY_STARTS_AT = 4;

function layOut(blocks: TimelineBlock[]) {
  blocks.sort((a, b) => a.start - b.start || b.end - a.end);
  let cluster: TimelineBlock[] = [];
  let laneEnds: number[] = [];
  const close = () => {
    for (const block of cluster) block.lanes = laneEnds.length;
    cluster = [];
    laneEnds = [];
  };
  for (const block of blocks) {
    if (cluster.length > 0 && block.start >= Math.max(...laneEnds)) close();
    const free = laneEnds.findIndex((end) => end <= block.start);
    block.lane = free === -1 ? laneEnds.length : free;
    laneEnds[block.lane] = block.end;
    cluster.push(block);
  }
  close();
  for (const block of blocks) {
    const shared = blocks
      .filter((o) => o !== block && o.start < block.end && o.end > block.start)
      .map((o) => ({
        title: o.item.title,
        start: Math.max(o.start, block.start),
        end: Math.min(o.end, block.end),
      }))
      .sort((a, b) => a.start - b.start);
    block.overlapsWith = shared.map((s) => s.title);
    for (const { start, end } of shared) {
      const last = block.overlaps.at(-1);
      if (last && start <= last.end) last.end = Math.max(last.end, end);
      else block.overlaps.push({ start, end });
    }
  }
}

/** The parts of a plan the calendar needs. Also works before there is a plan. */
export interface TimelineSource {
  input: Pick<PlanRequest, "dateRange" | "timezone">;
  items: Suggestion[];
  timeline: TimelineEntry[];
}

/** The plan's timeline as blocks, one list per day of the plan. */
export function timelineDays(plan: TimelineSource): { date: IsoDate; blocks: TimelineBlock[] }[] {
  const { dateRange, timezone } = plan.input;
  const byId = new Map(plan.items.map((i) => [i.id, i]));
  const blocks = plan.timeline.flatMap((entry): TimelineBlock[] => {
    const item = byId.get(entry.itemId);
    if (!item) return [];
    const window = windowFor(entry, timeWindows(item, dateRange, timezone));
    const date =
      window?.date ??
      localDateOf(
        new Date(Date.parse(entry.startsAt) - DAY_STARTS_AT * 60 * MS_PER_MINUTE),
        timezone,
      );
    const start = minutesInto(date, entry.startsAt, timezone);
    return [
      {
        entry,
        item,
        date,
        estimated: window?.estimated ?? true,
        start,
        // By length, so a clock change can't turn a block inside out.
        end:
          start +
          Math.round((Date.parse(entry.endsAt) - Date.parse(entry.startsAt)) / MS_PER_MINUTE),
        lane: 0,
        lanes: 1,
        overlaps: [],
        overlapsWith: [],
      },
    ];
  });
  return listDates(dateRange).map((date) => {
    const today = blocks.filter((b) => b.date === date);
    layOut(today);
    return { date, blocks: today };
  });
}

/** A stretch on one day of the drawing, in minutes since midnight. */
export interface TimelinePreview extends Placement {
  date: IsoDate;
}

/** All the time an option could fill, one stretch per day, to show before it is added. */
export function previewOnTimeline(
  item: Suggestion,
  range: DateRange,
  timezone: string,
): TimelinePreview[] {
  return timeWindows(item, range, timezone).map((w) => {
    const start = minutesInto(w.date, w.startsAt, timezone);
    return { date: w.date, start, end: start + windowMinutes(w) };
  });
}

/** Miles apart, in a straight line, that is worth a warning. */
export const FAR_APART_MILES = 5;
/** With at least this many minutes between two stops, the distance is no problem. */
export const ENOUGH_TRAVEL_TIME = 60;

export interface FarApart {
  from: string;
  to: string;
  miles: number;
  /** Minutes between leaving one and arriving at the next. */
  gap: number;
}

/** Back-to-back picks that are far from each other with little time between. */
export function farApart(blocks: TimelineBlock[]): FarApart[] {
  const inOrder = [...blocks].sort((a, b) => a.start - b.start);
  return inOrder.slice(1).flatMap((next, i): FarApart[] => {
    const previous = inOrder[i]!;
    const gap = next.start - previous.end;
    // An overlap has its own warning.
    if (gap < 0 || gap >= ENOUGH_TRAVEL_TIME) return [];
    const a = previous.item;
    const b = next.item;
    if (a.lat === null || a.lng === null || b.lat === null || b.lng === null) return [];
    const miles = roundMiles(
      haversineMiles({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng }),
    );
    return miles >= FAR_APART_MILES ? [{ from: a.title, to: b.title, miles, gap }] : [];
  });
}

/** "Sat, Nov 14, 7:00 PM to 10:00 PM". */
export function formatStop(
  entry: Pick<TimelineEntry, "startsAt" | "endsAt">,
  date: IsoDate,
  timezone: string,
): string {
  return `${formatDayLabel(date)}, ${formatClock(entry.startsAt, timezone)} to ${formatClock(entry.endsAt, timezone)}`;
}

/** The hours to draw: 10 AM to 10 PM, stretched to fit every block. */
export function visibleHours(blocks: Placement[]): { from: number; to: number } {
  return {
    from: Math.min(10, ...blocks.map((b) => Math.floor(b.start / 60))),
    to: Math.max(22, ...blocks.map((b) => Math.ceil(b.end / 60))),
  };
}
