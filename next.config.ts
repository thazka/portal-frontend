import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-host in Docker: produces .next/standalone with only the files needed at runtime.
  output: "standalone",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
