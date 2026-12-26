import Link from "next/link";
import { Countdown } from "@/components/raster/Countdown";

/**
 * The one thing on the account page that points forward: the live round and how long is
 * left. Without it the dashboard is a receipt — everything on it has already happened.
 */
export function AccountLiveStrip({ closesAt, number }: { closesAt: string; number: string }) {
  return (
    <section className="page border-b border-rule">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
            <span className="edge-live-dot" aria-hidden="true" /> Live now
          </span>
          <span className="font-display text-[20px] font-medium leading-none tracking-[-0.02em] text-ink md:text-[24px]">
            {number} is open
          </span>
          <span className="text-[15px] text-taupe">Place your pick before it closes.</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="hidden sm:block"><Countdown to={closesAt} variant="rule" size="sm" /></div>
          <Link
            href="/prizes"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink bg-ink px-6 text-[15px] font-medium text-bone transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)] hover:text-on-signal"
          >
            Pick a prize →
          </Link>
        </div>
      </div>
    </section>
  );
}
