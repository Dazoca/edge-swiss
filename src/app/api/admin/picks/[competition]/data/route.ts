import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { picksData } from "@/lib/admin/picks";

export const dynamic = "force-dynamic";

/** Heat map + summary data: stats, density grid, points, judged point, judge marks. TODO(auth): gate before launch. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ competition: string }> }) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const data = await picksData(supabaseService(), (await params).competition);
    if (!data) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
