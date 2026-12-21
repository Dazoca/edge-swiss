import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, setPrizes, snapshot, validate, type CompetitionInput } from "@/lib/admin/competitions";

// TODO(auth): no admin auth yet (deferred by owner). Gate this route before launch.
export async function POST(req: NextRequest) {
  try {
    const { id, ...input } = (await req.json()) as CompetitionInput & { id?: string };
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const v = validate(input);
    if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
    const db = supabaseService();
    const before = await snapshot(db, id);
    if (!before) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    const row: Record<string, unknown> = { ...v.row };
    if (input.number?.trim()) row.number = input.number.trim();
    // Saving a real status un-archives the competition.
    row.archived_at = null;
    const { error } = await db.from("competitions").update(row).eq("id", id);
    if (error) return NextResponse.json({ error: error.code === "23505" ? "Slug or number already in use" : error.message }, { status: 400 });
    await setPrizes(db, id, v.prizeIds, v.row.ticket_price_cents as number);
    const after = await snapshot(db, id);
    await audit(db, req, "competition.update", id, before, after);
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, competition: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
