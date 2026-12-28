import type { Metadata } from "next";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { DailyGame } from "@/components/game/DailyGame";
import { getBrand } from "@/lib/skin";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getBrand();
  return {
  title: "Daily challenge",
  description: "One free spot the ball photo a day, the same for everyone in South Africa. One pick, scored instantly, with a daily leaderboard and a streak.",
  alternates: { canonical: "/daily" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],  title: `Daily challenge · ${name}`, description: "One free spot the ball photo a day, the same for everyone. One pick, scored instantly.", url: "/daily", siteName: `${name}`, locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};
}

export default function Page() {
  return (
    <div className="min-h-screen">
      <Masthead current="/daily" />
      <main id="main" className="page pb-16 pt-10 md:pt-14">
        <MetaLabel>Free · No purchase needed · 18+</MetaLabel>
        <h1 className="mt-3 font-display text-[40px] font-bold leading-[1] tracking-[-0.03em] md:text-[64px]">Daily challenge</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] text-ink-muted">One free photo a day, the same for everyone. One pick, scored instantly, with a daily leaderboard and streak.</p>
        <div className="mt-8"><DailyGame /></div>
      </main>
      <Footer />
    </div>
  );
}
