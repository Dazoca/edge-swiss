import Link from "next/link";
import { Logo } from "@/components/raster/Logo";
import { Footer } from "@/components/raster/Footer";
import { BasketLink } from "@/components/basket/BasketLink";
import { AccountLink } from "@/components/auth/AccountLink";
import { PlaySession } from "./PlaySession";
import { discountTiers, playRows, priceMap } from "@/lib/data/rows";

export async function PlayShell({ focus, stage }: { focus?: string; stage?: "place" | "pay" }) {
  return (
    <div className="min-h-screen">
      {/* A slim header for the screens around the game (sign in, no ticket, check and pay). The game covers it. */}
      <header className="page sticky top-0 z-40 border-b border-rule bg-bone md:hidden">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" aria-label="Edge Swiss home">
            <Logo className="h-6 w-6 text-ink" />
            <span className="hidden whitespace-nowrap sm:inline font-display text-[20px] font-semibold tracking-[-0.04em]">Edge Swiss</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/prizes" className="mr-2 hidden text-[15px] text-taupe transition-colors hover:text-ink sm:inline">Prizes</Link>
            <AccountLink />
            <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
          </div>
        </div>
      </header>

      <main className="page edge-playshell">
        <PlaySession rows={await playRows()} tiers={await discountTiers()} focus={focus} initialStage={stage} />
      </main>
      <div className="edge-playshell-foot"><Footer /></div>
    </div>
  );
}
