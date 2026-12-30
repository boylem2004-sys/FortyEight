"use client";

import { Check, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { EVENT_TYPES } from "@fortyeight/core";
import { CategoryImage } from "@/components/category-image";
import { cn } from "@/lib/utils";

interface Option<T extends string | number> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

const chipClass =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-input bg-white/50 px-4 py-2.5 text-sm font-semibold transition-[background-color,color,border-color,scale,translate,box-shadow] duration-200 select-none hover:bg-white hover:shadow-[0_10px_20px_-14px_var(--foreground)] active:scale-95 motion-safe:hover:-translate-y-0.5 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/60";

const tileClass =
  "group/tile relative flex min-h-15 cursor-pointer items-center gap-2.5 rounded-2xl border border-input/50 bg-white/50 p-2.5 text-sm leading-tight font-semibold transition-[background-color,color,border-color,scale,translate,box-shadow] duration-200 select-none last:odd:col-span-2 hover:bg-white hover:shadow-[0_10px_20px_-14px_var(--foreground)] active:scale-[0.97] motion-safe:hover:-translate-y-0.5 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/60";

interface ChipCheckboxGroupProps<T extends string> {
  legend: string;
  hideLegend?: boolean;
  options: readonly Option<T>[];
  value: readonly T[];
  onChange: (next: T[]) => void;
  errorId?: string;
  invalid?: boolean;
}

/** Multi-select tiles with icons. Real checkboxes underneath, so keyboard and screen readers just work. */
export function ChipCheckboxGroup<T extends string>({
  legend,
  hideLegend,
  options,
  value,
  onChange,
  errorId,
  invalid,
}: ChipCheckboxGroupProps<T>) {
  const name = useId();
  const toggle = (v: T, checked: boolean) =>
    onChange(checked ? [...value, v] : value.filter((x) => x !== v));

  return (
    <fieldset aria-describedby={invalid ? errorId : undefined} aria-invalid={invalid || undefined}>
      <legend className={cn("mb-3 text-sm font-semibold", hideLegend && "sr-only")}>
        {legend}
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {options.map((o) => {
          const checked = value.includes(o.value);
          const Icon = o.icon;
          const scene = EVENT_TYPES.find((type) => type === String(o.value));
          return (
            <label key={o.value} className={cn(tileClass, scene && "photo-option")}>
              <input
                type="checkbox"
                name={name}
                className="sr-only"
                checked={checked}
                onChange={(e) => toggle(o.value, e.target.checked)}
              />
              {scene ? (
                <CategoryImage type={scene} />
              ) : (
                Icon && (
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-foreground transition-colors group-has-checked/tile:bg-white/20 group-has-checked/tile:text-primary-foreground"
                  >
                    <Icon className="size-5" />
                  </span>
                )
              )}
              <span className="pr-4">{o.label}</span>
              {checked && <Check aria-hidden className="absolute top-2 right-2 size-4" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface ChipRadioGroupProps<T extends string | number> {
  legend: string;
  hideLegend?: boolean;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (next: T) => void;
  /** Stretch the chips so each row fills the width. */
  fill?: boolean;
}

/** Single-select chips backed by native radio buttons (arrow keys move between them). */
export function ChipRadioGroup<T extends string | number>({
  legend,
  hideLegend,
  options,
  value,
  onChange,
  fill,
}: ChipRadioGroupProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className={cn("mb-3 text-sm font-semibold", hideLegend && "sr-only")}>
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={String(o.value)}
            className={cn(chipClass, fill && "flex-1 justify-center whitespace-nowrap")}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
