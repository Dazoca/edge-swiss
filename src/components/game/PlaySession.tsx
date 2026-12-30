"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AddToBasket } from "@/components/basket/AddToBasket";
import { usePointsChoice } from "@/components/basket/PointsToggle";
import { Checkout } from "@/components/checkout/Checkout";
import { Button, TextLink } from "@/components/raster/Button";
import { memberFetch } from "@/lib/api-client";
import { basket, basketTickets, useBasket, useHydrated } from "@/lib/basket";
import { CHECKOUT, PLAY } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { shortName } from "@/lib/home-prizes";
import { useMember } from "@/lib/member";
import { redeem } from "@/lib/rewards";
import { money, rand } from "@/lib/utils";
import { worldOf } from "@/lib/worlds";
import { Game, variantSrc } from "./Game";

const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k${Date.now()}${Math.random().toString(36).slice(2)}`);

/** Before you can play: the match photo itself, with what to do next on top of it. */
function PlayPreview({ row, title, gate, children }: { row?: PlayRow; title: string; gate?: boolean; children: React.ReactNode }) {
  const f = row?.mobileFocus;
  return (
    <div className="pp" data-gate={gate ? "" : undefined}>
      {row ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={variantSrc(row.image, 1280)} alt="The match photo for this competition, with the ball removed" style={f ? { objectPosition: `${(f.x / row.imageWidth) * 100}% ${(f.y / row.imageHeight) * 100}%` } : undefined} />
      ) : null}
      <div className="pp-say"><h2>{title}</h2>{children}</div>
    </div>
  );
}

const sizes = new Map<string, { width: number; height: number }>();
/** The same object for the same photo, so the game does not measure itself again on every pick. */
const sizeOf = (r: PlayRow) => {
  const key = `${r.image}|${r.imageWidth}|${r.imageHeight}`;
  if (!sizes.has(key)) sizes.set(key, { width: r.imageWidth, height: r.imageHeight });
  return sizes.get(key)!;
};

/** Everything in the basket: place one pick per ticket, then check and pay. */
export function PlaySession({ rows, tiers = [], focus, initialStage }: { rows: PlayRow[]; tiers?: DiscountTier[]; focus?: string; initialStage?: "place" | "pay" }) {
  const b = useBasket(), ready = useHydrated(), { member, ready: memberReady } = useMember(), points = usePointsChoice(), router = useRouter();
  const [active, setActive] = useState<string | null>(focus ?? null);
  const [stage, setStage] = useState<"place" | "pay">(initialStage ?? "place");
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null), [idem, setIdem] = useState(newKey);

  const lines = rows.filter((r) => r.live && (b.items[r.slug] ?? 0) > 0);
  const qty = (slug: string) => b.items[slug] ?? 0, picksOf = (slug: string) => (b.picks[slug] ?? []).slice(0, qty(slug)), short = (r: PlayRow) => picksOf(r.slug).length < qty(r.slug);
  useEffect(() => { if (stage === "pay") window.scrollTo({ top: 0, behavior: "instant" }); }, [stage]);
  // A payment page that was left with the back button comes back ready to use.
  useEffect(() => { const back = (e: PageTransitionEvent) => { if (e.persisted) { setBusy(false); setIdem(newKey()); } }; window.addEventListener("pageshow", back); return () => window.removeEventListener("pageshow", back); }, []);

  if (!ready || !memberReady) return <div className="min-h-[60vh]" />;

  const wanted = focus ? rows.find((r) => r.slug === focus && r.live) : undefined, wantedMissing = stage === "place" && wanted && !qty(wanted.slug) && active === focus ? wanted : undefined;
  const preview = wanted ?? lines[0] ?? rows.find((r) => r.live);
  if (lines.length === 0 || wantedMissing) {
    return (
      <PlayPreview row={preview} title={wantedMissing ? "You need a ticket to play" : "Where was the ball?"}>
        <p>{wantedMissing ? `This is the photo you play on. Add a ${wantedMissing.prizeName} ticket to place a pick, ${rand(wantedMissing.priceCents)} each.` : "This is the photo you play on. Choose a prize and add a ticket to place your pick."}</p>
        <div className="pp-links">
          {wantedMissing ? <AddToBasket slug={wantedMissing.slug}><TextLink href="/prizes">See all prizes →</TextLink></AddToBasket> : <Button href="/prizes" variant="signal">Choose a prize →</Button>}
          {lines.length ? <TextLink href="/play">Play the prizes in your basket →</TextLink> : <TextLink href="/free-play">Try a free go →</TextLink>}
        </div>
      </PlayPreview>
    );
  }

  if (!member) {
    const n = lines.reduce((a, r) => a + (b.items[r.slug] ?? 0), 0);
    return (
      <PlayPreview row={preview} title="Where was the ball?" gate>
        <p>{`This is your photo. You have ${n} ${n === 1 ? "pick" : "picks"} to place. Join free with your email and your basket will be waiting.`}</p>
        <div className="pp-links">
          <Button href="/join?next=/play" variant="signal">{PLAY.gateCta}</Button>
          <TextLink href="/cart">{`Basket, ${n} ${n === 1 ? "ticket" : "tickets"} →`}</TextLink>
        </div>
      </PlayPreview>
    );
  }

  const tickets = lines.reduce((a, r) => a + qty(r.slug), 0), left = tickets - lines.reduce((a, r) => a + picksOf(r.slug).length, 0);
  const priced = priceOrder(tiers, tickets, lines.reduce((a, r) => a + qty(r.slug) * r.priceCents, 0));
  // Points preview; the server recomputes and holds them (checkout_create_order_v2) and rejects a mismatched total.
  const redemption = points.on && points.data ? redeem(points.balance, priced.totalCents, points.data.settings) : null;
  const total = priced.totalCents - (redemption?.cents ?? 0);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const ids = Object.fromEntries(rows.map((r) => [r.slug, r.prizeId]));
      const picks = basketTickets(b).map((t) => ({ prizeId: t.prizeId ?? ids[t.prizeSlug], x: t.x, y: t.y }));
      const r = await memberFetch<{ redirectUrl: string }>("/api/checkout", { method: "POST", body: { tickets: picks, idempotencyKey: idem, expectedTotalCents: total, usePoints: !!redemption && redemption.points > 0 } });
      window.location.href = r.redirectUrl;
    } catch (e) {
      setError((e as { status?: number }).status === 503 ? CHECKOUT.notConnected : e instanceof Error ? e.message : "The payment could not start. Nothing was charged.");
      setIdem(newKey());
      setBusy(false);
    }
  };

  if (stage === "pay") {
    return (
      <Checkout
        lines={lines.map((row) => ({ row, world: worldOf(rows, row.slug), qty: qty(row.slug), picks: picksOf(row.slug) }))}
        priced={priced}
        totalCents={total}
        left={left}
        busy={busy}
        error={error}
        onPlay={(slug) => { setActive(slug); setStage("place"); setError(null); setIdem(newKey()); }}
        onPay={pay}
      />
    );
  }

  const cur = lines.find((r) => r.slug === active) ?? lines.find(short) ?? lines[0], next = lines.find((r) => r.slug !== cur.slug && short(r));
  return (
    <Game
      key={cur.slug}
      prizeName={cur.prizeName}
      photo={cur.photo}
      world={worldOf(rows, cur.slug)}
      image={cur.image}
      master={sizeOf(cur)}
      focus={cur.mobileFocus}
      picks={picksOf(cur.slug)}
      cap={qty(cur.slug)}
      onPicks={(p) => { setActive(cur.slug); basket.setPicks(cur.slug, p, cur.prizeId); }}
      onClose={() => router.push("/cart")}
      after={next ? { label: `Next: ${shortName(next)}`, world: worldOf(rows, next.slug), go: () => setActive(next.slug) } : { label: `Check and pay, ${money(total)}`, go: () => setStage("pay") }}
    />
  );
}
