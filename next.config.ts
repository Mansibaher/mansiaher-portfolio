import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  // The 3D workspace moved from / to /world. Old deep links such as
  // /?project=water-leak keep working; the query string is carried over.
  async redirects() {
    return [
      { source: "/", has: [{ type: "query", key: "project" }], destination: "/world", permanent: true },
      { source: "/tour", destination: "/world", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
    ];
  },
  // Conservative defaults. A Content-Security-Policy is left out on purpose:
  // the pre-paint boot script and JSON-LD are inline and would need nonces.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
