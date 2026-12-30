"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PrizeTile } from "./PrizeTile";
import { StepDots } from "@/components/graphics/StepDots";
import { cardSizes, HOW_AT } from "@/lib/card-layout";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import { worldAt } from "@/lib/worlds";
import type { PlayRow } from "@/lib/data/rows";

const LABEL: Record<string, string> = { car: "Cars", gold: "Gold", watch: "Watches", tech: "Tech", travel: "Trips", luxury: "Luxury", art: "Art", cash: "Cash", home: "Home" };
const ORDER = Object.keys(LABEL);
const SORTS = [
  { id: "", label: "Featured" },
  { id: "price", label: "Cheapest ticket" },
  { id: "value", label: "Highest value" },
] as const;

/** Live wall: the chosen words sit in the address, so a filtered list can be shared. */
export function PrizeWall({ rows }: { rows: PlayRow[] }) {
  const sp = useSearchParams();
  return <Wall rows={rows} type={sp.get("type") ?? ""} sort={sp.get("sort") ?? ""} />;
}
/** What the server sends before the filters wake up. */
export function PrizeWallStatic({ rows }: { rows: PlayRow[] }) {
  return <Wall rows={rows} type="" sort="" />;
}

function Wall({ rows, type, sort }: { rows: PlayRow[]; type: string; sort: string }) {
  const router = useRouter(), path = usePathname();
  const all = useMemo(() => rows.map((row, i) => ({ row, world: worldAt(i) })), [rows]);
  const types = useMemo(() => [...new Set(rows.map((r) => r.category))].filter(Boolean).sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99)), [rows]);
  const t = types.includes(type) ? type : "", s = SORTS.some((x) => x.id === sort) ? sort : "";
  const list = all.filter((x) => !t || x.row.category === t);
  if (s === "price") list.sort((a, b) => a.row.priceCents - b.row.priceCents);
  if (s === "value") list.sort((a, b) => b.row.valueCents - a.row.valueCents);

  const go = (next: { type?: string; sort?: string }) => {
    const q = new URLSearchParams(), v = { type: t, sort: s, ...next };
    if (v.type) q.set("type", v.type);
    if (v.sort) q.set("sort", v.sort);
    router.push(q.size ? `${path}?${q}` : path, { scroll: false });
  };
  const word = (on: boolean, label: string, onClick: () => void, n?: number) => (
    <button key={label} type="button" aria-pressed={on} onClick={onClick} aria-label={n ? `${label}, ${n}` : undefined}>
      {label}{n ? <i aria-hidden="true">{Array.from({ length: n }, (_, i) => <u key={i} />)}</i> : null}
    </button>
  );
  const how = !t && !s && list.length > 9, sizes = cardSizes(list.length + (how ? 1 : 0));
  const cards = list.map(({ row, world }, i) => <PrizeTile key={row.slug} row={row} world={world} size={sizes[how && i >= HOW_AT ? i + 1 : i]} eager={i < 4} />);
  if (how) cards.splice(HOW_AT, 0, (
    <article key="how" className={`kd ${sizes[HOW_AT]} kd-how`}>
      <Link className="kd-go" href="/how-it-works" aria-label="How it works: the closest pick wins" />
      <div className="kd-txt"><h3>How it works</h3><p>Closest pick wins</p></div>
      <StepDots step="near" />
      <span className="kd-add" aria-hidden="true"><span className="kd-lb">Show me</span><span>→</span></span>
    </article>
  ));

  return (
    <div className="pw">
      <div className="pw-words" role="group" aria-label="Show">
        {word(!t, "All", () => go({ type: "" }), rows.length)}
        {types.map((c) => word(t === c, LABEL[c] ?? c[0].toUpperCase() + c.slice(1), () => go({ type: c }), rows.filter((r) => r.category === c).length))}
      </div>
      <div className="pw-sort" role="group" aria-label="Order by">{SORTS.map((x) => word(s === x.id, x.label, () => go({ sort: x.id })))}</div>
      <p className="sr-only" role="status">{list.length} prizes shown</p>
      <div className="kd-grid">{cards}</div>
      <div className="mt-8"><PlayResponsibly /></div>
    </div>
  );
}
