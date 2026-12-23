import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseService } from "@/lib/supabase-server";
import { audit, loadCompetition, loadResult } from "@/lib/admin/judging";
import { WINNER_STATUSES, loadWinner, removeWinnerFiles, validateWinner } from "@/lib/admin/winners";
import { publishBlockers, type WinnerForm } from "@/lib/admin/winners-types";
/**
 * Save winner details (photos, copy, consent, verification + handover). Only for a confirmed result. A published result must stay publishable.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const body = (await req.json()) as Partial<WinnerForm> & { competitionId?: string };
    const db = supabaseService();
    const comp = body.competitionId ? await loadCompetition(db, body.competitionId) : null;
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (!(WINNER_STATUSES as readonly string[]).includes(comp.status)) return NextResponse.json({ error: `Competition is ${comp.status}; winners are edited once the result is confirmed` }, { status: 409 });
    const result = (await loadResult(db, comp.id)) as Record<string, any> | null;
    if (!result || result.status !== "confirmed") return NextResponse.json({ error: "Result is not confirmed" }, { status: 409 });
    const v = validateWinner(body);
    if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
    if (comp.status === "published") {
      const m = publishBlockers({ consent: !!v.row.publicity_consent, photos: v.row.photos as string[], headline: String(v.row.headline), story: String(v.row.story), displayName: String(v.row.display_name) });
      if (m.length) return NextResponse.json({ error: `Published result must keep: ${m.join(", ")} (unpublish first)` }, { status: 409 });
    }
    const before = await loadWinner(db, comp.id);
    const { data: t } = result.winning_ticket_id ? await db.from("tickets").select("id, user_id").eq("id", result.winning_ticket_id).maybeSingle() : { data: null };
    const row = {
      ...v.row,
      competition_id: comp.id, result_id: result.id, ticket_id: t?.id ?? null, user_id: t?.user_id ?? null, prize_id: result.prize_id ?? null,
      fulfilled_at: ["delivered", "cash_paid"].includes(String(v.row.fulfilment_status)) ? (before?.fulfilled_at ?? new Date().toISOString()) : null,
      updated_at: new Date().toISOString(),
    };
    const { data: after, error } = await db.from("winners").upsert(row, { onConflict: "competition_id" }).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const dropped = ((before?.photos as string[]) ?? []).filter((u) => !(v.row.photos as string[]).includes(u));
    await removeWinnerFiles(db, dropped);
    await audit(db, req, before ? "winner.update" : "winner.create", "winner", after.id, before, after);
    for (const p of ["/", "/winners", `/winners/${comp.slug}`]) revalidatePath(p);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
