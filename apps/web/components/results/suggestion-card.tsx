import {
  CATEGORY_LABELS,
  describePrice,
  firstSentence,
  formatDistance,
  formatEventWhen,
  type Suggestion,
} from "@fortyeight/core";
import { Check, ExternalLink, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Props {
  item: Suggestion;
  groupSize: number;
  timezone: string;
  /** When it is on the timeline, like "Sat, Nov 14, 7:00 PM to 10:00 PM". */
  planned: string | null;
  onPick: () => void;
}

/** One option. The card adds it to the weekend, and the website has its own link. */
export function SuggestionCard({ item, groupSize, timezone, planned, onPick }: Props) {
  const when = formatEventWhen(item, timezone);
  const where = [item.venueName, formatDistance(item.distanceMiles)].filter(Boolean).join(" · ");
  const price = describePrice(item, groupSize);
  const titleId = `item-${item.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  return (
    <Card
      className="glass-hover group relative flex h-full flex-col gap-1.5 p-4 text-sm"
      aria-labelledby={titleId}
      role="article"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="accent">{CATEGORY_LABELS[item.category]}</Badge>
        {!item.verified && (
          <Badge variant="warning" title="Found by AI web research. Double check the details.">
            Unverified
          </Badge>
        )}
      </div>

      <h3 id={titleId} className="text-lg leading-tight font-bold">
        {item.title}
      </h3>

      <p>{when}</p>
      {where && <p className="text-muted-foreground">{where}</p>}
      <p>
        <span className="font-semibold">{price.perPerson}</span>
        {price.group && <span className="block text-muted-foreground">{price.group}</span>}
      </p>
      {item.fitReason && (
        <p className="text-muted-foreground">
          <span className="sr-only">Why this fits: </span>
          {firstSentence(item.fitReason)}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
        {/* Stretches over the whole card, so a tap anywhere but the link works. */}
        <button
          type="button"
          onClick={onPick}
          aria-describedby={titleId}
          className="inline-flex min-h-6 items-center gap-1.5 text-left font-semibold after:absolute after:inset-0 after:rounded-card"
        >
          {planned ? (
            <>
              <Check aria-hidden className="size-4 shrink-0 text-success" />
              <span>
                <span className="sr-only">Change time: </span>
                {planned}
              </span>
            </>
          ) : (
            <>
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-background transition-transform duration-300 motion-safe:group-hover:rotate-90">
                <Plus aria-hidden className="size-4" />
              </span>
              Add to weekend
            </>
          )}
        </button>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link relative z-10 -m-2 inline-flex shrink-0 items-center gap-1.5 rounded-full p-2 font-semibold text-link underline-offset-4 hover:underline"
          >
            Website
            <span className="sr-only"> for {item.title} (opens in a new tab)</span>
            <ExternalLink
              aria-hidden
              className="size-4 transition-transform duration-300 motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-hover/link:-translate-y-0.5"
            />
          </a>
        )}
      </div>
    </Card>
  );
}
