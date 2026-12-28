import type { Metadata } from "next";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Questions } from "@/components/landing/questions";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col gap-16 sm:gap-24">
      <HowItWorks />
      <Questions />
    </div>
  );
}
