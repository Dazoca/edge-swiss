import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { audit, loadCompetition } from "@/lib/admin/judging";
import { CSV_HEADER, allPicks, csvLine } from "@/lib/admin/picks";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Streamed CSV of every pick (incl. voided) with distance/rank once a result exists.
 * Each export is written to audit_log. TODO(auth): gate before launch; personal data (emails).
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ competition: string }> }) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const db = supabaseService();
  const comp = await loadCompetition(db, (await params).competition);
  if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
  const prize = /^[0-9a-f-]{36}$/i.test(req.nextUrl.searchParams.get("prize") ?? "") ? req.nextUrl.searchParams.get("prize")! : undefined;
  const { count } = await db.from("tickets").select("id", { count: "exact", head: true }).eq("competition_id", comp.id);
  await audit(db, req, "picks.export", "competition", comp.id, null, { number: comp.number, rows: count ?? 0, format: "csv", prize: prize ?? "all" });

  const enc = new TextEncoder();
  const it = allPicks(db, comp.id, 1000, prize);
  let started = false;
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        if (!started) { started = true; controller.enqueue(enc.encode(CSV_HEADER)); return; }
        let chunk = "";
        for (let i = 0; i < 1000; i++) {
          const n = await it.next();
          if (n.done) { if (chunk) controller.enqueue(enc.encode(chunk)); controller.close(); return; }
          chunk += csvLine(n.value);
        }
        controller.enqueue(enc.encode(chunk));
      } catch (err) {
        controller.error(err);
      }
    },
  });
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="picks-${comp.number}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
