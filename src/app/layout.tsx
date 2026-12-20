import type { Metadata } from "next";
import "./globals.css";
import { ScrollFX } from "@/components/motion/ScrollFX";

export const metadata: Metadata = {
  title: "Edge Swiss",
  description:
    "South African skill-based prize competitions. Choose a prize, buy tickets, play Spot the Ball.",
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
        {children}
      </body>
    </html>
  );
}
