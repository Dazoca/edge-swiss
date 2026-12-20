import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";

export const metadata = { title: "Cart — Edge Swiss" };

export default function CartPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} Your cart"}</MetaLabel>
          <MetaLabel>0 tickets</MetaLabel>
        </div>

        <h1 className="mt-8 font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          Nothing here yet
        </h1>

        <p className="mt-6 max-w-[48ch] text-[20px] leading-7 text-ink-muted">
          Picks you place in the game show up here. Nothing is paid until you confirm at checkout,
          and you can change or remove a pick until then.
        </p>

        <div className="mt-10">
          <Button href="/prizes" variant="signal">
            See the prizes →
          </Button>
        </div>

        <div className="mt-10">
          <TextLink href="/account/entries">View your entries →</TextLink>
        </div>
      </main>
    </div>
  );
}
