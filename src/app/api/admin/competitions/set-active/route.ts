import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, setActive, snapshot } from "@/lib/admin/competitions";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
/** Make one competition period live; the previously live one becomes closed (or scheduled). Atomic. */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { id, others } = (await req.json()) as { id?: string; others?: "closed" | "scheduled" };
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const db = supabaseService();
    const before = await snapshot(db, id);
    if (!before) return NextResponse.json({ error: "Competition period not found" }, { status: 404 });
    const res = await setActive(db, id, others === "scheduled" ? "scheduled" : "closed");
    const after = await snapshot(db, id);
    await audit(db, req, "competition.set_active", id, before, { ...after, deactivated: res.deactivated, others_now: res.others_now });
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 400 });
  }
}
