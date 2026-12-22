import Link from "next/link";
import { MetaLabel } from "./MetaLabel";

/** Shown when no competition period is live. */
export function OpensSoon() {
  return (
    <section className="page border-b border-rule">
      <div className="flex min-h-[60vh] flex-col justify-center gap-6 py-24">
        <MetaLabel>{"— Between competitions"}</MetaLabel>
        <h1 className="font-display text-[clamp(44px,8vw,112px)] font-medium leading-[0.92] tracking-[-0.04em]">
          Next competition <span className="text-ink-faint">opens soon.</span>
        </h1>
        <p className="max-w-[52ch] text-[17px] leading-[26px] text-ink-muted">
          One competition, many prizes. When the next one opens you choose the prize you want, buy tickets for it and mark
          where the ball is. The closest pick in the whole competition wins the prize it was played for.
        </p>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
          <Link href="/winners" className="border-b border-current py-1 font-medium hover:text-cobalt">Past winners ↗</Link>
          <Link href="/how-it-works" className="border-b border-current py-1 font-medium hover:text-cobalt">How it works ↗</Link>
        </div>
      </div>
    </section>
  );
}
