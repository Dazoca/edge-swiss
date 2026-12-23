import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit } from "@/lib/admin/competitions";
import { parseTiers, toDbTiers, type DiscountTier } from "@/lib/discount";

// TODO(auth): no admin auth yet (deferred by owner), same as the other admin routes. Gate before launch.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { id, tiers } = (await req.json()) as { id?: string; tiers?: DiscountTier[] };
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    if (!Array.isArray(tiers) || tiers.length > 10) return NextResponse.json({ error: "Up to 10 tiers" }, { status: 400 });
    for (const t of tiers) {
      if (!Number.isInteger(t.minQty) || t.minQty < 2 || t.minQty > 500) return NextResponse.json({ error: "Min tickets must be a whole number from 2 to 500" }, { status: 400 });
      if (!(typeof t.percent === "number" && t.percent > 0 && t.percent <= 50)) return NextResponse.json({ error: "Percent must be above 0 and at most 50" }, { status: 400 });
    }
    const clean = parseTiers(toDbTiers(tiers.map((t) => ({ minQty: t.minQty, percent: Math.round(t.percent * 100) / 100, enabled: t.enabled !== false }))));
    const on = clean.filter((t) => t.enabled).map((t) => t.minQty);
    if (new Set(on).size !== on.length) return NextResponse.json({ error: "Two enabled tiers share the same min tickets" }, { status: 400 });
    const db = supabaseService();
    const { data: before, error: e1 } = await db.from("competitions").select("discount_tiers").eq("id", id).maybeSingle();
    if (e1) return NextResponse.json({ error: e1.message }, { status: 400 });
    if (!before) return NextResponse.json({ error: "Competition period not found" }, { status: 404 });
    const { error } = await db.from("competitions").update({ discount_tiers: toDbTiers(clean) }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await audit(db, req, "competition.discount_tiers", id, before, { discount_tiers: toDbTiers(clean) });
    revalidateTag("catalogue");
    return NextResponse.json({ ok: true, tiers: clean });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
