const STEPS = [
  { title: "Tap what sounds good", body: "Concerts, food, games, the outdoors." },
  {
    title: "Say who, when, and how much",
    body: "This weekend, or any dates in the next two weeks.",
  },
  {
    title: "Build your weekend",
    body: "See everything that fits, add what you like to a timeline, and share it.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-it-works" className="scroll-mt-20 py-12 sm:py-section">
      <h2 id="how-it-works" className="text-3xl font-extrabold sm:text-5xl">
        How it works
      </h2>
      <ol className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {STEPS.map(({ title, body }, i) => (
          <li
            key={title}
            className="glass glass-hover flex gap-4 rounded-card p-5 sm:flex-col sm:p-6"
          >
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-background text-sm font-semibold"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
