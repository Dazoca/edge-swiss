"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Item = { label: string; href: string };

/** Mobile menu: a text button that opens a full-width panel under the header. */
export function MobileMenu({ items, current }: { items: Item[]; current?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="meta inline-flex min-h-[44px] items-center px-1"
      >
        {open ? "Close" : "Menu"}
      </button>

      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[var(--hdr-h,64px)] z-30 bg-paper">
          <nav aria-label="Main" className="page flex flex-col pt-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={current === item.href ? "page" : undefined}
                className="flex min-h-[60px] items-center border-b border-rule font-display text-[26px] font-medium tracking-[-0.03em] text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
