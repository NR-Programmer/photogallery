import type { NextConfig } from "next";

const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Local networks using NAT64/VPN can resolve the Supabase host to a
    // private-looking IPv6 address and make the optimizer return 400.
    // Allow it only in development; production keeps the SSRF guard.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    // Gallery photos live in the project's public Supabase Storage bucket.
    // Keep the optimizer scoped to that host and path.
    remotePatterns: supabaseOrigin
      ? [
          {
            protocol: supabaseOrigin.protocol.replace(":", "") as
              "http" | "https",
            hostname: supabaseOrigin.hostname,
            port: supabaseOrigin.port,
            pathname: "/storage/v1/object/public/photos/**",
          },
        ]
      : [],
  },
  experimental: {
    serverActions: {
      // Uploads are capped at 5 MB by the app and the Storage bucket; leave
      // room for multipart overhead above the file itself.
      bodySizeLimit: "6mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
