import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export type Check<T> = { ok: boolean; ms: number; data?: T; error?: string };

/** Run one check with its own deadline so a slow dependency can't stall the page. */
export async function timed<T>(fn: () => Promise<T>, ms = 4000): Promise<Check<T>> {
  const t0 = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const data = await Promise.race([fn(), new Promise<never>((_, rej) => { timer = setTimeout(() => rej(new Error(`Timed out after ${ms} ms`)), ms); })]);
    return { ok: true, ms: Math.round(performance.now() - t0), data };
  } catch (e) {
    return { ok: false, ms: Math.round(performance.now() - t0), error: e instanceof Error ? e.message : String(e) };
  } finally { clearTimeout(timer); }
}

/** Env var names the app reads. Values are never returned, only presence. */
export const ENV_VARS: { name: string; required: boolean; note: string }[] = [
  { name: "NEXT_PUBLIC_SUPABASE_URL", required: true, note: "Supabase project URL" },
  { name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", required: true, note: "Browser/anon key" },
  { name: "SUPABASE_SERVICE_ROLE_KEY", required: true, note: "Server admin client" },
  { name: "SUPABASE_SECRET_KEY", required: false, note: "Alternate server key" },
  { name: "DATABASE_URL", required: false, note: "Drizzle / direct Postgres" },
  { name: "VERCEL_API_TOKEN", required: false, note: "Deploy panel detail" },
];
export const envStatus = () => ENV_VARS.map((v) => ({ ...v, present: !!process.env[v.name] }));

export type DiagCheck = { key: string; count: number; bytes?: number; rows: Record<string, unknown>[] };
export type DiagData = { stale_days: number; buckets: { id: string; public: boolean; objects: number; bytes: number }[]; checks: DiagCheck[] };
export type AuditRow = { id: string; actor_user_id: string | null; action: string; entity: string | null; entity_id: string | null; created_at: string; after?: unknown };
export type AuditData = { actions: string[]; rows: AuditRow[]; errors: AuditRow[]; error_count: number };

export type DeployInfo = {
  source: "vercel-api" | "env" | "none"; sha: string | null; message: string | null; branch: string | null; env: string | null;
  region: string | null; url: string | null; deployedAt: string | null; state: string | null; note?: string;
};

export async function deployInfo(): Promise<DeployInfo> {
  const e = process.env;
  const base: DeployInfo = {
    source: e.VERCEL_ENV ? "env" : "none", sha: e.VERCEL_GIT_COMMIT_SHA ?? null, message: e.VERCEL_GIT_COMMIT_MESSAGE ?? null,
    branch: e.VERCEL_GIT_COMMIT_REF ?? null, env: e.VERCEL_ENV ?? e.NODE_ENV ?? null, region: e.VERCEL_REGION ?? null,
    url: e.VERCEL_URL ?? null, deployedAt: null, state: null,
  };
  const token = e.VERCEL_API_TOKEN;
  const id = e.VERCEL_DEPLOYMENT_ID || e.VERCEL_URL;
  if (!token || !id) return { ...base, note: token ? "No deployment id in env" : "VERCEL_API_TOKEN not set; showing Vercel system env only" };
  const team = e.VERCEL_TEAM_ID ? `?teamId=${encodeURIComponent(e.VERCEL_TEAM_ID)}` : "";
  const res = await fetch(`https://api.vercel.com/v13/deployments/${encodeURIComponent(id)}${team}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!res.ok) return { ...base, note: `Vercel API ${res.status}` };
  const d = (await res.json()) as { readyState?: string; ready?: number; createdAt?: number; regions?: string[]; url?: string; target?: string | null; meta?: Record<string, string> };
  return {
    source: "vercel-api", sha: d.meta?.githubCommitSha ?? base.sha, message: d.meta?.githubCommitMessage ?? base.message,
    branch: d.meta?.githubCommitRef ?? base.branch, env: d.target ?? base.env, region: base.region ?? d.regions?.join(", ") ?? null,
    url: d.url ?? base.url, deployedAt: d.ready ? new Date(d.ready).toISOString() : d.createdAt ? new Date(d.createdAt).toISOString() : null, state: d.readyState ?? null,
  };
}

export async function runDiagnostics(db: SupabaseClient, opts: { staleDays: number; action: string }) {
  const [dbPing, storage, auth, integrity, audit, deploy] = await Promise.all([
    timed(async () => { const { error } = await db.from("competitions").select("id", { head: true, count: "exact" }).limit(1); if (error) throw new Error(error.message); return true; }, 3000),
    timed(async () => { const { data, error } = await db.storage.listBuckets(); if (error) throw new Error(error.message); return data.map((b) => b.id); }, 3000),
    timed(async () => { const { error } = await db.auth.admin.listUsers({ page: 1, perPage: 1 }); if (error) throw new Error(error.message); return true; }, 3000),
    timed(async () => { const { data, error } = await db.rpc("admin_diagnostics", { p_stale_days: opts.staleDays }); if (error) throw new Error(error.message); return data as DiagData; }, 6000),
    timed(async () => { const { data, error } = await db.rpc("admin_audit_recent", { p_action: opts.action, p_limit: 50 }); if (error) throw new Error(error.message); return data as AuditData; }, 4000),
    timed(deployInfo, 3000),
  ]);
  return { at: new Date().toISOString(), dbPing, storage, auth, integrity, audit, deploy, env: envStatus() };
}
