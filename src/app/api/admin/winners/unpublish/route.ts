import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, loadCompetition, loadResult } from "@/lib/admin/judging";
/**
 * Unpublish: competition published -> verifying, results.published_at = null. The result disappears from the public site.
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
    if (comp.status !== "published") return NextResponse.json({ error: `Competition is ${comp.status}, not published` }, { status: 409 });
    const result = (await loadResult(db, comp.id)) as Record<string, any> | null;
    if (!result) return NextResponse.json({ error: "No result" }, { status: 409 });
    const { data: r2, error: e1 } = await db.from("results").update({ published_at: null }).eq("id", result.id).select("*").single();
    if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
    const { data: c2, error: e2 } = await db.from("competitions").update({ status: "verifying" }).eq("id", comp.id).select("*").single();
    if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });
    await audit(db, req, "result.unpublish", "result", result.id, { competition: comp, result }, { competition: c2, result: r2 });
    for (const p of ["/", "/winners", `/winners/${comp.slug}`]) revalidatePath(p);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
