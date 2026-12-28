"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JudgeCanvas } from "@/components/admin/JudgeCanvas";
import type { JudgingView } from "@/lib/admin/judging-types";

/**
 * Judge input, right on the judging page: place a mark on the same canvas the judge game
 * uses, pick the judge's slot and name, and submit.
 *
 * Previously the only way to enter a mark was a small "Open judge game →" link buried in the
 * judges table, and only while the round was closed/judging and incomplete — so it was easy
 * to conclude there was no way to input points at all.
 */
export function JudgeInput({ view }: { view: JudgingView }) {
  const router = useRouter();
  const { competition: c, image, marks } = view;
  const taken = new Set(marks.map((m) => m.slot));
  const [slot, setSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [mark, setMark] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  // Not open for marking: either the round is not closed/judging, or all five are in.
  const editable = c.status === "closed" || c.status === "judging";
  const complete = marks.length >= 5;

  if (!image) {
    return <p className="text-[14px] text-ink-muted">Upload the ball-removed image first — judges mark that image.</p>;
  }
  if (complete) {
    return <p className="text-[14px] text-ink-muted">All five judges have marked. Reset a mark above to change one.</p>;
  }
  if (!editable) {
    return <p className="text-[14px] text-ink-muted">This round is {c.status}; marks open once it closes.</p>;
  }

  async function submit() {
    if (!slot || !mark) return;
    setBusy(true); setErr(null); setDone(null);
    try {
      const res = await fetch("/api/admin/judging/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ competitionId: c.id, slot, name, x: mark.x, y: mark.y }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? `Request failed (${res.status})`);
      setDone(`Judge ${slot} marked at X ${mark.x} / Y ${mark.y}. ${j.count} of 5 in.`);
      setSlot(null); setName(""); setMark(null);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="edge-judge-input">
      <div className="edge-judge-input__row">
        <div>
          <div className="edge-judge-input__k">Judge slot</div>
          <div className="edge-judge-input__slots">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" disabled={taken.has(s)} onClick={() => setSlot(s)}
                className="edge-judge-input__slot" data-on={slot === s ? "" : undefined}>
                J{s}
              </button>
            ))}
          </div>
        </div>
        <label className="edge-judge-input__name">
          <span className="edge-judge-input__k">Judge name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Full name"
            className="edge-judge-input__field" />
        </label>
      </div>

      <p className="edge-judge-input__hint">
        Click where you judge the centre of the ball to be. Drag to adjust, arrow keys move one pixel, +/− to zoom.
      </p>

      <JudgeCanvas imageSrc={image.src} width={image.width} height={image.height} mark={mark} onMark={setMark} disabled={busy} />

      <div className="edge-judge-input__foot">
        <button type="button" onClick={submit} disabled={busy || !slot || name.trim().length < 2 || !mark}
          className="edge-judge-input__submit">
          {mark ? `Submit mark · X ${mark.x} / Y ${mark.y}` : "Place your mark"}
        </button>
        {err ? <span className="edge-judge-input__err">{err}</span> : null}
        {done ? <span className="edge-judge-input__done">{done}</span> : null}
      </div>
    </div>
  );
}
