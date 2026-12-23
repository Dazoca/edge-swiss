// Admin auth check: every /api/admin/* route unauthenticated, as a non-admin member, and as admin.
// Usage: SUPABASE_SERVICE_ROLE_KEY=... node scripts/test-admin-auth.mjs [baseUrl]
// Sessions are minted with admin.generateLink + verifyOtp (no email sent).
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

for (const l of fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8").split("\n") : []) {
  const m = l.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const BASE = process.argv[2] ?? "http://localhost:3000";
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, PUB = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SVC = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN = process.env.ADMIN_EMAIL ?? "dario@millicrowd.com", MEMBER = "mock-player@mock.edge-swiss.test";
const Z = "00000000-0000-0000-0000-000000000000";

async function token(email) {
  const svc = createClient(URL_, SVC, { auth: { persistSession: false } });
  const { data, error } = await svc.auth.admin.generateLink({ type: "magiclink", email });
  if (error) throw error;
  const anon = createClient(URL_, PUB, { auth: { persistSession: false } });
  const r = await anon.auth.verifyOtp({ token_hash: data.properties.hashed_token, type: "magiclink" });
  if (r.error) throw r.error;
  return r.data.session.access_token;
}

const routes = [
  ["GET", "/api/admin/kpis"], ["GET", "/api/admin/diagnostics"], ["GET", "/api/admin/rewards/settings"], ["PUT", "/api/admin/rewards/settings"],
  ["GET", "/api/admin/rewards/ledger"], ["POST", "/api/admin/rewards/ledger"],
  ["GET", `/api/admin/picks/${Z}/rows`], ["GET", `/api/admin/picks/${Z}/export`], ["GET", `/api/admin/picks/${Z}/data`],
  ...["unpublish", "delete-image", "upload-url", "publish", "upload-image", "save"].map((x) => ["POST", "/api/admin/winners/" + x]),
  ...["game-image/focus", "game-image/upload-url", "game-image/save", "confirm", "mark", "mark/reset", "compute"].map((x) => ["POST", "/api/admin/judging/" + x]),
  ...["set-active", "update", "delete", "discounts", "create"].map((x) => ["POST", "/api/admin/competitions/" + x]),
  ["POST", `/api/admin/users/${Z}/suspend`],
  ...["update", "delete", "delete-image", "upload-url", "upload-image", "create"].map((x) => ["POST", "/api/admin/prizes/" + x]),
];

let fail = 0;
const hit = (m, p, h = {}) => fetch(BASE + p, { method: m, redirect: "manual", headers: { "Content-Type": "application/json", ...h }, body: m === "GET" ? undefined : "{}" }).then((r) => r.status);
const member = await token(MEMBER), admin = await token(ADMIN);
for (const [m, p] of routes) {
  const a = await hit(m, p), b = await hit(m, p, { Authorization: "Bearer " + member });
  const ok = [401, 403, 404].includes(a) && [401, 403, 404].includes(b);
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${m.padEnd(4)} ${p.padEnd(44)} anon=${a} member=${b}`);
}
for (const p of ["/admin", "/admin/prizes"]) {
  const a = await hit("GET", p), b = await hit("GET", p, { Cookie: "es_admin_at=" + member }), c = await hit("GET", p, { Cookie: "es_admin_at=" + admin });
  const ok = a === 307 && b === 404 && c === 200;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"} page ${p.padEnd(44)} anon=${a} member=${b} admin=${c}`);
}
for (const p of ["/api/admin/kpis", "/api/admin/diagnostics", "/api/admin/rewards/settings"]) {
  const s = await hit("GET", p, { Authorization: "Bearer " + admin });
  if (s !== 200) fail++;
  console.log(`${s === 200 ? "PASS" : "FAIL"} admin GET ${p} → ${s}`);
}
const x = await hit("POST", "/api/admin/prizes/create", { Authorization: "Bearer " + admin, Origin: "https://evil.example" });
if (x !== 403) fail++;
console.log(`${x === 403 ? "PASS" : "FAIL"} admin cross-origin POST → ${x}`);
console.log(fail ? `${fail} FAILED` : "ALL PASS");
process.exit(fail ? 1 : 0);
