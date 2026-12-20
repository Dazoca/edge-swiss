import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button } from "@/components/raster/Button";
import { Checkbox } from "@/components/raster/Field";
import { CHECKOUT } from "@/lib/copy";

export const metadata = { title: "Checkout — Edge Swiss" };

export default function CheckoutPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} Checkout"}</MetaLabel>
          <MetaLabel>N°042 · Spot the Ball</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[24ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          {CHECKOUT.title}
          <span className="block text-ink-faint">{CHECKOUT.turn}</span>
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-[560px]">
            <SpecTable
              rows={[
                { label: "Tickets", value: "0" },
                { label: "Subtotal", value: "R0.00" },
                { label: "Credit applied", value: "R0.00" },
                { label: "Total", value: "R0.00" },
              ]}
            />
            <div className="mt-8 space-y-4">
              <Checkbox id="checkout-confirm" label="I am 18 or older, I live in South Africa and I have read the rules." />
              <Checkbox id="checkout-credit" label="Use my credit balance towards this order." />
            </div>
            <div className="mt-8">
              <Button variant="signal">Pay and lock picks →</Button>
            </div>
            <p className="mt-6 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
              Payment methods: card, instant EFT, Capitec Pay. Once payment confirms, each pick is
              written to the append-only entry ledger and can no longer be changed.
            </p>
          </div>

          <aside className="border-t-2 border-ink pt-6">
            <MetaLabel className="text-ink">Your picks</MetaLabel>
            <p className="mt-4 text-[15px] text-ink-muted">
              No picks in the cart yet. Open the game to place them.
            </p>
            <div className="mt-6">
              <Button href="/play/polo-gti-n042" variant="ghost" size="sm">
                Open the game →
              </Button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
