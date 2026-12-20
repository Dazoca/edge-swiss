import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Edge Swiss",
  description:
    "South African skill-based prize competitions. Choose a prize, buy tickets, play Spot the Ball.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA" data-theme="paper">
      <body>{children}</body>
    </html>
  );
}
