import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap transition-[background-color,box-shadow,translate,scale,background-position] duration-300 ease-out outline-none active:scale-[0.98] motion-reduce:transition-colors motion-reduce:active:scale-100 focus-visible:ring-3 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-background hover:bg-foreground/85 hover:shadow-[0_12px_24px_-14px_var(--foreground)] motion-safe:hover:-translate-y-0.5",
        secondary:
          "glass glass-hover text-foreground [--glass-rim:color-mix(in_oklab,var(--foreground)_22%,transparent)]",
        outline:
          "border border-foreground/80 bg-transparent text-foreground hover:bg-foreground/10",
        ghost: "hover:bg-foreground/5",
        link: "text-link underline-offset-4 hover:underline",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-8 px-4 text-xs",
        lg: "h-13 px-7 text-[17px]",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
