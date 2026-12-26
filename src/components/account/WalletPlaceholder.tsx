/**
 * The wallet before rewards load (or when the RPC is unavailable): the same card shape
 * with the values shown as dashes, so the layout never collapses to an empty grey box.
 * A member who has earned nothing sees R0.00 here; this is only for a load that has not
 * arrived or failed.
 */
export function WalletPlaceholder({ className = "" }: { className?: string }) {
  return (
    <section aria-label="Points wallet" className={`flex flex-col gap-4 ${className}`}>
      <div className="edge-card--wallet relative flex aspect-[1.586] min-h-[210px] w-full flex-col justify-between overflow-hidden rounded-[12px] bg-paper p-6 text-ink md:p-7">
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em]">Edge points</span>
          <svg viewBox="0 0 40 30" className="h-[26px] w-[34px]" aria-hidden>
            <rect x="0.75" y="0.75" width="38.5" height="28.5" rx="5" fill="#e6dfd1" stroke="#141414" strokeOpacity=".25" />
            <path d="M0 10h13M0 20h13M27 10h13M27 20h13M13 0v30M27 0v30" stroke="#141414" strokeOpacity=".25" strokeWidth="1" />
          </svg>
        </div>
        <div>
          <p className="font-display text-[44px] font-bold leading-none tracking-[-0.03em] text-ink-faint md:text-[52px]">R—.—</p>
          <p className="mt-1 text-[15px] text-ink-muted">to spend</p>
        </div>
        <div className="flex items-end justify-between gap-3 font-mono text-[12px] tracking-[0.14em] text-ink-muted">
          <span className="truncate uppercase">Member</span>
          <span className="tabular" aria-hidden>•••• ——</span>
        </div>
      </div>
      <p className="text-[12px] leading-snug text-ink-faint">
        Your points balance loads when you are signed in.
      </p>
    </section>
  );
}
