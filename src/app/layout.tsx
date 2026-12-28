import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "../../styles/game.css";
import { ScrollFX } from "@/components/motion/ScrollFX";
import { MobileTabBar } from "@/components/raster/MobileTabBar";
import { Cursor } from "@/components/motion/Cursor";
import { Wipe } from "@/components/motion/Wipe";
import { LogoEgg } from "@/components/motion/LogoEgg";
import { RefCapture } from "@/components/auth/RefCapture";
import { Notifiers } from "@/components/notify/Notifiers";
import { BasketDrawerHost } from "@/components/basket/BasketDrawerHost";
import { SITE_URL, DEFAULT_DESCRIPTION, IS_INDEXABLE_ENV } from "@/lib/seo";
import { getBrand } from "@/lib/skin";

const gsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

/** The brand follows the skin: Edge Swiss on the main host, Jol on the white-label host. */
export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  const name = brand.name;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${name} · Spot the Ball prize competitions in South Africa`,
      template: `%s · ${name}`,
    },
    description: DEFAULT_DESCRIPTION,
    applicationName: name,
    manifest: "/manifest.webmanifest",
    alternates: { canonical: "/" },
    openGraph: {
      title: `${name} · Spot the Ball prize competitions`,
      description: DEFAULT_DESCRIPTION,
      url: "/",
      siteName: name,
      locale: "en_ZA",
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} · Spot the Ball prize competitions`,
      description: DEFAULT_DESCRIPTION,
      creator: brand.skin === "jol" ? undefined : "@edgeswiss",
      images: ["/opengraph-image"],
    },
    robots: IS_INDEXABLE_ENV
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
      : { index: false, follow: false },
    verification: gsc ? { google: gsc } : undefined,
  };
}

export const viewport: Viewport = { themeColor: "#111111", width: "device-width", initialScale: 1 };

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The white-label skin is chosen by hostname in the middleware and forwarded as a request
  // header. "jol" gets the Jol look; every other host keeps the Edge Swiss site.
  const skin = (await headers()).get("x-edge-skin") === "jol" ? "jol" : "edge";
  return (
    <html lang="en-ZA" data-theme="paper" data-skin={skin} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <ScrollFX />
        <LogoEgg />
        <RefCapture />
        {children}
        <BasketDrawerHost />
        <MobileTabBar />
        <Notifiers />
        <Wipe />
        <Cursor />
      </body>
    </html>
  );
}
