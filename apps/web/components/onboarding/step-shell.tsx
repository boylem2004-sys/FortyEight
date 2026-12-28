"use client";

import { ONBOARDING_STEPS, previousStep, stepIndex, type OnboardingStep } from "@fortyeight/core";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type FormEventHandler, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { hrefForStep } from "@/lib/onboarding";
import { cn } from "@/lib/utils";

interface StepShellProps {
  step: OnboardingStep;
  title: string;
  description?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  submitLabel?: string;
  /** Sits under the title on wide screens. */
  aside?: ReactNode;
  /** A few words beside the button, like "3 picked". */
  note?: string;
  children: ReactNode;
}

/** Layout for one onboarding question: progress, heading, body, back/next. */
export function StepShell({
  step,
  title,
  description,
  onSubmit,
  submitLabel = "Next",
  aside,
  note,
  children,
}: StepShellProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const index = stepIndex(step);
  const total = ONBOARDING_STEPS.length;
  const prev = previousStep(step);

  // Move focus to the new question so screen reader users hear it.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex animate-rise-in flex-col gap-6 sm:gap-8 sm:pt-4"
    >
      <div
        role="progressbar"
        aria-label={`Step ${index + 1} of ${total}`}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        className="flex items-center gap-1.5"
      >
        {ONBOARDING_STEPS.map((s, i) => (
          <span
            key={s}
            className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-primary" : "bg-muted")}
          />
        ))}
        <span aria-hidden className="ml-2 text-xs text-muted-foreground tabular-nums">
          {index + 1}/{total}
        </span>
      </div>

      {/* On wide screens the question sits beside its answers. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-2">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-4xl leading-none font-extrabold text-balance outline-none sm:text-5xl xl:text-7xl"
          >
            {title}
          </h1>
          {description && <p className="text-lg text-muted-foreground">{description}</p>}
          {aside}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-8 glass rounded-card p-4 sm:p-8">{children}</div>
          {/* On phones the buttons stay in reach at the bottom of the screen. */}
          <div className="z-10 flex items-center justify-between gap-3 max-sm:sticky max-sm:bottom-3 max-sm:glass max-sm:rounded-full max-sm:p-2 max-sm:glass-blur">
            {prev ? (
              <Button asChild variant="secondary">
                <Link href={hrefForStep(prev)}>
                  <ArrowLeft aria-hidden />
                  Back
                </Link>
              </Button>
            ) : (
              <span role="status" className="pl-3 text-sm font-semibold">
                {note}
              </span>
            )}
            <Button type="submit" size="lg" className="max-sm:h-11">
              {submitLabel}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
