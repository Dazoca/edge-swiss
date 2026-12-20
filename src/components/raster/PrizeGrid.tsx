"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Button, TextLink } from "./Button";
import { MetaLabel } from "./MetaLabel";
import { AddToBasket } from "@/components/basket/AddToBasket";
import { PrizeField } from "@/components/motion/PrizeField";
import { prizeField } from "@/lib/brand";
import { rand, randShort } from "@/lib/utils";
import type { Competition, Prize, PrizeCategory } from "@/lib/data/types";

type Filter = PrizeCategory | "all";
type StatusFilter = "all" | "live" | "coming";

const CATEGORY_LABELS: Record<Filter, string> = {
  all:     "All",
  car:     "Cars",
  gold:    "Gold",
  tech:    "Tech",
  travel:  "Travel",
  watch:   "Watches",
  art:     "Art",
  cash:    "Cash",
  luxury:  "Luxury",
};

const CATEGORIES: Filter[] = ["all", "car", "gold", "tech", "travel", "watch", "art", "cash", "luxury"];

interface PrizeRow {
  competition: Competition;
  prize: Prize;
}

export function PrizeGrid({ rows }: { rows: PrizeRow[] }) {
  const [category, setCategory] = useState<Filter>("all");
  const [status, setStatus]     = useState<StatusFilter>("all");

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const categoryMatch = category === "all" || r.prize.category === category;
      const statusMatch =
        status === "all" ||
        (status === "live"   && r.competition.status === "live") ||
        (status === "coming" && r.competition.status !== "live");
      return categoryMatch && statusMatch;
    });
  }, [rows, category, status]);

  const liveCount    = rows.filter((r) => r.competition.status === "live").length;
  const comingCount  = rows.filter((r) => r.competition.status !== "live").length;

  return (
    <div>
      {/* ── Filter bar ── */}
      <div className="page border-b border-rule sticky top-[97px] z-40 bg-paper py-0">
        <div className="flex flex-col gap-0 md:flex-row md:items-stretch md:justify-between">

          {/* Category tabs */}
          <div className="flex overflow-x-auto scrollbar-none border-b border-rule md:border-b-0">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count  = cat === "all"
                ? rows.length
                : rows.filter((r) => r.prize.category === cat).length;
              if (count === 0 && cat !== "all") return null;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={[
                    "flex shrink-0 items-baseline gap-1.5 border-r border-rule px-5 py-4 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors",
                    active
                      ? "bg-ink text-paper"
                      : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {CATEGORY_LABELS[cat]}
                  <span className={active ? "text-paper/50" : "text-ink-faint"}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Status pills */}
          <div className="flex shrink-0 items-center gap-0 border-t border-rule md:border-l md:border-t-0">
            {(["all", "live", "coming"] as StatusFilter[]).map((s) => {
              const count = s === "all" ? rows.length : s === "live" ? liveCount : comingCount;
              const active = status === s;
              return (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={[
                    "flex shrink-0 items-baseline gap-1.5 border-r border-rule px-5 py-4 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors last:border-r-0",
                    active
                      ? "bg-ink text-paper"
                      : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {s === "live" ? (
                    <span className="text-signal-ink">●</span>
                  ) : null}
                  {s === "all" ? "All" : s === "live" ? "Live" : "Coming"}
                  <span className={active ? "text-paper/50" : "text-ink-faint"}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <section className="page">
        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <MetaLabel className="text-ink-faint">No prizes match this filter.</MetaLabel>
          </div>
        ) : (
          <div className="grid-12 gap-y-12 py-12">
            {filtered.map((r, i) => {
              const { competition: c, prize: p } = r;
              const isLive = c.status === "live";
              const field  = prizeField(p.slug);
              return (
                <article
                  key={c.slug}
                  className={[
                    "edge-card group col-span-4 border-t-2 border-ink pt-4",
                    "md:col-span-3 lg:col-span-4",
                    i === 1 ? "lg:mt-16" : i === 2 ? "lg:mt-32" : "",
                  ].join(" ")}
                  data-sr
                >
                  {/* Number + status */}
                  <div className="flex items-baseline justify-between">
                    <MetaLabel className="text-ink">{c.number}</MetaLabel>
                    <div className="flex items-center gap-2">
                      {/* Category badge */}
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-ink-faint border border-rule px-1.5 py-0.5">
                        {CATEGORY_LABELS[p.category as Filter] ?? p.bodyType}
                      </span>
                      <MetaLabel className={isLive ? "text-signal-ink" : undefined}>
                        {isLive ? "● Live" : "Opens soon"}
                      </MetaLabel>
                    </div>
                  </div>

                  {/* Prize field */}
                  <Link href={`/prizes/${p.slug}`} className="mt-4 block">
                    <PrizeField
                      tone={field.tone}
                      word={field.word}
                      left={p.brand}
                      right={randShort(p.rrpCents)}
                      alt={`${p.brand} ${p.model}`}
                    />
                  </Link>

                  {/* Title + sub */}
                  <h2 className="edge-card__title mt-5 font-display text-[32px] font-medium leading-none tracking-[-0.03em]">
                    {p.model}
                  </h2>
                  <p className="mt-1 text-[13px] leading-[18px] text-ink-muted">
                    {p.brand} · {p.bodyType}
                  </p>

                  {/* Stats */}
                  <div className="mt-4 flex items-baseline gap-8 border-t border-rule pt-3">
                    <div>
                      <p className="meta text-ink-muted">Per ticket</p>
                      <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.02em]">
                        {rand(c.ticketPriceCents)}
                      </p>
                    </div>
                    <div>
                      <p className="meta text-ink-muted">Prize value</p>
                      <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.02em] text-ink-muted">
                        {randShort(p.rrpCents)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    {isLive ? (
                      <AddToBasket slug={c.slug} size="sm">
                        <TextLink href={`/prizes/${p.slug}`}>Details →</TextLink>
                      </AddToBasket>
                    ) : (
                      <Button href={`/prizes/${p.slug}`} variant="ghost" size="sm">
                        View prize →
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
