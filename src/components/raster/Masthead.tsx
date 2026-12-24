import Link from "next/link";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { AccountLink } from "@/components/auth/AccountLink";
import { HeaderHeight } from "./HeaderHeight";
import { MobileMenu } from "./MobileMenu";

const NAV = [
  { index: "{01}", label: "Prizes", href: "/prizes" },
  { index: "{02}", label: "How it works", href: "/how-it-works" },
  { index: "{03}", label: "Judging", href: "/judging" },
  { index: "{04}", label: "Winners", href: "/winners" },
  { index: "{05}", label: "Practice", href: "/practice" },
  { index: "{06}", label: "Help", href: "/help" },
];

export async function Masthead({ current }: { current?: string }) {
  return (
    <header data-masthead className="page sticky top-0 z-20 border-b-2 border-ink bg-paper">
      <HeaderHeight />
      <div className="flex items-center justify-between gap-x-3 py-2 md:gap-x-6 md:py-4">
        <div className="flex items-center gap-2 md:gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Edge Swiss home">
            <Logo className="h-6 w-6 shrink-0 sm:h-7 sm:w-7 text-ink" />
            <span className="whitespace-nowrap font-display text-[22px] font-semibold leading-none tracking-[-0.05em] sm:text-[28px]">
              Edge Swiss
            </span>
          </Link>
          <MobileMenu items={NAV} current={current} />
        </div>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex flex-nowrap gap-x-7 whitespace-nowrap">
            {NAV.map((item) => {
              const active = current === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`nav-link meta inline-flex min-h-[44px] items-center border-b py-[15px] transition-colors ${active ? "border-ink text-ink" : "border-transparent text-ink-muted hover:text-ink"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
          <AccountLink active={current === "/join" || current === "/account"} />
          <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
        </div>
      </div>
    </header>
  );
}
