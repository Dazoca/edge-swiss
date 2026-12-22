import { chromium, webkit, devices } from "playwright";
const base=process.argv[2]||"http://localhost:3000";
const force=async(p)=>{ for(let y=0;y<30000;y+=600){await p.evaluate(v=>window.scrollTo(0,v),y);await p.waitForTimeout(60);} await p.evaluate(()=>{document.querySelectorAll('[data-sr],[data-count]').forEach(e=>e.setAttribute('data-in','true'));document.querySelectorAll('.edge-reveal').forEach(e=>e.setAttribute('data-play','true'));window.scrollTo(0,0);}); await p.waitForTimeout(1600); };
for (const [eng,name,opts] of [[chromium,"desktop",{viewport:{width:1440,height:1000}}],[webkit,"mobile",{...devices["iPhone 13"],viewport:{width:390,height:844}}]]) {
  const b=await eng.launch(); const ctx=await b.newContext(opts);
  const p=await ctx.newPage(); await p.goto(base+"/",{waitUntil:"networkidle",timeout:60000});
  // real-scroll check: scroll to how + closing, measure opacity of content
  for (const sel of ["section.field-lilac h2, section.field-lilac [data-sr]","section.field-cobalt [data-sr]"]) {
    const el=p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    console.log(name,sel,await el.evaluate(e=>getComputedStyle(e).opacity+" in="+e.getAttribute('data-in')));
  }
  await p.locator("section.field-cobalt").screenshot({path:`/tmp/edge-orange-closing-real-${name}.png`});
  await force(p); await p.screenshot({path:`/tmp/edge-orange-home-${name}.png`,fullPage:true});
  const q=await ctx.newPage(); await q.goto(base+"/prizes/vw-polo-gti",{waitUntil:"networkidle",timeout:60000}); await force(q);
  await q.screenshot({path:`/tmp/edge-orange-prize-${name}.png`}); await q.evaluate(()=>window.scrollTo(0,900)); await q.waitForTimeout(800); await q.screenshot({path:`/tmp/edge-orange-prize-bar-${name}.png`});
  if(name==="mobile"){ const r=await ctx.newPage(); await r.goto(base+"/prizes",{waitUntil:"networkidle"}); await r.locator('button[aria-label^="Add ticket"]').first().click(); await r.waitForTimeout(1200); await r.screenshot({path:"/tmp/edge-orange-quickadd-mobile.png"}); }
  await b.close(); }
