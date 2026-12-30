"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { CircleUserRound } from "lucide-react";
import { useCurrentPlan } from "@/lib/hooks/use-current-plan";
import { useHydrated } from "@/lib/hooks/use-hydrated";

export function SiteNav() {
  const path = usePathname();
  const params = useSearchParams();
  const bar = useRef<HTMLElement>(null);
  const plan = params.get("plan");
  // The home page shows your plan when you have one, so the Plan tab is on.
  const current = useCurrentPlan({ enabled: path === "/" && !plan });
  const showsPlan = useHydrated() && current.planId !== null;
  const suffix = plan ? "&plan=" + encodeURIComponent(plan) : "";
  const links = [
    ["Plan", "/?planner=1" + suffix],
    ["Discover", "/?discover=1" + suffix],
    ["How It Works", "/how-it-works"],
    ["Account", "/account"],
  ] as const;
  const active =
    path === "/account"
      ? 3
      : path === "/how-it-works"
        ? 2
        : path !== "/"
          ? -1
          : params.has("discover") || params.has("round")
            ? 1
            : plan || params.has("planner") || params.has("edit") || showsPlan
              ? 0
              : -1;

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const move = () => {
      const tab = node.querySelector<HTMLElement>("[aria-current]");
      node.style.setProperty("--left", (tab?.offsetLeft ?? 0) + "px");
      node.style.setProperty("--width", (tab?.offsetWidth ?? 0) + "px");
    };
    move();
    const resize = new ResizeObserver(move);
    resize.observe(node);
    return () => resize.disconnect();
  }, [active]);
  return (
    <nav ref={bar} aria-label="Main" className="weekend-nav">
      {links.map(([label, href], index) => (
        <Link
          key={label}
          href={href}
          aria-current={active === index ? "page" : undefined}
          aria-label={label}
          className={index === 3 ? "profile-link" : undefined}
        >
          {index === 3 && <CircleUserRound size={19} aria-hidden />}
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
