import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** A small rounded square with an icon in it. Decoration only. */
export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="icon-tile"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-md bg-foreground text-background [&_svg]:size-5",
        className,
      )}
    >
      <Icon />
    </span>
  );
}
