import { nextStep, type OnboardingStep } from "@fortyeight/core";

/** Each question's address. The last one also asks for dates and builds the plan. */
const STEP_HREFS: Record<OnboardingStep, string> = {
  activities: "/onboarding/activities",
  group: "/plan",
};

export function hrefForStep(step: OnboardingStep): string {
  return STEP_HREFS[step];
}

/** Where "Next" goes from a step. */
export function hrefAfterStep(step: OnboardingStep): string {
  return hrefForStep(nextStep(step) ?? "group");
}
