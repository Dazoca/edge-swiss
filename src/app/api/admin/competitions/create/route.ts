import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, nextNumber, setPrizes, snapshot, validate, type CompetitionInput } from "@/lib/admin/competitions";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const input = (await req.json()) as CompetitionInput;
    const v = validate(input);
    if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
    if (v.row.status === "live") return NextResponse.json({ error: "Create the period first, then use “Set active” to make it live" }, { status: 400 });
    const db = supabaseService();
    const number = input.number?.trim() || (await nextNumber(db));
    const { data, error } = await db.from("competitions").insert({ ...v.row, number }).select("id").single();
    if (error) return NextResponse.json({ error: error.code === "23505" ? "Slug or number already in use" : error.message }, { status: 400 });
    try { await setPrizes(db, data.id, v.prizes); }
    catch (e) { await db.from("competitions").delete().eq("id", data.id); throw e; }
    const after = await snapshot(db, data.id);
    await audit(db, req, "competition.create", data.id, null, after);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, id: data.id, competition: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
