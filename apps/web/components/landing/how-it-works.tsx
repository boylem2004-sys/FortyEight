import { Beer, Check, Minus, Music, Plus, Trees, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const STEPS: readonly { title: string; body: string; preview: ReactNode }[] = [
  {
    title: "Tap what sounds good",
    body: "Concerts, food, games, the outdoors.",
    preview: <PicksPreview />,
  },
  {
    title: "Say who, when, and how much",
    body: "This weekend, or any dates in the next two weeks.",
    preview: <GroupPreview />,
  },
  {
    title: "Build your weekend",
    body: "See everything that fits, add what you like to a timeline, and share it.",
    preview: <TimelinePreview />,
  },
];

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-it-works" className="scroll-mt-20">
      <h2 id="how-it-works" className="text-3xl leading-none font-extrabold sm:text-5xl">
        How it works
      </h2>
      <ol className="mt-6 grid gap-3 md:grid-cols-3 md:gap-4">
        {STEPS.map(({ title, body, preview }, i) => (
          <li key={title} className="glass glass-hover flex flex-col rounded-card p-2">
            {/* Small drawings of the real screens. */}
            <div
              aria-hidden
              className="grid h-40 place-items-center overflow-hidden rounded-[22px] bg-primary/12 p-4 select-none sm:h-48"
            >
              {preview}
            </div>
            <div className="flex gap-3 p-4">
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-sm font-semibold text-background"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="pt-1 text-lg leading-tight font-bold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PicksPreview() {
  const picks = [
    { label: "Live music", icon: Music, on: true },
    { label: "Dinner", icon: Utensils, on: true },
    { label: "Hikes", icon: Trees, on: false },
    { label: "Drinks", icon: Beer, on: true },
  ];
  return (
    <div className="grid w-full max-w-72 grid-cols-2 gap-2">
      {picks.map(({ label, icon: Icon, on }) => (
        <span
          key={label}
          className={cn(
            "flex items-center gap-2 rounded-xl p-2.5 text-sm font-semibold",
            on ? "bg-primary text-primary-foreground" : "bg-white/80",
          )}
        >
          <Icon className="size-4 shrink-0" />
          {label}
          {on && <Check className="ml-auto size-4 shrink-0" />}
        </span>
      ))}
    </div>
  );
}

function GroupPreview() {
  const round = "grid size-9 place-items-center rounded-full bg-white/80 [&_svg]:size-4";
  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-4">
      <div className="flex items-center gap-4">
        <span className={round}>
          <Minus />
        </span>
        <span className="font-display text-4xl leading-none font-extrabold">4</span>
        <span className={round}>
          <Plus />
        </span>
      </div>
      <div className="flex w-full gap-1 rounded-full bg-white/80 p-1 text-center text-sm font-semibold">
        <span className="flex-1 py-1.5">$25</span>
        <span className="flex-1 rounded-full bg-primary py-1.5 text-primary-foreground">$50</span>
        <span className="flex-1 py-1.5">$100</span>
      </div>
    </div>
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
    <div className="flex h-full w-full max-w-72 gap-1.5 rounded-xl bg-panel p-2">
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
