import { Suspense } from "react";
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
    <header className="weekend-header sticky top-0 z-40">
      <PreviewStrip />
      <div className="weekend-bar">
        <Link href="/" className="rounded-full" aria-label="FortyEight home">
          <Logo />
        </Link>
        <Suspense fallback={null}>
          <SiteNav />
        </Suspense>
      </div>
    </header>
  );
}
