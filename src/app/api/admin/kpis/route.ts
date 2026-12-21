import { NextResponse, type NextRequest } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { kpiBounds, loadKpis, parseKpiQuery } from "@/lib/admin/kpis";

export const dynamic = "force-dynamic";

// TODO(auth): admin auth deferred by owner.
export async function GET(req: NextRequest) {
  try {
    const q = parseKpiQuery(req.nextUrl.searchParams);
    const b = kpiBounds(q);
    return NextResponse.json({ query: q, bounds: { from: b.from.toISOString(), to: b.to.toISOString() }, data: await loadKpis(supabaseService(), q) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "KPI query failed" }, { status: 500 });
  }
}
