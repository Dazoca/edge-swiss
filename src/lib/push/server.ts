import webpush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";
import { capAllows, dedupeKey, isDeadSubscription, isResponsibleCopy, sastDay, type PushKind } from "@/lib/push/rules";

export type PushPayload = { title: string; body: string; url: string; tag?: string };
export type SendSummary = { users: number; sent: number; skipped: number; noSubscription: number; failed: number; removed: number; statuses: number[] };

let configured = false;
export function pushConfigured(): boolean {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  if (!configured) {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:dario@millicrowd.com", pub, priv);
    configured = true;
  }
  return true;
}

type Sub = { id: string; endpoint: string; keys: { p256dh: string; auth: string } };

/** Send to every subscription of one user. Deletes 404/410 subscriptions. */
export async function sendToSubs(db: SupabaseClient, subs: Sub[], payload: PushPayload) {
  const statuses: number[] = [];
  let delivered = 0, removed = 0;
  for (const s of subs) {
    try {
      const r = await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), { TTL: 60 * 60 * 24, urgency: "normal" });
      statuses.push(r.statusCode);
      delivered++;
      await db.from("push_subscriptions").update({ last_used: new Date().toISOString() }).eq("id", s.id);
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      statuses.push(code ?? 0);
      if (isDeadSubscription(code)) {
        await db.from("push_subscriptions").delete().eq("id", s.id);
        removed++;
      }
    }
  }
  return { delivered, removed, statuses };
}

/**
 * Notify a set of users. Each (kind, ref, user) is claimed in notification_log first (unique dedupe_key),
 * so the same notice is never sent twice even if a cron or publish runs again. Daily cap: 1/day except results.
 */
export async function notifyUsers(db: SupabaseClient, userIds: string[], kind: PushKind, ref: string, payload: PushPayload, competitionId: string | null = null): Promise<SendSummary> {
  const sum: SendSummary = { users: 0, sent: 0, skipped: 0, noSubscription: 0, failed: 0, removed: 0, statuses: [] };
  if (!pushConfigured()) throw new Error("Web push is not configured (VAPID keys missing)");
  if (!isResponsibleCopy(payload.title, payload.body)) throw new Error("Push copy failed the responsible-play check");
  const ids = [...new Set(userIds)];
  if (!ids.length) return sum;
  const today = sastDay();

  const { data: subRows } = await db.from("push_subscriptions").select("id, user_id, endpoint, keys").in("user_id", ids);
  const subsBy = new Map<string, Sub[]>();
  for (const r of subRows ?? []) subsBy.set(r.user_id, [...(subsBy.get(r.user_id) ?? []), r as unknown as Sub]);

  const { data: todays } = await db.from("notification_log").select("user_id, kind").in("user_id", ids).eq("day", today).eq("status", "sent");
  const sentToday = new Map<string, PushKind[]>();
  for (const r of todays ?? []) sentToday.set(r.user_id, [...(sentToday.get(r.user_id) ?? []), r.kind as PushKind]);

  for (const uid of ids) {
    sum.users++;
    const subs = subsBy.get(uid) ?? [];
    if (!subs.length) { sum.noSubscription++; continue; } // don't burn the dedupe key: they may subscribe later
    if (!capAllows(kind, sentToday.get(uid) ?? [])) { sum.skipped++; continue; }
    const key = dedupeKey(kind, uid, ref);
    const { data: claimed } = await db.from("notification_log")
      .upsert({ user_id: uid, kind, dedupe_key: key, competition_id: competitionId, title: payload.title, url: payload.url, day: today }, { onConflict: "dedupe_key", ignoreDuplicates: true })
      .select("id");
    if (!claimed?.length) { sum.skipped++; continue; } // already sent
    const r = await sendToSubs(db, subs, { ...payload, tag: payload.tag ?? kind + ":" + ref });
    sum.statuses.push(...r.statuses);
    sum.removed += r.removed;
    if (r.delivered > 0) { sum.sent++; sentToday.set(uid, [...(sentToday.get(uid) ?? []), kind]); }
    else sum.failed++;
    await db.from("notification_log").update({ status: r.delivered > 0 ? "sent" : "failed", delivered: r.delivered }).eq("dedupe_key", key);
  }
  return sum;
}

function roundLabel(c: { number: string | number; title?: string | null }) {
  return c.title?.trim() ? c.title.trim() : "Round " + c.number;
}

/** (a) Results published: everyone with a ticket in the round. */
export async function notifyResults(db: SupabaseClient, comp: { id: string; slug: string; number: string | number; title?: string | null }) {
  const { data } = await db.from("tickets").select("user_id").eq("competition_id", comp.id).eq("voided", false);
  return notifyUsers(db, (data ?? []).map((r) => r.user_id as string), "results", comp.id,
    { title: "Results are out: " + roundLabel(comp), body: "See how close your pick was.", url: "/winners/" + comp.slug }, comp.id);
}

/** (c) Rounds closing within the next 24h: players with entries in them. */
export async function notifyClosing(db: SupabaseClient) {
  const now = new Date();
  const { data: comps } = await db.from("competitions").select("id, slug, number, title, closes_at").eq("status", "live")
    .gt("closes_at", now.toISOString()).lte("closes_at", new Date(now.getTime() + 24 * 3_600_000).toISOString());
  const out: Record<string, SendSummary> = {};
  for (const c of comps ?? []) {
    const { data } = await db.from("tickets").select("user_id").eq("competition_id", c.id).eq("voided", false);
    out[c.slug] = await notifyUsers(db, (data ?? []).map((r) => r.user_id as string), "closing", c.id,
      { title: roundLabel(c) + " closes within 24 hours", body: "Your entry is in. We'll let you know when results are out.", url: "/play/" + c.slug }, c.id);
  }
  return out;
}

/** (b) Daily challenge ready: subscribed players who haven't played today. */
export async function notifyDaily(db: SupabaseClient) {
  const today = sastDay();
  const { data: round } = await db.rpc("game_daily_round", { p_day: today });
  if (!round || (Array.isArray(round) && !round.length)) return { skipped: "no daily round today" };
  const { data: subs } = await db.from("push_subscriptions").select("user_id");
  const ids = [...new Set((subs ?? []).map((s) => s.user_id as string))];
  if (!ids.length) return { users: 0 };
  const { data: played } = await db.from("daily_plays").select("user_id").eq("day", today).in("user_id", ids);
  const done = new Set((played ?? []).map((p) => p.user_id as string));
  const { data: ok } = await db.from("users").select("id").in("id", ids.filter((i) => !done.has(i))).eq("is_excluded", false).is("suspended_at", null).is("anonymised_at", null);
  return notifyUsers(db, (ok ?? []).map((u) => u.id as string), "daily", today,
    { title: "Today's daily challenge is ready", body: "One free pick. How close can you get?", url: "/free-play#daily" });
}
