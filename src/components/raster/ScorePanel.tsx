import type { ReactNode } from "react";

export function ScorePanel({
  prize,
  price,
  tickets,
  left,
  cap: _cap,
  timerPct,
  children,
}: {
  prize: string;
  price: string;
  tickets: number;
  left: number;
  cap: number;
  timerPct: number;
  children?: ReactNode;
}) {
  return (
    <aside className="bg-frame p-6 text-on-frame">
      <p className="font-mono text-[11px] font-medium uppercase leading-[14px] tracking-[0.04em] text-on-frame/60">
        Current prize
      </p>
      <p className="mt-2 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
        {prize}
      </p>
      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.04em] text-on-frame/60">
        {price} per ticket
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3 border-t border-on-frame/20 pt-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/60">
            Tickets
          </p>
          <p className="mt-1 font-display text-[32px] font-semibold leading-none tabular-nums text-lime">
            {tickets}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/60">Left</p>
          <p className="mt-1 font-display text-[32px] font-semibold leading-none tabular-nums">
            {left}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/60">
            Closes
          </p>
          <p className="mt-1 font-display text-[20px] font-semibold leading-none">
            {left > 0 ? "Open" : "Closed"}
          </p>
        </div>
      </div>

      <div className="mt-4 h-1 w-full bg-on-frame/20">
        <div className="h-1 bg-lime" style={{ width: `${Math.max(0, Math.min(100, timerPct))}%` }} />
      </div>

      <div className="mt-6">{children}</div>
    </aside>
  );
}
