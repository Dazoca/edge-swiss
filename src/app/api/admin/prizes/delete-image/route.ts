import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { removeFiles, storagePath } from "@/lib/admin/prizes";

/**
 * Delete a freshly uploaded photo that was removed before saving. Photos already saved on a prize
 * are deleted by /update when the prize is saved without them, so this refuses any URL still in use.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { url } = (await req.json()) as { url?: string };
    if (!url || !storagePath(url)) return NextResponse.json({ error: "Not a prize-images URL" }, { status: 400 });
    const db = supabaseService();
    const { data, error } = await db.from("prizes").select("id").contains("images", JSON.stringify([url]));
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data.length) return NextResponse.json({ ok: true, kept: true });
    await removeFiles(db, [url]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
