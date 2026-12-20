import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Stat({
  value,
  label,
  tone = "ink",
  size = "lg",
  note,
}: {
  value: ReactNode;
  label: string;
  tone?: "ink" | "signal" | "cobalt";
  size?: "lg" | "md";
  note?: string;
}) {
  return (
    <div>
      <p className="label text-[11px] text-ink-muted">{label}</p>
      <p
        className={cn(
          "mt-2 font-display font-semibold tabular tracking-[-0.06em]",
          size === "lg" ? "text-[72px] leading-[0.85] md:text-[120px]" : "text-[44px] leading-[0.9]",
          tone === "signal" && "text-signal",
          tone === "cobalt" && "text-cobalt",
        )}
      >
        {value}
      </p>
      {note ? <p className="mt-2 max-w-[32ch] text-[13px] leading-[18px] text-ink-muted">{note}</p> : null}
    </div>
  );
}
