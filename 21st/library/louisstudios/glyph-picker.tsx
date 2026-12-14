"use client";

// Glyph Picker by Louis Studios.
// 260 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react";

/* Glyph Picker: draw a currency sign on the pad with a finger, pen or mouse. A small
   multistroke point-cloud recogniser (written here, no packages) reads the ink after
   every stroke and the list below filters to the currencies that use that sign.
   Typing a sign, a name or a code into the focused pad filters the same list. */

export type GlyphItem = {
  /** The sign shown in the row and matched by the recogniser, for example "$". */
  symbol: string;
  /** Full name, for example "Japanese Yen". */
  name: string;
  /** Short code, for example "JPY". Also used as the item's value. */
  code: string;
};

export interface GlyphPickerProps {
  /** The currencies in the list. Rows whose symbol matches the drawn sign are shown after recognition. */
  items?: GlyphItem[];
  /** Code of the selected item when uncontrolled. */
  defaultValue?: string;
  /** Code of the selected item when controlled. Pair with onSelect. */
  value?: string;
  /** Called with the item when a row is chosen by pointer, Enter or Space. */
  onSelect?: (item: GlyphItem) => void;
  /** Called after each stroke with the recognised signs, best first (empty when nothing matched). */
  onRecognize?: (symbols: string[]) => void;
  /** Hint text under the pad while it is empty. */
  caption?: string;
  /** Heading above the full list. */
  title?: string;
  /** Heading prefix above a filtered list; the matched signs follow in quotes. */
  resultsLabel?: string;
  /** Heading prefix when nothing matched. */
  emptyLabel?: string;
  /** Signs the idle pad sketches in turn as a hint. Use signs the recogniser knows: $ € £ ¥ ₹ ₩ ₦ ₽ ₿. */
  hints?: string[];
  /** Play a looping demo (hint, a drawn yen sign, the filtered list) until the first touch or key press. */
  tour?: boolean;
  /** Freeze the tour at this many seconds (0 to 12). For posters and frame tests. */
  time?: number;
  /** Page colour behind the pad and list. */
  background?: string;
  /** Pad and list card colour. */
  surface?: string;
  /** Ink colour of the drawn strokes and of the row names. */
  ink?: string;
  /** Colour of the idle hint sketch. */
  hintColor?: string;
  /** Secondary text colour (caption, headings, codes, row signs). */
  muted?: string;
  /** Row divider colour. */
  divider?: string;
  /** Checkmark and focus ring colour. */
  accent?: string;
  /** Clear button colour. */
  clearColor?: string;
  /** Font stack for all text. */
  font?: string;
  /** Extra class on the root. */
  className?: string;
  /** Extra inline style on the root. */
  style?: React.CSSProperties;
}

const DEFAULT_ITEMS: GlyphItem[] = [
  { symbol: "$", name: "United States Dollar", code: "USD" },
  { symbol: "€", name: "Euro", code: "EUR" },
  { symbol: "£", name: "British Pound Sterling", code: "GBP" },
  { symbol: "¥", name: "Japanese Yen", code: "JPY" },
  { symbol: "¥", name: "Chinese Yuan", code: "CNY" },
  { symbol: "¥", name: "Chinese Yuan (Offshore)", code: "CNH" },
  { symbol: "₹", name: "Indian Rupee", code: "INR" },
  { symbol: "₩", name: "South Korean Won", code: "KRW" },
  { symbol: "₦", name: "Nigerian Naira", code: "NGN" },
  { symbol: "₽", name: "Russian Ruble", code: "RUB" },
  { symbol: "₿", name: "Bitcoin", code: "BTC" },
  { symbol: "$", name: "Canadian Dollar", code: "CAD" },
  { symbol: "$", name: "Australian Dollar", code: "AUD" },
];

/* ---------- glyph strokes: one set feeds both the hint sketch and the recogniser ---------- */
type Pt = [number, number];
type Glyph = { w: number; strokes: Pt[][] };
// Coordinates in a box 100 tall, w wide, y down.
const GLYPHS: Record<string, Glyph> = {
  $: { w: 60, strokes: [
    [[52, 24], [46, 16], [36, 12], [24, 13], [14, 19], [11, 29], [16, 39], [28, 45], [40, 50], [50, 57], [53, 68], [49, 79], [38, 86], [25, 86], [14, 81], [8, 73]],
    [[31, 2], [31, 12]], [[31, 86], [31, 98]],
  ] },
  "¥": { w: 70, strokes: [
    [[8, 4], [35, 46]], [[62, 4], [35, 46]], [[35, 46], [35, 98]], [[12, 54], [58, 54]], [[12, 70], [58, 70]],
  ] },
  "€": { w: 76, strokes: [
    [[72, 18], [62, 10], [48, 6], [34, 8], [20, 18], [11, 34], [9, 50], [11, 66], [20, 82], [34, 92], [48, 94], [62, 90], [72, 82]],
    [[2, 40], [52, 40]], [[2, 58], [48, 58]],
  ] },
  "£": { w: 64, strokes: [
    [[58, 22], [52, 11], [41, 6], [29, 8], [21, 18], [20, 34], [24, 52], [24, 68], [18, 82], [8, 94], [60, 94]],
    [[6, 54], [46, 54]],
  ] },
  "₹": { w: 62, strokes: [
    [[6, 6], [58, 6]], [[6, 28], [58, 28]],
    [[10, 6], [30, 6], [44, 13], [48, 24], [44, 36], [30, 43], [10, 44], [52, 96]],
  ] },
  "₩": { w: 80, strokes: [
    [[2, 6], [20, 94], [40, 30], [60, 94], [78, 6]], [[0, 40], [80, 40]], [[0, 60], [80, 60]],
  ] },
  "₦": { w: 70, strokes: [
    [[14, 96], [14, 4], [56, 96], [56, 4]], [[2, 40], [68, 40]], [[2, 60], [68, 60]],
  ] },
  "₽": { w: 62, strokes: [
    [[18, 96], [18, 6]], [[18, 6], [40, 6], [54, 14], [58, 28], [52, 42], [38, 50], [18, 50]], [[4, 50], [18, 50]], [[4, 72], [46, 72]],
  ] },
  "₿": { w: 66, strokes: [
    [[16, 12], [16, 88]],
    [[16, 12], [42, 12], [54, 20], [54, 34], [42, 48], [16, 48], [46, 48], [60, 58], [60, 76], [48, 88], [16, 88]],
    [[26, 2], [26, 12]], [[40, 2], [40, 12]], [[26, 88], [26, 98]], [[40, 88], [40, 98]],
  ] },
};

/* ---------- $P point-cloud recogniser (multistroke, order and direction free) ---------- */
type CP = { x: number; y: number; s: number };
const NPTS = 40;
function toCloud(strokes: Pt[][]): CP[] {
  const pts: CP[] = [];
  strokes.forEach((st, s) => st.forEach(([x, y]) => pts.push({ x, y, s })));
  if (pts.length < 2) return [];
  // resample to NPTS along the ink (no travel between strokes)
  let len = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i].s === pts[i - 1].s) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  const I = len / (NPTS - 1);
  const out: CP[] = [{ ...pts[0] }];
  if (I <= 0) { while (out.length < NPTS) out.push({ ...pts[0] }); }
  else {
    let D = 0;
    const p = pts.map((q) => ({ ...q }));
    for (let i = 1; i < p.length; i++) {
      if (p[i].s !== p[i - 1].s) continue;
      const d = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
      if (D + d >= I && d > 0) {
        const t = (I - D) / d;
        const q = { x: p[i - 1].x + t * (p[i].x - p[i - 1].x), y: p[i - 1].y + t * (p[i].y - p[i - 1].y), s: p[i].s };
        out.push(q); p.splice(i, 0, q); D = 0;
      } else D += d;
    }
    while (out.length < NPTS) out.push({ ...p[p.length - 1] });
    out.length = NPTS;
  }
  // scale uniformly, translate centroid to origin
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  out.forEach((q) => { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
  const sc = Math.max(x1 - x0, y1 - y0) || 1;
  let cx = 0, cy = 0;
  out.forEach((q) => { q.x = (q.x - x0) / sc; q.y = (q.y - y0) / sc; cx += q.x; cy += q.y; });
  cx /= NPTS; cy /= NPTS;
  out.forEach((q) => { q.x -= cx; q.y -= cy; });
  return out;
}
function cloudDist(a: CP[], b: CP[], start: number) {
  const used = new Array(NPTS).fill(false);
  let sum = 0, i = start;
  do {
    let best = Infinity, idx = 0;
    for (let j = 0; j < NPTS; j++) if (!used[j]) { const d = Math.hypot(a[i].x - b[j].x, a[i].y - b[j].y); if (d < best) { best = d; idx = j; } }
    used[idx] = true;
    sum += (1 - ((i - start + NPTS) % NPTS) / NPTS) * best;
    i = (i + 1) % NPTS;
  } while (i !== start);
  return sum;
}
function cloudMatch(a: CP[], b: CP[]) {
  const step = Math.floor(Math.sqrt(NPTS));
  let m = Infinity;
  for (let i = 0; i < NPTS; i += step) m = Math.min(m, cloudDist(a, b, i), cloudDist(b, a, i));
  return m;
}
// Extra hand samples: how people really draw some signs (one-stroke Y, long loose bars, a one-stroke S).
const SAMPLES: [string, Pt[][]][] = [
  ["¥", [[[4, 6], [34, 50], [64, 2], [34, 50], [30, 98]], [[0, 50], [76, 46]], [[4, 68], [88, 62]]]],
  ["¥", [[[2, 10], [22, 8], [40, 30], [50, 52], [58, 26], [66, 4], [72, 14], [66, 50], [56, 98]], [[0, 62], [100, 54]], [[24, 86], [140, 74]]]],
  ["$", [[[52, 22], [36, 12], [16, 18], [14, 36], [36, 48], [54, 62], [48, 84], [24, 88], [8, 76]], [[32, 0], [30, 100]]]],
  ["€", [[[70, 16], [48, 6], [22, 16], [10, 50], [22, 84], [48, 94], [70, 84]], [[0, 42], [50, 40]], [[0, 58], [46, 58]]]],
];
const TEMPLATES = [
  ...Object.entries(GLYPHS).map(([k, g]) => ({ k, n: g.strokes.length, cloud: toCloud(g.strokes) })),
  ...SAMPLES.map(([k, st]) => ({ k, n: st.length, cloud: toCloud(st) })),
];
/** Ranks the known signs for some ink. Returns the signs that read clearly, best first. */
export function recognizeGlyph(strokes: Pt[][], allowed?: Set<string>): string[] {
  const ink = strokes.filter((s) => s.length > 0);
  if (!ink.length) return [];
  const cloud = toCloud(ink.map((s) => (s.length === 1 ? [s[0], [s[0][0] + 0.5, s[0][1]] as Pt] : s)));
  if (!cloud.length) return [];
  const scored = TEMPLATES.filter((t) => !allowed || allowed.has(t.k))
    .map((t) => ({ k: t.k, d: cloudMatch(cloud, t.cloud) * (1 + 0.1 * Math.abs(t.n - ink.length)) }))
    .sort((a, b) => a.d - b.d)
    .filter((t, i, arr) => arr.findIndex((u) => u.k === t.k) === i);
  if (!scored.length || scored[0].d > LIMIT) return [];
  const out = [scored[0].k];
  if (scored[1] && scored[1].d < scored[0].d * 1.12 && scored[1].d <= LIMIT) out.push(scored[1].k);
  return out;
}
const LIMIT = 9;

/* ---------- the tour: hand-drawn yen in pad fractions, timed to the reference ---------- */
const TOUR_LEN = 12;
const TOUR_INK: { t0: number; t1: number; pts: Pt[] }[] = [
  { t0: 5.27, t1: 5.8, pts: [[0.435, 0.199], [0.464, 0.193], [0.500, 0.197], [0.527, 0.232], [0.545, 0.290], [0.561, 0.368], [0.576, 0.441], [0.585, 0.368], [0.594, 0.271], [0.600, 0.193], [0.609, 0.164], [0.621, 0.170], [0.629, 0.203], [0.632, 0.271], [0.627, 0.348], [0.616, 0.426], [0.600, 0.503], [0.585, 0.580], [0.571, 0.658], [0.558, 0.735]] },
  { t0: 6.08, t1: 6.22, pts: [[0.424, 0.406], [0.446, 0.371], [0.491, 0.344], [0.554, 0.315], [0.625, 0.294], [0.705, 0.286]] },
  { t0: 6.36, t1: 6.52, pts: [[0.522, 0.487], [0.571, 0.456], [0.643, 0.422], [0.714, 0.398], [0.786, 0.379], [0.879, 0.364]] },
];
// Hint timeline inside the tour (seconds): $ held from the loop start, fades, then the yen hint is sketched.
const HINT_TL = {
  dollarFade: [1.15, 1.62] as const,
  yen: [[2.3, 2.85], [2.88, 3.05], [3.12, 3.25], [3.3, 3.48], [3.6, 3.88]] as const,
  dollarDraw: [[9.6, 10.45], [10.5, 10.62], [10.66, 10.78]] as const,
};
const INK_CLEAR = [8.8, 9.25] as const;

/* ---------- helpers ---------- */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
function partial(pts: Pt[], f: number): Pt[] {
  if (f >= 1) return pts;
  if (f <= 0) return [];
  const seg: number[] = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let want = L * f;
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (want >= seg[i - 1]) { out.push(pts[i]); want -= seg[i - 1]; continue; }
    const t = seg[i - 1] ? want / seg[i - 1] : 0;
    out.push([pts[i - 1][0] + t * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + t * (pts[i][1] - pts[i - 1][1])]);
    break;
  }
  return out;
}
function smoothPath(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 1) { ctx.lineTo(pts[0][0] + 0.01, pts[0][1]); return; }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}
let grainTile: HTMLCanvasElement | null = null;
function grain(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d")!;
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const img = g.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const r = rnd();
    img.data[i + 3] = r < 0.2 ? 255 : r < 0.42 ? 120 : 0; // ls:keep
  }
  g.putImageData(img, 0, 0);
  return (grainTile = c);
}

type Phase = { hintSym: string | null; hintStrokes: number[]; hintAlpha: number; ink: Pt[][]; inkAlpha: number; inkDone: number; captionAlpha: number; clearAlpha: number };

/** Draw a currency sign on a pad; the stroke is recognised and the list beneath filters to the currencies that use it. */
export function GlyphPicker({
  items = DEFAULT_ITEMS,
  defaultValue = "JPY",
  value,
  onSelect,
  onRecognize,
  caption = "Sketch any currency sign to search.",
  title = "World Currencies",
  resultsLabel = "Results for",
  emptyLabel = "Nothing found for",
  hints = ["$", "¥", "€", "£"],
  tour = false,
  time,
  background = "#EDEDF3",
  surface = "#FFFFFF",
  ink = "#161616",
  hintColor = "#8B8B8D",
  muted = "#6C6C70",
  divider = "#DEDEDE",
  accent = "#1D9FB4",
  clearColor = "#B4B4B8",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", "Segoe UI", Roboto, sans-serif',
  className,
  style,
}: GlyphPickerProps) {
  const uid = React.useId();
  const padRef = React.useRef<HTMLDivElement>(null);
  const hintCv = React.useRef<HTMLCanvasElement>(null);
  const inkCv = React.useRef<HTMLCanvasElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [inner, setInner] = React.useState(defaultValue);
  const selected = value !== undefined ? value : inner;
  const [strokes, setStrokes] = React.useState<Pt[][]>([]);
  const live = React.useRef<Pt[] | null>(null);
  const [matches, setMatches] = React.useState<string[] | null>(null);
  const [query, setQuery] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [size, setSize] = React.useState({ w: 0, h: 0, dpr: 1 });
  const [clock, setClock] = React.useState(0);
  const [focusPad, setFocusPad] = React.useState(false);
  const visible = React.useRef(true);
  const touchedAt = React.useRef(0);
  const touring = tour && !touched;

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setReduced(mq.matches);
    f();
    mq.addEventListener?.("change", f);
    return () => mq.removeEventListener?.("change", f);
  }, []);

  React.useEffect(() => {
    const el = padRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height, dpr: Math.min(3, window.devicePixelRatio || 1) });
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  const allowed = React.useMemo(() => new Set(items.map((i) => i.symbol).filter((s) => GLYPHS[s])), [items]);
  const hintList = React.useMemo(() => hints.filter((h) => GLYPHS[h]), [hints]);

  // animation clock: runs only while something moves, pauses offscreen and in hidden tabs
  const idleAnimating = !touring && !reduced && strokes.length === 0 && !query && hintList.length > 0;
  React.useEffect(() => {
    if (time !== undefined || reduced || !(touring || idleAnimating)) return;
    let raf = 0, last = performance.now(), acc = clock;
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      if (visible.current && !document.hidden) { acc += dt; setClock(acc); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring, idleAnimating, reduced, time]);

  /* ---- what to paint right now ---- */
  const phase: Phase = React.useMemo(() => {
    if (touring) {
      const t = reduced ? 0 : (((time ?? clock) % TOUR_LEN) + TOUR_LEN) % TOUR_LEN;
      const P: Phase = { hintSym: null, hintStrokes: [], hintAlpha: 1, ink: [], inkAlpha: 1, inkDone: 0, captionAlpha: 1, clearAlpha: 0 };
      const firstInk = TOUR_INK[0].t0;
      const fadeIn = easeIO(clamp01((t - firstInk) / 0.36));
      const back = clamp01((t - INK_CLEAR[0]) / (INK_CLEAR[1] - INK_CLEAR[0]));
      if (t < HINT_TL.dollarFade[1]) {
        P.hintSym = "$"; P.hintStrokes = [1, 1, 1];
        P.hintAlpha = 1 - easeIO(clamp01((t - HINT_TL.dollarFade[0]) / (HINT_TL.dollarFade[1] - HINT_TL.dollarFade[0])));
      } else if (t < INK_CLEAR[1] && t >= HINT_TL.yen[0][0]) {
        P.hintSym = "¥"; P.hintStrokes = HINT_TL.yen.map(([a, b]) => clamp01((t - a) / (b - a)));
        P.hintAlpha = 1 - fadeIn;
      } else if (t >= HINT_TL.dollarDraw[0][0]) {
        P.hintSym = "$"; P.hintStrokes = HINT_TL.dollarDraw.map(([a, b]) => clamp01((t - a) / (b - a)));
      }
      P.captionAlpha = t < INK_CLEAR[0] ? 1 - fadeIn : easeIO(back);
      if (t >= firstInk && t < INK_CLEAR[1]) {
        TOUR_INK.forEach((s) => {
          if (t >= s.t0) { const f = clamp01((t - s.t0) / (s.t1 - s.t0)); P.ink.push(partial(s.pts, f)); if (f >= 1) P.inkDone++; }
        });
        P.inkAlpha = 1 - easeIO(back);
        P.clearAlpha = (P.inkDone > 0 ? clamp01((t - TOUR_INK[0].t1) / 0.12) : 0) * (1 - easeIO(back));
      }
      if (P.hintSym === "¥" && P.hintAlpha <= 0) P.hintSym = null;
      return P;
    }
    const P: Phase = { hintSym: null, hintStrokes: [], hintAlpha: 1, ink: strokes, inkAlpha: 1, inkDone: strokes.length, captionAlpha: 1, clearAlpha: 0 };
    const busy = strokes.length > 0 || !!query || !!live.current;
    if (busy) { P.captionAlpha = 0; P.clearAlpha = 1; return P; }
    if (!hintList.length) return P;
    if (reduced) { const g = GLYPHS[hintList[0]]; P.hintSym = hintList[0]; P.hintStrokes = g.strokes.map(() => 1); return P; }
    // idle hint cycle: sketch, hold, fade, rest
    const per = 4.2;
    const k = Math.floor(clock / per);
    const local = clock - k * per;
    const sym = hintList[k % hintList.length];
    const g = GLYPHS[sym];
    const n = g.strokes.length;
    const drawEnd = 1.55, slot = drawEnd / n;
    P.hintSym = sym;
    P.hintStrokes = g.strokes.map((_, i) => clamp01((local - 0.35 - i * slot) / (slot * 0.82)));
    P.hintAlpha = 1 - easeIO(clamp01((local - 3.2) / 0.5));
    return P;
  }, [touring, time, clock, reduced, strokes, query, hintList]);

  // recognised signs during the tour come from the real recogniser on the finished strokes
  const tourMatches = React.useMemo(() => {
    const out: (string[] | null)[] = [null];
    for (let i = 1; i <= TOUR_INK.length; i++) out.push(recognizeGlyph(TOUR_INK.slice(0, i).map((s) => s.pts.map(([x, y]) => [x * 393, y * 164] as Pt)), allowed));
    return out;
  }, [allowed]);
  const shownMatches = touring ? (phase.ink.length && phase.inkAlpha > 0.5 ? tourMatches[phase.inkDone] : null) : matches;

  /* ---- paint the canvases ---- */
  React.useLayoutEffect(() => {
    const { w, h, dpr } = size;
    if (!w) return;
    for (const cv of [hintCv.current, inkCv.current]) {
      if (!cv) continue;
      if (cv.width !== Math.round(w * dpr)) cv.width = Math.round(w * dpr);
      if (cv.height !== Math.round(h * dpr)) cv.height = Math.round(h * dpr);
    }
    // hint sketch, centred, 21 px tall
    const hc = hintCv.current?.getContext("2d");
    if (hc) {
      hc.setTransform(1, 0, 0, 1, 0, 0);
      hc.clearRect(0, 0, hc.canvas.width, hc.canvas.height);
      if (phase.hintSym && phase.hintAlpha > 0) {
        const g = GLYPHS[phase.hintSym];
        const H = 21, sc = H / 100;
        hc.setTransform(dpr, 0, 0, dpr, 0, 0);
        hc.translate(w / 2 - (g.w * sc) / 2, h / 2 - H / 2);
        hc.scale(sc, sc);
        hc.globalAlpha = phase.hintAlpha;
        hc.strokeStyle = hintColor;
        hc.lineWidth = 2.3 / sc;
        hc.lineCap = "round";
        hc.lineJoin = "round";
        g.strokes.forEach((st, i) => {
          const f = phase.hintStrokes[i] ?? 0;
          if (f <= 0) return;
          const p = partial(st, f);
          if (p.length < 2) { hc.beginPath(); hc.arc(st[0][0], st[0][1], 1.05 / sc, 0, Math.PI * 2); hc.fillStyle = hintColor; hc.fill(); return; }
          hc.beginPath(); hc.moveTo(p[0][0], p[0][1]); for (let j = 1; j < p.length; j++) hc.lineTo(p[j][0], p[j][1]); hc.stroke();
        });
      }
    }
    // pencil ink
    const ic = inkCv.current?.getContext("2d");
    if (ic) {
      ic.setTransform(1, 0, 0, 1, 0, 0);
      ic.globalCompositeOperation = "source-over";
      ic.globalAlpha = 1;
      ic.clearRect(0, 0, ic.canvas.width, ic.canvas.height);
      const all = live.current && !touring ? [...phase.ink, live.current] : phase.ink;
      if (all.length && phase.inkAlpha > 0) {
        ic.setTransform(dpr, 0, 0, dpr, 0, 0);
        const scaled = all.map((s) => s.map(([x, y]) => (touring ? [x * w, y * h] : [x * w, y * h]) as Pt));
        ic.lineCap = "round";
        ic.lineJoin = "round";
        ic.strokeStyle = ink;
        ic.globalAlpha = 0.28;
        ic.lineWidth = 5.6;
        scaled.forEach((s) => { if (s.length) { smoothPath(ic, s); ic.stroke(); } });
        ic.globalAlpha = 1;
        ic.lineWidth = 3.6;
        scaled.forEach((s) => { if (s.length) { smoothPath(ic, s); ic.stroke(); } });
        // grain: knock speckles out of the ink, fixed to the pad so it never shimmers
        ic.globalCompositeOperation = "destination-out";
        ic.setTransform(dpr * 0.5, 0, 0, dpr * 0.5, 0, 0);
        const pat = ic.createPattern(grain(), "repeat");
        if (pat) { ic.globalAlpha = 0.55; ic.fillStyle = pat; ic.fillRect(0, 0, w * 2, h * 2); }
        ic.globalCompositeOperation = "source-over";
        ic.globalAlpha = 1;
        if (phase.inkAlpha < 1) { ic.globalCompositeOperation = "destination-in"; ic.setTransform(1, 0, 0, 1, 0, 0); ic.fillStyle = `rgba(0,0,0,${phase.inkAlpha})`; ic.fillRect(0, 0, ic.canvas.width, ic.canvas.height); ic.globalCompositeOperation = "source-over"; } // ls:keep
      }
    }
  });
  const [, force] = React.useReducer((x: number) => x + 1, 0);

  /* ---- input ---- */
  const takeOver = () => { if (!touched) { setTouched(true); touchedAt.current = performance.now(); } };
  const toLocal = (e: React.PointerEvent): Pt => {
    const r = padRef.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const recognise = (next: Pt[][]) => {
    const { w, h } = size;
    const res = recognizeGlyph(next.map((s) => s.map(([x, y]) => [x * (w || 393), y * (h || 164)] as Pt)), allowed);
    setMatches(res);
    onRecognize?.(res);
  };
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button")) return;
    takeOver();
    setQuery("");
    padRef.current?.focus({ preventScroll: true });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    live.current = [toLocal(e)];
    force();
    e.preventDefault();
  };
  const onMove = (e: React.PointerEvent) => {
    if (!live.current) return;
    const evs = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() || [];
    const r = padRef.current!.getBoundingClientRect();
    if (evs.length) evs.forEach((c) => live.current!.push([(c.clientX - r.left) / r.width, (c.clientY - r.top) / r.height]));
    else live.current.push(toLocal(e));
    force();
  };
  const onUp = () => {
    if (!live.current) return;
    const s = live.current;
    live.current = null;
    const next = [...strokes, s];
    setStrokes(next);
    recognise(next);
  };
  const clear = () => {
    takeOver();
    live.current = null;
    setStrokes([]);
    setMatches(null);
    setQuery("");
    setClock(0);
    onRecognize?.([]);
    padRef.current?.focus({ preventScroll: true });
  };
  const choose = (it: GlyphItem) => { takeOver(); if (value === undefined) setInner(it.code); onSelect?.(it); };

  const q = query.trim().toLowerCase();
  const filtered = React.useMemo(() => {
    if (q) return items.filter((i) => i.symbol === query.trim() || i.name.toLowerCase().includes(q) || i.code.toLowerCase().startsWith(q));
    if (shownMatches) return items.filter((i) => shownMatches.includes(i.symbol)).sort((a, b) => shownMatches.indexOf(a.symbol) - shownMatches.indexOf(b.symbol));
    return items;
  }, [items, q, query, shownMatches]);

  const rowButtons = () => Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-row]") || []);
  const onPadKey = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey) return;
    if (e.key === "Escape") { if (query || strokes.length) { e.preventDefault(); clear(); } return; }
    if (e.key === "Backspace") {
      e.preventDefault(); takeOver();
      if (query) setQuery(query.slice(0, -1));
      else if (strokes.length) { const next = strokes.slice(0, -1); setStrokes(next); if (next.length) recognise(next); else { setMatches(null); onRecognize?.([]); } }
      return;
    }
    if (e.key === "Enter") { if (filtered[0] && (query || matches)) { e.preventDefault(); choose(filtered[0]); } return; }
    if (e.key === "ArrowDown") { e.preventDefault(); rowButtons()[0]?.focus(); return; }
    if (e.key.length === 1 && e.key !== " ") {
      e.preventDefault(); takeOver();
      if (strokes.length) { setStrokes([]); setMatches(null); }
      setQuery((query + e.key).slice(0, 24));
    }
  };
  const onRowKey = (e: React.KeyboardEvent, i: number) => {
    const b = rowButtons();
    if (e.key === "ArrowDown") { e.preventDefault(); b[Math.min(b.length - 1, i + 1)]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (i === 0) padRef.current?.focus(); else b[i - 1]?.focus(); }
    else if (e.key === "Home") { e.preventDefault(); b[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); b[b.length - 1]?.focus(); }
  };

  const heading = q
    ? `${filtered.length ? resultsLabel : emptyLabel} “${query.trim()}”`
    : shownMatches
      ? shownMatches.length ? `${resultsLabel} ${shownMatches.map((m) => `“${m}”`).join(" and ")}` : `${emptyLabel} that sketch`
      : title;
  const showClear = touring ? phase.clearAlpha : (strokes.length || query) ? 1 : 0;

  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 360, boxSizing: "border-box", padding: "18px 19px 0", background, fontFamily: font, display: "flex", flexDirection: "column", overflow: "hidden", WebkitFontSmoothing: "antialiased", WebkitTapHighlightColor: "transparent", ...style }}
    >
      <style>{`
.gp-${uid.replace(/:/g, "")} button:focus-visible{outline:2px solid ${accent};outline-offset:-2px}
.gp-${uid.replace(/:/g, "")} [data-pad]:focus{outline:none}
.gp-${uid.replace(/:/g, "")} [data-pad]:focus-visible{outline:2px solid ${accent};outline-offset:2px}
.gp-${uid.replace(/:/g, "")} [data-list]::-webkit-scrollbar{display:none}
@keyframes gp-caret{0%,49%{opacity:1}50%,100%{opacity:0}}
`}</style>
      <div className={`gp-${uid.replace(/:/g, "")}`} style={{ display: "contents" }}>
        <div
          ref={padRef}
          data-pad=""
          tabIndex={0}
          role="textbox"
          aria-label={`Drawing pad. ${caption} You can also type a sign, a name or a code.`}
          aria-describedby={`${uid}-h`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onPadKey}
          onFocus={() => setFocusPad(true)}
          onBlur={() => setFocusPad(false)}
          style={{ position: "relative", flex: "none", height: 164, borderRadius: 26, background: surface, touchAction: "none", cursor: "crosshair", userSelect: "none" }}
        >
          <canvas ref={hintCv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
          <canvas ref={inkCv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
          {query ? (
            <div aria-hidden style={{ position: "absolute", inset: "0 48px", display: "flex", alignItems: "center", justifyContent: "center", color: ink, fontSize: 40, fontWeight: 500, letterSpacing: -0.5, whiteSpace: "nowrap", overflow: "hidden" }}>
              {query}
              <span style={{ display: "inline-block", width: 2, height: 38, marginLeft: 3, background: accent, animation: focusPad && !reduced ? "gp-caret 1s step-end infinite" : "none", opacity: focusPad ? 1 : 0 }} />
            </div>
          ) : null}
          <div aria-hidden style={{ position: "absolute", left: 12, right: 12, bottom: 14, textAlign: "center", fontSize: 11.6, lineHeight: "14px", letterSpacing: 0.25, color: muted, opacity: phase.captionAlpha, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", pointerEvents: "none" }}>
            {caption}
          </div>
          <button
            type="button"
            aria-label="Clear the pad"
            tabIndex={showClear ? 0 : -1}
            onClick={clear}
            style={{ position: "absolute", top: 12, right: 12, width: 24, height: 24, padding: 0, border: 0, borderRadius: 12, background: clearColor, display: "grid", placeItems: "center", cursor: "pointer", opacity: showClear, pointerEvents: showClear ? "auto" : "none", transition: touring ? "none" : "opacity 120ms linear" }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M1.6 1.6l6.8 6.8M8.4 1.6L1.6 8.4" stroke={surface} strokeWidth="1.9" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div id={`${uid}-h`} role="status" style={{ flex: "none", margin: "25px 0 0", padding: "0 0 0 18px", height: 18, fontSize: 14.6, lineHeight: "18px", fontWeight: 600, color: muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {heading}
        </div>
        <div ref={listRef} data-list="" style={{ flex: "1 1 0", minHeight: 0, overflowY: "auto", margin: "9px -19px 0", padding: "0 19px", scrollbarWidth: "none" }}>
          {filtered.length ? (
            <div role="listbox" aria-label="Currencies" style={{ background: surface, borderRadius: 24, overflow: "hidden" }}>
              {filtered.map((it, i) => {
                const on = it.code === selected;
                return (
                  <button
                    key={it.code}
                    type="button"
                    data-row=""
                    role="option"
                    aria-selected={on}
                    onClick={() => choose(it)}
                    onKeyDown={(e) => onRowKey(e, i)}
                    style={{ position: "relative", display: "block", width: "100%", height: 61, padding: 0, margin: 0, border: 0, background: "transparent", textAlign: "left", cursor: "pointer", fontFamily: font, borderRadius: i === 0 ? "24px 24px 0 0" : i === filtered.length - 1 ? "0 0 24px 24px" : 0 }}
                  >
                    <span aria-hidden style={{ position: "absolute", left: 12, top: 0, width: 40, height: 61, display: "flex", alignItems: "center", justifyContent: "center", fontSize: it.symbol.length > 1 ? 13 : 21, fontWeight: 500, color: muted }}>{it.symbol}</span>
                    <span style={{ position: "absolute", left: 62, right: 56, top: 12.5, fontSize: 15.2, lineHeight: "19px", color: ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.name}</span>
                    <span style={{ position: "absolute", left: 62, top: 34, fontSize: 10.6, lineHeight: "13px", fontWeight: 500, letterSpacing: 0.2, color: muted }}>{it.code}</span>
                    {on ? (
                      <svg aria-hidden width="14" height="13" viewBox="0 0 14 13" style={{ position: "absolute", right: 28, top: 24 }}><path d="M1.2 7.2l4 4.3L12.8 1.2" fill="none" stroke={accent} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    ) : null}
                    {i < filtered.length - 1 ? <span aria-hidden style={{ position: "absolute", left: 62, right: 18, bottom: 0, height: 1, background: divider, transform: "scaleY(0.6)", transformOrigin: "bottom" }} /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div style={{ height: 18 }} />
        </div>
      </div>
    </div>
  );
}

export default GlyphPicker;
