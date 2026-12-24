import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";

/** Home / how-it-works entry point to the free modes. Minimal, no spend prompts. */
export function FreePlayStrip({ className = "" }: { className?: string }) {
  return (
    <section className={`page border-b border-rule py-10 md:py-14 ${className}`} data-free-play>
      <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <MetaLabel className="text-ink">Free to play · No purchase needed</MetaLabel>
          <h2 className="mt-3 font-display text-[36px] font-medium leading-[1.05] tracking-[-0.03em] md:text-[48px]">Warm up <span className="accent">your eye.</span></h2>
          <p className="mt-3 max-w-[56ch] text-[16px] text-ink-muted">Practise on judged photos with an instant result, or take the daily challenge: one photo a day, a leaderboard and a streak. Both build your level. 18+.</p>
        </div>
        <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
          <Link href="/daily" className="inline-flex min-h-[52px] items-center bg-ink px-6 text-[16px] font-medium text-bone hover:opacity-90" data-home-daily>Daily challenge →</Link>
          <Link href="/practice" className="inline-flex min-h-[52px] items-center border border-ink px-6 text-[16px] font-medium text-ink" data-home-practice>Practice</Link>
        </div>
      </div>
    </section>
  );
}
