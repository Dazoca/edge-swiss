"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { rand } from "@/lib/utils";
import { useBasket } from "@/lib/basket";
import { TicketSheet } from "@/components/basket/TicketSheet";
import type { DiscountTier } from "@/lib/discount";

/** Sticky buy bar: appears after the hero CTA scrolls away. */
export function BuyBar({
  slug,
  priceCents,
  closesAt, name, tiers, closesLabel }: {
  slug: string;
  priceCents: number;
  closesAt: string; name?: string; tiers?: DiscountTier[]; closesLabel?: string }) {
  const [show, setShow] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [time, setTime] = useState("");
  const inBasket = useBasket().items[slug] ?? 0;

  useEffect(() => {
    // The first screen has its own ticket button, so the bar comes in once that has scrolled away.
    const first = document.querySelector(".wd");
    if (!first) { setShow(true); return; }
    const io = new IntersectionObserver((e) => setShow(!e[0].isIntersecting && e[0].boundingClientRect.top < 0));
    io.observe(first);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const tick = () => {
      const ms = new Date(closesAt).getTime() - Date.now();
      if (ms <= 0) {
        setTime("Closed");
        return;
      }
      const d = Math.floor(ms / 86400000);
      const h = Math.floor((ms % 86400000) / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      setTime(`${d > 0 ? `${d}d ` : ""}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [closesAt]);

  return (
    <div
      className={`edge-sticky lg:hidden transition-transform duration-200 ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
      style={{
        visibility: show ? "visible" : "hidden", position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 45,
        background: "var(--bone)", borderTop: "1px solid var(--rule)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
      aria-hidden={!show}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-3 md:px-12">
        <div className="min-w-0">
          <p className="text-[14px] leading-tight text-ink">{`From ${rand(priceCents)}`}</p>
          <p className="label mt-1 whitespace-nowrap">Closes in <span className="tabular">{time}</span></p>
        </div>
        {inBasket > 0 ? (
          <Link href="/cart" className="flex h-[52px] flex-1 items-center justify-center bg-ink px-6 text-[16px] font-medium text-bone" tabIndex={show ? 0 : -1}>
            <span className="whitespace-nowrap">View basket ({inBasket}) →</span>
          </Link>
        ) : (
          <button type="button" onClick={() => setSheet(true)} aria-haspopup="dialog" className="flex h-[52px] flex-1 items-center justify-center bg-ink px-6 text-[16px] font-medium text-bone" tabIndex={show ? 0 : -1}>
            <span className="whitespace-nowrap">Add ticket</span>
          </button>
        )}
      </div>
      <TicketSheet open={sheet} onClose={() => setSheet(false)} slug={slug} name={name} priceCents={priceCents} tiers={tiers} closesLabel={closesLabel} />
    </div>
  );
}
