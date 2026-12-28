"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BUDGET_PRESETS,
  budgetFromPreset,
  dateRangeProblem,
  dateRangeSchema,
  DEFAULT_BUDGET_PRESET_ID,
  formatCents,
  GROUP_SIZE_MAX,
  GROUP_SIZE_MIN,
  EVENT_TYPE_LABELS,
  EVENT_TYPES,
  interestsForEventTypes,
  INTERESTS_FREEFORM_MAX,
  MAX_DAYS_OUT,
  planFormSchema,
  preferencesSchema,
  presetForBudget,
  todayInTimeZone,
  upcomingWeekend,
  withServiceArea,
  type Budget,
  type DateRange,
} from "@fortyeight/core";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { SignInNotice } from "@/components/account/sign-in-notice";
import { ChipCheckboxGroup, ChipRadioGroup } from "@/components/onboarding/chip-group";
import { FieldError } from "@/components/onboarding/field-error";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EVENT_TYPE_ICONS } from "@/lib/activity-icons";
import { getBrowserTimeZone } from "@/lib/browser";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { usePlansStore } from "@/lib/stores/plans-store";
import { DateFields, type DateMode } from "./date-fields";

const ACTIVITY_OPTIONS = EVENT_TYPES.map((value) => ({
  value,
  label: EVENT_TYPE_LABELS[value],
  icon: EVENT_TYPE_ICONS[value],
}));
const BUDGET_OPTIONS = BUDGET_PRESETS.map((p) => ({ value: p.id, label: p.label }));

function budgetHint(budget: Budget, groupSize: number): string {
  if (budget.maxCents === 0) return "Only free things.";
  if (budget.maxCents === null) return `${formatCents(budget.minCents)} or more per person.`;
  if (!Number.isFinite(groupSize) || groupSize <= 1) {
    return `Up to ${formatCents(budget.maxCents)} for you.`;
  }
  return `Up to ${formatCents(budget.maxCents * groupSize)} for your group of ${groupSize}.`;
}

function rangeError(range: DateRange, today: string): string | undefined {
  const parsed = dateRangeSchema.safeParse(range);
  if (!parsed.success) return parsed.error.issues[0]?.message;
  const problem = dateRangeProblem(range, today);
  if (problem === "starts_in_past") return "Pick a start date of today or later.";
  if (problem === "too_far_out") return `Pick dates within the next ${MAX_DAYS_OUT} days.`;
  return undefined;
}

/** The dates asked for last time, if they still work. */
function lastCustomDates(weekend: DateRange, today: string): DateRange | null {
  const last = usePlansStore.getState().pending?.request.dateRange;
  if (!last || rangeError(last, today)) return null;
  return last.start === weekend.start && last.end === weekend.end ? null : last;
}

/** Every question on one page: what, who, when, and how much. Then it builds the plan. */
export function PlanSetup() {
  const hydrated = useHydrated();
  if (!hydrated) return <StepSkeleton />;
  return (
    <>
      <div className="not-empty:mb-6">
        <SignInNotice />
      </div>
      <PlanSetupForm />
    </>
  );
}

function PlanSetupForm() {
  const router = useRouter();
  const draft = useOnboardingStore((s) => s.draft);
  const update = useOnboardingStore((s) => s.update);
  const requestPlan = usePlansStore((s) => s.requestPlan);

  const [timezone] = useState(getBrowserTimeZone);
  const [today] = useState(() => todayInTimeZone(new Date(), timezone));
  const weekend = upcomingWeekend(today);
  const [mode, setMode] = useState<DateMode>(() =>
    lastCustomDates(weekend, today) ? "custom" : "weekend",
  );
  const [custom, setCustom] = useState<DateRange>(() => lastCustomDates(weekend, today) ?? weekend);
  const [submitted, setSubmitted] = useState(false);
  const dateError = mode === "custom" ? rangeError(custom, today) : undefined;

  const { control, register, handleSubmit, formState } = useForm({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      eventTypes: draft.eventTypes,
      interestsFreeform: draft.interestsFreeform,
      groupSize: draft.groupSize,
      budget: draft.budget,
    },
  });
  const picked = useWatch({ control, name: "eventTypes" });
  const groupSize = useWatch({ control, name: "groupSize" });
  const activitiesError =
    formState.errors.eventTypes?.message ?? formState.errors.eventTypes?.root?.message;
  const sizeError = formState.errors.groupSize?.message;
  const budgetError =
    formState.errors.budget?.message ?? formState.errors.budget?.maxCents?.message;

  const submitForm = handleSubmit(
    (values) => {
      if (dateError) return;
      // One question on screen; the interests used for ranking come from the picks.
      const answers = { ...values, interests: interestsForEventTypes(values.eventTypes) };
      const prefs = preferencesSchema.safeParse(withServiceArea(answers));
      if (!prefs.success) return;
      update(answers);
      requestPlan({
        preferences: prefs.data,
        dateRange: mode === "weekend" ? weekend : custom,
        timezone,
      });
      router.push("/results/new");
    },
    (errors) => {
      // On phones the button floats, so the tiles can be off screen.
      if (errors.eventTypes) document.getElementById("activities")?.scrollIntoView();
    },
  );

  return (
    <form
      onSubmit={(e) => {
        setSubmitted(true);
        void submitForm(e);
      }}
      noValidate
      className="flex animate-rise-in flex-col gap-6 sm:gap-8 sm:pt-4"
    >
      <h1 className="text-5xl leading-[0.95] font-extrabold text-balance sm:text-7xl xl:text-8xl">
        Plan your weekend
      </h1>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <section
          id="activities"
          aria-labelledby="activities-title"
          className="flex scroll-mt-20 flex-col gap-5 glass rounded-card p-4 sm:p-8"
        >
          <h2 id="activities-title" className="text-2xl leading-none font-extrabold sm:text-3xl">
            What sounds good?
          </h2>
          <Controller
            control={control}
            name="eventTypes"
            render={({ field }) => (
              <ChipCheckboxGroup
                legend="Things to do"
                hideLegend
                options={ACTIVITY_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                invalid={Boolean(activitiesError)}
                errorId="activities-error"
              />
            )}
          />
          <FieldError id="activities-error" message={activitiesError} />
          <div className="flex flex-col gap-2">
            <Label htmlFor="interests-freeform">Anything else? (optional)</Label>
            <Input
              id="interests-freeform"
              placeholder="Board games, karaoke, escape rooms..."
              maxLength={INTERESTS_FREEFORM_MAX}
              {...register("interestsFreeform")}
            />
          </div>
        </section>

        <div className="contents lg:sticky lg:top-20 lg:flex lg:flex-col lg:gap-6">
          <section
            aria-labelledby="details-title"
            className="flex min-w-0 flex-col gap-8 glass rounded-card p-4 sm:p-8"
          >
            <h2 id="details-title" className="text-2xl leading-none font-extrabold sm:text-3xl">
              Who, when, and how much?
            </h2>
            <Controller
              control={control}
              name="groupSize"
              render={({ field }) => {
                const value = Number.isFinite(field.value) ? field.value : GROUP_SIZE_MIN;
                const set = (n: number) =>
                  field.onChange(Math.max(GROUP_SIZE_MIN, Math.min(GROUP_SIZE_MAX, n)));
                return (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="group-size">People going, with you</Label>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          aria-label="One fewer person"
                          onClick={() => set(value - 1)}
                          disabled={value <= GROUP_SIZE_MIN}
                        >
                          <Minus aria-hidden />
                        </Button>
                        <input
                          id="group-size"
                          type="number"
                          inputMode="numeric"
                          min={GROUP_SIZE_MIN}
                          max={GROUP_SIZE_MAX}
                          value={Number.isFinite(field.value) ? field.value : ""}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === "" ? Number.NaN : Number(e.target.value),
                            )
                          }
                          onBlur={field.onBlur}
                          aria-invalid={sizeError ? true : undefined}
                          aria-describedby={sizeError ? "group-size-error" : undefined}
                          className="h-11 w-14 [appearance:textfield] rounded-2xl bg-white/60 text-center text-2xl font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/60 [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          aria-label="One more person"
                          onClick={() => set(value + 1)}
                          disabled={value >= GROUP_SIZE_MAX}
                        >
                          <Plus aria-hidden />
                        </Button>
                      </div>
                    </div>
                    <FieldError id="group-size-error" message={sizeError} />
                  </div>
                );
              }}
            />

            <DateFields
              mode={mode}
              onModeChange={setMode}
              weekend={weekend}
              custom={custom}
              onCustomChange={setCustom}
              today={today}
              error={submitted ? dateError : undefined}
            />

            <Controller
              control={control}
              name="budget"
              render={({ field }) => (
                <div className="flex flex-col gap-3">
                  <ChipRadioGroup
                    legend="Budget per person, for the whole weekend"
                    fill
                    options={BUDGET_OPTIONS}
                    value={presetForBudget(field.value)?.id ?? DEFAULT_BUDGET_PRESET_ID}
                    onChange={(id) => field.onChange(budgetFromPreset(id))}
                  />
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    {budgetHint(field.value, groupSize)}
                  </p>
                  <FieldError id="budget-error" message={budgetError} />
                </div>
              )}
            />
          </section>

          {/* On phones the button stays in reach at the bottom of the screen. */}
          <div className="z-10 flex flex-wrap items-center justify-between gap-3 max-sm:sticky max-sm:bottom-3 max-sm:glass max-sm:rounded-full max-sm:p-2 max-sm:glass-blur">
            <p role="status" className="text-sm text-muted-foreground max-sm:pl-3">
              {picked.length > 0 && `${picked.length} picked`}
              {picked.length > 0 && groupSize > 0 && `, ${groupSize} going`}
            </p>
            <Button type="submit" size="lg" className="max-sm:h-11">
              Show my options
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
