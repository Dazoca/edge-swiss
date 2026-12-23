// Screenshots + push e2e for retention notifications. SITE_URL, SUPABASE_SERVICE_ROLE_KEY required. Args: local|live
import { chromium } from "playwright";
const SITE = process.env.SITE_URL ?? "http://localhost:3100";
const LOCAL = SITE.includes("localhost");
const SB = "https://ptogbbesemosgxratdft.supabase.co", PUB = "sb_publishable_aK7HtxGu3y7_ZjJTFGauWA_-6qWgx_b", KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const TAG = LOCAL ? "" : "live-";
async function session(email) {
  const g = await (await fetch(SB + "/auth/v1/admin/generate_link", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", email }) })).json();
  const th = g.hashed_token ?? g.properties?.hashed_token;
  return (await fetch(SB + "/auth/v1/verify", { method: "POST", headers: { apikey: PUB, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", token_hash: th }) })).json();
}
const out = {};
const b = await chromium.launch({ channel: "chromium", args: ["--enable-features=PushMessaging"] });
async function ctxFor(vp, perms = []) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: vp.width < 500 ? 2 : 1, reducedMotion: "reduce", permissions: perms });
  const sess = await session("mock-player@mock.edge-swiss.test");
  await ctx.addInitScript(([k, v]) => { localStorage.setItem(k, v); }, ["sb-ptogbbesemosgxratdft-auth-token", JSON.stringify(sess)]);
  return { ctx, token: sess.access_token };
}
const D = { width: 1440, height: 900 }, M = { width: 390, height: 844 };
// 1+5. welcome card desktop + mobile
for (const [n, vp] of [["desktop", D], ["mobile-390", M]]) {
  const { ctx } = await ctxFor(vp); const p = await ctx.newPage();
  await p.goto(SITE + "/", { waitUntil: "load" });
  try { await p.waitForSelector("[data-testid=welcome-card]", { timeout: 20000 }); out["welcome-" + n] = await p.locator("[data-testid=welcome-card]").innerText(); }
  catch { out["welcome-" + n] = "NOT SHOWN"; }
  await p.screenshot({ path: "/tmp/edge-notify-" + TAG + "welcome-" + n + ".png" });
  await ctx.close();
}
// 2. activity (fixture locally; real feed on live)
{
  const ctx = await b.newContext({ viewport: D, reducedMotion: "reduce" }); const p = await ctx.newPage();
  await p.goto(SITE + "/" + (LOCAL ? "?activityFixture=1" : ""), { waitUntil: "load" });
  try { await p.waitForSelector("[data-testid=activity-card]", { timeout: 15000 }); out.activity = await p.locator("[data-testid=activity-card]").innerText(); await p.screenshot({ path: "/tmp/edge-notify-" + TAG + "activity.png" }); }
  catch { out.activity = "NOT SHOWN"; }
  if (!LOCAL) out.activityApi = await (await fetch(SITE + "/api/activity")).json();
  const p2 = await ctx.newPage(); await p2.setViewportSize(M);
  if (LOCAL) { await p2.goto(SITE + "/winners?activityFixture=1", { waitUntil: "load" }); try { await p2.waitForSelector("[data-testid=activity-card]", { timeout: 15000 }); await p2.screenshot({ path: "/tmp/edge-notify-activity-mobile-390.png" }); } catch { out.activityMobile = "NOT SHOWN"; } }
  // never on game/money views
  await p2.goto(SITE + "/daily" + (LOCAL ? "?activityFixture=1" : ""), { waitUntil: "load" }); await p2.waitForTimeout(10000);
  out.activityOnDaily = await p2.locator("[data-testid=activity-card]").count();
  await ctx.close();
}
// 3. opt-in ask after engagement
{
  const { ctx } = await ctxFor(D); const p = await ctx.newPage();
  await p.goto(SITE + "/winners", { waitUntil: "load" });
  out.askOnFirstLoad = await p.locator("[data-testid=push-ask]").count();
  out.permissionBefore = await p.evaluate(() => Notification.permission);
  await p.evaluate(() => { sessionStorage.setItem("edge-welcome-shown", "x"); window.dispatchEvent(new CustomEvent("edge:engaged", { detail: "order" })); });
  try { await p.waitForSelector("[data-testid=push-ask]", { timeout: 8000 }); out.ask = await p.locator("[data-testid=push-ask]").innerText(); } catch { out.ask = "NOT SHOWN"; }
  await p.screenshot({ path: "/tmp/edge-notify-" + TAG + "optin-ask.png" });
  await ctx.close();
}
// 4. account toggle + real subscription (granted permission)
{
  const { ctx, token } = await ctxFor(D, ["notifications"]); const p = await ctx.newPage();
  await p.goto(SITE + "/account", { waitUntil: "load" });
  await p.waitForSelector("[data-testid=notification-settings]", { timeout: 30000 });
  await p.waitForTimeout(2500); await p.keyboard.press("Escape"); await p.waitForTimeout(800);
  out.probe = await p.evaluate(async () => ({ sw: "serviceWorker" in navigator, pm: "PushManager" in window, perm: Notification.permission, text: document.querySelector("[data-testid=notification-settings]").innerText.slice(0, 400), dis: document.querySelector("[data-testid=push-toggle]").disabled }));
  console.log(JSON.stringify(out.probe));
  await p.locator("[data-testid=notification-settings]").scrollIntoViewIfNeeded();
  await p.screenshot({ path: "/tmp/edge-notify-" + TAG + "account-toggle-off.png" });
  await p.locator("[data-testid=push-toggle]").click({ timeout: 5000 }).catch((e) => { out.clickErr = e.message.slice(0, 80); });
  try { await p.waitForSelector("[data-testid=push-toggle][aria-checked=true]", { timeout: 20000 }); out.toggle = "on"; } catch { out.toggle = "did not turn on: " + await p.evaluate(() => Notification.permission); }
  await p.locator("[data-testid=notification-settings]").screenshot({ path: "/tmp/edge-notify-" + TAG + "account-toggle.png" });
  out.subs = await (await fetch(SITE + "/api/push/subscribe", { headers: { Authorization: "Bearer " + token } })).json();
  out.token = token ? "ok" : "none";
  if (process.argv.includes("keep")) { console.log(JSON.stringify(out, null, 1)); console.log("TOKEN=" + token); }
  else { if (process.argv.includes("unsub")) { await p.locator("[data-testid=push-toggle]").click(); await p.waitForTimeout(2000); out.subsAfterOff = await (await fetch(SITE + "/api/push/subscribe", { headers: { Authorization: "Bearer " + token } })).json(); } }
  const mp = await ctx.newPage(); await mp.setViewportSize(M);
  await mp.goto(SITE + "/account", { waitUntil: "load" }); await mp.waitForSelector("[data-testid=notification-settings]", { timeout: 30000 });
  await mp.waitForTimeout(2500); await mp.keyboard.press("Escape"); await mp.waitForTimeout(800); await mp.locator("[data-testid=notification-settings]").scrollIntoViewIfNeeded(); await mp.waitForTimeout(500);
  await mp.screenshot({ path: "/tmp/edge-notify-" + TAG + "account-mobile-390.png" });
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
