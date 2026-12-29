"use client";

import { useEffect, useRef } from "react";
import { Countdown } from "./Countdown";
import { BasketLink } from "@/components/basket/BasketLink";

/**
 * The scrolling home — the prototype's 3-follow-the-ball.js (roll), ported
 * closely: the same 9 scenes, the same scene table, the same vertex shader
 * that tweens every dot between two lists, 26,000 dots on desktop / 15,000
 * on phones, the same ball that flies between scenes and the same scroll
 * maths. The look depends on it.
 */

// ---- helpers, verbatim from the prototype --------------------------------
const cl = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => {
  v = cl(v);
  return v * v * (3 - 2 * v);
};
const mixf = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const HEX = (h: string): [number, number, number] => [
  parseInt(h.substr(1, 2), 16),
  parseInt(h.substr(3, 2), 16),
  parseInt(h.substr(5, 2), 16),
];
const HUES: [number, number, number][] = [
  "#ffd02e",
  "#ff7fae",
  "#6fe3a1",
  "#ff6a1a",
  "#b79bff",
  "#ffffff",
].map(HEX);

// ---- the scene table, verbatim -------------------------------------------
type SceneDef = {
  k: string;
  bg: string;
  o: string;
  h: number;
  gl?: number;
  p?: string;
  a?: number;
};

// the prize cut-out pictures (the shot over the card)
const SHOT_PIC: Record<string, string> = {
  vespa: "/prizes/vespa.webp",
  coin: "/prizes/coin.webp",
  mask: "/prizes/mask.webp",
};
const boxRect: Record<string, [number, number, number, number]> = {};

const SC: SceneDef[] = [
  { k: "match", bg: "#07060a", o: "#ffffff", h: 0.9, gl: 0 },
  { k: "vespa", p: "vespa", bg: "#b79bff", o: "#3a0a3f", h: 0.62 },
  { k: "coin", p: "krugerrand", bg: "#ff7fae", o: "#3a0a3f", h: 0.62 },
  { k: "mask", p: "maldives", bg: "#2b50ff", o: "#ffffff", h: 0.62 },
  { k: "n27", bg: "#0b090e", o: "#ffffff", h: 0.8, gl: 0.05 },
  { k: "pins", bg: "#0b090e", o: "#ffffff", h: 0.8, gl: 0.05 },
  { k: "close", bg: "#2b50ff", o: "#ffffff", h: 1 },
  { k: "days", bg: "#ff7fae", o: "#3a0a3f", h: 0.9 },
  { k: "mark", bg: "#0b090e", o: "#ffffff", h: 0.5, gl: 0.04 },
];
let acc = 0;
SC.forEach((s, i) => {
  s.a = acc;
  acc += s.h + (i < SC.length - 1 ? 1.15 : 0);
});
const LEN = acc;

const VS = `attribute vec3 a,b;attribute vec4 ca,cb;attribute float n;uniform vec2 R,I;uniform vec3 M;uniform float u,D,sh,wv,tm;varying vec4 c;
void main(){float t=clamp((u*1.55-n*.55),0.,1.);t=t*t*(3.-2.*t);vec2 p=mix(a.xy,b.xy,t);float k=sin(t*3.14159);vec2 d=p-I;float l=length(d)+1.;p+=d/l*k*(60.+260.*fract(n*7.3))*(R.x<760.?.55:1.);p.y-=k*k*(40.+120.*fract(n*3.1));
float r=mix(a.z,b.z,t)*(1.+k*.5);if(wv>0.){float x=fract(tm*.13)*1.5-.25,w=exp(-pow((p.x/R.x-x)*9.,2.))*smoothstep(.62,.2,p.y/R.y);r*=1.+w*.5*wv;p.y-=w*9.*wv;}
vec2 m=p-M.xy;float q=length(m);float e=smoothstep(M.z,0.,q);p+=m/(q+1.)*e*e*M.z*.34;r*=1.+e*.45;
r*=sh;c=mix(ca,cb,t);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=r<.45?0.:r*2.*D+1.;}`;

const FS = `precision mediump float;varying vec4 c;uniform float px;void main(){float d=length(gl_PointCoord-.5);float w=fwidthish;gl_FragColor=vec4(c.rgb,1.)*(1.-smoothstep(.5-w,.5,d));}`.replace(
  "fwidthish",
  "px",
);

type Packed = { o: Float32Array; c: Uint8Array };

export function RollHome() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrapRef.current;
    if (!root) return;
    let dead = false;
    (async () => {
      const { default: MAPS } = await import("@/lib/dots/maps.json");
      const { compLum, BALL } = await import("@/lib/dots/photos");
      if (dead) return;
      const stage = stageRef.current;
      if (!stage) return;
      start(root, stage, MAPS as Record<string, { w: number; h: number; d: string }>, compLum, BALL);
    })();
    return () => {
      dead = true;
    };
  }, []);

  return (
    <main className="x x-roll" tabIndex={0} aria-label="Edge Swiss, follow the ball">
      <div className="x-len" ref={wrapRef}>
        <div className="x-stage" ref={stageRef}>
          <div className="bg a" />
          <div className="bg b" />
          <div className="x-sc back" data-i="1">
            <h2 className="x-d big x-fitw" style={{ left: "50%", top: "9%", transform: "translateX(-50%)", lineHeight: 0.95 }}>Vespa</h2>
          </div>
          <div className="x-sc back" data-i="2">
            <h2 className="x-d big x-fitw" style={{ left: "50%", top: "9%", transform: "translateX(-50%)", lineHeight: 0.95 }}>Krugerrand</h2>
          </div>
          <div className="x-sc back" data-i="3">
            <h2 className="x-d big x-fitw" style={{ left: "50%", top: "9%", transform: "translateX(-50%)", lineHeight: 0.95 }}>Maldives</h2>
          </div>
          <canvas aria-hidden="true" />
          <div className="x-shot">
            <img alt="" />
          </div>
          <svg className="ln" aria-hidden="true">
            <line strokeWidth={6} strokeLinecap="round" strokeDasharray="0 14" />
          </svg>
          <i className="x-win" aria-hidden="true" />
          <b className="x-gp" hidden />
          <div className="x-sc front" data-i="0">
            <h1 className="x-d big x-h0" aria-label="Find it">Fınd ıt</h1>
            <Countdown closesAt="2027-01-15T18:00:00+02:00" />
            <p className="sm x-s0" data-say="1" role="status">
              The ball is gone. Tap where it was, or scroll and follow it.
            </p>
          </div>
          <div className="x-sc front" data-i="1">
            <p className="sm x-rw"><b style={{ fontWeight: 700 }}>Vespa</b><br />Worth R115,000<br />or R92,000 in cash</p>
          </div>
          <div className="x-sc front" data-i="2">
            <p className="sm x-rw"><b style={{ fontWeight: 700 }}>Krugerrand</b><br />Worth R500,000<br />or R400,000 in cash</p>
          </div>
          <div className="x-sc front" data-i="3">
            <p className="sm x-rw"><b style={{ fontWeight: 700 }}>Maldives</b><br />Worth R280,000<br />or R224,000 in cash</p>
          </div>
          <div className="x-sc front" data-i="4">
            <p className="sm x-s4">27 patches, 27 prizes. All in one competition this month.</p>
          </div>
          <div className="x-sc front" data-i="5">
            <h2 className="x-d big x-h5">Every dot is a pin</h2>
            <p className="sm x-s5">Everyone plays the same photo. You place yours and wait.</p>
          </div>
          <div className="x-sc front" data-i="6">
            <h2 className="x-d big x-h6">Closest wins</h2>
            <p className="sm x-s6">The judges mark the ball. The nearest pin of all wins the prize on its ticket.</p>
          </div>
          <div className="x-sc front" data-i="7">
            <h2 className="x-d big x-h7" data-days="1">17<br />days</h2>
            <p className="sm x-s7">Pins close on 15 January 2027 at 18:00.</p>
          </div>
          <div className="x-sc front" data-i="8">
            <h2 className="x-d" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>Edge Swiss</h2>
            <p className="sm x-s8">18+ only. South African residents. Play responsibly.</p>
            <a className="x-dot sm x-e8" href="/prizes" style={{ ["--b" as string]: "#ffffff", ["--c" as string]: "#0b090e" }}>See the<br />prizes</a>
          </div>
          <a className="x-rb mute" href="/prizes" draggable={false}><span /></a>
          <header className="x-nav">
            <a className="x-d x-mark" href="/" aria-label="Edge Swiss home"><span aria-hidden="true">edge swıss</span><i /></a>
            <nav aria-label="Main">
              <a href="/prizes">Prizes</a>
              <a href="/how-it-works">How it works</a>
              <a href="/winners">Winners</a>
              <a href="/account">Account</a>
            </nav>
            <BasketLink className="x-basket-link" />
          </header>
          <div className="x-prog" role="group" aria-label="Jump to" />
        </div>
      </div>
    </main>
  );
}

function start(
  host: HTMLDivElement,
  stage: HTMLDivElement,
  MAPS: Record<string, { w: number; h: number; d: string }>,
  lum: (u: number, v: number) => number,
  BALL: [number, number, number],
) {
  const st = host;
  const scroller = host.closest(".x-roll") as HTMLElement | null;
  const cv = stage.querySelector("canvas") as HTMLCanvasElement;
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ----- the MAPS luminance grids ----------------------------------------
  const MA: Record<string, { w: number; h: number; a: Uint8Array; f: number }> = {};
  for (const k in MAPS) {
    const m = MAPS[k]!;
    const s = atob(m.d);
    const a = new Uint8Array(m.w * m.h);
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a[i * 2] = c >> 4;
      a[i * 2 + 1] = c & 15;
    }
    MA[k] = { w: m.w, h: m.h, a, f: a.reduce((n, v) => n + (v ? 1 : 0), 0) / a.length };
  }

  const gl = cv.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
  });

  let W = 0;
  let H = 0;
  let D = 1;
  let N = 0;
  const T: Record<string, Packed> = {};
  const buf: Record<string, [WebGLBuffer, WebGLBuffer]> = {};
  let bufN: WebGLBuffer | null = null;
  const U: Record<string, WebGLUniformLocation | null> = {};
  const AT: Record<string, number> = {};
  let p = 0;
  let tp = 0;
  let tm = 0;
  let raf = 0;
  const mouse: [number, number, number] = [-999, -999, 0];
  let seen = true;
  let last = 0;

  const wide = () => W >= 760;
  const G = () => (wide() ? 36 : 18);
  const key = (x: number, i: number) => x / W + rnd(i) * 0.34;

  // ----- pack + grid ------------------------------------------------------
  function pack(list: number[][]): Packed {
    list.sort((a, b) => a[4]! - b[4]!);
    const M = list.length;
    const o = new Float32Array(N * 3);
    const c = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) {
      const e = list[Math.min(M - 1, Math.floor((i * M) / N))]!;
      const h = e[3] as unknown as [number, number, number];
      o[i * 3] = e[0]!;
      o[i * 3 + 1] = e[1]!;
      o[i * 3 + 2] = e[2]!;
      c[i * 4] = h[0];
      c[i * 4 + 1] = h[1];
      c[i * 4 + 2] = h[2];
      c[i * 4 + 3] = 255;
    }
    return { o, c };
  }

  function grid(
    P: number,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    f: (x: number, y: number, P: number) => number[] | 0 | null,
  ): number[][] {
    const l: number[][] = [];
    let j = 0;
    let i = 0;
    for (let y = y0; y <= y1; y += P * 0.866, j++) {
      for (let x = x0 + (j % 2 ? P / 2 : 0); x <= x1; x += P) {
        const v = f(x, y, P);
        if (v) l.push([x, y, v[0]!, v[1] as unknown as number, key(x, i++)]);
      }
    }
    return l;
  }
  const fitP = (area: number) => Math.sqrt(area / (N * 0.866)) * 1.012;

  let patch0: ((pts: number[][]) => (x: number, y: number) => number) | null = null;

  function word(
    str: string,
    size: number,
    x: number,
    y: number,
    hue: unknown,
  ): { w: number; l: number[][] } {
    const s = Math.min(1, 900 / W);
    const c = document.createElement("canvas");
    c.width = Math.ceil(W * s);
    c.height = Math.ceil(H * s);
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.scale(s, s);
    g.font = `400 ${size}px "Edge Dot"`;
    g.fillText(str, x, y);
    const d = g.getImageData(0, 0, c.width, c.height);
    const w = g.measureText(str).width;
    let n = 0;
    const pts: number[][] = [];
    for (let i = 3; i < d.data.length; i += 4) {
      if (d.data[i]! > 127) {
        pts.push([((i >> 2) % c.width) / s, ((i >> 2) / c.width | 0) / s]);
        n++;
      }
    }
    let hf: unknown = hue;
    if (hf === patch0 && patch0) hf = patch0(pts);
    const P = fitP(n / s / s);
    const hueFn = hf as (X: number, Y: number) => unknown;
    return {
      w,
      l: grid(P, 0, 0, W, H, (X, Y) => {
        const i = ((Math.floor(Y * s) * c.width) + Math.floor(X * s)) * 4 + 3;
        return d.data[i]! > 127 ? [P * 0.47, hueFn(X, Y) as number] : 0;
      }),
    };
  }

  // ----- build ------------------------------------------------------------
  function build() {
    const w = st.clientWidth;
    const h = st.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    D = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * D;
    cv.height = H * D;
    N = wide() ? 26000 : 15000;

    // match scene — the competition photo in dots
    {
      const A = 1.6;
      let iw = W;
      let ih = W / A;
      if (ih < H) {
        ih = H;
        iw = H * A;
      }
      const oy = wide() ? 64 : 52;
      const ox = Math.min(0, Math.max(W - iw, W / 2 - 0.5 * iw));
      const view = { iw, ih, ox, oy };
      const fd = wide() ? 0.56 : 0.5;
      const P = fitP(W * H);
      const w3 = HEX("#ffffff");
      T.match = pack(
        grid(P, 0, 0, W, H, (x, y) => {
          const b = 1 - cl((y / H - fd) / 0.24);
          const t = cl((y - oy * 0.9) / (oy * 0.55));
          const L =
            y < oy * 0.9
              ? 0
              : lum((x - ox) / iw, (y - oy) / ih) * b * b * (3 - 2 * b) * t;
          return [P * 0.62 * Math.sqrt(L), w3 as unknown as number];
        }),
      );
    }

    // the three prize cut-outs
    for (const k of ["vespa", "coin", "mask"]) {
      const m = MA[k]!;
      const bw = wide() ? Math.min(W * 0.62, 900) : W * 1.04;
      const bh = H * (wide() ? 0.64 : 0.47);
      const s = Math.min(bw / m.w, bh / m.h);
      const iw = m.w * s;
      const ih = m.h * s;
      const x0 = W / 2 - iw / 2 + (wide() ? W * 0.03 : 0);
      const y0 = H * (wide() ? 0.94 : 0.77) - ih;
      const ink = HEX(k === "vespa" ? "#ffffff" : "#ffd02e");
      boxRect[k] = [x0, y0, iw, ih];
      const P = fitP(iw * ih * m.f);
      T[k] = pack(
        grid(P, x0, y0, x0 + iw - 1, y0 + ih - 1, (x, y) => {
          const v =
            m.a[
              Math.min(m.h - 1, Math.floor((y - y0) / s)) * m.w +
                Math.min(m.w - 1, Math.floor((x - x0) / s))
            ];
          if (!v) return 0;
          let e = (v - 1) / 14;
          if (ink[0] < 200) e = 1 - e;
          return [P * (0.1 + 0.5 * Math.sqrt(e)), ink as unknown as number];
        }),
      );
    }

    // the 27 patches
    patch0 = (pts: number[][]) => {
      const S: number[][] = [];
      const d = new Float32Array(pts.length).fill(1e9);
      let b = 0;
      for (let i = 0; i < 27; i++) {
        const s = pts[b]!;
        const hh = i % 6;
        S.push([s[0]!, s[1]!, hh]);
        let m = -1;
        pts.forEach((pt, j) => {
          const q = Math.hypot(pt[0]! - s[0]!, pt[1]! - s[1]!);
          if (q < d[j]!) d[j] = q;
          if (d[j]! > m) {
            m = d[j]!;
            b = j;
          }
        });
      }
      const nb = S.map((s) =>
        S.map((o, j) => [Math.hypot(o[0]! - s[0]!, o[1]! - s[1]!), j] as [number, number])
          .sort((x, y) => x[0] - y[0])
          .slice(1, 7),
      );
      for (let g = 0; g < 40; g++)
        S.forEach((s, i) => {
          const w = [0, 0, 0, 0, 0, 0];
          nb[i]!.forEach(([dd, j]) => (w[S[j]![2]!]! += 1 / dd));
          S.forEach((o, j) =>
            nb[j]!.forEach(([dd, k]) => {
              if (k === i) w[o[2]!]! += 1 / dd;
            }),
          );
          let m = s[2]!;
          for (let c = 0; c < 6; c++) if (w[c]! < w[m]! - 1e-6) m = c;
          s[2] = m;
        });
      S.forEach((s) => (s[2] = HUES[s[2]!] as unknown as number));
      return (x: number, y: number) => {
        let bb = 1e9;
        let hh = 0;
        for (const s of S) {
          const q = (x - s[0]!) ** 2 + (y - s[1]!) ** 2;
          if (q < bb) {
            bb = q;
            hh = s[2]!;
          }
        }
        return hh;
      };
    };
    {
      const fs = wide() ? Math.min(W * 0.6, H * 1.02) : W * 0.77;
      const z = word(
        "27",
        fs,
        wide() ? W * 0.5 - fs * 0.62 : W * 0.03,
        H * (wide() ? 0.5 : 0.44) + fs * 0.33,
        patch0,
      );
      T.n27 = pack(z.l);
    }

    // everyone's pins
    const cx = W * 0.5;
    const cy = H * (wide() ? 0.42 : 0.36);
    const big = Math.hypot(W, H) * 0.6;
    const hole = wide() ? 120 : 74;
    {
      const l: number[][] = [];
      for (let i = 0; i < N; i++) {
        const a = rnd(i + 0.5) * 6.2832;
        const clearA = (y: number) =>
          sm((H * (wide() ? 0.8 : 0.66) - y) / (H * 0.09)) * sm((y - 70) / 40);
        const dd = hole + Math.pow(rnd(i + 9.1), 0.8) * big;
        const yy = cy + Math.sin(a) * dd * 0.85;
        l.push([
          cx + Math.cos(a) * dd,
          yy,
          (1.1 + rnd(i + 3) * (wide() ? 3.1 : 2.3)) * clearA(yy),
          HUES[Math.floor(rnd(i + 77) * 6)] as unknown as number,
          key(cx + Math.cos(a) * dd, i),
        ]);
      }
      T.pins = pack(l);
    }

    // closest wins — rings
    {
      let i = 0;
      const step = Math.sqrt((3.1416 * big * big * 1.15) / N);
      const w3 = HEX("#8a9fff");
      const m: number[][] = [];
      for (let d = hole; d < big * 1.15 && m.length < N; d += step) {
        const n = Math.floor((6.2832 * d) / step);
        for (let k = 0; k < n; k++) {
          const a = (k / n) * 6.2832 + d;
          const x = cx + Math.cos(a) * d;
          const y = cy + Math.sin(a) * d;
          m.push([
            x,
            y,
            step * 0.56 * Math.pow(1 - cl((d - hole) / (big * 1.05)), 1.1) * sm((H * (wide() ? 0.8 : 0.66) - y) / (H * 0.1)),
            w3 as unknown as number,
            key(x, i++),
          ]);
        }
      }
      T.close = pack(m);
    }

    // days left — one dot for each full day
    {
      const days = Math.max(
        1,
        Math.min(31, Math.floor((Date.UTC(2027, 0, 15, 16) - Date.now()) / 864e5)),
      );
      const cols = wide() ? 6 : 4;
      const rows = Math.ceil((days + 1) / cols);
      const g = wide() ? 22 : 12;
      const x0 = wide() ? W * 0.47 : G();
      const aw = wide() ? W - x0 - 90 : W - G() - 40;
      const ah = wide() ? H - 170 : H * 0.55;
      const R = Math.min((aw - (cols - 1) * g) / cols, (ah - (rows - 1) * g) / rows) / 2;
      const y0 = wide()
        ? (H - rows * 2 * R - (rows - 1) * g) / 2 + 20
        : H * 0.36;
      const L: number[][] = [];
      const per = Math.floor(N / days);
      let i = 0;
      const at = (k: number): [number, number] => [
        x0 + R + (k % cols) * (2 * R + g),
        y0 + R + Math.floor(k / cols) * (2 * R + g),
      ];
      for (let k = 0; k < days; k++) {
        const [x, y] = at(k);
        for (let j = 0; j < per; j++) {
          const dd = Math.sqrt((j + 0.5) / per) * R;
          const a = j * 2.39996;
          const X = x + Math.cos(a) * dd;
          const Y = y + Math.sin(a) * dd;
          L.push([X, Y, (R * 0.72) / Math.sqrt(per), HEX("#3a0a3f") as unknown as number, key(X, i++)]);
        }
      }
      T.days = pack(L);
    }

    // the wordmark
    {
      const f = W * (wide() ? 0.184 : 0.178);
      const y = H * (wide() ? 0.66 : 0.5);
      const e = word("edge swıss", f, W * 0.022, y, () => HEX("#ffffff"));
      T.mark = pack(e.l);
    }

    buildRest();
    buildBuffers();
    host.style.height = H * (1 + LEN) + "px";
    last = -1;
    frame();
  }

  function compile(): boolean {
    if (!gl) return false;
    const mk = (t: number, src: string) => {
      const o = gl.createShader(t)!;
      gl.shaderSource(o, src);
      gl.compileShader(o);
      return o;
    };
    const P = gl.createProgram()!;
    gl.attachShader(P, mk(gl.VERTEX_SHADER, VS));
    gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return false;
    gl.useProgram(P);
    ["R", "I", "M", "u", "D", "sh", "wv", "tm", "px"].forEach(
      (k) => (U[k] = gl.getUniformLocation(P, k)),
    );
    ["a", "b", "ca", "cb", "n"].forEach((k) => {
      AT[k] = gl.getAttribLocation(P, k);
      gl.enableVertexAttribArray(AT[k]!);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  function buildBuffers() {
    if (!gl) return;
    gl.viewport(0, 0, cv.width, cv.height);
    for (const k in T) {
      if (!buf[k]) buf[k] = [gl.createBuffer()!, gl.createBuffer()!];
      gl.bindBuffer(gl.ARRAY_BUFFER, buf[k]![0]);
      gl.bufferData(gl.ARRAY_BUFFER, T[k]!.o, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf[k]![1]);
      gl.bufferData(gl.ARRAY_BUFFER, T[k]!.c, gl.STATIC_DRAW);
    }
    if (!bufN) bufN = gl.createBuffer();
    const n = new Float32Array(N);
    for (let i = 0; i < N; i++) n[i] = rnd(i + 0.3);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufN);
    gl.bufferData(gl.ARRAY_BUFFER, n, gl.STATIC_DRAW);
  }

  // ----- draw -------------------------------------------------------------
  function where(v: number): [number, number, number] {
    let i = 0;
    while (i < SC.length - 1 && v >= SC[i + 1]!.a!) i++;
    const h = v - SC[i]!.a!;
    if (h <= SC[i]!.h || i === SC.length - 1) return [i, cl(h / SC[i]!.h), 0];
    return [i, 1, cl((h - SC[i]!.h) / 1.15)];
  }

  function draw(A: string, B: string, u: number, sh: number, wv: number) {
    if (!gl) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (sh <= 0.01) return;
    const at = (n: string, b: WebGLBuffer, s: number, t: number, z: boolean) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.vertexAttribPointer(AT[n]!, s, t, z, 0, 0);
    };
    at("a", buf[A]![0], 3, gl.FLOAT, false);
    at("b", buf[B]![0], 3, gl.FLOAT, false);
    at("ca", buf[A]![1], 4, gl.UNSIGNED_BYTE, true);
    at("cb", buf[B]![1], 4, gl.UNSIGNED_BYTE, true);
    at("n", bufN!, 1, gl.FLOAT, false);
    gl.uniform2f(U.R!, W, H);
    gl.uniform2f(U.I!, W * 0.5, H * 0.66);
    gl.uniform3f(U.M!, mouse[0], mouse[1], mouse[2]);
    gl.uniform1f(U.u!, u);
    gl.uniform1f(U.D!, D);
    gl.uniform1f(U.sh!, sh);
    gl.uniform1f(U.wv!, wv);
    gl.uniform1f(U.tm!, tm);
    gl.uniform1f(U.px!, 0.16);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  function frame() {
    if (!W) return;
    let [i, h, u] = where(p);
    if (mq.matches && u) {
      if (u > 0.5) i++;
      h = 0.5;
      u = 0;
    }
    const a = SC[i]!;
    const b = SC[Math.min(i + 1, SC.length - 1)]!;
    const I = [W * 0.5, H * 0.66];
    const pin = (s2: SceneDef, hh: number, uu: number) =>
      s2.p ? sm(hh / 0.22) * (1 - sm((hh - 0.82) / 0.18)) * (uu ? 0 : 1) : 0;
    const ph = pin(a, h, u);
    draw(a.k, b.k, cl((u - 0.26) / 0.74), 1 - ph, i === 0 && !u ? 1 : 0);

    const bgA = stage.querySelector(".bg.a") as HTMLElement | null;
    const bgB = stage.querySelector(".bg.b") as HTMLElement | null;
    if (bgA) {
      bgA.style.background = a.bg;
      bgA.style.setProperty("--gl", String(a.gl === undefined ? 0.34 : a.gl));
    }
    if (bgB) {
      bgB.style.background = b.bg;
      bgB.style.setProperty("--gl", String(b.gl === undefined ? 0.34 : b.gl));
      const rr = u ? sm((u - 0.24) / 0.5) * Math.hypot(W, H) : 0;
      bgB.style.clipPath = `circle(${rr}px at ${I[0]}px ${I[1]}px)`;
    }

    // the prize cut-out over the card (the prototype's .x-shot)
    const shot = stage.querySelector(".x-shot") as HTMLElement | null;
    const shotImg = shot?.querySelector("img") as HTMLImageElement | null;
    if (shot && shotImg) {
      shot.style.opacity = String(ph);
      const pic = SHOT_PIC[a.k];
      if (pic && shotImg.dataset.k !== a.k) {
        shotImg.dataset.k = a.k;
        shotImg.src = pic;
        shotImg.alt = "";
      }
      const B = boxRect[a.k];
      if (B) {
        shot.style.cssText = `left:${B[0]}px;top:${B[1]}px;width:${B[2]}px;height:${B[3]}px;opacity:${ph}`;
      }
    }
    const ball = stage.querySelector(".x-rb") as HTMLElement | null;
    const lab = stage.querySelector(".x-rb span") as HTMLElement | null;
    const rest = restRef.current;
    const R = (rest[i] ?? [W * 0.5, H * 0.5, 40, ""]) as [number, number, number, string];
    let x = R[0]!;
    let y = R[1]!;
    let d = R[2]!;
    let sx = 1;
    let sy = 1;
    if (i === 0) {
      const f = cl((h - 0.12) / 0.5);
      const e = f < 0.6 ? Math.pow(f / 0.6, 2) : 1 - 0.16 * Math.sin(((f - 0.6) / 0.4) * 3.1416);
      y = mixf(-80, R[1]!, e);
      if (f <= 0) d = 0;
    }
    if (u) {
      const Q = (rest[i + 1] ?? R) as [number, number, number, string];
      if (u < 0.26) {
        const t = u / 0.26;
        x = mixf(R[0]!, I[0]!, t);
        y = mixf(R[1]!, I[1]!, t * t) - Math.sin(t * 3.1416) * H * 0.16;
        d = mixf(R[2]!, 56, sm(t));
        if (t > 0.9) {
          sy = 1 - (t - 0.9) * 3;
          sx = 1 + (t - 0.9) * 3;
        }
      } else {
        const t = (u - 0.26) / 0.74;
        const e = sm(t);
        x = mixf(I[0]!, Q[0]!, e);
        y = mixf(I[1]!, Q[1]!, e) - Math.sin(t * 3.1416) * H * 0.42;
        d = mixf(56, Q[2]!, sm((t - 0.45) / 0.55));
        if (t < 0.12) {
          sy = 0.7 + t * 2.5;
          sx = 1.3 - t * 2.5;
        }
      }
    }
    if (ball) {
      ball.style.transform = `translate(${x}px,${y}px) scale(${(d / 200) * sx},${(d / 200) * sy})`;
      const act = u > 0.93 ? i + 1 : i;
      const mute = (u > 0 && u < 0.93) || !rest[act]![3];
      ball.classList.toggle("mute", mute);
      ball.tabIndex = mute ? -1 : 0;
      ball.setAttribute("aria-hidden", String(mute));
      if (lab && rest[act]![3]) lab.innerHTML = String(rest[act]![3]);
    }

    stage.querySelectorAll<HTMLElement>(".x-sc").forEach((e) => {
      const k = Number(e.dataset.i);
      let v = 0;
      let m = 0;
      if (k === i) {
        v = u ? 1 - sm(u / 0.2) : 1;
        m = u ? -u * 0.9 : 0;
        if (k === 0 && !u) m = -h * 0.03;
      } else if (k === i + 1 && u) {
        v = sm((u - 0.68) / 0.3);
        m = (1 - sm((u - 0.6) / 0.4)) * 0.5;
      }
      e.classList.toggle("on", v > 0.01);
      e.style.setProperty("--o", SC[k]!.o);
      const B = e.querySelector(".big") as HTMLElement | null;
      if (B) {
        B.style.opacity = String(v);
        B.style.translate = `0 ${m * H * 0.5}px`;
      }
      e.querySelectorAll<HTMLElement>(".sm").forEach((s3) => (s3.style.opacity = String(v)));
    });

    stage.style.setProperty("--o", (u > 0.42 ? b : a).o);
    stage.classList.toggle("is-card", ph > 0.5);
  }

  const restRef: { current: (string | number)[][] } = { current: [] };
  function buildRest() {
    const bd = wide() ? 176 : 146;
    const bx = G() + bd / 2;
    const by = H - G() - bd / 2;
    const cx = W * 0.5;
    const cy = H * (wide() ? 0.42 : 0.36);
    const rest: (string | number)[][] = [];
    rest[0] = [W * 0.5, H * 0.66, 44, ""];
    [1, 2, 3].forEach((i) => (rest[i] = [bx, by, bd, "Add<br>" + SC[i]!.k]));
    rest[4] = [W - G() - (wide() ? 50 : 0) - bd / 2, H - G() - bd / 2, bd, "See<br>all 27"];
    rest[5] = [cx, cy, wide() ? 54 : 40, ""];
    rest[6] = [cx, cy, wide() ? 96 : 70, ""];
    rest[7] = [cx, cy, wide() ? 60 : 46, ""];
    rest[8] = [cx, cy, wide() ? 60 : 46, ""];
    restRef.current = rest;
  }

  // ----- loop -------------------------------------------------------------
  const loop = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    tm += dt;
    const gap = tp - p;
    p = Math.abs(gap) < 0.0008 || mq.matches ? tp : p + gap * (1 - Math.exp(-dt * 9));
    frame();
    if (seen && !document.hidden) kick();
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  // ----- scroll -----------------------------------------------------------
  if (!compile()) {
    // no WebGL — leave it to the simple home
    return;
  }
  const scrollEl = scroller ?? st;
  const ptrAt = (e: PointerEvent) => {
    const b = stage.getBoundingClientRect();
    const k = b.width / W || 1;
    return [(e.clientX - b.left) / k, (e.clientY - b.top) / k] as [number, number];
  };
  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const m2 = ptrAt(e);
    mouse[0] = m2[0];
    mouse[1] = m2[1];
    mouse[2] = wide() ? 150 : 80;
    kick();
  });
  stage.addEventListener("pointerleave", () => {
    mouse[0] = -999;
    mouse[1] = -999;
    mouse[2] = 0;
    kick();
  });
  scrollEl.addEventListener(
    "scroll",
    () => {
      tp = scrollEl.scrollTop / H;
      kick();
    },
    { passive: true },
  );
  new IntersectionObserver((e) => {
    seen = e[0]!.isIntersecting;
    kick();
  }).observe(stage);
  document.addEventListener("visibilitychange", kick);

  document.fonts.load('100px "Edge Dot"', "27edgı").then(() => {
    build();
    new ResizeObserver(() => {
      if (st.clientWidth !== W) {
        build();
        kick();
      }
    }).observe(stage);
    kick();
  });
}
