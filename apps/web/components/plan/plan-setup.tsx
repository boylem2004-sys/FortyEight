"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BUDGET_PRESETS,
  budgetLabel,
  budgetFromPreset,
  dateRangeProblem,
  dateRangeSchema,
  DEFAULT_BUDGET_PRESET_ID,
  firstIncompleteStep,
  formatCents,
  formatDateRange,
  GROUP_SIZE_MAX,
  GROUP_SIZE_MIN,
  groupBudgetStepSchema,
  MAX_DAYS_OUT,
  preferencesSchema,
  presetForBudget,
  todayInTimeZone,
  upcomingWeekend,
  withServiceArea,
  type Budget,
  type DateRange,
} from "@fortyeight/core";
import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { SignInNotice } from "@/components/account/sign-in-notice";
import { ChipRadioGroup } from "@/components/onboarding/chip-group";
import { FieldError } from "@/components/onboarding/field-error";
import { StepShell } from "@/components/onboarding/step-shell";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { WeekendSummary } from "@/components/onboarding/weekend-summary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { getBrowserTimeZone } from "@/lib/browser";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { hrefForStep } from "@/lib/onboarding";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { usePlansStore } from "@/lib/stores/plans-store";
import { DateFields, type DateMode } from "./date-fields";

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

/** Second and last screen: who, how much, and when. Then it builds the plan. */
export function PlanSetup() {
  const hydrated = useHydrated();
  const activitiesMissing = useOnboardingStore(
    (s) => firstIncompleteStep(s.draft) === "activities",
  );
  if (!hydrated) return <StepSkeleton />;
  return (
    <>
      <div className="not-empty:mb-6">
        <SignInNotice />
      </div>
      {activitiesMissing ? <StartFirst /> : <PlanSetupForm />}
    </>
  );
}

function StartFirst() {
  return (
    <Card className="mx-auto max-w-content">
      <CardHeader>
        <CardTitle>
          <h1>One question first</h1>
        </CardTitle>
        <CardDescription>Tell us what sounds good, then we can plan.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link href={hrefForStep("activities")}>Get started</Link>
        </Button>
      </CardContent>
    </Card>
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
  const [mode, setMode] = useState<DateMode>("weekend");
  const [custom, setCustom] = useState<DateRange>(weekend);
  const [submitted, setSubmitted] = useState(false);
  const dateError = mode === "custom" ? rangeError(custom, today) : undefined;

  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(groupBudgetStepSchema),
    defaultValues: { groupSize: draft.groupSize, budget: draft.budget },
  });
  const groupSize = useWatch({ control, name: "groupSize" });
  const budget = useWatch({ control, name: "budget" });
  const sizeError = formState.errors.groupSize?.message;
  const budgetError =
    formState.errors.budget?.message ?? formState.errors.budget?.maxCents?.message;

  const submitForm = handleSubmit((values) => {
    if (dateError) return;
    const prefs = preferencesSchema.safeParse(withServiceArea({ ...draft, ...values }));
    if (!prefs.success) return;
    update(values);
    requestPlan({
      preferences: prefs.data,
      dateRange: mode === "weekend" ? weekend : custom,
      timezone,
    });
    router.push("/results/new");
  });

  return (
    <StepShell
      step="group"
      title="Who, when, and how much?"
      onSubmit={(e) => {
        setSubmitted(true);
        void submitForm(e);
      }}
      submitLabel="Plan my weekend"
      aside={
        <WeekendSummary
          eventTypes={draft.eventTypes}
          group={Number.isFinite(groupSize) ? String(groupSize) : undefined}
          when={
            mode === "weekend"
              ? formatDateRange(weekend)
              : dateError
                ? undefined
                : formatDateRange(custom)
          }
          budget={budgetLabel(budget)}
        />
      }
    >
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
    </StepShell>
  );
}
