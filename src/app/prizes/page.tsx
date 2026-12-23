import Link from "next/link";
import { Suspense } from "react";
import { ManaMasthead } from "@/components/mana/ManaMasthead";
import { ManaFooter } from "@/components/mana/ManaFooter";
import { PrizeGrid, PrizeGridStatic } from "@/components/raster/PrizeGrid";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { activePeriod } from "@/lib/data";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { PRIZES } from "@/lib/copy";
import { ManaFlower } from "@/components/mana/ManaArt";

export const metadata = {
  title: "Prize shop",
  description:
    "Browse every prize in the current Edge Swiss spot the ball competition: cars, gold, watches, tech, travel and cash. Tickets from R10 each.",
  alternates: { canonical: "/prizes" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],
    title: "Prize shop · Edge Swiss",
    description: "Cars, gold, watches, tech, travel and cash. Every prize in the current spot the ball competition.",
    url: "/prizes",
    siteName: "Edge Swiss",
    locale: "en_ZA",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default async function PrizesPage() {
  const [period, rows, tiers] = await Promise.all([activePeriod(), playRows(), discountTiers()]);
  return (
    <div className="man" style={{ position: "relative" }}>
      <ManaMasthead current="/prizes" />

      {period && rows.length > 0 ? (
        <Suspense fallback={<PrizeGridStatic rows={rows} period={{ number: period.number, closesAt: period.closesAt }} mana />}>
          <PrizeGrid rows={rows} period={{ number: period.number, closesAt: period.closesAt }} mana />
        </Suspense>
      ) : (
        <OpensSoon />
      )}
      <QuickAddHost tiers={tiers} />

      <section className="man-wrap man-legal" style={{ marginTop: 40 }}>
        <p className="man-small" style={{ maxWidth: "62ch", margin: 0 }}>
          {PRIZES.contractNote} See{" "}
          <Link href="/judging" style={{ textDecoration: "underline" }}>judging</Link>{" "}
          for the full process.
        </p>
      </section>

      <ManaFooter />
    </div>
  );
}
