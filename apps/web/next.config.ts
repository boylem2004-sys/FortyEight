import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source. Next compiles them.
  transpilePackages: ["@fortyeight/core", "@fortyeight/api-client", "@fortyeight/db"],
  poweredByHeader: false,
  // Planning used to be spread over several pages. Old links land on the home page.
  redirects: async () => [
    { source: "/plan", destination: "/", permanent: false },
    { source: "/onboarding/:path*", destination: "/", permanent: false },
    { source: "/results/new", destination: "/", permanent: false },
    { source: "/results/:plan", destination: "/?plan=:plan", permanent: false },
  ],
};

export default nextConfig;
