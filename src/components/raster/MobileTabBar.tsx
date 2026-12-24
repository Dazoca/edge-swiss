"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBasket, ticketCount } from "@/lib/basket";

/** design.md v2 tab bar: Prizes · Play · Basket · Account. 64px plus the bottom safe area,
 *  bone with a hairline above, active tab marked by a persimmon dot under its label. */
const ICONS: Record<string, React.ReactNode> = {
  Prizes: <><rect x="3.75" y="3.75" width="7" height="7" /><rect x="13.25" y="3.75" width="7" height="7" /><rect x="3.75" y="13.25" width="7" height="7" /><rect x="13.25" y="13.25" width="7" height="7" /></>,
  Play: <><circle cx="12" cy="12" r="7.25" /><path d="M12 2.75v4M12 17.25v4M2.75 12h4M17.25 12h4" /></>,
  Basket: <><path d="M4.5 8.75h15l-1.4 11.5H5.9z" /><path d="M8.75 8.75V7a3.25 3.25 0 0 1 6.5 0v1.75" /></>,
  Account: <><circle cx="12" cy="8.5" r="3.75" /><path d="M4.75 20.25c.9-3.6 3.75-5.5 7.25-5.5s6.35 1.9 7.25 5.5" /></>,
};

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
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="miter">{ICONS[tab.label]}</svg>
              <span>
                {tab.label}
                {tab.badge ? ` (${tab.badge})` : ""}
              </span>
              {tab.active ? (
                <span aria-hidden className="absolute bottom-[5px] h-[4px] w-[4px] rounded-full" style={{ background: "var(--persimmon)" }} />
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
