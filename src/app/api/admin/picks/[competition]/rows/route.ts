import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { loadCompetition } from "@/lib/admin/judging";
import { parseQuery, picksPage } from "@/lib/admin/picks";

export const dynamic = "force-dynamic";

/** One page of ticket picks. ?q=&player=&sort=&dir=&page=&size=  TODO(auth): gate before launch. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ competition: string }> }) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const db = supabaseService();
    const comp = await loadCompetition(db, (await params).competition);
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    return NextResponse.json(await picksPage(db, comp.id, parseQuery(req.nextUrl.searchParams)), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
