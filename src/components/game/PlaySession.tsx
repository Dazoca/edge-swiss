"use client";

import Link from "next/link";
import { PunchStrip } from "@/components/graphics/PunchStrip";
import { useEffect, useRef, useState } from "react";
import { Button, TextLink } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Countdown } from "@/components/raster/Countdown";
import { AddToBasket } from "@/components/basket/AddToBasket";
import { SpotTheBall } from "./SpotTheBall";
import { MobileGame, useIsMobile, variantSrc } from "./MobileGame";
import { basket, basketTickets, useBasket, useHydrated } from "@/lib/basket";
import { memberFetch } from "@/lib/api-client";

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k${Date.now()}${Math.random().toString(36).slice(2)}`;
}
import { useMember } from "@/lib/member";
import { rand } from "@/lib/utils";
import { CHECKOUT, CTA, PLAY } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { DiscountRows } from "@/components/basket/Discount";
import { PointsRow, usePointsChoice } from "@/components/basket/PointsToggle";
import { redeem } from "@/lib/rewards";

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

/** The game for everything in the basket: place one pick per ticket, then pay here. */
export function PlaySession({ rows, tiers = [], focus, initialStage }: { rows: PlayRow[]; tiers?: DiscountTier[]; focus?: string; initialStage?: "place" | "pay" }) {
  const b = useBasket();
  const ready = useHydrated();
  const { member, ready: memberReady } = useMember();
  const [active, setActive] = useState<string | null>(focus ?? null);
  const [selected, setSelected] = useState<string | null>(null);
  const [stage, setStage] = useState<"place" | "pay">(initialStage ?? "place");
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [idem, setIdem] = useState(() => newKey());
  const [method, setMethod] = useState(0);
  const [agree, setAgree] = useState(false);
  const [notice, setNotice] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [advanced, setAdvanced] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const points = usePointsChoice();

  // Auto-advance: once every pick for the current prize is placed, move to the next
  // prize in the basket and say so. These hooks must sit above the early returns
  // below — React runs hooks in the same order on every render, and an early return
  // would skip them (error #310). The inputs are pushed in through `auto` state.
  const [auto, setAuto] = useState<{ key: string; done: boolean; slug: string | null; name: string | null }>({ key: "", done: false, slug: null, name: null });
  useEffect(() => {
    // Never auto-advance while the phone game dialog is open: it remounts on prize
    // change and the player would lose their place mid-pick. The dialog offers its
    // own "Next prize" action instead.
    if (stage !== "place" || gameOpen || !auto.done || !auto.slug) return;
    const t = setTimeout(() => {
      setActive(auto.slug as string);
      setSelected(null);
      setAdvanced(auto.name ?? "next prize");
    }, 900);
    return () => clearTimeout(t);
  }, [auto, stage, gameOpen]);
  useEffect(() => {
    if (!advanced) return;
    const t = setTimeout(() => setAdvanced(null), 4200);
    return () => clearTimeout(t);
  }, [advanced]);
  // The body of the component (below the early returns) computes whether this prize
  // is done and which prize is next. It writes those into this ref, and the effect
  // right above re-runs when the ref's key changes.
  const autoIn = useRef<{ key: string; done: boolean; slug: string | null; name: string | null }>({ key: "", done: false, slug: null, name: null });
  useEffect(() => {
    const v = autoIn.current;
    if (auto.key === v.key) return;
    setAuto({ ...v });
  });

  if (!ready || !memberReady) return <div className="min-h-[60vh]" />;

  const lines = rows.filter((r) => r.live && (b.items[r.slug] ?? 0) > 0);
  const wanted = focus ? rows.find((r) => r.slug === focus && r.live) : undefined;
  const wantedMissing = wanted && !(b.items[wanted.slug] > 0) ? wanted : undefined;

  const preview = wanted ?? lines[0] ?? rows.find((r) => r.live);
  if (lines.length === 0) {
    return (
      <PlayPreview row={preview} title={wantedMissing ? "You need a ticket to play" : "Where was the ball?"}>
        <p>{wantedMissing ? `This is the photo you play on. Add a ${wantedMissing.prizeName} ticket to place a pick, ${rand(wantedMissing.priceCents)} each.` : "This is the photo you play on. Choose a prize and add a ticket to place your pick."}</p>
        <div className="pp-links">
          {wantedMissing ? <AddToBasket slug={wantedMissing.slug}><TextLink href="/prizes">See all prizes →</TextLink></AddToBasket> : <Button href="/prizes" variant="signal">Choose a prize →</Button>}
          <TextLink href="/free-play">Try a free go →</TextLink>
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

  const cur = lines.find((r) => r.slug === active) ?? lines[0];
  const qty = (slug: string) => b.items[slug] ?? 0;
  const picksOf = (slug: string) => (b.picks[slug] ?? []).slice(0, qty(slug));
  const curPicks = picksOf(cur.slug);
  const tickets = lines.reduce((a, r) => a + qty(r.slug), 0);
  const placed = lines.reduce((a, r) => a + picksOf(r.slug).length, 0);
  const left = tickets - placed;
  const priced = priceOrder(tiers, tickets, lines.reduce((a, r) => a + qty(r.slug) * r.priceCents, 0));
  // Points preview; the server recomputes and holds them (checkout_create_order_v2) and rejects a mismatched total.
  const redemption = points.on && points.data ? redeem(points.balance, priced.totalCents, points.data.settings) : null;
  const total = priced.totalCents - (redemption?.cents ?? 0);
  const nextOpen = lines.find((r) => r.slug !== cur.slug && picksOf(r.slug).length < qty(r.slug));
  const curDone = curPicks.length >= qty(cur.slug);
  const autoKey = `${curDone ? 1 : 0}|${nextOpen?.slug ?? ""}|${cur.slug}`;
  autoIn.current = { key: autoKey, done: curDone, slug: nextOpen?.slug ?? null, name: nextOpen?.prizeName ?? null };

  const pay = async () => {
    setBusy(true);
    setPayError(null);
    try {
      const ids = Object.fromEntries(rows.map((r) => [r.slug, r.prizeId]));
      const picks = basketTickets(b).map((t) => ({ prizeId: t.prizeId ?? ids[t.prizeSlug], x: t.x, y: t.y }));
      const r = await memberFetch<{ redirectUrl: string }>("/api/checkout", { method: "POST", body: { tickets: picks, idempotencyKey: idem, expectedTotalCents: total, usePoints: !!redemption && redemption.points > 0 } });
      window.location.href = r.redirectUrl;
    } catch (e) {
      const status = (e as { status?: number }).status;
      if (status === 503) setNotice(true);
      else setPayError(e instanceof Error ? e.message : "Could not start payment");
      setIdem(newKey());
      setBusy(false);
    }
  };

  const go = (slug: string) => {
    setActive(slug);
    setSelected(null);
  };

  return (
    <div>
      {wantedMissing ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-rule bg-paper-raised px-4 py-3">
          <p className="text-[15px] leading-5">{wantedMissing.prizeName} is not in your basket yet.</p>
          <AddToBasket slug={wantedMissing.slug} size="sm" quiet />
        </div>
      ) : null}

      {advanced ? (
        <p role="status" className="mb-3 rounded-full bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-bone shadow-[0_8px_24px_rgba(0,0,0,.2)]">
          All picks placed for this prize · now on {advanced}
        </p>
      ) : null}

      <div className="flex overflow-x-auto border-b-2 border-ink" role="tablist" aria-label="Prizes in your basket">
        {lines.map((r) => {
          const on = r.slug === cur.slug;
          const n = picksOf(r.slug).length;
          const done = n >= qty(r.slug);
          return (
            <button
              key={r.slug}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => go(r.slug)}
              className={`flex shrink-0 items-baseline gap-3 border-r border-rule px-4 py-3 text-left transition-colors ${on ? "bg-ink text-paper" : "hover:bg-paper-sunk"}`}
            >
              <span className="font-display text-[17px] font-medium tracking-[-0.02em]">{r.prizeName}</span>
              <span className={`tabular font-mono text-[11px] uppercase tracking-[0.04em] ${done ? (on ? "text-persimmon" : "text-ok") : on ? "text-paper/60" : "text-ink-muted"}`}>
                {n}/{qty(r.slug)}{done ? " ✓" : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile (<768px): a Play card that opens the immersive full-screen game. */}
      <div className="mt-4 md:hidden" data-stb-play-card>
        <div className="relative overflow-hidden bg-[#1c1c1c]" style={{ aspectRatio: "4 / 5" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={variantSrc(cur.image, 1280)}
            alt={`Match photograph for ${cur.prizeName}, ball removed`}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: cur.mobileFocus ? `${(cur.mobileFocus.x / cur.imageWidth) * 100}% ${(cur.mobileFocus.y / cur.imageHeight) * 100}%` : "50% 50%" }}
          />
          {curPicks.length > 0 ? (
            <span className="absolute left-3 top-3 bg-ink px-2 py-1 font-mono text-[12px] text-persimmon">{curPicks.length} / {qty(cur.slug)} placed</span>
          ) : null}
        </div>
        <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">{PLAY.mobileHint}</p>
        <div className="mt-3">
          <Button variant="signal" onClick={() => setGameOpen(true)} block>
            {`${PLAY.mobilePlay} · ${curPicks.length} / ${qty(cur.slug)} placed`}
          </Button>
        </div>
      </div>
      {isMobile && gameOpen ? (
        <MobileGame
          key={cur.slug}
          prizeName={cur.prizeName}
          number={cur.number}
          closesAt={cur.closesAt}
          image={cur.image}
          master={{ width: cur.imageWidth, height: cur.imageHeight }}
          focus={cur.mobileFocus}
          picks={curPicks}
          cap={qty(cur.slug)}
          onPicks={(p) => basket.setPicks(cur.slug, p, cur.prizeId)}
          onClose={() => setGameOpen(false)}
          priced={priced}
          leftOverall={left}
          next={nextOpen ? { label: `Next prize · ${nextOpen.prizeName} →`, go: () => go(nextOpen.slug) } : null}
          onPay={() => {
            setGameOpen(false);
            setStage("pay");
            setTimeout(() => document.getElementById("stb-pay")?.scrollIntoView({ block: "start" }), 50);
          }}
        />
      ) : null}

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] edge-playgrid">
        <div className="hidden md:block">
          <SpotTheBall
            key={cur.slug}
            imageSrc={cur.image}
            imageWidth={cur.imageWidth}
            imageHeight={cur.imageHeight}
            picks={curPicks}
            cap={qty(cur.slug)}
            selected={selected}
            onSelect={setSelected}
            onPicks={(p) => basket.setPicks(cur.slug, p, cur.prizeId)}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <MetaLabel>{cur.number} · {rand(cur.priceCents)} a ticket · arrow keys nudge the selected pick</MetaLabel>
            {curPicks.length >= qty(cur.slug) && nextOpen && stage === "place" ? (
              <Button size="sm" variant="ink" onClick={() => go(nextOpen.slug)}>
                Next prize · {nextOpen.prizeName} →
              </Button>
            ) : null}
          </div>
        </div>

        <aside id="stb-pay" data-dock={dockOpen ? "open" : "closed"} className={`edge-pay border border-rule bg-bone p-5 lg:self-start ${stage === "place" ? "hidden md:block" : ""}`}>
          {stage === "place" ? (
            <>
              <MetaLabel>{`Now playing · ${cur.number}`}</MetaLabel>
              {/* Desktop: the order dock starts collapsed so the photo owns the screen. */}
              <button
                type="button"
                className="edge-dock-toggle mt-3 hidden w-full items-center justify-between gap-3 border-y border-rule py-2 text-left md:flex"
                aria-expanded={dockOpen}
                aria-controls="stb-pay-body"
                onClick={() => setDockOpen((v) => !v)}
              >
                <span className="flex min-w-0 items-baseline gap-3">
                  <span className="truncate font-display text-[17px] font-medium leading-tight tracking-[-0.02em]">{cur.prizeName}</span>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted tabular">
                    {placed}/{tickets} · {rand(total)}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                  {dockOpen ? "Hide −" : "Order +"}
                </span>
              </button>
              <div id="stb-pay-body" className="edge-dock-body">
              <p className="mt-2 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">{cur.prizeName}</p>
              <div className="mt-3">
                <Countdown to={cur.closesAt} tone="persimmon" />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-rule pt-4">
                {[
                  ["Placed", placed, true],
                  ["To place", left, false],
                  ["Tickets", tickets, false],
                ].map(([label, value, lime]) => (
                  <div key={String(label)}>
                    <MetaLabel>{label}</MetaLabel>
                    <p key={String(value)} className={`edge-tick mt-1 font-display text-[32px] font-semibold leading-none tabular-nums ${lime ? "text-persimmon" : ""}`}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-rule pt-4">
                <MetaLabel>{`Picks · ${curPicks.length} of ${qty(cur.slug)}`}</MetaLabel>
                <div className="mt-3"><PunchStrip total={qty(cur.slug)} done={curPicks.length} /></div>
                {curPicks.length === 0 ? (
                  <p className="mt-2 text-[13px] leading-[18px] text-ink-muted">
                    Tap the image where the centre of the ball sat, then confirm. Zoom in for precision.
                  </p>
                ) : (
                  <ul className="mt-2 max-h-[180px] space-y-1 overflow-y-auto">
                    {curPicks.map((p, i) => (
                      <li key={p.id} className={`flex items-center justify-between gap-2 text-[13px] ${selected === p.id ? "text-persimmon" : ""}`}>
                        <button type="button" onClick={() => setSelected(p.id)} className="py-1 text-left tabular-nums">
                          N°{String(i + 1).padStart(3, "0")} · X {p.x} / Y {p.y}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            basket.setPicks(cur.slug, curPicks.filter((x) => x.id !== p.id), cur.prizeId);
                            if (selected === p.id) setSelected(null);
                          }}
                          aria-label={`Remove pick ${i + 1}`}
                          className="px-2 py-1 text-ink-muted hover:text-signal"
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <DiscountRows priced={priced} className="mt-6 border-t border-rule pt-3" />
              <PointsRow afterBulkCents={priced.totalCents} className="mt-2" />
              <div className="mt-3 flex items-baseline justify-between border-t border-rule pt-4">
                <MetaLabel>Total</MetaLabel>
                <p className="tabular font-display text-[28px] font-semibold leading-none tracking-[-0.03em]">{rand(total)}</p>
              </div>
              <div className="mt-4">
                <Button variant="signal" block disabled={left > 0} onClick={() => setStage("pay")}>
                  {left > 0 ? `Place ${left} more ${left === 1 ? "pick" : "picks"}` : `Checkout · ${rand(total)} →`}
                </Button>
              </div>
              <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">
                {PLAY.payHint}{" "}
                <a href="/cart" className="underline underline-offset-4 hover:text-signal-ink">Edit basket</a>
              </p>
              </div>
              {/* Collapsed desktop dock: the running total and the checkout button only. */}
              <div className="edge-dock-mini mt-3 hidden md:flex md:items-center md:justify-between md:gap-3">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">Total</span>
                  <span className="tabular font-display text-[22px] font-semibold leading-none tracking-[-0.03em]">{rand(total)}</span>
                </span>
                <Button size="sm" variant="signal" disabled={left > 0} onClick={() => setStage("pay")}>
                  {left > 0 ? `Place ${left} more` : "Checkout →"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-baseline justify-between border-b border-rule pb-3">
                <MetaLabel className="text-ink">Checkout</MetaLabel>
                <button type="button" className="meta text-ink-muted underline underline-offset-4 hover:text-signal-ink" onClick={() => { setStage("place"); setNotice(false); setPayError(null); setIdem(newKey()); }}>
                  ← Adjust picks
                </button>
              </div>
              <p className="mt-5 font-display text-[30px] font-medium leading-[1.02] tracking-[-0.03em]">
                {CHECKOUT.title}
                <br />
                <span className="accent text-persimmon">{CHECKOUT.turn}</span>
              </p>

              <ul className="mt-5 border-t border-rule">
                {lines.map((r) => (
                  <li key={r.slug} className="flex items-baseline justify-between gap-4 border-b border-rule py-3 text-[15px]">
                    <span className="min-w-0">
                      {r.prizeName}
                      <span className="meta ml-2 text-ink-muted">{qty(r.slug)} × {rand(r.priceCents)}</span>
                    </span>
                    <span className="tabular shrink-0">{rand(qty(r.slug) * r.priceCents)}</span>
                  </li>
                ))}
                {priced.tier || priced.next ? <li className="border-b border-rule py-2"><DiscountRows priced={priced} /></li> : null}
                {points.data?.settings.enabled ? <li className="border-b border-rule py-2"><PointsRow afterBulkCents={priced.totalCents} /></li> : null}
                <li className="flex items-baseline justify-between py-3">
                  <MetaLabel className="text-ink">Total · {tickets} {tickets === 1 ? "pick" : "picks"}</MetaLabel>
                  <span className="tabular font-display text-[32px] font-semibold leading-none tracking-[-0.03em] text-persimmon">{rand(total)}</span>
                </li>
              </ul>

              <MetaLabel as="p" className="mt-5">Pay with</MetaLabel>
              <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" data-methods aria-label="Payment method">
                {CHECKOUT.methods.map((m, i) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={method === i}
                    onClick={() => setMethod(i)}
                    className={`edge-press min-h-[48px] rounded-full border px-2 text-[12px] font-medium tracking-[-0.01em] transition-colors ${method === i ? "border-ink bg-ink text-bone" : "border-ink/20 text-ink hover:border-ink/50 hover:border-ink"}`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <label className="mt-5 flex items-start gap-3 text-[13px] leading-[18px]">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#b44dff]" />
                <span>{CHECKOUT.confirm}</span>
              </label>

              <div className="mt-5">
                <Button variant="ink" block disabled={!agree || busy || left > 0} onClick={pay}>
                  {busy ? "Starting payment…" : left > 0 ? `Place ${left} more ${left === 1 ? "pick" : "picks"} first` : agree ? `${CTA.checkout.replace(" →", "")} · ${rand(total)} →` : "Tick the box to pay"}
                </Button>
              </div>
              {notice || payError ? (
                <p className="mt-4 border border-persimmon p-3 text-[13px] leading-[18px]" role="status">
                  {payError ?? CHECKOUT.notConnected}
                </p>
              ) : (
                <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">{CHECKOUT.note}</p>
              )}
              <p className="mt-2 text-[12px] leading-[16px] opacity-75">18+ · SA residents · <Link href="/responsible-play" className="underline">Play responsibly</Link></p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
