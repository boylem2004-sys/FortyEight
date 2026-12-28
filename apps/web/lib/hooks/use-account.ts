"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export type Account =
  | { status: "loading" }
  /** Accounts are not set up on this server. */
  | { status: "off" }
  | { status: "signed-out" }
  | { status: "signed-in"; userId: string; email: string; name: string };

/** Who is signed in, kept current across tabs. For showing things; the server does its own check. */
export function useAccount(): Account {
  const [account, setAccount] = useState<Account>({
    status: isSupabaseConfigured() ? "loading" : "off",
  });

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAccount({ status: "signed-out" });
        return;
      }
      const name: unknown = session.user.user_metadata.name;
      setAccount({
        status: "signed-in",
        userId: session.user.id,
        email: session.user.email ?? "",
        name: typeof name === "string" ? name : "",
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return account;
}
