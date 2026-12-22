import { PlayShell } from "@/components/game/PlayShell";

export const metadata = { title: "Checkout · Edge Swiss", robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return <PlayShell stage="pay" />;
}
