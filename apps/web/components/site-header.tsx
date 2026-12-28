import Link from "next/link";
import { Logo } from "@/components/logo";
import { SiteNav } from "@/components/site-nav";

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
          {/* Just the mark on phones, to leave room for the tabs. */}
          <Logo className="max-sm:[&>span]:hidden" />
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
