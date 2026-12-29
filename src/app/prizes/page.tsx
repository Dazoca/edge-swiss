import { Suspense } from "react";
import type { Metadata } from "next";
import { PrizeGrid, PrizeGridStatic } from "@/components/raster/PrizeGrid";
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
        <section className="page" id="prizes">
          <div className="grid-12 pb-10 pt-8 lg:pb-24">
            <div className="col-span-4 md:col-span-6 lg:col-span-12">
              <p className="label text-ink">Prizes</p>
              <h1 className="display-l mt-4">
                Choose your prize.
                <br />
                <span className="accent">Closest pick wins it.</span>
              </h1>
            </div>
            <div className="col-span-4 mt-6 md:col-span-6 lg:col-span-12">
              <Suspense fallback={<PrizeGridStatic rows={list} bare />}>
                <PrizeGrid rows={list} bare />
              </Suspense>
            </div>
            <QuickAddHost tiers={tiers} />
          </div>
        </section>
      ) : (
        <OpensSoon />
      )}
      <Footer />
    </div>
  );
}
