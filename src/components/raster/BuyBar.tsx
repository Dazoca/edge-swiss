"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { rand } from "@/lib/utils";
import { basket, useBasket } from "@/lib/basket";

/** Sticky buy bar: appears after the hero CTA scrolls away. */
export function BuyBar({
  slug,
  priceCents,
  closesAt, name }: {
  slug: string;
  priceCents: number;
  closesAt: string; name?: string }) {
  const [show, setShow] = useState(false);
  const [time, setTime] = useState("");
  const inBasket = useBasket().items[slug] ?? 0;

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 620);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
      className={`edge-sticky border-b-2 border-ink transition-transform duration-300 ${
        show ? "translate-y-0" : "-translate-y-full"
      }`}
      style={{ position: "fixed", top: 0, left: 0, right: 0 }}
      aria-hidden={!show}
    >
      <div className="border-b border-rule bg-ink px-5 py-3 text-on-frame md:px-12">
        <div className="grid-12 items-center">
          <p className="meta col-span-2 whitespace-nowrap text-lime md:col-span-4">
            <span className="hidden sm:inline">{name ?? "Live now"} · </span>Closes in <span className="tabular">{time}</span>
          </p>
          <div className="col-span-2 flex items-center justify-end gap-4 md:col-span-8">
            <p className="edge-legal-line hidden whitespace-nowrap !text-on-frame opacity-75 md:block">18+ · SA residents · <Link href="/responsible-play" tabIndex={show ? 0 : -1}>Play responsibly</Link></p>
            {inBasket > 0 ? (
              <Link href="/cart" className="inline-flex h-11 items-center gap-2 border border-signal bg-signal px-4 label text-[11px] text-on-signal transition-colors hover:bg-[#1f36d6]" tabIndex={show ? 0 : -1}>
                <span className="whitespace-nowrap">View basket · {inBasket} →</span>
              </Link>
            ) : (
              <button type="button" onClick={() => basket.add(slug, 1)} className="inline-flex h-11 items-center gap-2 border border-signal bg-signal px-4 label text-[11px] text-on-signal transition-colors hover:bg-[#1f36d6]" tabIndex={show ? 0 : -1}>
                <span className="whitespace-nowrap">Add to basket<span className="hidden sm:inline"> · {rand(priceCents)} a ticket</span> →</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
