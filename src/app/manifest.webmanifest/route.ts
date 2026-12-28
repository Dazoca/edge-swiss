import { NextResponse } from "next/server";
import { getBrand } from "@/lib/skin";

/**
 * The web app manifest, with the brand name per host: Edge Swiss on the main host,
 * Jol on the white-label host. (Replaces the static public/manifest.webmanifest.)
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const brand = await getBrand();
  const name = brand.name;
  return NextResponse.json(
    {
      name: `${name} — Spot the Ball prize competitions`,
      short_name: name,
      start_url: "/",
      display: "standalone",
      background_color: brand.skin === "jol" ? "#0e0b12" : "#111111",
      theme_color: brand.skin === "jol" ? "#0e0b12" : "#111111",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      ],
      description:
        "Spot the ball and win cars, gold, watches, travel, tech and cash. Skill competitions for adults in South Africa.",
      lang: "en-ZA",
    },
    { headers: { "content-type": "application/manifest+json" } },
  );
}
