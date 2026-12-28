"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { JudgeCanvas, type Overlay } from "@/components/admin/JudgeCanvas";
import { AdminJudgeAggregate, AdminJudgeMarks, AdminJudgeStrip } from "@/components/admin/AdminJudgePanels";
import { JudgeInput } from "@/components/admin/JudgeInput";
import type { JudgingView } from "@/lib/admin/judging-types";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json;
}

function put(signedUrl: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed (network)"));
    const form = new FormData();
    form.append("cacheControl", "31536000");
    form.append("", file);
    xhr.send(form);
  });
}

const btn = "border-2 border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper disabled:opacity-40 disabled:pointer-events-none";
const btnSignal = "border-2 border-signal bg-signal px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-paper hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none";
const fmt = (n: number) => n.toLocaleString("en-CH", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

/** Optional "mobile focus point": where the portrait 4:5 mobile game window opens (master px). */
function MobileFocus({ comp, image, onDone }: { comp: string; image: { width: number; height: number; focus: { x: number; y: number } | null }; onDone: (m: string, ok: boolean) => void }) {
  const [x, setX] = useState(image.focus ? String(image.focus.x) : "");
  const [y, setY] = useState(image.focus ? String(image.focus.y) : "");
  const [busy, setBusy] = useState(false);
  const save = async (clear: boolean) => {
    setBusy(true);
    try {
      await post("/api/admin/judging/game-image/focus", { competitionId: comp, x: clear ? null : Number(x), y: clear ? null : Number(y) });
      if (clear) { setX(""); setY(""); }
      onDone(clear ? "Mobile focus point cleared (centre of image)" : `Mobile focus point set to X ${x}, Y ${y}`, true);
    } catch (e) { onDone(e instanceof Error ? e.message : String(e), false); }
    setBusy(false);
  };
  const inp = "w-24 border-2 border-ink bg-paper px-2 py-1 font-mono text-[13px]";
  return (
    <div className="mt-4 border border-rule p-4" data-mobile-focus>
      <p className="font-mono text-[11px] uppercase tracking-[0.08em]">Mobile focus point (optional)</p>
      <p className="mt-1 text-[14px] text-ink-muted">Phones open on a portrait 4:5 window of the image centred here. Image pixels, 0–{image.width - 1} × 0–{image.height - 1}. Empty = image centre. Does not affect picks.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 font-mono text-[12px]">X <input className={inp} inputMode="numeric" value={x} onChange={(e) => setX(e.target.value.replace(/\D/g, ""))} aria-label="Mobile focus X" /></label>
        <label className="flex items-center gap-2 font-mono text-[12px]">Y <input className={inp} inputMode="numeric" value={y} onChange={(e) => setY(e.target.value.replace(/\D/g, ""))} aria-label="Mobile focus Y" /></label>
        <button type="button" className={btn} disabled={busy || x === "" || y === ""} onClick={() => save(false)}>Save focus</button>
        <button type="button" className={btn} disabled={busy || !image.focus} onClick={() => save(true)}>Clear</button>
      </div>
    </div>
  );
}

function Upload({ comp, kind, label, hint, disabled, onDone }: { comp: string; kind: "public"; label: string; hint: string; disabled?: boolean; onDone: (m: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<string | null>(null);
  async function go(file: File) {
    try {
      if (!["image/png", "image/jpeg"].includes(file.type)) throw new Error("Only PNG or JPEG");
      setState("0%");
      const { path, signedUrl } = await post("/api/admin/judging/game-image/upload-url", { competitionId: comp, kind, type: file.type, size: file.size });
      await put(signedUrl, file, (p) => setState(`${p}%`));
      setState("Verifying…");
      await post("/api/admin/judging/game-image/save", { competitionId: comp, kind, path });
      setState(null);
      onDone(`${label} uploaded`);
    } catch (e) { setState(e instanceof Error ? e.message : String(e)); }
  }
  return (
    <div className="border border-rule p-4">
      <div className="font-mono text-[11px] uppercase tracking-[0.08em] mb-1">{label}</div>
      <p className="text-[13px] text-ink-muted mb-3">{hint}</p>
      <input ref={ref} type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) go(f); e.target.value = ""; }} />
      <button type="button" className={btn} disabled={disabled} onClick={() => ref.current?.click()}>Choose file</button>
      {state ? <span className="ml-3 font-mono text-[11px] text-ink-muted">{state}</span> : null}
    </div>
  );
}

export function JudgingAdmin({ view }: { view: JudgingView }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const { competition: c, image, marks, result } = view;
  const complete = marks.length === 5;
  const editable = c.status === "closed" || c.status === "judging";
  const confirmed = result?.status === "confirmed";

  async function act(fn: () => Promise<unknown>, ok: string) {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); router.refresh(); }
    catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) }); }
    finally { setBusy(false); }
  }

  const winner = result?.top.find((t) => t.id === result.winningTicketId) ?? null;
  const overlay: Overlay | undefined = complete ? {
    marks: marks.map((m) => ({ x: m.x!, y: m.y!, label: `J${m.slot}` })),
    judged: result ? { x: result.judgedX, y: result.judgedY, label: "JUDGED" } : null,
    picks: result?.top.map((t) => ({ x: t.x, y: t.y, label: `#${t.rank} N°${t.number}`, winner: t.id === result.winningTicketId })) ?? [],
  } : undefined;

  return (
    <div className="space-y-10">
      {msg ? <p className={`border px-4 py-3 text-[14px] ${msg.ok ? "border-ink" : "border-signal text-signal"}`}>{msg.text}</p> : null}

      {/* ── The state of the judging, in one strip. Makes the "where are we" question a glance. */}
      <AdminJudgeStrip view={view} />

      {/* ── The aggregation: what the five marks add up to, and the closest pick. */}
      {complete ? <AdminJudgeAggregate view={view} confirmed={confirmed} /> : null}

      {/* ── Judge input, right here: place a mark on the same canvas the judge game uses. */}
      <section aria-label="Judge input">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em]">Place a judge mark</h2>
          {image && editable && !complete ? <Link href={`/admin/judging/${c.id}/judge`} className={btn}>Open judge game →</Link> : null}
        </div>
        <JudgeInput view={view} />
      </section>
      <section>
        <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-3">Prizes in this period</h2>
        <p className="text-[14px] text-ink-muted mb-3">One image, one judging, one ranking across every prize. The closest ticket wins the prize it was bought for.</p>
        <table className="w-full text-[14px]">
          <thead><tr className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted text-left border-b border-rule"><th className="py-2">Prize</th><th>Ticket price</th><th>Tickets</th><th /></tr></thead>
          <tbody>{view.prizes.map((p) => (
            <tr key={p.id} className={`border-b border-rule ${result?.prizeId === p.id ? "font-semibold text-signal" : ""}`}>
              <td className="py-2">{p.name}</td><td className="font-mono">R{(p.priceCents / 100).toFixed(2)}</td><td className="font-mono">{p.tickets}</td>
              <td className="font-mono text-[11px] uppercase">{result?.prizeId === p.id ? (confirmed ? "Won" : "Provisional winner") : ""}</td>
            </tr>))}</tbody>
        </table>
      </section>

      <section>
        <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-3">Game image</h2>
        {image ? (
          <p className="font-mono text-[11px] text-ink-muted mb-3 break-all">{image.width}×{image.height}px · SHA-256 {image.sha256 ?? "—"}</p>
        ) : <p className="text-[14px] text-ink-muted mb-3">No game image yet. Judging can't start until the ball-removed image is uploaded.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Upload comp={c.id} kind="public" label="Ball-removed image" hint="Public. What players and judges see. Locked once a judge has marked it." disabled={busy || confirmed || marks.length > 0} onDone={(t) => { setMsg({ ok: true, text: t }); router.refresh(); }} />
        </div>
        {image ? <MobileFocus comp={c.id} image={image} onDone={(t, ok) => { setMsg({ ok, text: t }); router.refresh(); }} /> : null}
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em]">Judges · {marks.length} of 5</h2>
          <div className="flex gap-2">
            <Link href={`/admin/competitions/${c.id}/picks`} className={btn}>Player picks →</Link>
          </div>
        </div>
        <table className="w-full text-[14px]">
          <thead><tr className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted text-left border-b border-rule"><th className="py-2">Slot</th><th>Judge</th><th>Mark</th><th>Marked</th><th /></tr></thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((slot) => {
              const m = marks.find((x) => x.slot === slot);
              return (
                <tr key={slot} className="border-b border-rule">
                  <td className="py-2 font-mono">J{slot}</td>
                  <td>{m?.name ?? <span className="text-ink-muted">—</span>}</td>
                  <td className="font-mono">{m ? (complete ? `X ${m.x} / Y ${m.y}` : "hidden until all 5 are in") : "—"}</td>
                  <td className="font-mono text-[12px] text-ink-muted">{m ? new Date(m.markedAt).toLocaleString("en-GB") : ""}</td>
                  <td className="text-right">{m && editable && !confirmed ? (
                    <button type="button" className="font-mono text-[11px] uppercase tracking-[0.08em] text-signal hover:underline disabled:opacity-40" disabled={busy}
                      onClick={() => confirm(`Reset judge ${slot}'s mark? Any provisional result will be discarded.`) && act(() => post("/api/admin/judging/mark/reset", { competitionId: c.id, slot }), `Judge ${slot}'s mark was reset`)}>Reset</button>
                  ) : null}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {complete && image ? (
        <section>
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-3">Result {confirmed ? "· confirmed" : "· provisional"}</h2>
          {result ? (
            <div className="grid gap-4 sm:grid-cols-4 mb-4">
              {[
                ["Judged point", `X ${fmt(result.judgedX)} / Y ${fmt(result.judgedY)}`],
                ["Winning ticket", winner ? `N°${winner.number}` : "No valid picks"],
                ["Prize won", result.prizeName ?? "—"],
                ["Distance", result.distance === null ? "—" : `${fmt(result.distance)} px`],
                ["Tickets judged", `${result.ticketCount}${result.excluded ? ` (+${result.excluded} void/no pick)` : ""}`],
              ].map(([k, v]) => (
                <div key={k} className="border border-rule p-4"><div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">{k}</div><div className="mt-1 font-display text-[22px] font-medium tracking-[-0.02em]">{v}</div></div>
              ))}
            </div>
          ) : <p className="text-[14px] text-ink-muted mb-4">Not computed yet. Use Re-run.</p>}
          {result?.tieBreakStage && result.tieBreakStage !== "none" ? (
            <p className={`border px-4 py-3 text-[14px] mb-4 ${result.needsPanelVote ? "border-signal text-signal" : "border-ink"}`}>
              {result.needsPanelVote
                ? "Tie at the closest distance that the next-best pick (stage 1) could not separate. A panel vote (stage 2) is required; the ticket shown is only the earliest of the tied tickets, and confirming is blocked."
                : "Tie at the closest distance, separated by the next-best pick (tie-break stage 1)."}
            </p>
          ) : null}

          <div className="mb-2 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
            <span><span className="text-lime bg-ink px-1">+</span> judge marks</span><span>◯ judged point</span><span className="text-signal">+ winner</span><span style={{ color: "#7aa7ff" }}>+ top picks</span>
          </div>
          <JudgeCanvas imageSrc={image.src} width={image.width} height={image.height} overlay={overlay} />

          {result?.top.length ? (
            <table className="mt-6 w-full text-[14px]">
              <thead><tr className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted text-left border-b border-rule"><th className="py-2">Rank</th><th>Ticket</th><th>Player</th><th>Pick</th><th>Prize</th><th>Distance</th><th>Locked</th></tr></thead>
              <tbody>{result.top.map((t) => (
                <tr key={t.id} className={`border-b border-rule ${t.id === result.winningTicketId ? "font-semibold text-signal" : ""}`}>
                  <td className="py-2 font-mono">{t.rank}</td><td className="font-mono">N°{t.number}</td>
                  <td>{t.playerName ?? "—"}</td>
                  <td className="font-mono">X {t.x} / Y {t.y}</td>
                  <td>{t.prizeName ?? "—"}</td><td className="font-mono">{fmt(t.distance)} px</td><td className="font-mono text-[12px] text-ink-muted">{t.lockedAt ? new Date(t.lockedAt).toLocaleString("en-GB") : "—"}</td>
                </tr>))}</tbody>
            </table>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {!confirmed && editable ? (
              <>
                <button type="button" className={btn} disabled={busy} onClick={() => act(() => post("/api/admin/judging/compute", { competitionId: c.id }), "Re-run complete")}>Re-run</button>
                <button type="button" className={btnSignal} disabled={busy || !winner || !result || result.needsPanelVote || c.status !== "judging"}
                  onClick={() => winner && confirm(`Confirm ticket N°${winner.number} as the winner of the ${result?.prizeName ?? "prize"}? This is final: the result is stored and the competition moves to verifying.`) &&
                    act(() => post("/api/admin/judging/confirm", { competitionId: c.id, ticketId: winner.id }), "Winner confirmed. Competition moved to verifying.")}>
                  Confirm winner (owner)
                </button>
                <span className="text-[13px] text-ink-muted">Provisional. Not public until confirmed and published.</span>
              </>
            ) : null}
            {confirmed ? <p className="text-[14px]">Confirmed {result?.confirmedAt ? new Date(result.confirmedAt).toLocaleString("en-GB") : ""}. Ranking snapshot SHA-256 <span className="font-mono text-[12px] break-all">{result?.rankingSha256}</span></p> : null}
          </div>
        </section>
      ) : null}

      {/* ── Each judge's mark against the aggregate: an outlier is obvious at a glance. */}
      <AdminJudgeMarks view={view} />
    </div>
  );
}
