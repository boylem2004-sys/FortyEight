import { LoaderCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** Same layout as the results, so nothing jumps when they arrive. */
export function ResultsSkeleton({ label = "Loading your plan..." }: { label?: string }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <p role="status" aria-live="polite" className="flex items-center gap-2 text-lg font-semibold">
        <LoaderCircle aria-hidden className="size-5 text-primary motion-safe:animate-spin" />
        {label}
      </p>
      <Skeleton className="h-10 w-4/5 sm:w-1/2" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(24rem,2fr)] lg:items-start">
        <Skeleton className="h-52 w-full rounded-card bg-panel lg:order-last lg:h-96" />
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex h-60 flex-col gap-3 glass rounded-card p-4">
              <div className="flex gap-3">
                <Skeleton className="size-11 shrink-0 rounded-md" />
                <div className="flex flex-1 flex-col justify-center gap-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-2/5" />
              <Skeleton className="mt-auto h-6 w-1/2 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
