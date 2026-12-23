"use client";

import { useEffect, useState } from "react";
import { redeem, fmtPoints, type Redemption } from "@/lib/rewards";
import { useRewards } from "@/lib/use-rewards";
import { rand } from "@/lib/utils";

const KEY = "edge_use_points";
const EVT = "edge:use-points";

/**
 * "Use points" choice (shared by basket and checkout via localStorage) and the preview redemption.
 * Preview only: the server recomputes and holds the points when the order is created.
 */
export function usePointsChoice() {
  const { data } = useRewards();
  const [on, setOnState] = useState(false);
  useEffect(() => {
    const read = () => setOnState(localStorage.getItem(KEY) === "1");
    read();
    window.addEventListener(EVT, read);
    return () => window.removeEventListener(EVT, read);
  }, []);
  const setOn = (v: boolean) => {
    localStorage.setItem(KEY, v ? "1" : "0");
    window.dispatchEvent(new Event(EVT));
  };
  const balance = Math.max(0, data?.balance ?? 0);
  const available = !!data && data.settings.enabled && balance > 0;
  return { on: on && available, setOn, balance, available, data };
}

export function usePointsRedemption(afterBulkCents: number): { on: boolean; setOn: (v: boolean) => void; r: Redemption; balance: number; available: boolean } {
  const { on, setOn, balance, available, data } = usePointsChoice();
  const full = data ? redeem(balance, afterBulkCents, data.settings) : { points: 0, cents: 0, totalCents: afterBulkCents };
  return { on, setOn, r: on ? full : { ...full, totalCents: afterBulkCents }, balance, available };
}

export function PointsRow({ afterBulkCents, className = "", showToPay = false }: { afterBulkCents: number; className?: string; showToPay?: boolean }) {
  const { on, setOn, r, balance, available } = usePointsRedemption(afterBulkCents);
  const { data } = useRewards();
  if (!data || !data.settings.enabled) return null;
  if (!available) {
    return (
      <div className={`flex items-baseline justify-between py-1 text-[13px] text-ink-muted ${className}`} data-points-line>
        <span>Points</span>
        <span className="tabular">0 pts · earn on this order</span>
      </div>
    );
  }
  return (
    <div className={className} data-points-line>
      <label className="flex cursor-pointer items-center justify-between gap-3 py-1 text-[15px]">
        <span className="flex items-center gap-3">
          <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="h-5 w-5 shrink-0 accent-ink" data-use-points />
          <span>
            Use points <span className="meta text-ink-muted">({fmtPoints(balance)})</span>
          </span>
        </span>
        <span className={`tabular ${on ? "text-ok" : "text-ink-faint"}`}>{on ? `−${rand(r.cents)}` : rand(r.cents)}</span>
      </label>
      {on ? (
        <p className="meta pl-8 text-ink-muted">
          {fmtPoints(r.points)} applied · max {data.settings.redeemMaxPercent}% of basket
        </p>
      ) : null}
      {on && showToPay ? (
        <div className="mt-2 flex items-baseline justify-between border-t border-rule pt-2 text-[15px] font-medium">
          <span>To pay</span>
          <span className="tabular">{rand(r.totalCents)}</span>
        </div>
      ) : null}
    </div>
  );
}
