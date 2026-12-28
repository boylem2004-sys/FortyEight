import { Skeleton } from "@/components/ui/skeleton";

/** Answers live in device storage. Shown until they have been read. */
export function StepSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:pt-4" aria-busy="true">
      <Skeleton className="h-16 w-2/3" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Skeleton className="h-96 w-full rounded-card" />
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    </div>
  );
}
