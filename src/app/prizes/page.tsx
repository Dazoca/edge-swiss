import { Suspense } from "react";
import type { Metadata } from "next";
import { PrizeWall, PrizeWallStatic } from "@/components/prizes/PrizeWall";
import { PressTitle } from "@/components/motion/PressTitle";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { playRows, discountTiers } from "@/lib/data/rows";
import { catalogue } from "@/lib/data";

const description = "Every Edge Swiss prize in one list. Filter by ticket price or type, pick the prize you want, then mark where the ball was. Closest pick wins.";

export const metadata: Metadata = {
  title: "Prizes",
  description,
  alternates: { canonical: "/prizes" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }], title: "Prizes · Edge Swiss", description, url: "/prizes", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};

/** Every prize on offer, with filters. The home page shows the first eight. */
export default async function PrizesPage() {
  const [rows, tiers, { period }] = await Promise.all([playRows(), discountTiers(), catalogue()]);
  const open = period && rows.length > 0;
  const list = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)];
  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />
      {open ? (
        <main className="pw-page">
          <PressTitle lines={[{ text: "Choose" }, { text: "your prize", accent: true }]} />
          <Suspense fallback={<PrizeWallStatic rows={list} />}>
            <PrizeWall rows={list} />
          </Suspense>
          <QuickAddHost tiers={tiers} />
        </main>
      ) : (
        <OpensSoon />
      )}
      <Footer />
    </div>
  );
}
