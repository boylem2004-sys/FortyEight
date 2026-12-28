import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconTile } from "./icon-tile";

interface Props {
  icon: LucideIcon;
  /** A heading of the right level, or plain text. */
  title: ReactNode;
  description?: ReactNode;
  /** Buttons. */
  children?: ReactNode;
  className?: string;
}

/** What to show where there is nothing yet: an icon, one line, and a way forward. */
export function Empty({ icon, title, description, children, className }: Props) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex flex-col items-center gap-4 rounded-card border border-dashed border-input/60 px-6 py-8 text-center text-balance",
        className,
      )}
    >
      <IconTile icon={icon} className="size-12 [&_svg]:size-6" />
      <div className="flex max-w-sm flex-col gap-1">
        <div className="text-lg font-bold">{title}</div>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
