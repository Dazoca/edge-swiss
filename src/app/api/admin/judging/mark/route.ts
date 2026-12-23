import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { JUDGES_PER_COMPETITION } from "@/lib/judging";
import { OPEN_FOR_MARKS, audit, computeProvisional, loadCompetition, loadGameImage, loadMarks } from "@/lib/admin/judging";

/**
 * A judge places their one mark (slot 1-5 + name; no judge accounts yet). The response never contains other
 * judges' marks. When the 5th mark lands, the provisional result is computed automatically.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, slot, name, x, y } = (await req.json()) as { competitionId?: string; slot?: number; name?: string; x?: number; y?: number };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (!(OPEN_FOR_MARKS as readonly string[]).includes(comp.status)) return NextResponse.json({ error: `Competition is ${comp.status}; marks are only accepted while closed or judging` }, { status: 409 });
    const img = await loadGameImage(db, comp.id);
    if (!img) return NextResponse.json({ error: "No game image uploaded yet" }, { status: 409 });
    if (!Number.isInteger(slot) || slot! < 1 || slot! > JUDGES_PER_COMPETITION) return NextResponse.json({ error: "Judge slot must be 1-5" }, { status: 400 });
    const judgeName = (name ?? "").trim();
    if (judgeName.length < 2 || judgeName.length > 80) return NextResponse.json({ error: "Enter the judge's name" }, { status: 400 });
    if (!Number.isInteger(x) || !Number.isInteger(y) || x! < 0 || y! < 0 || x! > img.width_px || y! > img.height_px) return NextResponse.json({ error: "Mark is outside the image" }, { status: 400 });

    const { data: row, error } = await db.from("judge_marks").insert({ competition_id: comp.id, judge_slot: slot, judge_name: judgeName, x, y }).select("*").single();
    if (error) {
      if (error.code === "23505") return NextResponse.json({ error: `Judge slot ${slot} has already marked` }, { status: 409 });
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await audit(db, req, "judge_mark.create", "judge_mark", row.id, null, row);
    if (comp.status === "closed") {
      await db.from("competitions").update({ status: "judging" }).eq("id", comp.id).eq("status", "closed");
      await audit(db, req, "competition.status", "competition", comp.id, { status: "closed" }, { status: "judging", reason: "first judge mark" });
    }
    const count = (await loadMarks(db, comp.id)).length;
    let computed = false;
    if (count === JUDGES_PER_COMPETITION) {
      const r = await computeProvisional(db, comp.id);
      await audit(db, req, "result.compute", "result", r.after?.id ?? null, r.before, r.after);
      computed = true;
    }
    return NextResponse.json({ ok: true, slot, count, computed });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
