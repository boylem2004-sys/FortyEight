import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The golden retriever and "48". The logo says 48, but the name is FortyEight,
 * so that is what screen readers hear. The drawing lives in brand/logo.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.svg"
      alt="FortyEight"
      width={1052}
      height={448}
      loading="eager"
      className={cn("h-9 w-auto", className)}
    />
  );
}
