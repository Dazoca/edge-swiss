import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";

/** Home: the one deep-blue band that states the rule the whole site rests on. */
export function ClosingBand({ liveCount }: { liveCount?: number }) {
  return (
    <section className="page field-cobalt border-b border-rule" aria-labelledby="close-band-title">
      <div className="grid-12 items-end gap-y-10 py-16 md:py-24">
        <div className="col-span-4 md:col-span-6 lg:col-span-8">
          <MetaLabel className="text-ink">{liveCount ? `${liveCount} prizes live now` : "The rule"}</MetaLabel>
          <h2
            id="close-band-title"
            className="h-l mt-6 max-w-[18ch] text-ink"
          >
            Closest pick wins.
          </h2>
        </div>
        <div className="col-span-4 md:col-span-6 lg:col-span-4">
          <p className="max-w-[36ch] text-[16px] leading-[26px] text-ink-muted">
            Every pick is measured against the same judged mark. One straight line, one winner.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/prizes" className="edge-seeall edge-seeall--band">See the prizes →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
