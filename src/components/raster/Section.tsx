import type { ReactNode } from "react";
import { MetaLabel } from "./MetaLabel";

export function Section({
  index,
  label,
  title,
  turn,
  children,
}: {
  index: string;
  label: string;
  title: string;
  turn?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t-2 border-ink px-5 py-16 md:px-12">
      <div className="flex items-baseline justify-between">
        <MetaLabel className="text-ink">{index}</MetaLabel>
        <MetaLabel>{label}</MetaLabel>
      </div>
      <h2 className="mt-8 max-w-[24ch] font-display text-[44px] font-medium leading-none tracking-[-0.03em] md:text-[72px]">
        {title}
        {turn ? <span className="block text-ink-faint">{turn}</span> : null}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
