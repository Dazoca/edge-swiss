import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { PrizeGrid } from "@/components/raster/PrizeGrid";
import { playRows } from "@/lib/data/rows";
import { PRIZES } from "@/lib/copy";

export const metadata = {
  title: "Prize shop — Edge Swiss",
  description:
    "Every live and upcoming prize on Edge Swiss. Cars, gold, tech, travel, watches, art, cash and luxury. Add tickets to your basket, then play.",
};

export default async function PrizesPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />
      <PrizeGrid rows={await playRows()} />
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
