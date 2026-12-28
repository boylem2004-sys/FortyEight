import type * as React from "react";
import { cn } from "@/lib/utils";

/** A gray stand-in with a light that sweeps across it. */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-shimmer rounded-2xl bg-muted", className)}
      {...props}
    />
  );
}
