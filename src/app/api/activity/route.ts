import { supabaseService } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

/** Public activity feed (real paid orders, daily highlights, milestones). Safe fields only, via public_activity(). */
export async function GET() {
  try {
    const { data, error } = await supabaseService().rpc("public_activity");
    if (error) throw error;
    return Response.json(data ?? { events: [] }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
  } catch {
    return Response.json({ events: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}
