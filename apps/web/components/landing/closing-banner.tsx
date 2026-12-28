import { HeroStart } from "./hero-start";

/** One more way in, for people who read to the bottom. */
export function ClosingBanner() {
  return (
    <section
      aria-labelledby="closing-title"
      className="relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-card bg-foreground px-6 py-12 text-center text-background sm:py-20"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_20rem_at_50%_120%,var(--primary),transparent_70%)]"
      />
      <h2
        id="closing-title"
        className="text-3xl leading-none font-extrabold text-balance sm:text-6xl"
      >
        Your weekend won&apos;t plan itself
      </h2>
      <p className="max-w-md text-background/80 sm:text-lg">
        Two quick questions, then a list that fits your group.
      </p>
      <HeroStart
        label="Start planning"
        className="bg-background text-foreground hover:bg-background/90 max-sm:w-full"
      />
    </section>
  );
}
