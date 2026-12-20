import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Toast({
  children,
  tone = "lime",
}: {
  children: ReactNode;
  tone?: "lime" | "signal";
}) {
  return (
    <div className="inline-flex items-center gap-3 bg-ink px-4 py-3 text-[13px] text-on-frame">
      <span
        className={cn("h-2 w-2 shrink-0", tone === "lime" ? "bg-lime" : "bg-signal")}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
