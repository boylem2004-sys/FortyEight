import { Skeleton } from "@/components/ui/skeleton";

/** Answers live in device storage. Shown until they have been read. */
export function StepSkeleton() {
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6" aria-busy="true">
      <Skeleton className="h-2 w-full" />
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
