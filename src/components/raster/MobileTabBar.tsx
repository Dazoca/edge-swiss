"use client";

import { useEffect, useRef } from "react";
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

  /* the ball sits under the tab you are on, and hops when you change */
  const ball = useRef<HTMLElement>(null), was = useRef(-1), now = tabs.findIndex((t) => t.active);
  useEffect(() => {
    const el = ball.current, from = was.current;
    was.current = now;
    if (!el || from < 0 || now < 0 || from === now || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = el.parentElement!.clientWidth / 5, d = (from - now) * w;
    el.animate([{ transform: `translate(${d}px, 0)` }, { transform: `translate(${d / 2}px, -${Math.min(34, 16 + Math.abs(d) / 12)}px)`, offset: 0.5 }, { transform: "translate(0, 0) scale(1.35, .7)", offset: 0.86 }, { transform: "translate(0, 0)" }], { duration: 460, easing: "cubic-bezier(.45,.05,.4,1)" });
  }, [now]);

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
        {now >= 0 ? <i ref={ball} className="tb-ball" aria-hidden="true" style={{ left: `${(now + 0.5) * 20}%` }} /> : null}
      </ul>
    </nav>
  );
}
