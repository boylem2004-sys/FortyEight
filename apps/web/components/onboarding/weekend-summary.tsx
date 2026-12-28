import { EVENT_TYPE_LABELS, type EventType } from "@fortyeight/core";
import { CalendarDays, Users, Wallet, type LucideIcon } from "lucide-react";
import { EVENT_TYPE_ICONS } from "@/lib/activity-icons";

interface Props {
  eventTypes: readonly EventType[];
  group?: string;
  when?: string;
  budget?: string;
}

/** The answers so far, beside the questions. Wide screens only, phones have no room to spare. */
export function WeekendSummary({ eventTypes, group, when, budget }: Props) {
  return (
    <section
      aria-labelledby="summary-title"
      className="mt-4 hidden flex-col gap-4 glass glass-cream rounded-card p-6 lg:flex"
    >
      <h2 id="summary-title" className="text-xl leading-none font-extrabold">
        Your weekend so far
      </h2>
      {eventTypes.length === 0 ? (
        <p className="text-sm text-muted-foreground">Your picks show up here as you tap them.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {eventTypes.map((type) => {
            const Icon = EVENT_TYPE_ICONS[type];
            return (
              <li
                key={type}
                className="inline-flex animate-rise-in items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-sm font-semibold"
              >
                <Icon aria-hidden className="size-4 text-primary" />
                {EVENT_TYPE_LABELS[type]}
              </li>
            );
          })}
        </ul>
      )}
      {(group || when || budget) && (
        <dl className="flex flex-col divide-y divide-foreground/10 border-t border-foreground/10 text-sm">
          <Row icon={Users} label="Group" value={group} />
          <Row icon={CalendarDays} label="Dates" value={when} />
          <Row icon={Wallet} label="Each" value={budget} />
        </dl>
      )}
    </section>
  );
}

function Row({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 py-3 last:pb-0">
      <Icon aria-hidden className="size-4 text-muted-foreground" />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="ml-auto text-right font-semibold">{value}</dd>
    </div>
  );
}
