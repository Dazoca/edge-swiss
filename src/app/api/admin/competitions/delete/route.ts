import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, snapshot } from "@/lib/admin/competitions";

/**
 * Remove a competition.
 * - No tickets and no orders/results/judge marks: hard delete (prize links, cart items and game images go with it).
 * - Otherwise: archive (status 'archived' + archived_at). Tickets are never deleted.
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
    if (!before) return NextResponse.json({ error: "Competition not found" }, { status: 404 });

    const counts = await Promise.all(["tickets", "orders", "results", "judge_marks"].map(async (t) => {
      const { count, error } = await db.from(t).select("id", { count: "exact", head: true }).eq("competition_id", id);
      if (error) throw new Error(`${t}: ${error.message}`);
      return count ?? 0;
    }));
    const hasHistory = counts.some((n) => n > 0);

    if (hasHistory) {
      const { error } = await db.from("competitions").update({ status: "archived", archived_at: new Date().toISOString() }).eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      const after = await snapshot(db, id);
      await audit(db, req, "competition.archive", id, before, after);
      revalidateTag("catalogue");
      return NextResponse.json({ ok: true, mode: "archived", tickets: counts[0] });
    }

    for (const t of ["competition_prizes", "cart_items", "game_images"]) {
      const { error } = await db.from(t).delete().eq("competition_id", id);
      if (error) return NextResponse.json({ error: `${t}: ${error.message}` }, { status: 400 });
    }
    const { error } = await db.from("competitions").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await audit(db, req, "competition.delete", id, before, null);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, mode: "deleted" });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
