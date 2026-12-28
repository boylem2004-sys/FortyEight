import { Skeleton } from "@/components/ui/skeleton";

export function ResultsSkeleton({ label = "Loading your plan..." }: { label?: string }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <p role="status" aria-live="polite" className="text-sm font-medium text-muted-foreground">
        {label}
      </p>
      <Skeleton className="h-9 w-2/3" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-44 w-full rounded-card" />
        ))}
      </div>
    </div>
  );
}
