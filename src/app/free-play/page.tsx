import type { Metadata } from "next";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { PressTitle } from "@/components/motion/PressTitle";
import { PracticeGame } from "@/components/game/PracticeGame";
import { DailyGame } from "@/components/game/DailyGame";

const description = "Play spot the ball for free. Practise on a match picture and see your distance straight away, or take the daily photo. No purchase needed. 18+ only.";

export const metadata: Metadata = {
  title: "Free play",
  description,
  alternates: { canonical: "/free-play" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }], title: "Free play · Edge Swiss", description, url: "/free-play", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function FreePlayPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/free-play" />
      <main id="main" className="fp">
        <div className="fp-head">
          <PressTitle lines={[{ text: "Where was" }, { text: "the ball?", accent: true }]} />
          <p>Tap the picture where you think the ball was, then lock your pick. It is free, there is no prize, and you do not need an account.</p>
        </div>
        <PracticeGame />
        <section id="daily" className="fp-daily" aria-labelledby="daily-h">
          <h2 id="daily-h" className="h-l">One photo a day</h2>
          <DailyGame />
        </section>
        <p className="fp-note">Free to play, no purchase needed. 18+ only. South African residents. Play responsibly.</p>
      </main>
      <Footer />
    </div>
  );
}
