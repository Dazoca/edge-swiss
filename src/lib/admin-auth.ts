import { cache } from "react";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseService } from "@/lib/supabase-server";

/** HttpOnly cookie holding the Supabase access token, set by /api/auth/admin-session for admin pages. */
export const ADMIN_COOKIE = "es_admin_at";

export type Admin = { id: string; email: string; role: string };
type Check = { admin: Admin } | { status: 401 | 404 };

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
const byRequest = new WeakMap<Request, Admin>();

function cookieValue(header: string | null, name: string) {
  for (const part of (header ?? "").split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return null;
}

export function tokenFrom(req: Request) {
  return req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || cookieValue(req.headers.get("cookie"), ADMIN_COOKIE);
}

/** Verifies a Supabase access token and the public.admins allowlist. 401 = not signed in, 404 = signed in but not an admin. */
export async function checkAdminToken(token: string | null | undefined): Promise<Check> {
  if (!token) return { status: 401 };
  const sb = supabaseService();
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return { status: 401 };
  const { data: row } = await sb.from("admins").select("user_id, email, role").eq("user_id", data.user.id).eq("role", "admin").maybeSingle();
  if (!row) return { status: 404 };
  return { admin: { id: data.user.id, email: data.user.email ?? row.email, role: row.role } };
}

/**
 * Gate for every /api/admin/* handler. Returns the admin, or a Response to return as-is.
 * Unauthenticated → 401, non-admin → 404, cross-site mutation → 403.
 */
export async function requireAdmin(req: Request): Promise<Admin | Response> {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) return Response.json({ error: "Forbidden" }, { status: 403, headers: NO_STORE });
  }
  const r = await checkAdminToken(tokenFrom(req));
  if ("status" in r) return Response.json({ error: r.status === 401 ? "Sign in first." : "Not found" }, { status: r.status, headers: NO_STORE });
  byRequest.set(req, r.admin);
  return r.admin;
}

export function adminFor(req: Request): Admin | null {
  return byRequest.get(req) ?? null;
}

/** For admin server components (layout). Memoised per request. */
export const currentAdmin = cache(async (): Promise<Admin | null> => {
  const jar = await cookies();
  const r = await checkAdminToken(jar.get(ADMIN_COOKIE)?.value);
  return "admin" in r ? r.admin : null;
});

function summary(payload: unknown) {
  if (payload == null) return null;
  try {
    const s = JSON.stringify(payload);
    return s.length <= 4000 ? JSON.parse(s) : { truncated: true, preview: s.slice(0, 4000) };
  } catch {
    return { unserialisable: true };
  }
}

/** Writes one row to public.admin_audit for the admin behind req. Never throws. */
export async function adminAudit(db: SupabaseClient, req: Request, action: string, target: string | null, payload: unknown) {
  const a = adminFor(req);
  const { error } = await db.from("admin_audit").insert({ admin_user_id: a?.id ?? null, admin_email: a?.email ?? null, action, target, payload: summary(payload) });
  if (error) console.error("admin_audit insert failed", error);
}
