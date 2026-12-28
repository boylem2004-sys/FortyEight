import { BubbleWords } from "@/components/bubble-words";
import { ClosingBanner } from "@/components/landing/closing-banner";
import { HeroStart } from "@/components/landing/hero-start";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MoodPicker } from "@/components/landing/mood-picker";
import { Questions } from "@/components/landing/questions";
import { WeekendCountdown } from "@/components/landing/weekend-countdown";

/** The hook and the button, then ways in, how it works, and common questions. */
export default function LandingPage() {
  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      <section className="grid animate-rise-in items-center gap-6 text-center sm:pt-10 lg:min-h-[calc(100svh-12rem)] lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:text-left">
        <WeekendCountdown className="lg:order-2" />
        <div className="flex flex-col items-center lg:items-start">
          <h1 className="text-5xl leading-[0.95] font-extrabold text-balance sm:text-7xl lg:text-[clamp(5rem,7.5vw,9rem)]">
            <BubbleWords text="48 hours. Make them count." />
          </h1>
          <p className="mt-4 max-w-xl text-[17px] leading-normal text-pretty text-muted-foreground sm:text-2xl">
            Things to do around Philadelphia that fit your group and your budget.
          </p>
          <HeroStart className="mt-6 max-sm:w-full" />
          <p className="mt-3 text-xs text-muted-foreground">
            No account needed. Takes about a minute.
          </p>
        </div>
      </section>

      <MoodPicker />
      <HowItWorks />
      <Questions />
      <ClosingBanner />
    </div>
  );
}
