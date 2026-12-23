import { ADMIN_COOKIE } from "@/lib/admin-auth";
import { supabaseService } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

/** Mirrors the browser's Supabase access token into an HttpOnly cookie so /admin pages can be checked server-side. */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "Sign in first." }, { status: 401 });
  const { data, error } = await supabaseService().auth.getUser(token);
  if (error || !data.user) return Response.json({ error: "Session expired." }, { status: 401 });
  let maxAge = 3600;
  try { maxAge = Math.max(60, JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp - Math.floor(Date.now() / 1000)); } catch {}
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": `${ADMIN_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}` },
  });
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json", "Set-Cookie": `${ADMIN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` },
  });
}
