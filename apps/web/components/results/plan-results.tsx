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
import {
  CalendarDays,
  ChevronUp,
  FlaskConical,
  Info,
  Pencil,
  SearchX,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { useCanPreview } from "@/lib/hooks/use-can-preview";
import { usePlansStore } from "@/lib/stores/plans-store";
import { PlaceDialog } from "./place-dialog";
import { ResultsFilters } from "./results-filters";
import { SavePlanButton } from "./save-plan-button";
import { SharePlan } from "./share-plan";
import { SuggestionCard } from "./suggestion-card";
import { Timeline } from "./timeline";

interface Props {
  plan: Plan;
  /** The questions, open above the plan or hidden. */
  questions: ReactNode;
  editing: boolean;
  onEdit: (open: boolean) => void;
}

export function PlanResults({ plan, questions, editing, onEdit }: Props) {
  const [filters, setFilters] = useState<ResultFilters>(EMPTY_RESULT_FILTERS);
  const setTimeline = usePlansStore((s) => s.setTimeline);
  const changeTimeline = (next: Plan["timeline"]) => {
    const removed = plan.timeline.find(
      (entry) => !next.some((item) => item.itemId === entry.itemId),
    );
    const block =
      removed &&
      Array.from(document.querySelectorAll<HTMLElement>("[data-stop]")).find(
        (el) => el.dataset.stop === removed.itemId,
      );
    if (block && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ghost = block.cloneNode(true) as HTMLElement;
      const rect = block.getBoundingClientRect();
      ghost.inert = true;
      ghost.removeAttribute("data-stop");
      Object.assign(ghost.style, {
        position: "fixed",
        top: rect.top + "px",
        left: rect.left + "px",
        width: rect.width + "px",
        height: rect.height + "px",
        zIndex: "45",
        animation: "none",
      });
      document.body.append(ghost);
      ghost
        .animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-10px) scale(.85)" }], {
          duration: 220,
          easing: "ease-out",
        })
        .finished.finally(() => ghost.remove());
    }
    setTimeline(plan, next);
  };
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
  /** The option being pointed at, drawn faintly on the timeline. */
  const [previewId, setPreviewId] = useState<string | null>(null);
  const canPreview = useCanPreview();
  const openPicker = useCallback((id: string) => {
    setPreviewId(null);
    setPlacingId(id);
  }, []);
  const placing = plan.items.find((i) => i.id === placingId);

  const { preferences, dateRange, timezone } = plan.input;
  const visible = filterResults(plan.items, filters, timezone);
  const filtered = visible.length !== plan.items.length;
  const planned = new Map(
    timelineDays(plan).flatMap(({ date, blocks }) =>
      blocks.map((b) => [b.item.id, formatStop(b.entry, date, timezone)] as const),
    ),
  );
  const activeFilters = Object.values(filters).filter((v) => v !== null).length;
  const typedLabel = preferences.location.label;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <header className="flex flex-col gap-2">
          <h1 className="text-4xl leading-none font-extrabold text-balance sm:text-5xl 2xl:text-6xl">
            Your weekend near {plan.location.label}
          </h1>
          <ul className="mt-1 flex flex-wrap gap-2 text-sm font-semibold">
            <Fact icon={CalendarDays}>{formatDateRange(dateRange)}</Fact>
            <Fact icon={Users}>
              {preferences.groupSize === 1 ? "Just you" : `${preferences.groupSize} people`}
            </Fact>
            <Fact icon={Wallet}>{budgetLabel(preferences.budget)} per person</Fact>
          </ul>
        </header>
        <div className="flex flex-wrap items-center gap-2">
          {plan.timeline.length > 0 && <SharePlan plan={plan} />}
          <Button
            variant="secondary"
            aria-expanded={editing}
            aria-controls="questions"
            onClick={() => onEdit(!editing)}
          >
            {editing ? <ChevronUp aria-hidden /> : <Pencil aria-hidden />}
            {editing ? "Hide answers" : "Change answers"}
          </Button>
        </div>
      </div>

      {questions}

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
        <Empty
          icon={SearchX}
          title={<h2>Nothing fit this time</h2>}
          description="Try a higher budget, other dates, or more kinds of things to do."
        >
          {!editing && <Button onClick={() => onEdit(true)}>Change my answers</Button>}
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(24rem,2fr)] lg:items-start">
          <section
            id="timeline"
            ref={timelineRef}
            aria-labelledby="timeline-title"
            className="flex scroll-mt-20 flex-col gap-3 glass glass-panel rounded-card p-4 text-panel-foreground lg:sticky lg:top-18 lg:order-last lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto lg:p-5"
          >
            <h2 id="timeline-title" className="text-2xl leading-none font-extrabold">
              Your timeline
            </h2>
            <Timeline
              plan={plan}
              onPick={openPicker}
              canPreview={canPreview}
              preview={canPreview ? plan.items.find((i) => i.id === previewId) : undefined}
            />
            <SavePlanButton planId={plan.id} />
          </section>

          <section
            id="options"
            aria-labelledby="options-title"
            className="scroll-mt-20 flex min-w-0 flex-col gap-4"
          >
            <h2 id="options-title" className="text-2xl leading-none font-extrabold">
              Things to do
            </h2>
            <ResultsFilters
              filters={filters}
              onChange={setFilters}
              categories={categoriesIn(plan.items)}
              days={listDates(dateRange)}
              radiusMiles={preferences.radiusMiles}
            />

            <div className="flex min-h-8 items-center justify-between gap-3">
              <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
                {filtered
                  ? `Showing ${visible.length} of ${plan.items.length} options`
                  : `${plan.items.length} options, best first`}
              </p>
              {activeFilters > 0 && visible.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY_RESULT_FILTERS)}>
                  Clear all
                </Button>
              )}
            </div>

            {visible.length === 0 ? (
              <Empty icon={SearchX} title={<h3>Nothing matches these filters</h3>}>
                <Button variant="outline" onClick={() => setFilters(EMPTY_RESULT_FILTERS)}>
                  Clear filters
                </Button>
              </Empty>
            ) : (
              <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
                {visible.map((item) => (
                  <li key={item.id}>
                    <SuggestionCard
                      item={item}
                      groupSize={preferences.groupSize}
                      timezone={timezone}
                      planned={planned.get(item.id) ?? null}
                      dateRange={dateRange}
                      onPick={openPicker}
                      onPreview={setPreviewId}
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
            changeTimeline(putOnTimeline(plan.timeline, entry));
            setPlacingId(null);
          }}
          onRemove={() => {
            changeTimeline(takeOffTimeline(plan.timeline, placing.id));
            setPlacingId(null);
          }}
          onClose={() => setPlacingId(null)}
        />
      )}
    </div>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1.5">
      <Icon aria-hidden className="size-4 text-primary" />
      <span>{children}</span>
    </li>
  );
}
