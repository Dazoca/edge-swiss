import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { notifyResults, pushConfigured } from "@/lib/push/server";
import { revalidatePath } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, loadCompetition, loadResult } from "@/lib/admin/judging";
import { loadWinner } from "@/lib/admin/winners";
import { publishBlockers } from "@/lib/admin/winners-types";
/**
 * Publish a confirmed result: needs consent + >=1 photo + copy. Competition verifying -> published, results.published_at = now.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId } = (await req.json()) as { competitionId?: string };
    const db = supabaseService();
    const comp = competitionId ? await loadCompetition(db, competitionId) : null;
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (comp.status !== "verifying") return NextResponse.json({ error: `Competition is ${comp.status}; only verifying results can be published` }, { status: 409 });
    const result = (await loadResult(db, comp.id)) as Record<string, any> | null;
    if (!result || result.status !== "confirmed") return NextResponse.json({ error: "Result is not confirmed" }, { status: 409 });
    const w = await loadWinner(db, comp.id);
    if (!w) return NextResponse.json({ error: "Save the winner details first" }, { status: 409 });
    const m = publishBlockers({ consent: w.publicity_consent, photos: w.photos ?? [], headline: w.headline, story: w.story, displayName: w.display_name });
    if (m.length) return NextResponse.json({ error: `Missing: ${m.join(", ")}` }, { status: 409 });
    const now = new Date().toISOString();
    const { data: r2, error: e1 } = await db.from("results").update({ published_at: now }).eq("id", result.id).select("*").single();
    if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
    const { data: c2, error: e2 } = await db.from("competitions").update({ status: "published" }).eq("id", comp.id).eq("status", "verifying").select("*").maybeSingle();
    if (e2 || !c2) {
      await db.from("results").update({ published_at: result.published_at }).eq("id", result.id);
      return NextResponse.json({ error: e2?.message ?? "Competition changed state; try again" }, { status: 409 });
    }
    await audit(db, req, "result.publish", "result", result.id, { competition: comp, result }, { competition: c2, result: r2, winner: w });
    for (const p of ["/", "/winners", `/winners/${comp.slug}`]) revalidatePath(p);
    // Notify players of this round (results are exempt from the daily cap; deduped per round + player)
    let push: unknown = null;
    try { if (pushConfigured()) push = await notifyResults(db, { id: comp.id, slug: comp.slug, number: comp.number, title: comp.title }); }
    catch (pe) { push = { error: pe instanceof Error ? pe.message : String(pe) }; }
    return NextResponse.json({ ok: true, publishedAt: now, push });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
