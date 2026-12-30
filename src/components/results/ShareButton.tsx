"use client";

import { useState } from "react";
import { shareResult, type ShareResult } from "@/lib/share-card";

/** Shares a result as a picture. The label says what happened. */
export function ShareButton({ result, className = "ax-btn ax-gh" }: { result: ShareResult; className?: string }) {
  const [note, setNote] = useState("");
  const go = async () => {
    setNote("Making it");
    const r = await shareResult(result);
    setNote(r === "saved" ? "Picture saved" : r === "failed" ? "Try again" : "");
    if (r !== "stopped") setTimeout(() => setNote(""), 2200);
  };
  return <><button type="button" className={className} onClick={go} disabled={note === "Making it"}>{note || "Share as a picture"}</button><span className="sr-only" role="status">{note}</span></>;
}
