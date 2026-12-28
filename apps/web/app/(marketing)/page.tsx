import { SERVICE_AREA } from "@fortyeight/core";
import { HeroStart } from "@/components/landing/hero-start";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MoodPicker } from "@/components/landing/mood-picker";
import { Questions } from "@/components/landing/questions";
import { WeekendCountdown } from "@/components/landing/weekend-countdown";

/** What it does and the button, then ways in, how it works, and common questions. */
export default function LandingPage() {
  return (
    <div className="flex flex-col gap-16 sm:gap-24">
      <section className="grid animate-rise-in gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
        <div className="flex flex-col items-start">
          <h1 className="text-[clamp(3.25rem,14.5vw,7rem)] leading-[0.88] font-extrabold tracking-tight lg:text-[clamp(4.5rem,7.6vw,11rem)]">
            Find your Philly weekend
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-snug text-pretty sm:text-2xl">
            Real events and places within {SERVICE_AREA.radiusMiles} miles, matched to your group
            and your budget.
          </p>
          <HeroStart className="mt-7 max-sm:w-full" />
          <p className="mt-3 text-sm text-muted-foreground">Free. No account needed.</p>
        </div>
        {/* A big photo goes here once we have our own. */}
        <WeekendCountdown className="h-80 rounded-card sm:h-[28rem] lg:h-[calc(100svh-9rem)] lg:max-h-[60rem] lg:min-h-[30rem]" />
      </section>

      <MoodPicker />
      <HowItWorks />
      <Questions />
    </div>
  );
}
