import type { Metadata } from "next";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { PracticeGame } from "@/components/game/PracticeGame";
import { getBrand } from "@/lib/skin";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getBrand();
  return {
  title: "Practice",
  description: "Practise spot the ball for free. One judged photo, one pick, an instant distance and accuracy score. No prizes, no points, nothing to pay.",
  alternates: { canonical: "/practice" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],  title: `Practice · ${name}`, description: "Practise spot the ball for free. One judged photo, one pick, an instant distance score.", url: "/practice", siteName: `${name}`, locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};
}

export default function Page() {
  return (
    <div className="min-h-screen">
      <Masthead current="/practice" />
      <main id="main" className="page pb-16 pt-10 md:pt-14">
        <MetaLabel>Free · No purchase needed · 18+</MetaLabel>
        <h1 className="mt-3 font-display text-[40px] font-bold leading-[1] tracking-[-0.03em] md:text-[64px]">Practice</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] text-ink-muted">Sharpen your eye on judged photos. One pick, an instant result: distance and accuracy. No prizes, no points, nothing to pay.</p>
        <div className="mt-8"><PracticeGame /></div>
      </main>
      <Footer />
    </div>
  );
}
