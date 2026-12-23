// Screenshots + videos of the game layer. SITE_URL=<preview> SUPABASE_SERVICE_ROLE_KEY=... node scripts/shot-game.mjs [steps]
import { chromium } from "playwright";
import { execSync } from "node:child_process";
import { readdirSync } from "node:fs";
const SITE = process.env.SITE_URL ?? "http://localhost:3000";
const SB = "https://ptogbbesemosgxratdft.supabase.co", PUB = "sb_publishable_aK7HtxGu3y7_ZjJTFGauWA_-6qWgx_b", KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const UID = "ed2e4bde-2dfe-4856-a933-1a01b56d4400";
async function session(email) {
  const g = await (await fetch(SB + "/auth/v1/admin/generate_link", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", email }) })).json();
  const th = g.hashed_token ?? g.properties?.hashed_token;
  return (await fetch(SB + "/auth/v1/verify", { method: "POST", headers: { apikey: PUB, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", token_hash: th }) })).json();
}
const steps = process.argv.slice(2);
const want = (s) => !steps.length || steps.includes(s);
const b = await chromium.launch();
const D = { width: 1440, height: 900 }, M = { width: 390, height: 844 };

async function ctxFor({ vp = D, signedIn = false, ls = {}, video = null, motion = true }) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: vp === M ? 2 : 1, reducedMotion: motion ? "no-preference" : "reduce", ...(video ? { recordVideo: { dir: video, size: vp } } : {}) });
  const set = { ...ls };
  if (signedIn) set["sb-ptogbbesemosgxratdft-auth-token"] = JSON.stringify(await session("mock-player@mock.edge-swiss.test"));
  await ctx.addInitScript((kv) => { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); }, set);
  return ctx;
}
async function pick(p, fx = 0.52, fy = 0.56) {
  const board = p.locator("[data-board]");
  await p.waitForFunction(() => { const i = document.querySelector("[data-board] img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 90000 });
  await board.scrollIntoViewIfNeeded();
  const bb = await board.boundingBox();
  await p.mouse.click(bb.x + bb.width * fx, bb.y + bb.height * fy);
  await p.waitForTimeout(500);
}
function toMp4(dir, out) {
  const f = readdirSync(dir).find((x) => x.endsWith(".webm"));
  execSync(`ffmpeg -y -loglevel error -i ${dir}/${f} -c:v libx264 -pix_fmt yuv420p -movflags +faststart ${out}`);
}
const seenReveal = { [`edge-reveal-seen:${UID}:`]: "x" }; // placeholder; real key set below per competition

if (want("account")) {
  // Level-up toast: pretend this device last saw Rookie (0); suppress the auto reveal so the toast is visible.
  const latest = process.env.LATEST_COMP;
  const ctx = await ctxFor({ signedIn: true, ls: { [`edge-level-seen:${UID}`]: "0", ...(latest ? { [`edge-reveal-seen:${UID}:${latest}`]: "x" } : seenReveal) } });
  const p = await ctx.newPage();
  await p.goto(SITE + "/account", { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.waitForSelector("[data-level]", { timeout: 30000 });
  await p.waitForSelector("[data-levelup]", { timeout: 10000 }).catch(() => null);
  await p.waitForTimeout(900);
  await p.screenshot({ path: "/tmp/edge-game-levelup-toast.png" });
  await p.waitForTimeout(5000);
  await p.screenshot({ path: "/tmp/edge-game-account-level.png" });
  await p.locator("[data-tile=level]").scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.screenshot({ path: "/tmp/edge-game-account-tiles.png" });
  await ctx.close();
  const m = await ctxFor({ vp: M, signedIn: true, ls: { [`edge-level-seen:${UID}`]: "1", ...(latest ? { [`edge-reveal-seen:${UID}:${latest}`]: "x" } : {}) } });
  const q = await m.newPage();
  await q.goto(SITE + "/account", { waitUntil: "domcontentloaded", timeout: 90000 });
  await q.waitForSelector("[data-level]", { timeout: 30000 });
  await q.locator("[data-level]").scrollIntoViewIfNeeded();
  await q.waitForTimeout(1500);
  await q.screenshot({ path: "/tmp/edge-game-account-level-390.png" });
  await m.close();
  console.log("account done");
}

if (want("practice")) {
  for (const [vn, vp] of [["desktop", D], ["390", M]]) {
    const ctx = await ctxFor({ vp });
    const p = await ctx.newPage();
    await p.goto(SITE + "/practice", { waitUntil: "domcontentloaded", timeout: 90000 });
    await p.waitForSelector("[data-board] img", { timeout: 30000 });
    await p.waitForTimeout(800);
    await pick(p);
    await p.screenshot({ path: `/tmp/edge-game-practice-before-${vn}.png`, fullPage: vn === "390" });
    await p.click("[data-lock]");
    await p.waitForSelector("[data-practice=revealed]", { timeout: 15000 });
    await p.locator("[data-practice]").scrollIntoViewIfNeeded();
    await p.waitForTimeout(4500);
    await p.screenshot({ path: `/tmp/edge-game-practice-after-${vn}.png`, fullPage: vn === "390" });
    await ctx.close();
  }
  console.log("practice done");
}

if (want("practicevideo")) {
  const dir = "/tmp/edge-game-vid-practice"; execSync(`rm -rf ${dir}`);
  const ctx = await ctxFor({ video: dir, signedIn: true });
  const p = await ctx.newPage();
  await p.goto(SITE + "/practice", { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.waitForSelector("[data-board] img", { timeout: 30000 });
  await p.locator("[data-board]").scrollIntoViewIfNeeded();
  await p.waitForTimeout(1200);
  await pick(p, 0.4, 0.5); await p.waitForTimeout(600);
  await pick(p, 0.5, 0.57); await p.waitForTimeout(900);
  await p.click("[data-lock]");
  await p.waitForSelector("[data-practice=revealed]", { timeout: 15000 });
  await p.locator("[data-practice]").scrollIntoViewIfNeeded();
  await p.waitForTimeout(6000);
  await p.click("[data-next]");
  await p.waitForTimeout(1500);
  await ctx.close();
  toMp4(dir, "/tmp/edge-game-practice.mp4");
  console.log("practice video done");
}

if (want("revealvideo")) {
  const dir = "/tmp/edge-game-vid-reveal"; execSync(`rm -rf ${dir}`);
  const ctx = await ctxFor({ video: dir, signedIn: true, ls: { [`edge-level-seen:${UID}`]: "9" } });
  const p = await ctx.newPage();
  await p.goto(SITE + "/account", { waitUntil: "domcontentloaded", timeout: 90000 }); // no reveal-seen key → auto reveal opens once
  await p.waitForSelector("dialog[open]", { timeout: 30000 });
  await p.waitForFunction(() => [...document.querySelectorAll(".eg-reveal__img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 120000 }).catch(() => null);
  await p.waitForTimeout(800);
  await p.screenshot({ path: "/tmp/edge-game-autoreveal.png" });
  await p.waitForTimeout(6500);
  await ctx.close();
  toMp4(dir, "/tmp/edge-game-reveal.mp4");
  console.log("reveal video done");
}

if (want("daily")) {
  for (const [vn, vp] of [["desktop", D], ["390", M]]) {
    const ctx = await ctxFor({ vp, signedIn: true, motion: vn !== "390" });
    const p = await ctx.newPage();
    await p.goto(SITE + "/daily", { waitUntil: "domcontentloaded", timeout: 90000 });
    await p.waitForSelector("[data-daily]", { timeout: 30000 });
    if (await p.locator("[data-daily=open]").count()) {
      await p.waitForSelector("[data-board] img");
      await pick(p, 0.5, 0.55);
      await p.screenshot({ path: `/tmp/edge-game-daily-before-${vn}.png` });
      await p.click("[data-lock]");
      await p.waitForSelector("[data-daily=played]", { timeout: 15000 });
    }
    await p.locator("[data-daily]").scrollIntoViewIfNeeded();
    await p.waitForFunction(() => [...document.querySelectorAll(".eg-reveal__img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 120000 }).catch(() => null);
    await p.locator(".eg-replay-btn, button:has-text('Replay')").first().click().catch(() => null);
    await p.waitForTimeout(4500);
    await p.screenshot({ path: `/tmp/edge-game-daily-${vn}.png`, fullPage: false });
    await ctx.close();
  }
  console.log("daily done");
}

if (want("home")) {
  for (const [vn, vp] of [["desktop", D], ["390", M]]) {
    const ctx = await ctxFor({ vp, motion: false });
    const p = await ctx.newPage();
    await p.goto(SITE + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await p.locator("[data-free-play]").scrollIntoViewIfNeeded();
    await p.waitForTimeout(800);
    await p.screenshot({ path: `/tmp/edge-game-home-${vn}.png` });
    if (vn === "desktop") { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: "/tmp/edge-game-home-nav.png", clip: { x: 0, y: 0, width: 1440, height: 120 } }); }
    await ctx.close();
  }
  console.log("home done");
}
await b.close();
