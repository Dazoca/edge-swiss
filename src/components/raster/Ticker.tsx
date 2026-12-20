import type { ReactNode } from "react";

export function Ticker({ items }: { items: ReactNode[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-ink py-2 text-on-frame">
      <div className="flex flex-wrap gap-6 px-5 md:px-12">
        {row.map((item, i) => (
          <span
            key={i}
            className="whitespace-nowrap font-mono text-[11px] uppercase leading-[14px] tracking-[0.04em]"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
