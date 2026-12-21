import type { SupabaseClient } from "@supabase/supabase-js";

export const USER_SORTS = ["created", "name", "email", "tickets"] as const;
export const USER_PAGE_SIZES = [25, 50, 100] as const;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const YN = (v: string | null) => (v === "yes" || v === "no" ? v : "");
const DATE = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");

export type UserQuery = { q: string; verified: string; suspended: string; tickets: string; from: string; to: string; sort: (typeof USER_SORTS)[number]; dir: "asc" | "desc"; page: number; size: number };
export type UserRow = { id: string; email: string | null; phone: string | null; first_name: string; last_name: string; created_at: string; suspended_at: string | null; anonymised_at: string | null; verified: boolean; tickets: number };
export type UserCounts = { total: number; verified: number; suspended: number; last7: number };

export const isUuid = (s: unknown): s is string => typeof s === "string" && UUID.test(s);

export function parseUserQuery(sp: URLSearchParams): UserQuery {
  const sort = (USER_SORTS as readonly string[]).includes(sp.get("sort") ?? "") ? (sp.get("sort") as UserQuery["sort"]) : "created";
  const size = Number(sp.get("size"));
  return {
    q: (sp.get("q") ?? "").trim().slice(0, 200),
    verified: YN(sp.get("verified")), suspended: YN(sp.get("suspended")), tickets: YN(sp.get("tickets")),
    from: DATE(sp.get("from")), to: DATE(sp.get("to")),
    sort, dir: sp.get("dir") === "asc" ? "asc" : "desc",
    page: Math.max(1, Math.floor(Number(sp.get("page")) || 1)),
    size: (USER_PAGE_SIZES as readonly number[]).includes(size) ? size : 50,
  };
}

export function userQueryString(q: UserQuery, patch: Partial<UserQuery> = {}) {
  const m = { ...q, ...patch };
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(m)) {
    if (v === "" || v === undefined) continue;
    if ((k === "page" && v === 1) || (k === "size" && v === 50) || (k === "sort" && v === "created") || (k === "dir" && v === "desc")) continue;
    sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export async function listUsers(db: SupabaseClient, q: UserQuery) {
  const { data, error } = await db.rpc("admin_users", {
    p_q: q.q.replace(/[%_\\]/g, (c) => "\\" + c), p_verified: q.verified, p_suspended: q.suspended, p_tickets: q.tickets,
    p_from: q.from || null, p_to: q.to || null, p_sort: q.sort, p_dir: q.dir, p_limit: q.size, p_offset: (q.page - 1) * q.size,
  });
  if (error) throw new Error(error.message);
  return data as { total: number; rows: UserRow[]; counts: UserCounts };
}

export async function loadUser(db: SupabaseClient, id: string) {
  if (!isUuid(id)) return null;
  const { data } = await db.from("users").select("*").eq("id", id).maybeSingle();
  return data as Record<string, any> | null;
}

/** Everything the detail page shows. Never returns sa_id_encrypted or sa_id_hash values. */
export async function userDetail(db: SupabaseClient, id: string) {
  const u = await loadUser(db, id);
  if (!u) return null;
  const [auth, tickets, orders, ledger, verifs, wins, audit] = await Promise.all([
    db.auth.admin.getUserById(id),
    db.from("tickets").select("id, number, competition_id, prize_id, order_id, pick_x, pick_y, locked_at, voided, void_reason").eq("user_id", id).order("locked_at", { ascending: false }).limit(1000),
    db.from("orders").select("*").eq("user_id", id).order("created_at", { ascending: false }),
    db.from("credit_ledger").select("*").eq("user_id", id).order("created_at", { ascending: false }),
    db.from("verifications").select("id, type, status, reviewed_at, created_at").eq("user_id", id).order("created_at", { ascending: false }),
    db.from("winners").select("id, competition_id, ticket_id, verification_status, prize_choice, fulfilment_status, created_at").eq("user_id", id),
    db.from("audit_log").select("id, action, actor_user_id, before, after, ip, created_at").eq("entity", "user").eq("entity_id", id).order("created_at", { ascending: false }).limit(200),
  ]);
  const compIds = [...new Set([...(tickets.data ?? []), ...(orders.data ?? []), ...(wins.data ?? [])].map((r: any) => r.competition_id).filter(Boolean))];
  const prizeIds = [...new Set((tickets.data ?? []).map((t: any) => t.prize_id).filter(Boolean))];
  const [comps, prizes] = await Promise.all([
    compIds.length ? db.from("competitions").select("id, number, slug, title, status").in("id", compIds) : Promise.resolve({ data: [] as any[] }),
    prizeIds.length ? db.from("prizes").select("id, brand, model").in("id", prizeIds) : Promise.resolve({ data: [] as any[] }),
  ]);
  const a = auth.data?.user;
  const { sa_id_encrypted, sa_id_hash, ...profile } = u;
  return {
    profile: { ...profile, sa_id_on_file: !!(sa_id_hash || sa_id_encrypted) },
    auth: a ? { lastSignInAt: a.last_sign_in_at ?? null, bannedUntil: (a as any).banned_until ?? null, providers: (a.identities ?? []).map((i) => i.provider), confirmedAt: a.email_confirmed_at ?? null } : null,
    tickets: tickets.data ?? [],
    orders: orders.data ?? [],
    ledger: ledger.data ?? [],
    balanceCents: (ledger.data ?? []).reduce((s: number, r: any) => s + Number(r.amount_cents), 0),
    verifications: verifs.data ?? [],
    wins: wins.data ?? [],
    audit: audit.data ?? [],
    competitions: Object.fromEntries((comps.data ?? []).map((c: any) => [c.id, c])) as Record<string, { id: string; number: string; slug: string; title: string | null; status: string }>,
    prizes: Object.fromEntries((prizes.data ?? []).map((p: any) => [p.id, `${p.brand} ${p.model}`])) as Record<string, string>,
  };
}
export type UserDetail = NonNullable<Awaited<ReturnType<typeof userDetail>>>;

/** Fields safe to keep in audit_log snapshots (no ID number material). */
export function auditSnapshot(u: Record<string, any> | null) {
  if (!u) return null;
  const { sa_id_encrypted, sa_id_hash, ...rest } = u;
  return rest;
}

export const BAN_FOREVER = "876000h"; // ~100 years
export const PII_KEYS = ["email", "phone", "first_name", "last_name", "date_of_birth", "instagram_handle", "instagram_user_id", "suspended_reason"];

const clip = (s: unknown, n: number) => (typeof s === "string" ? s.trim().slice(0, n) : "");

export function validateProfile(b: Record<string, unknown>): { error: string } | { row: { first_name: string; last_name: string; email: string; phone: string | null } } {
  const email = clip(b.email, 254).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email" };
  const phoneRaw = clip(b.phone, 32).replace(/[\s()-]/g, "");
  if (phoneRaw && !/^\+?\d{9,15}$/.test(phoneRaw)) return { error: "Phone must be 9 to 15 digits, optional leading +" };
  return { row: { first_name: clip(b.first_name, 80), last_name: clip(b.last_name, 80), email, phone: phoneRaw || null } };
}
