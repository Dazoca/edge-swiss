import Link from "next/link";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { HeaderHeight } from "./HeaderHeight";
import { MastheadClient, type NavItem } from "./MastheadClient";

/** The bar is quiet: three links, sign in, basket. Judging and Help live inside how it works and the footer. */
export const NAV: NavItem[] = [
  { label: "Prizes", href: "/prizes" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Winners", href: "/winners" },
];

export async function Masthead({ current, over }: { current?: string; over?: boolean }) {
  const prices = await priceMap();
  const tiers = await discountTiers();
  return (
    <MastheadClient current={current} over={over} nav={NAV}>
      <HeaderHeight />
      <div className="page">
        <div className="edge-mast__bar">
          <Link href="/" className="edge-mast__brand" aria-label="Edge Swiss home">
            <Logo className="h-5 w-5 shrink-0" />
            <span className="edge-mast__word">Edge Swiss</span>
          </Link>

          <nav aria-label="Main" className="edge-mast__links">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current === item.href ? "page" : undefined}
                className="edge-mast__link"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="edge-mast__right">
            <span className="edge-mast__signin">
              <Link href={current === "/join" ? "/account" : "/join"}>Sign in</Link>
            </span>
            <BasketLink prices={prices} tiers={tiers} compact className="edge-mast__pill" />
          </div>
        </div>
      </div>
    </MastheadClient>
  );
}

