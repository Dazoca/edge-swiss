"use client";

import { useEffect, useRef, useState } from "react";
import { ResultReveal, type RevealData } from "./ResultReveal";

/** "Replay result" button + full-screen dialog that plays the cinematic reveal. */
export function ResultRevealDialog({ data, title = "Your result", autoOpen = false, hideButton = false, onClosed }: { data: RevealData; title?: string; autoOpen?: boolean; hideButton?: boolean; onClosed?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(autoOpen);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) wasOpen.current = true;
    else if (wasOpen.current) { wasOpen.current = false; onClosed?.(); }
  }, [open, onClosed]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <>
      {!hideButton && <button type="button" className="eg-replay-btn" data-replay onClick={() => setOpen(true)}>Replay result</button>}
      <dialog ref={ref} className="eg-dialog field-ink" aria-label={title} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === ref.current) setOpen(false); }}>
        <div className="eg-dialog__in">
          <div className="eg-dialog__head">
            <div>
              <p className="meta text-ink-muted">{data.label ?? "Judged round"}</p>
              <h2 className="mt-2 font-display text-[clamp(32px,4vw,52px)] font-semibold leading-none tracking-[-0.04em]">{title}</h2>
            </div>
            <button type="button" className="eg-dialog__x" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </div>
          {open && <ResultReveal data={data} />}
        </div>
      </dialog>
    </>
  );
}
