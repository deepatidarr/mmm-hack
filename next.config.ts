import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // falkordb (via @js-temporal/polyfill) breaks when Next tries to bundle
  // it for Route Handler page-data collection; use native require instead.
  serverExternalPackages: ["falkordb"],
};

export default nextConfig;
