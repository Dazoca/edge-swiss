import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { audit } from "@/lib/admin/judging";
import { BAN_FOREVER, PII_KEYS, auditSnapshot, isUuid, loadUser, validateProfile } from "@/lib/admin/users";

/**
 * User management actions: suspend, reinstate, update, resend-link, anonymise. Every action is audit-logged (entity "user").
 * Admin only: gated by middleware.ts and requireAdmin().
 */
const ACTIONS = ["suspend", "reinstate", "update", "resend-link", "anonymise"] as const;
const err = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; action: string }> }) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { id, action } = await params;
    if (!isUuid(id)) return err("Bad user id", 400);
    if (!(ACTIONS as readonly string[]).includes(action)) return err("Unknown action", 404);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const db = supabaseService();
    const before = await loadUser(db, id);
    if (!before) return err("User not found", 404);
    if (before.anonymised_at && action !== "reinstate") return err("User is anonymised", 409);
    if (before.anonymised_at) return err("Anonymised users stay suspended", 409);

    if (action === "suspend") {
      const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
      if (reason.length < 3) return err("A reason is required", 400);
      if (before.suspended_at) return err("Already suspended", 409);
      const { data: after, error } = await db.from("users").update({ suspended_at: new Date().toISOString(), suspended_reason: reason }).eq("id", id).select("*").single();
      if (error) return err(error.message, 500);
      const { error: e2 } = await db.auth.admin.updateUserById(id, { ban_duration: BAN_FOREVER });
      if (e2) {
        await db.from("users").update({ suspended_at: null, suspended_reason: null }).eq("id", id);
        return err(`Auth ban failed: ${e2.message}`, 500);
      }
      await audit(db, req, "user.suspend", "user", id, auditSnapshot(before), { ...auditSnapshot(after), reason });
      return NextResponse.json({ ok: true });
    }

    if (action === "reinstate") {
      if (!before.suspended_at) return err("Not suspended", 409);
      const { error: e1 } = await db.auth.admin.updateUserById(id, { ban_duration: "none" });
      if (e1) return err(`Auth unban failed: ${e1.message}`, 500);
      const { data: after, error } = await db.from("users").update({ suspended_at: null, suspended_reason: null }).eq("id", id).select("*").single();
      if (error) return err(error.message, 500);
      await audit(db, req, "user.reinstate", "user", id, auditSnapshot(before), auditSnapshot(after));
      return NextResponse.json({ ok: true });
    }

    if (action === "update") {
      const v = validateProfile(body);
      if ("error" in v) return err(v.error, 400);
      const emailChanged = v.row.email !== String(before.email ?? "").toLowerCase();
      if (emailChanged) {
        const { error: e1 } = await db.auth.admin.updateUserById(id, { email: v.row.email, email_confirm: true });
        if (e1) return err(`Email change failed: ${e1.message}`, 409);
      }
      const { data: after, error } = await db.from("users").update(v.row).eq("id", id).select("*").single();
      if (error) {
        if (emailChanged) await db.auth.admin.updateUserById(id, { email: before.email, email_confirm: true });
        return err(error.code === "23505" ? "That email or phone belongs to another member" : error.message, 409);
      }
      await audit(db, req, "user.update", "user", id, auditSnapshot(before), auditSnapshot(after));
      return NextResponse.json({ ok: true });
    }

    if (action === "resend-link") {
      if (before.suspended_at) return err("Suspended members cannot sign in; reinstate first", 409);
      if (!before.email) return err("No email on file", 409);
      const origin = req.headers.get("origin") ?? new URL(req.url).origin;
      const { error } = await db.auth.signInWithOtp({ email: before.email, options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback` } });
      if (error) return err(error.status === 429 ? "Too many links sent; wait a minute" : error.message, error.status === 429 ? 429 : 500);
      await audit(db, req, "user.resend_link", "user", id, null, { email: before.email });
      return NextResponse.json({ ok: true });
    }

    // anonymise (POPIA erasure): scrub PII, keep tickets/orders/ledger rows, ban sign-in for good.
    if (body.confirm !== "ANONYMISE") return err('Type ANONYMISE to confirm', 400);
    const placeholder = `erased+${id}@anonymised.invalid`;
    const { error: e1 } = await db.auth.admin.updateUserById(id, { email: placeholder, email_confirm: true, phone: "", user_metadata: {}, ban_duration: BAN_FOREVER } as any);
    if (e1) return err(`Auth scrub failed: ${e1.message}`, 500);
    const now = new Date().toISOString();
    const { error: e2 } = await db.from("users").update({
      email: placeholder, phone: null, first_name: "", last_name: "", sa_id_hash: null, sa_id_encrypted: null, date_of_birth: null,
      instagram_user_id: null, instagram_handle: null, marketing_consent_at: null, publicity_consent: "undecided",
      suspended_at: before.suspended_at ?? now, suspended_reason: "Anonymised (POPIA erasure)", anonymised_at: now,
    }).eq("id", id);
    if (e2) return err(e2.message, 500);
    await db.from("cart_items").delete().eq("user_id", id);
    await db.from("verifications").update({ evidence_path: null }).eq("user_id", id);
    await db.from("winners").update({ display_name: "", town: "", publicity_consent: false }).eq("user_id", id);
    // Strip PII from this member's earlier audit snapshots; the action history itself stays.
    const { data: rows } = await db.from("audit_log").select("id, before, after").eq("entity", "user").eq("entity_id", id);
    const strip = (j: any) => (j && typeof j === "object" && !Array.isArray(j) ? Object.fromEntries(Object.entries(j).filter(([k]) => !PII_KEYS.includes(k) && k !== "reason")) : j);
    for (const r of rows ?? []) await db.from("audit_log").update({ before: strip(r.before), after: strip(r.after) }).eq("id", r.id);
    const { data: arows } = await db.from("admin_audit").select("id, payload").eq("target", "user:" + id);
    for (const r of arows ?? []) await db.from("admin_audit").update({ payload: strip(r.payload) }).eq("id", r.id);
    await audit(db, req, "user.anonymise", "user", id, null, { anonymised_at: now });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e instanceof Error ? e.message : e) }, { status: 500 });
  }
}
