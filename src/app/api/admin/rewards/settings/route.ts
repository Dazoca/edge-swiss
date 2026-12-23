import { requireAdmin } from "@/lib/admin-auth";
import { supabaseService as createServiceClient } from "@/lib/supabase-server";
import { audit } from "@/lib/admin/judging";
import { fromDb, toDb, validateSettings, type RewardsSettings } from "@/lib/rewards";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const sb = createServiceClient();
  const { data, error } = await sb.from("rewards_settings").select("*").eq("id", true).maybeSingle();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ settings: fromDb(data) });
}

export async function PUT(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const body = (await req.json().catch(() => null)) as { settings?: RewardsSettings } | null;
  if (!body?.settings) return Response.json({ error: "Missing settings" }, { status: 400 });
  const s = fromDb(toDb(body.settings));
  const bad = validateSettings(s);
  if (bad) return Response.json({ error: bad }, { status: 400 });
  const sb = createServiceClient();
  const { data: before } = await sb.from("rewards_settings").select("*").eq("id", true).maybeSingle();
  const { error } = await sb.from("rewards_settings").update({ ...toDb(s), updated_at: new Date().toISOString() }).eq("id", true);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  await audit(sb, req, "rewards.settings", "rewards_settings", null, before, toDb(s)).catch(() => null);
  return Response.json({ settings: s });
}
