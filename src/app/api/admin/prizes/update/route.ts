import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, removeFiles, snapshot, validate, type PrizeInput } from "@/lib/admin/prizes";

// TODO(auth): no admin auth yet (deferred by owner). Gate this route before launch.
export async function POST(req: NextRequest) {
  try {
    const { id, ...input } = (await req.json()) as PrizeInput & { id?: string };
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const v = validate(input);
    if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
    const db = supabaseService();
    const before = await snapshot(db, id);
    if (!before) return NextResponse.json({ error: "Prize not found" }, { status: 404 });
    // Saving un-archives the prize (same as competitions).
    const { error } = await db.from("prizes").update({ ...v.row, archived_at: null }).eq("id", id);
    if (error) return NextResponse.json({ error: error.code === "23505" ? "Slug already in use" : error.message }, { status: 400 });
    // Photos dropped from the prize are deleted from storage too.
    const kept = new Set(v.row.images as string[]);
    await removeFiles(db, ((before.images ?? []) as string[]).filter((u) => !kept.has(u)));
    const after = await snapshot(db, id);
    await audit(db, req, "prize.update", id, before, after);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, slug: v.row.slug, prize: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
