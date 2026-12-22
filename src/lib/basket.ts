"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Basket: tickets per PRIZE in the active competition period (keyed by prize slug), plus the picks placed
 * for them. Every pick is one ticket and carries the prize it was bought for (prizeSlug, and prizeId when the
 * catalogue comes from the database), so checkout can write tickets.prize_id. Kept in the browser until checkout.
 */
export type Pick = { id: string; x: number; y: number; prizeSlug?: string; prizeId?: string };
export type Basket = { items: Record<string, number>; picks: Record<string, Pick[]> };

/** v2: keys are prize slugs (v1 keyed per-prize competitions and is dropped). */
const KEY = "edge-basket-v2";
const MAX = 999;
const EMPTY: Basket = { items: {}, picks: {} };

let cache: Basket = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      cache = { items: p.items ?? {}, picks: p.picks ?? {} };
    }
  } catch {
    cache = EMPTY;
  }
}

function commit(next: Basket) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: basket lives for this page only */
  }
  subs.forEach((f) => f());
}

function subscribe(fn: () => void) {
  subs.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  load();
  return cache;
}

export const basket = {
  add(slug: string, n = 1) {
    load();
    const qty = Math.min(MAX, (cache.items[slug] ?? 0) + n);
    commit({ ...cache, items: { ...cache.items, [slug]: qty } });
  },
  setQty(slug: string, qty: number) {
    load();
    if (qty <= 0) return basket.remove(slug);
    const q = Math.min(MAX, qty);
    const picks = (cache.picks[slug] ?? []).slice(0, q);
    commit({ items: { ...cache.items, [slug]: q }, picks: { ...cache.picks, [slug]: picks } });
  },
  remove(slug: string) {
    load();
    const items = { ...cache.items };
    const picks = { ...cache.picks };
    delete items[slug];
    delete picks[slug];
    commit({ items, picks });
  },
  /** Empty the basket (after a paid order). */
  clear() {
    load();
    commit(EMPTY);
  },
  /** Store the picks for one prize; each pick is stamped with that prize. */
  setPicks(slug: string, picks: Pick[], prizeId?: string) {
    load();
    const stamped = picks.map((p) => ({ ...p, prizeSlug: slug, ...(prizeId ? { prizeId } : {}) }));
    commit({ ...cache, picks: { ...cache.picks, [slug]: stamped } });
  },
};

export function useBasket(): Basket {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

/** True once the browser has taken over, so basket-dependent layout does not flash its empty state. */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

export function ticketCount(b: Basket): number {
  return Object.values(b.items).reduce((a, n) => a + n, 0);
}

/** Flat list of tickets with a pick, each tied to the prize it was bought for (what checkout sends). */
export function basketTickets(b: Basket): { prizeSlug: string; prizeId?: string; x: number; y: number }[] {
  return Object.entries(b.picks).flatMap(([slug, picks]) =>
    picks.slice(0, b.items[slug] ?? 0).map((p) => ({ prizeSlug: p.prizeSlug ?? slug, prizeId: p.prizeId, x: p.x, y: p.y })),
  );
}
