"use client";

/**
 * 3D Print Gallery
 *
 * A printer stands over a conveyor belt and prints each image from the belt up: the nozzle heats,
 * draws a glowing outline on the belt, then runs around the top of the print as the picture rises
 * layer by layer. Fresh layers glow and cool into the photo's colours while the title types itself.
 * When the print is done the head parks, a light passes over it and the belt carries it away.
 *
 * Usage
 *   <PrintGallery
 *     items={[{ src: "/reine.jpg", title: "Reine", detail: "Lofoten, Norway", href: "/trips/reine" }]}
 *     label="Travel photography"
 *   />
 *
 * Theming
 *   The workshop follows your shadcn theme out of the box: light by default, dark under a `.dark`
 *   ancestor. It reads the Tailwind v4 theme variables --color-background, --color-muted,
 *   --color-foreground, --color-muted-foreground and --color-border, so it takes on your palette. Pass theme="light" or theme="dark" to fix it, and `accent` for the hot colour.
 *
 * No dependencies. Arrows, swipe and arrow keys (next mid-print fast-forwards the job); autoplay
 * waits on hover and focus, pauses off screen and in hidden tabs, and has a pause button.
 * prefers-reduced-motion gets a plain fade.
 */

import * as React from "react";

export interface PrintItem {
  /** Image URL. Landscape photos suit wide screens; the print is 4:3. */
  src: string;
  /** Alt text. Falls back to the title. */
  alt?: string;
  /** Typed bottom left as the picture prints. */
  title: string;
  /** Second line under the title, such as a place or a year. */
  detail?: string;
  /** Makes the finished print a link (http(s), mailto, tel or a path). */
  href?: string;
}

export interface PrintGalleryProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The images to print, in order. */
  items: PrintItem[];
  /** Colour of the hot nozzle, the fresh layers and the printer's lights. Defaults to ember orange. */
  accent?: string;
  /** "auto" follows the `.dark` class like shadcn; "light" or "dark" fixes the workshop. */
  theme?: "auto" | "light" | "dark";
  /** Prints the next image on its own. A pause button appears while it is on. */
  autoplay?: boolean;
  /** Time a finished print stays on the belt before the next one, in ms. */
  interval?: number;
  /** Print speed multiplier for durations: 0.75 brisk, 1 steady, 1.35 slow. */
  pace?: number;
  /** Strength of the layer lines on a finished print, 0 to 1. */
  layerLines?: number;
  /** Index of the first image. */
  defaultIndex?: number;
  /** Called with the new index whenever a new print starts. */
  onIndexChange?: (index: number) => void;
  /** Previous and next buttons with the layer counter. */
  showControls?: boolean;
  /** Accessible name for the gallery. */
  label?: string;
}

const APPROACH = 540;
const SKIRT = 600;
const PRINT = 3600;
const FINISH = 1000;
const EJECT = 1000;
const ROWS = 40;
const COLS = 12;
const MONO = 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace';
// Share of one trip around the box top spent on each side: front, right, back, left.
const SIDES = [0.42, 0.08, 0.42, 0.08];

// Workshop palettes, written as CSS custom properties (--pg-*). Values that read a shadcn token keep
// a fallback, so it also works without a theme. A fixed theme ("light" / "dark") uses only the
// fallbacks, because the page's tokens may belong to the other mode.
type Palette = { [key: string]: string };
const LIGHT: Palette = {
  c: "#F26B1D",
  blend: "multiply",
  ink: "var(--color-foreground, #16171A)",
  sub: "var(--color-muted-foreground, #62666E)",
  detail: "color-mix(in srgb, var(--pg-c) 62%, #000)",
  focus: "color-mix(in srgb, var(--pg-c) 70%, #000)",
  r1: "color-mix(in oklab, var(--color-muted, #EEEFF1) 90%, #FFE2C4)",
  r2: "var(--color-muted, #EEEFF1)",
  r3: "color-mix(in oklab, var(--color-muted, #EEEFF1) 93%, #000)",
  strip: "rgba(255,170,110,.10)",
  panel: "linear-gradient(180deg, rgba(255,255,255,.7), rgba(255,255,255,.25) 45%, rgba(0,0,0,.035)), repeating-linear-gradient(90deg, rgba(0,0,0,.022) 0 1px, rgba(0,0,0,0) 1px 4px), color-mix(in oklab, var(--color-muted, #EEEFF1) 97%, #000)",
  panelIn: "inset 0 0 60px rgba(0,0,0,.05)",
  metal: "linear-gradient(90deg,#FFFFFF 0%,#E6E9ED 28%,#CDD2D9 64%,#E1E4E9 100%)",
  groove: "rgba(0,0,0,.12)",
  post: "0 0 0 1px rgba(0,0,0,.07), 6px 0 18px rgba(0,0,0,.07)",
  bar: "linear-gradient(180deg,#FFFFFF,#E7EAEE 70%,#D6DAE0)",
  barIn: "0 1px 0 rgba(255,255,255,.9) inset, 0 0 0 1px rgba(0,0,0,.05), 0 6px 14px rgba(0,0,0,.07)",
  led: "#FFFFFF",
  ledGlow: "0 0 0 1px rgba(0,0,0,.04), 0 6px 22px 4px rgba(255,190,140,.28)",
  beltHi: "rgba(255,255,255,.12)",
  beltLo: "rgba(0,0,0,.28)",
  beltRib: "rgba(255,255,255,.06)",
  belt: "#3A3D43",
  beltEdge: "0 -1px 0 rgba(0,0,0,.18)",
  base: "linear-gradient(180deg, color-mix(in oklab, var(--color-muted, #EEEFF1) 70%, #fff) 0, var(--color-muted, #EEEFF1) 3px, color-mix(in oklab, var(--color-muted, #EEEFF1) 96%, #000))",
  baseLine: "rgba(0,0,0,.08)",
  track: "rgba(0,0,0,.08)",
  pool: "rgba(255,160,90,.10)",
  shade: "rgba(15,23,42,.42)",
  tube: "rgba(20,24,30,.16)",
  rail: "linear-gradient(180deg,#FFFFFF,#DDE1E6 45%,#C3C8CF)",
  railOut: "0 0 0 1px rgba(0,0,0,.06), 0 4px 10px rgba(0,0,0,.1)",
  cart: "linear-gradient(180deg,#F8F9FA,#D6DAE0)",
  cartIn: "0 0 0 1px rgba(0,0,0,.1), inset 0 1px 0 rgba(255,255,255,.9)",
  head1: "#FFFFFF",
  head2: "#EEF0F3",
  head3: "#D6DAE0",
  headLine: "rgba(0,0,0,.12)",
  headSlot: "rgba(0,0,0,.16)",
  clip: "#C9CED6",
  window: "#16181C",
  windowLine: "rgba(0,0,0,.25)",
  hot: "#FFF6EA",
  btnLine: "var(--color-border, #D9DCE1)",
};
const DARK: Palette = {
  c: "#FF8A3D",
  blend: "screen",
  ink: "var(--color-foreground, #EEEAE4)",
  sub: "var(--color-muted-foreground, #9A968D)",
  detail: "color-mix(in srgb, var(--pg-c) 70%, #fff)",
  focus: "var(--pg-c)",
  r1: "color-mix(in oklab, var(--color-background, #0B0C0E) 76%, #4A3E33)",
  r2: "color-mix(in oklab, var(--color-background, #0B0C0E) 88%, #2A2B30)",
  r3: "color-mix(in oklab, var(--color-background, #0B0C0E) 94%, #000)",
  strip: "rgba(255,240,222,.085)",
  panel: "linear-gradient(180deg, rgba(255,240,222,.05), rgba(255,255,255,.012) 45%, rgba(0,0,0,.22)), repeating-linear-gradient(90deg, rgba(255,255,255,.014) 0 1px, rgba(255,255,255,0) 1px 4px), color-mix(in oklab, var(--color-background, #0B0C0E) 86%, #26282C)",
  panelIn: "inset 0 0 60px rgba(0,0,0,.55)",
  metal: "linear-gradient(90deg,#43474E 0%,#2A2D32 28%,#1B1D21 64%,#30333A 100%)",
  groove: "rgba(0,0,0,.55)",
  post: "0 0 0 1px rgba(0,0,0,.4), 6px 0 18px rgba(0,0,0,.35)",
  bar: "linear-gradient(180deg,#3B3F46,#202226 70%,#17181B)",
  barIn: "0 1px 0 rgba(255,255,255,.06) inset, 0 6px 14px rgba(0,0,0,.35)",
  led: "#FFF4E6",
  ledGlow: "0 0 10px 2px rgba(255,236,214,.4), 0 6px 28px 6px rgba(255,236,214,.12)",
  beltHi: "rgba(255,255,255,.07)",
  beltLo: "rgba(0,0,0,.4)",
  beltRib: "rgba(255,255,255,.05)",
  belt: "#18191C",
  beltEdge: "0 -1px 0 rgba(0,0,0,.6)",
  base: "linear-gradient(180deg, color-mix(in oklab, var(--color-background, #0B0C0E) 86%, #3A3C42) 0, color-mix(in oklab, var(--color-background, #0B0C0E) 90%, #2A2C30) 3px, color-mix(in oklab, var(--color-background, #0B0C0E) 96%, #1A1B1E))",
  baseLine: "rgba(255,255,255,.12)",
  track: "rgba(255,255,255,.07)",
  pool: "rgba(255,240,222,.09)",
  shade: "rgba(0,0,0,.7)",
  tube: "rgba(235,240,245,.09)",
  rail: "linear-gradient(180deg,#4A4E56,#2A2D32 45%,#16171A)",
  railOut: "0 4px 10px rgba(0,0,0,.4)",
  cart: "linear-gradient(180deg,#34373D,#1A1B1F)",
  cartIn: "0 0 0 1px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.08)",
  head1: "#353840",
  head2: "#1F2125",
  head3: "#151619",
  headLine: "rgba(255,255,255,.1)",
  headSlot: "rgba(0,0,0,.5)",
  clip: "#18191C",
  window: "#0B0C0E",
  windowLine: "rgba(255,255,255,.1)",
  hot: "#FFF6EA",
  btnLine: "var(--color-border, #2E3036)",
};
const decl = (p: Palette, fixed: boolean) =>
  Object.keys(p)
    .map((k) => `--pg-${k}:${fixed ? p[k].replace(/var\(--[a-z-]+, (#[0-9A-Fa-f]+)\)/g, "$1") : p[k]}`)
    .join(";");
const A = "var(--pg-c)";
const v = (k: string) => `var(--pg-${k})`;
const BLEND = v("blend") as React.CSSProperties["mixBlendMode"];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fract = (v: number) => v - Math.floor(v);
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const frames = (n: number) =>
  new Promise((res) => {
    const step = (k: number): void => void (k ? requestAnimationFrame(() => step(k - 1)) : res(null));
    step(n);
  });
const decoded = (img: HTMLImageElement | null) =>
  new Promise((res) => {
    if (!img || (img.complete && img.naturalWidth)) return res(null);
    const t = setTimeout(res, 1500);
    const done = () => {
      clearTimeout(t);
      res(null);
    };
    img.decode().then(done, done);
  });

// The colours of each printed row, sampled once per image, paint the top of the print as it grows.
type RowCache = { [src: string]: Promise<string[] | null> };
const tops = {} as RowCache;
function sampleTops(src: string) {
  if (!tops[src])
    tops[src] = new Promise((res: (v: string[] | null) => void) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = COLS;
          c.height = ROWS;
          const x = c.getContext("2d");
          if (!x) return res(null);
          let sw = im.naturalWidth;
          let sh = im.naturalHeight;
          if (sw / sh > 4 / 3) sw = (sh * 4) / 3;
          else sh = (sw * 3) / 4;
          x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, COLS, ROWS);
          const d = x.getImageData(0, 0, COLS, ROWS).data;
          const lit = (v: number) => Math.round(v * 0.82 + 255 * 0.12);
          const rows = [];
          for (let r = 0; r < ROWS; r++) {
            const stops = [];
            for (let k = 0; k < COLS; k++) {
              const i = (r * COLS + k) * 4;
              stops.push(`rgb(${lit(d[i])},${lit(d[i + 1])},${lit(d[i + 2])}) ${(((k + 0.5) / COLS) * 100).toFixed(1)}%`);
            }
            rows.push(`linear-gradient(90deg,${stops.join(",")})`);
          }
          res(rows);
        } catch {
          res(null);
        }
      };
      im.onerror = () => res(null);
      im.src = src;
    });
  return tops[src];
}

// Starts loading the next image and its row colours.
function warm(list: PrintItem[], i: number) {
  const it = list[i];
  if (!it) return;
  const next = new Image();
  next.src = it.src;
  sampleTops(it.src);
}

// Links may be paths or http(s), mailto and tel; browsers drop tabs and control characters before reading the scheme, so do we.
function safeUrl(u?: string) {
  const s = (u || "").trim();
  if (!s) return undefined;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(s.replace(/[\u0000-\u0020\u007f]/g, ""));
  return !scheme || /^(https?|mailto|tel)$/i.test(scheme[1]) ? s : undefined;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

type Geo = ReturnType<typeof layout>;

// Stage: a gantry printer standing over a conveyor belt. Prints are 4:3 and stand on the belt.
function layout(W: number, H: number) {
  const narrow = W < 640;
  const cx = W / 2;
  const gutter = Math.max(16, W * 0.035);
  const ui = narrow ? 108 : Math.max(64, H * 0.11);
  const topY = narrow ? 16 : Math.max(22, H * 0.045);
  const tb = narrow ? 10 : 15;
  const hw = narrow ? 50 : clamp(W * 0.068, 56, 82);
  const bodyH = hw * 0.74;
  const block = hw * 0.24;
  const noz = hw * 0.11;
  const headH = bodyH + block + noz;
  const t = narrow ? 6 : 9;
  const e = t * 0.7;
  const s = narrow ? 7 : 11;
  const bd = narrow ? 30 : 44;
  const baseH = narrow ? 26 : 38;
  const lift = narrow ? 12 : 16;
  const above = topY + tb + headH + lift + 8;
  const below = bd * 0.42 + baseH + ui;
  let ih = Math.max(60, H - above - below);
  let iw = (ih * 4) / 3;
  const maxW = W * (narrow ? 0.8 : 0.5);
  if (iw > maxW) {
    iw = maxW;
    ih = (iw * 3) / 4;
  }
  const extra = Math.max(0, H - above - below - ih);
  const yb = above + ih + extra * (narrow ? 0.8 : 0.6);
  const iy = yb - ih;
  const ix = cx - iw / 2;
  const beltFront = yb + bd * 0.42;
  const gap = narrow ? Math.max(8, (W - iw) / 2 - 14) : Math.max(hw, ((W - iw) / 2) * 0.55);
  const ux0 = cx - iw / 2 - gap;
  const ux1 = cx + iw / 2 + gap;
  const lh = narrow ? 3 : 4;
  return {
    W, H, narrow, cx, gutter, ui, topY, tb, hw, bodyH, block, noz, headH, t, e, s, bd, baseH, lift,
    iw, ih, ix, iy, yb, beltFront,
    beltBack: beltFront - bd,
    ux0, ux1,
    uw: narrow ? 10 : 18,
    rh: narrow ? 7 : 10,
    rail: noz + block + bodyH * 0.7,
    px: narrow ? ix + iw - hw * 0.7 : ix + iw + Math.min(gap * 0.5, hw * 1.2),
    py: iy - lift,
    ax: cx + iw * 0.12,
    lh,
    layers: Math.round(ih / lh),
    loop: narrow ? 640 : 780,
  };
}

// A point on the way around a box top whose front edge runs x0 to x1 at height y, starting front left.
function around(x0: number, x1: number, y: number, e: number, t: number, u: number) {
  const pts = [
    [x0, y],
    [x1, y],
    [x1 - e, y - t],
    [x0 + e, y - t],
    [x0, y],
  ];
  const v = fract(u);
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const w = SIDES[i];
    if (v <= a + w || i === 3) {
      const k = clamp((v - a) / w);
      const q = i % 2 === 0 ? smooth(k) : k;
      return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)];
    }
    a += w;
  }
  return pts[0];
}

// One painted moment of the machine.
type Frame = {
  rise: number; // printed share of the picture's height
  hx: number; // nozzle tip
  hy: number;
  heat: number;
  loop?: number; // progress around the print's top, for the glowing trail
  skirt: number;
  slide: number; // belt travel of the current print
  lines: number;
  sweep: number;
  cap: number;
  type: number; // typed share of the title
  ui: number;
  progress: number;
  alpha: number;
  status: string;
};

export default function PrintGallery({
  items,
  accent,
  theme = "auto",
  autoplay = true,
  interval = 3200,
  pace = 1,
  layerLines = 0.3,
  defaultIndex = 0,
  onIndexChange,
  showControls = true,
  label = "Image gallery",
  className,
  style,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  ...divProps
}: PrintGalleryProps) {
  const list = React.useMemo(() => items ?? [], [items]);
  const N = list.length;
  const id = "pg" + React.useId().replace(/[^a-zA-Z0-9]/g, "");

  const root = React.useRef(null as HTMLDivElement | null);
  const layer = React.useRef(null as HTMLDivElement | null);
  const face = React.useRef(null as HTMLDivElement | null);
  const band = React.useRef(null as HTMLDivElement | null);
  const ridges = React.useRef(null as HTMLDivElement | null);
  const sweep = React.useRef(null as HTMLDivElement | null);
  const topFace = React.useRef(null as HTMLDivElement | null);
  const topHot = React.useRef(null as HTMLDivElement | null);
  const shadow = React.useRef(null as HTMLDivElement | null);
  const skirt = React.useRef(null as SVGPathElement | null);
  const trail = React.useRef(null as SVGGElement | null);
  const trailA = React.useRef(null as SVGPolylineElement | null);
  const trailB = React.useRef(null as SVGPolylineElement | null);
  const head = React.useRef(null as HTMLDivElement | null);
  const glow = React.useRef(null as HTMLDivElement | null);
  const rail = React.useRef(null as HTMLDivElement | null);
  const tube = React.useRef(null as SVGPathElement | null);
  const tubeCore = React.useRef(null as SVGPathElement | null);
  const belt = React.useRef(null as HTMLDivElement | null);
  const bar = React.useRef(null as HTMLDivElement | null);
  const hud = React.useRef(null as HTMLSpanElement | null);
  const caption = React.useRef(null as HTMLDivElement | null);
  const titleText = React.useRef(null as HTMLSpanElement | null);
  const cursor = React.useRef(null as HTMLSpanElement | null);
  const detailEl = React.useRef(null as HTMLDivElement | null);
  const img = React.useRef(null as HTMLImageElement | null);

  const [box, setBox] = React.useState(null as { w: number; h: number } | null);
  const [shown, setShown] = React.useState(() => mod(defaultIndex, Math.max(N, 1)));
  const [announce, setAnnounce] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const geo = React.useMemo(() => (box ? layout(box.w, box.h) : null), [box]);

  const geoRef = React.useRef(null as Geo | null);
  const opts = React.useRef({ autoplay, interval, pace, layerLines, N, list, onIndexChange });
  const last = React.useRef(null as Frame | null);
  const target = React.useRef(shown);
  const rows = React.useRef(null as string[] | null);
  const row = React.useRef(-1);
  const beltBase = React.useRef(0);
  const printed = React.useRef(false);
  const busy = React.useRef(false);
  const queued = React.useRef(null as number | null);
  const speed = React.useRef(1);
  const started = React.useRef(false);
  const visible = React.useRef(false);
  const resume = React.useRef(null as (() => void) | null);
  const holds = React.useRef({ hover: false, focus: false, user: false });
  const timer = React.useRef(0);
  const raf = React.useRef(0);
  const gen = React.useRef(0);
  const drag = React.useRef(null as { x: number; y: number } | null);
  const swiped = React.useRef(false);

  React.useEffect(() => {
    opts.current = { autoplay, interval, pace, layerLines, N, list, onIndexChange };
  });

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width > 0 && height > 0) setBox({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const counter = () => `${pad(mod(target.current, Math.max(opts.current.N, 1)) + 1)} / ${pad(opts.current.N)}`;

  const paint = React.useCallback((f: Frame) => {
    const g = geoRef.current;
    last.current = f;
    if (!g || !layer.current || !face.current) return;
    const o = opts.current;
    const top = (1 - f.rise) * g.ih;

    layer.current.style.transform = `translate3d(${f.slide}px,0,0)`;
    layer.current.style.opacity = String(f.alpha);
    face.current.style.clipPath = `inset(${top}px 0 0 0)`;
    if (band.current) {
      band.current.style.transform = `translate3d(0,${top}px,0)`;
      band.current.style.opacity = String(f.heat);
    }
    if (ridges.current) ridges.current.style.opacity = String(f.lines);
    if (sweep.current) {
      const on = f.sweep > 0 && f.sweep < 1;
      sweep.current.style.opacity = on ? String(Math.sin(Math.PI * f.sweep) * 0.6) : "0";
      sweep.current.style.transform = `translate3d(${lerp(-110, 210, f.sweep)}%,0,0)`;
    }
    if (topFace.current) {
      topFace.current.style.opacity = f.rise > 0.002 ? "1" : "0";
      topFace.current.style.transform = `translate3d(0,${g.iy + top - g.t}px,0)`;
      const r = Math.min(ROWS - 1, Math.floor((1 - f.rise) * ROWS));
      if (r !== row.current) {
        row.current = r;
        topFace.current.style.background = rows.current?.[r] ?? "linear-gradient(90deg,#5b5650,#77706a,#5b5650)";
      }
    }
    if (topHot.current) topHot.current.style.opacity = String(f.heat * 0.65);
    if (shadow.current) shadow.current.style.opacity = String(clamp(f.rise * 5) * 0.9);
    if (skirt.current) {
      skirt.current.style.strokeDashoffset = String(1 - f.skirt);
      skirt.current.style.opacity = f.skirt > 0 ? String(0.28 + 0.62 * f.heat) : "0";
    }
    if (trail.current) {
      if (f.loop === undefined) trail.current.style.opacity = "0";
      else {
        const y = g.iy + top;
        const pts = (from: number, to: number) => {
          const out = [];
          for (let k = 0; k <= 10; k++) {
            const [x, yy] = around(g.ix, g.ix + g.iw, y, g.e, g.t, lerp(from, to, k / 10));
            out.push(`${x.toFixed(1)},${yy.toFixed(1)}`);
          }
          return out.join(" ");
        };
        trailA.current?.setAttribute("points", pts(f.loop - 0.62, f.loop - 0.12));
        trailB.current?.setAttribute("points", pts(f.loop - 0.14, f.loop));
        trail.current.style.opacity = String(f.heat);
      }
    }

    if (head.current) head.current.style.transform = `translate3d(${f.hx}px,${f.hy}px,0)`;
    if (glow.current) glow.current.style.opacity = String(f.heat);
    if (rail.current) rail.current.style.transform = `translate3d(0,${f.hy - g.rail - g.rh / 2}px,0)`;
    const tx = f.hx;
    const ty = f.hy - g.headH;
    const ay = g.topY + g.tb;
    const k = clamp((ty - ay) * 0.5, 8, 90);
    const d = `M${tx.toFixed(1)} ${ty.toFixed(1)}C${tx.toFixed(1)} ${(ty - k).toFixed(1)} ${g.ax.toFixed(1)} ${(ay + k).toFixed(1)} ${g.ax.toFixed(1)} ${ay}`;
    tube.current?.setAttribute("d", d);
    tubeCore.current?.setAttribute("d", d);
    if (belt.current) belt.current.style.backgroundPosition = `0 0, ${beltBase.current + f.slide}px 0, 0 0`;
    if (bar.current) {
      bar.current.style.transform = `scaleX(${f.progress})`;
      bar.current.style.opacity = f.heat > 0 ? "1" : "0.4";
    }
    if (hud.current && hud.current.textContent !== f.status) hud.current.textContent = f.status;

    if (caption.current) caption.current.style.opacity = String(f.cap);
    const item = o.list[mod(target.current, Math.max(o.N, 1))];
    if (titleText.current && item) {
      const t = item.title || item.alt || "";
      const s = t.slice(0, Math.round(t.length * f.type));
      if (titleText.current.textContent !== s) titleText.current.textContent = s;
    }
    if (cursor.current) cursor.current.style.opacity = f.type > 0 && f.type < 1 ? "1" : "0";
    if (detailEl.current) {
      detailEl.current.style.opacity = String(f.ui);
      detailEl.current.style.transform = `translate3d(0,${(1 - f.ui) * 5}px,0)`;
    }
  }, []);

  const empty = (): Frame => {
    const g = geoRef.current!;
    return {
      rise: 0, hx: g.px, hy: g.py, heat: 0, skirt: 0, slide: 0, lines: 0.55, sweep: 0,
      cap: 0, type: 0, ui: 0, progress: 0, alpha: 1, status: "READY",
    };
  };
  const rest = (): Frame => {
    const g = geoRef.current!;
    return {
      rise: 1, hx: g.px, hy: g.py, heat: 0, skirt: 1, slide: 0, lines: opts.current.layerLines, sweep: 0,
      cap: 1, type: 1, ui: 1, progress: 1, alpha: 1, status: counter(),
    };
  };

  useIsoLayoutEffect(() => {
    geoRef.current = geo;
    if (!geo) return;
    row.current = -1;
    paint(busy.current && last.current ? last.current : printed.current ? rest() : empty());
  }, [geo, paint]);

  // Nozzle moves from its parking spot down to the first corner of the skirt while it heats.
  const approachFrame = (t: number): Frame => {
    const g = geoRef.current!;
    return {
      ...empty(),
      hx: lerp(g.px, g.ix - g.s, easeInOut(t)),
      hy: lerp(g.py, g.yb + g.s, easeInOut(clamp(t * 1.1))),
      heat: t * 0.85,
      status: `PREHEAT ${Math.round(lerp(26, 220, easeOut(t)))}°C`,
    };
  };

  // One loop on the belt around where the print will stand, as real printers prime the nozzle.
  const skirtFrame = (t: number): Frame => {
    const g = geoRef.current!;
    const [hx, hy] = around(g.ix - g.s, g.ix + g.iw + g.s, g.yb + g.s, g.e + g.s * 0.5, g.t + g.s * 1.2, t);
    return { ...empty(), hx, hy, heat: lerp(0.85, 1, t), skirt: t, status: "SKIRT 220°C" };
  };

  // The picture grows from the belt up while the nozzle runs around its top, edge after edge.
  const printFrame = (t: number, ms: number): Frame => {
    const g = geoRef.current!;
    const rise = lerp(t, smooth(t), 0.25);
    const y = g.yb - rise * g.ih;
    const u = (t * ms) / g.loop;
    let [hx, hy] = around(g.ix, g.ix + g.iw, y, g.e, g.t, u);
    const k = clamp((t * ms) / 140);
    if (k < 1) {
      hx = lerp(g.ix - g.s, hx, easeOut(k));
      hy = lerp(g.yb + g.s, hy, easeOut(k));
    }
    return {
      rise, hx, hy, heat: 1, loop: u, skirt: 1, slide: 0, lines: 0.55, sweep: 0,
      cap: 1, type: t, ui: 0, progress: t, alpha: 1,
      status: `LAYER ${pad(Math.max(1, Math.ceil(rise * g.layers)), 3)} / ${pad(g.layers, 3)}`,
    };
  };

  // Lift off, park, cool down; a light passes over the finished print and the caption settles.
  const finishFrame = (t: number, fx: number, fy: number): Frame => {
    const g = geoRef.current!;
    return {
      ...rest(),
      hx: lerp(fx, g.px, easeInOut(clamp((t - 0.1) / 0.6))),
      hy: lerp(fy, g.py, easeOut(clamp(t / 0.4))),
      heat: 1 - easeOut(clamp(t / 0.85)),
      lines: lerp(0.55, opts.current.layerLines, clamp(t)),
      sweep: clamp((t - 0.2) / 0.8),
      ui: clamp((t - 0.3) / 0.7),
    };
  };

  // The belt carries the finished print out of frame: left for next, right for previous.
  const ejectFrame = (t: number, dist: number): Frame => ({
    ...rest(),
    slide: dist * easeInOut(t),
    cap: 1 - clamp(t * 3),
    ui: 1 - clamp(t * 3),
  });

  // Runs a frame function over ms, pausing the clock while the gallery is off screen or the tab hidden.
  const anim = (mine: number, ms: number, fn: (t: number) => Frame) =>
    new Promise((res: (done: boolean) => void) => {
      if (mine !== gen.current) return res(false);
      let el = 0;
      let prev = 0;
      const step = (now: number) => {
        if (mine !== gen.current) return res(false);
        if (!visible.current || (typeof document !== "undefined" && document.hidden) || holds.current.user) {
          prev = 0;
          resume.current = () => {
            resume.current = null;
            raf.current = requestAnimationFrame(step);
          };
          return;
        }
        if (prev) el += Math.min(now - prev, 64) * speed.current;
        prev = now;
        const t = clamp(el / ms);
        paint(fn(t));
        if (t < 1) raf.current = requestAnimationFrame(step);
        else res(true);
      };
      raf.current = requestAnimationFrame(step);
    });

  const stopTimer = () => window.clearTimeout(timer.current);
  const arm = () => {
    stopTimer();
    const o = opts.current;
    const h = holds.current;
    if (!o.autoplay || busy.current || h.hover || h.focus || h.user || !visible.current || o.N < 2) return;
    if (typeof document !== "undefined" && document.hidden) return;
    timer.current = window.setTimeout(() => {
      setAnnounce(false);
      go(1, false);
    }, o.interval);
  };

  const print = async (n: number, dir: number, intro: boolean, user: boolean) => {
    const mine = ++gen.current;
    resume.current = null;
    started.current = true;
    busy.current = true;
    speed.current = 1;
    stopTimer();
    const g = geoRef.current!;
    const k = clamp(opts.current.pace, 0.4, 2.5) * (user ? 0.62 : 1);
    const calm =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const swap = async () => {
      // A focused link inside the print may disappear with it; keep focus in the gallery.
      if (layer.current?.contains(document.activeElement)) root.current?.focus();
      target.current = n;
      setShown(n);
      opts.current.onIndexChange?.(n);
      const src = opts.current.list[n]?.src;
      rows.current = src
        ? ((await Promise.race([sampleTops(src), new Promise((r) => setTimeout(() => r(null), 700))])) as string[] | null)
        : null;
      row.current = -1;
      await frames(2);
      await decoded(img.current);
      warm(opts.current.list, mod(n + 1, opts.current.N));
      return mine === gen.current;
    };
    if (calm) {
      if (!intro && printed.current && !(await anim(mine, 240, (t) => ({ ...rest(), alpha: 1 - t, cap: 1 - t })))) return;
      paint({ ...rest(), alpha: 0, cap: 0 });
      if (!(await swap())) return;
      if (!(await anim(mine, 360, (t) => ({ ...rest(), alpha: t, cap: t })))) return;
    } else {
      if (!intro && printed.current) {
        const dist = dir > 0 ? -(g.ix + g.iw + g.s + g.iw * 0.08 + 24) : g.W - g.ix + g.s + g.iw * 0.08 + 24;
        if (!(await anim(mine, EJECT * Math.min(k, 1), (t) => ejectFrame(t, dist)))) return;
        beltBase.current += dist;
      }
      printed.current = false;
      paint(empty());
      if (!(await swap())) return;
      if (!(await anim(mine, APPROACH * k, approachFrame))) return;
      if (!(await anim(mine, SKIRT * k, skirtFrame))) return;
      const ms = PRINT * k * (g.narrow ? 0.9 : 1);
      if (!(await anim(mine, ms, (t) => printFrame(t, ms)))) return;
      const end = last.current!;
      if (!(await anim(mine, FINISH * Math.min(k, 1), (t) => finishFrame(t, end.hx, end.hy)))) return;
    }
    if (mine !== gen.current) return;
    printed.current = true;
    speed.current = 1;
    paint(rest());
    busy.current = false;
    const q = queued.current;
    queued.current = null;
    if (q && mod(q, opts.current.N) !== 0) go(q, true);
    else arm();
  };

  const nav = (step: number) => {
    setAnnounce(true);
    go(step, true);
  };

  const go = (step: number, user: boolean) => {
    const o = opts.current;
    if (o.N < 2 || !geoRef.current) return;
    if (!started.current) {
      // Arrows pressed before the first print began: print that choice first; it waits until in view.
      print(mod(target.current + step, o.N), Math.sign(step), true, user);
      return;
    }
    if (busy.current) {
      // Fast-forward the print that is running, then move on.
      queued.current = (queued.current ?? 0) + step;
      if (user) speed.current = 3.5;
      return;
    }
    print(mod(target.current + step, o.N), Math.sign(step), false, user);
  };

  // Start printing the first time the gallery is on screen; pause everything while it is not.
  React.useEffect(() => {
    const el = root.current;
    if (!el || !geo) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const seen = e.intersectionRect.height / Math.max(1, Math.min(e.boundingClientRect.height, window.innerHeight));
        const on = e.isIntersecting && seen >= 0.25;
        visible.current = on;
        if (on) delete el.dataset.paused;
        else el.dataset.paused = "";
        if (!on) return stopTimer();
        if (!started.current && opts.current.N) print(target.current, 1, true, false);
        else if (resume.current && !holds.current.user) resume.current();
        else if (!busy.current) arm();
      },
      { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 0.75, 1] },
    );
    io.observe(el);
    const onVis = () => {
      if (document.hidden) return stopTimer();
      if (resume.current && visible.current && !holds.current.user) resume.current();
      else arm();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo !== null]);

  React.useEffect(
    () => () => {
      gen.current++;
      cancelAnimationFrame(raf.current);
      window.clearTimeout(timer.current);
      resume.current = null;
      busy.current = false;
      started.current = false;
      visible.current = false;
    },
    [],
  );

  // Items that arrive after mount start the first print; autoplay switched on or off re-arms or stops the timer.
  React.useEffect(() => {
    if (!N) return;
    if (!started.current) {
      target.current = mod(defaultIndex, N);
      setShown(target.current);
      if (visible.current) print(target.current, 1, true, false);
      return;
    }
    if (!autoplay) stopTimer();
    else if (!busy.current) arm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [N, autoplay]);

  const cur = N ? list[mod(shown, N)] : null;
  const g = geo;
  const showArrows = !!g && showControls && N > 1 && g.W >= 300 && g.H >= 240;
  const showPause = autoplay && N > 1;
  const pauseButton = showPause ? (
    <button
      type="button"
      className={`${id}-btn`}
      aria-label={paused ? "Play slideshow" : "Pause slideshow"}
      onClick={() => {
        const next = !paused;
        holds.current.user = next;
        setPaused(next);
        if (next) stopTimer();
        else if (resume.current && visible.current && !document.hidden) resume.current();
        else if (!busy.current) arm();
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        {paused ? (
          <path d="M5.5 3.8v8.4L12 8 5.5 3.8Z" fill="currentColor" />
        ) : (
          <path d="M5.5 4v8M10.5 4v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        )}
      </svg>
    </button>
  ) : null;

  const css = `
.${id}-fan{transform-box:fill-box;transform-origin:center;animation:${id}-spin .42s linear infinite}
@keyframes ${id}-spin{to{transform:rotate(360deg)}}
.${id}-led{animation:${id}-led 1.8s ease-in-out infinite}
@keyframes ${id}-led{0%,100%{opacity:1}50%{opacity:.4}}
.${id}-cur{animation:${id}-blink .9s steps(1) infinite}
@keyframes ${id}-blink{50%{visibility:hidden}}
[data-paused] .${id}-fan,[data-paused] .${id}-led,[data-paused] .${id}-cur,[data-hold] .${id}-fan,[data-hold] .${id}-led{animation-play-state:paused}
.${id}-root{${decl(LIGHT, false)}}
:where(.dark) .${id}-root,.${id}-root:where(.dark){${decl(DARK, false)}}
.${id}-root[data-pg-theme="light"]{${decl(LIGHT, true)}}
.${id}-root[data-pg-theme="dark"]{${decl(DARK, true)}}
.${id}-btn{width:44px;height:44px;border-radius:999px;display:grid;place-items:center;cursor:pointer;color:inherit;background:color-mix(in srgb, var(--pg-ink) 4%, transparent);border:1px solid var(--pg-btnLine);transition:background .2s,border-color .2s,transform .2s}
.${id}-btn:hover{background:color-mix(in srgb, var(--pg-c) 14%, transparent);border-color:color-mix(in srgb, var(--pg-c) 70%, transparent)}
.${id}-btn:active{transform:scale(.94)}
.${id}-btn:focus-visible{outline:2px solid var(--pg-focus);outline-offset:3px}
.${id}-root:focus-visible{outline:2px solid var(--pg-focus);outline-offset:-3px}
@media (prefers-reduced-motion:reduce){.${id}-fan,.${id}-led,.${id}-cur{animation:none}}`;

  return (
    <div
      {...divProps}
      ref={root}
      data-hold={paused ? "" : undefined}
      data-pg-theme={theme === "auto" ? undefined : theme}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      className={[`${id}-root`, className].filter(Boolean).join(" ")}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
        e.preventDefault();
        if (!e.repeat) nav(e.key === "ArrowRight" ? 1 : -1);
      }}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType !== "mouse") return;
        holds.current.hover = true;
        stopTimer();
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        holds.current.hover = false;
        if (!busy.current) arm();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        holds.current.focus = true;
        stopTimer();
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          holds.current.focus = false;
          if (!busy.current) arm();
        }
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        drag.current = null;
        swiped.current = false;
        if ((e.target as HTMLElement).closest("button")) return;
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
          swiped.current = true;
          nav(dx < 0 ? 1 : -1);
        }
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        drag.current = null;
      }}
      onClickCapture={(e) => {
        onClickCapture?.(e);
        if (swiped.current) {
          e.preventDefault();
          swiped.current = false;
        }
      }}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: box && box.w < 640 ? "3 / 4" : "16 / 10",
        overflow: "hidden",
        isolation: "isolate",
        color: v("ink"),
        background: v("r3"),
        ...(accent ? ({ "--pg-c": accent } as React.CSSProperties) : null),
        touchAction: "pan-y",
        userSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
    >
      <style>{css}</style>
      {g && (
        <>
          {/* room */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(90% 75% at 50% ${((g.iy + g.ih * 0.45) / g.H) * 100}%, ${v("r1")} 0%, ${v("r2")} 48%, ${v("r3")} 100%)`,
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.06,
              mixBlendMode: "overlay",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />
          {/* light from the strip under the top bar */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: g.ux0,
              width: g.ux1 - g.ux0,
              top: g.topY + g.tb,
              height: g.beltBack - g.topY - g.tb,
              background: `linear-gradient(180deg, ${v("strip")}, transparent)`,
              mixBlendMode: BLEND,
            }}
          />

          {/* back panel and frame */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: g.ux0,
              width: g.ux1 - g.ux0,
              top: g.topY + g.tb - 2,
              height: g.beltBack - g.topY - g.tb + 2,
              background: v("panel"),
              boxShadow: v("panelIn"),
            }}
          />
          {[g.ux0, g.ux1].map((x, i) => (
            <div
              key={i}
              aria-hidden
              style={{
                position: "absolute",
                left: x - g.uw / 2,
                top: g.topY,
                width: g.uw,
                height: g.beltBack - g.topY + 2,
                background: `linear-gradient(90deg, transparent 30%, ${v("groove")} 30% 36%, transparent 36% 64%, ${v("groove")} 64% 70%, transparent 70%), ${v("metal")}`,
                borderRadius: 2,
                boxShadow: v("post"),
              }}
            />
          ))}
          <svg
            aria-hidden
            width={g.W}
            height={g.H}
            viewBox={`0 0 ${g.W} ${g.H}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
          >
            <path ref={tube} fill="none" style={{ stroke: v("tube") }} strokeWidth={g.narrow ? 3.5 : 5} strokeLinecap="round" />
            <path ref={tubeCore} fill="none" style={{ stroke: A }} strokeOpacity=".32" strokeWidth={g.narrow ? 1 : 1.3} strokeLinecap="round" />
          </svg>
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: g.ux0 - g.uw * 0.9,
              width: g.ux1 - g.ux0 + g.uw * 1.8,
              top: g.topY - 2,
              height: g.tb,
              borderRadius: 3,
              background: v("bar"),
              boxShadow: v("barIn"),
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: g.ux0 + g.uw,
              width: g.ux1 - g.ux0 - g.uw * 2,
              top: g.topY + g.tb - 2,
              height: 2,
              borderRadius: 2,
              background: v("led"),
              boxShadow: v("ledGlow"),
              opacity: 0.9,
            }}
          />

          {/* conveyor belt and base */}
          <div
            ref={belt}
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: g.beltBack,
              height: g.bd,
              background: `linear-gradient(180deg, ${v("beltHi")}, transparent 45%, ${v("beltLo")}), repeating-linear-gradient(90deg, ${v("beltRib")} 0 1px, transparent 1px ${g.narrow ? 7 : 9}px), ${v("belt")}`,
              boxShadow: v("beltEdge"),
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: g.beltFront,
              height: g.baseH,
              background: v("base"),
              borderTop: `1px solid ${v("baseLine")}`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: g.cx - g.iw * 0.3,
                width: g.iw * 0.6,
                top: g.baseH * 0.5 - 1,
                height: 2,
                borderRadius: 2,
                background: v("track"),
              }}
            >
              <div
                ref={bar}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 2,
                  background: A,
                  boxShadow: `0 0 8px ${A}`,
                  transformOrigin: "0 50%",
                  transform: "scaleX(0)",
                }}
              />
            </div>
          </div>
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: g.cx - g.iw * 0.85,
              width: g.iw * 1.7,
              top: g.beltBack - g.bd * 0.4,
              height: g.bd * 1.8,
              background: `radial-gradient(closest-side, ${v("pool")}, transparent)`,
              mixBlendMode: BLEND,
            }}
          />

          {/* the print, its shadow and the skirt; the belt carries all of it */}
          <div ref={layer} style={{ position: "absolute", inset: 0, willChange: "transform" }}>
            <div
              ref={shadow}
              aria-hidden
              style={{
                position: "absolute",
                left: g.ix - g.iw * 0.06,
                width: g.iw * 1.12,
                top: g.yb - g.t - 6,
                height: g.t + 20,
                background: `radial-gradient(closest-side, ${v("shade")}, transparent)`,
                opacity: 0,
              }}
            />
            <svg
              aria-hidden
              width={g.W}
              height={g.H}
              viewBox={`0 0 ${g.W} ${g.H}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
            >
              <path
                ref={skirt}
                d={`M${g.ix - g.s} ${g.yb + g.s}H${g.ix + g.iw + g.s}L${g.ix + g.iw + g.s - g.e - g.s * 0.5} ${g.yb + g.s - g.t - g.s * 1.2}H${g.ix - g.s + g.e + g.s * 0.5}Z`}
                pathLength={1}
                fill="none"
                strokeWidth={g.narrow ? 1.4 : 1.8}
                strokeLinejoin="round"
                style={{ stroke: A, strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }}
              />
            </svg>
            <div
              role="group"
              aria-roledescription="slide"
              aria-label={cur ? `${shown + 1} of ${N}: ${cur.title || cur.alt || "Image"}` : undefined}
              style={{ position: "absolute", left: g.ix, top: g.iy, width: g.iw, height: g.ih }}
            >
              <div ref={face} style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: "inset(100% 0 0 0)" }}>
                {cur && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    ref={img}
                    src={cur.src}
                    alt={cur.alt ?? cur.title}
                    draggable={false}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                )}
                <div
                  ref={ridges}
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,.34) 0 1px, rgba(255,255,255,.1) 1px 2px, rgba(0,0,0,0) 2px ${g.lh}px)`,
                    backgroundPosition: "0 100%",
                    opacity: 0.55,
                  }}
                />
                {/* edges and the shade where the print meets the belt */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,.16), rgba(255,255,255,0) 1.5px, rgba(255,255,255,0) calc(100% - 1.5px), rgba(0,0,0,.35)), linear-gradient(0deg, rgba(0,0,0,.4), rgba(0,0,0,0) 14px)",
                  }}
                />
                <div
                  ref={band}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 0,
                    height: Math.max(18, g.ih * 0.12),
                    background: `linear-gradient(180deg, #FFF3E2 0, ${A} 2px, color-mix(in srgb, ${A} 55%, transparent) 30%, transparent)`,
                    mixBlendMode: "screen",
                    opacity: 0,
                  }}
                />
                <div
                  ref={sweep}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: "45%",
                    background: "linear-gradient(100deg, rgba(255,255,255,0) 20%, rgba(255,248,238,.5) 50%, rgba(255,255,255,0) 80%)",
                    mixBlendMode: "soft-light",
                    opacity: 0,
                  }}
                />
              </div>
              {cur && safeUrl(cur.href) && (
                <a href={safeUrl(cur.href)} draggable={false} aria-label={cur.title || cur.alt || "Open image"} style={{ position: "absolute", inset: 0 }} />
              )}
            </div>
            <div
              ref={topFace}
              aria-hidden
              style={{
                position: "absolute",
                left: g.ix,
                top: 0,
                width: g.iw,
                height: g.t,
                clipPath: `polygon(${g.e}px 0, ${g.iw - g.e}px 0, 100% 100%, 0 100%)`,
                opacity: 0,
              }}
            >
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.18), rgba(255,255,255,.12))" }} />
              <div ref={topHot} style={{ position: "absolute", inset: 0, background: A, mixBlendMode: "screen", opacity: 0 }} />
            </div>
            <svg
              aria-hidden
              width={g.W}
              height={g.H}
              viewBox={`0 0 ${g.W} ${g.H}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
            >
              <g ref={trail} style={{ opacity: 0, mixBlendMode: "screen" }}>
                <polyline ref={trailA} fill="none" style={{ stroke: A }} strokeOpacity=".45" strokeWidth={g.narrow ? 1.6 : 2.2} strokeLinecap="round" strokeLinejoin="round" />
                <polyline ref={trailB} fill="none" stroke="#FFF1DE" strokeWidth={g.narrow ? 1.6 : 2.2} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </svg>
          </div>

          {/* gantry rail, carried up and down with the head */}
          <div
            ref={rail}
            aria-hidden
            style={{
              position: "absolute",
              left: g.ux0 - g.uw * 0.5,
              width: g.ux1 - g.ux0 + g.uw,
              top: 0,
              height: g.rh,
              borderRadius: g.rh / 2,
              background: v("rail"),
              boxShadow: v("railOut"),
              willChange: "transform",
            }}
          >
            {[0, 1].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  [i ? "right" : "left"]: -g.uw * 0.3,
                  top: -g.rh * 0.8,
                  width: g.uw * 1.6,
                  height: g.rh * 2.6,
                  borderRadius: 3,
                  background: v("cart"),
                  boxShadow: v("cartIn"),
                }}
              />
            ))}
          </div>

          {/* toolhead; its origin is the nozzle tip */}
          <div ref={head} aria-hidden style={{ position: "absolute", left: 0, top: 0, willChange: "transform" }}>
            <div
              ref={glow}
              style={{
                position: "absolute",
                left: -g.hw * 1.6,
                top: -g.hw * 0.9,
                width: g.hw * 3.2,
                height: g.hw * 1.8,
                background: `radial-gradient(closest-side, color-mix(in srgb, ${A} 55%, transparent), transparent), radial-gradient(${g.hw * 0.12}px ${g.hw * 0.1}px at 50% 50%, ${v("hot")}, transparent)`,
                mixBlendMode: BLEND,
                opacity: 0,
              }}
            />
            {(() => {
              const w = g.hw;
              const yb = -(g.noz + g.block);
              const yt = yb - g.bodyH;
              const fy = yt + g.bodyH * 0.46;
              const fr = w * 0.25;
              return (
                <svg
                  width={w * 1.2}
                  height={g.headH + 4}
                  viewBox={`${-w * 0.6} ${yt - 2} ${w * 1.2} ${g.headH + 4}`}
                  style={{ position: "absolute", left: -w * 0.6, top: yt - 2, overflow: "visible" }}
                >
                  <defs>
                    <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" style={{ stopColor: v("head1") }} />
                      <stop offset=".55" style={{ stopColor: v("head2") }} />
                      <stop offset="1" style={{ stopColor: v("head3") }} />
                    </linearGradient>
                    <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#fff" stopOpacity=".09" />
                      <stop offset=".2" stopColor="#fff" stopOpacity="0" />
                      <stop offset=".85" stopColor="#000" stopOpacity="0" />
                      <stop offset="1" stopColor="#000" stopOpacity=".3" />
                    </linearGradient>
                    <linearGradient id={`${id}-block`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#2A2B2F" />
                      <stop offset="1" stopColor="#3A2A20" />
                    </linearGradient>
                    <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#8C5E22" />
                      <stop offset=".45" stopColor="#E9C076" />
                      <stop offset="1" stopColor="#7A5019" />
                    </linearGradient>
                  </defs>
                  {[-1, 1].map((sd) => (
                    <rect
                      key={sd}
                      x={sd < 0 ? -w * 0.44 : w * 0.28}
                      y={yb - 2}
                      width={w * 0.16}
                      height={g.block * 0.75}
                      rx={2}
                      style={{ fill: v("clip") }}
                    />
                  ))}
                  <rect x={-w * 0.15} y={yb} width={w * 0.3} height={g.block} rx={2} fill={`url(#${id}-block)`} />
                  <rect x={-w * 0.15} y={yb} width={w * 0.3} height={1} fill="rgba(255,255,255,.08)" />
                  <polygon
                    points={`${-w * 0.07},${-g.noz} ${w * 0.07},${-g.noz} ${w * 0.026},0 ${-w * 0.026},0`}
                    fill={`url(#${id}-brass)`}
                  />
                  <rect x={-w / 2} y={yt} width={w} height={g.bodyH} rx={w * 0.17} fill={`url(#${id}-body)`} />
                  <rect x={-w / 2} y={yt} width={w} height={g.bodyH} rx={w * 0.17} fill={`url(#${id}-side)`} />
                  <rect
                    x={-w / 2 + 0.5}
                    y={yt + 0.5}
                    width={w - 1}
                    height={g.bodyH - 1}
                    rx={w * 0.17}
                    fill="none"
                    style={{ stroke: v("headLine") }}
                  />
                  <line x1={-w * 0.42} x2={w * 0.42} y1={yt + g.bodyH * 0.86} y2={yt + g.bodyH * 0.86} style={{ stroke: v("headSlot") }} />
                  <circle cx={0} cy={fy} r={fr} style={{ fill: v("window"), stroke: v("windowLine") }} />
                  <g transform={`translate(0 ${fy})`}>
                    <g className={`${id}-fan`}>
                      <circle r={fr * 0.92} fill="none" />
                      {[0, 1, 2, 3, 4].map((b) => (
                        <path
                          key={b}
                          transform={`rotate(${b * 72})`}
                          d={`M0 0Q${fr * 0.5} ${-fr * 0.34} ${fr * 0.84} ${-fr * 0.1}Q${fr * 0.52} ${fr * 0.16} 0 0Z`}
                          fill="rgba(255,255,255,.16)"
                        />
                      ))}
                    </g>
                    <circle r={fr * 0.28} fill="#2B2D33" stroke="rgba(255,255,255,.12)" strokeWidth=".75" />
                  </g>
                  <circle
                    className={`${id}-led`}
                    cx={w * 0.34}
                    cy={yt + g.bodyH * 0.18}
                    r={Math.max(1.5, w * 0.035)}
                    style={{ fill: A }}
                  />
                </svg>
              );
            })()}
          </div>

          {/* caption, typed as the picture prints */}
          {cur && (
            <div
              ref={caption}
              style={{
                position: "absolute",
                left: g.gutter,
                bottom: g.narrow ? g.gutter : (g.ui - (g.narrow ? 40 : 44)) / 2 + 2,
                maxWidth: g.narrow ? Math.max(80, g.W - g.gutter * 2 - (showArrows ? 160 : showPause ? 60 : 0)) : g.W * 0.5,
                opacity: 0,
              }}
            >
              <div
                aria-hidden
                style={{
                  fontSize: g.narrow ? 17 : clamp(g.W / 46, 18, 26),
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.15,
                  whiteSpace: g.narrow ? "normal" : "nowrap",
                  minHeight: "1.15em",
                }}
              >
                <span ref={titleText} />
                <span
                  ref={cursor}
                  className={`${id}-cur`}
                  style={{
                    display: "inline-block",
                    width: "0.5em",
                    height: "0.9em",
                    marginLeft: 2,
                    verticalAlign: "-0.08em",
                    background: A,
                    opacity: 0,
                  }}
                />
              </div>
              {cur.detail && (
                <div
                  ref={detailEl}
                  style={{
                    marginTop: 6,
                    fontFamily: MONO,
                    fontSize: g.narrow ? 10 : 11,
                    lineHeight: 1.4,
                    letterSpacing: g.narrow ? "0.08em" : "0.12em",
                    textTransform: "uppercase",
                    color: v("detail"),
                    opacity: 0,
                  }}
                >
                  {cur.detail}
                </div>
              )}
            </div>
          )}

          {(showArrows || showPause) && (
            <div
              style={{
                position: "absolute",
                right: g.gutter,
                bottom: g.narrow ? g.gutter : (g.ui - 44) / 2,
                display: "flex",
                flexDirection: g.narrow ? "column" : "row",
                alignItems: g.narrow ? "flex-end" : "center",
                gap: g.narrow ? 10 : 16,
              }}
            >
              {showArrows && (
                <span
                  ref={hud}
                  aria-hidden
                  style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.12em", color: v("sub"), fontVariantNumeric: "tabular-nums" }}
                />
              )}
              {N > 1 && (
                <div style={{ display: "flex", gap: 8 }}>
                  {pauseButton}
                  {(showArrows ? [-1, 1] : []).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`${id}-btn`}
                      aria-label={d < 0 ? "Previous image" : "Next image"}
                      onClick={() => nav(d)}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <path
                          d={d < 0 ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div
            aria-live={announce || !autoplay ? "polite" : "off"}
            style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}
          >
            {cur ? `${cur.title || cur.alt || "Image"}${cur.detail ? `, ${cur.detail}` : ""}. ${shown + 1} of ${N}` : ""}
          </div>
        </>
      )}
    </div>
  );
}

export { PrintGallery };
