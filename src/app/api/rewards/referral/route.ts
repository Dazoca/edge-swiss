import { errorResponse, HttpError, requireMember } from "@/lib/auth-server";
import { referralAllowed } from "@/lib/rewards";

export const dynamic = "force-dynamic";

/**
 * Attach a referral code (from the edge_ref cookie set by ?ref=CODE) to the signed-in member.
 * Only once, only for members who haven't paid for anything yet and signed up recently, never self / same email.
 * Points are credited later by the DB when the referred member's FIRST paid order completes.
 */
export async function POST(req: Request) {
  try {
    const me = await requireMember(req);
    const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
    const code = String(body?.code ?? "").trim().toUpperCase();
    if (!/^[A-Z0-9]{4,16}$/.test(code)) throw new HttpError(400, "Bad referral code.");
    const { data: self } = await me.sb.from("users").select("id, email, created_at, referred_by_user_id").eq("id", me.id).maybeSingle();
    if (!self) throw new HttpError(404, "Account not found.");
    const { data: ref } = await me.sb.from("users").select("id, email").eq("referral_code", code).maybeSingle();
    const { count } = await me.sb.from("orders").select("id", { count: "exact", head: true }).eq("user_id", me.id).in("status", ["paid", "refunded"]);
    const fresh = Date.now() - new Date(self.created_at).getTime() < 7 * 24 * 3600 * 1000;
    const ok = referralAllowed({
      referrerId: ref?.id ?? null, referredId: me.id, referrerEmail: ref?.email ?? "", referredEmail: self.email ?? "",
      alreadyReferred: !!self.referred_by_user_id, referredPaidOrdersBefore: count ?? 0,
    });
    if (!ok.ok || !fresh) return Response.json({ attached: false, reason: ok.reason ?? "Account too old" });
    const { error } = await me.sb.from("users").update({ referred_by_user_id: ref!.id }).eq("id", me.id).is("referred_by_user_id", null);
    if (error) throw new HttpError(500, error.message);
    return Response.json({ attached: true });
  } catch (e) {
    return errorResponse(e);
  }
}
