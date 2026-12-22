import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OrderStatus } from "@/components/checkout/OrderStatus";
import { PaymentTrust } from "@/components/trust/PaymentTrust";

export const metadata = { title: "Your order · Edge Swiss", robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="page py-12">
        <OrderStatus id={id} />
        <PaymentTrust className="mt-10 max-w-[560px]" />
      </main>
      <Footer />
    </div>
  );
}
