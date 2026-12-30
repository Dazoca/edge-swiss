import type { Metadata, Viewport } from "next";
import "./globals.css";
import "../../styles/game.css";
import "../../styles/site.css";
import "../../styles/cards.css";
import "../../styles/account.css";
import "../../styles/ball.css";
import { ScrollFX } from "@/components/motion/ScrollFX";
import { MobileTabBar } from "@/components/raster/MobileTabBar";
import { Cursor } from "@/components/motion/Cursor";
import { BallDrop } from "@/components/motion/BallDrop";
import { DotIn } from "@/components/motion/DotIn";
import { Wipe } from "@/components/motion/Wipe";
import { LogoEgg } from "@/components/motion/LogoEgg";
import { RefCapture } from "@/components/auth/RefCapture";
import { Notifiers } from "@/components/notify/Notifiers";
import { BasketDrawerHost } from "@/components/basket/BasketDrawerHost";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, IS_INDEXABLE_ENV } from "@/lib/seo";

const gsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Edge Swiss · Spot the Ball prize competitions in South Africa",
    template: `%s · ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Edge Swiss · Spot the Ball prize competitions",
    description: DEFAULT_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "en_ZA",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Edge Swiss · Spot the Ball prize competitions",
    description: DEFAULT_DESCRIPTION,
    creator: "@edgeswiss",
    images: ["/opengraph-image"],
  },
  robots: IS_INDEXABLE_ENV
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
    : { index: false, follow: false },
  verification: gsc ? { google: gsc } : undefined,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Edge Swiss",
  },
  formatDetection: { telephone: false },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "Edge Swiss",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};



export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA" data-theme="paper" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/archivo-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* iOS home-screen launch images: one dark splash served for every device size. */}
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" />
      </head>
      <body>
        <ScrollFX />
        <LogoEgg />
        <RefCapture />
        {children}
        <BasketDrawerHost />
        <MobileTabBar />
        <Notifiers />
        <PwaRegister />
        <InstallPrompt />
        <Wipe />
        <Cursor />
        <BallDrop />
        <DotIn />
      </body>
    </html>
  );
}
