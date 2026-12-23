import { requireAdmin } from "@/lib/admin-auth";
import { audit } from "@/lib/admin/judging";
import { supabaseService as createServiceClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

/** Per-user ledger: ?email= or ?userId= */
export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const u = new URL(req.url);
  const sb = createServiceClient();
  let q = sb.from("users").select("id, email, first_name, last_name, referral_code, referred_by_user_id");
  const email = u.searchParams.get("email")?.trim().toLowerCase();
  const id = u.searchParams.get("userId");
  if (id) q = q.eq("id", id); else if (email) q = q.ilike("email", email); else return Response.json({ error: "email or userId" }, { status: 400 });
  const { data: user } = await q.maybeSingle();
  if (!user) return Response.json({ error: "No member with that email." }, { status: 404 });
  const { data: rows } = await sb.from("points_ledger").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(200);
  const balance = (rows ?? []).reduce((s, r) => s + (r.delta as number), 0);
  return Response.json({ user, balance, rows: rows ?? [] });
}

/** Manual adjustment with a note: { userId, delta, note } */
export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const b = (await req.json().catch(() => null)) as { userId?: string; delta?: number; note?: string } | null;
  const delta = Number(b?.delta);
  const note = String(b?.note ?? "").trim();
  if (!b?.userId || !Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 1_000_000) return Response.json({ error: "Enter a whole, non-zero number of points." }, { status: 400 });
  if (note.length < 3) return Response.json({ error: "Add a note explaining the adjustment." }, { status: 400 });
  const sb = createServiceClient();
  const { data: s } = await sb.from("rewards_settings").select("expiry_months").eq("id", true).maybeSingle();
  const exp = new Date(); exp.setMonth(exp.getMonth() + (s?.expiry_months ?? 12));
  const { error } = await sb.from("points_ledger").insert({ user_id: b.userId, delta, reason: "admin_adjust", note, expires_at: delta > 0 ? exp.toISOString() : null });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  await audit(sb, req, "rewards.adjust", "user", b.userId, null, { delta, note }).catch(() => null);
  return Response.json({ ok: true });
}
