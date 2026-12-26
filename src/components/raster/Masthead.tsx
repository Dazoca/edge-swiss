import Link from "next/link";
import { MastheadScroll } from "./MastheadScroll";
import { MastheadAdaptive } from "./MastheadAdaptive";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { AccountLink } from "@/components/auth/AccountLink";
import { HeaderHeight } from "./HeaderHeight";
import { MobileMenu } from "./MobileMenu";

const NAV: { label: string; href: string }[] = [
  { label: "Prizes", href: "/prizes" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Winners", href: "/winners" },
];

export async function Masthead({ current }: { current?: string }) {
  const link = (item: { label: string; href: string }) => {
    const active = current === item.href;
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={`inline-flex min-h-[44px] items-center py-[14px] text-[15px] transition-colors duration-200 ${active ? "text-ink" : "text-taupe hover:text-ink"}`}
        >
          {item.label}
        </Link>
      </li>
    );
  };
  return (
    <header
      data-masthead
      className="sticky top-0 z-20"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <HeaderHeight />
      <MastheadScroll />
      <MastheadAdaptive />
      {/* Phone: wordmark left, basket right. */}
      <div className="page flex h-[56px] items-center justify-between gap-x-2 md:hidden">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Edge Swiss home">
          <Logo className="edge-logo h-6 w-6 shrink-0" />
          <span className="whitespace-nowrap font-display text-[18px] font-semibold leading-none tracking-[-0.05em]">Edge Swiss</span>
        </Link>
        <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
      </div>

      {/* Desktop: three columns, wordmark centred. */}
      <div className="page relative hidden md:flex md:items-center md:justify-end md:gap-5 md:py-5">
        <Link href="/" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3" aria-label="Edge Swiss home">
          <Logo className="edge-logo h-8 w-8 shrink-0" />
          <span className="whitespace-nowrap font-display text-[28px] font-semibold leading-none tracking-[-0.05em] text-ink">
            Edge Swiss
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <nav aria-label="Main" className="mr-3 hidden items-center gap-7 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current === item.href ? "page" : undefined}
                className={`edge-navlink text-[15px] leading-none tracking-[-0.01em] transition-colors ${current === item.href ? "text-ink" : "text-taupe hover:text-ink"}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <AccountLink active={current === "/join" || current === "/account"} />
          <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
        </div>
      </div>
    </header>
  );
}
