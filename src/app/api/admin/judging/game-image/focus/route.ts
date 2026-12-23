import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { audit, loadCompetition, loadGameImage } from "@/lib/admin/judging";

/**
 * Optional mobile focus point (master image px): where the portrait 4:5 mobile game window opens.
 * Purely presentational — it never changes picks or the image. Send x/y = null to clear.
 * TODO(auth): no admin auth yet (deferred by owner), same as the other judging routes.
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, x, y } = (await req.json()) as { competitionId?: string; x?: number | null; y?: number | null };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    const before = await loadGameImage(db, comp.id);
    if (!before) return NextResponse.json({ error: "Upload the ball-removed image first" }, { status: 400 });
    const clear = x == null || y == null;
    if (!clear && (!Number.isInteger(x) || !Number.isInteger(y) || x! < 0 || y! < 0 || x! >= before.width_px || y! >= before.height_px)) {
      return NextResponse.json({ error: `Focus must be whole pixels inside 0–${before.width_px - 1} × 0–${before.height_px - 1}` }, { status: 400 });
    }
    const patch = clear ? { mobile_focus_x: null, mobile_focus_y: null } : { mobile_focus_x: x, mobile_focus_y: y };
    const { error } = await db.from("game_images").update(patch).eq("id", before.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const after = await loadGameImage(db, comp.id);
    await audit(db, req, "game_image.mobile_focus", "game_image", before.id, before, after);
    return NextResponse.json({ ok: true, gameImage: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
