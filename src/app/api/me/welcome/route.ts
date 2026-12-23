import { createClient } from "@supabase/supabase-js";
import { requireMember, errorResponse } from "@/lib/auth-server";
import { computeXp, levelFor, normTiers } from "@/lib/game";
import { pickWelcome } from "@/lib/notify/welcome";

export const dynamic = "force-dynamic";

/** Context-aware welcome-back message for the signed-in player (results > daily > closing > points > generic). */
export async function GET(req: Request) {
  try {
    const m = await requireMember(req);
    const { data: w, error } = await m.sb.rpc("welcome_data", { p_user: m.id });
    if (error || !w) throw new Error(error?.message ?? "No data");

    // Level + round streak: reuse the player's own RPCs (as the player, so auth.uid() resolves)
    let level: string | null = null, streak = 0;
    try {
      const token = req.headers.get("authorization")!.replace(/^Bearer\s+/i, "");
      const as = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false }, global: { headers: { Authorization: "Bearer " + token } } });
      const [g, r] = await Promise.all([as.rpc("my_game"), as.rpc("my_rewards")]);
      const raw = g.data as { level_tiers: unknown; practice_cap: number; practice_days: { day: string; n: number }[]; daily: { day: string; accuracy: number }[] } | null;
      const rw = r.data as { stats?: { streak?: number; rounds?: { judged: boolean; avg_accuracy: number | null }[] } } | null;
      streak = rw?.stats?.streak ?? 0;
      if (raw) {
        const xp = computeXp({ rounds: (rw?.stats?.rounds ?? []).map((x) => ({ judged: x.judged, avg_accuracy: x.avg_accuracy })), streak, practiceDays: raw.practice_days ?? [], practiceCap: raw.practice_cap, daily: raw.daily ?? [] } as Parameters<typeof computeXp>[0]);
        level = levelFor(xp.total, normTiers(raw.level_tiers)).name;
      }
    } catch { /* level is optional */ }

    const msg = pickWelcome({
      firstName: w.first_name, today: w.today, now: Date.now(), results: w.results, dailyAvailable: !!w.daily_available,
      dailyDays: w.daily_days ?? [], closing: w.closing, pointsExpiring: w.points_expiring ?? 0, pointsExpireAt: w.points_expire_at, level, streak,
    });
    const returning = Date.now() - Date.parse(w.created_at) > 2 * 3_600_000;
    return Response.json({ returning, message: msg }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { return errorResponse(e); }
}
