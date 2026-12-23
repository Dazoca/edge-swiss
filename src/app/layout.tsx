import type { Metadata } from "next";
import "./globals.css";
import "../../styles/luxe.css";
import { Instrument_Serif } from "next/font/google";

// Luxe display face: high-contrast editorial serif for headlines only; Inter stays for body/UI.
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], display: "swap", variable: "--font-serif" });
import { ScrollFX } from "@/components/motion/ScrollFX";
import { RefCapture } from "@/components/auth/RefCapture";

export const metadata: Metadata = {
  title: "Edge Swiss · Spot the Ball prize competitions",
  description:
    "South African skill-based prize competitions. Cars, gold, watches, travel, tech and cash. Add tickets to your basket, place your picks, and the closest pick wins.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA" data-theme="paper" className={serif.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <ScrollFX />
        <RefCapture />
        {children}
      </body>
    </html>
  );
}
