"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBasket, ticketCount } from "@/lib/basket";

/** Phone tab bar: Prizes, Play, How it works, Basket, Account, in one floating pill. Its height is --chrome-b in globals.css. */
const ICONS: Record<string, React.ReactNode> = {
  Prizes: <><circle cx="7" cy="7" r="3.6" /><circle cx="17" cy="7" r="3.6" /><circle cx="7" cy="17" r="3.6" /><circle cx="17" cy="17" r="3.6" /></>,
  Play: <><circle cx="12" cy="12" r="7" /><path d="M12 2v6M12 16v6M2 12h6M16 12h6" /></>,
  "How it works": <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" /></>,
  Basket: <><path d="M4.5 9h15l-1.4 11H5.9z" /><path d="M8.75 9V7.25a3.25 3.25 0 0 1 6.5 0V9" /></>,
  Account: <><circle cx="12" cy="8.5" r="3.75" /><path d="M4.75 20.25c.9-3.6 3.75-5.5 7.25-5.5s6.35 1.9 7.25 5.5" /></>,
};

export function MobileTabBar() {
  const pathname = usePathname() || "/";
  const basket = useBasket();
  const count = ticketCount(basket);

  const tabs = [
    { label: "Prizes", href: "/prizes", active: pathname.startsWith("/prizes") },
    { label: "Play", href: "/play", active: pathname.startsWith("/play") },
    { label: "How it works", href: "/how-it-works", active: pathname.startsWith("/how-it-works") },
    { label: "Basket", href: "/cart", active: pathname.startsWith("/cart") || pathname.startsWith("/checkout"), badge: count },
    { label: "Account", href: "/account", active: pathname.startsWith("/account") || pathname.startsWith("/join") },
  ];

  // Hidden on the game screen, in checkout, and on a prize page (the sticky action bar replaces it).
  if (pathname.startsWith("/play/") || pathname.startsWith("/checkout") || /^\/prizes\/[^/]+/.test(pathname)) return null;

  return (
    <nav aria-label="Primary" className="tb md:hidden">
      <ul>
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link href={tab.href} aria-current={tab.active ? "page" : undefined}>
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">{ICONS[tab.label]}</svg>
              <span>{tab.label}{tab.badge ? <span className="sr-only">{`, ${tab.badge} ${tab.badge === 1 ? "ticket" : "tickets"}`}</span> : null}</span>
              {tab.badge ? <b className="tabular" aria-hidden>{tab.badge}</b> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
