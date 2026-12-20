import type { ReactNode } from "react";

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
        className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone === "lime" ? "bg-lime" : "bg-signal"}`}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
