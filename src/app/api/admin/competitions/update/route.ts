import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, setPrizes, snapshot, validate, type CompetitionInput } from "@/lib/admin/competitions";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { id, ...input } = (await req.json()) as CompetitionInput & { id?: string };
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const v = validate(input);
    if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
    const db = supabaseService();
    const before = await snapshot(db, id);
    if (!before) return NextResponse.json({ error: "Competition period not found" }, { status: 404 });
    // Going live only happens through "Set active", which deactivates the other live period atomically.
    if (v.row.status === "live" && before.status !== "live") return NextResponse.json({ error: "Use “Set active” to make this period live" }, { status: 400 });
    const row: Record<string, unknown> = { ...v.row };
    if (input.number?.trim()) row.number = input.number.trim();
    // Saving a real status un-archives the competition.
    row.archived_at = null;
    const { error } = await db.from("competitions").update(row).eq("id", id);
    if (error) return NextResponse.json({ error: error.code === "23505" ? "Slug or number already in use" : error.message }, { status: 400 });
    await setPrizes(db, id, v.prizes);
    const after = await snapshot(db, id);
    await audit(db, req, "competition.update", id, before, after);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, competition: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
