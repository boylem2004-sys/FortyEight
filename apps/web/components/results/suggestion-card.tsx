import {
  CATEGORY_LABELS,
  describePrice,
  firstSentence,
  formatDistance,
  formatEventTime,
  type Suggestion,
} from "@fortyeight/core";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Props {
  item: Suggestion;
  rank: number;
  groupSize: number;
  timezone: string;
}

/** One pick. The whole card opens the event page when there is one. */
export function SuggestionCard({ item, rank, groupSize, timezone }: Props) {
  const when = item.startsAt ? formatEventTime(item.startsAt, timezone) : "Open all weekend";
  const where = [item.venueName, formatDistance(item.distanceMiles)].filter(Boolean).join(" · ");
  const price = describePrice(item, groupSize);
  const titleId = `item-${item.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  return (
    <Card
      className="relative flex h-full flex-col gap-2 p-5 text-sm transition-shadow has-[a:hover]:ring-1 has-[a:hover]:ring-input"
      aria-labelledby={titleId}
      role="article"
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold text-muted-foreground">
          <span className="sr-only">Pick </span>
          <span aria-hidden>#</span>
          {rank}
        </span>
        <Badge variant="accent">{CATEGORY_LABELS[item.category]}</Badge>
        {!item.verified && (
          <Badge variant="warning" title="Found by AI web research. Double check the details.">
            Unverified
          </Badge>
        )}
        {item.url && (
          <ExternalLink aria-hidden className="ml-auto size-4 shrink-0 text-muted-foreground" />
        )}
      </div>

      <h2 id={titleId} className="text-lg leading-snug font-semibold">
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded after:absolute after:inset-0 after:rounded-card"
          >
            {item.title}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          item.title
        )}
      </h2>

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
    </Card>
  );
}
