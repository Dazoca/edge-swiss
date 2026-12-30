"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PickMap } from "@/components/game/PickMap";
import { basket } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { memberFetch, prizeLabel } from "@/lib/api-client";
import { money } from "@/lib/utils";
import { engaged } from "@/lib/push/client";
import { longestWord, type World } from "@/lib/worlds";

type P = { brand?: string; model?: string; slug?: string } | null;
type Data = {
  order: { id: string; status: string; total_cents: number; failure_reason: string | null; competitions: { number: string } | null };
  lines: { line_no: number; pick_x: number; pick_y: number; price_cents: number; prizes: P }[];
  tickets: { id: string; number: string; pick_x: number; pick_y: number; prizes: P }[];
};
/** What the page knows about each live prize: its colour and the photo its picks are on. */
export type OrderPrize = { world: World; image: string; width: number; height: number; closes: string };

const HEAD: Record<string, [string, string?]> = {
  paid: ["You’re in"],
  pending: ["Waiting for", "payment"],
  failed: ["Payment", "declined"],
  cancelled: ["Payment", "cancelled"],
  expired: ["Payment", "timed out"],
  refund_due: ["You will be", "refunded"],
};

/** After paying: waits for the bank's answer, then shows your locked picks or what went wrong. */
export function OrderStatus({ id, prizes }: { id: string; prizes: Record<string, OrderPrize> }) {
  const { member, ready } = useMember();
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !member) return;
    let live = true, tries = 0, t: ReturnType<typeof setTimeout> | undefined;
    const check = async () => {
      try {
        const r = await memberFetch<Data>(`/api/orders/${id}`);
        if (!live) return;
        setD(r);
        if (r.order.status === "paid") { basket.clear(); engaged("order"); }
        if (r.order.status === "pending" && tries++ < 20) t = setTimeout(check, 1500);
      } catch (e) {
        if (live) setErr(e instanceof Error ? e.message : "Your order could not load. Try again in a minute.");
      }
    };
    check();
    return () => { live = false; clearTimeout(t); };
  }, [id, ready, member]);

  if (!d) {
    const out = ready && !member;
    return (
      <div className="os"><div>
        <h1>{out ? "Sign in" : err ? "Your order" : "One moment"}</h1>
        <p role={err ? "alert" : "status"}>{out ? "Sign in to see this order." : err ?? "Your order is loading."}</p>
      </div>{out ? <div className="os-links"><Link href={`/join?next=/checkout/${id}`} className="fb-btn">Sign in</Link></div> : null}</div>
    );
  }

  const o = d.order, paid = o.status === "paid", again = ["failed", "cancelled", "expired"].includes(o.status);
  const spots = paid ? d.tickets.map((t) => ({ p: t.prizes, x: t.pick_x, y: t.pick_y, number: t.number })) : d.lines.map((l) => ({ p: l.prizes, x: l.pick_x, y: l.pick_y, number: "" }));
  const groups = [...new Set(spots.map((s) => s.p?.slug ?? ""))].map((slug) => ({ slug, info: prizes[slug], name: prizeLabel(spots.find((s) => (s.p?.slug ?? "") === slug)!.p), picks: spots.filter((s) => (s.p?.slug ?? "") === slug) }));
  const closes = groups.find((g) => g.info)?.info?.closes, n = spots.length;
  return (
    <div className={`os${paid ? " os--in" : ""}`} data-order-status={o.status}>
      <div>
        <h1>{(HEAD[o.status] ?? [o.status]).map((l) => <span key={l}>{l} </span>)}</h1>
        <p role="status">
          {paid ? `${n} ${n === 1 ? "pick" : "picks"} locked, ${money(o.total_cents)} paid. ${closes ? `The competition closes on ${closes}. ` : ""}Then five experts judge where the ball was.` : null}
          {again ? "No money was taken. Your basket and your picks are saved, so you can try again." : null}
          {o.status === "refund_due" ? `Your payment arrived, but your tickets were not issued. ${o.failure_reason ? `Reason: ${o.failure_reason}. ` : ""}You will get the full ${money(o.total_cents)} back.` : null}
          {o.status === "pending" ? "This usually takes a few seconds. You can leave this page open." : null}
        </p>
      </div>
      {paid ? (
        <div className="os-prizes">
          {groups.map((g) => (
            <article key={g.slug} className="co-prize" data-world={g.info?.world ?? "teal"}>
              <div>
                <h2 style={{ ["--l" as string]: longestWord(g.name) }}>{g.name}</h2>
                <p>{`${g.picks.length} ${g.picks.length === 1 ? "pick" : "picks"} locked`}</p>
                <details><summary>{g.picks.length === 1 ? "Ticket number" : "Ticket numbers"}</summary><ul className="tabular">{g.picks.map((t) => <li key={t.number}>{t.number}</li>)}</ul></details>
              </div>
              {g.info ? <PickMap image={g.info.image} width={g.info.width} height={g.info.height} picks={g.picks} /> : null}
            </article>
          ))}
        </div>
      ) : null}
      <div className="os-links">
        {paid ? <Link href="/account/entries" className="fb-btn">See your entries</Link> : null}
        {again ? <Link href="/checkout" className="fb-btn">Try again</Link> : null}
        <Link href="/prizes" className="fb-link">Back to the prizes</Link>
        <span className="tabular">Order {o.id.slice(0, 8)}</span>
      </div>
    </div>
  );
}
