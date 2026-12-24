import Link from "next/link";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";
import { discountTiers, priceMap } from "@/lib/data/rows";
import { AccountLink } from "@/components/auth/AccountLink";
import { HeaderHeight } from "./HeaderHeight";
import { MobileMenu } from "./MobileMenu";

const NAV = [
  { label: "Prizes", href: "/prizes" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Judging", href: "/judging" },
  { label: "Winners", href: "/winners" },
  { label: "Practice", href: "/practice" },
  { label: "Help", href: "/help" },
];

export async function Masthead({ current }: { current?: string }) {
  return (
    <header
      data-masthead
      className="page sticky top-0 z-20 border-b border-rule bg-bone"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <HeaderHeight />
      <div className="flex h-[56px] items-center justify-between gap-x-2 md:h-auto md:gap-x-6 md:py-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 md:gap-3" aria-label="Edge Swiss home">
          <Logo className="h-6 w-6 shrink-0 md:h-7 md:w-7 text-ink" />
          <span className="whitespace-nowrap font-display text-[18px] font-semibold leading-none tracking-[-0.05em] md:text-[28px]">
            Edge Swiss
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex flex-nowrap gap-x-6 whitespace-nowrap">
            {NAV.map((item) => {
              const active = current === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center border-b py-[14px] text-[15px] transition-colors duration-200 ${active ? "border-ink text-ink" : "border-transparent text-taupe hover:text-ink"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
          {/* v2: on a phone the header carries the basket only; Account lives in the tab bar. */}
          <span className="hidden md:inline"><AccountLink active={current === "/join" || current === "/account"} /></span>
          <BasketLink prices={await priceMap()} tiers={await discountTiers()} />
        </div>
      </div>
    </header>
  );
}
