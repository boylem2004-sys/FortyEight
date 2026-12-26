"use client";

import {
  budgetLabel,
  categoriesIn,
  EMPTY_RESULT_FILTERS,
  filterResults,
  formatDateRange,
  listDates,
  type Plan,
  type ResultFilters,
} from "@fortyeight/core";
import { FlaskConical, Info, Pencil, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ResultsFilters } from "./results-filters";
import { SharePlan } from "./share-plan";
import { SuggestionCard } from "./suggestion-card";

export function PlanResults({ plan }: { plan: Plan }) {
  const [filters, setFilters] = useState<ResultFilters>(EMPTY_RESULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const { preferences, dateRange, timezone } = plan.input;
  const visible = filterResults(plan.items, filters, timezone);
  const filtered = visible.length !== plan.items.length;
  const typedLabel = preferences.location.label;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl text-balance">
          Your weekend near {plan.location.label}
        </h1>
        <p className="text-muted-foreground">
          {formatDateRange(dateRange)} ·{" "}
          {preferences.groupSize === 1 ? "Just you" : `${preferences.groupSize} people`} ·{" "}
          {budgetLabel(preferences.budget)} per person
        </p>
      </header>

      {plan.meta.fixtureData && (
        <p className="flex gap-2 rounded-2xl bg-card p-4 text-sm">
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

      <div className="flex flex-wrap items-center gap-2">
        {plan.items.length > 0 && <SharePlan plan={plan} />}
        <Button asChild variant="secondary">
          <Link href="/plan">
            <Pencil aria-hidden />
            Edit
          </Link>
        </Button>
        {plan.items.length > 0 && (
          <Button
            variant="secondary"
            aria-expanded={showFilters}
            aria-controls="result-filters"
            onClick={() => setShowFilters((open) => !open)}
          >
            <SlidersHorizontal aria-hidden />
            Filters
          </Button>
        )}
      </div>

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
        <>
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
              ? `Showing ${visible.length} of ${plan.items.length} picks`
              : `${plan.items.length} picks, best first`}
          </p>

          {visible.length === 0 ? (
            <div className="rounded-card border border-dashed border-border p-8 text-center">
              <h2 className="text-lg font-semibold">No picks match these filters</h2>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setFilters(EMPTY_RESULT_FILTERS)}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <ol className="grid gap-3 md:grid-cols-2">
              {visible.map((item) => (
                <li key={item.id}>
                  <SuggestionCard
                    item={item}
                    rank={plan.items.indexOf(item) + 1}
                    groupSize={preferences.groupSize}
                    timezone={timezone}
                  />
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
