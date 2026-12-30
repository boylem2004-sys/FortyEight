import { SERVICE_AREA } from "@fortyeight/core";
import { ChevronDown } from "lucide-react";
import { WeekendCountdown } from "./weekend-countdown";

const QUESTIONS = [
  {
    q: "How does Discover work?",
    a: "Swipe right on categories you like, then flip an activity for details. Pass or save your favorites and pick a time for anything you want to add to your weekend.",
  },
  {
    q: "Can my friends vote without an account?",
    a: "Yes. Choose Discover With Friends and share your invite. Everyone sees the same cards. Votes stay private until the round closes, when everyone with the link can see names and likes.",
  },
  {
    q: "What does it cost?",
    a: "FortyEight is free. You pay the places themselves for tickets, food, and entry.",
  },
  {
    q: "Do I need an account?",
    a: "No. An account just lets you open your plans on other devices.",
  },
  {
    q: "What area does it cover?",
    a: `Philadelphia and everything within ${SERVICE_AREA.radiusMiles} miles.`,
  },
  {
    q: "Where do the ideas come from?",
    a: "Local event calendars, sports schedules, and our own list of places. Check the website link before you go, since times and prices change.",
  },
] as const;

/** Native <details>, so it opens without JavaScript. Sharing a name closes the others. */
export function Questions() {
  return (
    <section
      id="questions"
      aria-labelledby="questions-title"
      className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12"
    >
      <div>
        <h2
          id="questions-title"
          className="text-3xl leading-none font-extrabold text-balance sm:text-5xl"
        >
          Good to know
        </h2>
        <WeekendCountdown className="mt-6 h-72 rounded-card max-lg:hidden" />
      </div>
      <div className="divide-y divide-foreground/10 glass rounded-card px-5 sm:px-8">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} name="questions" className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-4 font-semibold sm:text-lg [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="max-w-prose pb-5 text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
