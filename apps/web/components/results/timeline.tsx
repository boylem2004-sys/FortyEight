"use client";

import {
  farApart,
  formatDayLabel,
  formatStop,
  timelineDays,
  visibleHours,
  type Plan,
  type TimelineBlock,
} from "@fortyeight/core";
import { Car, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pixels per hour. */
const HOUR = 30;
const HEADER = 32;

const hourLabel = (hour: number) => {
  const h = hour % 24;
  return `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`;
};

interface Props {
  plan: Plan;
  onPick: (itemId: string) => void;
}

/** The weekend as a calendar: a column per day, and a block per pick. */
export function Timeline({ plan, onPick }: Props) {
  const days = timelineDays(plan);
  const blocks = days.flatMap((d) => d.blocks);
  const { timezone } = plan.input;

  if (blocks.length === 0) {
    return (
      <p className="flex gap-3 rounded-card border border-dashed border-border p-5 text-sm text-muted-foreground">
        <CalendarDays aria-hidden className="size-5 shrink-0" />
        Nothing here yet. Tap something you like, set when you&apos;ll go, and it lands on your
        weekend.
      </p>
    );
  }

  const { from, to } = visibleHours(blocks);
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const height = (to - from) * HOUR;
  const warnings = days.flatMap((d) => farApart(d.blocks));

  return (
    <div className="flex flex-col gap-3">
      <div
        className="overflow-x-auto rounded-card bg-card p-3"
        // Lets keyboard users scroll it sideways when there are many days.
        tabIndex={days.length > 3 ? 0 : undefined}
        role={days.length > 3 ? "region" : undefined}
        aria-label={days.length > 3 ? "Weekend calendar" : undefined}
      >
        <div className="flex">
          <div
            aria-hidden
            className="sticky left-0 z-20 w-11 shrink-0 bg-card text-[11px] text-muted-foreground"
            style={{ height: height + HEADER + 8 }}
          >
            {hours
              .filter((h) => (h - from) % 2 === 0)
              .map((h) => (
                <span
                  key={h}
                  className="absolute right-2 -translate-y-1/2 whitespace-nowrap"
                  style={{ top: HEADER + (h - from) * HOUR }}
                >
                  {hourLabel(h)}
                </span>
              ))}
          </div>
          <ul className="flex min-w-0 flex-1">
            {days.map((day) => (
              <li
                key={day.date}
                className={cn("min-w-0 flex-1 px-0.5", days.length > 3 && "min-w-24")}
              >
                <h3
                  className="truncate text-center text-xs font-semibold"
                  style={{ height: HEADER }}
                >
                  {formatDayLabel(day.date)}
                </h3>
                <div className="relative" style={{ height }}>
                  {hours.map((h) => (
                    <div
                      key={h}
                      aria-hidden
                      className="absolute inset-x-0 border-t border-border/60"
                      style={{ top: (h - from) * HOUR }}
                    />
                  ))}
                  <ul>
                    {day.blocks.map((block) => (
                      <li key={block.item.id}>
                        <Block
                          block={block}
                          from={from}
                          when={formatStop(block.entry, day.date, timezone)}
                          onPick={() => onPick(block.item.id)}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {blocks.some((b) => b.overlaps.length > 0) && (
        <p className="flex items-center gap-2 text-sm text-highlight">
          <span aria-hidden className="size-3 shrink-0 rounded-sm bg-highlight" />
          Orange means two picks overlap.
        </p>
      )}
      {warnings.map((w) => (
        <p key={`${w.from}-${w.to}`} className="flex gap-2 rounded-2xl bg-card p-3 text-sm">
          <Car aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-semibold">Far apart.</span> {w.from} and {w.to} are {w.miles}{" "}
            miles apart, with {w.gap === 0 ? "no time" : `${w.gap} minutes`} between them.
          </span>
        </p>
      ))}
    </div>
  );
}

function Block({
  block,
  from,
  when,
  onPick,
}: {
  block: TimelineBlock;
  from: number;
  when: string;
  onPick: () => void;
}) {
  const px = (minutes: number) => (minutes / 60) * HOUR;
  const label = [
    block.item.title,
    when,
    block.estimated && "estimated times",
    block.overlapsWith.length > 0 && `overlaps with ${block.overlapsWith.join(" and ")}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      onClick={onPick}
      aria-label={`${label}. Change or remove.`}
      title={`${block.item.title}\n${when}`}
      className="absolute overflow-hidden rounded-lg border border-card bg-primary px-1.5 py-0.5 text-left text-[11px] leading-tight text-primary-foreground hover:brightness-110 focus-visible:z-10"
      style={{
        top: px(block.start - from * 60),
        height: Math.max(px(block.end - block.start), 15),
        left: `${(block.lane / block.lanes) * 100}%`,
        width: `${100 / block.lanes}%`,
      }}
    >
      {block.overlaps.map((o) => (
        <span
          key={o.start}
          aria-hidden
          data-overlap
          className="absolute inset-x-0 bg-highlight"
          style={{ top: px(o.start - block.start), height: px(o.end - o.start) }}
        />
      ))}
      <span
        className={cn(
          "relative line-clamp-3 font-semibold [overflow-wrap:anywhere]",
          block.overlaps[0]?.start === block.start && "text-background",
        )}
      >
        {block.item.title}
      </span>
      {block.estimated && block.end - block.start >= 90 && (
        <span
          className={cn(
            "relative block",
            block.overlaps[0]?.start === block.start && "text-background",
          )}
        >
          est.
        </span>
      )}
    </button>
  );
}
