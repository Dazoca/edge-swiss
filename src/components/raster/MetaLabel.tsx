import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function MetaLabel({
  children,
  className,
  as: As = "span",
}: {
  children: ReactNode;
  className?: string;
  as?: "span" | "p" | "div";
}) {
  return (
    <As
      className={cn(
        "font-mono text-[11px] font-normal uppercase leading-[1.3] tracking-[0.06em] text-taupe",
        className,
      )}
    >
      {children}
    </As>
  );
}

export function SectionIndex({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-rule pb-2">
      <MetaLabel className="text-ink">{index}</MetaLabel>
      <MetaLabel>{label}</MetaLabel>
    </div>
  );
}
