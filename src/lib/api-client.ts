"use client";

import { supabase } from "@/lib/supabase";

/** fetch() with the member's access token, JSON in/out. Throws Error(message) on non-2xx. */
export async function memberFetch<T = unknown>(url: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const { data } = (await supabase()?.auth.getSession()) ?? { data: { session: null } };
  const token = data.session?.access_token;
  const res = await fetch(url, {
    method: init.method ?? "GET",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? `Request failed (${res.status})`), { status: res.status });
  return json as T;
}

export function prizeLabel(p: { brand?: string | null; model?: string | null } | null | undefined) {
  return [p?.brand, p?.model].filter(Boolean).join(" ") || "Prize";
}
