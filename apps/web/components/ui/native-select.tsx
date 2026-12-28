import { ChevronDown } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

/** Styled native <select>. Native keeps keyboard and screen reader support for free. */
export function NativeSelect({
  className,
  children,
  quiet,
  ...props
}: React.ComponentProps<"select"> & {
  /** Small and plain, for controls that should not stand out. */
  quiet?: boolean;
}) {
  return (
    <div className={cn("relative", className)}>
      <select
        data-slot="native-select"
        className={cn(
          "w-full appearance-none rounded-full border outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40",
          quiet
            ? "h-8 border-foreground/15 bg-transparent pr-7 pl-3 text-xs hover:border-input"
            : "h-10 border-input bg-white/50 pr-9 pl-4 text-sm",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
          quiet ? "right-2.5 size-3" : "right-3.5 size-4",
        )}
      />
    </div>
  );
}
