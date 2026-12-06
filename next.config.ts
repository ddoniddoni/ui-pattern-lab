import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: false,
  devIndicators: false,
  async headers() {
    return [
      {
        // Sandboxed demos load public fonts from an opaque origin.
        source: "/_next/static/media/:font.woff2",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
    ];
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
