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
      {!hideButton && <button type="button" className="ax-btn" data-replay onClick={() => setOpen(true)}>Replay result</button>}
      <dialog ref={ref} className="eg-dialog rv-dlg" aria-label={title} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === ref.current) setOpen(false); }}>
        <div className="eg-dialog__in">
          <div className="eg-dialog__head">
            <h2>{title}</h2>
            <button type="button" className="rv-x" onClick={() => setOpen(false)}>Close</button>
          </div>
          {open && <ResultReveal data={data} title={title} />}
        </div>
      </dialog>
    </>
  );
}
