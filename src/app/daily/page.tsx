import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { DailyGame } from "@/components/game/DailyGame";

export const metadata = { title: "Daily challenge · Edge Swiss", description: "One free photo a day, the same for everyone. One pick, scored instantly, with a daily leaderboard and streak." };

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
