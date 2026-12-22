"use client";

import type { ReactNode } from "react";
import { Button, TextLink } from "@/components/raster/Button";
import { basket, useBasket } from "@/lib/basket";
import { flyTicket, confetti } from "@/lib/fly";

/** Adds tickets for one prize to the basket. Once the prize is in the basket, a link to the basket takes the place of `children`. */
export function AddToBasket({
  slug,
  qty = 1,
  variant = "signal",
  size = "md",
  block,
  quiet,
  label,
  children,
}: {
  slug: string;
  qty?: number;
  variant?: "ink" | "signal" | "ghost" | "lime";
  size?: "lg" | "md" | "sm";
  /** Button text before the prize is in the basket. */
  label?: string;
  block?: boolean;
  /** Never show the basket link beside the button. */
  quiet?: boolean;
  children?: ReactNode;
}) {
  const n = useBasket().items[slug] ?? 0;
  return (
    <>
      <Button variant={variant} size={size} block={block} onClick={(e) => {
          basket.add(slug, qty);
          flyTicket(e.currentTarget, qty);
          confetti(e.currentTarget);
        }}>
        {n > 0 ? "Add another ticket +" : (label ?? "Add to basket →")}
      </Button>
      {quiet ? null : n > 0 ? <TextLink href="/cart">View basket · {n} →</TextLink> : children}
    </>
  );
}
