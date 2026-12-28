import type * as React from "react";

/** Matches the handle width in the `range-handle` utility. */
const HANDLE = 28;

type InputProps = Omit<React.ComponentProps<"input">, "type" | "min" | "max" | "step" | "value"> & {
  value: number;
};

interface Props {
  max: number;
  step: number;
  start: InputProps;
  end: InputProps;
}

/**
 * One track with a handle at each end. Two real range inputs stacked up, so the
 * keyboard and screen readers get two normal sliders. Label each from outside.
 */
export function RangeSlider({ max, step, start, end }: Props) {
  const at = (value: number) => {
    const part = max > 0 ? value / max : 0;
    return `calc(${part * 100}% + ${HANDLE / 2 - part * HANDLE}px)`;
  };
  // When both handles sit at the right edge, only the start one can move away.
  const startOnTop = start.value > max / 2;

  return (
    <div className="relative h-11">
      <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-muted" />
      <div
        className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-primary"
        style={{ left: at(start.value), right: `calc(100% - ${at(end.value)})` }}
      />
      <input
        {...start}
        type="range"
        min={0}
        max={max}
        step={step}
        className={startOnTop ? "range-handle z-10" : "range-handle"}
      />
      <input {...end} type="range" min={0} max={max} step={step} className="range-handle" />
    </div>
  );
}
