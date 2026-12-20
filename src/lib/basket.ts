"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Basket: tickets per competition, plus the picks placed for them. Kept in the browser until checkout. */
export type Pick = { id: string; x: number; y: number };
export type Basket = { items: Record<string, number>; picks: Record<string, Pick[]> };

const KEY = "edge-basket-v1";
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
  setPicks(slug: string, picks: Pick[]) {
    load();
    commit({ ...cache, picks: { ...cache.picks, [slug]: picks } });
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
