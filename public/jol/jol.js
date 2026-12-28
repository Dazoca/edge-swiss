/* Jol behaviour. Call Jol.start() once the markup is on the page. No dependencies. */
(function(){
const mq=matchMedia("(prefers-reduced-motion: reduce)"),still=()=>mq.matches;
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const css=(n)=>getComputedStyle(document.documentElement).getPropertyValue("--"+n).trim()||n;

/* Split a word into letters that sit unevenly, and leap when you point at them */
const Y=[0,-.05,.04,-.03,.05,-.06,.02,-.04],A=[-3,2,-2,3,-1.5,2.5,-2.5,1.5];
function jump(el){
  if(el.dataset.ready)return;el.dataset.ready=1;el.classList.add("j-jump");const t=el.textContent;el.setAttribute("role","img");el.setAttribute("aria-label",t);el.textContent="";
  [...t].forEach((c,n)=>{const i=document.createElement("i");i.textContent=c===" "?"\u00a0":c;i.setAttribute("aria-hidden","true");i.style.cssText=`--n:${n};--y:${Y[n%8]}em;--a:${A[n%8]}deg`;el.append(i);});
  el.addEventListener("pointerenter",()=>{el.classList.remove("go");void el.offsetWidth;el.classList.add("go");});
}
/* Count up to the number already written in the element */
function count(el,ms){
  const raw=el.dataset.count||(el.dataset.count=el.textContent),to=+raw.replace(/[^\d.]/g,"");if(still()||!to){el.textContent=raw;return;}
  const pre=raw.match(/^\D*/)[0],post=raw.match(/\D*$/)[0],t0=performance.now();ms=ms||1100;
  (function f(t){const p=Math.min(1,Math.max(0,(t-t0)/ms));el.textContent=p===1?raw:pre+Math.round(to*(1-Math.pow(1-p,4))).toString().replace(/\B(?=(\d{3})+$)/g,",")+post;if(p<1)requestAnimationFrame(f);})(t0);
}
/* Repeat the tape so it never runs out, and add the stop button */
function tape(el){
  if(el.dataset.ready)return;el.dataset.ready=1;const run=el.querySelector(".j-tape__run"),w=run.scrollWidth||1;
  for(let i=0;i<Math.ceil(2600/w);i++){const c=run.cloneNode(true);c.setAttribute("aria-hidden","true");el.append(c);}
  const b=document.createElement("button");b.className="j-tape__stop";b.type="button";
  const set=(off)=>{el.classList.toggle("is-off",off);b.setAttribute("aria-label",off?"Start the tape":"Stop the tape");};
  set(still());b.onclick=()=>set(!el.classList.contains("is-off"));el.append(b);
}
/* Countdown. data-to="2027-01-15T18:00:00+02:00" */
function clock(el){
  const cells=$$("div",el),old=[];
  const f=()=>{let s=Math.max(0,Math.floor((new Date(el.dataset.to)-Date.now())/1000));const v=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
    cells.forEach((c,i)=>{if(old[i]===v[i])return;c.querySelector("b").textContent=v[i];if(old[i]!==undefined&&!still()){c.classList.remove("hit");void c.offsetWidth;c.classList.add("hit");}old[i]=v[i];});};
  f();setInterval(f,1000);
}
/* The Stack: drums that spin. Drag one to spin it, or call the returned spin(). */
function stack(cv,bands){
  const g=cv.getContext("2d");let W=0,H=0,D=1,B=[],drag=null,last=0,raf=0;const TILT=.13;
  const pat={
    check(c,b,h){const n=3,k=h/n;for(let y=0;y<n;y++)for(let x=0;x<n*2;x++)if((x+y)%2){c.fillStyle=b.fg;c.fillRect(x*k,y*k,k+.5,k+.5);}return k*n*2;},
    spot(c,b,h){const k=h/2;c.fillStyle=b.fg;for(let y=0;y<2;y++)for(let x=0;x<2;x++){c.beginPath();c.arc(k*(x+.5),k*(y+.5),k*.32,0,7);c.fill();}return h;},
    stripe(c,b,h){const k=h*.3;c.fillStyle=b.fg;c.fillRect(0,0,k,h);return k*2;},
    wave(c,b,h){const p=h*1.1;c.strokeStyle=b.fg;c.lineWidth=h*.17;for(const y of[.2,.62,1.04]){c.beginPath();for(let x=-10;x<=p+10;x++)c.lineTo(x,h*y-h*.05+Math.sin(x/p*Math.PI*2)*h*.13);c.stroke();}return p;}
  };
  function build(){
    D=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=W*D;cv.height=H*D;
    const Rm=W/2-2,cap=Rm*TILT,sum=bands.reduce((a,b)=>a+b.h,0),unit=(H-cap*2-6)/sum;let y=cap+3;
    B=bands.map((b,i)=>{
      const R=Rm*(b.r||1),h=b.h*unit,C=Math.PI*2*R,o={...b,R,h,y,C,bg:css(b.bg),fg:css(b.fg),cap:css(b.cap||b.fg),rot:B[i]?B[i].rot:(b.at||0),v:B[i]?B[i].v:b.speed,base:b.speed};y+=h;
      const u=document.createElement("canvas"),uc=u.getContext("2d");let w;
      if(b.text){const fs=h*(b.size||.8);uc.font=`400 ${fs}px "Bagel Fat One"`;w=uc.measureText(b.text).width+fs*.45;}
      else w=pat[b.pattern](uc,o,h);
      const n=Math.max(1,Math.round(C/w)),cell=C/n;u.width=Math.ceil(w*D);u.height=Math.ceil(h*D);uc.scale(D,D);uc.fillStyle=o.bg;uc.fillRect(0,0,w,h);
      if(b.text){const fs=h*(b.size||.8);uc.font=`400 ${fs}px "Bagel Fat One"`;uc.fillStyle=o.fg;uc.textBaseline="alphabetic";uc.fillText(b.text,fs*.2,h/2+fs*.35);}else pat[b.pattern](uc,o,h);
      const t=document.createElement("canvas");t.width=Math.ceil((C+cell)*D);t.height=u.height;const tc=t.getContext("2d");tc.fillStyle=o.bg;tc.fillRect(0,0,t.width,t.height);for(let k=0;k<=n;k++)tc.drawImage(u,0,0,u.width-1,u.height,Math.round(k*cell*D),0,Math.round((k+1)*cell*D)-Math.round(k*cell*D),u.height);
      o.t=t;return o;});
    draw();
  }
  function draw(){
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    for(let i=B.length-1;i>=0;i--){const b=B[i],cx=W/2,ry=b.R*TILT,st=1.5;
      for(let x=-b.R;x<b.R;x+=st){const a=Math.asin(x/b.R),a2=Math.asin(Math.min(1,(x+st)/b.R));let u=((a+b.rot)*b.R)%b.C;if(u<0)u+=b.C;
        g.drawImage(b.t,u*D,0,Math.max(1,(a2-a)*b.R*D),b.t.height,cx+x,b.y+ry*Math.cos(a),st+.7,b.h);}
      /* one hard shadow, like a cartoon */
      g.fillStyle="rgba(14,11,18,.17)";g.beginPath();const s0=Math.asin(.74);
      for(let a=s0;a<=1.571;a+=.04)g.lineTo(cx+b.R*Math.sin(a),b.y+ry*Math.cos(a));g.lineTo(cx+b.R,b.y);g.lineTo(cx+b.R,b.y+b.h);for(let a=1.57;a>=s0;a-=.04)g.lineTo(cx+b.R*Math.sin(a),b.y+b.h+ry*Math.cos(a));g.fill();
      g.fillStyle=b.cap;g.beginPath();g.ellipse(cx,b.y,b.R,ry,0,0,7);g.fill();}
  }
  function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;let moving=!still();
    B.forEach((b,i)=>{if(drag&&drag.i===i)return;const goal=still()?0:b.base;b.v+=(goal-b.v)*Math.min(1,dt*1.3);b.rot+=b.v*dt;if(Math.abs(b.v)>.01)moving=true;});
    draw();raf=moving||drag?requestAnimationFrame(tick):0;}
  const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick);}};
  const hit=(e)=>{const y=e.clientY-cv.getBoundingClientRect().top;return B.findIndex((b)=>y<b.y+b.h+b.R*TILT*.6);};
  cv.addEventListener("pointerdown",(e)=>{const i=hit(e);if(i<0)return;drag={i,x:e.clientX,t:e.timeStamp};B[i].v=0;cv.setPointerCapture(e.pointerId);go();});
  cv.addEventListener("pointermove",(e)=>{if(!drag)return;const b=B[drag.i],dx=e.clientX-drag.x,dt=Math.max(1,e.timeStamp-drag.t);b.rot-=dx/b.R;b.v=-dx/b.R/dt*1000;drag.x=e.clientX;drag.t=e.timeStamp;});
  const end=()=>{drag=null;go();};cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  mq.addEventListener("change",go);
  new ResizeObserver(build).observe(cv);new MutationObserver(build).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  document.fonts.load('400 40px "Bagel Fat One"').catch(()=>{}).then(()=>{build();if(!still())go();});
  return{spin(){if(still()){B.forEach((b,i)=>{b.rot+=i%2?.7:-.7;});draw();return;}B.forEach((b,i)=>{b.v=(i%2?1:-1)*(5+i*1.3);});go();}};
}
/* Tear a ticket. Calls done() when the stub has gone. */
function tear(el,done){if(el.classList.contains("is-torn"))return;el.classList.add("is-torn");setTimeout(done||(()=>{}),still()?0:620);}

function start(r){$$("[data-jump]",r).forEach(jump);$$(".j-tape",r).forEach(tape);$$("[data-to]",r).forEach(clock);
  const io=new IntersectionObserver((es)=>es.forEach((e)=>{if(e.isIntersecting){count(e.target);io.unobserve(e.target);}}));$$("[data-count]",r).forEach((e)=>{e.dataset.count=e.textContent;io.observe(e);});}
window.Jol={start,jump,count,tape,clock,stack,tear};
})();
