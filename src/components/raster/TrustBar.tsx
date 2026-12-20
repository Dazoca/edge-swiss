import { MetaLabel } from "./MetaLabel";
import { TRUST_STATS } from "@/lib/data/store";
import { num } from "@/lib/utils";

/**
 * TrustBar — a single row of trust signals below the hero.
 * Signals: competitions completed · tickets judged · panel of N experts · attorney sign-off.
 * Payment method logos slot in here once assets are ready — replace text pills with SVG logos.
 */
export function TrustBar() {
  const s = TRUST_STATS;

  return (
    <div className="page border-t border-rule bg-paper-sunk py-5">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">

        {/* Competitions completed */}
        <div className="flex items-baseline gap-2">
          <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {s.competitionsCompleted}
          </span>
          <MetaLabel>competitions completed</MetaLabel>
        </div>

        <div className="hidden h-4 w-px bg-rule sm:block" aria-hidden />

        {/* Tickets judged */}
        <div className="flex items-baseline gap-2">
          <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {num(s.ticketsJudged)}
          </span>
          <MetaLabel>picks judged</MetaLabel>
        </div>

        <div className="hidden h-4 w-px bg-rule sm:block" aria-hidden />

        {/* Panel */}
        <div className="flex items-baseline gap-2">
          <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {s.judgeCount}
          </span>
          <MetaLabel>expert judges per competition</MetaLabel>
        </div>

        <div className="hidden h-4 w-px bg-rule sm:block" aria-hidden />

        {/* Attorney */}
        <div className="flex items-center gap-2">
          <svg width={14} height={14} viewBox="0 0 14 14" fill="none" aria-hidden>
            <circle cx={7} cy={7} r={6.5} stroke="var(--ok, #2e6b4c)" />
            <path d="M4 7l2 2 4-4" stroke="var(--ok, #2e6b4c)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <MetaLabel>Independent attorney oversight</MetaLabel>
        </div>

        <div className="hidden h-4 w-px bg-rule sm:block" aria-hidden />

        {/* Payment methods — text for now, replace with SVG logos when assets ready */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <MetaLabel className="whitespace-nowrap">Pay by</MetaLabel>
          <div className="flex flex-wrap items-center gap-2">
            {s.paymentMethods.map((m) => (
              <span
                key={m}
                className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted border border-rule px-2 py-0.5"
              >
                {m}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
