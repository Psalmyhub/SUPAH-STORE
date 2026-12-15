import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }] },
};
export default nextConfig;
