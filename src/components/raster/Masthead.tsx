import Link from "next/link";
import { MastheadScroll } from "./MastheadScroll";
import { MastheadAdaptive } from "./MastheadAdaptive";
import { MastheadHero } from "./MastheadHero";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { AccountLink } from "@/components/auth/AccountLink";
import { HeaderHeight } from "./HeaderHeight";
import { MobileMenu } from "./MobileMenu";

const NAV: { label: string; href: string }[] = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Winners", href: "/winners" },
  { label: "Events", href: "/events" },
];

export async function Masthead({ current, hero }: { current?: string; hero?: boolean }) {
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
      data-hero={hero ? "" : undefined}
      className="sticky top-0 z-20"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <HeaderHeight />
      <MastheadScroll />
      <MastheadAdaptive />
      <MastheadHero />
      {/* Phone: wordmark left, basket right. */}
      <div className="page flex h-[56px] items-center justify-between gap-x-2 md:hidden">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Edge Swiss home">
          <Logo className="edge-logo h-6 w-6 shrink-0" />
        </Link>
        <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
      </div>

      {/* Desktop: one pill, left aligned under the logo, a few px off the top. */}
      <div className="page relative hidden md:flex md:items-center md:gap-5 md:py-3">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Edge Swiss home">
          <Logo className="edge-logo h-8 w-8 shrink-0" />
        </Link>

        <div className="edge-navpill flex items-center gap-5">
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
