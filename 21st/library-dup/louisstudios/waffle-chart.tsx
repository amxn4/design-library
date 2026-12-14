"use client";

// Waffle Chart by Louis Studios.
// 220 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react";

/*
  Waffle Chart, Louis Studios.

  A light stat card with a hundred-cell waffle chart, a legend with live percentages and a small
  segmented control that switches between data sets. Every cell is a particle with an identity:
  when the data changes, cells that keep their category glide to their new slot, and the cells a
  shrinking category gives up are handed, in reading order, to the categories that grow. Each cell
  takes on its new outline the moment you switch, then, staggered from the first slot to the last,
  shrinks, flies to its slot while it changes colour and shape, and settles back to full size.

  Hovering a legend row (or focusing it) fades every other category back; hovering a cell rings it
  and floats a tooltip with the share and the absolute value. The cells are drawn on a DPR-sharp 2D
  canvas; all text is real DOM text. One rAF loop drives every moving value, sleeps when the card is
  idle, and pauses offscreen and in hidden tabs.
*/

/** One series of the chart: a colour, a cell shape and a legend label. */
export interface WaffleCategory {
  /** Legend and tooltip label, for example "Wind and solar". */
  label: string;
  /** Fill colour of the category's cells and legend dot. */
  color: string;
  /** Cell shape: a rounded square, a circle, or a rounded square with an inner ring. */
  shape?: "square" | "circle" | "ring";
}

/** One data set, shown under its own tab. */
export interface WaffleDataset {
  /** Stable id, used by `value`, `defaultValue` and `onValueChange`. */
  id: string;
  /** Short tab label, for example "DE". Defaults to the id. */
  tab?: string;
  /** Name shown under the title, for example "Germany". */
  name: string;
  /** The absolute total the percentages refer to, for example 507. */
  total: number;
  /** Share of each category in percent, in the order of `categories`. Cells fill in that order and stop at 100. */
  values: number[];
}

/** Props for {@link WaffleChart}. */
export interface WaffleChartProps {
  /** Heading at the top left of the card. */
  title?: string;
  /** The series, in fill order. Each needs a label and a colour; the shape defaults to a rounded square. */
  categories?: WaffleCategory[];
  /** The data sets, one tab each. Values are percentages that should add up to about 100. */
  datasets?: WaffleDataset[];
  /** Unit written after every absolute number, in the subtitle and the tooltip. */
  unit?: string;
  /** Controlled selected data set id. Pair it with `onValueChange`. */
  value?: string;
  /** Data set shown first when uncontrolled. Defaults to the first one. */
  defaultValue?: string;
  /** Called with the data set id when a tab is chosen by click, tap or keyboard (and by autoplay). */
  onValueChange?: (id: string) => void;
  /** Controlled highlighted category index, or null for none. Overrides hover while it is a number. */
  highlight?: number | null;
  /** Called with the category index under the pointer or focus, or null when it leaves. */
  onHighlightChange?: (index: number | null) => void;
  /** Cycles through the tabs and sweeps the legend on its own, pausing while the pointer is on the card. */
  autoplay?: boolean;
  /** Seconds per autoplay cycle (all tabs plus one legend sweep). */
  cycle?: number;
  /** Delay between two neighbouring cells when they start to move, in milliseconds. */
  stagger?: number;
  /** Card width in pixels at its full layout. Narrower containers switch to a compact layout. */
  size?: number;
  /** Colour behind the card. Use "transparent" to place the card on your own background. */
  background?: string;
  /** Card surface colour. */
  cardColor?: string;
  /** Card border colour. */
  borderColor?: string;
  /** Main text colour: title, active tab, percentages and the hovered legend label. */
  textColor?: string;
  /** Secondary text colour: subtitle, idle tabs and the tooltip's absolute value. */
  mutedColor?: string;
  /** Colour of the tab track, the hovered legend row and the hover ring around a cell. */
  trackColor?: string;
  /** CSS font stack for every label. */
  font?: string;
  /** Extra class on the root element. */
  className?: string;
  /** Extra inline styles on the root element. */
  style?: React.CSSProperties;
}

const DEFAULT_CATEGORIES: WaffleCategory[] = [
  { label: "Wind and solar", color: "#0b63e5", shape: "square" },
  { label: "Hydro", color: "#78089a", shape: "square" },
  { label: "Nuclear", color: "#cf9104", shape: "circle" },
  { label: "Gas", color: "#0fa38a", shape: "ring" },
  { label: "Coal", color: "#939393", shape: "square" },
  { label: "Other", color: "#c8c8c8", shape: "circle" },
];

const DEFAULT_DATASETS: WaffleDataset[] = [
  { id: "de", tab: "DE", name: "Germany", total: 507, values: [43, 4, 1, 15, 26, 11] },
  { id: "fr", tab: "FR", name: "France", total: 494, values: [14, 12, 65, 6, 1, 3] },
  { id: "uk", tab: "UK", name: "United Kingdom", total: 285, values: [34, 2, 14, 35, 1, 14] },
  { id: "us", tab: "US", name: "United States", total: 4178, values: [14, 6, 19, 43, 16, 2] },
];

const DEFAULT_FONT = 'Inter, "Inter Variable", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/* ---------------------------------------------------------------------------------------------- */
/* geometry (CSS px at the full layout)                                                           */

const CARD_W = 488;
const PAD = 18;
const HEAD_H = 34;
const HEAD_GAP = 18;
const PITCH = 18;
const CELL = 16;
const GRID = PITCH * 9 + CELL; // 178
const ROW_H = 29;
const N = 100;

/* motion */
const MORPH_MS = 140; // colour and shape change once a cell starts to move
const HOP_DOWN = 0.28; // s to shrink
const HOP_HOLD = 0.33; // s after the start when it grows back
const HOP_UP = 0.24; // s to grow back
const LEAD_MS = 40; // the first cells move this much sooner than the stagger alone says
const RING_MS = 40; // outline switch at the moment of the change
const DIM_MS = 70;
const COUNT_MS = 500;
const HOP_MIN = 0.58; // smallest scale while a cell flies
const SPRING_W = 13; // rad/s
const SPRING_Z = 0.8;

type RGB = [number, number, number];

function hexToRgb(c: string): RGB {
  const s = c.trim();
  if (s[0] === "#") {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);
    if (p.length >= 3) return [p[0], p[1], p[2]];
  }
  const hm = s.match(/hsla?\(([^)]+)\)/i);
  if (hm) {
    const p = hm[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);
    const hh = (((p[0] % 360) + 360) % 360) / 360, ss = p[1] / 100, ll = p[2] / 100;
    const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss, pp = 2 * ll - q;
    const f = (t: number) => {
      t = (t + 1) % 1;
      if (t < 1 / 6) return pp + (q - pp) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return pp + (q - pp) * (2 / 3 - t) * 6;
      return pp;
    };
    return [f(hh + 1 / 3) * 255, f(hh) * 255, f(hh - 1 / 3) * 255];
  }
  return [128, 128, 128];
}
/** Lighter tint of a colour that keeps its hue and saturation (HSL lightness pushed toward 1). */
function lighten(c: RGB, k: number): RGB {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, sat = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  const L = l + (1 - l) * k;
  const q = L < 0.5 ? L * (1 + sat) : L + sat - L * sat, p = 2 * L - q;
  const f = (t: number) => {
    t = (t + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${+a.toFixed(4)})`;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const easeOutCubic = (x: number) => { x = clamp01(x); return 1 - (1 - x) * (1 - x) * (1 - x); };
const easeInOutSine = (x: number) => -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;

/** Under-damped spring from 0 to 1, starting at rest. */
function spring(t: number) {
  if (t <= 0) return 0;
  const wd = SPRING_W * Math.sqrt(1 - SPRING_Z * SPRING_Z);
  const e = Math.exp(-SPRING_Z * SPRING_W * t);
  const v = 1 - e * (Math.cos(wd * t) + (SPRING_Z / Math.sqrt(1 - SPRING_Z * SPRING_Z)) * Math.sin(wd * t));
  return t > 1.2 ? 1 : v;
}

/** Cell counts per category: filled in order, capped at 100, any shortfall goes to the last one. */
function allocate(values: number[], n: number): number[] {
  const out: number[] = [];
  let used = 0;
  for (let i = 0; i < n; i++) {
    const v = Math.max(0, Math.round(values[i] || 0));
    const take = Math.min(v, N - used);
    out.push(take);
    used += take;
  }
  if (used < N && n > 0) out[n - 1] += N - used;
  return out;
}

const slotXY = (slot: number) => ({ x: Math.floor(slot / 10), y: 9 - (slot % 10) });

interface Particle {
  cat: number;
  k: number; // rank inside its category
  slot: number;
  fx: number; fy: number; tx: number; ty: number; // grid units
  ts: number; // move start (ms)
  hop: boolean;
  hop0: number; // shrink amount when the hop started (for interrupted hops)
  c0: RGB; c1: RGB; q0: number; q1: number; ms: number; // colour + roundness morph
  r0: number; r1: number; rs: number; // ring
  rc0: RGB; rc1: RGB; // ring colour
}

interface CatLook { rgb: RGB; round: number; ring: number }

function catLook(c: WaffleCategory | undefined): CatLook {
  const rgb = hexToRgb(c ? c.color : "#999999");
  const sh = c && c.shape ? c.shape : "square";
  return { rgb, round: sh === "circle" ? 1 : 0, ring: sh === "ring" ? 1 : 0 };
}

class Engine {
  parts: Particle[] = [];
  counts: number[] = [];
  looks: CatLook[] = [];
  stagger = 3;
  instant = false;

  init(counts: number[], looks: CatLook[], t: number) {
    this.looks = looks;
    this.counts = counts.slice();
    this.parts = [];
    let slot = 0;
    for (let c = 0; c < counts.length; c++) {
      for (let k = 0; k < counts[c]; k++, slot++) {
        const p = slotXY(slot), L = looks[c];
        this.parts.push({ cat: c, k, slot, fx: p.x, fy: p.y, tx: p.x, ty: p.y, ts: t - 5000, hop: false, hop0: 0, c0: L.rgb, c1: L.rgb, q0: L.round, q1: L.round, ms: t - 5000, r0: L.ring, r1: L.ring, rs: t - 5000, rc0: L.rgb, rc1: L.rgb });
      }
    }
  }

  /** Current visual state of one particle. */
  state(p: Particle, t: number) {
    const dt = (t - p.ts) / 1000;
    const m = spring(dt);
    const x = p.fx + (p.tx - p.fx) * m;
    const y = p.fy + (p.ty - p.fy) * m;
    const mm = smooth((t - p.ms) / MORPH_MS);
    const col = mix(p.c0, p.c1, mm);
    const q = p.q0 + (p.q1 - p.q0) * mm;
    const rr = clamp01((t - p.rs) / RING_MS);
    const ring = p.r0 + (p.r1 - p.r0) * rr;
    const rc = mix(p.rc0, p.rc1, rr);
    let shrink = 0;
    if (p.hop && dt > -0.0001) {
      const down = easeInOutSine(dt / HOP_DOWN);
      const s0 = p.hop0 + (1 - p.hop0) * down;
      const up = easeInOutSine((dt - HOP_HOLD) / HOP_UP);
      shrink = s0 * (1 - up);
    } else if (p.hop) shrink = p.hop0;
    const scale = 1 - (1 - HOP_MIN) * shrink;
    return { x, y, col, q, ring, rc, scale, shrink };
  }

  busy(t: number) {
    for (const p of this.parts) {
      if (t - p.ts < 1300 || t - p.ms < MORPH_MS + 20 || t - p.rs < RING_MS + 20) return true;
    }
    return false;
  }

  retarget(counts: number[], looks: CatLook[], t: number) {
    this.looks = looks;
    const nc = counts.length;
    // freeze current visuals as the new starting point
    for (const p of this.parts) {
      const s = this.state(p, t);
      const moving = t < p.ts + 1300;
      p.fx = s.x; p.fy = s.y; p.c0 = s.col; p.q0 = s.q; p.r0 = s.ring; p.rc0 = s.rc;
      p.hop0 = moving ? s.shrink : 0;
      if (!moving) p.hop = false;
    }
    const starts: number[] = [];
    let acc = 0;
    for (let c = 0; c < nc; c++) { starts.push(acc); acc += counts[c]; }
    const byCat: Particle[][] = Array.from({ length: Math.max(nc, this.counts.length) }, () => []);
    for (const p of this.parts) (byCat[p.cat] || (byCat[p.cat] = [])).push(p);
    const freed: Particle[] = [];
    const open: { cat: number; k: number; slot: number }[] = [];
    for (let c = 0; c < byCat.length; c++) {
      const list = byCat[c].sort((a, b) => a.k - b.k);
      const keep = c < nc ? Math.min(list.length, counts[c]) : 0;
      for (let i = 0; i < list.length; i++) {
        if (i < keep) this.assign(list[i], c, i, starts[c] + i, t, false);
        else freed.push(list[i]);
      }
      if (c < nc) for (let k = list.length; k < counts[c]; k++) open.push({ cat: c, k, slot: starts[c] + k });
    }
    // a freed cell whose own slot opens up for another category stays put and changes in place;
    // the rest are handed out in reading order
    const bySlot = new Map<number, { cat: number; k: number; slot: number }>();
    for (const o of open) bySlot.set(o.slot, o);
    const rest: Particle[] = [];
    for (const p of freed) {
      const o = bySlot.get(p.slot);
      if (o && Math.abs(p.fx - slotXY(p.slot).x) < 0.5 && Math.abs(p.fy - slotXY(p.slot).y) < 0.5) { bySlot.delete(p.slot); this.assign(p, o.cat, o.k, o.slot, t, true); }
      else rest.push(p);
    }
    const left = [...bySlot.values()].sort((a, b) => a.slot - b.slot);
    rest.sort((a, b) => a.slot - b.slot);
    for (let i = 0; i < rest.length && i < left.length; i++) this.assign(rest[i], left[i].cat, left[i].k, left[i].slot, t, true);
    this.counts = counts.slice();
  }

  assign(p: Particle, cat: number, k: number, slot: number, t: number, recycled: boolean) {
    const L = this.looks[cat];
    const moved = slot !== p.slot || recycled || p.cat !== cat;
    const look = p.cat !== cat || recycled;
    const xy = slotXY(slot);
    p.k = k;
    if (!moved && Math.abs(p.fx - xy.x) < 1e-3 && Math.abs(p.fy - xy.y) < 1e-3) {
      // stays: keep whatever motion it had, but make sure it ends on its own look
      p.tx = xy.x; p.ty = xy.y;
      if (p.hop) { p.ts = t; }
      p.c1 = L.rgb; p.q1 = L.round; p.r1 = L.ring; p.rc1 = L.rgb;
      p.ms = Math.min(p.ms, t); p.rs = t;
      p.cat = cat; p.slot = slot;
      return;
    }
    const start = this.instant ? t - 5000 : t + Math.max(0, this.stagger * slot - LEAD_MS);
    p.tx = xy.x; p.ty = xy.y; p.ts = start;
    p.hop = !this.instant;
    if (look || p.c1 !== L.rgb) { p.c1 = L.rgb; p.q1 = L.round; p.ms = start; }
    p.r1 = L.ring; p.rc1 = L.rgb; p.rs = this.instant ? t - 5000 : t;
    p.cat = cat; p.slot = slot;
  }
}

/* ---------------------------------------------------------------------------------------------- */

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function usePrefersReducedMotion() {
  const [r, setR] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(mq.matches);
    on();
    mq.addEventListener ? mq.addEventListener("change", on) : mq.addListener(on);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", on) : mq.removeListener(on); };
  }, []);
  return r;
}

function LegendDot({ cat, size }: { cat: WaffleCategory; size: number }) {
  const sh = cat.shape || "square";
  const rgb = hexToRgb(cat.color);
  if (sh === "ring") {
    return (
      <span aria-hidden style={{ position: "relative", width: size, height: size, flex: "none", borderRadius: size * 0.25, background: cat.color, boxShadow: `inset 0 0 0 ${size * 0.11}px ${css(mix(rgb, [0, 0, 0], 0.18))}` }}>
        <span style={{ position: "absolute", inset: size * 0.2, borderRadius: size * 0.12, boxShadow: `0 0 0 ${size * 0.11}px ${css(lighten(rgb, 0.52))}` }} />
      </span>
    );
  }
  return <span aria-hidden style={{ width: size, height: size, flex: "none", borderRadius: sh === "circle" ? "50%" : size * 0.25, background: cat.color }} />;
}

/**
 * A light waffle chart card: one hundred cells, a legend with live percentages and tabs that morph
 * the cells from one data set to the next.
 */
export function WaffleChart({
  title = "Electricity generation, 2023",
  categories = DEFAULT_CATEGORIES,
  datasets = DEFAULT_DATASETS,
  unit = "TWh",
  value,
  defaultValue,
  onValueChange,
  highlight,
  onHighlightChange,
  autoplay = false,
  cycle = 10,
  stagger = 3.3,
  size = CARD_W,
  background = "transparent",
  cardColor = "#ffffff",
  borderColor = "#ececec",
  textColor = "#0a0a0a",
  mutedColor = "#737373",
  trackColor = "#f3f3f3",
  font = DEFAULT_FONT,
  className,
  style,
}: WaffleChartProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = usePrefersReducedMotion();
  const sets = datasets.length ? datasets : DEFAULT_DATASETS;
  const cats = categories.length ? categories : DEFAULT_CATEGORIES;

  const firstId = defaultValue && sets.some((d) => d.id === defaultValue) ? defaultValue : sets[0].id;
  const [uncontrolled, setUncontrolled] = React.useState(firstId);
  const setsKey = sets.map((d) => d.id).join("|");
  const setsRef = React.useRef(sets);
  setsRef.current = sets;
  const activeId = value !== undefined && sets.some((d) => d.id === value) ? value : uncontrolled;
  const active = sets.find((d) => d.id === activeId) || sets[0];
  const activeIndex = Math.max(0, sets.indexOf(active));

  const [hoverCat, setHoverCat] = React.useState<number | null>(null);
  const [autoCat, setAutoCat] = React.useState<number | null>(null);
  const hl = typeof highlight === "number" ? highlight : hoverCat !== null ? hoverCat : autoCat;

  // layout
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = React.useState<number>(0);
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const on = () => setBoxW(el.clientWidth);
    on();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const s = Math.max(1, size / CARD_W);
  const full = CARD_W * s;
  const compact = boxW > 0 && boxW < full + 16;
  const cardW = compact ? Math.max(280, boxW - 16) : full;
  const innerW = cardW - 2 - PAD * 2 * s;
  // in compact mode the grid shrinks so the legend still fits beside it
  const legendMin = 150;
  const gridPx = compact ? Math.max(120, Math.min(GRID * s, innerW - legendMin - 12)) : GRID * s;
  const pitch = gridPx / (9 + CELL / PITCH);
  const cellPx = pitch * (CELL / PITCH);
  const gap = compact ? 12 : HEAD_GAP * s;
  const legendW = innerW - gridPx - gap;

  // engine
  const engine = React.useRef<Engine | null>(null);
  const looksKey = cats.map((c) => `${c.color}/${c.shape || "square"}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const looks = React.useMemo(() => cats.map(catLook), [looksKey]);
  const counts = React.useMemo(() => allocate(active.values, cats.length), [active, cats.length]);
  const countsKey = counts.join(",");
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  if (!engine.current) {
    engine.current = new Engine();
    engine.current.init(counts, looks, now());
  }
  engine.current.stagger = stagger;
  engine.current.instant = reduced;

  // animated values driven from the loop
  const live = React.useRef({
    pct: active.values.slice() as number[],
    pctFrom: active.values.slice() as number[],
    pctTo: active.values.slice() as number[],
    pctStart: -1e9,
    dim: cats.map(() => 0) as number[],
    dimFrom: cats.map(() => 0) as number[],
    dimTo: cats.map(() => 0) as number[],
    dimStart: -1e9,
    hoverSlot: -1,
    ringSlot: -1,
    ringAmt: 0,
    ringFrom: 0,
    ringStart: -1e9,
    tipX: 0, tipY: 0, tipTX: 0, tipTY: 0, tipCX: 0, tipGL: 0, tipOn: 0, tipFrom: 0, tipTo: 0, tipStart: -1e9, tipPlaced: false, tipLast: 0,
    pillX: 0, pillFrom: 0, pillTo: 0, pillStart: -1e9,
    rowOn: cats.map(() => 0) as number[], rowFrom: cats.map(() => 0) as number[], rowTo: cats.map(() => 0) as number[], rowStart: -1e9,
    last: 0,
  });

  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pctRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const rowRefs = React.useRef<(HTMLLIElement | null)[]>([]);
  const pillRef = React.useRef<HTMLDivElement>(null);
  const tipRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const kick = React.useRef<() => void>(() => {});

  // data change: retarget the particles and the counters
  const prevKey = React.useRef(countsKey);
  const prevLooks = React.useRef(looks);
  React.useEffect(() => {
    const t = now();
    const L = live.current;
    if (prevKey.current !== countsKey || prevLooks.current !== looks) {
      engine.current!.retarget(counts, looks, t);
      prevKey.current = countsKey;
      prevLooks.current = looks;
    }
    const cur = L.pct.slice();
    L.pctFrom = cats.map((_, i) => (cur[i] !== undefined ? cur[i] : 0));
    L.pctTo = cats.map((_, i) => active.values[i] || 0);
    L.pctStart = reduced ? t - COUNT_MS : t;
    kick.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countsKey, looks, activeId]);

  // highlight change: dim the others
  React.useEffect(() => {
    const t = now();
    const L = live.current;
    const k = smooth((t - L.dimStart) / DIM_MS);
    L.dimFrom = cats.map((_, i) => (L.dimFrom[i] ?? 0) + ((L.dimTo[i] ?? 0) - (L.dimFrom[i] ?? 0)) * k);
    L.dimTo = cats.map((_, i) => (hl === null || hl === i ? 0 : 1));
    L.dimStart = reduced ? t - DIM_MS : t;
    const kr = smooth((t - L.rowStart) / DIM_MS);
    L.rowFrom = cats.map((_, i) => (L.rowFrom[i] ?? 0) + ((L.rowTo[i] ?? 0) - (L.rowFrom[i] ?? 0)) * kr);
    L.rowTo = cats.map((_, i) => (hl === i ? 1 : 0));
    L.rowStart = L.dimStart;
    kick.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hl, cats.length]);

  // tab pill
  React.useEffect(() => {
    const L = live.current;
    const b = tabRefs.current[activeIndex];
    if (!b) return;
    const x = b.offsetLeft;
    const t = now();
    if (L.last === 0) { L.pillX = x; L.pillFrom = x; L.pillTo = x; L.pillStart = -1e9; }
    else { L.pillFrom = L.pillX; L.pillTo = x; L.pillStart = reduced ? t - 1000 : t; }
    kick.current();
  }, [activeIndex, cardW, reduced]);

  // the loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let visible = true;
    let onscreen = true;
    let dpr = 1;
    const L = live.current;
    const E = engine.current!;

    const size = () => {
      dpr = Math.min(3, window.devicePixelRatio || 1);
      const w = Math.round(gridPx * dpr);
      if (canvas.width !== w || canvas.height !== w) { canvas.width = w; canvas.height = w; }
    };
    size();

    const ink = hexToRgb(textColor);
    const card = hexToRgb(cardColor);

    const draw = (t: number) => {
      size();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dk = clamp01((t - L.dimStart) / DIM_MS);
      const dims = L.dimTo.map((to, i) => (L.dimFrom[i] ?? 0) + (to - (L.dimFrom[i] ?? 0)) * smooth(dk));
      // hovered ring
      const rk = clamp01((t - L.ringStart) / 90);
      const ringAmt = L.ringFrom + ((L.hoverSlot >= 0 ? 1 : 0) - L.ringFrom) * smooth(rk);
      L.ringAmt = ringAmt;
      // draw still cells first, flying ones on top
      const list = E.parts.map((p) => ({ p, st: E.state(p, t) }));
      list.sort((a, b) => a.st.shrink - b.st.shrink);
      for (const { p, st } of list) {
        const dim = dims[p.cat] ?? 0;
        const hov = p.slot === L.ringSlot && ringAmt > 0 ? ringAmt : 0;
        const sc = st.scale * (1 - 0.1 * hov);
        const w = cellPx * sc;
        const cx = (st.x + 0.5 * (CELL / PITCH)) * pitch;
        const cy = (st.y + 0.5 * (CELL / PITCH)) * pitch;
        const x = cx - w / 2, y = cy - w / 2;
        const rad = w * (0.26 + (0.5 - 0.26) * st.q);
        const alpha = (1 - 0.73 * dim) * (st.shrink > 0 ? 1 - 0.12 * st.shrink : 1);
        ctx.globalAlpha = alpha;
        roundRect(ctx, x, y, w, w, rad);
        ctx.fillStyle = css(st.col);
        ctx.fill();
        // soft darker edge, and the ring category's outline
        const lw = Math.max(0.6, 1 * (w / CELL));
        const edge = mix(mix(st.col, [0, 0, 0], 0.2), mix(st.rc, [0, 0, 0], 0.25), st.ring);
        roundRect(ctx, x + lw / 2, y + lw / 2, w - lw, w - lw, rad - lw / 2);
        ctx.strokeStyle = css(edge, 0.7 + 0.3 * st.ring);
        ctx.lineWidth = lw;
        ctx.stroke();
        if (st.ring > 0.001) {
          const ins = w * 0.155;
          const rw = Math.max(0.7, w * 0.07);
          roundRect(ctx, x + ins, y + ins, w - ins * 2, w - ins * 2, Math.max(0.4, rad - ins * 1.25));
          ctx.strokeStyle = css(lighten(st.rc, 0.52), st.ring);
          ctx.lineWidth = rw;
          ctx.stroke();
        }
        if (hov > 0) {
          ctx.globalAlpha = hov;
          const o = cellPx * 0.5 + 1.6;
          roundRect(ctx, cx - o, cy - o, o * 2, o * 2, cellPx * (0.26 + 0.24 * st.q) + 1.6);
          ctx.strokeStyle = css(mix(ink, card, 0.45));
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // legend numbers
      const pk = easeOutCubic((t - L.pctStart) / COUNT_MS);
      for (let i = 0; i < cats.length; i++) {
        const v = (L.pctFrom[i] ?? 0) + ((L.pctTo[i] ?? 0) - (L.pctFrom[i] ?? 0)) * pk;
        L.pct[i] = v;
        const el = pctRefs.current[i];
        const txt = `${Math.round(v)}%`;
        if (el && el.textContent !== txt) el.textContent = txt;
      }
      // legend rows
      const rk2 = smooth(clamp01((t - L.rowStart) / DIM_MS));
      for (let i = 0; i < cats.length; i++) {
        const row = rowRefs.current[i];
        if (!row) continue;
        const on = (L.rowFrom[i] ?? 0) + ((L.rowTo[i] ?? 0) - (L.rowFrom[i] ?? 0)) * rk2;
        const dim = dims[i] ?? 0;
        row.style.backgroundColor = css(hexToRgb(trackColor), on);
        const dot = row.children[0] as HTMLElement | undefined;
        const lab = row.children[1] as HTMLElement | undefined;
        const pc = row.children[2] as HTMLElement | undefined;
        if (dot) dot.style.opacity = String(1 - 0.55 * dim);
        if (lab) lab.style.color = css(mix(mix(ink, card, 0.28), ink, on), 1 - 0.5 * dim);
        if (pc) pc.style.opacity = String(1 - 0.45 * dim);
      }
      // tab pill
      const pill = pillRef.current;
      if (pill) {
        const pt = (t - L.pillStart) / 1000;
        const w = 22;
        const k = pt <= 0 ? 0 : pt > 0.6 ? 1 : 1 - (1 + w * pt) * Math.exp(-w * pt);
        L.pillX = L.pillFrom + (L.pillTo - L.pillFrom) * k;
        pill.style.transform = `translateX(${L.pillX.toFixed(2)}px)`;
      }
      // tooltip
      const tip = tipRef.current;
      if (tip) {
        const tk = smooth((t - L.tipStart) / (L.tipTo > L.tipFrom ? 110 : 70));
        const on = L.tipFrom + (L.tipTo - L.tipFrom) * tk;
        L.tipOn = on;
        const dt = Math.min(0.05, Math.max(0, (t - L.tipLast) / 1000 || 0));
        L.tipLast = t;
        if (!L.tipPlaced) { L.tipX = L.tipTX; L.tipY = L.tipTY; L.tipPlaced = true; }
        else {
          const a = reduced ? 1 : 1 - Math.exp(-dt * 16);
          L.tipX += (L.tipTX - L.tipX) * a;
          L.tipY += (L.tipTY - L.tipY) * a;
        }
        tip.style.opacity = on.toFixed(3);
        tip.style.visibility = on > 0.001 ? "visible" : "hidden";
        tip.style.transform = `translate(${L.tipX.toFixed(2)}px, ${L.tipY.toFixed(2)}px) translate(-50%, -100%)`;
      }
    };

    const tick = () => {
      raf = 0;
      const t = now();
      draw(t);
      L.last = t;
      const pillMoving = t - L.pillStart < 700;
      const tipMoving = Math.abs(L.tipTX - L.tipX) + Math.abs(L.tipTY - L.tipY) > 0.05 || t - L.tipStart < 140;
      const busy = E.busy(t) || t - L.pctStart < COUNT_MS + 30 || t - L.dimStart < DIM_MS + 30 || t - L.ringStart < 120 || pillMoving || tipMoving || autoRef.current;
      if (busy && visible && onscreen) raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible && onscreen) raf = requestAnimationFrame(tick); };
    kick.current = start;
    draw(now());
    start();

    const onVis = () => { visible = document.visibilityState !== "hidden"; if (visible) start(); };
    document.addEventListener("visibilitychange", onVis);
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((es) => { onscreen = es.some((e) => e.isIntersecting); if (onscreen) start(); });
      io.observe(root);
    }
    const mq = window.matchMedia ? window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`) : null;
    const onDpr = () => { draw(now()); };
    mq && mq.addEventListener && mq.addEventListener("change", onDpr);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      kick.current = () => {};
      document.removeEventListener("visibilitychange", onVis);
      io && io.disconnect();
      mq && mq.removeEventListener && mq.removeEventListener("change", onDpr);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridPx, pitch, cellPx, textColor, cardColor, mutedColor, trackColor, cats.length, reduced]);

  // choosing a tab
  const choose = React.useCallback((id: string) => {
    if (id === activeId) return;
    if (value === undefined) setUncontrolled(id);
    onValueChange && onValueChange(id);
  }, [activeId, value, onValueChange]);

  const chooseRef = React.useRef(choose);
  chooseRef.current = choose;

  const setHL = React.useCallback((i: number | null) => {
    setHoverCat((prev) => {
      if (prev !== i) onHighlightChange && onHighlightChange(i);
      return i;
    });
  }, [onHighlightChange]);

  // pointer over the grid
  const gridRef = React.useRef<HTMLDivElement>(null);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [tipCat, setTipCat] = React.useState<number | null>(null);
  const showTip = (on: boolean) => {
    const L = live.current;
    const t = now();
    const target = on ? 1 : 0;
    if (L.tipTo === target) return;
    if (on && L.tipOn < 0.02) L.tipPlaced = false;
    L.tipFrom = L.tipOn; L.tipTo = target; L.tipStart = reduced ? t - 200 : t;
    kick.current();
  };
  const onGridMove = (e: React.PointerEvent) => {
    const g = gridRef.current, c = cardRef.current;
    if (!g || !c) return;
    const r = g.getBoundingClientRect();
    const rc = c.getBoundingClientRect();
    const gx = (e.clientX - r.left) / (r.width / gridPx);
    const gy = (e.clientY - r.top) / (r.height / gridPx);
    const col = Math.floor(gx / pitch), row = Math.floor(gy / pitch);
    const inCell = col >= 0 && col < 10 && row >= 0 && row < 10 && gx - col * pitch <= cellPx && gy - row * pitch <= cellPx;
    const L = live.current;
    const t = now();
    if (inCell) {
      const slot = col * 10 + (9 - row);
      const p = engine.current!.parts.find((q) => q.slot === slot);
      const cat = p ? p.cat : null;
      if (slot !== L.hoverSlot) {
        const was = L.ringAmt;
        L.ringFrom = L.hoverSlot >= 0 ? 0 : was;
        L.hoverSlot = slot; L.ringSlot = slot; L.ringStart = reduced ? t - 200 : t;
      }
      setHL(cat);
      setTipCat(cat);
      // the tooltip floats centred over the hovered cell and slides from cell to cell
      const sx = rc.width / cardW;
      const gl = (r.left - rc.left) / sx, gt = (r.top - rc.top) / sx;
      L.tipCX = gl + col * pitch + cellPx / 2;
      L.tipTY = gt + row * pitch - 9 * s;
      L.tipGL = gl;
      placeTip();
      showTip(true);
    } else {
      leaveGrid();
    }
    kick.current();
  };
  const placeTip = () => {
    const L = live.current;
    const tw = tipRef.current ? tipRef.current.offsetWidth : 120;
    const minX = L.tipGL + tw / 2, maxX = cardW - PAD * s - 1 - tw / 2;
    L.tipTX = Math.min(maxX, Math.max(minX, L.tipCX));
  };
  React.useLayoutEffect(() => { placeTip(); });
  const leaveGrid = () => {
    const L = live.current;
    if (L.hoverSlot >= 0) { L.ringFrom = L.ringAmt; L.hoverSlot = -1; L.ringStart = reduced ? now() - 200 : now(); }
    showTip(false);
    setHL(null);
  };

  // autoplay: walk the tabs, then sweep the legend on the first tab, then rest; the cycle ends in
  // the state it starts in, so it loops without a seam
  const autoRef = React.useRef(false);
  const pausedRef = React.useRef(false);
  React.useEffect(() => {
    autoRef.current = !!autoplay && !reduced;
    if (!autoplay || reduced) { setAutoCat(null); return; }
    let id = 0;
    const t0 = now();
    const step = () => {
      const sets = setsRef.current;
      const n = sets.length;
      id = requestAnimationFrame(step);
      if (pausedRef.current) return;
      const u = ((now() - t0) % (cycle * 1000)) / (cycle * 1000);
      let want = sets[0].id;
      let cat: number | null = null;
      const tabEnd = 0.56;
      if (u < tabEnd) {
        const k = Math.floor(((u - 0.04) / (tabEnd - 0.04)) * n);
        want = sets[Math.max(0, Math.min(n, k + 1)) % n].id;
        if (u < 0.04) want = sets[0].id;
      } else if (u < 0.92) {
        const k = Math.floor(((u - 0.6) / 0.32) * cats.length);
        cat = u >= 0.6 && k < cats.length ? k : null;
      }
      if (want !== activeRef.current) chooseRef.current(want);
      setAutoCat((prev) => (prev === cat ? prev : cat));
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, reduced, cycle, setsKey, cats.length]);
  const activeRef = React.useRef(activeId);
  activeRef.current = activeId;

  // keyboard on tabs
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let j = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % sets.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + sets.length) % sets.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = sets.length - 1;
    if (j < 0) return;
    e.preventDefault();
    choose(sets[j].id);
    tabRefs.current[j] && tabRefs.current[j]!.focus();
  };

  const tipC = tipCat !== null ? cats[tipCat] : null;
  const tipV = tipCat !== null ? active.values[tipCat] || 0 : 0;

  const ink = textColor;
  const fs = (px: number) => px * s;
  const tabW = 31.5 * s;
  const tabGap = 3.8 * s;
  const tabPad = 4 * s;
  const tabPadX = 3.5 * s;

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 360, display: "flex", alignItems: "center", justifyContent: "center", background, fontFamily: font, ...style }}
      onPointerEnter={() => { pausedRef.current = true; }}
      onPointerLeave={() => { pausedRef.current = false; leaveGrid(); }}
    >
      <style>{`
.ls-wc-${uid} button:focus{outline:none}
.ls-wc-${uid} button:focus-visible{outline:2px solid ${ink};outline-offset:1px}
.ls-wc-${uid} li:focus{outline:none}
.ls-wc-${uid} li:focus-visible{outline:2px solid ${ink};outline-offset:-2px}
`}</style>
      <div
        ref={cardRef}
        className={`ls-wc-${uid}`}
        style={{ position: "relative", boxSizing: "border-box", width: cardW, flex: "none", background: cardColor, border: `1px solid ${borderColor}`, borderRadius: 22 * s, padding: `${PAD * s}px ${PAD * s}px ${(PAD - 1) * s}px`, boxShadow: "0 1px 2px rgba(0,0,0,0.035), 0 6px 16px rgba(0,0,0,0.025)", color: ink, WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale", userSelect: "none", WebkitTapHighlightColor: "transparent" }}
      >
        <div style={{ display: "flex", flexWrap: compact ? "wrap" : "nowrap", alignItems: "flex-start", justifyContent: "space-between", gap: 8 * s, minHeight: HEAD_H * s }}>
          <div style={{ marginTop: -1.5 * s, minWidth: 0 }}>
            <div style={{ fontSize: fs(11), lineHeight: `${fs(14)}px`, fontWeight: 500, letterSpacing: "-0.005em", color: ink, whiteSpace: "nowrap" }}>{title}</div>
            <div style={{ fontSize: fs(11), lineHeight: `${fs(14)}px`, fontWeight: 400, letterSpacing: "-0.02em", color: mutedColor, whiteSpace: "nowrap", marginTop: 2 * s }}>
              {`${active.name}, ${fmt(active.total)} ${unit}`}
            </div>
          </div>
          <div
            role="tablist"
            aria-label={title}
            style={{ position: "relative", display: "flex", gap: tabGap, padding: `${tabPad}px ${tabPadX}px`, boxSizing: "border-box", height: 33 * s, borderRadius: 13 * s, background: css(mix(hexToRgb(trackColor), hexToRgb(cardColor), 0.55)), boxShadow: `inset 0 0 0 1px ${css(mix(hexToRgb(trackColor), hexToRgb(textColor), 0.03))}`, flex: "none" }}
          >
            <div ref={pillRef} aria-hidden style={{ position: "absolute", left: 0, top: tabPad, width: tabW, height: 33 * s - tabPad * 2, borderRadius: 10 * s, background: cardColor, boxShadow: "0 1px 2px rgba(0,0,0,0.07), 0 0 0 0.5px rgba(0,0,0,0.04)", willChange: "transform" }} />
            {sets.map((d, i) => {
              const on = d.id === activeId;
              return (
                <button
                  key={d.id}
                  ref={(el) => { tabRefs.current[i] = el; }}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => choose(d.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`ls-wc-tab`}
                  style={{ position: "relative", width: tabW, height: "100%", padding: 0, margin: 0, border: 0, borderRadius: 9 * s, background: "transparent", cursor: "pointer", fontFamily: font, fontSize: fs(11), fontWeight: 500, letterSpacing: "-0.01em", color: on ? ink : mutedColor, transition: "color 120ms" }}
                  onPointerEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = ink; }}
                  onPointerLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = d.id === activeRef.current ? ink : mutedColor; }}
                >
                  {d.tab || d.id}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", gap, marginTop: HEAD_GAP * s }}>
          <div
            ref={gridRef}
            role="img"
            aria-label={`${title}, ${active.name}: ${cats.map((c, i) => `${c.label} ${Math.round(active.values[i] || 0)}%`).join(", ")}`}
            style={{ position: "relative", width: gridPx, height: gridPx, flex: "none", cursor: "default", touchAction: "pan-y" }}
            onPointerMove={onGridMove}
            onPointerDown={onGridMove}
            onPointerLeave={() => leaveGrid()}
          >
            <canvas ref={canvasRef} aria-hidden style={{ position: "absolute", inset: 0, width: gridPx, height: gridPx, display: "block" }} />
          </div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, width: legendW, flex: "none" }} aria-label="Legend">
            {cats.map((c, i) => (
              <li
                key={i}
                ref={(el) => { rowRefs.current[i] = el; }}
                tabIndex={0}
                onPointerEnter={() => setHL(i)}
                onPointerLeave={() => setHL(null)}
                onFocus={() => setHL(i)}
                onBlur={() => setHL(null)}
                style={{ display: "flex", alignItems: "center", height: ROW_H * s, padding: `0 ${9 * s}px 0 ${8 * s}px`, boxSizing: "border-box", borderRadius: 9 * s, cursor: "default", fontSize: fs(11) }}
              >
                <LegendDot cat={c} size={8 * s} />
                <span style={{ marginLeft: 6 * s, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "-0.015em", color: css(mix(hexToRgb(textColor), hexToRgb(cardColor), 0.28)) }}>{c.label}</span>
                <span ref={(el) => { pctRefs.current[i] = el; }} style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500, fontSize: fs(12), color: ink, marginLeft: 8 * s }}>{`${Math.round(active.values[i] || 0)}%`}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={tipRef}
          aria-hidden
          style={{ position: "absolute", left: 0, top: 0, visibility: "hidden", opacity: 0, pointerEvents: "none", zIndex: 2, boxSizing: "border-box", padding: `${6.5 * s}px ${9 * s}px ${4.5 * s}px ${9 * s}px`, minWidth: 110 * s, borderRadius: 9 * s, background: cardColor, border: `1px solid ${css(mix(hexToRgb(borderColor), hexToRgb(textColor), 0.02))}`, boxShadow: "0 6px 16px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)", whiteSpace: "nowrap", willChange: "transform, opacity" }}
        >
          {tipC && (
            <>
              <div style={{ display: "flex", alignItems: "center", fontSize: fs(11.5), lineHeight: `${fs(14)}px` }}>
                <LegendDot cat={tipC} size={8 * s} />
                <span style={{ marginLeft: 6 * s, color: css(mix(hexToRgb(textColor), hexToRgb(cardColor), 0.28)) }}>{tipC.label}</span>
                <span style={{ marginLeft: 18 * s, marginRight: 0, flex: 1, textAlign: "right", fontWeight: 600, fontSize: fs(12), color: ink }}>{`${Math.round(tipV)}%`}</span>
              </div>
              <div style={{ fontSize: fs(11), lineHeight: `${fs(14)}px`, color: mutedColor, marginLeft: 14 * s, marginTop: 0 }}>{`${fmt((active.total * tipV) / 100)} ${unit}`}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default WaffleChart;
