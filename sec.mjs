import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
const p = await ctx.newPage();
await p.goto('https://edge-swiss.vercel.app/?cb='+Date.now(), { waitUntil: 'networkidle' }).catch(()=>{});
await p.waitForTimeout(2000);
for (let i=1;i<=5;i++) { await p.evaluate(y => window.scrollTo(0, y), i*1000); await p.waitForTimeout(900); await p.screenshot({ path: '/tmp/sec-'+i+'.png' }); console.log('shot', i); }
await b.close();
