"use client";

import { ChevronDown } from "lucide-react";
import { NavigationMenu as Nav } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

/** shadcn's navigation menu, on our tokens. Each dropdown opens under its own tab. */
export const NavigationMenu = Nav.Root;

export function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof Nav.List>) {
  return <Nav.List className={cn("flex items-center sm:gap-1", className)} {...props} />;
}

export function NavigationMenuItem({ className, ...props }: React.ComponentProps<typeof Nav.Item>) {
  // On phones the dropdown lines up with the header, not the tab.
  return <Nav.Item className={cn("sm:relative", className)} {...props} />;
}

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Nav.Trigger>) {
  return (
    <Nav.Trigger
      className={cn(
        "group inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap transition-colors outline-none hover:bg-foreground/7 focus-visible:ring-3 focus-visible:ring-ring/60 data-[state=open]:bg-foreground/7 sm:px-4",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown
        aria-hidden
        className="size-3.5 transition-transform duration-300 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
      />
    </Nav.Trigger>
  );
}

export function NavigationMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof Nav.Content>) {
  return (
    <Nav.Content
      className={cn(
        "absolute top-full right-0 z-50 mt-1.5 w-[calc(100vw-2rem)] animate-rise-in rounded-2xl border border-foreground/10 bg-popover p-1.5 text-popover-foreground shadow-[0_18px_40px_-18px_var(--foreground)] sm:w-80",
        className,
      )}
      {...props}
    />
  );
}

export function NavigationMenuLink({ className, ...props }: React.ComponentProps<typeof Nav.Link>) {
  return (
    <Nav.Link
      className={cn(
        "flex flex-col gap-0.5 rounded-xl px-3 py-2.5 text-sm transition-colors outline-none hover:bg-foreground/7 focus-visible:ring-3 focus-visible:ring-ring/60",
        className,
      )}
      {...props}
    />
  );
}
