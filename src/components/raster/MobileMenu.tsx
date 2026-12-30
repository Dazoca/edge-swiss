"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMember } from "@/lib/member";

type Item = { label: string; href: string };

/** The dot button in the header, on phones and tablets. The menu opens out of it as a ball. */
export function MobileMenu({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false), path = usePathname(), { member } = useMember();
  const button = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const close = () => { setOpen(false); button.current?.focus({ preventScroll: true }); };

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const p = panel.current;
    if (!open || !p) return;
    const b = button.current?.getBoundingClientRect(), at = b ? `${b.left + b.width / 2}px ${b.top + b.height / 2}px` : "100% 0";
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) p.animate([{ clipPath: `circle(0px at ${at})` }, { clipPath: `circle(150% at ${at})` }], { duration: 480, easing: "cubic-bezier(.6,0,.2,1)" });
    p.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const all = Array.from(p.querySelectorAll<HTMLElement>("a, button")), first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const wide = window.matchMedia("(min-width: 1024px)"), onWide = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.documentElement.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); wide.removeEventListener("change", onWide); document.documentElement.style.overflow = ""; };
  }, [open]);

  const all = [...items, member ? { label: "Account", href: "/account" } : { label: "Sign in", href: "/join" }, { label: "Help", href: "/help" }];
  return (
    <>
      <button ref={button} type="button" className="mn-dots" onClick={() => setOpen(true)} aria-expanded={open} aria-haspopup="dialog" aria-label="Open the menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{[5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" />))}</svg>
      </button>
      {open ? createPortal(
        <div ref={panel} className="mn" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="mn-x" onClick={close}>Close</button>
          <nav aria-label="Main"><ul>{all.map((i) => <li key={i.href}><Link href={i.href} onClick={() => setOpen(false)} aria-current={path === i.href ? "page" : undefined}>{i.label}</Link></li>)}</ul></nav>
          <p>18+ only. South African residents. Play responsibly.</p>
        </div>, document.body) : null}
    </>
  );
}
