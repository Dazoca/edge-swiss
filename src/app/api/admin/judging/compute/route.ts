import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { OPEN_FOR_MARKS, audit, computeProvisional, loadCompetition } from "@/lib/admin/judging";

/**
 * Re-run the calculation (before the owner confirms): recompute the judged point and the full ranking
 * from the current marks and tickets and replace the provisional result.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId } = (await req.json()) as { competitionId?: string };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (!(OPEN_FOR_MARKS as readonly string[]).includes(comp.status)) return NextResponse.json({ error: `Competition is ${comp.status}` }, { status: 409 });
    const r = await computeProvisional(db, comp.id);
    await audit(db, req, "result.compute", "result", r.after?.id ?? null, r.before, r.after);
    return NextResponse.json({ ok: true, winner: r.outcome.winner, tieBreakStage: r.outcome.tieBreakStage });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
