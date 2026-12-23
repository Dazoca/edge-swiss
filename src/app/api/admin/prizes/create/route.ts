import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, snapshot, validate, type PrizeInput } from "@/lib/admin/prizes";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const v = validate((await req.json()) as PrizeInput);
    if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
    const db = supabaseService();
    const { data, error } = await db.from("prizes").insert(v.row).select("id, slug").single();
    if (error) return NextResponse.json({ error: error.code === "23505" ? "Slug already in use" : error.message }, { status: 400 });
    const after = await snapshot(db, data.id);
    await audit(db, req, "prize.create", data.id, null, after);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, id: data.id, slug: data.slug, prize: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
