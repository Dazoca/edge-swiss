"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JudgeCanvas } from "@/components/admin/JudgeCanvas";
import type { JudgingView } from "@/lib/admin/judging-types";

/**
 * One judge, one mark. No judge accounts yet (TODO(auth)): the judge picks their slot 1-5 and types a name.
 * Other judges' marks are never sent to this page until all 5 are in.
 */
export function JudgeGame({ view }: { view: JudgingView }) {
  const router = useRouter();
  const { competition: c, image, marks } = view;
  const taken = new Set(marks.map((m) => m.slot));
  const [slot, setSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [mark, setMark] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ slot: number; count: number } | null>(null);
  if (!image) return <p>No game image uploaded yet.</p>;

  const complete = marks.length === 5;
  if (complete) {
    return (
      <div>
        <p className="mb-4 text-[15px]">All 5 judges have marked. Marks and the judged point:</p>
        <JudgeCanvas imageSrc={image.src} width={image.width} height={image.height}
          overlay={{ marks: marks.map((m) => ({ x: m.x!, y: m.y!, label: `J${m.slot}` })), judged: view.result ? { x: view.result.judgedX, y: view.result.judgedY, label: "JUDGED" } : null }} />
      </div>
    );
  }
  if (done) {
    return (
      <div className="border-2 border-ink p-6">
        <p className="font-display text-[28px] font-medium tracking-[-0.02em]">Mark recorded for judge {done.slot}.</p>
        <p className="mt-2 text-ink-muted">{done.count} of 5 marks are in. Other marks stay hidden until all 5 are in.</p>
        <button type="button" className="mt-4 border-2 border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em]" onClick={() => { setDone(null); setSlot(null); setName(""); setMark(null); router.refresh(); }}>Next judge</button>
      </div>
    );
  }

  async function submit() {
    if (!slot || !mark) return;
    if (!confirm(`Submit judge ${slot}'s mark at X ${mark.x} / Y ${mark.y}? It can only be changed by an admin reset.`)) return;
    setBusy(true); setErr(null);
    try {
      const res = await fetch("/api/admin/judging/mark", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ competitionId: c.id, slot, name, x: mark.x, y: mark.y }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? `Request failed (${res.status})`);
      setDone({ slot, count: j.count });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-1">Judge slot</div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" disabled={taken.has(s)} onClick={() => setSlot(s)}
                className={`h-10 w-12 border-2 font-mono text-[13px] ${slot === s ? "border-ink bg-ink text-paper" : "border-ink"} disabled:border-rule disabled:text-ink-muted disabled:line-through`}>J{s}</button>
            ))}
          </div>
        </div>
        <label className="flex-1 min-w-[200px]">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-1">Judge name</div>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="h-10 w-full border-2 border-ink bg-paper px-3 text-[15px]" placeholder="Full name" />
        </label>
      </div>
      <p className="text-[14px] text-ink-muted">Click where you judge the centre of the ball to be. Drag to adjust, arrow keys move it by one pixel, +/− to zoom. {marks.length} of 5 marks in.</p>
      <JudgeCanvas imageSrc={image.src} width={image.width} height={image.height} mark={mark} onMark={setMark} disabled={busy} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={submit} disabled={busy || !slot || name.trim().length < 2 || !mark}
          className="border-2 border-signal bg-signal px-5 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-paper disabled:opacity-40">
          {mark ? `Submit mark · X ${mark.x} / Y ${mark.y}` : "Place your mark"}
        </button>
        {err ? <span className="text-signal text-[14px]">{err}</span> : null}
      </div>
    </div>
  );
}
