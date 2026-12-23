import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { PracticeGame } from "@/components/game/PracticeGame";

export const metadata = { title: "Practice · Edge Swiss", description: "Sharpen your eye on judged photos. One pick, an instant result: distance and accuracy. No prizes, no points, nothing to pay." };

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
