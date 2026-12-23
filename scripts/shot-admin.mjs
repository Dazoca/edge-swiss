import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
for (const l of fs.readFileSync(".env.local","utf8").split("\n")){const m=l.match(/^([A-Z_]+)=(.*)$/);if(m)process.env[m[1]]??=m[2];}
const U=process.env.NEXT_PUBLIC_SUPABASE_URL,P=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
async function tok(email){const s=createClient(U,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});const {data}=await s.auth.admin.generateLink({type:"magiclink",email});const r=await createClient(U,P,{auth:{persistSession:false}}).auth.verifyOtp({token_hash:data.properties.hashed_token,type:"magiclink"});return r.data.session.access_token;}
const B="http://localhost:3311", b=await chromium.launch();
for (const [n,e] of [["anon",null],["member","mock-player@mock.edge-swiss.test"],["admin","dario@millicrowd.com"]]){
 const c=await b.newContext({viewport:{width:1280,height:800}});
 if(e) await c.addCookies([{name:"es_admin_at",value:await tok(e),url:B}]);
 const p=await c.newPage(); const r=await p.goto(B+"/admin"); await p.waitForTimeout(1500);
 await p.screenshot({path:`/tmp/edge-admin-${n}.png`}); console.log(n,r.status(),p.url());}
await b.close();