import Link from "next/link";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { AccountLink } from "@/components/auth/AccountLink";
import { HeaderHeight } from "./HeaderHeight";

// design.md: three links left, wordmark centred, links right. All `small`.
const NAV_LEFT = [
  { label: "Prizes", href: "/prizes" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Judging", href: "/judging" },
];
const NAV_RIGHT = [
  { label: "Winners", href: "/winners" },
  { label: "Practice", href: "/practice" },
  { label: "Help", href: "/help" },
];

function navLink(item: { label: string; href: string }, current?: string) {
  const active = current === item.href;
  return (
    <Link
      key={item.href}
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`text-[13px] leading-none transition-colors ${active ? "text-ink underline decoration-1 underline-offset-4" : "text-taupe hover:text-ink"}`}
    >
      {item.label}
    </Link>
  );
}

/** design.md header: 72px, sticky, bone, 1px rule below. Links left, wordmark centred, actions right.
 *  Once the page has scrolled the bar turns glass: a translucent bone with a backdrop blur. */
export async function Masthead({ current }: { current?: string }) {
  return (
    <header data-masthead className="edge-masthead sticky top-0 z-20 border-b border-rule bg-bone">
      <HeaderHeight />
      <div className="page flex h-[72px] items-center justify-between gap-6">
        <nav aria-label="Main" className="hidden flex-1 items-center gap-7 md:flex">
          {NAV_LEFT.map((item) => navLink(item, current))}
        </nav>

        <Link href="/" className="flex shrink-0 items-center gap-2 md:absolute md:left-1/2 md:-translate-x-1/2" aria-label="Edge Swiss home">
          <Logo className="h-6 w-6 shrink-0 text-ink" />
          <span className="whitespace-nowrap font-display text-[20px] font-medium leading-none tracking-[-0.03em]">
            Edge Swiss
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-end gap-6">
          <nav aria-label="Secondary" className="hidden items-center gap-7 md:flex">
            {NAV_RIGHT.map((item) => navLink(item, current))}
          </nav>
          <AccountLink active={current === "/join" || current === "/account"} />
          <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
        </div>
      </div>
    </header>
  );
}
