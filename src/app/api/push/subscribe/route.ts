import { requireMember, errorResponse, HttpError } from "@/lib/auth-server";

export const dynamic = "force-dynamic";
const H = { "Cache-Control": "no-store" };

type Body = { subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }; endpoint?: string };

export async function GET(req: Request) {
  try {
    const m = await requireMember(req);
    const { count } = await m.sb.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("user_id", m.id);
    return Response.json({ count: count ?? 0 }, { headers: H });
  } catch (e) { return errorResponse(e); }
}

export async function POST(req: Request) {
  try {
    const m = await requireMember(req);
    const b = (await req.json()) as Body;
    const s = b.subscription;
    if (!s?.endpoint || !/^https:\/\//.test(s.endpoint) || !s.keys?.p256dh || !s.keys?.auth) throw new HttpError(400, "Invalid subscription");
    const { error } = await m.sb.from("push_subscriptions").upsert(
      { user_id: m.id, endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth }, user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null },
      { onConflict: "endpoint" });
    if (error) throw new Error(error.message);
    return Response.json({ ok: true }, { headers: H });
  } catch (e) { return errorResponse(e); }
}

export async function DELETE(req: Request) {
  try {
    const m = await requireMember(req);
    const b = (await req.json().catch(() => ({}))) as Body;
    let q = m.sb.from("push_subscriptions").delete().eq("user_id", m.id);
    if (b.endpoint) q = q.eq("endpoint", b.endpoint);
    const { error } = await q;
    if (error) throw new Error(error.message);
    return Response.json({ ok: true }, { headers: H });
  } catch (e) { return errorResponse(e); }
}
