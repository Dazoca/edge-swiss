import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OrderStatus } from "@/components/checkout/OrderStatus";

export const metadata = { title: "Your order — Edge Swiss" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="page py-12">
        <OrderStatus id={id} />
      </main>
      <Footer />
    </div>
  );
}
