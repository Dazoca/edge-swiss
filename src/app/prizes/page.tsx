import Link from "next/link";
import { Suspense } from "react";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { PrizeGrid, PrizeGridStatic } from "@/components/raster/PrizeGrid";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { activePeriod } from "@/lib/data";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { PRIZES } from "@/lib/copy";

export const metadata = {
  title: "Prize shop · Edge Swiss",
  description:
    "Every prize in the current Edge Swiss competition. Cars, gold, tech, travel, watches, art, cash and luxury. Add tickets to your basket, then play.",
};

export default async function PrizesPage() {
  const [period, rows, tiers] = await Promise.all([activePeriod(), playRows(), discountTiers()]);
  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />
      {period && rows.length > 0 ? <Suspense fallback={<PrizeGridStatic rows={rows} period={{ number: period.number, closesAt: period.closesAt }} />}><PrizeGrid rows={rows} period={{ number: period.number, closesAt: period.closesAt }} /></Suspense> : <OpensSoon />}
      <QuickAddHost tiers={tiers} />
      <section className="page border-t border-rule py-12">
        <p className="max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
          {PRIZES.contractNote} See{" "}
          <Link href="/judging" className="underline hover:text-signal-ink">judging</Link>{" "}
          for the full process.
        </p>
      </section>
      <Footer />
    </div>
  );
}
