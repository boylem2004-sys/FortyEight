import { SERVICE_AREA } from "@fortyeight/core";
import { ChevronDown } from "lucide-react";

const QUESTIONS = [
  {
    q: "Do I need an account?",
    a: "No. Without one, your plan stays on this device. An account lets you open it on your other devices.",
  },
  {
    q: "Is it free?",
    a: "Yes, planning is free. Tickets, food, and entry are paid to the places themselves.",
  },
  {
    q: "What area does it cover?",
    a: `Philadelphia and everything within ${SERVICE_AREA.radiusMiles} miles of it.`,
  },
  {
    q: "Where do the ideas come from?",
    a: "Local event calendars, sports schedules, and our own list of places. Times and prices can change, so check the website link before you go.",
  },
  {
    q: "How do I share a plan?",
    a: "Add something to your timeline, then tap Share plan. Your group gets the list with days and times.",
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
        <p className="mt-2 text-muted-foreground sm:text-lg">Quick answers before you start.</p>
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
