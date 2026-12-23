import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const prefix = process.argv[2] ?? "before";
const shots = [
  ["/", "home"],
  ["/prizes", "prizes"],
  ["/prizes/vw-polo-gti", "prize"],
];
const sizes = [
  ["1440", 1440, 1000],
  ["390", 390, 844],
];
const b = await chromium.launch();
for (const [tag, width, height] of sizes) {
  const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  for (const [path, name] of shots) {
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: "networkidle", timeout: 60000 });
    await p.waitForTimeout(900);
    // Scroll through the page so IntersectionObserver reveals fire, then return to top.
    await p.evaluate(async () => {
      const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 220));
      }
      window.scrollTo(0, 0);
    });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/edge-premium-${prefix}-${name}-${tag}.png`, fullPage: true });
    await p.close();
    console.log("shot", prefix, name, tag);
  }
  await ctx.close();
}
await b.close();
