import { supabaseService } from "@/lib/supabase-server";
import { notifyClosing, notifyDaily, pushConfigured } from "@/lib/push/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Vercel cron, 07:00 UTC = 09:00 SAST. Closing reminders first, then the daily challenge
 * (the 1-push-a-day cap means a player who got a closing reminder isn't also sent the daily).
 * Protected by CRON_SECRET (Vercel sends Authorization: Bearer <CRON_SECRET>). ?job=closing|daily runs one.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== "Bearer " + secret) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!pushConfigured()) return Response.json({ error: "Push not configured" }, { status: 500 });
  const job = new URL(req.url).searchParams.get("job");
  const db = supabaseService();
  const out: Record<string, unknown> = {};
  try {
    if (!job || job === "closing") out.closing = await notifyClosing(db);
    if (!job || job === "daily") out.daily = await notifyDaily(db);
    return Response.json({ ok: true, ...out }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e), ...out }, { status: 500 });
  }
}
