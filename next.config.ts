import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Prize photos uploaded in the admin live in Supabase storage (bucket prize-images).
    remotePatterns: [{ protocol: "https", hostname: "ptogbbesemosgxratdft.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  async redirects() {
    // Checkout happens inside the game.
    return [
      { source: "/checkout", destination: "/play", permanent: false },
      // "Results" was renamed to "Winners"; keep old links working.
      { source: "/results", destination: "/winners", permanent: true },
      { source: "/results/:slug", destination: "/winners/:slug", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
