"use client";

import { useEffect, useState } from "react";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";
import { Ticket } from "@/components/graphics/Ticket";
import { basket } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { memberFetch, prizeLabel } from "@/lib/api-client";
import { num, rand } from "@/lib/utils";
import { engaged } from "@/lib/push/client";

type P = { brand?: string; model?: string; slug?: string } | null;
type Data = {
  order: { id: string; status: string; total_cents: number; failure_reason: string | null; competitions: { number: string } | null };
  lines: { line_no: number; pick_x: number; pick_y: number; price_cents: number; prizes: P }[];
  tickets: { id: string; number: string; pick_x: number; pick_y: number; prizes: P }[];
};

/** Confirmation page body: polls while the provider callback is in flight, then shows tickets or the failure. */
export function OrderStatus({ id }: { id: string }) {
  const { member, ready } = useMember();
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !member) return;
    let live = true;
    let tries = 0;
    const tick = async () => {
      try {
        const r = await memberFetch<Data>(`/api/orders/${id}`);
        if (!live) return;
        setD(r);
        if (r.order.status === "paid") basket.clear(); if (r.order.status === "paid") engaged("order");
        if (r.order.status === "pending" && tries++ < 20) setTimeout(tick, 1500);
      } catch (e) {
        if (live) setErr(e instanceof Error ? e.message : "Could not load order");
      }
    };
    tick();
    return () => { live = false; };
  }, [id, ready, member]);

  if (ready && !member) return <p>Sign in to see this order. <TextLink href={`/join?next=/checkout/${id}`}>Sign in →</TextLink></p>;
  if (err) return <p role="alert">{err}</p>;
  if (!d) return <p className="text-ink-muted">Loading your order…</p>;

  const o = d.order;
  const head: Record<string, string> = {
    paid: "You're in.",
    pending: "Waiting for payment…",
    failed: "Payment declined.",
    cancelled: "Payment cancelled.",
    expired: "Payment timed out.",
    refund_due: "Payment received, tickets not issued.",
  };
  return (
    <div data-order-status={o.status}>
      <MetaLabel className="text-ink">{`Order ${o.id.slice(0, 8)} · ${o.competitions?.number ?? ""}`}</MetaLabel>
      <h1 className="h-l mt-4">{head[o.status] ?? o.status}</h1>
      <p className="mt-4 text-ink-muted">
        {o.status === "paid" ? `${d.tickets.length} ${d.tickets.length === 1 ? "ticket" : "tickets"} locked · ${rand(o.total_cents)} paid.` : null}
        {o.status === "failed" || o.status === "cancelled" || o.status === "expired" ? "No money was taken and your basket is unchanged. You can try again." : null}
        {o.status === "refund_due" ? `${o.failure_reason ?? "We could not issue tickets"}. You will be refunded.` : null}
        {o.status === "pending" ? "This usually takes a few seconds." : null}
      </p>

      {o.status === "paid" ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {d.tickets.map((t) => (
            <Ticket key={t.id} className="edge-ticket-new" meta={`Ticket ${t.number} · ${prizeLabel(t.prizes)}`} value={`X ${num(t.pick_x)} / Y ${num(t.pick_y)}`} sideLabel="Locked" sideValue="Paid" />
          ))}
        </div>
      ) : (
        <ul className="mt-8 border-t border-rule">
          {d.lines.map((l) => (
            <li key={l.line_no} className="flex justify-between border-b border-rule py-2 text-[15px]">
              <span>{prizeLabel(l.prizes)} <span className="meta text-ink-muted">X {num(l.pick_x)} / Y {num(l.pick_y)}</span></span>
              <span className="tabular">{rand(l.price_cents)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex flex-wrap gap-6">
        {o.status === "paid" ? <Button href="/account/entries" variant="signal">My tickets →</Button> : null}
        {["failed", "cancelled", "expired"].includes(o.status) ? <Button href="/checkout" variant="signal">Try again →</Button> : null}
        <TextLink href="/prizes">Back to prizes →</TextLink>
      </div>
    </div>
  );
}
