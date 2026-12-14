"use client";

/**
 * Hologram Gallery
 *
 * A projector on the floor beams each image onto the wall. A single ray zig-zags across it row by
 * row, laying the picture down in dots; the dots grow into the full photo while the beam opens;
 * on next, the picture squeezes into a line at the side and the next one is projected.
 *
 * Usage
 *   <HologramGallery
 *     items={[{ src: "/reine.jpg", title: "Reine", detail: "Lofoten, Norway", href: "/trips/reine" }]}
 *     label="Travel photography"
 *   />
 *
 * Theming
 *   The room follows your shadcn theme out of the box: light by default, dark under a `.dark`
 *   ancestor. It reads the Tailwind v4 theme variables --color-background, --color-muted,
 *   --color-foreground, --color-muted-foreground and --color-border, so it takes on your palette. Pass theme="light" or theme="dark" to fix it, and `color` to change the beam.
 *
 * No dependencies. Keyboard (arrow keys), swipe and buttons; pauses on hover, on focus, off screen
 * and in hidden tabs; prefers-reduced-motion gets a plain fade.
 */

import * as React from "react";

export interface HologramItem {
  /** Image URL. Landscape photos work best on wide screens, the frame turns square on phones. */
  src: string;
  /** Alt text. Falls back to the title. */
  alt?: string;
  /** Shown bottom left; it decodes letter by letter as the image resolves. */
  title: string;
  /** Second line under the title, such as a place or a year. */
  detail?: string;
  /** Makes the projected image a link. */
  href?: string;
}

export interface HologramGalleryProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The images to project, in order. */
  items: HologramItem[];
  /** Beam and projection colour. Defaults to cyan, a deeper cyan in the light room. */
  color?: string;
  /** "auto" follows the `.dark` class like shadcn; "light" or "dark" fixes the room. */
  theme?: "auto" | "light" | "dark";
  /** How much the photos take on the beam colour once projected, 0 to 1. */
  tint?: number;
  /** Moves to the next image on its own. A pause button appears while it is on. */
  autoplay?: boolean;
  /** Time each image stays on the wall, in ms. */
  interval?: number;
  /** Index of the first image. */
  defaultIndex?: number;
  /** Called with the new index whenever the projected image changes. */
  onIndexChange?: (index: number) => void;
  /** Previous, next and pause buttons with a counter. */
  showControls?: boolean;
  /** Accessible name for the gallery. */
  label?: string;
}

const COLLAPSE = 640;
const SCAN = 1300;
const RESOLVE = 720;
const MONO = 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace';
const GLYPHS = "<>/\\_-=+*#:";

// Room palettes, written as CSS custom properties (--hg-*). Values that read a shadcn token keep a
// fallback, so the room also works without a theme. A fixed theme ("light" / "dark") uses only the
// fallbacks, because the page's tokens may belong to the other mode.
type Palette = { [key: string]: string };
const LIGHT: Palette = {
  c: "#0B9FC4",
  blend: "multiply",
  ink: "var(--color-foreground, #101418)",
  sub: "var(--color-muted-foreground, #5C6670)",
  detail: "color-mix(in srgb, var(--hg-c) 58%, #000)",
  focus: "color-mix(in srgb, var(--hg-c) 62%, #000)",
  w1: "var(--color-muted, #ECEEF1)",
  w2: "color-mix(in oklab, var(--color-muted, #ECEEF1) 92%, var(--hg-c))",
  f1: "color-mix(in oklab, var(--color-muted, #ECEEF1) 95%, #000)",
  f2: "color-mix(in oklab, var(--color-muted, #ECEEF1) 91.5%, #000)",
  beam: ".5",
  horizon: "rgba(0,0,0,.08)",
  grain: ".05",
  bodyA: "#F8F9FB",
  bodyB: "#D3D8DF",
  topA: "#FFFFFF",
  topB: "#E2E6EB",
  hi: "rgba(255,255,255,.95)",
  slot: "rgba(16,24,40,.16)",
  slotHi: "rgba(255,255,255,.7)",
  vent: "rgba(16,24,40,.32)",
  ring: "#1A1E24",
  ringLine: "rgba(0,0,0,.28)",
  shadow: "#0F172A",
  shadowO: ".38",
  core: "var(--hg-c)",
  mote: "var(--hg-c)",
  lines: "rgba(255,255,255,.3)",
  btn: "rgba(255,255,255,.55)",
  btnLine: "var(--color-border, #D9DCE1)",
};
const DARK: Palette = {
  c: "#7CF4FF",
  blend: "screen",
  ink: "var(--color-foreground, #E8F4F6)",
  sub: "var(--color-muted-foreground, #8C9AA3)",
  detail: "color-mix(in srgb, var(--hg-c) 78%, #fff)",
  focus: "var(--hg-c)",
  w1: "color-mix(in oklab, var(--color-background, #0B0D11) 78%, #000)",
  w2: "color-mix(in oklab, color-mix(in oklab, var(--color-background, #0B0D11) 86%, #000) 94%, var(--hg-c))",
  f1: "color-mix(in oklab, var(--color-background, #0B0D11) 64%, #000)",
  f2: "color-mix(in oklab, var(--color-background, #0B0D11) 40%, #000)",
  horizon: "rgba(255,255,255,.07)",
  beam: "1",
  grain: ".07",
  bodyA: "#272B33",
  bodyB: "#111317",
  topA: "#30353E",
  topB: "#1B1E24",
  hi: "rgba(255,255,255,.16)",
  slot: "rgba(0,0,0,.55)",
  slotHi: "rgba(255,255,255,.05)",
  vent: "rgba(0,0,0,.6)",
  ring: "#0A0C10",
  ringLine: "rgba(255,255,255,.12)",
  shadow: "#000",
  shadowO: ".7",
  core: "#fff",
  mote: "#fff",
  lines: "rgba(0,0,0,.24)",
  btn: "rgba(255,255,255,.03)",
  btnLine: "color-mix(in srgb, var(--hg-c) 34%, transparent)",
};
const decl = (p: Palette, fixed: boolean) =>
  Object.keys(p)
    .map((k) => `--hg-${k}:${fixed ? p[k].replace(/var\(--[a-z-]+, (#[0-9A-Fa-f]+)\)/g, "$1") : p[k]}`)
    .join(";");
const C = "var(--hg-c)";
const v = (k: string) => `var(--hg-${k})`;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fract = (v: number) => v - Math.floor(v);
const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const pad = (n: number) => String(n).padStart(2, "0");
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

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

type Geo = ReturnType<typeof layout>;

// Stage: a wall, a floor, the projector on the floor and the projection above it.
function layout(W: number, H: number) {
  const narrow = W < 640;
  const cx = W / 2;
  const bw = clamp(W * (narrow ? 0.36 : 0.21), 112, 264);
  const bodyH = bw * 0.27;
  const topD = bw * 0.2;
  const baseY = H - Math.max(H * 0.07, 22);
  const lensY = baseY - bodyH - topD / 2;
  const top = Math.max(H * 0.07, 20);
  const room = lensY - Math.max(H * 0.15, 56) - top;
  const aspect = narrow ? 1 : 16 / 10;
  const iw = Math.min(W * (narrow ? 0.84 : 0.6), room * aspect);
  const ih = iw / aspect;
  return {
    W, H, narrow, cx, bw, bodyH, topD, baseY, lensY,
    horizon: baseY - bodyH - topD * 0.35,
    rx: bw * 0.15,
    ry: topD * 0.3,
    ix: cx - iw / 2,
    iy: top + (room - ih) * 0.4,
    iw,
    ih,
    pitch: Math.round(clamp(iw / 118, 4, 7)),
    rows: narrow ? 9 : 12,
    gutter: Math.max(16, W * 0.035),
  };
}

// One painted moment of the projection.
type Frame = {
  clip?: string;
  dot?: number; // dot radius as a share of the pitch; undefined = solid image
  sx: number;
  sy: number;
  ox: number; // side the image collapses towards, 0 left, 1 right
  bright: number;
  alpha: number;
  tint: number;
  beam: number;
  ray?: [number, number, number];
  lens: number;
  ui: number;
  decode?: number;
  lines?: number; // scanline strength; undefined = the resting 0.4
};

const motesFor = (g: Geo) =>
  Array.from({ length: 18 }, (_, i) => {
    const a = fract(Math.sin(i * 12.9898) * 43758.5453);
    const b = fract(Math.sin(i * 78.233) * 12543.21);
    const c = fract(Math.sin(i * 39.425) * 24634.63);
    const y = lerp(g.iy + g.ih + 6, g.lensY - 10, a);
    const s = 1 - (y - g.iy - g.ih) / (g.lensY - g.iy - g.ih);
    const half = lerp(g.rx, g.iw / 2, s) * 0.85;
    return {
      x: g.cx + (b * 2 - 1) * half,
      y,
      r: lerp(0.5, 1.5, c),
      d: lerp(6, 12, b),
      dl: -a * 12,
      dx: (c - 0.5) * 18,
      o: lerp(0.25, 0.75, c),
    };
  });

export default function HologramGallery({
  items,
  color,
  theme = "auto",
  tint = 0.12,
  autoplay = true,
  interval = 4200,
  defaultIndex = 0,
  onIndexChange,
  showControls = true,
  label = "Image gallery",
  className,
  style,
  ...divProps
}: HologramGalleryProps) {
  const list = React.useMemo(() => items ?? [], [items]);
  const N = list.length;
  const id = "hg" + React.useId().replace(/[^a-zA-Z0-9]/g, "");

  const root = React.useRef(null as HTMLDivElement | null);
  const plate = React.useRef(null as HTMLDivElement | null);
  const inner = React.useRef(null as HTMLDivElement | null);
  const tintEl = React.useRef(null as HTMLDivElement | null);
  const linesEl = React.useRef(null as HTMLDivElement | null);
  const glow = React.useRef(null as HTMLDivElement | null);
  const corners = React.useRef(null as HTMLDivElement | null);
  const beam = React.useRef(null as SVGGElement | null);
  const hull = React.useRef(null as SVGPolygonElement | null);
  const front = React.useRef(null as SVGPolygonElement | null);
  const edges = React.useRef(null as SVGPathElement | null);
  const clipPoly = React.useRef(null as SVGPolygonElement | null);
  const ray = React.useRef(null as SVGGElement | null);
  const rayLines = React.useRef([] as SVGLineElement[]);
  const rayHead = React.useRef(null as SVGGElement | null);
  const lens = React.useRef(null as SVGEllipseElement | null);
  const caption = React.useRef(null as HTMLDivElement | null);
  const titleEl = React.useRef(null as HTMLDivElement | null);
  const img = React.useRef(null as HTMLImageElement | null);

  const [box, setBox] = React.useState(null as { w: number; h: number } | null);
  const [shown, setShown] = React.useState(() => mod(defaultIndex, Math.max(N, 1)));
  const [announce, setAnnounce] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const geo = React.useMemo(() => (box ? layout(box.w, box.h) : null), [box]);
  const motes = React.useMemo(() => (geo ? motesFor(geo) : []), [geo]);

  const geoRef = React.useRef(null as Geo | null);
  const opts = React.useRef({ tint, autoplay, interval, N, list, onIndexChange });
  const last = React.useRef(null as Frame | null);
  const target = React.useRef(shown);
  const busy = React.useRef(false);
  const queued = React.useRef(null as number | null);
  const started = React.useRef(false);
  const visible = React.useRef(false);
  const holds = React.useRef({ hover: false, focus: false, user: false });
  const timer = React.useRef(0);
  const raf = React.useRef(0);
  const gen = React.useRef(0);
  const drag = React.useRef(null as { x: number; y: number } | null);
  const swiped = React.useRef(false);

  React.useEffect(() => {
    opts.current = { tint, autoplay, interval, N, list, onIndexChange };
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

  const paint = React.useCallback((f: Frame) => {
    const g = geoRef.current;
    last.current = f;
    if (!g || !plate.current || !inner.current) return;
    const o = opts.current;
    const w = g.iw * f.sx;
    const h = g.ih * f.sy;
    const x0 = g.ix + (g.iw - w) * f.ox;
    const y0 = g.iy + (g.ih - h) / 2;
    const x1 = x0 + w;
    const y1 = y0 + h;

    const p = plate.current.style;
    p.transformOrigin = `${f.ox * 100}% 50%`;
    p.transform = `scale(${f.sx}, ${f.sy})`;
    p.opacity = String(f.alpha);
    const s = inner.current.style;
    s.filter = f.bright === 1 ? "" : `brightness(${f.bright})`;
    s.clipPath = f.clip ?? "";
    const m =
      f.dot === undefined
        ? ""
        : `radial-gradient(circle at 50% 50%, #000 ${f.dot * g.pitch}px, transparent ${f.dot * g.pitch + 0.8}px)`;
    for (const k of ["mask-image", "-webkit-mask-image"]) s.setProperty(k, m || "none");
    for (const k of ["mask-size", "-webkit-mask-size"]) s.setProperty(k, `${g.pitch}px ${g.pitch}px`);
    if (tintEl.current) tintEl.current.style.opacity = String(f.tint);
    if (linesEl.current) linesEl.current.style.opacity = String(f.lines ?? 0.4);

    if (glow.current) {
      const dx = x0 + w / 2 - (g.ix + g.iw / 2);
      glow.current.style.transform = `translate(${dx}px, 0) scale(${Math.max(f.sx, 0.02)}, ${Math.max(f.sy, 0.02)})`;
      glow.current.style.opacity = String(0.2 * f.alpha * f.bright);
    }
    if (corners.current) corners.current.style.opacity = String(f.ui * 0.75);

    const lx0 = g.cx - g.rx * 0.8;
    const lx1 = g.cx + g.rx * 0.8;
    const ly = g.lensY;
    hull.current?.setAttribute("points", `${lx0},${ly} ${x0},${y1} ${x0},${y0} ${x1},${y0} ${x1},${y1} ${lx1},${ly}`);
    clipPoly.current?.setAttribute("points", `${lx0},${ly} ${x0},${y1} ${x0},${y0} ${x1},${y0} ${x1},${y1} ${lx1},${ly}`);
    front.current?.setAttribute("points", `${lx0},${ly} ${x0},${y1} ${x1},${y1} ${lx1},${ly}`);
    edges.current?.setAttribute("d", `M${lx0} ${ly}L${x0} ${y1}M${lx0} ${ly}L${x0} ${y0}M${lx1} ${ly}L${x1} ${y0}M${lx1} ${ly}L${x1} ${y1}`);
    if (beam.current) beam.current.style.opacity = String(f.beam * f.alpha);

    if (ray.current) {
      const [hx, hy, a] = f.ray ?? [g.cx, g.iy + g.ih, 0];
      ray.current.style.opacity = String(a);
      for (const l of rayLines.current) {
        l.setAttribute("x2", String(hx));
        l.setAttribute("y2", String(hy));
      }
      rayHead.current?.setAttribute("transform", `translate(${hx} ${hy})`);
    }
    if (lens.current) lens.current.style.opacity = String(f.lens);

    if (caption.current) {
      caption.current.style.opacity = String(f.ui);
      caption.current.style.transform = `translateY(${(1 - f.ui) * 6}px)`;
    }
    const item = o.list[mod(target.current, Math.max(o.N, 1))];
    if (titleEl.current && item) {
      const t = item.title;
      const n = Math.floor(t.length * (f.decode ?? 1));
      titleEl.current.textContent =
        t.slice(0, n) +
        Array.from(t.slice(n), (c) => (c === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    }
  }, []);

  useIsoLayoutEffect(() => {
    geoRef.current = geo;
    paint(last.current ?? { sx: 1, sy: 1, ox: 0, bright: 1, alpha: 0, tint: 0, beam: 0, lens: 0.35, ui: 0 });
  }, [geo, paint]);

  const rest = (): Frame => ({ sx: 1, sy: 1, ox: 0, bright: 1, alpha: 1, tint: opts.current.tint, beam: 1, lens: 0.8, ui: 1 });

  const scanFrame = (t: number): Frame => {
    const g = geoRef.current!;
    const R = g.rows;
    const q = t * R;
    const k = Math.min(R - 1, Math.floor(q));
    const fr = t >= 1 ? 1 : q - k;
    const rh = g.ih / R;
    const even = k % 2 === 0;
    const hx = (even ? fr : 1 - fr) * g.iw;
    const a = k * rh;
    const b = (k + 1) * rh;
    const W = g.iw;
    const clip = even
      ? `polygon(0 0, ${W}px 0, ${W}px ${a}px, ${hx}px ${a}px, ${hx}px ${b}px, 0 ${b}px)`
      : `polygon(0 0, ${W}px 0, ${W}px ${b}px, ${hx}px ${b}px, ${hx}px ${a}px, 0 ${a}px)`;
    return {
      clip,
      dot: 0.34,
      sx: 1, sy: 1, ox: 0,
      bright: 1.35,
      alpha: 1,
      tint: Math.max(opts.current.tint, 0.85),
      beam: 0.04,
      ray: [g.ix + hx, g.iy + (k + 0.5) * rh, 1],
      lens: 1,
      ui: 0,
      decode: 0,
      lines: 1,
    };
  };

  const resolveFrame = (u: number): Frame => {
    const g = geoRef.current!;
    const e = easeOut(u);
    const blip = u > 0.16 && u < 0.22 ? 0.55 : u > 0.3 && u < 0.33 ? 0.8 : 1;
    return {
      dot: u >= 1 ? undefined : lerp(0.34, 0.76, easeInOut(u)),
      sx: 1, sy: 1, ox: 0,
      bright: lerp(1.35, 1, e) * blip,
      alpha: 1,
      tint: lerp(Math.max(opts.current.tint, 0.85), opts.current.tint, e),
      beam: lerp(0.04, 1, e),
      ray: [g.ix + g.iw, g.iy + g.ih - g.ih / g.rows / 2, 1 - clamp(u * 4)],
      lens: lerp(1, 0.8, e),
      ui: clamp((u - 0.35) / 0.65),
      decode: clamp((u - 0.25) / 0.75),
      lines: lerp(1, 0.4, e),
    };
  };

  const collapseFrame = (t: number, dir: number): Frame => {
    const g = geoRef.current!;
    const a = clamp(t / 0.6);
    const b = clamp((t - 0.55) / 0.45);
    return {
      dot: lerp(0.76, 0.4, easeOut(a)),
      sx: lerp(1, 2 / g.iw, easeIn(a)),
      sy: lerp(1, 0.004, easeInOut(b)),
      ox: dir > 0 ? 0 : 1,
      bright: 1 + 1.5 * a,
      alpha: 1 - clamp((t - 0.86) / 0.14),
      tint: lerp(opts.current.tint, 0.9, a),
      beam: lerp(1, 0.55, a),
      lens: lerp(0.8, 1, a),
      ui: 1 - clamp(t * 3),
      lines: lerp(0.4, 1, a),
    };
  };

  const anim = (mine: number, ms: number, fn: (t: number) => Frame) =>
    new Promise((res: (done: boolean) => void) => {
      if (mine !== gen.current) return res(false);
      const t0 = performance.now();
      const step = (now: number) => {
        if (mine !== gen.current) return res(false);
        const t = clamp((now - t0) / ms);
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
    timer.current = window.setTimeout(() => go(1), o.interval);
  };

  const project = async (n: number, dir: number, intro: boolean) => {
    const mine = gen.current;
    busy.current = true;
    stopTimer();
    const calm =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const swap = async () => {
      // A focused link inside the slide may disappear with it; keep focus in the gallery.
      if (plate.current?.contains(document.activeElement)) root.current?.focus();
      target.current = n;
      setShown(n);
      opts.current.onIndexChange?.(n);
      await frames(2);
      await decoded(img.current);
      return mine === gen.current;
    };
    if (calm) {
      if (!intro && !(await anim(mine, 220, (t) => ({ ...rest(), alpha: 1 - t, ui: 1 - t, beam: 1 - t })))) return;
      if (!(await swap())) return;
      if (!(await anim(mine, 320, (t) => ({ ...rest(), alpha: t, ui: t, beam: t })))) return;
    } else {
      if (!intro && !(await anim(mine, COLLAPSE, (t) => collapseFrame(t, dir)))) return;
      paint({ sx: 1, sy: 1, ox: 0, bright: 1, alpha: 0, tint: 0, beam: 0, lens: 1, ui: 0 });
      if (!(await swap())) return;
      if (!(await anim(mine, SCAN, scanFrame))) return;
      if (!(await anim(mine, RESOLVE, resolveFrame))) return;
    }
    if (mine !== gen.current) return;
    paint(rest());
    busy.current = false;
    const q = queued.current;
    queued.current = null;
    if (q !== null) go(q);
    else arm();
  };

  const nav = (step: number) => {
    setAnnounce(true);
    go(step);
  };

  const go = (step: number) => {
    const o = opts.current;
    if (o.N < 2 || !geoRef.current) return;
    if (busy.current) {
      queued.current = step;
      return;
    }
    project(mod(target.current + step, o.N), Math.sign(step), false);
  };

  // Start projecting the first time the gallery is on screen; pause everything while it is not.
  React.useEffect(() => {
    const el = root.current;
    if (!el || !geo) return;
    const io = new IntersectionObserver(([e]) => {
      const seen = e.intersectionRect.height / Math.max(1, Math.min(e.boundingClientRect.height, window.innerHeight));
      const on = e.isIntersecting && seen >= 0.25;
      visible.current = on;
      if (on) delete el.dataset.paused;
      else el.dataset.paused = "";
      if (!on) return stopTimer();
      if (!started.current && opts.current.N) {
        started.current = true;
        project(target.current, 1, true);
      } else if (!busy.current) arm();
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 0.75, 1] });
    io.observe(el);
    const onVis = () => (document.hidden ? stopTimer() : arm());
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
      busy.current = false;
      visible.current = false;
    },
    [],
  );

  React.useEffect(() => {
    if (N < 2) return;
    const next = new Image();
    next.src = list[mod(shown + 1, N)].src;
    next.decode?.().catch(() => undefined);
  }, [shown, N, list]);

  const cur = N ? list[mod(shown, N)] : null;
  const g = geo;
  const counter = (
    <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.12em", color: v("sub") }}>
      {pad(shown + 1)} / {pad(N)}
    </span>
  );
  const counterInCaption = !!g && g.narrow && showControls && N > 1;
  const pauseButton = autoplay ? (
    <button
      type="button"
      className={`${id}-btn`}
      aria-label={paused ? "Play slideshow" : "Pause slideshow"}
      onClick={() => {
        const next = !paused;
        holds.current.user = next;
        setPaused(next);
        if (next) stopTimer();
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
.${id}-flicker{animation:${id}-flicker 5.3s steps(1) infinite}
@keyframes ${id}-flicker{0%,100%{opacity:1}41%{opacity:.84}42%{opacity:1}77%{opacity:.92}78%{opacity:1}79%{opacity:.88}80%{opacity:1}}
.${id}-band{animation:${id}-band 4.8s linear infinite}
@keyframes ${id}-band{from{transform:translateY(-100%)}to{transform:translateY(520%)}}
.${id}-mote{animation:${id}-mote var(--d) linear var(--dl) infinite}
@keyframes ${id}-mote{0%{transform:translate(0,0);opacity:0}20%,75%{opacity:var(--o)}100%{transform:translate(var(--dx),-34px);opacity:0}}
.${id}-hum{animation:${id}-hum 2.6s ease-in-out infinite}
@keyframes ${id}-hum{0%,100%{opacity:1}50%{opacity:.72}}
[data-paused] .${id}-flicker,[data-paused] .${id}-band,[data-paused] .${id}-mote,[data-paused] .${id}-hum{animation-play-state:paused}
.${id}-root{${decl(LIGHT, false)}}
:where(.dark) .${id}-root,.${id}-root:where(.dark){${decl(DARK, false)}}
.${id}-root[data-hg-theme="light"]{${decl(LIGHT, true)}}
.${id}-root[data-hg-theme="dark"]{${decl(DARK, true)}}
.${id}-btn{width:44px;height:44px;border-radius:999px;display:grid;place-items:center;cursor:pointer;color:inherit;background:var(--hg-btn);border:1px solid var(--hg-btnLine);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:background .2s,border-color .2s,transform .2s}
.${id}-btn:hover{background:color-mix(in srgb, var(--hg-c) 14%, var(--hg-btn));border-color:color-mix(in srgb, var(--hg-c) 70%, transparent)}
.${id}-btn:active{transform:scale(.94)}
.${id}-btn:focus-visible{outline:2px solid var(--hg-focus);outline-offset:3px}
.${id}-root:focus-visible{outline:2px solid var(--hg-focus);outline-offset:-3px}
@media (prefers-reduced-motion:reduce){.${id}-flicker,.${id}-band,.${id}-mote,.${id}-hum{animation:none}}`;

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      data-hg-theme={theme === "auto" ? undefined : theme}
      className={[`${id}-root`, className].filter(Boolean).join(" ")}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        nav(e.key === "ArrowRight" ? 1 : -1);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        holds.current.hover = true;
        stopTimer();
      }}
      onPointerLeave={() => {
        holds.current.hover = false;
        if (!busy.current) arm();
      }}
      onFocus={() => {
        holds.current.focus = true;
        stopTimer();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          holds.current.focus = false;
          if (!busy.current) arm();
        }
      }}
      onPointerDown={(e) => {
        drag.current = null;
        if ((e.target as HTMLElement).closest("button")) return;
        drag.current = { x: e.clientX, y: e.clientY };
        swiped.current = false;
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
          swiped.current = true;
          nav(dx < 0 ? 1 : -1);
        }
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClickCapture={(e) => {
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
        background: v("f2"),
        ...(color ? ({ "--hg-c": color } as React.CSSProperties) : null),
        touchAction: "pan-y",
        userSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...divProps}
    >
      <style>{css}</style>
      {g && (
        <>
          {/* wall and floor */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(180deg, ${v("w1")} 0px, ${v("w2")} ${g.horizon}px, ${v("f1")} ${g.horizon}px, ${v("f2")} 100%)`,
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: g.horizon,
              height: 1,
              background: `linear-gradient(90deg, transparent, ${v("horizon")} 30%, ${v("horizon")} 70%, transparent)`,
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              opacity: v("grain"),
              mixBlendMode: "overlay",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* light spilling onto the wall around the projection */}
          <div
            ref={glow}
            aria-hidden
            style={{
              position: "absolute",
              left: g.ix - g.iw * 0.25,
              top: g.iy - g.ih * 0.3,
              width: g.iw * 1.5,
              height: g.ih * 1.6,
              background: `radial-gradient(closest-side, ${C}, transparent)`,
              mixBlendMode: v("blend") as React.CSSProperties["mixBlendMode"],
              opacity: 0,
              pointerEvents: "none",
            }}
          />

          <svg
            aria-hidden
            width={g.W}
            height={g.H}
            viewBox={`0 0 ${g.W} ${g.H}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
          >
            <defs>
              <linearGradient id={`${id}-hull`} gradientUnits="userSpaceOnUse" x1="0" y1={g.lensY} x2="0" y2={g.iy}>
                <stop offset="0" style={{ stopColor: C }} stopOpacity=".34" />
                <stop offset=".45" style={{ stopColor: C }} stopOpacity=".08" />
                <stop offset="1" style={{ stopColor: C }} stopOpacity=".03" />
              </linearGradient>
              <linearGradient id={`${id}-front`} gradientUnits="userSpaceOnUse" x1="0" y1={g.lensY} x2="0" y2={g.iy + g.ih}>
                <stop offset="0" style={{ stopColor: C }} stopOpacity=".42" />
                <stop offset="1" style={{ stopColor: C }} stopOpacity=".05" />
              </linearGradient>
              <linearGradient id={`${id}-edge`} gradientUnits="userSpaceOnUse" x1="0" y1={g.lensY} x2="0" y2={g.iy}>
                <stop offset="0" style={{ stopColor: C }} stopOpacity=".7" />
                <stop offset="1" style={{ stopColor: C }} stopOpacity=".05" />
              </linearGradient>
              <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: v("bodyA") }} />
                <stop offset="1" style={{ stopColor: v("bodyB") }} />
              </linearGradient>
              <linearGradient id={`${id}-top`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" style={{ stopColor: v("topA") }} />
                <stop offset="1" style={{ stopColor: v("topB") }} />
              </linearGradient>
              <radialGradient id={`${id}-glass`}>
                <stop offset="0" style={{ stopColor: C }} stopOpacity=".55" />
                <stop offset=".55" stopColor="#0C1218" />
                <stop offset="1" stopColor="#05070A" />
              </radialGradient>
              <radialGradient id={`${id}-spill`}>
                <stop offset="0" style={{ stopColor: C }} stopOpacity=".16" />
                <stop offset="1" style={{ stopColor: C }} stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${id}-shadow`}>
                <stop offset="0" style={{ stopColor: v("shadow"), stopOpacity: v("shadowO") }} />
                <stop offset="1" style={{ stopColor: v("shadow") }} stopOpacity="0" />
              </radialGradient>
              <filter id={`${id}-blur`} x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation={g.bw * 0.03} />
              </filter>
              <clipPath id={`${id}-clip`}>
                <polygon ref={clipPoly} />
              </clipPath>
            </defs>

            {/* projector */}
            <ellipse cx={g.cx} cy={g.baseY - g.bodyH * 0.3} rx={g.bw * 1.5} ry={g.bodyH * 1.3} fill={`url(#${id}-spill)`} />
            <ellipse cx={g.cx} cy={g.baseY + 1} rx={g.bw * 0.66} ry={g.bodyH * 0.28} fill={`url(#${id}-shadow)`} />
            <path
              d={`M${g.cx - g.bw / 2} ${g.baseY - g.bodyH}L${g.cx - g.bw / 2 + g.bw * 0.07} ${g.baseY - g.bodyH - g.topD}H${g.cx + g.bw / 2 - g.bw * 0.07}L${g.cx + g.bw / 2} ${g.baseY - g.bodyH}Z`}
              fill={`url(#${id}-top)`}
            />
            <path
              d={`M${g.cx - g.bw / 2} ${g.baseY - g.bodyH}H${g.cx + g.bw / 2}V${g.baseY - g.bw * 0.04}Q${g.cx + g.bw / 2} ${g.baseY} ${g.cx + g.bw / 2 - g.bw * 0.04} ${g.baseY}H${g.cx - g.bw / 2 + g.bw * 0.04}Q${g.cx - g.bw / 2} ${g.baseY} ${g.cx - g.bw / 2} ${g.baseY - g.bw * 0.04}Z`}
              fill={`url(#${id}-body)`}
            />
            <line
              x1={g.cx - g.bw / 2 + 1}
              x2={g.cx + g.bw / 2 - 1}
              y1={g.baseY - g.bodyH + 0.5}
              y2={g.baseY - g.bodyH + 0.5}
              style={{ stroke: v("hi") }}
            />
            <line
              x1={g.cx - g.bw * 0.4}
              x2={g.cx + g.bw * 0.4}
              y1={g.baseY - g.bodyH * 0.42}
              y2={g.baseY - g.bodyH * 0.42}
              style={{ stroke: v("slot") }}
            />
            <line
              x1={g.cx - g.bw * 0.4}
              x2={g.cx + g.bw * 0.4}
              y1={g.baseY - g.bodyH * 0.42 + 1}
              y2={g.baseY - g.bodyH * 0.42 + 1}
              style={{ stroke: v("slotHi") }}
            />
            {[0, 1, 2, 3, 4].map((k) => (
              <line
                key={k}
                x1={g.cx - g.bw * 0.4 + k * g.bw * 0.022}
                x2={g.cx - g.bw * 0.4 + k * g.bw * 0.022}
                y1={g.baseY - g.bodyH * 0.78}
                y2={g.baseY - g.bodyH * 0.58}
                style={{ stroke: v("vent") }}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            ))}
            <path
              d={`M${g.cx - g.bw / 2 + g.bw * 0.07} ${g.baseY - g.bodyH - g.topD}H${g.cx + g.bw / 2 - g.bw * 0.07}`}
              style={{ stroke: v("hi"), opacity: 0.5 }}
            />
            <ellipse cx={g.cx} cy={g.lensY} rx={g.rx * 2.6} ry={g.ry * 2} fill={`url(#${id}-spill)`} />
            <circle className={`${id}-hum`} cx={g.cx + g.bw * 0.4} cy={g.baseY - g.bodyH * 0.72} r={Math.max(1.4, g.bw * 0.009)} style={{ fill: C }} />
            <ellipse cx={g.cx} cy={g.lensY} rx={g.rx * 1.22} ry={g.ry * 1.3} style={{ fill: v("ring"), stroke: v("ringLine") }} strokeWidth=".75" />
            <ellipse cx={g.cx} cy={g.lensY} rx={g.rx} ry={g.ry} fill={`url(#${id}-glass)`} />
            <ellipse ref={lens} cx={g.cx} cy={g.lensY} rx={g.rx * 0.75} ry={g.ry * 0.75} filter={`url(#${id}-blur)`} style={{ fill: C, opacity: 0.35 }} />
            <ellipse cx={g.cx} cy={g.lensY} rx={g.rx * 0.2} ry={g.ry * 0.2} fill="#fff" opacity=".85" />

            {/* beam */}
            <g style={{ mixBlendMode: v("blend") as React.CSSProperties["mixBlendMode"], opacity: v("beam") }}>
            <g ref={beam} style={{ opacity: 0 }}>
              <polygon ref={hull} fill={`url(#${id}-hull)`} />
              <polygon ref={front} fill={`url(#${id}-front)`} />
              <path ref={edges} stroke={`url(#${id}-edge)`} strokeWidth=".75" fill="none" />
              <g clipPath={`url(#${id}-clip)`}>
                {motes.map((m, i) => (
                  <circle
                    key={i}
                    className={`${id}-mote`}
                    cx={m.x}
                    cy={m.y}
                    r={m.r}
                    style={{ fill: v("mote"), "--d": `${m.d}s`, "--dl": `${m.dl}s`, "--dx": `${m.dx}px`, "--o": m.o } as React.CSSProperties}
                  />
                ))}
              </g>
            </g>
            </g>
          </svg>

          {/* the projection */}
          <div
            ref={plate}
            role="group"
            aria-roledescription="slide"
            aria-label={cur ? `${shown + 1} of ${N}: ${cur.title || cur.alt || "Image"}` : undefined}
            style={{
              position: "absolute",
              left: g.ix,
              top: g.iy,
              width: g.iw,
              height: g.ih,
              opacity: 0,
              display: "block",
              willChange: "transform, opacity",
            }}
          >
            <div className={`${id}-flicker`} style={{ position: "absolute", inset: 0 }}>
              <div ref={inner} style={{ position: "absolute", inset: 0, overflow: "hidden", isolation: "isolate" }}>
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
                <div ref={tintEl} style={{ position: "absolute", inset: 0, background: C, mixBlendMode: "color", opacity: 0 }} />
                <div
                  ref={linesEl}
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: `repeating-linear-gradient(180deg, ${v("lines")} 0 1px, transparent 1px 3px)`,
                  }}
                />
                <div
                  className={`${id}-band`}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 0,
                    height: "18%",
                    background: `linear-gradient(180deg, transparent, color-mix(in srgb, ${C} 16%, transparent), transparent)`,
                    mixBlendMode: "screen",
                  }}
                />
              </div>
            </div>
            {cur?.href && (
              <a href={cur.href} draggable={false} aria-label={cur.title} style={{ position: "absolute", inset: 0 }} />
            )}
          </div>

          {/* registration marks around the projection */}
          <div
            ref={corners}
            aria-hidden
            style={{ position: "absolute", left: g.ix - 10, top: g.iy - 10, width: g.iw + 20, height: g.ih + 20, opacity: 0, pointerEvents: "none" }}
          >
            {[0, 1, 2, 3].map((c) => (
              <span
                key={c}
                style={{
                  position: "absolute",
                  width: 12,
                  height: 12,
                  [c < 2 ? "top" : "bottom"]: 0,
                  [c % 2 ? "right" : "left"]: 0,
                  [c < 2 ? "borderTop" : "borderBottom"]: `1px solid ${C}`,
                  [c % 2 ? "borderRight" : "borderLeft"]: `1px solid ${C}`,
                }}
              />
            ))}
          </div>

          {/* scanning ray */}
          <svg
            aria-hidden
            width={g.W}
            height={g.H}
            viewBox={`0 0 ${g.W} ${g.H}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: v("blend") as React.CSSProperties["mixBlendMode"] }}
          >
            <g ref={ray} style={{ opacity: 0 }}>
              <line ref={(el) => void (el && (rayLines.current[0] = el))} x1={g.cx} y1={g.lensY} style={{ stroke: C }} strokeOpacity=".22" strokeWidth="6" strokeLinecap="round" />
              <line ref={(el) => void (el && (rayLines.current[1] = el))} x1={g.cx} y1={g.lensY} style={{ stroke: C }} strokeWidth="1.2" strokeLinecap="round" />
              <g ref={rayHead}>
                <circle r="11" style={{ fill: C }} opacity=".35" />
                <circle r="2.6" style={{ fill: v("core") }} />
              </g>
            </g>
          </svg>

          {cur && g.cx - g.bw / 2 - g.gutter - 12 >= 64 && (
            <div
              ref={caption}
              style={{
                position: "absolute",
                left: g.gutter,
                bottom: g.gutter,
                maxWidth: g.cx - g.bw / 2 - g.gutter - 12,
                opacity: 0,
              }}
            >
              {counterInCaption && <div style={{ marginBottom: 8 }}>{counter}</div>}
              <div
                ref={titleEl}
                aria-hidden
                style={{
                  fontSize: g.narrow ? 16 : clamp(g.W / 48, 18, 26),
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.15,
                  whiteSpace: g.narrow ? "normal" : "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              />
              {cur.detail && (
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: MONO,
                    fontSize: g.narrow ? 10 : 11,
                    lineHeight: 1.4,
                    letterSpacing: g.narrow ? "0.08em" : "0.12em",
                    textTransform: "uppercase",
                    color: v("detail"),
                    whiteSpace: g.narrow ? "normal" : "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {cur.detail}
                </div>
              )}
            </div>
          )}

          {showControls && N > 1 && g.W >= 300 && (
            <div
              style={{
                position: "absolute",
                right: g.gutter,
                bottom: g.gutter,
                display: "flex",
                flexDirection: g.narrow ? "column" : "row",
                alignItems: g.narrow ? "flex-end" : "center",
                gap: g.narrow ? 8 : 14,
              }}
            >
              {!counterInCaption && counter}
              {g.narrow && pauseButton}
              <div style={{ display: "flex", gap: 8 }}>
                {!g.narrow && pauseButton}
                {[-1, 1].map((d) => (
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

export { HologramGallery };
