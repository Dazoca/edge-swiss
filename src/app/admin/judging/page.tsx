import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { JUDGING_STATUSES } from "@/lib/admin/judging";

export const metadata = { title: "Judging — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// TODO(auth): admin auth deferred by owner.
export default async function JudgingListPage() {
  const db = supabaseService();
  const { data: comps } = await db.from("competitions").select("id, number, title, slug, status, closes_at, archived_at").order("closes_at", { ascending: false });
  const all = (comps ?? []).filter((c) => !c.archived_at && c.status !== "cancelled");
  const ids = all.map((c) => c.id);
  const [{ data: marks }, { data: imgs }, { data: results }] = await Promise.all([
    db.from("judge_marks").select("competition_id").in("competition_id", ids),
    db.from("game_images").select("competition_id, width_px, height_px, answer_image_path").in("competition_id", ids),
    db.from("results").select("competition_id, status").in("competition_id", ids),
  ]);
  const count = (id: string) => (marks ?? []).filter((m) => m.competition_id === id).length;
  const img = (id: string) => (imgs ?? []).find((g) => g.competition_id === id);
  const res = (id: string) => (results ?? []).find((r) => r.competition_id === id);
  const judging = all.filter((c) => (JUDGING_STATUSES as readonly string[]).includes(c.status));
  const others = all.filter((c) => !(JUDGING_STATUSES as readonly string[]).includes(c.status));
  const th = "font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted text-left border-b border-rule";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Judging</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] mb-2">Judging</h1>
        <p className="text-ink-muted mb-10 text-[15px]">One judging per competition period: five judges mark its single game image, their mean is the judged point, and the closest ticket across all the period's prizes is the provisional winner (of the prize it was bought for) until the owner confirms.</p>

        <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-3">Closed for judging</h2>
        {judging.length === 0 ? <p className="text-ink-muted mb-10">No competition periods are closed for judging.</p> : (
          <table className="w-full text-[14px] mb-12">
            <thead><tr className={th}><th className="py-2">N°</th><th>Period</th><th>Status</th><th>Image</th><th>Marks</th><th>Result</th><th /></tr></thead>
            <tbody>{judging.map((c) => { const n = count(c.id); const r = res(c.id); return (
              <tr key={c.id} className="border-b border-rule">
                <td className="py-3 font-mono">{c.number}</td><td>{c.title ?? c.slug}</td><td className="font-mono text-[12px] uppercase">{c.status}</td>
                <td className="font-mono text-[12px]">{img(c.id) ? "✓" : <span className="text-signal">missing</span>}</td>
                <td><div className="flex items-center gap-2"><div className="h-2 w-20 bg-rule"><div className="h-2 bg-ink" style={{ width: `${(n / 5) * 100}%` }} /></div><span className="font-mono text-[12px]">{n} of 5</span></div></td>
                <td className="font-mono text-[12px] uppercase">{r?.status ?? "—"}</td>
                <td className="text-right"><Link href={`/admin/judging/${c.id}`} className="font-mono text-[11px] uppercase tracking-[0.08em] hover:underline">Open →</Link></td>
              </tr>); })}</tbody>
          </table>
        )}

        <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-3">Game images · other periods</h2>
        <p className="text-ink-muted mb-3 text-[14px]">Upload the ball-removed image (and the private answer image) ahead of closing.</p>
        <table className="w-full text-[14px]">
          <thead><tr className={th}><th className="py-2">N°</th><th>Period</th><th>Status</th><th>Image</th><th /></tr></thead>
          <tbody>{others.map((c) => { const g = img(c.id); return (
            <tr key={c.id} className="border-b border-rule">
              <td className="py-3 font-mono">{c.number}</td><td>{c.title ?? c.slug}</td><td className="font-mono text-[12px] uppercase">{c.status}</td>
              <td className="font-mono text-[12px]">{g ? `${g.width_px}×${g.height_px}${g.answer_image_path ? " + answer" : ""}` : <span className="text-ink-muted">none</span>}</td>
              <td className="text-right"><Link href={`/admin/judging/${c.id}`} className="font-mono text-[11px] uppercase tracking-[0.08em] hover:underline">Manage →</Link></td>
            </tr>); })}</tbody>
        </table>
      </main>
    </div>
  );
}
