"use client";

import {
  CATEGORY_LABELS,
  defaultPlacement,
  entryFromPlacement,
  farApart,
  formatClock,
  formatDayLabel,
  movePlacement,
  placementFromEntry,
  putOnTimeline,
  timelineDays,
  timeWindows,
  TIMELINE_STEP,
  windowFor,
  windowMinutes,
  type Placement,
  type Plan,
  type Suggestion,
  type TimelineEntry,
} from "@fortyeight/core";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ChipRadioGroup } from "@/components/onboarding/chip-group";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { Label } from "@/components/ui/label";
import { RangeSlider } from "@/components/ui/range-slider";
import { CATEGORY_LOOKS } from "@/lib/activity-icons";

interface Props {
  plan: Plan;
  item: Suggestion;
  onSave: (entry: TimelineEntry) => void;
  onRemove: () => void;
  onClose: () => void;
}

/**
 * Picks a day and time for one option. The sliders only cover the hours it is
 * on or open. Mount it to open it. A native <dialog>, so focus trapping and
 * Escape come for free.
 */
export function PlaceDialog({ plan, item, onSave, onRemove, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { dateRange, timezone } = plan.input;
  const [windows] = useState(() => timeWindows(item, dateRange, timezone));
  const planned = plan.timeline.find((e) => e.itemId === item.id);

  const [{ index, placement }, setSpot] = useState(() => {
    const current = planned ? windowFor(planned, windows) : null;
    if (planned && current) {
      return { index: windows.indexOf(current), placement: placementFromEntry(planned, current) };
    }
    return { index: 0, placement: startingSpot(0) };
  });

  function startingSpot(i: number): Placement {
    const w = windows[i];
    return w ? defaultPlacement(item, w, timezone) : { start: 0, end: 0 };
  }

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const look = CATEGORY_LOOKS[item.category];
  const window = windows[index];
  if (!window) return null;
  const total = windowMinutes(window);
  const entry = entryFromPlacement(item.id, window, placement);
  const startText = formatClock(entry.startsAt, timezone);
  const endText = formatClock(entry.endsAt, timezone);
  const set = (edge: "start" | "end", minutes: number) =>
    setSpot({ index, placement: movePlacement(placement, edge, minutes, total) });

  // What the day would look like with this on it.
  const blocks =
    timelineDays({ ...plan, timeline: putOnTimeline(plan.timeline, entry) }).find(
      (day) => day.date === window.date,
    )?.blocks ?? [];
  const overlapsWith = blocks.find((b) => b.item.id === item.id)?.overlapsWith ?? [];
  const far = farApart(blocks).filter((f) => f.from === item.title || f.to === item.title);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="place-title"
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-card glass glass-blur bg-transparent p-6 pb-8 text-card-foreground backdrop:bg-foreground/8 backdrop:backdrop-blur-xs open:animate-rise-in sm:m-auto sm:max-w-md sm:rounded-card sm:p-8"
    >
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(entry);
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <IconTile icon={look.icon} className={`size-12 ${look.tone}`} />
            <div className="min-w-0">
              <h2 id="place-title" className="text-2xl leading-tight font-bold normal-case">
                {item.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {[CATEGORY_LABELS[item.category], item.venueName].filter(Boolean).join(" · ")}
              </p>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-8 [overflow-wrap:anywhere] items-center gap-1.5 rounded-full text-sm font-semibold text-link underline underline-offset-4"
                >
                  More info at {new URL(item.url).hostname.replace(/^www\./, "")}
                  <span className="sr-only"> (opens in a new tab)</span>
                  <ExternalLink aria-hidden className="size-4 shrink-0" />
                </a>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="size-9 shrink-0"
            aria-label="Close"
            onClick={onClose}
          >
            <X aria-hidden />
          </Button>
        </div>

        {windows.length > 1 && (
          <ChipRadioGroup
            legend="Which day?"
            options={windows.map((w) => ({ value: w.date, label: formatDayLabel(w.date) }))}
            value={window.date}
            onChange={(date) => {
              const next = windows.findIndex((w) => w.date === date);
              // Same hours every day, so the times someone set stay put.
              const same = windowMinutes(windows[next]!) === total;
              setSpot({ index: next, placement: same ? placement : startingSpot(next) });
            }}
          />
        )}

        <div className="flex flex-col gap-4">
          {windows.length === 1 && <p className="font-semibold">{formatDayLabel(window.date)}</p>}
          <div className="grid grid-cols-2 gap-3">
            <TimeReadout htmlFor="place-start" label="Get there" text={startText} />
            <TimeReadout htmlFor="place-end" label="Leave" text={endText} />
          </div>
          <RangeSlider
            // Rounded up so an odd ending is reachable. `movePlacement` holds it to the real end.
            max={Math.ceil(total / TIMELINE_STEP) * TIMELINE_STEP}
            step={TIMELINE_STEP}
            start={{
              id: "place-start",
              value: placement.start,
              "aria-valuetext": startText,
              onChange: (e) => set("start", Number(e.target.value)),
            }}
            end={{
              id: "place-end",
              value: placement.end,
              "aria-valuetext": endText,
              onChange: (e) => set("end", Number(e.target.value)),
            }}
          />
          <div className="flex -mt-3 justify-between text-xs text-muted-foreground">
            <span>
              {item.startsAt === null ? "Opens" : "Starts"} {formatClock(window.startsAt, timezone)}
            </span>
            <span>
              {item.startsAt === null ? "Closes" : "Ends"} {formatClock(window.endsAt, timezone)}
            </span>
          </div>
          {window.estimated && (
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Estimated times.</span>{" "}
              {item.startsAt !== null && !item.allDay && !item.endsAt
                ? "The start is real, but the end is our guess."
                : "These hours are our guess."}{" "}
              Check before you go.
            </p>
          )}
        </div>

        <div role="status" className="flex flex-col gap-2 text-sm empty:hidden">
          {overlapsWith.length > 0 && (
            <p className="rounded-2xl bg-highlight-wash p-3 text-highlight">
              Overlaps with {overlapsWith.join(" and ")}. You can still add it.
            </p>
          )}
          {far.map((f) => (
            <p key={`${f.from}-${f.to}`} className="rounded-2xl bg-panel p-3">
              {f.miles} miles from {f.from === item.title ? f.to : f.from}, with{" "}
              {f.gap === 0 ? "no time" : `${f.gap} minutes`} to get there.
            </p>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <Button type="submit" size="lg">
            {planned ? "Save changes" : "Add to my weekend"}
          </Button>
          {planned && (
            <Button type="button" variant="ghost" onClick={onRemove}>
              Remove from my weekend
            </Button>
          )}
        </div>
      </form>
    </dialog>
  );
}

function TimeReadout({ htmlFor, label, text }: { htmlFor: string; label: string; text: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-white/60 px-4 py-3">
      <Label htmlFor={htmlFor} className="text-muted-foreground">
        {label}
      </Label>
      <output htmlFor={htmlFor} className="text-2xl leading-none font-bold tabular-nums">
        {text}
      </output>
    </div>
  );
}
