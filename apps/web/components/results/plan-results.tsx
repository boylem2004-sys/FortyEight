"use client";

import {
  budgetLabel,
  categoriesIn,
  EMPTY_RESULT_FILTERS,
  filterResults,
  formatDateRange,
  formatStop,
  listDates,
  putOnTimeline,
  takeOffTimeline,
  timelineDays,
  type Plan,
  type ResultFilters,
} from "@fortyeight/core";
import { CalendarDays, FlaskConical, Info, Pencil, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePlansStore } from "@/lib/stores/plans-store";
import { PlaceDialog } from "./place-dialog";
import { ResultsFilters } from "./results-filters";
import { SharePlan } from "./share-plan";
import { SuggestionCard } from "./suggestion-card";
import { Timeline } from "./timeline";

export function PlanResults({ plan }: { plan: Plan }) {
  const [filters, setFilters] = useState<ResultFilters>(EMPTY_RESULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const setTimeline = usePlansStore((s) => s.setTimeline);
  const timelineRef = useRef<HTMLElement>(null);
  const [timelineInView, setTimelineInView] = useState(true);
  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => setTimelineInView(!!e?.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  /** The option whose time is being set. */
  const [placingId, setPlacingId] = useState<string | null>(null);
  const placing = plan.items.find((i) => i.id === placingId);

  const { preferences, dateRange, timezone } = plan.input;
  const visible = filterResults(plan.items, filters, timezone);
  const filtered = visible.length !== plan.items.length;
  const planned = new Map(
    timelineDays(plan).flatMap(({ date, blocks }) =>
      blocks.map((b) => [b.item.id, formatStop(b.entry, date, timezone)] as const),
    ),
  );
  const typedLabel = preferences.location.label;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <header className="flex flex-col gap-2">
          <h1 className="text-4xl leading-none font-extrabold text-balance sm:text-5xl 2xl:text-6xl">
            Your weekend near {plan.location.label}
          </h1>
          <p className="text-muted-foreground">
            {formatDateRange(dateRange)} ·{" "}
            {preferences.groupSize === 1 ? "Just you" : `${preferences.groupSize} people`} ·{" "}
            {budgetLabel(preferences.budget)} per person
          </p>
        </header>
        <div className="flex flex-wrap items-center gap-2">
          {plan.timeline.length > 0 && <SharePlan plan={plan} />}
          <Button asChild variant="secondary">
            <Link href="/plan">
              <Pencil aria-hidden />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      {plan.meta.fixtureData && (
        <p className="flex gap-2 glass rounded-2xl p-4 text-sm">
          <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-semibold">Sample data.</span> These picks are made up so you can
            try the flow. Real events and places are coming soon.
          </span>
        </p>
      )}

      {plan.location.approximate && (
        <p className="flex gap-2 rounded-2xl bg-highlight-wash p-4 text-highlight text-sm">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            We can&apos;t look up &ldquo;{typedLabel}&rdquo; yet, so these are around{" "}
            {plan.location.label}.
          </span>
        </p>
      )}

      {plan.items.length === 0 ? (
        <div className="rounded-card border border-dashed border-border p-8 text-center">
          <h2 className="text-lg font-semibold">Nothing fit this time</h2>
          <p className="mt-1 text-muted-foreground">
            Try a higher budget, other dates, or more kinds of things to do.
          </p>
          <Button asChild className="mt-4">
            <Link href="/onboarding/activities">Change my answers</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(24rem,2fr)] lg:items-start">
          <section
            id="timeline"
            ref={timelineRef}
            aria-labelledby="timeline-title"
            className="flex scroll-mt-20 flex-col gap-3 glass glass-cream rounded-card p-4 text-panel-foreground lg:sticky lg:top-18 lg:order-last lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto lg:p-5"
          >
            <h2 id="timeline-title" className="text-2xl leading-none font-extrabold">
              Your timeline
            </h2>
            <Timeline plan={plan} onPick={setPlacingId} />
          </section>

          <section aria-labelledby="options-title" className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="options-title" className="text-2xl leading-none font-extrabold">
                Things to do
              </h2>
              <Button
                variant="secondary"
                aria-expanded={showFilters}
                aria-controls="result-filters"
                onClick={() => setShowFilters((open) => !open)}
              >
                <SlidersHorizontal aria-hidden />
                Filters
              </Button>
            </div>
            <div id="result-filters" hidden={!showFilters}>
              <ResultsFilters
                filters={filters}
                onChange={setFilters}
                categories={categoriesIn(plan.items)}
                days={listDates(dateRange)}
                radiusMiles={preferences.radiusMiles}
              />
            </div>

            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {filtered
                ? `Showing ${visible.length} of ${plan.items.length} options`
                : `${plan.items.length} options, best first`}
            </p>

            {visible.length === 0 ? (
              <div className="rounded-card border border-dashed border-border p-8 text-center">
                <h2 className="text-lg font-semibold">Nothing matches these filters</h2>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setFilters(EMPTY_RESULT_FILTERS)}
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
                {visible.map((item) => (
                  <li key={item.id}>
                    <SuggestionCard
                      item={item}
                      groupSize={preferences.groupSize}
                      timezone={timezone}
                      planned={planned.get(item.id) ?? null}
                      onPick={() => setPlacingId(item.id)}
                    />
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}

      {plan.timeline.length > 0 && !timelineInView && (
        <Button
          asChild
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2 lg:hidden"
        >
          <a href="#timeline">
            <CalendarDays aria-hidden />
            My weekend ({plan.timeline.length})
          </a>
        </Button>
      )}

      {placing && (
        <PlaceDialog
          key={placing.id}
          plan={plan}
          item={placing}
          onSave={(entry) => {
            setTimeline(plan, putOnTimeline(plan.timeline, entry));
            setPlacingId(null);
          }}
          onRemove={() => {
            setTimeline(plan, takeOffTimeline(plan.timeline, placing.id));
            setPlacingId(null);
          }}
          onClose={() => setPlacingId(null)}
        />
      )}
    </div>
  );
}
