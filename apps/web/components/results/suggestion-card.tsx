import {
  CATEGORY_LABELS,
  describePrice,
  describeWhen,
  firstSentence,
  formatDistance,
  type DateRange,
  type Suggestion,
} from "@fortyeight/core";
import { Check, Clock, ExternalLink, MapPin, Plus, Wallet, type LucideIcon } from "lucide-react";
import { memo, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { CATEGORY_LOOKS } from "@/lib/activity-icons";
import { VenueVisual } from "@/components/venue-visual";
import { cn } from "@/lib/utils";

interface Props {
  item: Suggestion;
  groupSize: number;
  timezone: string;
  dateRange: DateRange;
  /** When it is on the timeline, like "Sat, Nov 14, 7:00 PM to 10:00 PM". */
  planned: string | null;
  onPick: (id: string) => void;
  /** Pointed at or tabbed to, so the timeline can show when it is on. */
  onPreview: (id: string | null) => void;
}

/**
 * One option. The card adds it to the weekend, and the website has its own link.
 * Memoized, so pointing at one card does not redraw the whole list.
 */
export const SuggestionCard = memo(function SuggestionCard({
  item,
  groupSize,
  timezone,
  dateRange,
  planned,
  onPick,
  onPreview,
}: Props) {
  const when = describeWhen(item, dateRange, timezone);
  const where = [item.venueName, formatDistance(item.distanceMiles)].filter(Boolean).join(" · ");
  const price = describePrice(item, groupSize);
  const titleId = `item-${item.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  const { icon, tone } = CATEGORY_LOOKS[item.category];

  return (
    <Card
      className={cn(
        "result-card glass-hover group relative flex h-full flex-col gap-3 p-4 text-sm",
        planned && "ring-2 ring-primary",
      )}
      aria-labelledby={titleId}
      role="article"
      onPointerEnter={(e) => e.pointerType === "mouse" && onPreview(item.id)}
      onPointerLeave={() => onPreview(null)}
      onFocus={(e) => e.target.matches(":focus-visible") && onPreview(item.id)}
      onBlur={() => onPreview(null)}
    >
      <div className="result-photo">
        <VenueVisual item={item} />
      </div>
      <div className="flex items-start gap-3">
        <IconTile icon={icon} className={cn("size-11", tone)} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-xs font-semibold text-muted-foreground">
              {CATEGORY_LABELS[item.category]}
            </span>
            {!item.verified && (
              <Badge variant="warning" title="Found by AI web research. Double check the details.">
                Unverified
              </Badge>
            )}
          </div>
          <h3 id={titleId} className="text-lg leading-tight font-bold [overflow-wrap:anywhere]">
            {item.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Detail icon={Clock}>
          <span className="font-semibold">{when.days}</span>
          {when.hours && <span className="block">{when.hours}</span>}
        </Detail>
        {where && <Detail icon={MapPin}>{where}</Detail>}
        <Detail icon={Wallet}>
          <span className="font-semibold">{price.perPerson}</span>
          {price.group && <span className="block text-muted-foreground">{price.group}</span>}
        </Detail>
      </div>
      {item.fitReason && (
        <p className="text-muted-foreground">
          <span className="sr-only">Why this fits: </span>
          {firstSentence(item.fitReason)}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-foreground/10 pt-3">
        {/* Stretches over the whole card, so a tap anywhere but the link works. */}
        <button
          type="button"
          onClick={() => onPick(item.id)}
          aria-describedby={titleId}
          className="inline-flex min-h-6 items-center gap-1.5 text-left font-semibold after:absolute after:inset-0 after:rounded-card"
        >
          {planned ? (
            <>
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <Check aria-hidden className="size-4" />
              </span>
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
});

function Detail({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex gap-2">
      <Icon aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
