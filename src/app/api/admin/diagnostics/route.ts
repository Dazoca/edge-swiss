import { requireAdmin } from "@/lib/admin-auth";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { runDiagnostics } from "@/lib/admin/diagnostics";

export const dynamic = "force-dynamic";

// TODO(auth): admin auth deferred by owner. Never returns env values, only presence.
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const sp = req.nextUrl.searchParams;
  const staleDays = Math.min(90, Math.max(0, Math.floor(Number(sp.get("days") ?? 3)) || 0)) || 3;
  return NextResponse.json(await runDiagnostics(supabaseService(), { staleDays, action: (sp.get("action") ?? "").slice(0, 100) }), { headers: { "Cache-Control": "no-store" } });
}
