// Screenshots /account for the mock rewards accounts (local dev). Env as rewards-mock.mjs.
import { chromium } from "playwright";
const SITE = process.env.SITE_URL ?? "http://localhost:3000";
const SB = "https://ptogbbesemosgxratdft.supabase.co", PUB = "sb_publishable_aK7HtxGu3y7_ZjJTFGauWA_-6qWgx_b", KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
async function session(email) {
  const g = await (await fetch(SB + "/auth/v1/admin/generate_link", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", email }) })).json();
  const th = g.hashed_token ?? g.properties?.hashed_token;
  return (await fetch(SB + "/auth/v1/verify", { method: "POST", headers: { apikey: PUB, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", token_hash: th }) })).json();
}
const b = await chromium.launch();
const views = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const which = process.argv.slice(2);
for (const [who, email] of [["pop", "mock-player@mock.edge-swiss.test"], ["empty", "mock-empty@mock.edge-swiss.test"]]) {
  if (which.length && !which.includes(who)) continue;
  for (const [vn, vp] of Object.entries(views)) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: vn === "mobile" ? 2 : 1, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    const sess = await session(email);
    await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), ["sb-ptogbbesemosgxratdft-auth-token", JSON.stringify(sess)]);
    await p.goto(SITE + "/account", { waitUntil: "networkidle" });
    await p.waitForSelector("[data-auth=in] [aria-label='Points wallet']", { timeout: 30000 });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/edge-acct2-${who}-${vn}-fold.png` });
    await p.screenshot({ path: `/tmp/edge-acct2-${who}-${vn}-full.png`, fullPage: true });
    if (who === "pop") {
      const btn = p.locator("#activity [aria-expanded]").first();
      await btn.click();
      await p.waitForTimeout(300);
      const tile = p.locator('#activity');
      await tile.screenshot({ path: `/tmp/edge-acct2-activity-${vn}.png` });
    }
    await ctx.close();
    console.log("shot", who, vn);
  }
}
await b.close();
