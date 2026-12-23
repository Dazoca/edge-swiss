import Link from "next/link";
import { Logo } from "@/components/raster/Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { AccountLink } from "@/components/auth/AccountLink";
import { HeaderHeight } from "@/components/raster/HeaderHeight";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { ManaFontPreload } from "./ManaFontPreload";

const NAV = [
  { label: "Prizes", href: "/prizes" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Judging", href: "/judging" },
  { label: "Winners", href: "/winners" },
  { label: "Practice", href: "/practice" },
  { label: "Help", href: "/help" },
];

/**
 * Mana masthead: navy announcement band on top, then a white capsule nav over the scene.
 * Join / Account and Basket stay functional (they read the live basket + member state).
 */
export async function ManaMasthead({ current }: { current?: string }) {
  const [prices, tiers] = await Promise.all([priceMap(), discountTiers()]);
  return (
    <header data-masthead className="man-head">
      <ManaFontPreload />
      <HeaderHeight />
      <div className="man-band" role="note">
        <p className="m-0">
          One competition · many prizes · skill, not luck · closes 21:00 SAST
        </p>
      </div>
      <div className="man-wrap">
        <div className="man-head__inner">
          <Link href="/" className="man-brand" aria-label="Edge Swiss home">
            <Logo />
            <span>Edge Swiss</span>
          </Link>

          <nav aria-label="Main" className="man-nav">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} aria-current={current === item.href ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="man-head__tools">
            <AccountLink active={current === "/join" || current === "/account"} />
            <BasketLink prices={prices} tiers={tiers} />
          </div>
        </div>
      </div>
    </header>
  );
}
