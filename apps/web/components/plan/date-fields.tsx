"use client";

import { addDays, formatDateRange, MAX_DAYS_OUT, type DateRange } from "@fortyeight/core";
import { ChipRadioGroup } from "@/components/onboarding/chip-group";
import { FieldError } from "@/components/onboarding/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type DateMode = "weekend" | "custom";

interface Props {
  mode: DateMode;
  onModeChange: (mode: DateMode) => void;
  weekend: DateRange;
  custom: DateRange;
  onCustomChange: (range: DateRange) => void;
  today: string;
  error?: string;
}

/** "This weekend" by default, or any dates in the next two weeks. */
export function DateFields({
  mode,
  onModeChange,
  weekend,
  custom,
  onCustomChange,
  today,
  error,
}: Props) {
  const maxDate = addDays(today, MAX_DAYS_OUT);
  const errorProps = error
    ? ({ "aria-invalid": true, "aria-describedby": "dates-error" } as const)
    : {};
  return (
    <div className="flex flex-col gap-3">
      <ChipRadioGroup<DateMode>
        legend="When"
        fill
        options={[
          { value: "weekend", label: "This weekend" },
          { value: "custom", label: "Pick dates" },
        ]}
        value={mode}
        onChange={onModeChange}
      />
      {mode === "weekend" ? (
        <p className="text-sm text-muted-foreground">{formatDateRange(weekend)}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="date-start">From</Label>
            <Input
              id="date-start"
              type="date"
              min={today}
              max={maxDate}
              value={custom.start}
              onChange={(e) => onCustomChange({ ...custom, start: e.target.value })}
              {...errorProps}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="date-end">To</Label>
            <Input
              id="date-end"
              type="date"
              min={custom.start || today}
              max={maxDate}
              value={custom.end}
              onChange={(e) => onCustomChange({ ...custom, end: e.target.value })}
              {...errorProps}
            />
          </div>
        </div>
      )}
      <FieldError id="dates-error" message={error} />
    </div>
  );
}
