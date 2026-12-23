"use client";

import { useEffect, useRef, useState } from "react";
import { ResultReveal, type RevealData } from "./ResultReveal";

/** "Replay result" button + full-screen dialog that plays the cinematic reveal. */
export function ResultRevealDialog({ data, title = "Your result" }: { data: RevealData; title?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <>
      <button type="button" className="lux-btn lux-btn--ghost" data-replay onClick={() => setOpen(true)}>Replay result</button>
      <dialog ref={ref} className="lux-dialog" aria-label={title} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === ref.current) setOpen(false); }}>
        <div className="lux-dialog__in">
          <div className="lux-dialog__head">
            <div>
              <p className="lux-eyebrow" style={{ color: "#c9b48a" }}>{data.label ?? "Judged round"}</p>
              <h2 className="lux-h mt-3 text-[clamp(32px,4vw,52px)] leading-none">{title}</h2>
            </div>
            <button type="button" className="lux-dialog__x" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </div>
          {open && <ResultReveal data={data} />}
        </div>
      </dialog>
    </>
  );
}
