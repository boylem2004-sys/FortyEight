"use client";

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useAccount } from "@/lib/hooks/use-account";

interface Section {
  title: string;
  href: string;
  description: string;
}

const PLAN: Section[] = [
  { title: "Your timeline", href: "/#timeline", description: "What you've added, day by day." },
  { title: "Things to do", href: "/#options", description: "Everything that fits your answers." },
  {
    title: "Your answers",
    href: "/?edit=1",
    description: "What you like, who's going, when, and how much.",
  },
];

const HOW: Section[] = [
  { title: "The steps", href: "/how-it-works", description: "From questions to a timeline." },
  {
    title: "Common questions",
    href: "/how-it-works#questions",
    description: "Cost, area covered, and where the ideas come from.",
  },
];

const SIGNED_IN: Section[] = [
  { title: "Saved plans", href: "/account#plans", description: "Open or delete a weekend." },
  { title: "Saved answers", href: "/account#answers", description: "What we remember for you." },
  { title: "Settings", href: "/account#settings", description: "Sign out or delete your account." },
];

const SIGNED_OUT: Section[] = [
  { title: "Sign in", href: "/account", description: "Open your plans on this device." },
  {
    title: "Create an account",
    href: "/account?new=1",
    description: "Keep your plans on every device.",
  },
];

/** The three tabs in the header, each with a dropdown of what is inside. */
export function SiteNav() {
  const { status } = useAccount();
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <Tab label="Plan" sections={PLAN} />
        <Tab label="How it works" sections={HOW} />
        <Tab label="Account" sections={status === "signed-in" ? SIGNED_IN : SIGNED_OUT} />
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function Tab({ label, sections }: { label: string; sections: Section[] }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger>{label}</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul>
          {sections.map(({ title, href, description }) => (
            <li key={title}>
              <NavigationMenuLink asChild>
                <Link href={href}>
                  <span className="leading-tight font-semibold">{title}</span>
                  <span className="leading-snug text-muted-foreground">{description}</span>
                </Link>
              </NavigationMenuLink>
            </li>
          ))}
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}
