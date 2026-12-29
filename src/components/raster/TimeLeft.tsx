"use client";

import { useEffect, useState } from "react";

/** "16 days left", then hours and minutes on the last day. */
export function TimeLeft({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);
  const ms = now === null ? null : new Date(to).getTime() - now;
  if (ms === null) return <span className="tabular">&nbsp;</span>;
  const m = Math.floor(ms / 60_000), d = Math.floor(m / 1440), h = Math.floor(m / 60);
  return <span className="tabular">{m <= 0 ? "Closed" : d >= 1 ? `${d} ${d === 1 ? "day" : "days"} left` : `${h} h ${m % 60} min left`}</span>;
}
