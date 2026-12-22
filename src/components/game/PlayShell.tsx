import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Logo } from "@/components/raster/Logo";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { BasketLink } from "@/components/basket/BasketLink";
import { AccountLink } from "@/components/auth/AccountLink";
import { PlaySession } from "./PlaySession";
import { discountTiers, playRows, priceMap } from "@/lib/data/rows";
import { PLAY } from "@/lib/copy";

export async function PlayShell({ focus, stage }: { focus?: string; stage?: "place" | "pay" }) {
  return (
    <div className="min-h-screen">
      <header className="page field-ink border-b border-rule">
        <div className="flex items-center justify-between gap-4 py-3">
          <Link href="/" className="flex items-center gap-3" aria-label="Edge Swiss home">
            <Logo className="h-7 w-7" />
            <span className="hidden whitespace-nowrap font-display text-[20px] font-semibold tracking-[-0.05em] min-[480px]:inline">Edge Swiss</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/prizes" className="edge-link meta mr-2 hidden sm:inline">Prizes</Link>
            <AccountLink />
            <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
          </div>
        </div>
      </header>

      <main className="page pt-6 pb-16">
        <MetaLabel className="text-ink">{`{01} ${PLAY.label}`}</MetaLabel>
        <Lines as="h1" className="h-l mt-3 mb-8" lines={[{ text: "Where was" }, { text: "the ball?", className: "text-signal" }]} />
        <PlaySession rows={await playRows()} tiers={await discountTiers()} focus={focus} initialStage={stage} />
        <p className="mt-10 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">{PLAY.note}</p>
      </main>
      <Footer />
    </div>
  );
}
