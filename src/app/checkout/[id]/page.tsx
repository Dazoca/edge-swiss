import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OrderStatus, type OrderPrize } from "@/components/checkout/OrderStatus";
import { playRows } from "@/lib/data/rows";
import { worldOf } from "@/lib/worlds";

export const metadata = { title: "Your order", robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await playRows(), day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" });
  const prizes: Record<string, OrderPrize> = Object.fromEntries(rows.map((r) => [r.prizeSlug, { world: worldOf(rows, r.slug), image: r.image, width: r.imageWidth, height: r.imageHeight, closes: day.format(new Date(r.closesAt)) }]));
  return (
    <div className="min-h-screen">
      <Masthead />
      <main><OrderStatus id={id} prizes={prizes} /></main>
      <Footer />
    </div>
  );
}
