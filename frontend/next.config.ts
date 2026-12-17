import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Retired routes — keep old links from WhatsApp and bookmarks working.
      { source: "/bank-account", destination: "/send?asset=ngn", permanent: false },
      { source: "/verify-otp", destination: "/login", permanent: false },
      { source: "/set-password", destination: "/login", permanent: false },
      // Sign-in used to live on the homepage behind a query parameter.
      { source: "/", has: [{ type: "query", key: "auth", value: "register" }], destination: "/register", permanent: false },
      { source: "/", has: [{ type: "query", key: "auth" }], destination: "/login", permanent: false },
      { source: "/privacy", destination: "/legal/privacy", permanent: true },
      { source: "/terms", destination: "/legal/terms", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
