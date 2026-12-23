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
    // Spot the Ball serves 1280 / 2560 variants of the game image; the full master loads past 2× zoom.
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1920, 2048, 2560, 3840],
    // Prize photos uploaded in the admin live in Supabase storage (bucket prize-images).
    remotePatterns: [{ protocol: "https", hostname: "ptogbbesemosgxratdft.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  async redirects() {
    // Checkout happens inside the game.
    return [
      { source: "/checkout", destination: "/play", permanent: false },
      // "Results" was renamed to "Winners"; keep old links working.
      { source: "/results", destination: "/winners", permanent: true },
      // Terms live at /terms; old footer links pointed at /legal/terms.
      { source: "/legal/terms", destination: "/terms", permanent: true },
      { source: "/rules", destination: "/terms", permanent: true },
      { source: "/results/:slug", destination: "/winners/:slug", permanent: true },
      // v5: retired routes. Judging now lives inside /how-it-works; practice absorbed the daily
      // challenge; /design was a test page.
      { source: "/judging", destination: "/how-it-works", permanent: true },
      { source: "/daily", destination: "/practice", permanent: true },
      { source: "/design", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
