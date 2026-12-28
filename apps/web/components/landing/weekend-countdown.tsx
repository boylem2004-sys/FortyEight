"use client";

import { formatCountdown } from "@fortyeight/core";
import { useWeekendClock } from "@/lib/hooks/use-weekend-clock";
import { cn } from "@/lib/utils";
import { Hourglass } from "./hourglass";

/** Hero panel: the hourglass and a live "your 48 hours" countdown. */
export function WeekendCountdown({ className }: { className?: string }) {
  const clock = useWeekendClock();
  const during = clock?.phase === "during";

  return (
    <div
      className={cn("flex flex-col items-center justify-center gap-6 bg-secondary p-6", className)}
    >
      <Hourglass
        elapsed={clock?.elapsed ?? 0}
        running={clock !== null}
        className="min-h-0 w-auto flex-1 lg:max-h-[34rem]"
      />
      <p className="rounded-full bg-background px-5 py-2.5 font-semibold tabular-nums">
        {clock === null ? (
          "Friday 6 PM to Sunday 6 PM"
        ) : during ? (
          <>
            <span className="text-success">{formatCountdown(clock.minutes)}</span> of your weekend
            left
          </>
        ) : (
          <>
            Your 48 hours start in{" "}
            <span className="text-success">{formatCountdown(clock.minutes)}</span>
          </>
        )}
      </p>
    </div>
  );
}
