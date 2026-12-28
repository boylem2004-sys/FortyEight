import Link from "next/link";
import { AccountLink } from "@/components/account/account-link";
import { Logo } from "@/components/logo";

/**
 * On Vercel preview deploys, a thin strip says which branch you are looking at.
 * VERCEL_ENV and VERCEL_GIT_COMMIT_REF are set by Vercel at build time.
 * Nothing shows on production or in local dev.
 */
function PreviewStrip() {
  if (process.env.VERCEL_ENV !== "preview") return null;
  const branch = process.env.VERCEL_GIT_COMMIT_REF;
  return (
    <div className="border-b border-highlight/30 bg-highlight-wash px-gutter py-1.5 text-center text-xs font-semibold text-highlight [overflow-wrap:anywhere]">
      Preview{branch ? ` of ${branch}` : ""}, not the live site
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 glass glass-blur border-x-0 border-t-0">
      <PreviewStrip />
      <div className="mx-auto flex h-14 w-full max-w-page items-center justify-between px-gutter">
        <Link href="/" className="rounded-full" aria-label="FortyEight home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/plan"
            className="rounded-full text-sm font-semibold transition-colors hover:text-link"
          >
            Plan
          </Link>
          <Link
            href="/#how"
            className="rounded-full max-[22rem]:hidden text-sm text-foreground/85 transition-colors hover:text-foreground"
          >
            How it works
          </Link>
          <AccountLink />
        </nav>
      </div>
    </header>
  );
}
