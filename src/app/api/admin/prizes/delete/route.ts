import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, removeFiles, snapshot } from "@/lib/admin/prizes";

/**
 * Remove a prize.
 * - Not tied to any ticket, and every linked competition has no tickets/orders/results: hard delete
 *   (competition links, cart items and its photos in storage go with it).
 * - Otherwise: archive (archived_at). Archived prizes are hidden from the public site; history is kept.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { id } = (await req.json()) as { id?: string };
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const db = supabaseService();
    const before = await snapshot(db, id);
    if (!before) return NextResponse.json({ error: "Prize not found" }, { status: 404 });

    const compIds = ((before.competition_prizes ?? []) as { competition_id: string }[]).map((l) => l.competition_id);
    const own = await db.from("tickets").select("id", { count: "exact", head: true }).eq("prize_id", id);
    if (own.error) throw new Error(`tickets: ${own.error.message}`);
    let history = own.count ?? 0;
    if (compIds.length) {
      for (const t of ["tickets", "orders", "results", "judge_marks"]) {
        const { count, error } = await db.from(t).select("id", { count: "exact", head: true }).in("competition_id", compIds);
        if (error) throw new Error(`${t}: ${error.message}`);
        history += count ?? 0;
      }
    }

    if (history > 0) {
      const { error } = await db.from("prizes").update({ archived_at: new Date().toISOString() }).eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      const after = await snapshot(db, id);
      await audit(db, req, "prize.archive", id, before, after);
      revalidateTag("catalogue");
      return NextResponse.json({ ok: true, mode: "archived" });
    }

    for (const t of ["competition_prizes", "cart_items"]) {
      const { error } = await db.from(t).delete().eq("prize_id", id);
      if (error) return NextResponse.json({ error: `${t}: ${error.message}` }, { status: 400 });
    }
    const { error } = await db.from("prizes").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await removeFiles(db, (before.images ?? []) as string[]);
    await audit(db, req, "prize.delete", id, before, null);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, mode: "deleted" });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
