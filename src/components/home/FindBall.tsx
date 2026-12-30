"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Width in pixels that the practice distance is given in, like a competition photo. */
const PIXELS = 2400;
/** Radius of the ball as a share of the photo's width. */
const BALL_R = 0.021;
/** The zoom, in screens of scroll: a short hold, the zoom itself, then a rest. */
const HOLD = 0.1, GO = 1.2, LENGTH = 1.55;

const VERTEX = `attribute vec3 dot;attribute float z;uniform vec2 size,turn,ball,at;uniform vec4 view;uniform vec3 mouse;uniform float ratio,backing,zoom,big;varying float black;
void main(){
  float s=view.w*.5*4.568,far=abs(z);vec2 mid=view.xy+view.zw*.5;
  /* turn everything around the ball */
  vec3 w=vec3((dot.xy-ball)/s*far+(ball-mid)/s*(far-7.35),far-7.35);
  float cx=cos(turn.x),sx=sin(turn.x),cy=cos(turn.y),sy=sin(turn.y);
  w=vec3(w.x*cx+w.z*sx,w.y,w.z*cx-w.x*sx);w=vec3(w.x,w.y*cy-w.z*sy,w.z*cy+w.y*sy);
  float near=max(2.5,w.z+7.35);vec2 p=mid+((ball-mid)/s*7.35+w.xy)/near*s;float r=dot.z*far/near;
  /* a soft lens under the mouse */
  vec2 m=p-mouse.xy;float e=smoothstep(mouse.z,0.,length(m));p+=m*e*.42;r*=1.+e*.6;
  /* players get a black disc behind them, so the stadium does not show through */
  black=backing;if(backing>.5)r=view.z/170.;
  p=at+(p-ball)*zoom;r*=zoom;
  gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);gl_PointSize=r<.45?0.:min(big,r*2.*ratio+1.);
}`;
const FRAGMENT = `precision mediump float;varying float black;
void main(){float d=length(gl_PointCoord-.5),a=1.-smoothstep(black>.5?.4:.34,.5,d);gl_FragColor=vec4(mix(vec3(.918,1.,.976),vec3(.051,.051,.055),black)*a,a);}`;
const UNIFORMS = ["size", "turn", "ball", "at", "view", "mouse", "ratio", "backing", "zoom", "big"] as const;

type Pt = [number, number];
type Grids = { players: Float32Array; stadium: Float32Array; depth: Uint8Array };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mirror = (u: number) => (u < 0 ? -u : u > 1 ? 2 - u : u);
const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const halves = (s: string) => {
  const b = bytes(s), a = new Float32Array(b.length * 2);
  b.forEach((v, i) => { a[i * 2] = (v >> 4) / 15; a[i * 2 + 1] = (v & 15) / 15; });
  return a;
};
const sample = (a: Float32Array, w: number, h: number, u: number, v: number) => {
  const x0 = clamp(u) * (w - 1.01), y0 = clamp(v) * (h - 1.01), x = x0 | 0, y = y0 | 0, f = x0 - x, g = y0 - y, i = y * w + x;
  return (a[i] * (1 - f) + a[i + 1] * f) * (1 - g) + (a[i + w] * (1 - f) + a[i + w + 1] * f) * g;
};

function program(gl: WebGLRenderingContext) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const dot = gl.getAttribLocation(prog, "dot"), z = gl.getAttribLocation(prog, "z");
  gl.enableVertexAttribArray(dot); gl.enableVertexAttribArray(z);
  gl.vertexAttribPointer(dot, 3, gl.FLOAT, false, 16, 0);
  gl.vertexAttribPointer(z, 1, gl.FLOAT, false, 16, 12);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
}

/**
 * The home hero. The match with its ball missing: tap where it was and the ball drops in,
 * with the distance. Then the ball opens and the prizes (children) are inside it.
 * This is practice on a decorative picture. It never touches a paid competition photo.
 * Without JavaScript, or with reduced motion, it is a hero followed by a prize section.
 */
export function FindBall({ children, clock }: { children: ReactNode; clock?: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [miss, setMiss] = useState<number | null>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const el = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const long = el(".fb-long"), hero = el(".fb-hero"), pic = el(".fb-pic"), say = el(".fb-say"), inner = el(".fb-ball"), anchor = el(".fb-anchor");
    const ballEl = el(".fb-dot"), pin = el(".fb-pin"), ring = el(".fb-ring"), line = el<SVGLineElement>("line");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches, hover = window.matchMedia("(hover: hover)").matches;
    const ac = new AbortController(), on = { signal: ac.signal };

    root.classList.toggle("is-zoom", !calm);

    const makeCanvas = () => {
      const c = document.createElement("canvas");
      c.tabIndex = 0;
      c.setAttribute("role", "application");
      c.setAttribute("aria-label", "A match photo made of dots, with the ball missing. Tap where the ball was, or use the arrow keys and press Enter.");
      return c;
    };
    let canvas = makeCanvas();
    let gl = canvas.getContext("webgl", { alpha: true, antialias: false }), U = gl && program(gl), flat: CanvasRenderingContext2D | null = null;
    if (!gl || !U) { gl = null; canvas = makeCanvas(); flat = canvas.getContext("2d"); }
    pic.prepend(canvas);
    const big = gl ? (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] : 0;

    let grids: Grids | null = null, centre: Pt = [0.4388, 0.1817];
    let W = 0, H = 0, D = 1, R = 0, K = 1, fix: Pt = [0, 0], view = { x: 0, y: 0, w: 1, h: 1 }, ball: [number, number, number] = [0, 0, 1];
    let total = 0, behind = 0, target = 0, p = 0, zoom = 1, at: Pt = [0, 0], rest = false, guess: Pt | null = null, cursor: Pt | null = null;
    let mouse = [-999, -999, 0], aim: Pt = [0, 0], turn: Pt = [0, 0], time = 0, last = 0, raf = 0, seen = true, alive = true;

    const top = () => parseFloat(getComputedStyle(el(".fb-stage")).top) || 0;
    const scrolled = () => (calm || !H ? 0 : Math.min(LENGTH, Math.max(0, (top() - long.getBoundingClientRect().top) / H)));

    /** Where the photo sits, and how far the ball must grow to cover the screen. */
    const measure = () => {
      W = hero.clientWidth; H = hero.clientHeight;
      if (!W || !H) return;
      /* wide: the whole match. Phone: crop in on the gap, the keeper's gloves and the striker */
      let w = W, h = W / 1.6;
      if (W >= 768) { if (h < H) { h = H; w = H * 1.6; } } else { h = Math.max(H * 0.86, W * 1.25); w = h * 1.6; }
      view = { x: (W - w) / 2, y: 0, w, h };
      ball = [view.x + centre[0] * w, centre[1] * h, BALL_R * w];
      R = Math.hypot(W, H) / 2 + 3;
      K = R / ball[2];
      fix = [(K * ball[0] - W / 2) / (K - 1), (K * ball[1] - H / 2) / (K - 1)];
      root.style.setProperty("--fb-r", `${R}px`);
      long.style.height = calm ? "" : `${(LENGTH + 1) * H}px`;
      anchor.style.top = calm ? "" : `${LENGTH * H}px`;
      dots();
      place();
      draw();
    };

    /** Lay the dots out for this screen. */
    const dots = () => {
      D = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * D; canvas.height = H * D;
      total = 0;
      if (!grids) return;
      const { players, stadium, depth } = grids, wide = W >= 768, { x: x0, w, h } = view;
      const n = gl ? (wide ? 38000 : 20000) : wide ? 9000 : 5000, side = gl ? Math.max(W * 0.22, w * 0.1) : 0;
      const gap = Math.sqrt((gl ? ((W + 2 * side) * H + W * H * 0.25) * 0.74 : W * H * 0.8) / (n * 0.866));
      /* the picture ends just behind the headline */
      const f0 = Math.min(wide ? 0.5 : 0.62, say.offsetTop / H - 0.13), f1 = wide ? 0.26 : 0.22;
      const fade = (y: number) => 1 - smooth((y / H - f0) / f1);
      const deep = (u: number, v: number) => depth[Math.min(149, (v * 150) | 0) * 240 + Math.min(239, (u * 240) | 0)];
      const A: number[] = [], B: number[] = [];
      const grid = (a: number, b: number, fn: (x: number, y: number, u: number, v: number) => void) => {
        let j = 0;
        for (let y = -gap; y <= H; y += gap * 0.866, j++) for (let x = a + (j % 2 ? gap / 2 : 0); x <= b; x += gap) fn(x, y, (x - x0) / w, y / h);
      };
      grid(-side, W + side, (x, y, u, v) => {
        if (flat && v >= 0 && v <= 1 && deep(u, v)) return;
        const l = sample(stadium, 240, 150, mirror(u), mirror(v)) * 0.8 * fade(y);
        if (l > 0.004) A.push(x, y, gap * 0.62 * Math.sqrt(l), mix(9.7, 8.5, smooth((u - 0.84) / 0.1)));
      });
      grid(0, W, (x, y, u, v) => {
        if (v < 0 || v > 1 || fade(y) < 0.02) return;
        const d = deep(u, v);
        if (d) B.push(x, y, gap * 0.62 * Math.sqrt(sample(players, 480, 300, u, v) * fade(y)), 5.8 + ((d - 1) / 254) * 3.2);
      });
      behind = A.length / 4;
      const all = new Float32Array(A.length + B.length);
      all.set(A); all.set(B, A.length);
      total = all.length / 4;
      if (gl) { gl.viewport(0, 0, canvas.width, canvas.height); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW); return; }
      if (!flat) return;
      flat.setTransform(D, 0, 0, D, 0, 0); flat.clearRect(0, 0, W, H); flat.fillStyle = "#eafff9"; flat.beginPath();
      for (let i = 0; i < all.length; i += 4) if (all[i + 2] > 0.3) { flat.moveTo(all[i] + all[i + 2], all[i + 1]); flat.arc(all[i], all[i + 1], all[i + 2], 0, 6.2832); }
      flat.fill();
    };

    /** Put everything where the zoom has got to. */
    const place = () => {
      const t = calm ? 0 : clamp((p - HOLD) / GO), s = guess ? 1 : smooth(p / HOLD);
      zoom = Math.pow(K, smooth(t));
      at = [fix[0] + (ball[0] - fix[0]) * zoom, fix[1] + (ball[1] - fix[1]) * zoom];
      rest = t >= 1;
      ballEl.style.visibility = s > 0 && t === 0 ? "visible" : "hidden";
      ballEl.style.width = ballEl.style.height = `${2 * ball[2]}px`;
      ballEl.style.margin = `${-ball[2]}px`;
      ballEl.style.transform = `translate(${at[0]}px,${at[1]}px) scale(${Math.max(0.001, s)})`;
      pic.style.visibility = rest ? "hidden" : "";
      if (!calm) {
        const n = zoom / K;
        /* the ball is lime from outside; the light goes down as you go in */
        inner.style.setProperty("--fb-in", rest ? "#0d0d0e" : `color-mix(in srgb, #d4ff4a ${Math.round(100 * (1 - smooth((t - 0.3) / 0.13)))}%, #0d0d0e)`);
        inner.style.visibility = t > 0 ? "visible" : "hidden";
        inner.style.transform = rest ? "none" : `translate(${at[0] - (W / 2) * n}px,${at[1] - (H / 2) * n}px) scale(${n})`;
        inner.style.clipPath = rest ? "none" : `circle(${R}px at 50% 50%)`;
        const o = 1 - clamp((t - 0.02) / 0.2);
        say.style.opacity = String(o); say.style.visibility = o > 0 ? "" : "hidden"; say.style.transform = `translateY(${(1 - o) * 30}px)`;
      }
      if (guess) {
        const x = fix[0] + (view.x + guess[0] * view.w - fix[0]) * zoom, y = fix[1] + (guess[1] * view.h - fix[1]) * zoom;
        pin.style.visibility = line.style.visibility = rest ? "hidden" : "visible";
        pin.style.transform = `translate(${x}px,${y}px) scale(${Math.min(zoom, 6)})`;
        line.setAttribute("x1", String(x)); line.setAttribute("y1", String(y)); line.setAttribute("x2", String(at[0])); line.setAttribute("y2", String(at[1]));
      }
      root.toggleAttribute("data-aim", !guess && t === 0 && hover);
      if (t > 0 || guess) ring.style.opacity = "0";
    };

    const draw = () => {
      if (!gl || !U || !total || rest || gl.isContextLost()) return;
      const swing = calm ? 0 : Math.pow(1 - clamp(time / 2.4), 3), k = 1 / (1 + (zoom - 1) * 0.6), m = zoom > 1.02 ? [-999, -999, 0] : mouse;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.size, W, H); gl.uniform2f(U.ball, ball[0], ball[1]); gl.uniform2f(U.at, at[0], at[1]);
      gl.uniform4f(U.view, view.x, view.y, view.w, view.h);
      gl.uniform2f(U.turn, (turn[0] + 0.42 * swing) * k, (turn[1] + 0.08 * swing) * k);
      gl.uniform3f(U.mouse, m[0], m[1], m[2]);
      gl.uniform1f(U.ratio, D); gl.uniform1f(U.zoom, zoom); gl.uniform1f(U.big, big);
      gl.uniform1f(U.backing, 0); gl.drawArrays(gl.POINTS, 0, behind);
      gl.uniform1f(U.backing, 1); gl.drawArrays(gl.POINTS, behind, total - behind);
      gl.uniform1f(U.backing, 0); gl.drawArrays(gl.POINTS, behind, total - behind);
    };

    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016), e = 1 - Math.exp(-dt * 4), gap = target - p;
      last = now;
      if (total) time += dt;
      turn = [turn[0] + (aim[0] + Math.sin(time * 0.42) * 0.07 - turn[0]) * e, turn[1] + (aim[1] + Math.sin(time * 0.31) * 0.016 - turn[1]) * e];
      if (gap) { p = Math.abs(gap) < 0.0006 ? target : p + gap * (1 - Math.exp(-dt * 10)); place(); }
      draw();
      play();
    };
    const play = () => { if (alive && !raf && !calm && seen && !document.hidden && !(rest && p === target)) raf = requestAnimationFrame(loop); };

    const answer = (x: number, y: number) => {
      if (guess || p > HOLD) return;
      guess = [(x - view.x) / view.w, y / view.h];
      place();
      if (!calm) ballEl.classList.add("is-drop");
      setMiss(Math.round((Math.hypot(x - ball[0], y - ball[1]) / view.w) * PIXELS));
    };
    const spot = (e: MouseEvent): Pt => { const b = hero.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const showRing = (x: number, y: number, o: number) => { ring.style.transform = `translate(${x}px,${y}px)`; ring.style.opacity = String(o); };

    pic.addEventListener("click", (e) => answer(...spot(e)), on);
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const [x, y] = spot(e);
      mouse = [x, y, W >= 768 ? 150 : 80];
      aim = [(0.5 - x / W) * 0.5, (y / H - 0.5) * 0.08];
      if (!guess && p <= HOLD) showRing(x, y, (e.target as Element).closest("a, button") ? 0 : 1);
    }, on);
    hero.addEventListener("pointerleave", () => { mouse = [-999, -999, 0]; aim = [0, 0]; ring.style.opacity = "0"; }, on);
    canvas.addEventListener("keydown", (e) => {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Pt>)[e.key];
      if (guess || (!d && !(e.key === "Enter" && cursor))) return;
      e.preventDefault();
      if (!d) return answer(...cursor!);
      const s = e.shiftKey ? 40 : 12, c = cursor ?? [W / 2, H * 0.35];
      cursor = [clamp((c[0] + d[0] * s) / W) * W, clamp((c[1] + d[1] * s) / H) * H];
      showRing(...cursor, 1);
    }, on);

    /* the button rides the same zoom as the scroll */
    root.addEventListener("click", (e) => {
      if (calm || !(e.target as Element).closest("[data-go]")) return;
      e.preventDefault();
      const from = window.scrollY, to = long.getBoundingClientRect().top + from - top() + LENGTH * H - 2, t0 = performance.now(), stop = new AbortController();
      const halt = { signal: stop.signal, passive: true } as const;
      for (const name of ["wheel", "touchstart", "keydown"]) window.addEventListener(name, () => stop.abort(), halt);
      const step = (now: number) => {
        if (stop.signal.aborted || !alive) return;
        const k = clamp((now - t0) / 1900);
        window.scrollTo({ top: mix(from, to, smooth(k)), behavior: "instant" });
        if (k < 1) requestAnimationFrame(step);
        else { stop.abort(); inner.focus({ preventScroll: true }); }
      };
      requestAnimationFrame(step);
    }, on);

    window.addEventListener("scroll", () => { target = scrolled(); play(); }, { signal: ac.signal, passive: true });
    document.addEventListener("visibilitychange", play, on);
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault(), on);
    canvas.addEventListener("webglcontextrestored", () => { if (gl && (U = program(gl))) measure(); }, on);

    measure();
    target = p = scrolled();
    place();
    if (window.location.hash === "#prizes") { window.scrollTo({ top: long.getBoundingClientRect().top + window.scrollY - top() + LENGTH * H, behavior: "instant" }); target = p = scrolled(); place(); }

    const ro = new ResizeObserver(() => {
      if (hero.clientWidth === W && Math.abs(hero.clientHeight - H) <= 1) return;
      const v = scrolled(), inside = v > 0 && v < LENGTH;
      measure();
      if (inside) window.scrollTo({ top: long.getBoundingClientRect().top + window.scrollY - top() + v * H, behavior: "instant" });
      target = p = scrolled();
      place(); draw();
    });
    ro.observe(hero);
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; play(); });
    io.observe(hero);

    void Promise.all([import("@/lib/hero/match-picture"), document.fonts.ready]).then(([m]) => {
      if (!alive) return;
      centre = [m.CENTRE[0], m.CENTRE[1]];
      grids = { players: halves(m.PLAYERS), stadium: halves(m.STADIUM), depth: bytes(m.DEPTH) };
      measure();
      canvas.dataset.ready = "";
      play();
    });

    return () => {
      alive = false;
      ac.abort(); ro.disconnect(); io.disconnect();
      cancelAnimationFrame(raf);
      canvas.remove();
    };
  }, []);

  return (
    <section ref={ref} className="fb" aria-label="Find the ball">
      <div className="fb-long">
        <span id="prizes" className="fb-anchor" />
        <div className="fb-stage">
          <div className="fb-hero">
            <div className="fb-pic">
              <svg aria-hidden="true"><line /></svg>
              <i className="fb-dot" aria-hidden="true" />
              <i className="fb-pin" aria-hidden="true" />
              <i className="fb-ring" aria-hidden="true"><b className="fb-mono">Here?</b></i>
            </div>
            <div className="fb-say" aria-live="polite">
              {miss === null ? (
                <h1 key="ask"><span>Find the ball</span><em>Win the prize</em></h1>
              ) : (
                <h1 key="told" className="fb-swap">
                  <span>{miss === 0 ? "Exactly" : <><b className="score">{miss}</b> {miss === 1 ? "pixel" : "pixels"}</>}</span>
                  <em>{miss === 0 ? "on the ball" : "from the ball"}</em>
                </h1>
              )}
              <div className="fb-end">
                {clock}
              {miss === null ? (
                <div key="ask-side" className="fb-side fb-ask">
                  <p className="fb-mono">Free go · nothing to pay</p>
                  <p>The ball is gone from this photo. Tap where you think it was.</p>
                  <div className="fb-act"><a className="fb-link" href="#prizes" data-go>Skip to the prizes ↓</a></div>
                </div>
              ) : (
                <div key="told-side" className="fb-side fb-swap">
                  <p className="fb-mono">That was practice</p>
                  <p>When you play for real, the closest pick wins the prize.</p>
                  <div className="fb-act"><a className="fb-btn" href="#prizes" data-go>Choose your prize ↓</a></div>
                </div>
              )}
              </div>
            </div>
          </div>
          <div className="fb-ball" tabIndex={-1}>{children}</div>
        </div>
      </div>
    </section>
  );
}
