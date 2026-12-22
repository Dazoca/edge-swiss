import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { BasketView } from "@/components/basket/BasketView";
import { discountTiers, playRows } from "@/lib/data/rows";

export const metadata = { title: "Basket · Edge Swiss", robots: { index: false, follow: false } };

export default async function BasketPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <BasketView rows={await playRows()} tiers={await discountTiers()} />
      <Footer />
    </div>
  );
}
