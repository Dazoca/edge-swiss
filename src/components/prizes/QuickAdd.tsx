"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TicketSheet } from "@/components/basket/TicketSheet";
import type { DiscountTier } from "@/lib/discount";
import type { PlayRow } from "@/lib/data/rows";

const closes = (iso: string) =>
  "Closes " +
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" })
    .format(new Date(iso))
    .replace(",", " ·");

/**
 * design.md v2: the tile "+" opens the same ticket picker sheet as the prize page.
 * Prices shown are display only; the server recomputes the bulk discount at checkout.
 */
export function QuickAddHost({ tiers = [] }: { tiers?: DiscountTier[] }) {
  const [row, setRow] = useState<PlayRow | null>(null);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ row: PlayRow; opener: HTMLElement }>).detail;
      if (!d?.row) return;
      e.preventDefault();
      opener.current = d.opener ?? null;
      setRow(d.row);
      setOpen(true);
    };
    window.addEventListener("edge:quickadd", on);
    return () => window.removeEventListener("edge:quickadd", on);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    const o = opener.current;
    opener.current = null;
    if (o && document.contains(o)) window.setTimeout(() => o.focus(), 0);
  }, []);

  if (!row) return null;
  return (
    <TicketSheet
      open={open}
      onClose={close}
      slug={row.slug}
      name={row.prizeName}
      priceCents={row.priceCents}
      tiers={tiers}
      closesLabel={row.closesAt ? closes(row.closesAt) : undefined}
      stay
    />
  );
}
