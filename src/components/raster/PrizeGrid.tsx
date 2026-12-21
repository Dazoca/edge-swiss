"use client";

import { Countdown } from "./Countdown";
import { useState } from "react";
import { MetaLabel } from "./MetaLabel";
import { Lines } from "@/components/motion/Lines";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { PRIZES } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";

const BANDS = [
  { id: "all", label: "All", test: () => true },
  { id: "a", label: "Under R10", test: (c: number) => c < 1000 },
  { id: "b", label: "R10–R15", test: (c: number) => c >= 1000 && c < 2000 },
  { id: "c", label: "R20+", test: (c: number) => c >= 2000 },
] as const;

const TYPES: Record<string, string> = {
  all: "All", car: "Cars", gold: "Gold", tech: "Tech", travel: "Travel", watch: "Watches", art: "Art", cash: "Cash", luxury: "Luxury",
};

function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="meta pr-2 text-ink-muted">{label}</span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`meta min-h-[44px] rounded-full border border-ink px-5 transition-colors ${value === o.id ? "bg-ink text-paper" : "hover:bg-paper-sunk"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Prize shop: headline, pill filters and the card grid. */
export function PrizeGrid({ rows, period }: { rows: PlayRow[]; period?: { number: string; closesAt: string } }) {
  const [band, setBand] = useState<string>("all");
  const [type, setType] = useState<string>("all");

  const types = ["all", ...Object.keys(TYPES).filter((t) => t !== "all" && rows.some((r) => r.category === t))];
  const list = rows.filter(
    (r) =>
      BANDS.find((b) => b.id === band)!.test(r.priceCents) &&
      (type === "all" || r.category === type),
  );
  const p2 = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <section className="page flex flex-col gap-8 pb-8 pt-12">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2">
          <MetaLabel>{"{01} Prize shop"}</MetaLabel>
          <MetaLabel>{p2(list.length)} of {p2(rows.length)} prizes</MetaLabel>
        </div>
        <Lines as="h1" className="h-shop" lines={[{ text: PRIZES.title }, { text: PRIZES.turn, className: "text-cobalt" }]} />
        <div className="flex flex-wrap gap-x-12 gap-y-4 border-t-2 border-ink pt-4">
          <Chips label="Ticket price" options={BANDS.map((b) => ({ id: b.id as string, label: b.label }))} value={band} onChange={setBand} />
          <Chips label="Prize type" options={types.map((t) => ({ id: t, label: TYPES[t] }))} value={type} onChange={setType} />
        </div>
        {period ? (
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-t border-rule pt-4">
            <MetaLabel>{`— ${period.number} · one competition, ${rows.length} prizes · closes in`}</MetaLabel>
            <Countdown to={period.closesAt} variant="rule" />
          </div>
        ) : null}
      </section>

      <section className="page pb-24">
        {list.length === 0 ? (
          <p className="py-16 font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            No prizes match. <span className="text-ink-faint">Clear a filter.</span>
          </p>
        ) : (
          <div className="edge-pgrid">
            {list.map((r) => <PrizeCard key={r.slug} row={r} />)}
          </div>
        )}
      </section>
    </>
  );
}
