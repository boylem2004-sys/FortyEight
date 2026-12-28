"use client";

import {
  BUDGET_PRESETS,
  CATEGORY_LABELS,
  formatDayLabel,
  RADIUS_OPTIONS,
  type Category,
  type IsoDate,
  type ResultFilters,
} from "@fortyeight/core";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

interface Props {
  filters: ResultFilters;
  onChange: (next: ResultFilters) => void;
  categories: Category[];
  days: IsoDate[];
  radiusMiles: number;
}

const PRICE_OPTIONS = BUDGET_PRESETS.filter((p) => p.maxCents !== null);

export function ResultsFilters({ filters, onChange, categories, days, radiusMiles }: Props) {
  const distances = RADIUS_OPTIONS.filter((r) => r < radiusMiles);
  return (
    <div
      role="group"
      aria-labelledby="filters-title"
      className="flex flex-wrap items-center gap-2 text-muted-foreground"
    >
      <h3 id="filters-title" className="font-sans text-xs font-semibold max-sm:w-full sm:mr-1">
        Filters
      </h3>
      <div className="max-sm:w-[calc(50%-0.25rem)]">
        <Label htmlFor="filter-category" className="sr-only">
          Category
        </Label>
        <NativeSelect
          quiet
          id="filter-category"
          value={filters.category ?? ""}
          onChange={(e) =>
            onChange({ ...filters, category: (e.target.value || null) as Category | null })
          }
        >
          <option value="">Any category</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="max-sm:w-[calc(50%-0.25rem)]">
        <Label htmlFor="filter-price" className="sr-only">
          Max price
        </Label>
        <NativeSelect
          quiet
          id="filter-price"
          value={filters.maxPriceCents ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              maxPriceCents: e.target.value === "" ? null : Number(e.target.value),
            })
          }
        >
          <option value="">Any price</option>
          {PRICE_OPTIONS.map((p) => (
            <option key={p.id} value={p.maxCents ?? ""}>
              {p.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="max-sm:w-[calc(50%-0.25rem)]">
        <Label htmlFor="filter-distance" className="sr-only">
          Distance
        </Label>
        <NativeSelect
          quiet
          id="filter-distance"
          value={filters.maxDistanceMiles ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              maxDistanceMiles: e.target.value === "" ? null : Number(e.target.value),
            })
          }
        >
          <option value="">Within {radiusMiles} mi</option>
          {distances.map((d) => (
            <option key={d} value={d}>
              Within {d} mi
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="max-sm:w-[calc(50%-0.25rem)]">
        <Label htmlFor="filter-day" className="sr-only">
          Day
        </Label>
        <NativeSelect
          quiet
          id="filter-day"
          value={filters.day ?? ""}
          onChange={(e) => onChange({ ...filters, day: e.target.value || null })}
        >
          <option value="">Any day</option>
          {days.map((d) => (
            <option key={d} value={d}>
              {formatDayLabel(d)}
            </option>
          ))}
        </NativeSelect>
      </div>
    </div>
  );
}
