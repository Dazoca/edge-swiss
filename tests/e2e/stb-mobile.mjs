// E2E on production: node tests/e2e/stb-mobile.mjs  (needs SB_SERVICE env)
// NOTE (2026-12-30): written for the old phone game. The game now opens straight from /play with no "Play" card, so update the steps before running.
import { chromium, webkit, devices } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE ?? "https://edge-swiss.vercel.app";
const SB = "https://ptogbbesemosgxratdft.supabase.co";
const SVC = process.env.SB_SERVICE;
const ANON = process.env.SB_ANON;
const SLUG = "vw-polo-gti";
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); console.log((pass ? "PASS " : "FAIL ") + name + (info ? " — " + info : "")); };

async function makeUser() {
  const email = "stb-e2e-" + Date.now() + "@example.com", password = "Stb!" + Math.random().toString(36).slice(2) + "A1";
  const r = await fetch(SB + "/auth/v1/admin/users", { method: "POST", headers: { apikey: SVC, Authorization: "Bearer " + SVC, "Content-Type": "application/json" }, body: JSON.stringify({ email, password, email_confirm: true }) });
  const u = await r.json(); if (!u.id) throw new Error("user: " + JSON.stringify(u));
  const t = await (await fetch(SB + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json();
  return { id: u.id, email, password, session: t };
}

const coords = async (page) => { await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const t = await page.locator("[data-coords]").textContent(); const m = t.match(/X (\d+) \/ Y (\d+)/); return m ? { x: +m[1], y: +m[2] } : null; };
const layerScale = (page) => page.evaluate(() => { const l = document.querySelector("[data-stage] > div"); return +l.style.transform.match(/scale\(([\d.e-]+)\)/)[1]; });

// synthetic touch pointers on the stage (works the same in WebKit and Chromium)
async function gesture(page, tracks, steps = 12) {
  await page.evaluate(async ({ tracks, steps }) => {
    const st = document.querySelector("[data-stage]"); const r = st.getBoundingClientRect();
    const fire = (type, id, x, y) => st.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", isPrimary: id === 1, clientX: r.left + x, clientY: r.top + y, bubbles: true, cancelable: true }));
    tracks.forEach((t, i) => fire("pointerdown", i + 1, t[0], t[1]));
    for (let s = 1; s <= steps; s++) {
      tracks.forEach((t, i) => fire("pointermove", i + 1, t[0] + (t[2] - t[0]) * s / steps, t[1] + (t[3] - t[1]) * s / steps));
      await new Promise((r) => requestAnimationFrame(r));
    }
    tracks.forEach((t, i) => fire("pointerup", i + 1, t[2], t[3]));
    await new Promise((r) => setTimeout(r, 400));
  }, { tracks, steps });
}

async function moveCrosshairTo(page, target) {
  const box = await page.locator("[data-stage]").boundingBox();
  for (let k = 0; k < 4; k++) {
    const c = await coords(page); const s = await layerScale(page);
    const dx = (c.x - target.x) * s, dy = (c.y - target.y) * s;
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) break;
    const cx = box.width / 2, cy = box.height / 2;
    await gesture(page, [[cx, cy, cx + dx, cy + dy]]);
  }
  for (let k = 0; k < 6; k++) {
    const c = await coords(page);
    if (c.x === target.x && c.y === target.y) return true;
    const ddx = Math.sign(target.x - c.x), ddy = Math.sign(target.y - c.y);
    for (let i = 0; i < Math.min(60, Math.abs(target.x - c.x)); i++) await page.getByRole("button", { name: ddx > 0 ? "Nudge right" : "Nudge left" }).click();
    for (let i = 0; i < Math.min(60, Math.abs(target.y - c.y)); i++) await page.getByRole("button", { name: ddy > 0 ? "Nudge down" : "Nudge up" }).click();
  }
  const c = await coords(page); return c.x === target.x && c.y === target.y;
}

async function setup(browser, device, user, video, extra = {}) {
  const ctx = await browser.newContext({ ...device, ...extra, ...(video ? { recordVideo: { dir: "/tmp/edge-stb-vid-" + video, size: { width: device.viewport.width, height: device.viewport.height } } } : {}) });
  await ctx.addInitScript(([key, sess, slug]) => {
    if (!sessionStorage.getItem("stb-init")) {
      localStorage.setItem(key, JSON.stringify(sess));
      localStorage.setItem("edge-basket-v2", JSON.stringify({ items: { [slug]: 6 }, picks: {} }));
      sessionStorage.setItem("stb-init", "1");
    }
  }, ["sb-ptogbbesemosgxratdft-auth-token", user.session, SLUG]);
  return ctx;
}

const basketPicks = (page) => page.evaluate((slug) => (JSON.parse(localStorage.getItem("edge-basket-v2") || "{}").picks?.[slug] ?? []).map((p) => ({ x: p.x, y: p.y })), SLUG);

async function mobileFlow(browser, device, tag, user) {
  const ctx = await setup(browser, device, user, tag);
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  try { await mobileInner(page, tag); } catch (e) { ok(tag + ": flow", false, String(e).slice(0, 300)); await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-error.png" }).catch(() => {}); }
  const vid = page.video();
  await ctx.close();
  if (vid) fs.copyFileSync(await vid.path(), "/tmp/edge-stb-" + tag + ".webm");
}

async function mobileInner(page, tag) {
  const imgReq = [];
  page.on("response", (r) => { if (r.url().includes("n042-master") || r.url().includes("_next/image")) imgReq.push(r.status() + " " + r.url().replace(BASE, "")); });
  await page.goto(BASE + "/play/" + SLUG, { waitUntil: "networkidle" });
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-1-card.png" });
  await page.getByRole("button", { name: /^Play · / }).click();
  await page.locator("[data-stb-mobile]").waitFor();
  const main = page.locator("[data-main]");
  await page.waitForFunction(() => !document.querySelector("[data-main]").disabled, null, { timeout: 30000 });
  const imgOk = await page.evaluate(() => { const i = document.querySelector("[data-stage] img"); return i.complete && i.naturalWidth > 0 ? i.naturalWidth : 0; });
  ok(tag + ": game image loads (variant naturalWidth)", imgOk > 0, imgOk + "px; requests: " + imgReq.slice(0, 3).join(", "));
  const header = await page.evaluate(() => { const d = document.querySelector("[data-stb-mobile]").getBoundingClientRect(); return { h: d.height, vh: innerHeight, scroll: document.documentElement.style.overflow }; });
  ok(tag + ": full-screen game view", Math.abs(header.h - header.vh) < 2 && header.scroll === "hidden", JSON.stringify(header));
  ok(tag + ": countdown shown once", (await page.locator("[data-stb-mobile]").textContent()).match(/\d+D \d\dH \d\dM/g)?.length === 1);
  ok(tag + ": no desktop arrow-keys hint", !(await page.locator("[data-stb-mobile]").textContent()).includes("arrow keys"));
  ok(tag + ": lock button label", (await main.textContent()) === "Lock pick 1 of 6");
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-2-game.png" });

  // tap never places a pick
  const box = await page.locator("[data-stage]").boundingBox();
  const before = await coords(page);
  const sTap = await layerScale(page);
  await gesture(page, [[100, 200, 100, 200]], 1);
  ok(tag + ": single tap: no zoom, no pick", (await layerScale(page)) === sTap);
  await page.evaluate(async () => { // double-tap → zoom around crosshair
    const st = document.querySelector("[data-stage]"); const r = st.getBoundingClientRect();
    const f = (type) => st.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: "touch", isPrimary: true, clientX: r.left + 100, clientY: r.top + 200, bubbles: true }));
    f("pointerdown"); f("pointerup"); await new Promise((q) => setTimeout(q, 120)); f("pointerdown"); f("pointerup"); await new Promise((q) => setTimeout(q, 300));
  });
  ok(tag + ": double-tap zooms 2x", Math.abs((await layerScale(page)) / sTap - 2) < 0.01);
  ok(tag + ": tap does not create pick", (await basketPicks(page)).length === 0 && (await page.locator("[data-progress]").textContent()).trim() === "0 / 6");
  const afterDbl = await coords(page);
  ok(tag + ": double-tap zooms around crosshair (crosshair point kept)", Math.abs(afterDbl.x - before.x) <= 1 && Math.abs(afterDbl.y - before.y) <= 1, JSON.stringify([before, afterDbl]));

  // pan + pinch
  const s0 = await layerScale(page);
  await gesture(page, [[box.width / 2, box.height / 2, box.width / 2 - 80, box.height / 2 + 40]]);
  const c1 = await coords(page);
  ok(tag + ": drag pans", c1.x > afterDbl.x && c1.y < afterDbl.y, JSON.stringify(c1));
  await gesture(page, [[box.width / 2 - 40, box.height / 2, box.width / 2 - 90, box.height / 2], [box.width / 2 + 40, box.height / 2, box.width / 2 + 90, box.height / 2]]);
  const s1 = await layerScale(page);
  ok(tag + ": pinch zooms", s1 > s0 * 1.5, s0.toFixed(3) + " → " + s1.toFixed(3));
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-3-zoomed.png" });

  // nudge: exactly 1 master px per tap
  const n0 = await coords(page);
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Nudge right" }).click();
  await page.getByRole("button", { name: "Nudge up" }).click();
  const n1 = await coords(page);
  ok(tag + ": nudge 1px per tap", n1.x === n0.x + 3 && n1.y === n0.y - 1, JSON.stringify([n0, n1]));

  // pick 1 at a known master coordinate
  const target = { x: 2296, y: 1063 };
  ok(tag + ": crosshair reaches X 2296 / Y 1063", await moveCrosshairTo(page, target));
  await main.click();
  await page.waitForTimeout(300);
  const live = await page.locator("[data-live]").textContent();
  ok(tag + ": aria-live announces lock", live === "Pick 1 locked at X 2296, Y 1063", live);
  ok(tag + ": post-lock copy", (await page.locator("[data-stb-mobile]").textContent()).includes("Pick 1 locked. Revealed when judging is done."));
  ok(tag + ": saved pick equals master coordinate", JSON.stringify((await basketPicks(page))[0]) === JSON.stringify(target), JSON.stringify((await basketPicks(page))[0]));
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-4-locked.png" });

  // more picks
  for (let i = 2; i <= 6; i++) {
    await gesture(page, [[box.width / 2, box.height / 2, box.width / 2 + (i % 2 ? 30 : -25), box.height / 2 + (i % 3 ? 20 : -30)]]);
    await main.click();
    await page.waitForTimeout(200);
  }
  ok(tag + ": 6 picks placed", (await basketPicks(page)).length === 6 && (await page.locator("[data-progress]").textContent()).trim() === "6 / 6");
  const payLabel = (await main.textContent()).trim();
  ok(tag + ": pay button", /^Pay R[\d\s,.\u00a0]+ and lock picks$/.test(payLabel), payLabel);

  // sheet up
  await page.getByRole("button", { name: "Show order details" }).click();
  await page.waitForTimeout(300);
  const sheetTxt = await page.locator("[data-sheet]").textContent();
  ok(tag + ": sheet expands with subtotal + edit basket", sheetTxt.includes("Subtotal") && sheetTxt.includes("Edit basket"), sheetTxt.slice(0, 140));
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-5-sheet.png" });
  await page.getByRole("button", { name: "Hide order details" }).click();

  // round-trip: reload, reopen, tap chip 1 → crosshair back on the saved point
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Play · 6 \/ 6/ }).click();
  await page.waitForFunction(() => !document.querySelector("[data-main]").disabled, null, { timeout: 30000 });
  await page.getByRole("button", { name: /^Pick 1 at X 2296, Y 1063/ }).click();
  await page.waitForTimeout(300);
  ok(tag + ": reload round-trip redraws pick 1 at same image point", JSON.stringify(await coords(page)) === JSON.stringify(target), JSON.stringify(await coords(page)));
  const pin = await page.evaluate(() => { const st = document.querySelector("[data-stage]").getBoundingClientRect(); const p = document.querySelector("[data-stage] > div.pointer-events-none.absolute.left-0.top-0[aria-hidden]"); const m = p?.style.transform.match(/translate3d\(([-\d.e]+)px, ?([-\d.e]+)px/); return m ? { dx: +m[1] - st.width / 2, dy: +m[2] - st.height / 2 } : null; });
  ok(tag + ": pin 1 drawn under crosshair", pin && Math.abs(pin.dx) < 4 && Math.abs(pin.dy) < 4, JSON.stringify(pin));
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-6-reload.png" });

  await main.click(); // Pay → existing checkout panel
  await page.waitForTimeout(800);
  ok(tag + ": pay opens existing checkout panel", await page.locator("#stb-pay").isVisible());
  await page.screenshot({ path: "/tmp/edge-stb-" + tag + "-7-pay.png" });
}

async function widthCase(browser, user, width) {
  const ctx = await setup(browser, { viewport: { width, height: width < 768 ? 812 : 900 }, hasTouch: width < 768, isMobile: width < 768, deviceScaleFactor: 2 }, user, null);
  const page = await ctx.newPage();
  await page.goto(BASE + "/play/" + SLUG, { waitUntil: "networkidle" });
  const target = { x: 2296, y: 1063 };
  if (width < 768) {
    await page.getByRole("button", { name: /^Play · / }).click();
    await page.waitForFunction(() => !document.querySelector("[data-main]").disabled, null, { timeout: 30000 });
    await moveCrosshairTo(page, target);
    await page.locator("[data-main]").click();
  } else {
    const cv = page.locator('[aria-label^="Spot the Ball image"] canvas').first();
    await cv.waitFor();
    await page.waitForTimeout(1000);
    const b = await cv.boundingBox();
    const s = Math.max(b.width / 3200, b.height / 2133);
    const x = b.x + (b.width - 3200 * s) / 2 + target.x * s + s / 2 * 0, y = b.y + (b.height - 2133 * s) / 2 + target.y * s;
    await page.mouse.click(x, y);
    const btn = page.getByRole("button", { name: /Confirm pick/ });
    const lbl = await btn.textContent();
    // a click lands within one screen pixel; correct with arrow keys like a player would
    const m = lbl.match(/X (\d+) \/ Y (\d+)/);
    await btn.click();
    let pk = (await basketPicks(page))[0];
    for (let i = 0; i < 6 && (pk.x !== target.x || pk.y !== target.y); i++) {
      const key = pk.x < target.x ? "ArrowRight" : pk.x > target.x ? "ArrowLeft" : pk.y < target.y ? "ArrowDown" : "ArrowUp";
      await page.locator('[aria-label^="Spot the Ball image"]').press(key);
      pk = (await basketPicks(page))[0];
    }
    if (m) console.log("   desktop click landed at", m[1], m[2]);
  }
  const saved = (await basketPicks(page))[0];
  await ctx.close();
  return saved;
}

setTimeout(() => { console.log("GLOBAL TIMEOUT"); fs.writeFileSync("/tmp/edge-stb-e2e.json", JSON.stringify(results, null, 1)); process.exit(2); }, 14 * 60e3);
const user = process.env.REUSE ? { ...JSON.parse(fs.readFileSync("/tmp/edge-stb-user.json")), session: await (await fetch(SB + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify(JSON.parse(fs.readFileSync("/tmp/edge-stb-user.json"))) })).json() } : await makeUser();
fs.writeFileSync("/tmp/edge-stb-user.json", JSON.stringify({ id: user.id, email: user.email, password: user.password }));
try {
  const wk = await webkit.launch();
  await mobileFlow(wk, devices["iPhone 13"] ? { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, "iphone", user);
  await wk.close();
  const cr = await chromium.launch();
  await mobileFlow(cr, devices["Pixel 7"], "android", user);
  const saved = [];
  for (const w of [375, 768, 1440]) saved.push(await widthCase(cr, user, w).catch((e) => (console.log(w, String(e).slice(0, 200)), null)));
  ok("identical saved values at 375/768/1440", saved.every((s) => s && s.x === 2296 && s.y === 1063), JSON.stringify(saved));
  await cr.close();
} catch (e) { ok("run", false, String(e && e.stack || e)); }
fs.writeFileSync("/tmp/edge-stb-e2e.json", JSON.stringify(results, null, 1));
console.log(results.filter((r) => r.pass).length + "/" + results.length + " passed");
process.exit(0);
