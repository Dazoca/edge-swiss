import { supabaseService } from "@/lib/supabase-server";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** The signed-in member behind a request (Authorization: Bearer <supabase access token>). */
export async function requireMember(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new HttpError(401, "Sign in first.");
  const sb = supabaseService();
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Session expired. Sign in again.");
  if (!data.user.email_confirmed_at) throw new HttpError(403, "Confirm your email first.");
  const { data: row } = await sb.from("users").select("id, email, suspended_at, is_excluded, anonymised_at").eq("id", data.user.id).maybeSingle();
  if (!row) throw new HttpError(403, "Finish your profile first.");
  if (row.suspended_at || row.is_excluded || row.anonymised_at) throw new HttpError(403, "This account cannot play.");
  return { id: row.id as string, email: row.email as string, sb };
}

export function errorResponse(e: unknown) {
  const status = e instanceof HttpError ? e.status : 500;
  const msg = e instanceof Error ? e.message : "Something went wrong";
  return Response.json({ error: msg }, { status, headers: { "Cache-Control": "no-store" } });
}
