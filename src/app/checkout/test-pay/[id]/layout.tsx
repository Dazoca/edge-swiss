import type { Metadata } from "next";

export const metadata: Metadata = { title: "Test checkout", robots: { index: false, follow: false } };

export default function TestPayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
