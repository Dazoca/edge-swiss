import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { removeWinnerFiles, winnerStoragePath } from "@/lib/admin/winners";
/**
 * Delete an unsaved winner photo. Refuses URLs still saved on a winner (those are removed by /save).
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { url } = (await req.json()) as { url?: string };
    if (!url || !winnerStoragePath(url)) return NextResponse.json({ error: "Not a winner-images URL" }, { status: 400 });
    const db = supabaseService();
    const { data, error } = await db.from("winners").select("id").contains("photos", JSON.stringify([url]));
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data.length) return NextResponse.json({ ok: true, kept: true });
    await removeWinnerFiles(db, [url]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
