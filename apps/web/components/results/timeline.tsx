"use client";

import {
  farApart,
  formatDayLabel,
  formatStop,
  previewOnTimeline,
  timelineDays,
  visibleHours,
  type Suggestion,
  type TimelineBlock,
  type TimelinePreview,
  type TimelineSource,
} from "@fortyeight/core";
import { Car, CalendarDays } from "lucide-react";
import type { CSSProperties } from "react";
import { Empty } from "@/components/ui/empty";
import { cn } from "@/lib/utils";

const HEADER = 32;

/** A length on the calendar. `--hour` is the height of one hour. */
const tall = (minutes: number) => `calc(var(--hour) * ${minutes / 60})`;

const hourLabel = (hour: number) => {
  const h = hour % 24;
  return `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`;
};

interface Props {
  plan: TimelineSource;
  onPick: (itemId: string) => void;
  /** Whether options can be previewed here. Then the calendar shows even when empty. */
  canPreview: boolean;
  /** An option to draw faintly, over all the time it could fill. */
  preview?: Suggestion;
}

/** The weekend as a calendar: a column per day, and a block per pick. */
export function Timeline({ plan, onPick, canPreview, preview }: Props) {
  const days = timelineDays(plan);
  const blocks = days.flatMap((d) => d.blocks);
  const { dateRange, timezone } = plan.input;

  if (blocks.length === 0 && !canPreview) {
    return (
      <Empty
        icon={CalendarDays}
        title="Nothing here yet."
        description={
          plan.items.length === 0
            ? "Answer the questions, then add what you like to your weekend."
            : "Tap something you like, set when you'll go, and it lands on your weekend."
        }
        className="lg:py-16"
      />
    );
  }

  const { from, to } = visibleHours([
    ...blocks,
    // Room for every option from the start, so nothing jumps while pointing.
    ...(canPreview ? plan.items.flatMap((i) => previewOnTimeline(i, dateRange, timezone)) : []),
  ]);
  const previews = preview ? previewOnTimeline(preview, dateRange, timezone) : [];
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const height = tall((to - from) * 60);
  const warnings = days.flatMap((d) => farApart(d.blocks));

  return (
    <div
      className="flex flex-col gap-3 [--hour:2.25rem] lg:[--hour:clamp(1.5rem,calc((100dvh-22rem)/var(--hours)),2.25rem)]"
      style={{ "--hours": to - from } as CSSProperties}
    >
      <div
        className="overflow-x-auto"
        // Lets keyboard users scroll it sideways when there are many days.
        tabIndex={days.length > 3 ? 0 : undefined}
        role={days.length > 3 ? "region" : undefined}
        aria-label={days.length > 3 ? "Weekend calendar" : undefined}
      >
        <div className="flex">
          <div
            aria-hidden
            className={cn(
              "sticky left-0 z-20 w-13 shrink-0 text-xs text-muted-foreground",
              days.length > 3 && "bg-panel",
            )}
            style={{ height: `calc(${height} + ${HEADER + 8}px)` }}
          >
            {hours
              .filter((h) => (h - from) % 2 === 0)
              .map((h) => (
                <span
                  key={h}
                  className="absolute right-2 -translate-y-1/2 whitespace-nowrap"
                  style={{ top: `calc(${HEADER}px + ${tall((h - from) * 60)})` }}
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
                <h3 className="truncate text-center text-sm font-bold" style={{ height: HEADER }}>
                  {formatDayLabel(day.date)}
                </h3>
                <div className="relative" style={{ height }}>
                  {hours.map((h) => (
                    <div
                      key={h}
                      aria-hidden
                      className="absolute inset-x-0 border-t border-foreground/15"
                      style={{ top: tall((h - from) * 60) }}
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
                  {previews
                    .filter((p) => p.date === day.date)
                    .map((p) => (
                      <Preview key={p.date} preview={p} from={from} />
                    ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {blocks.length === 0 && (
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Nothing here yet.</span>{" "}
          {plan.items.length === 0
            ? "Answer the questions, then add what you like to your weekend."
            : "Point at something to see when it's on. Click to add it."}
        </p>
      )}
      {blocks.some((b) => b.overlaps.length > 0) && (
        <p className="flex items-center gap-2 text-sm text-highlight">
          <span aria-hidden className="size-3 shrink-0 rounded-sm bg-overlap" />
          Orange means two picks overlap.
        </p>
      )}
      {warnings.map((w) => (
        <p key={`${w.from}-${w.to}`} className="flex gap-2 rounded-2xl bg-white/60 p-3 text-sm">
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

const clockLabel = (minutes: number) => {
  const m = minutes % 60;
  const [hour, half] = hourLabel(Math.floor(minutes / 60)).split(" ");
  return `${hour}${m ? `:${String(m).padStart(2, "0")}` : ""} ${half}`;
};

/** All the time an option could fill. The card says the same in words. */
function Preview({ preview: { start, end }, from }: { preview: TimelinePreview; from: number }) {
  return (
    <div
      aria-hidden
      data-preview
      className="pointer-events-none absolute inset-x-0 z-10 rounded-lg border-2 border-dashed border-foreground bg-primary/20 p-0.5"
      style={{ top: tall(start - from * 60), height: `max(${tall(end - start)}, 15px)` }}
    >
      <span className="block w-fit max-w-full rounded-md bg-card px-1 text-[13px] leading-tight font-semibold">
        {clockLabel(start)} to {clockLabel(end)}
      </span>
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
      data-stop={block.item.id}
      onClick={onPick}
      aria-label={`${label}. Change or remove.`}
      title={`${block.item.title}\n${when}`}
      className="absolute flex items-start overflow-hidden rounded-lg border border-panel bg-primary px-1.5 py-0.5 text-left text-[13px] leading-tight text-primary-foreground transition-[filter,box-shadow,translate] duration-300 hover:z-10 hover:shadow-[0_10px_18px_-10px_var(--foreground)] hover:brightness-110 motion-safe:hover:-translate-y-0.5 focus-visible:z-10"
      style={{
        top: tall(block.start - from * 60),
        height: `max(${tall(block.end - block.start)}, 15px)`,
        left: `${(block.lane / block.lanes) * 100}%`,
        width: `${100 / block.lanes}%`,
      }}
    >
      {block.overlaps.map((o) => (
        <span
          key={o.start}
          aria-hidden
          data-overlap
          className="absolute inset-x-0 bg-overlap"
          style={{ top: tall(o.start - block.start), height: tall(o.end - o.start) }}
        />
      ))}
      <span
        className={cn(
          "relative line-clamp-4 font-semibold [overflow-wrap:anywhere]",
          block.overlaps[0]?.start === block.start && "text-overlap-foreground",
        )}
      >
        {block.item.title}
        {block.estimated && <span className="font-medium"> (est.)</span>}
      </span>
    </button>
  );
}
