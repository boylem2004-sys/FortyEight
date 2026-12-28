import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source. Next compiles them.
  transpilePackages: ["@fortyeight/core", "@fortyeight/api-client", "@fortyeight/db"],
  poweredByHeader: false,
  // The questions used to be several screens. Old links land on the one page.
  redirects: async () => [{ source: "/onboarding/:path*", destination: "/plan", permanent: false }],
};

export default nextConfig;
