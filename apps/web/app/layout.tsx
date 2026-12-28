import type { Metadata, Viewport } from "next";
import { Dosis, League_Spartan } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Providers } from "./providers";
import "./globals.css";

const dosis = Dosis({ subsets: ["latin"], variable: "--font-dosis" });
const leagueSpartan = League_Spartan({ subsets: ["latin"], variable: "--font-league-spartan" });

export const metadata: Metadata = {
  title: { default: "FortyEight: plan your weekend", template: "%s | FortyEight" },
  description:
    "Tell FortyEight what your group likes and what you want to spend. Get a short list of things to do around Philadelphia this weekend.",
  applicationName: "FortyEight",
  // The pictures come from opengraph-image.png, icon.svg, and friends in this folder.
  openGraph: { siteName: "FortyEight", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e7f0e4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${dosis.variable} ${leagueSpartan.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <Providers>
          <SiteHeader />
          <main id="main" className="mx-auto w-full max-w-page flex-1 px-gutter pt-8 pb-16">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
