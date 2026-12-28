import Link from "next/link";
import { Logo } from "@/components/logo";

const linkClass =
  "rounded-full text-foreground/85 underline-offset-4 transition-colors hover:text-foreground hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-foreground/10">
      {/* Extra room at the bottom, so the floating button on results never covers it. */}
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-8 gap-y-3 px-gutter pt-6 pb-20 text-sm lg:pb-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Logo />
          <p className="text-muted-foreground">Made near Philadelphia by Michael and Liam.</p>
        </div>
        <nav aria-label="Footer" className="flex gap-5">
          <Link href="/how-it-works" className={linkClass}>
            How it works
          </Link>
          <Link href="/how-it-works#questions" className={linkClass}>
            Questions
          </Link>
        </nav>
      </div>
    </footer>
  );
}
