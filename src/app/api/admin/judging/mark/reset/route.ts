import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { OPEN_FOR_MARKS, audit, loadCompetition, loadMarks, loadResult } from "@/lib/admin/judging";

/**
 * Reset one judge's mark (admin view). Any provisional result is discarded, since it depended on all 5 marks.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, slot } = (await req.json()) as { competitionId?: string; slot?: number };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (!(OPEN_FOR_MARKS as readonly string[]).includes(comp.status)) return NextResponse.json({ error: `Competition is ${comp.status}; marks are locked` }, { status: 409 });
    const result = await loadResult(db, comp.id);
    if (result?.status === "confirmed") return NextResponse.json({ error: "Result already confirmed" }, { status: 409 });
    const mark = (await loadMarks(db, comp.id)).find((m) => m.judge_slot === slot);
    if (!mark) return NextResponse.json({ error: "No mark in that slot" }, { status: 404 });
    const { error } = await db.from("judge_marks").delete().eq("id", mark.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await audit(db, req, "judge_mark.reset", "judge_mark", mark.id, mark, null);
    if (result) {
      await db.from("results").delete().eq("id", result.id).eq("status", "provisional");
      await audit(db, req, "result.discard", "result", result.id, result, null);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
