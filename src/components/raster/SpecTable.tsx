import type { ReactNode } from "react";

export function SpecTable({
  rows,
}: {
  rows: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <dl className="w-full border-t border-rule">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline justify-between gap-6 border-b border-rule py-3"
        >
          <dt className="label text-[11px] text-ink-muted">{row.label}</dt>
          <dd className="tabular text-right text-[15px]">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
