import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
const STEPS = [
  { title: "Answer four questions", body: "What, who, when, and how much." },
  { title: "See what fits", body: "Real events and places, with prices when we have them." },
  { title: "Build a timeline", body: "Add what you like, then share it." },
] as const;

export function HowItWorks() {
  return (
    <section
      id="steps"
      aria-labelledby="how-it-works"
      className="grid scroll-mt-20 gap-8 rounded-card bg-primary p-6 text-primary-foreground sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-14"
    >
      <div>
        <h1 id="how-it-works" className="text-4xl leading-none font-extrabold sm:text-6xl">
          How it works
        </h1>
        <ol className="mt-8 flex flex-col gap-6">
          {STEPS.map(({ title, body }, i) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden
                className="w-8 shrink-0 font-display text-4xl leading-none font-extrabold"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl leading-tight font-bold">{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <Button asChild size="lg" className="mt-8">
          <Link href="/">
            Plan my weekend
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
      {/* A small drawing of the real timeline. */}
      <div aria-hidden className="h-64 text-foreground select-none sm:h-80">
        <TimelinePreview />
      </div>
    </section>
  );
}

function TimelinePreview() {
  const days = [
    { day: "Fri", blocks: [{ label: "Dinner", top: "42%", height: "34%" }] },
    {
      day: "Sat",
      blocks: [
        { label: "Hike", top: "4%", height: "36%" },
        { label: "Concert", top: "56%", height: "40%" },
      ],
    },
    { day: "Sun", blocks: [{ label: "Brunch", top: "14%", height: "32%" }] },
  ];
  return (
    <div className="flex h-full w-full gap-2 rounded-2xl bg-panel p-3">
      {days.map(({ day, blocks }) => (
        <div key={day} className="flex flex-1 flex-col gap-1 text-center text-xs font-bold">
          {day}
          <div className="relative flex-1 rounded-lg bg-foreground/5">
            {blocks.map(({ label, top, height }) => (
              <span
                key={label}
                className="absolute inset-x-0.5 rounded-md bg-primary px-1 text-left leading-snug font-semibold text-primary-foreground"
                style={{ top, height }}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
