"use client";

import { useState } from "react";
import Link from "next/link";
import { useBasket } from "@/lib/basket";
import { TicketSheet } from "@/components/basket/TicketSheet";
import type { DiscountTier } from "@/lib/discount";

/** Primary "Add tickets" button that opens the ticket picker sheet. */
export function AddTicketsButton({ slug, name, priceCents, tiers, closesLabel, className = "" }: {
  slug: string; name: string; priceCents: number; tiers: DiscountTier[]; closesLabel?: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const inBasket = useBasket().items[slug] ?? 0;
  return (
    <div className={className}>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="edge-cta flex h-[56px] w-full items-center justify-center bg-ink px-8 text-[16px] font-medium text-bone">
        {inBasket > 0 ? "Add more tickets" : "Add tickets"}
      </button>
      {inBasket > 0 ? (
        <Link href="/cart" className="mt-4 inline-block text-[15px] text-ink underline decoration-1 underline-offset-4">
          <span className="tabular">{inBasket}</span> in your basket. View basket →
        </Link>
      ) : null}
      <TicketSheet open={open} onClose={() => setOpen(false)} slug={slug} name={name} priceCents={priceCents} tiers={tiers} closesLabel={closesLabel} />
    </div>
  );
}
