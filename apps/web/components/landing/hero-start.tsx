"use client";

import { firstIncompleteStep } from "@fortyeight/core";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { hrefForStep } from "@/lib/onboarding";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";

/** Starts the questions. People who already answered skip ahead to the last screen. */
export function HeroStart({
  className,
  label = "Find my weekend",
}: {
  className?: string;
  label?: string;
}) {
  const hydrated = useHydrated();
  const step = useOnboardingStore((s) => firstIncompleteStep(s.draft));
  return (
    <Button asChild size="lg" className={className}>
      <Link href={hrefForStep(hydrated ? (step ?? "group") : "activities")}>
        {label}
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  );
}
