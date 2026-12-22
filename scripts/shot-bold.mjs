import { chromium, webkit, devices } from "playwright";
const base = process.argv[2] || "http://localhost:3077";
const force = async (p) => { for (let y = 0; y < 30000; y += 600) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(50); } await p.evaluate(() => { document.querySelectorAll("[data-sr],[data-count]").forEach((e) => e.setAttribute("data-in", "true")); document.querySelectorAll(".edge-reveal").forEach((e) => e.setAttribute("data-play", "true")); window.scrollTo(0, 0); }); await p.waitForTimeout(1600); };
// Desktop
{
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await ctx.newPage(); await p.goto(base + "/", { waitUntil: "networkidle", timeout: 60000 });
  await force(p); await p.screenshot({ path: "/tmp/edge-bold-home-desktop.png", fullPage: true });
  await p.screenshot({ path: "/tmp/edge-bold-home-desktop-fold.png" });
  const card = p.locator(".edge-pc").nth(1); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  await card.hover(); await p.waitForTimeout(500);
  const box = await card.boundingBox();
  await p.screenshot({ path: "/tmp/edge-bold-card-hover.png", clip: { x: Math.max(0, box.x - 300), y: Math.max(0, box.y - 60), width: Math.min(1440, box.width + 600), height: box.height + 120 } });
  const q = await ctx.newPage(); await q.goto(base + "/prizes/vw-polo-gti", { waitUntil: "networkidle", timeout: 60000 }); await force(q);
  await q.screenshot({ path: "/tmp/edge-bold-prize-desktop.png" });
  await q.screenshot({ path: "/tmp/edge-bold-prize-desktop-full.png", fullPage: true });
  const s = await ctx.newPage(); await s.goto(base + "/prizes", { waitUntil: "networkidle", timeout: 60000 }); await force(s);
  await s.screenshot({ path: "/tmp/edge-bold-prizes-desktop.png" });
  await b.close();
}
// Confetti clip (desktop chromium, local only, basket cleared after)
{
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1000, height: 700 }, recordVideo: { dir: "/tmp/edge-bold-vid", size: { width: 1000, height: 700 } } });
  const p = await ctx.newPage(); await p.goto(base + "/prizes/vw-polo-gti", { waitUntil: "networkidle", timeout: 60000 });
  const btn = p.getByRole("button", { name: /Add to basket/i }).first(); await btn.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  await btn.click(); await p.waitForTimeout(250); await p.screenshot({ path: "/tmp/edge-bold-confetti-frame.png" }); await p.waitForTimeout(1600);
  await p.evaluate(() => localStorage.clear()); const v = p.video(); await ctx.close(); console.log("video", await v.path()); await b.close();
}
// Mobile
{
  const b = await webkit.launch(); const ctx = await b.newContext({ ...devices["iPhone 13"], viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); await p.goto(base + "/", { waitUntil: "networkidle", timeout: 60000 }); await force(p);
  await p.screenshot({ path: "/tmp/edge-bold-home-mobile.png" });
  const q = await ctx.newPage(); await q.goto(base + "/prizes/vw-polo-gti", { waitUntil: "networkidle", timeout: 60000 }); await force(q);
  await q.screenshot({ path: "/tmp/edge-bold-prize-mobile.png" });
  const r = await ctx.newPage(); await r.goto(base + "/prizes", { waitUntil: "networkidle" });
  await r.locator('button[aria-label^="Add ticket"]').first().click(); await r.waitForTimeout(1200);
  await r.screenshot({ path: "/tmp/edge-bold-quickadd-mobile.png" });
  await r.evaluate(() => localStorage.clear());
  await b.close();
}
