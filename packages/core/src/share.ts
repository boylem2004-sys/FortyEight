import { formatClock, formatDateRange, formatDayLabel } from "./dates";
import type { Plan } from "./schemas/plan";
import { timelineDays } from "./timeline";

/**
 * Plain text for the share sheet or clipboard: the timeline, day by day.
 * Plain text so it works in any chat app.
 */
export function planShareText(plan: Plan): string {
  const { dateRange, timezone } = plan.input;
  const days = timelineDays(plan)
    .filter((day) => day.blocks.length > 0)
    .flatMap(({ date, blocks }) => [
      "",
      formatDayLabel(date),
      ...blocks.map(({ entry, item }) => {
        const where = item.venueName ? ` (${item.venueName})` : "";
        const from = formatClock(entry.startsAt, timezone);
        return `${from} to ${formatClock(entry.endsAt, timezone)}: ${item.title}${where}`;
      }),
    ]);
  return [
    `Weekend plan near ${plan.location.label}, ${formatDateRange(dateRange)}:`,
    ...days,
    "",
    "Which ones are you in for?",
  ].join("\n");
}
