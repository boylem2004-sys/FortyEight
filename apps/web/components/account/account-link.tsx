"use client";

import Link from "next/link";
import { useAccount } from "@/lib/hooks/use-account";

/** "Sign in" or "Account" in the header. Hidden until we know which. */
export function AccountLink() {
  const { status } = useAccount();
  if (status === "loading" || status === "off") return null;
  return (
    <Link
      href="/account"
      className="rounded-full text-sm text-foreground/85 transition-colors hover:text-foreground"
    >
      {status === "signed-in" ? "Account" : "Sign in"}
    </Link>
  );
}
