import type { Metadata } from "next";
import "./globals.css";
import "../../styles/game.css";
import { ScrollFX } from "@/components/motion/ScrollFX";
import { Cursor } from "@/components/motion/Cursor";
import { Wipe } from "@/components/motion/Wipe";
import { RefCapture } from "@/components/auth/RefCapture";
import { Notifiers } from "@/components/notify/Notifiers";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: "Edge Swiss · Spot the Ball prize competitions",
  description:
    "South African skill-based prize competitions. Cars, gold, watches, travel, tech and cash. Add tickets to your basket, place your picks, and the closest pick wins.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA" data-theme="paper" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <ScrollFX />
        <RefCapture />
        {children}
        <Notifiers />
        <Wipe />
        <Cursor />
      </body>
    </html>
  );
}
