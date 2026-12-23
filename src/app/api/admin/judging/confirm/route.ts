import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { ANSWER_BUCKET, audit, loadCompetition, loadGameImage, loadResult, resultRow, runJudging, sha256Hex } from "@/lib/admin/judging";
import { rankingCsv } from "@/lib/judging";

/**
 * The owner confirms the provisional winner. The ranking is recomputed from scratch and must still name the
 * ticket the owner saw; the full ranking CSV is stored (private bucket) with its SHA-256; the result becomes
 * 'confirmed' (still unpublished: published_at stays null) and the competition moves judging -> verifying
 * (BUILD_SPEC §8.7: winner verification comes before publication).
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, ticketId } = (await req.json()) as { competitionId?: string; ticketId?: string };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (comp.status !== "judging") return NextResponse.json({ error: `Competition is ${comp.status}; only a competition in judging can be confirmed` }, { status: 409 });
    const before = await loadResult(db, comp.id);
    if (!before) return NextResponse.json({ error: "No provisional result yet" }, { status: 409 });
    if (before.status === "confirmed") return NextResponse.json({ error: "Already confirmed" }, { status: 409 });

    const outcome = await runJudging(db, comp.id);
    if (!outcome.winner) return NextResponse.json({ error: "No valid tickets: nothing to confirm" }, { status: 409 });
    if (outcome.needsPanelVote) return NextResponse.json({ error: "Tie not resolved by the next-best pick: a panel vote (tie-break stage 2) is required before confirming" }, { status: 409 });
    if (outcome.winner.id !== ticketId) return NextResponse.json({ error: "The ranking changed since this page loaded. Re-run and review before confirming." }, { status: 409 });

    const csv = rankingCsv(outcome);
    const csvBuf = new TextEncoder().encode(csv);
    const sha = await sha256Hex(csvBuf.buffer as ArrayBuffer);
    const csvPath = `rankings/${comp.id}/${new Date().toISOString().replace(/[:.]/g, "-")}.csv`;
    const up = await db.storage.from(ANSWER_BUCKET).upload(csvPath, csvBuf, { contentType: "text/csv", upsert: false });
    if (up.error) return NextResponse.json({ error: `Could not store ranking snapshot: ${up.error.message}` }, { status: 500 });

    const now = new Date().toISOString();
    const row = { ...resultRow(comp.id, outcome), status: "confirmed", confirmed_at: now, confirmed_by: "owner", ranking_snapshot_path: csvPath, ranking_sha256: sha };
    const { error } = await db.from("results").update(row).eq("id", before.id).eq("status", "provisional");
    if (error) { await db.storage.from(ANSWER_BUCKET).remove([csvPath]); return NextResponse.json({ error: error.message }, { status: 500 }); }
    const after = await loadResult(db, comp.id);
    await audit(db, req, "result.confirm", "result", before.id, before, after);

    const img = await loadGameImage(db, comp.id);
    if (img) {
      await db.from("game_images").update({ judges_x: Math.round(outcome.judged.x), judges_y: Math.round(outcome.judged.y) }).eq("id", img.id);
      await audit(db, req, "game_image.judged_point", "game_image", img.id, { judges_x: img.judges_x, judges_y: img.judges_y }, { judges_x: Math.round(outcome.judged.x), judges_y: Math.round(outcome.judged.y) });
    }
    await db.from("competitions").update({ status: "verifying" }).eq("id", comp.id).eq("status", "judging");
    await audit(db, req, "competition.status", "competition", comp.id, { status: "judging" }, { status: "verifying", reason: "winner confirmed by owner", winning_ticket_id: outcome.winner.id, prize_id: outcome.winner.prizeId ?? null });
    return NextResponse.json({ ok: true, result: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
