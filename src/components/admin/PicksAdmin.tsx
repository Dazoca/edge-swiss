"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PicksData, PickRow, PickSort } from "@/lib/admin/picks";

const btn = "font-mono text-[11px] uppercase tracking-[0.08em] border border-ink px-3 py-1.5 hover:bg-ink hover:text-paper disabled:opacity-40";
const label = "font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted";
const SIZES = [25, 50, 100, 200];

type Page = { rows: PickRow[]; total: number; page: number; size: number; pages: number };
type Query = { q: string; player?: string; prize?: string; sort: PickSort; dir: "asc" | "desc"; page: number; size: number };

const fmt = (n: number | null | undefined, d = 1) => (n === null || n === undefined || Number.isNaN(n) ? "—" : Number(n).toFixed(d));

export function PicksAdmin({ data, initialPage, initialQuery }: { data: PicksData; initialPage: Page; initialQuery: Query }) {
  const [query, setQuery] = useState<Query>(initialQuery);
  const [search, setSearch] = useState(initialQuery.q);
  const [page, setPage] = useState<Page>(initialPage);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [selected, setSelected] = useState<PickRow | null>(null);
  const [show, setShow] = useState({ heat: true, points: false, judged: true, marks: true, image: true });
  const first = useRef(true);
  const base = `/api/admin/picks/${data.competition.id}`;

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const sp = new URLSearchParams({ q: query.q, sort: query.sort, dir: query.dir, page: String(query.page), size: String(query.size) });
    if (query.player) sp.set("player", query.player);
    if (query.prize) sp.set("prize", query.prize);
    window.history.replaceState(null, "", `?${sp}`);
    const ctl = new AbortController();
    setLoading(true);
    fetch(`${base}/rows?${sp}`, { signal: ctl.signal })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); setPage(j); setErr(null); })
      .catch((e) => { if (e.name !== "AbortError") setErr(String(e.message ?? e)); })
      .finally(() => setLoading(false));
    return () => ctl.abort();
  }, [query, base]);

  // Debounced search box.
  useEffect(() => {
    if (search === query.q) return;
    const t = setTimeout(() => setQuery((q) => ({ ...q, q: search, page: 1 })), 300);
    return () => clearTimeout(t);
  }, [search, query.q]);

  const sortBy = (s: PickSort) => setQuery((q) => ({ ...q, sort: s, dir: q.sort === s && q.dir === "asc" ? "desc" : "asc", page: 1 }));
  const th = (s: PickSort, text: string) => (
    <th className="py-2 pr-3"><button className="uppercase hover:text-ink" onClick={() => sortBy(s)}>{text}{query.sort === s ? (query.dir === "asc" ? " ↑" : " ↓") : ""}</button></th>
  );
  const st = data.stats;
  const playerEmail = query.player ? page.rows.find((r) => r.userId === query.player)?.email ?? query.player : null;

  return (
    <div className="flex flex-col gap-12">
      <section>
        <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-4">Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-rule border border-rule">
          {[
            ["Total picks", `${st.total}`, st.voided ? `${st.voided} voided` : "none voided"],
            ["Unique players", `${st.players}`, st.players ? `${fmt(st.picks / st.players, 2)} picks / player` : ""],
            ["Mean pick", st.mean ? `${fmt(st.mean.x)}, ${fmt(st.mean.y)}` : "—", "x, y px"],
            ["Median pick", st.median ? `${fmt(st.median.x)}, ${fmt(st.median.y)}` : "—", "x, y px"],
            ["Spread (SD)", st.sd ? `${fmt(st.sd.x)} × ${fmt(st.sd.y)}` : "—", "x × y px"],
            ["RMS radius", st.picks ? fmt(st.rms) : "—", "px from mean"],
            ["Mean dist. from mean", fmt(st.meanDistFromMean), "px"],
            ["Bounding box", st.range ? `${st.range.minX}–${st.range.maxX} × ${st.range.minY}–${st.range.maxY}` : "—", `image ${data.image.width}×${data.image.height}`],
          ].map(([k, v, sub]) => (
            <div key={k} className="bg-paper p-4">
              <div className={label}>{k}</div>
              <div className="font-display text-[24px] tracking-[-0.02em] mt-1">{v}</div>
              <div className="font-mono text-[11px] text-ink-muted">{sub}</div>
            </div>
          ))}
        </div>
        <p className="text-ink-muted text-[13px] mt-2">Stats and the heat map exclude voided tickets. Coordinates are image pixels, origin top-left (same space as judge marks).</p>
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-3 flex-wrap gap-3">
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em]">Heat map</h2>
          <div className="flex gap-4 flex-wrap">
            {([["image", "Image"], ["heat", "Density"], ["points", "Points"], ["judged", "Judged point"], ["marks", "Judge marks"]] as const).map(([k, t]) => (
              <label key={k} className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em]">
                <input type="checkbox" checked={show[k]} onChange={(e) => setShow((s) => ({ ...s, [k]: e.target.checked }))} /> {t}
              </label>
            ))}
          </div>
        </div>
        {data.image.fallback ? <p className="text-signal text-[13px] mb-2">No game image uploaded — plotting on the {data.image.width}×{data.image.height} fallback canvas.</p> : null}
        {data.pointsTruncated ? <p className="text-ink-muted text-[13px] mb-2">Showing the first {data.points.length.toLocaleString()} individual points; the density covers all picks.</p> : null}
        {!data.judged && show.judged ? <p className="text-ink-muted text-[13px] mb-2">No judged point yet.</p> : null}
        <HeatMap data={data} show={show} selected={selected} />
        {selected ? (
          <p className="font-mono text-[12px] mt-2">
            Highlighted: {selected.number} · {selected.email ?? "—"} · ({selected.x}, {selected.y}){selected.distance !== null ? ` · ${fmt(selected.distance, 2)} px · rank ${selected.rank ?? "—"}` : ""}
            <button className="ml-3 underline" onClick={() => setSelected(null)}>clear</button>
          </p>
        ) : <p className="text-ink-muted text-[13px] mt-2">Click a row in the table to highlight that ticket.</p>}
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-3 flex-wrap gap-3">
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em]">Picks · {page.total.toLocaleString()}</h2>
          <a className={btn} href={`${base}/export${query.prize ? `?prize=${query.prize}` : ""}`}>{query.prize ? "Export CSV (this prize)" : "Export CSV (all picks)"}</a>
        </div>
        <div className="flex gap-3 items-center mb-3 flex-wrap">
          <input className="border border-rule bg-paper px-3 py-1.5 text-[14px] w-72" placeholder="Search player, email or ticket ref" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="border border-rule bg-paper px-2 py-1.5 text-[14px]" value={query.prize ?? ""} onChange={(e) => setQuery((q) => ({ ...q, prize: e.target.value || undefined, page: 1 }))} aria-label="Filter by prize">
            <option value="">All prizes ({data.prizes.reduce((n, p) => n + p.tickets, 0)})</option>
            {data.prizes.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.tickets})</option>)}
          </select>
          {query.player ? (
            <span className="font-mono text-[12px] border border-ink px-2 py-1">Player: {playerEmail} <button className="ml-2" onClick={() => setQuery((q) => ({ ...q, player: undefined, page: 1 }))}>×</button></span>
          ) : null}
          <label className="flex items-center gap-2"><span className={label}>Rows</span>
            <select className="border border-rule bg-paper px-2 py-1 text-[14px]" value={query.size} onChange={(e) => setQuery((q) => ({ ...q, size: Number(e.target.value), page: 1 }))}>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          {loading ? <span className={label}>Loading…</span> : null}
          {err ? <span className="text-signal text-[13px]">{err}</span> : null}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted text-left border-b border-rule">
                {th("ticket", "Ticket")}{th("player", "Player")}{th("prize", "Prize")}{th("x", "X")}{th("y", "Y")}{th("created", "Created")}<th className="py-2 pr-3">Voided</th>{th("distance", "Distance")}{th("rank", "Rank")}
              </tr>
            </thead>
            <tbody>
              {page.rows.map((r) => (
                <tr key={r.id} onClick={() => setSelected(r)} className={`border-b border-rule cursor-pointer hover:bg-ink/5 ${selected?.id === r.id ? "bg-lime/40" : ""} ${r.voided ? "text-ink-muted line-through" : ""}`}>
                  <td className="py-2 pr-3 font-mono text-[12px]">{r.number}</td>
                  <td className="py-2 pr-3">
                    {r.name ? <div>{r.name}</div> : null}
                    <button className="font-mono text-[12px] underline decoration-rule hover:decoration-ink" title="Show only this player's picks" onClick={(e) => { e.stopPropagation(); setQuery((q) => ({ ...q, player: r.userId, page: 1 })); }}>{r.email ?? r.userId.slice(0, 8)}</button>
                  </td>
                  <td className="py-2 pr-3 text-[13px]">{r.prizeName}</td>
                  <td className="py-2 pr-3 font-mono text-[12px]">{r.x}</td>
                  <td className="py-2 pr-3 font-mono text-[12px]">{r.y}</td>
                  <td className="py-2 pr-3 font-mono text-[12px]">{new Date(r.lockedAt).toLocaleString("en-GB")}</td>
                  <td className="py-2 pr-3 font-mono text-[12px]">{r.voided ? "yes" : ""}</td>
                  <td className="py-2 pr-3 font-mono text-[12px]">{fmt(r.distance, 2)}</td>
                  <td className="py-2 pr-3 font-mono text-[12px]">{r.rank ?? "—"}</td>
                </tr>
              ))}
              {!page.rows.length ? <tr><td colSpan={8} className="py-6 text-ink-muted">No picks.</td></tr> : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <button className={btn} disabled={query.page <= 1 || loading} onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}>← Prev</button>
          <span className="font-mono text-[12px]">Page {page.page} of {page.pages}</span>
          <button className={btn} disabled={query.page >= page.pages || loading} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}>Next →</button>
        </div>
      </section>
    </div>
  );
}

/** Canvas density map: per-cell counts from Postgres, box-blurred, colour-ramped, scaled over the image. */
function HeatMap({ data, show, selected }: { data: PicksData; show: Record<"heat" | "points" | "judged" | "marks" | "image", boolean>; selected: PickRow | null }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [w, setW] = useState(0);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const W = data.image.width, H = data.image.height;

  useEffect(() => {
    if (!data.image.src) return;
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => setImg(i);
    i.src = data.image.src;
  }, [data.image.src]);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const heat = useMemo(() => {
    if (typeof document === "undefined") return null; // SSR: canvas work is client-only
    const cell = data.stats.cell, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    let g = new Float32Array(cols * rows);
    for (const [cx, cy, n] of data.stats.grid) if (cx >= 0 && cy >= 0 && cx < cols && cy < rows) g[cy * cols + cx] += n;
    const blur = (src: Float32Array, r: number) => {
      const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { let s = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < cols) s += src[y * cols + xx]; } tmp[y * cols + x] = s; }
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { let s = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < rows) s += tmp[yy * cols + x]; } out[y * cols + x] = s; }
      return out;
    };
    g = blur(blur(g, 2), 2);
    let max = 0; for (const v of g) if (v > max) max = v;
    const off = document.createElement("canvas"); off.width = cols; off.height = rows;
    const ctx = off.getContext("2d")!; const im = ctx.createImageData(cols, rows);
    for (let i = 0; i < g.length; i++) {
      if (!max || g[i] <= 0) continue;
      const t = Math.sqrt(g[i] / max);
      // cobalt → lime → signal red
      const [r, gg, b] = t < 0.5 ? [Math.round(40 + 300 * t), Math.round(80 + 300 * t), Math.round(220 - 300 * t)] : [255, Math.round(230 - 300 * (t - 0.5)), 40];
      im.data.set([r, gg, Math.max(0, b), Math.round(60 + 170 * t)], i * 4);
    }
    ctx.putImageData(im, 0, 0);
    return { off, cell, cols, rows };
  }, [data.stats, W, H]);

  useEffect(() => {
    const c = canvas.current; if (!c || !w) return;
    const dpr = window.devicePixelRatio || 1, h = (w * H) / W;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = `${h}px`;
    const ctx = c.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = w / W;
    ctx.fillStyle = "#e9e6df"; ctx.fillRect(0, 0, w, h);
    if (show.image && img) ctx.drawImage(img, 0, 0, w, h);
    if (show.image && img) { ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(0, 0, w, h); }
    if (show.heat && heat) {
      ctx.imageSmoothingEnabled = true;
      // Grid cell (cx,cy) covers image px [cx*cell, (cx+1)*cell); one offscreen pixel per cell.
      ctx.drawImage(heat.off, 0, 0, heat.cols, heat.rows, 0, 0, heat.cols * heat.cell * s, heat.rows * heat.cell * s);
    }
    if (show.points) {
      ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 0.5;
      const r = data.points.length > 2000 ? 1.2 : 2.2;
      for (const p of data.points) { ctx.beginPath(); ctx.arc(p.x * s, p.y * s, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    const cross = (x: number, y: number, color: string, size: number, text?: string) => {
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x * s - size, y * s); ctx.lineTo(x * s + size, y * s); ctx.moveTo(x * s, y * s - size); ctx.lineTo(x * s, y * s + size); ctx.stroke();
      if (text) { ctx.font = "11px ui-monospace, monospace"; ctx.fillStyle = color; ctx.fillText(text, x * s + size + 2, y * s - 3); }
    };
    if (show.marks) for (const m of data.marks) cross(m.x, m.y, "#c9a6ff", 7, `J${m.slot}`);
    if (show.judged && data.judged) {
      cross(data.judged.x, data.judged.y, "#ffffff", 12, "judged");
      ctx.beginPath(); ctx.arc(data.judged.x * s, data.judged.y * s, 6, 0, Math.PI * 2); ctx.strokeStyle = "#ff3b1f"; ctx.stroke();
    }
    if (selected) {
      ctx.beginPath(); ctx.arc(selected.x * s, selected.y * s, 9, 0, Math.PI * 2); ctx.strokeStyle = "#d4ff3a"; ctx.lineWidth = 3; ctx.stroke();
      cross(selected.x, selected.y, "#d4ff3a", 5, selected.number);
      if (data.judged) { ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(selected.x * s, selected.y * s); ctx.lineTo(data.judged.x * s, data.judged.y * s); ctx.strokeStyle = "#d4ff3a"; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); }
    }
  }, [w, img, heat, show, selected, data, W, H]);

  return <div ref={wrap} className="w-full border border-rule"><canvas ref={canvas} className="block w-full" data-testid="pick-heatmap" /></div>;
}
