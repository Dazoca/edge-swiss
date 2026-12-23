import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";

/** Home / how-it-works entry point to the free modes. Minimal, no spend prompts. */
export function FreePlayStrip({ className = "" }: { className?: string }) {
  return (
    <section className={`page border-t border-rule py-16 md:py-24 ${className}`} data-free-play>
      <div className="grid-12 items-end gap-y-8 gap-x-12">
        <div className="col-span-4 md:col-span-6 lg:col-span-7">
          <MetaLabel className="text-ink">Free to play</MetaLabel>
          <h2 className="mt-6">Warm up your eye.</h2>
          <p className="mt-5 max-w-[46ch] text-ink-muted">One photo a day. Instant result. 18+.</p>
        </div>
        <div className="col-span-4 flex flex-wrap items-center gap-x-8 gap-y-3 md:col-span-6 md:justify-end lg:col-span-5">
          <Link href="/daily" className="edge-btn" data-home-daily>Daily challenge</Link>
          <Link href="/practice" className="edge-pc__view edge-btn--quiet meta" data-home-practice>Practice</Link>
        </div>
      </div>
    </section>
  );
}
