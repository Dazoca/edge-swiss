"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export type NavItem = { label: string; href: string };

/** Sticky masthead. Transparent over the film hero, solid ivory once scrolled. Mobile menu opens the three links. */
export function MastheadClient({
  current,
  over,
  nav,
  children,
}: {
  current?: string;
  over?: boolean;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!over) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [over]);

  const floating = Boolean(over) && !scrolled;

  return (
    <>
    {over && !floating ? <div className="edge-mast__slot" aria-hidden="true" /> : null}
    <header data-masthead data-over={floating ? "true" : "false"} className="edge-mast">
      {children}
      <button
        type="button"
        className="edge-mast__menu"
        aria-expanded={open}
        aria-controls="edge-mast-panel"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <span aria-hidden="true" className="edge-mast__x">×</span> : <span aria-hidden="true" className="edge-mast__burger" />}
      </button>
      {open ? (
        <div id="edge-mast-panel" className="edge-mast__panel">
          <nav aria-label="Main mobile" className="page py-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={current === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
            <Link href={current === "/join" ? "/account" : "/join"} onClick={() => setOpen(false)}>
              Sign in
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
    </>
  );
}

