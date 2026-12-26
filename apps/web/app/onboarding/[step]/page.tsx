import {
  isOnboardingStep,
  LEGACY_ONBOARDING_STEPS,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from "@fortyeight/core";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ActivitiesStep } from "@/components/onboarding/activities-step";
import { hrefForStep } from "@/lib/onboarding";

export const metadata: Metadata = { title: "What sounds good?" };

type Props = { params: Promise<{ step: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  // Old step URLs are built too, so saved links redirect instead of 404.
  return [...ONBOARDING_STEPS, ...Object.keys(LEGACY_ONBOARDING_STEPS)].map((step) => ({ step }));
}

export default async function OnboardingStepPage({ params }: Props) {
  const { step } = await params;
  if (step === "activities") return <ActivitiesStep />;
  const current = isOnboardingStep(step)
    ? step
    : (LEGACY_ONBOARDING_STEPS as Record<string, OnboardingStep>)[step];
  if (current) redirect(hrefForStep(current));
  notFound();
}
