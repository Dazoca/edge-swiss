import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Logo } from "@/components/raster/Logo";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { getBrand } from "@/lib/skin";
import { BasketLink } from "@/components/basket/BasketLink";
import { AccountLink } from "@/components/auth/AccountLink";
import { PlaySession } from "./PlaySession";
import { discountTiers, playRows, priceMap } from "@/lib/data/rows";
import { PLAY } from "@/lib/copy";

export async function PlayShell({ focus, stage }: { focus?: string; stage?: "place" | "pay" }) {
  const brand = await getBrand();
  return (
    <div className="min-h-screen">
      {/* Desktop play is the game and nothing else: no page header, no title, no footer.
          The phone keeps a slim header because the game opens as a dialog there. */}
      <header className="page sticky top-0 z-40 border-b border-rule bg-bone md:hidden">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" aria-label={brand.homeLabel}>
            <Logo className="h-6 w-6 text-ink" label={brand.name} />
            <span className="whitespace-nowrap font-display text-[20px] font-semibold tracking-[-0.04em]">{brand.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/prizes" className="mr-2 hidden text-[15px] text-taupe transition-colors hover:text-ink sm:inline">Prizes</Link>
            <AccountLink />
            <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
          </div>
        </div>
      </header>

      <main className="page pt-8 pb-16 edge-playshell">
        <MetaLabel className="text-ink edge-playshell-head">{`${PLAY.label}`}</MetaLabel>
        <Lines as="h1" className="h-l mt-3 mb-8 edge-playshell-head" lines={[{ text: "Where was" }, { text: "the ball?", className: "text-ink-faint" }]} />
        <PlaySession rows={await playRows()} tiers={await discountTiers()} focus={focus} initialStage={stage} />
        <p className="mt-10 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted edge-playshell-note">{PLAY.note}</p>
      </main>
      <div className="edge-playshell-foot"><Footer /></div>
    </div>
  );
}
