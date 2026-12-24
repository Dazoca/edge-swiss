"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBasket, ticketCount } from "@/lib/basket";

/** design.md v2 tab bar: Prizes · Play · Basket · Account. 64px plus the bottom safe area,
 *  bone with a hairline above, active tab marked by a persimmon dot under its label. */
export function MobileTabBar() {
  const pathname = usePathname() || "/";
  const basket = useBasket();
  const count = ticketCount(basket);

  const tabs = [
    { label: "Prizes", href: "/prizes", active: pathname.startsWith("/prizes") },
    { label: "Play", href: "/play", active: pathname.startsWith("/play") },
    { label: "Basket", href: "/cart", active: pathname.startsWith("/cart") || pathname.startsWith("/checkout"), badge: count },
    { label: "Account", href: "/account", active: pathname.startsWith("/account") || pathname.startsWith("/join") },
  ];

  // Hidden on the game screen, in checkout, and on a prize page (the sticky action bar replaces it).
  if (pathname.startsWith("/play/") || pathname.startsWith("/checkout") || /^\/prizes\/[^/]+/.test(pathname)) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-bone md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="grid h-[64px] grid-cols-4">
        {tabs.map((tab) => (
          <li key={tab.href} className="flex">
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className="relative flex flex-1 flex-col items-center justify-center gap-1 text-[12px] leading-none tracking-[0.02em]"
              style={{ color: tab.active ? "var(--ink)" : "var(--taupe)" }}
            >
              <span>
                {tab.label}
                {tab.badge ? ` (${tab.badge})` : ""}
              </span>
              {tab.active ? (
                <span aria-hidden className="absolute bottom-[10px] h-[4px] w-[4px] rounded-full bg-persimmon" />
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
