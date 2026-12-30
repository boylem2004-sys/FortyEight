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
  type Plan,
} from "@fortyeight/core";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ChipCheckboxGroup, ChipRadioGroup } from "@/components/onboarding/chip-group";
import { FieldError } from "@/components/onboarding/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EVENT_TYPE_ICONS } from "@/lib/activity-icons";
import { getBrowserTimeZone } from "@/lib/browser";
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

interface Props {
  /** The plan being changed. Its answers and dates are filled in. */
  plan?: Plan;
  /** The last try didn't work, so start from what was asked for then. */
  retry?: boolean;
  /** Runs once the answers are good and the plan is asked for. */
  onSaved: () => void;
}

/** Every question: what, who, when, and how much. Opens and closes at the top of the home page. */
export function PlanQuestions({ plan, retry = false, onSaved }: Props) {
  const draft = useOnboardingStore((s) => s.draft);
  const update = useOnboardingStore((s) => s.update);
  const requestPlan = usePlansStore((s) => s.requestPlan);
  const [last] = useState(() => {
    const asked = usePlansStore.getState().pending?.request;
    return retry || !plan ? asked : plan.input;
  });
  const answers = plan && last ? last.preferences : draft;

  const [timezone] = useState(getBrowserTimeZone);
  const [today] = useState(() => todayInTimeZone(new Date(), timezone));
  const weekend = upcomingWeekend(today);
  /** Dates picked last time, if they still work and aren't just this weekend. */
  const [lastDates] = useState(() => {
    const range = last?.dateRange;
    if (!range || rangeError(range, today)) return null;
    return range.start === weekend.start && range.end === weekend.end ? null : range;
  });
  const [mode, setMode] = useState<DateMode>(lastDates ? "custom" : "weekend");
  const [custom, setCustom] = useState<DateRange>(lastDates ?? weekend);
  const [submitted, setSubmitted] = useState(false);
  const dateError = mode === "custom" ? rangeError(custom, today) : undefined;

  const { control, register, handleSubmit, formState } = useForm({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      eventTypes: answers.eventTypes,
      interestsFreeform: answers.interestsFreeform,
      groupSize: answers.groupSize,
      budget: answers.budget,
    },
  });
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
      const next = { ...values, interests: interestsForEventTypes(values.eventTypes) };
      const prefs = preferencesSchema.safeParse(withServiceArea(next));
      if (!prefs.success) return;
      update(next);
      requestPlan(
        {
          preferences: prefs.data,
          dateRange: mode === "weekend" ? weekend : custom,
          timezone,
        },
        plan?.id,
      );
      onSaved();
    },
    (errors) => {
      // On phones the tiles fill the screen, so scroll to the message under them.
      if (errors.eventTypes)
        document.getElementById("activities")?.scrollIntoView({ block: "end" });
    },
  );

  return (
    <form
      onSubmit={(e) => {
        setSubmitted(true);
        void submitForm(e);
      }}
      noValidate
      aria-label="Your answers"
      className="flex flex-col gap-6 glass rounded-card p-4 sm:p-6"
    >
      <div id="activities" className="flex scroll-mt-20 scroll-mb-32 flex-col gap-3">
        <Controller
          control={control}
          name="eventTypes"
          render={({ field }) => (
            <ChipCheckboxGroup
              legend="What sounds good?"
              options={ACTIVITY_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              invalid={Boolean(activitiesError)}
              errorId="activities-error"
            />
          )}
        />
        <FieldError id="activities-error" message={activitiesError} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
        <Controller
          control={control}
          name="groupSize"
          render={({ field }) => {
            const value = Number.isFinite(field.value) ? field.value : GROUP_SIZE_MIN;
            const set = (n: number) =>
              field.onChange(Math.max(GROUP_SIZE_MIN, Math.min(GROUP_SIZE_MAX, n)));
            return (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start">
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
                        field.onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))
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
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 max-sm:contents">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-xl">
          <Label htmlFor="interests-freeform">Anything else? (optional)</Label>
          <Input
            id="interests-freeform"
            placeholder="Board games, karaoke, escape rooms..."
            maxLength={INTERESTS_FREEFORM_MAX}
            {...register("interestsFreeform")}
          />
        </div>
        {/* On phones the button stays in reach at the bottom of the screen. */}
        <Button
          type="submit"
          size="lg"
          className="z-10 max-sm:sticky max-sm:bottom-3 max-sm:w-full"
        >
          {plan ? "Save changes" : "Show my options"}
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </form>
  );
}
