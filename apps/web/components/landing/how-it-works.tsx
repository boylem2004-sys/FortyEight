import { ArrowRight } from "lucide-react";
import Image from "next/image";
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
      className="grid scroll-mt-20 gap-8 rounded-card bg-cream p-6 sm:p-10 lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-10 lg:p-12"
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
          <Link href="/?planner=1">
            Plan my weekend
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="mt-3 sm:ml-2">
          <Link href="/?discover=1">Start Discovering</Link>
        </Button>
      </div>
      {/* The drawing lives in brand/hero. */}
      <Image
        src="/hero.svg"
        alt="Four dogs crammed into the back of a green van, driving off for the weekend."
        width={1036}
        height={744}
        loading="eager"
        className="h-auto w-full"
      />
    </section>
  );
}
