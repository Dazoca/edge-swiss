// Runs supabase/tests/rewards_test.sql against the Edge Swiss DB. The test always rolls back.
// SUPABASE_MANAGEMENT_TOKEN=... node scripts/rewards-db-test.mjs
import { readFileSync } from "node:fs";
const token = process.env.SUPABASE_MANAGEMENT_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF ?? "ptogbbesemosgxratdft";
if (!token) { console.error("SUPABASE_MANAGEMENT_TOKEN missing"); process.exit(2); }
const query = readFileSync(new URL("../supabase/tests/rewards_test.sql", import.meta.url), "utf8");
const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }) });
const text = await res.text();
if (text.includes("REWARDS_TESTS_PASSED")) { console.log("✓ rewards DB tests passed (rolled back)"); process.exit(0); }
console.error(text); process.exit(1);
