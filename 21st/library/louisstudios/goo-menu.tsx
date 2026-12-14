"use client";
// Goo Menu by Louis Studios.
// 402 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react";

/* Goo Menu: a launcher menu on a slow glowing backdrop. The title sits in spinning letter
   tiles over a start pill, the start pill gives way to a sliding stack of option pills, and the
   picked option pours its word in as a chain of gooey blobs that rise, merge and wobble, with a
   home button that brings the title back. One WebGL pass paints the backdrop, the two drifting
   orbs and the goo chain; everything else is plain DOM. */

export type GooMenuIcon = "grid" | "wave" | "stack" | "spark" | "none";

export interface GooMenuOption {
  /** Stable id passed to onChange. Defaults to the label. */
  id?: string;
  /** Text on the option pill. Also the word poured into the goo chain unless `word` is set. */
  label: string;
  /** Letters poured into the goo chain when this option opens. Defaults to the label. */
  word?: string;
  /** Heading shown top left once the option is open. */
  heading?: string;
  /** Second line under the heading. */
  hint?: string;
  /** Built-in pill icon: "grid", "wave", "stack", "spark" or "none". */
  icon?: GooMenuIcon;
}

export interface GooMenuProps {
  /** Title spelled out in letter tiles, one row per word. */
  title?: string;
  /** Text on the start pill. */
  startLabel?: string;
  /** Small line under the start pill. Pass an empty string to hide it. */
  tagline?: string;
  /** The options in the menu stack, top to bottom. */
  options?: GooMenuOption[];
  /** Controlled id of the open option, or null for the title screen. */
  value?: string | null;
  /** Option open on first render when uncontrolled, or null for the title screen. */
  defaultValue?: string | null;
  /** Called with the option id when one is picked, and with null when home is pressed. */
  onChange?: (id: string | null) => void;
  /** Called with the open option id when the more button is pressed. */
  onMore?: (id: string) => void;
  /** Plays the menu by itself in a loop (title, start, pick, home) until someone touches it. Defaults to false. */
  demo?: boolean;
  /** Seconds into the demo loop to start from. */
  demoStart?: number;
  /** Dark base colour of the backdrop. */
  background?: string;
  /** Glow colours the backdrop corner drifts through, in order. */
  glows?: string[];
  /** The two soft orbs floating behind the menu: [first, second]. */
  orbs?: [string, string];
  /** Fill of the tiles, pills, buttons and the goo chain. */
  surface?: string;
  /** Text and icon colour. */
  color?: string;
  /** Focus ring and pressed rim colour. */
  accent?: string;
  /** Font stack for every label. A heavy rounded face suits it best. */
  font?: string;
  /** Accessible name of the home button. */
  homeLabel?: string;
  /** Accessible name of the more button. */
  moreLabel?: string;
  /** Accessible name of the whole navigation region. */
  ariaLabel?: string;
  /** Class name on the root element. */
  className?: string;
  /** Inline style on the root element. */
  style?: React.CSSProperties;
}

const DEFAULT_OPTIONS: GooMenuOption[] = [
  { id: "library", label: "LIBRARY", icon: "grid", heading: "Shelf 1:", hint: "Every piece, sorted by kind." },
  { id: "motion", label: "MOTION", icon: "wave", heading: "Shelf 2:", hint: "Springs, morphs and drift." },
  { id: "icons", label: "ICONS", word: "SYMBOLS", icon: "stack", heading: "Shelf 3:", hint: "Glyphs drawn on one grid." },
  { id: "new", label: "NEW", word: "FRESH", icon: "spark", heading: "Shelf 4:" },
];

const DEFAULT_GLOWS = ["#a497bd", "#f1894c", "#2c3c3d"];
const DEFAULT_ORBS: [string, string] = ["#3b7e8a", "#b42d4a"];
const DEFAULT_FONT = '"SF Pro Rounded", ui-rounded, "Nunito", "Arial Rounded MT Bold", system-ui, -apple-system, sans-serif';

/* ---------- motion maths (closed form, frame-rate independent) ---------- */
const LOOP = 9.733; // demo loop and backdrop drift period, seconds
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lin = (t: number, a: number, d: number) => clamp01((t - a) / d);
const smooth = (x: number) => x * x * (3 - 2 * x);
function spring(t: number, w: number, z: number) {
  if (t <= 0) return 0;
  if (z >= 1) {
    const x = w * t;
    return 1 - Math.exp(-x) * (1 + x);
  }
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
function hexRgb(h: string): [number, number, number] {
  let s = (h || "#000").trim();
  const m = /rgba?\(([^)]+)\)/i.exec(s);
  if (m) {
    const p = m[1].split(",").map((v) => parseFloat(v));
    return [p[0] / 255, p[1] / 255, p[2] / 255];
  }
  s = s.replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  const n = parseInt(s.slice(0, 6), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const mix3 = (a: number[], b: number[], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function rgba(c: number[], a: number) {
  return `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
}

/* Glow drift: a short first colour, a long second, a short third (the look of the reference loop). */
function glowAt(u: number, cols: number[][]) {
  const n = cols.length;
  if (n === 1) return cols[0];
  if (n === 3) {
    const k: [number, number][] = [[0, 0], [0.01, 0], [0.165, 1], [0.69, 1], [0.915, 2], [0.93, 2], [0.96, 0], [1, 0]];
    for (let i = 0; i < k.length - 1; i++) {
      if (u >= k[i][0] && u <= k[i + 1][0]) {
        const t = smooth(clamp01((u - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)));
        return mix3(cols[k[i][1]], cols[k[i + 1][1]], t);
      }
    }
    return cols[0];
  }
  const f = u * n;
  const i = Math.floor(f) % n;
  const t = smooth(clamp01((f - Math.floor(f) - 0.6) / 0.4));
  return mix3(cols[i], cols[(i + 1) % n], t);
}

/* Orb drift: a closed loop through measured stops (design units), smoothed with Catmull-Rom. */
const ORB_A = [[296, 196], [285, 190], [284, 172], [293, 168], [301, 169], [312, 165], [322, 167], [325, 173], [317, 180], [304, 194], [290, 194], [276, 184]];
const ORB_B = [[594, 187], [608, 191], [605, 207], [593, 225], [588, 233], [574, 236], [571, 222], [574, 205], [573, 183], [580, 187], [589, 197], [591, 196]];
function orbPath(k: number[][], u: number) {
  const n = k.length;
  const f = (((u % 1) + 1) % 1) * n;
  const i = Math.floor(f);
  const t = f - i;
  const p0 = k[(i - 1 + n) % n], p1 = k[i % n], p2 = k[(i + 1) % n], p3 = k[(i + 2) % n];
  const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
}

/* ---------- icons ---------- */
function Icon({ kind, size, cut }: { kind: GooMenuIcon; size: number; cut: string }) {
  const s = { width: size, height: size, display: "block", flex: "none" } as React.CSSProperties;
  if (kind === "grid")
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <rect x="2" y="2" width="9" height="9" rx="2.6" fill="currentColor" />
        <rect x="13" y="2" width="9" height="9" rx="4.5" fill="currentColor" />
        <rect x="2" y="13" width="9" height="9" rx="4.5" fill="currentColor" />
        <rect x="13" y="13" width="9" height="9" rx="2.6" fill="currentColor" />
      </svg>
    );
  if (kind === "wave")
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="currentColor" />
        <path d="M5.2 13.2c1.6-4.4 3.6-4.4 4.6-1.2s3 3.2 4.4-1.2 3-3.2 4.6 0" fill="none" stroke={cut} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  if (kind === "stack")
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <path d="M12 2.2 22 7.4 12 12.6 2 7.4Z" fill="currentColor" strokeLinejoin="round" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3.4 11.6 12 16.1l8.6-4.5M3.4 16.3 12 20.8l8.6-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (kind === "spark")
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <path d="M12 1.5c.9 5.6 2.9 7.8 8.5 8.9-5.6 1.1-7.6 3.3-8.5 8.9-.9-5.6-2.9-7.8-8.5-8.9 5.6-1.1 7.6-3.3 8.5-8.9Z" fill="currentColor" />
        <circle cx="19.6" cy="19.4" r="2.3" fill="currentColor" />
      </svg>
    );
  return null;
}

/* ---------- WebGL backdrop + goo ---------- */
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;
uniform vec2 uRes;uniform float uDpr;
uniform vec3 uBase;uniform vec3 uTint;uniform vec3 uOrbA;uniform vec3 uOrbB;uniform vec3 uBody;
uniform vec4 uOrb;uniform vec2 uOrbR;uniform vec4 uGlow;
uniform vec4 uBlob[16];uniform float uN;uniform float uK;uniform float uBodyA;uniform float uRad;
float sdBox(vec2 p,vec2 b,float r){r=min(r,min(b.x,b.y));vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec2 g=(p-uGlow.xy)/uGlow.zw;
  float m=min(1.,1.35*exp(-length(g)));
  vec3 col=mix(uBase,uTint,m);
  vec2 da=p-uOrb.xy;vec2 db=p-uOrb.zw;
  float a=exp(-dot(da,da)/(2.*uOrbR.x*uOrbR.x));
  float b=exp(-dot(db,db)/(2.*uOrbR.y*uOrbR.y));
  col=mix(col,uOrbA,a*.86);
  col=mix(col,uOrbB,b*.9);
  if(uBodyA>.001&&uN>.5){
    float d=1e5;
    for(int i=0;i<16;i++){if(float(i)>=uN)break;vec4 B=uBlob[i];d=smin(d,sdBox(p-B.xy,B.zw,min(uRad,.9*min(B.z,B.w))),uK);}
    float px=1./uDpr;
    float inside=clamp(.5-d/px,0.,1.);
    float rim=clamp(1.-abs(d+.75)/1.1,0.,1.);
    vec3 body=uBody+vec3(.018)*clamp(-p.y/900.+.3,0.,1.);
    col=mix(col,body,inside*uBodyA*.9);
    col+=vec3(.07,.06,.055)*rim*uBodyA;
  }
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  col+=(n-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

type GL = {
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
};
function makeGL(c: HTMLCanvasElement): GL | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = (c.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: true }) as WebGLRenderingContext) || null;
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl!.createShader(type)!;
    gl!.shaderSource(s, src);
    gl!.compileShader(s);
    return gl!.getShaderParameter(s, gl!.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VS);
  const fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram()!;
  gl.attachShader(pr, vs);
  gl.attachShader(pr, fs);
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u: GL["u"] = {};
  for (const k of ["uRes", "uDpr", "uBase", "uTint", "uOrbA", "uOrbB", "uBody", "uOrb", "uOrbR", "uGlow", "uBlob", "uN", "uK", "uBodyA", "uRad"]) u[k] = gl.getUniformLocation(pr, k);
  return { gl, u };
}

/* ---------- layout constants (design units, the stage is W0 x 405) ---------- */
const H0 = 405;
const TILE_W = 40.5, TILE_H = 54, TILE_GAP = 47.4, TILE_FONT = 33;
const START_Y = 265, START_H = 57.5, START_FONT = 29;
const TAG_Y = 347, TAG_FONT = 15;
const OPT_STEP = 76.5, OPT_MID = 191.75, OPT_H = 51.5, OPT_FONT = 21;
const CHAIN_Y = 256, CHAIN_W = 650, CHAIN_FONT = 52;
const BTN_D = 50, BTN_Y = 108;

type Screen = "title" | "menu" | "section";
type Run = {
  screen: Screen;
  sec: number;
  tTitle: number;
  tMenu: number;
  tSec: number;
  tExit: number;
  exitSec: number;
  press: { key: string; t: number } | null;
  pokes: { i: number; t: number; a: number }[];
  tileKicks: { i: number; t: number }[];
  queue: { at: number; run: () => void }[];
  instant: boolean;
};

const DEMO: [number, string, number?][] = [
  [0.04, "home"],
  [1.88, "press:start"],
  [2.033, "start"],
  [3.767, "press:opt", 2],
  [3.867, "pick", 2],
  [5.7, "press:home"],
  [5.88, "home"],
  [6.767, "press:start"],
  [6.9, "start"],
  [7.933, "press:opt", 3],
  [8.033, "pick", 3],
  [9.583, "press:home"],
];

export function GooMenu({
  title = "LOUIS STUDIOS",
  startLabel = "START",
  tagline = "Animated Parts For Real Products",
  options = DEFAULT_OPTIONS,
  value,
  defaultValue = null,
  onChange,
  onMore,
  demo = false,
  demoStart = 0,
  background = "#13100f",
  glows = DEFAULT_GLOWS,
  orbs = DEFAULT_ORBS,
  surface = "#1c1512",
  color = "#ffffff",
  accent = "#ffb48a",
  font = DEFAULT_FONT,
  homeLabel = "Home",
  moreLabel = "More",
  ariaLabel = "Main menu",
  className,
  style,
}: GooMenuProps) {
  const opts = options && options.length ? options : DEFAULT_OPTIONS;
  const ids = opts.map((o) => o.id || o.label);
  const rows = (title || " ").trim().split(/\s+/).map((w) => Array.from(w.toUpperCase()));
  const words = opts.map((o) => Array.from((o.word || o.label).toUpperCase().replace(/\s+/g, "")).slice(0, 16));

  const controlled = value !== undefined;
  const idxOf = (id: string | null | undefined) => (id == null ? -1 : ids.indexOf(id));
  const startIdx = demo ? 3 % opts.length : idxOf(controlled ? value : defaultValue);

  const [screen, setScreen] = React.useState((startIdx >= 0 ? "section" : "title") as Screen);
  const [sec, setSec] = React.useState(Math.max(0, startIdx));
  const [exitSec, setExitSec] = React.useState(-1);
  const [box, setBox] = React.useState({ w: 879, h: 405 });
  const [gl, setGl] = React.useState(true);
  const [announce, setAnnounce] = React.useState("");

  const rootRef = React.useRef(null as (HTMLElement) | null);
  const canvasRef = React.useRef(null as (HTMLCanvasElement) | null);
  const stageRef = React.useRef(null as (HTMLDivElement) | null);
  const tileRefs = React.useRef(([]) as (HTMLDivElement | null)[]);
  const startRef = React.useRef(null as (HTMLButtonElement) | null);
  const tagRef = React.useRef(null as (HTMLParagraphElement) | null);
  const optRefs = React.useRef(([]) as (HTMLButtonElement | null)[]);
  const secRef = React.useRef(null as (HTMLDivElement) | null);
  const exitRef = React.useRef(null as (HTMLDivElement) | null);
  const glyphRefs = React.useRef(([]) as (HTMLSpanElement | null)[]);
  const exitGlyphRefs = React.useRef(([]) as (HTMLSpanElement | null)[]);
  const headRef = React.useRef(null as (HTMLDivElement) | null);
  const btnRefs = React.useRef(([]) as (HTMLButtonElement | null)[]);
  const blobFallback = React.useRef(([]) as (HTMLDivElement | null)[]);

  const reduced = React.useRef(false);
  const demoOn = React.useRef(demo);
  const t0 = React.useRef(0);
  const now = () => performance.now() / 1000;

  const run = React.useRef(({
    screen: startIdx >= 0 ? "section" : "title",
    sec: Math.max(0, startIdx),
    tTitle: -100,
    tMenu: -100,
    tSec: -100,
    tExit: -100,
    exitSec: -1,
    press: null,
    pokes: [],
    tileKicks: [],
    queue: [],
    instant: false,
  }) as Run);
  const cb = React.useRef({ onChange, onMore, controlled, ids });
  cb.current = { onChange, onMore, controlled, ids };

  /* ----- transitions ----- */
  const focusInside = () => !!rootRef.current && rootRef.current.contains(document.activeElement);
  const refocus = React.useRef(null as Screen | null);

  const goTitle = React.useCallback((t: number) => {
    const r = run.current;
    if (r.screen === "section") {
      r.exitSec = r.sec;
      r.tExit = t;
      setExitSec(r.sec);
    }
    r.screen = "title";
    r.tTitle = t + 0.03;
    r.press = null;
    setScreen("title");
    setAnnounce("Title screen");
  }, []);
  const goMenu = React.useCallback((t: number) => {
    const r = run.current;
    r.screen = "menu";
    r.tMenu = t + 0.067;
    r.press = null;
    setScreen("menu");
    setAnnounce("Menu");
  }, []);
  const goSection = React.useCallback((i: number, t: number) => {
    const r = run.current;
    r.screen = "section";
    r.sec = i;
    r.tSec = t;
    r.exitSec = -1;
    r.press = null;
    setExitSec(-1);
    setSec(i);
    setScreen("section");
    setAnnounce(`Opened ${opts[i] ? opts[i].label : ""}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.length]);

  const schedule = (delay: number, fn: () => void) => {
    run.current.queue.push({ at: now() + delay, run: fn });
  };

  /* user actions (also used by the demo) */
  const act = React.useCallback(
    (kind: "start" | "pick" | "home" | "more", i = 0, fromDemo = false) => {
      const r = run.current;
      const t = now();
      if (!fromDemo && focusInside()) refocus.current = kind === "start" ? "menu" : kind === "pick" ? "section" : kind === "home" ? "title" : null;
      if (kind === "more") {
        r.pokes.push({ i: Math.floor(words[r.sec].length / 2), t, a: 1 });
        r.press = { key: "more", t };
        cb.current.onMore && cb.current.onMore(cb.current.ids[r.sec]);
        return;
      }
      const key = kind === "pick" ? `opt${i}` : kind;
      r.press = { key, t };
      const delay = reduced.current ? 0.02 : kind === "home" ? 0.067 : 0.1;
      schedule(delay, () => {
        const tt = now();
        if (kind === "start") goMenu(tt);
        else if (kind === "pick") {
          if (cb.current.controlled && !fromDemo) {
            cb.current.onChange && cb.current.onChange(cb.current.ids[i]);
            r.press = null;
          } else {
            goSection(i, tt);
            cb.current.onChange && !fromDemo && cb.current.onChange(cb.current.ids[i]);
          }
        } else if (kind === "home") {
          if (cb.current.controlled && !fromDemo) {
            cb.current.onChange && cb.current.onChange(null);
            r.press = null;
          } else {
            goTitle(tt);
            cb.current.onChange && !fromDemo && cb.current.onChange(null);
          }
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [goMenu, goSection, goTitle, words.length]
  );

  const stopDemo = () => {
    demoOn.current = false;
  };

  /* controlled value */
  const firstValue = React.useRef(true);
  React.useEffect(() => {
    if (!controlled || demo) return;
    if (firstValue.current) {
      firstValue.current = false;
      return;
    }
    const i = idxOf(value);
    const r = run.current;
    if (i < 0 && r.screen !== "title") goTitle(now());
    else if (i >= 0 && (r.screen !== "section" || r.sec !== i)) goSection(i, now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, controlled]);

  /* demo: start position */
  React.useEffect(() => {
    demoOn.current = demo;
    if (!demo) return;
    const t = now();
    const s = ((demoStart % LOOP) + LOOP) % LOOP;
    t0.current = t - s;
    // replay the events before demoStart so the state matches, settled
    const r = run.current;
    r.screen = "section";
    r.sec = 3 % opts.length;
    r.tSec = t - 100;
    for (const [at, ev, i] of DEMO) {
      if (at >= s) break;
      const tt = t - 100 + at;
      if (ev === "home") {
        r.screen = "title";
        r.tTitle = tt;
        r.exitSec = -1;
      } else if (ev === "start") {
        r.screen = "menu";
        r.tMenu = tt;
      } else if (ev === "pick") {
        r.screen = "section";
        r.sec = (i || 0) % opts.length;
        r.tSec = tt;
      }
    }
    r.press = null;
    setScreen(r.screen);
    setSec(r.sec);
    setExitSec(-1);
    (r as Run & { demoIdx: number }).demoIdx = DEMO.findIndex((d) => d[0] >= s);
    (r as Run & { demoLoop: number }).demoLoop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo, demoStart]);

  /* refocus after a transition driven by the keyboard */
  React.useEffect(() => {
    if (!refocus.current || refocus.current !== screen) return;
    refocus.current = null;
    const el = screen === "title" ? startRef.current : screen === "menu" ? optRefs.current[0] : btnRefs.current[0];
    el && el.focus({ preventScroll: true });
  }, [screen]);

  /* size */
  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const upd = () => {
      const r = el.getBoundingClientRect();
      setBox((b) => (Math.abs(b.w - r.width) < 0.5 && Math.abs(b.h - r.height) < 0.5 ? b : { w: r.width, h: r.height }));
    };
    upd();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(upd) : null;
    ro && ro.observe(el);
    return () => ro && ro.disconnect();
  }, []);

  const W0 = Math.max(820, Math.min(879, (H0 * box.w) / Math.max(1, box.h)));
  const S = Math.max(0.05, Math.min(box.w / W0, box.h / H0));
  const OX = (box.w - W0 * S) / 2;
  const OY = (box.h - H0 * S) / 2;
  const fmin = (base: number) => Math.max(base, 11 / S);
  const CX = W0 / 2;
  const chainL = CX - CHAIN_W / 2;
  const headX = 95 - (879 - W0) / 2;
  const homeX = W0 - 181;
  const moreX = W0 - 109;

  const geo = React.useRef({ S, OX, OY, W0, CX, chainL });
  geo.current = { S, OX, OY, W0, CX, chainL };

  const colors = React.useRef({ base: hexRgb(background), glows: glows.map(hexRgb), a: hexRgb(orbs[0]), b: hexRgb(orbs[1]), body: hexRgb(surface), surface: hexRgb(surface), accent: hexRgb(accent) });
  colors.current = { base: hexRgb(background), glows: (glows && glows.length ? glows : DEFAULT_GLOWS).map(hexRgb), a: hexRgb(orbs[0]), b: hexRgb(orbs[1]), body: hexRgb(surface), surface: hexRgb(surface), accent: hexRgb(accent) };
  const wordsRef = React.useRef(words);
  wordsRef.current = words;
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;

  /* ----- the frame loop ----- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const mq = typeof matchMedia !== "undefined" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    reduced.current = !!(mq && mq.matches);
    if (reduced.current) demoOn.current = false;
    const onMq = () => {
      reduced.current = !!(mq && mq.matches);
      if (reduced.current) demoOn.current = false;
    };
    mq && mq.addEventListener && mq.addEventListener("change", onMq);
    if (!t0.current) t0.current = now();
    const G = makeGL(canvas);
    if (!G) setGl(false);
    let raf = 0;
    let visible = true;
    let onscreen = true;
    const blobs = new Float32Array(64);

    const chainLayout = (n: number, t: number, settledFade: boolean, out: { bx: number[]; by: number[]; hx: number[]; hy: number[]; gx: number[]; gy: number[]; fs: number }) => {
      const g = geo.current;
      const cell = CHAIN_W / Math.max(1, n);
      const fs = Math.min(1, cell / 92.9);
      const hxF = Math.min(cell / 2 - 6, 64);
      const hyF = Math.max(36, Math.min(80, 57 + (cell - 92.9) * 0.38));
      const hx0 = Math.min(0.29 * cell, 40);
      const hy0 = Math.min(0.34 * cell, 50);
      const red = reduced.current;
      const r = run.current;
      const tt = now();
      for (let i = 0; i < n; i++) {
        const xF = g.chainL + cell * (i + 0.5);
        const st = i * 0.1;
        const pb = red || settledFade ? 1 : spring(t - st + 0.005, 12.3, 0.7);
        const pg = red || settledFade ? 1 : spring(t - st - 0.035, 12.3, 0.7);
        const grow = clamp01(red || settledFade ? 1 : spring(t - st - 0.01, 10, 0.9));
        // bob: a slow travelling wave once settled
        const bobAmt = red ? 0 : lin(t, st + 0.45, 0.6);
        const ph = (2 * Math.PI * tt) / (LOOP / 6) - i * 0.8;
        let bob = Math.sin(ph) * 2.4 * bobAmt;
        // pokes: a ripple that runs out from the touched letter
        for (const p of red ? [] : r.pokes) {
          const dt = tt - p.t - Math.abs(i - p.i) * 0.055;
          if (dt > 0 && dt < 1.4) bob += -Math.sin(dt * 17) * Math.exp(-dt * 4.2) * 9 * p.a * Math.max(0, 1 - Math.abs(i - p.i) * 0.22);
        }
        out.bx[i] = xF + 21 * (1 - pb);
        out.by[i] = 352 + (CHAIN_Y - 352) * pb + bob;
        out.hx[i] = hx0 + (hxF - hx0) * grow;
        out.hy[i] = hy0 + (hyF - hy0) * grow;
        out.gx[i] = xF + 21 * (1 - pg);
        out.gy[i] = 383 + (CHAIN_Y - 383) * pg + bob * 1.1;
      }
      out.fs = fs;
    };
    const lay = { bx: [] as number[], by: [] as number[], hx: [] as number[], hy: [] as number[], gx: [] as number[], gy: [] as number[], fs: 1 };

    const frame = () => {
      raf = 0;
      const t = now();
      const r = run.current;
      const red = reduced.current;
      // demo script
      if (demoOn.current) {
        const rr = r as Run & { demoIdx: number; demoLoop: number };
        if (rr.demoIdx === undefined || rr.demoIdx < 0) rr.demoIdx = 0;
        const dt = t - t0.current;
        let guard = 0;
        while (guard++ < 30) {
          const loopBase = (rr.demoLoop || 0) * LOOP;
          if (rr.demoIdx >= DEMO.length) {
            rr.demoIdx = 0;
            rr.demoLoop = (rr.demoLoop || 0) + 1;
            continue;
          }
          const [at, ev, i] = DEMO[rr.demoIdx];
          if (dt < loopBase + at) break;
          rr.demoIdx++;
          const when = t0.current + loopBase + at;
          if (ev.startsWith("press:")) {
            const k = ev.slice(6);
            r.press = { key: k === "opt" ? `opt${(i || 0) % opts.length}` : k, t: when };
          } else if (ev === "home") goTitle(when);
          else if (ev === "start") goMenu(when);
          else if (ev === "pick") goSection((i || 0) % opts.length, when);
        }
      }
      // scheduled actions
      if (r.queue.length) {
        const due = r.queue.filter((q) => q.at <= t);
        r.queue = r.queue.filter((q) => q.at > t);
        due.forEach((q) => q.run());
      }
      r.pokes = r.pokes.filter((p) => t - p.t < 2.2);
      r.tileKicks = r.tileKicks.filter((p) => t - p.t < 1.2);
      const g = geo.current;
      const C = colors.current;
      const loopT = t - t0.current;
      const u = red ? 0.3 : (((loopT % LOOP) + LOOP) % LOOP) / LOOP;
      const tint = glowAt(u, C.glows);
      const pressed = (key: string) => !!r.press && r.press.key === key && t - r.press.t < 0.45;

      /* title */
      const tT = red ? 100 : t - r.tTitle;
      if (r.screen === "title") {
        let k = 0;
        const R = rowsRef.current;
        for (let ri = 0; ri < R.length; ri++) {
          for (let c = 0; c < R[ri].length; c++) {
            const el = tileRefs.current[k];
            if (el) {
              const ts = 0.12 + c * 0.055;
              const p = spring(tT - ts, 19, 0.58);
              let rot = -95 * (1 - p);
              for (const kk of red ? [] : r.tileKicks) if (kk.i === k) rot += Math.sin((t - kk.t) * 16) * Math.exp(-(t - kk.t) * 5) * 14;
              el.style.opacity = String(lin(tT, ts, 0.06));
              el.style.transform = `translate(-50%,-50%) rotate(${rot.toFixed(2)}deg) scale(${Math.max(0, 0.35 + 0.65 * p).toFixed(4)})`;
            }
            k++;
          }
        }
        const slide = red ? 0 : -260 * (1 - spring(tT, 16, 1));
        const sp = startRef.current;
        if (sp) {
          const p = spring(tT - 0.0, 11, 0.55);
          const pr = pressed("start");
          sp.style.opacity = String(lin(tT, 0, 0.1));
          let kick = 0;
          for (const kk of red ? [] : r.tileKicks) if (kk.i === 999) kick += Math.sin((t - kk.t) * 15) * Math.exp(-(t - kk.t) * 6) * 0.05;
          sp.style.transform = `translate(calc(-50% + ${slide.toFixed(2)}px),-50%) scale(${((0.42 + 0.58 * p) * (pr ? 0.985 : 1) + kick).toFixed(4)})`;
          sp.style.boxShadow = pr ? `0 0 0 1.5px ${rgba(C.accent, 0.55)}, 0 0 18px ${rgba(C.accent, 0.28)}, inset 0 0 12px ${rgba(C.accent, 0.18)}` : `inset 0 0 0 1px rgba(255,255,255,0.06)`;
          (sp.firstChild as HTMLElement).style.opacity = pr ? "0.62" : "1";
        }
        if (tagRef.current) {
          tagRef.current.style.opacity = String(lin(tT, 0.02, 0.15) * 0.92);
          tagRef.current.style.transform = `translate(calc(-50% + ${slide.toFixed(2)}px),-50%)`;
        }
      }

      /* menu */
      if (r.screen === "menu") {
        const tm = red ? 100 : t - r.tMenu;
        for (let i = 0; i < optRefs.current.length; i++) {
          const el = optRefs.current[i];
          if (!el) continue;
          const tt = tm - i * 0.012;
          const p = spring(tt, 14, 0.82);
          const off = 560 * (1 - p);
          const bump = Math.exp(-Math.pow((tt - 0.33) / 0.16, 2));
          const pr = pressed(`opt${i}`);
          el.style.opacity = String(red ? 1 : 0.25 + 0.75 * lin(tt, 0, 0.2));
          let kick = 0;
          for (const kk of red ? [] : r.tileKicks) if (kk.i === 1000 + i) kick += Math.sin((t - kk.t) * 15) * Math.exp(-(t - kk.t) * 6) * 0.05;
          el.style.transform = `translate(calc(-50% + ${off.toFixed(2)}px),-50%) scale(${(1 + 0.06 * bump + kick).toFixed(4)})`;
          el.style.boxShadow = pr ? `0 0 0 1.5px ${rgba(C.accent, 0.55)}, 0 0 18px ${rgba(C.accent, 0.28)}, inset 0 0 12px ${rgba(C.accent, 0.18)}` : `inset 0 0 0 1px rgba(255,255,255,0.06)`;
          const inner = el.firstChild as HTMLElement;
          inner.style.opacity = pr ? "0.55" : "1";
          inner.style.textShadow = bump > 0.02 ? `0 0 ${(10 * bump).toFixed(1)}px rgba(255,255,255,${(0.55 * bump).toFixed(3)})` : "none";
        }
      }

      /* section (entering) and the one fading out */
      let bodyA = 0;
      let nB = 0;
      const drawChain = (n: number, tt: number, fade: number, glyphs: (HTMLSpanElement | null)[], settled: boolean, dx = 0) => {
        chainLayout(n, tt, settled, lay);
        const appear = red || settled ? 1 : lin(tt, 0.02, 0.17);
        const glyphA = red || settled ? 1 : lin(tt, 0.02, 0.35);
        const bodyIn = red || settled ? 1 : smooth(lin(tt, 0.02, 0.45));
        for (let i = 0; i < n && nB < 16; i++) {
          blobs[nB * 4] = g.OX + g.S * (lay.bx[i] + dx);
          blobs[nB * 4 + 1] = g.OY + g.S * lay.by[i];
          blobs[nB * 4 + 2] = g.S * lay.hx[i];
          blobs[nB * 4 + 3] = g.S * lay.hy[i];
          const fb = blobFallback.current[i];
          if (fb && !G) {
            fb.style.left = `${lay.bx[i]}px`;
            fb.style.top = `${lay.by[i]}px`;
            fb.style.width = `${2 * lay.hx[i] + 10}px`;
            fb.style.height = `${2 * lay.hy[i]}px`;
            fb.style.opacity = String(appear * fade);
          }
          nB++;
          const el = glyphs[i];
          if (el) {
            el.style.transform = `translate(${lay.gx[i].toFixed(2)}px,${lay.gy[i].toFixed(2)}px) translate(-50%,-50%)`;
            el.style.opacity = String(glyphA);
          }
        }
        bodyA = Math.max(bodyA, (0.55 + 0.45 * bodyIn) * appear * fade);
      };

      if (r.screen === "section") {
        const ts = red ? 100 : t - r.tSec;
        const n = wordsRef.current[r.sec] ? wordsRef.current[r.sec].length : 0;
        drawChain(n, ts, 1, glyphRefs.current, false);
        if (secRef.current) {
          secRef.current.style.opacity = "1";
          secRef.current.style.transform = "none";
        }
        const hb = lin(ts, 0.03, 0.17);
        btnRefs.current.forEach((b, i) => {
          if (!b) return;
          const pr = pressed(i === 0 ? "home" : "more");
          b.style.opacity = String(hb);
          b.style.background = pr ? rgba(mix3(mix3(C.surface, tint, 0.5), [1, 1, 1], 0.22), 0.95) : rgba(C.surface, 0.72);
          b.style.boxShadow = pr ? `0 0 0 1.5px ${rgba(C.accent, 0.5)}, 0 0 14px ${rgba(C.accent, 0.25)}` : "inset 0 0 0 1px rgba(255,255,255,0.05)";
          b.style.transform = `translate(-50%,-50%) scale(${pr ? 1.08 : 1})`;
        });
        if (headRef.current) {
          const h = lin(ts, 0.33, 0.15);
          headRef.current.style.opacity = String(h);
          headRef.current.style.transform = `translateY(${(3 * (1 - h)).toFixed(2)}px)`;
        }
      }
      if (r.screen === "title" && r.exitSec >= 0) {
        const te = t - r.tExit;
        const f = red ? 0 : 1 - lin(te, 0, 0.24);
        if (f <= 0) {
          r.exitSec = -1;
          setExitSec(-1);
        } else {
          const n = wordsRef.current[r.exitSec] ? wordsRef.current[r.exitSec].length : 0;
          drawChain(n, t - r.tSec, f, exitGlyphRefs.current, false, -15 * lin(te, 0, 0.24));
          if (exitRef.current) {
            exitRef.current.style.opacity = String(f);
            exitRef.current.style.transform = `translateX(${(-15 * lin(te, 0, 0.24)).toFixed(2)}px)`;
          }
        }
      }

      /* backdrop + goo */
      if (G) {
        const { gl: c, u: U } = G;
        const W = canvas.width, H = canvas.height;
        const dpr = W / Math.max(1, root.clientWidth || 1);
        const cw = W / dpr, ch = H / dpr;
        c.viewport(0, 0, W, H);
        c.uniform2f(U.uRes, W, H);
        c.uniform1f(U.uDpr, dpr);
        c.uniform3fv(U.uBase, C.base);
        c.uniform3fv(U.uTint, tint);
        c.uniform3fv(U.uOrbA, C.a);
        c.uniform3fv(U.uOrbB, C.b);
        c.uniform3fv(U.uBody, C.body);
        const uu = red ? 0.3 : u;
        const [ax, ay] = orbPath(ORB_A, uu);
        const [bx, by] = orbPath(ORB_B, uu);
        const k = g.W0 / 879;
        c.uniform4f(U.uOrb, g.OX + g.S * (ax * k), g.OY + g.S * ay, g.OX + g.S * (bx * k), g.OY + g.S * by);
        c.uniform2f(U.uOrbR, 36 * g.S, 19 * g.S);
        c.uniform4f(U.uGlow, cw * 1.081, ch * 1.037, 0.29 * cw, 0.44 * (cw + ch));
        c.uniform4fv(U.uBlob, blobs);
        c.uniform1f(U.uN, nB);
        c.uniform1f(U.uK, 40 * g.S);
        c.uniform1f(U.uRad, 30 * g.S);
        c.uniform1f(U.uBodyA, bodyA);
        c.drawArrays(c.TRIANGLES, 0, 3);
      } else if (root) {
        const tc = rgba(tint, 1);
        root.style.background = `radial-gradient(60% 120% at 108% 104%, ${tc}, ${rgba(colors.current.base, 1)} 75%)`;
      }
      if (visible && onscreen) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(root.clientWidth * dpr));
      const h = Math.max(1, Math.round(root.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      resize();
      if (!raf) frame();
    }) : null;
    ro && ro.observe(root);
    const kick = () => {
      if (!raf && visible && onscreen) raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      visible = document.visibilityState !== "hidden";
      kick();
    };
    document.addEventListener("visibilitychange", onVis);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((e) => {
      onscreen = e[0] ? e[0].isIntersecting : true;
      kick();
    }) : null;
    io && io.observe(root);
    (root as HTMLElement & { __gooKick?: () => void }).__gooKick = kick;
    frame();
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
      ro && ro.disconnect();
      io && io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq && mq.removeEventListener && mq.removeEventListener("change", onMq);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ----- input ----- */
  const userTouch = () => {
    if (demoOn.current) stopDemo();
  };
  const onRootKey = (e: React.KeyboardEvent) => {
    userTouch();
    const r = run.current;
    if (e.key === "Escape") {
      if (r.screen === "section") act("home");
      else if (r.screen === "menu") {
        refocus.current = "title";
        goTitle(now());
      }
      return;
    }
    if (r.screen === "menu" && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      const list = optRefs.current.filter(Boolean) as HTMLButtonElement[];
      const at = list.indexOf(document.activeElement as HTMLButtonElement);
      let n = at;
      if (e.key === "ArrowDown") n = at < 0 ? 0 : (at + 1) % list.length;
      if (e.key === "ArrowUp") n = at < 0 ? list.length - 1 : (at - 1 + list.length) % list.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = list.length - 1;
      list[n] && list[n].focus();
    }
  };
  const chainPoke = (e: React.PointerEvent<HTMLDivElement>, strong: boolean) => {
    const st = stageRef.current;
    if (!st) return;
    const rc = st.getBoundingClientRect();
    const x = (e.clientX - rc.left) / S;
    const n = words[sec] ? words[sec].length : 0;
    if (!n) return;
    const cell = CHAIN_W / n;
    const i = Math.max(0, Math.min(n - 1, Math.floor((x - chainL) / cell)));
    const r = run.current;
    const last = (r as Run & { lastPoke?: number }).lastPoke;
    if (!strong && last === i) return;
    (r as Run & { lastPoke?: number }).lastPoke = i;
    r.pokes.push({ i, t: now(), a: strong ? 1 : 0.4 });
  };

  /* ----- render ----- */
  const surfaceCss = surface;
  const pillBase: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    border: "none",
    margin: 0,
    padding: 0,
    cursor: "pointer",
    color,
    font: "inherit",
    background: surfaceCss,
    borderRadius: 999,
    WebkitTapHighlightColor: "transparent",
    touchAction: "manipulation",
  };
  const focusCss = `.gm-f{outline:none}.gm-f:focus-visible{outline:2.5px solid ${accent};outline-offset:4px}.gm-f::after{content:"";position:absolute;inset:-12px;border-radius:inherit}`;
  const optFont = fmin(OPT_FONT);
  const startFont = START_FONT;
  const secWord = words[sec] || [];
  const exWord = exitSec >= 0 ? words[exitSec] || [] : [];
  const cell = CHAIN_W / Math.max(1, secWord.length);
  const exCell = CHAIN_W / Math.max(1, exWord.length);
  const glyphStyle = (fs: number): React.CSSProperties => ({
    position: "absolute",
    left: 0,
    top: 0,
    fontSize: CHAIN_FONT * fs,
    fontWeight: 800,
    lineHeight: 1,
    color,
    whiteSpace: "pre",
    willChange: "transform",
    pointerEvents: "none",
    paddingTop: "0.06em",
  });
  const header = (i: number, live: boolean) => {
    const o = opts[i] || { label: "" };
    return (
      <>
        <div ref={live ? headRef : undefined} style={{ position: "absolute", left: headX, top: 84 + (o.hint ? 0 : -27), color, textAlign: "left", maxWidth: homeX - BTN_D - headX }}>
          {o.heading ? (
            <h3 style={{ margin: 0, fontSize: fmin(29.5), fontWeight: 700, lineHeight: 1.1, letterSpacing: 0 }}>{o.heading}</h3>
          ) : null}
          {o.hint ? <p style={{ margin: "7px 0 0", fontSize: fmin(30), fontWeight: 600, lineHeight: 1.12, opacity: 0.95, whiteSpace: "nowrap" }}>{o.hint}</p> : null}
        </div>
      </>
    );
  };
  const btnStyle = (x: number, i: number): React.CSSProperties => ({
    ...pillBase,
    left: x,
    top: BTN_Y + (opts[i] && opts[i].hint ? 0 : -27),
    width: BTN_D,
    height: BTN_D,
    background: rgba(hexRgb(surface), 0.72),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)",
    transition: "background 120ms",
  });
  const homeIcon = (
    <svg viewBox="0 0 24 24" width={21} height={21} aria-hidden="true">
      <path d="M12 3.2 2.6 11.1c-.6.5-.2 1.4.5 1.4H5v7.1c0 .8.6 1.4 1.4 1.4h3.4v-5.2c0-.5.4-.9.9-.9h2.6c.5 0 .9.4.9.9v5.2h3.4c.8 0 1.4-.6 1.4-1.4v-7.1h1.9c.7 0 1.1-.9.5-1.4Z" fill="currentColor" />
    </svg>
  );
  const moreIcon = (
    <svg viewBox="0 0 24 24" width={21} height={21} aria-hidden="true">
      <circle cx="5.5" cy="12" r="2.1" fill="currentColor" />
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
      <circle cx="18.5" cy="12" r="2.1" fill="currentColor" />
    </svg>
  );

  let tileIndex = 0;
  const rowMid = 104.75;
  const tileRows = rows.map((row, ri) => {
    const cy = rowMid + (ri - (rows.length - 1) / 2) * 62.5;
    const gap = Math.min(TILE_GAP, (W0 - 60) / Math.max(1, row.length));
    const sc = gap / TILE_GAP;
    return row.map((ch, c) => {
      const k = tileIndex++;
      const x = CX + (c - (row.length - 1) / 2) * gap;
      return (
        <div
          key={`t${ri}-${c}`}
          ref={(el) => {
            tileRefs.current[k] = el;
          }}
          onPointerEnter={() => {
            run.current.tileKicks.push({ i: k, t: now() });
          }}
          style={{
            position: "absolute",
            left: x,
            top: cy,
            width: TILE_W * sc,
            height: TILE_H * sc,
            borderRadius: 11 * sc,
            background: surfaceCss,
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.07), 0 1px 0 rgba(0,0,0,0.25)",
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: TILE_FONT * sc,
            fontWeight: 800,
            lineHeight: 1,
            paddingTop: "0.04em",
            boxSizing: "border-box",
            opacity: 0,
            willChange: "transform",
          }}
        >
          {ch}
        </div>
      );
    });
  });

  return (
    <nav
      ref={rootRef}
      aria-label={ariaLabel}
      className={className}
      onPointerDownCapture={userTouch}
      onKeyDown={onRootKey}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        overflow: "hidden",
        background,
        fontFamily: font,
        color,
        userSelect: "none",
        WebkitUserSelect: "none",
        isolation: "isolate",
        ...style,
      }}
    >
      <style>{focusCss}</style>
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: gl ? "block" : "none" }} />
      <div
        ref={stageRef}
        style={{ position: "absolute", left: OX, top: OY, width: W0, height: H0, transform: `scale(${S})`, transformOrigin: "0 0" }}
      >
        {/* title */}
        <div style={{ position: "absolute", inset: 0, visibility: screen === "title" ? "visible" : "hidden" }} aria-hidden={screen !== "title"}>
          <h2 aria-label={title} style={{ margin: 0, position: "absolute", inset: 0, pointerEvents: "none" }}>
            <span aria-hidden="true" style={{ pointerEvents: "auto" }}>{tileRows}</span>
          </h2>
          <button
            ref={startRef}
            type="button"
            className="gm-f"
            tabIndex={screen === "title" ? 0 : -1}
            onPointerEnter={() => run.current.tileKicks.push({ i: 999, t: now() })}
            onClick={() => {
              userTouch();
              if (run.current.screen === "title") act("start");
            }}
            style={{ ...pillBase, left: CX, top: START_Y, height: START_H, padding: "0 52px", opacity: 0, transform: "translate(-50%,-50%)" }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 9, fontSize: startFont, fontWeight: 800, lineHeight: 1, letterSpacing: 0.2 }}>
              <svg viewBox="0 0 17 19" width={17} height={19} aria-hidden="true" style={{ flex: "none" }}>
                <path d="M2.6 1.4c-.9-.5-2 .1-2 1.2v13.8c0 1.1 1.1 1.7 2 1.2l12.2-6.9c.9-.5.9-1.9 0-2.4Z" fill="currentColor" />
              </svg>
              <span style={{ paddingTop: "0.05em" }}>{startLabel}</span>
            </span>
          </button>
          {tagline ? (
            <p ref={tagRef} style={{ position: "absolute", left: CX, top: TAG_Y, margin: 0, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", fontSize: fmin(TAG_FONT), fontWeight: 600, color, opacity: 0 }}>
              {tagline}
            </p>
          ) : null}
        </div>

        {/* menu */}
        <div style={{ position: "absolute", inset: 0, visibility: screen === "menu" ? "visible" : "hidden" }} aria-hidden={screen !== "menu"}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} aria-label="Options">
            {opts.map((o, i) => {
              const step = Math.min(OPT_STEP, 300 / Math.max(1, opts.length - 1));
              const cy = OPT_MID + (i - (opts.length - 1) / 2) * step;
              const h = Math.min(OPT_H, step - 12);
              return (
                <li key={ids[i] + i}>
                  <button
                    ref={(el) => {
                      optRefs.current[i] = el;
                    }}
                    type="button"
                    className="gm-f"
                    tabIndex={screen === "menu" ? 0 : -1}
                    onPointerEnter={() => run.current.tileKicks.push({ i: 1000 + i, t: now() })}
                    onClick={() => {
                      userTouch();
                      if (run.current.screen === "menu") act("pick", i);
                    }}
                    style={{ ...pillBase, left: CX, top: cy, height: h, padding: "0 53px", transform: "translate(-50%,-50%)" }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 12, fontSize: optFont, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap" }}>
                      {o.icon && o.icon !== "none" ? <Icon kind={o.icon} size={optFont * 1.15} cut={surface} /> : null}
                      <span style={{ paddingTop: "0.06em" }}>{o.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* the section fading out after home */}
        {exitSec >= 0 ? (
          <div ref={exitRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {header(exitSec, false)}
            <div style={{ ...btnStyle(homeX, exitSec), transform: "translate(-50%,-50%)" }}>{homeIcon}</div>
            <div style={{ ...btnStyle(moreX, exitSec), transform: "translate(-50%,-50%)" }}>{moreIcon}</div>
            {!gl
              ? exWord.map((_, i) => <div key={`xb${i}`} style={{ position: "absolute", transform: "translate(-50%,-50%)", borderRadius: 40, background: surfaceCss, width: exCell, height: 114, left: chainL + exCell * (i + 0.5), top: CHAIN_Y }} />)
              : null}
            {exWord.map((ch, i) => (
              <span
                key={`x${i}`}
                ref={(el) => {
                  exitGlyphRefs.current[i] = el;
                }}
                style={glyphStyle(Math.min(1, exCell / 92.9))}
              >
                {ch}
              </span>
            ))}
          </div>
        ) : null}

        {/* section */}
        <div ref={secRef} style={{ position: "absolute", inset: 0, visibility: screen === "section" ? "visible" : "hidden" }} aria-hidden={screen !== "section"}>
          {header(sec, true)}
          <button
            ref={(el) => {
              btnRefs.current[0] = el;
            }}
            type="button"
            className="gm-f"
            aria-label={homeLabel}
            tabIndex={screen === "section" ? 0 : -1}
            onClick={() => {
              userTouch();
              if (run.current.screen === "section") act("home");
            }}
            style={{ ...btnStyle(homeX, sec), opacity: 0 }}
          >
            {homeIcon}
          </button>
          <button
            ref={(el) => {
              btnRefs.current[1] = el;
            }}
            type="button"
            className="gm-f"
            aria-label={moreLabel}
            tabIndex={screen === "section" ? 0 : -1}
            onClick={() => {
              userTouch();
              act("more");
            }}
            style={{ ...btnStyle(moreX, sec), opacity: 0 }}
          >
            {moreIcon}
          </button>
          <div
            role="img"
            aria-label={secWord.join("")}
            onPointerMove={(e) => chainPoke(e, false)}
            onPointerDown={(e) => chainPoke(e, true)}
            onPointerLeave={() => {
              (run.current as Run & { lastPoke?: number }).lastPoke = -1;
            }}
            style={{ position: "absolute", left: chainL, top: CHAIN_Y - 60, width: CHAIN_W, height: 120, cursor: "pointer", touchAction: "manipulation" }}
          />
          {!gl
            ? secWord.map((_, i) => (
                <div
                  key={`b${i}`}
                  ref={(el) => {
                    blobFallback.current[i] = el;
                  }}
                  style={{ position: "absolute", transform: "translate(-50%,-50%)", borderRadius: 40, background: surfaceCss, pointerEvents: "none" }}
                />
              ))
            : null}
          {secWord.map((ch, i) => (
            <span
              key={`g${sec}-${i}`}
              ref={(el) => {
                glyphRefs.current[i] = el;
              }}
              style={{ ...glyphStyle(Math.min(1, cell / 92.9)), opacity: 0 }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
      <div aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        {announce}
      </div>
    </nav>
  );
}

export default GooMenu;
