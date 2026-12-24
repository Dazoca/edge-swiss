"use client";

import { Countdown } from "./Countdown";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import { MetaLabel } from "./MetaLabel";
import { Lines } from "@/components/motion/Lines";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { PRIZES } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";

const TYPE_LABEL: Record<string, string> = {
  car: "Cars", gold: "Gold", tech: "Tech", travel: "Travel", watch: "Watches", art: "Art", cash: "Cash", luxury: "Luxury",
};
const TYPE_ORDER = Object.keys(TYPE_LABEL);
const typeLabel = (c: string) => TYPE_LABEL[c] ?? (c ? c[0].toUpperCase() + c.slice(1) : "Other");

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Ticket price: low → high" },
  { id: "price-desc", label: "Ticket price: high → low" },
  { id: "value-desc", label: "Prize value: high → low" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

type Band = { id: string; label: string; min: number; max: number | null };
const rand = (c: number) => "R" + Math.round(c / 100);

/** Price bands built from the live ticket prices: up to three rounded ranges, never empty. */
function buildBands(prices: number[]): Band[] {
  const uniq = [...new Set(prices)].sort((a, b) => a - b);
  if (uniq.length < 2) return [];
  const step = 1000; // R10 rounding
  const lo = Math.floor(uniq[0] / step) * step;
  const hi = uniq[uniq.length - 1];
  const n = Math.min(3, uniq.length);
  const cuts: number[] = [];
  for (let i = 1; i < n; i++) {
    const q = uniq[Math.floor((i * uniq.length) / n)];
    const c = Math.max(lo + step, Math.round(q / step) * step);
    if (!cuts.includes(c) && c <= hi) cuts.push(c);
  }
  const edges = [lo, ...cuts.sort((a, b) => a - b)];
  const bands: Band[] = edges.map((min, i) => {
    const max = i < edges.length - 1 ? edges[i + 1] : null;
    return { id: rand(min).slice(1) + "-" + (max ? rand(max).slice(1) : "up"), min, max, label: max ? rand(min) + "–" + rand(max) : rand(min) + "+" };
  });
  return bands.filter((b) => prices.some((p) => p >= b.min && (b.max === null || p < b.max)));
}
const inBand = (b: Band, c: number) => c >= b.min && (b.max === null || c < b.max);

function Pills({ label, options, value, onChange }: { label: string; options: { id: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="meta w-full pb-1 text-ink-muted md:w-auto md:pb-0 md:pr-2">{label}</span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={"text-[14px] font-medium min-h-[44px] whitespace-nowrap rounded-full border border-ink px-3.5 transition-colors md:px-4 " + (value === o.id ? "bg-ink text-paper" : "hover:bg-paper-sunk")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function SortSelect({ value, onChange, sorts, id, block }: { value: string; onChange: (v: string) => void; sorts: { id: string; label: string }[]; id: string; block?: boolean }) {
  return (
    <label htmlFor={id} className={block ? "flex flex-col gap-2" : "flex items-center gap-2"}>
      <span className="meta text-ink-muted">Sort</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={"text-[14px] h-11 min-h-[44px] rounded-full border border-ink bg-paper px-4 pr-8 " + (block ? "w-full" : "")}
      >
        {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
    </label>
  );
}

/** Prize shop: headline, sticky filter bar (sheet on mobile) and the card grid. */
type GridProps = { rows: PlayRow[]; period?: { number: string; closesAt: string }; bare?: boolean };

/** Live grid: reads filters from the URL (client only, so it sits inside <Suspense>). */
export function PrizeGrid(props: GridProps) {
  const sp = useSearchParams();
  return <PrizeGridView {...props} sp={sp} />;
}

const EMPTY_SP = new URLSearchParams();
/**
 * Server-renderable fallback: the same grid with default filters. Used as the Suspense fallback so the
 * server HTML already contains the heading, countdown and cards (no blank page, no layout shift).
 */
export function PrizeGridStatic(props: GridProps) {
  return <PrizeGridView {...props} sp={EMPTY_SP} />;
}

function PrizeGridView({ rows, period, bare, sp }: GridProps & { sp: Pick<URLSearchParams, "get" | "toString"> }) {
  const router = useRouter();
  const pathname = usePathname();

  const bands = useMemo(() => buildBands(rows.map((r) => r.priceCents)), [rows]);
  const types = useMemo(() => {
    const counts = new Map<string, number>();
    rows.forEach((r) => counts.set(r.category, (counts.get(r.category) ?? 0) + 1));
    return [...counts.entries()]
      .sort((a, b) => (TYPE_ORDER.indexOf(a[0]) + 1 || 99) - (TYPE_ORDER.indexOf(b[0]) + 1 || 99))
      .map(([id, n]) => ({ id, label: typeLabel(id) + " (" + n + ")" }));
  }, [rows]);
  const sorts = useMemo(() => SORTS.filter((s) => s.id !== "value-desc" || rows.some((r) => r.valueCents > 0)), [rows]);

  const rawPrice = sp.get("price") ?? "all";
  const rawType = sp.get("type") ?? "all";
  const rawSort = sp.get("sort") ?? "featured";
  const price = bands.some((b) => b.id === rawPrice) ? rawPrice : "all";
  const type = types.some((t) => t.id === rawType) ? rawType : "all";
  const sort = (sorts.some((s) => s.id === rawSort) ? rawSort : "featured") as SortId;

  const push = useCallback(
    (next: { price?: string; type?: string; sort?: string }) => {
      const q = new URLSearchParams(sp.toString());
      const set = (k: string, v: string | undefined, def: string) => {
        if (v === undefined) return;
        if (v === def) q.delete(k); else q.set(k, v);
      };
      set("price", next.price, "all");
      set("type", next.type, "all");
      set("sort", next.sort, "featured");
      const s = q.toString();
      router.push(s ? pathname + "?" + s : pathname, { scroll: false });
    },
    [sp, router, pathname],
  );

  const apply = (p: string, t: string, s: string) => {
    const band = bands.find((b) => b.id === p);
    const out = rows.filter((r) => (!band || inBand(band, r.priceCents)) && (t === "all" || r.category === t));
    if (s === "price-asc") out.sort((a, b) => a.priceCents - b.priceCents);
    if (s === "price-desc") out.sort((a, b) => b.priceCents - a.priceCents);
    if (s === "value-desc") out.sort((a, b) => b.valueCents - a.valueCents);
    return out;
  };
  const list = apply(price, type, sort);
  const activeCount = (price !== "all" ? 1 : 0) + (type !== "all" ? 1 : 0) + (sort !== "featured" ? 1 : 0);
  const filtersActive = activeCount > 0;
  const clear = () => router.push(pathname, { scroll: false });


  // Mobile sheet: draft state, applied on "Show N prizes".
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ price, type, sort: sort as string });
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openSheet = () => { setDraft({ price, type, sort }); setOpen(true); };
  const closeSheet = useCallback(() => { setOpen(false); triggerRef.current?.focus(); }, []);
  useEffect(() => {
    if (!open) return;
    const el = sheetRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () => [...(el?.querySelectorAll<HTMLElement>("button, select, [href], [tabindex]:not([tabindex='-1'])") ?? [])];
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeSheet(); }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, closeSheet]);
  const draftCount = apply(draft.price, draft.type, draft.sort).length;

  const priceOpts = [{ id: "all", label: "All" }, ...bands.map((b) => ({ id: b.id, label: b.label }))];
  const typeOpts = [{ id: "all", label: "All (" + rows.length + ")" }, ...types];
  const countLabel = list.length + (list.length === 1 ? " prize" : " prizes");
  const p2 = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      {bare ? null : (
      <section className="page pb-8 pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-rule pb-2">
          <MetaLabel className="text-ink">{"Prize shop"}</MetaLabel>
          <MetaLabel>{p2(list.length)} of {p2(rows.length)} prizes</MetaLabel>
        </div>

        <div className="grid-12 items-end gap-y-8 pt-8">
          <h1 className="display-l col-span-4 md:col-span-6 lg:col-span-8">
            {PRIZES.title}
            <br />
            <span className="accent">{PRIZES.turn.replace(/^Pick your/, "pick your")}</span>
          </h1>

          {period ? (
            <div className="col-span-4 md:col-span-6 lg:col-span-4">
              <MetaLabel className="text-ink-muted">{"Closes " + new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Africa/Johannesburg" }).format(new Date(period.closesAt)) + ", 18:00 SAST"}</MetaLabel>
              <div className="mt-3">
                <Countdown to={period.closesAt} variant="blocks" />
              </div>
            </div>
          ) : null}
        </div>
      </section>
      )}

      <div data-filterbar className="page sticky z-[19] border-b border-t border-rule bg-bone [transform:translateZ(0)]" style={{ top: "calc(var(--hdr-h, 64px) - 2px)" }}>
        {/* Desktop */}
        <div className="hidden flex-col gap-3 py-3 md:flex">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
            {bands.length ? <Pills label="Ticket price" options={priceOpts} value={price} onChange={(v) => push({ price: v })} /> : null}
            <Pills label="Prize type" options={typeOpts} value={type} onChange={(v) => push({ type: v })} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-3">
            <p className="meta" aria-live="polite">{countLabel}</p>
            <div className="flex items-center gap-4">
              {filtersActive ? <button type="button" onClick={clear} className="meta min-h-[44px] px-2 underline hover:text-signal-ink">Clear</button> : null}
              <SortSelect id="sort-desktop" value={sort} onChange={(v) => push({ sort: v })} sorts={sorts} />
            </div>
          </div>
        </div>
        {/* Mobile */}
        <div className="flex items-center justify-between gap-3 py-2 md:hidden">
          <p className="meta" aria-live="polite">{countLabel}</p>
          <div className="flex items-center gap-2">
            {filtersActive ? <button type="button" onClick={clear} className="meta min-h-[44px] px-2 underline">Clear</button> : null}
            <button
              ref={triggerRef}
              type="button"
              onClick={openSheet}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="prize-filter-sheet"
              className={"text-[14px] font-medium min-h-[44px] rounded-full border border-ink px-4 " + (filtersActive ? "bg-ink text-paper" : "")}
            >
              Filter &amp; sort{filtersActive ? " (" + activeCount + ")" : ""}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={closeSheet} aria-hidden="true" />
          <div
            ref={sheetRef}
            id="prize-filter-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prize-filter-title"
            className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col border-t-2 border-ink bg-paper"
          >
            <div className="flex items-center justify-between border-b border-rule px-5 py-3">
              <h2 id="prize-filter-title" className="meta">Filter &amp; sort</h2>
              <button type="button" onClick={closeSheet} aria-label="Close filters" className="meta min-h-[44px] min-w-[44px]">✕</button>
            </div>
            <div className="flex flex-col gap-6 overflow-y-auto px-5 py-5">
              {bands.length ? <Pills label="Ticket price" options={priceOpts} value={draft.price} onChange={(v) => setDraft({ ...draft, price: v })} /> : null}
              <Pills label="Prize type" options={typeOpts} value={draft.type} onChange={(v) => setDraft({ ...draft, type: v })} />
              <div className="border-t border-rule pt-4">
                <SortSelect id="sort-mobile" value={draft.sort} onChange={(v) => setDraft({ ...draft, sort: v })} sorts={sorts} block />
              </div>
            </div>
            <div className="flex items-center gap-3 border-t-2 border-ink px-5 py-3">
              <button type="button" onClick={() => setDraft({ price: "all", type: "all", sort: "featured" })} className="meta min-h-[44px] px-2 underline">Reset</button>
              <button
                type="button"
                onClick={() => { push(draft); closeSheet(); }}
                className="meta min-h-[48px] flex-1 rounded-full bg-ink text-paper"
              >
                Show {draftCount} {draftCount === 1 ? "prize" : "prizes"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <section className="page pb-24 pt-8">
        {list.length === 0 ? (
          <div className="flex flex-col items-start gap-6 py-16">
            <p className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
              No prizes match. <span className="text-ink-faint">Try fewer filters.</span>
            </p>
            <button type="button" onClick={clear} className="meta min-h-[44px] rounded-full border border-ink px-5 hover:bg-paper-sunk">Clear filters</button>
          </div>
        ) : (
          <div className="edge-pgrid">
            {list.map((r, i) => (
              <div key={r.slug} className={i === 0 && list.length > 3 ? "edge-pgrid__lead" : undefined}>
                <PrizeCard row={r} />
              </div>
            ))}
          </div>
        )}
        {list.length ? <PlayResponsibly className="mt-6" /> : null}
      </section>
    </>
  );
}
