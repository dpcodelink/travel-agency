import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    "localhost:3000",
    "localhost:3009",
    "*.localhost:3000",
    "*.localhost:3009",
    "*.localhost",
    "justinminute.com",
    "*.justinminute.com",
  ],
  reactStrictMode: true,
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' http://localhost:3000 http://localhost:3009 http://*.localhost:3000 http://*.localhost:3009 http://*.localhost https://*.justinminute.com https://justinminute.com;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
