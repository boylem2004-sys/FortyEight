import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** The home page's one button. Goes to the questions. */
export function HeroStart({ className }: { className?: string }) {
  return (
    <Button asChild size="lg" className={className}>
      <Link href="/plan">
        Plan my weekend
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  );
}
