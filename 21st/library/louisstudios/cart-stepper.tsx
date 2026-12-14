"use client";

// Cart Stepper by Louis Studios.
// 220 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react";

/**
 * Cart Stepper: an "Add to bag" pill that springs open into a quantity stepper
 * (remove or minus, rolling count, plus) beside a dark Checkout pill with a rolling
 * total, then bursts into a green "Order placed" confirmation with confetti.
 */
export interface CartStepperProps {
  /** Unit price of the item. The Checkout pill shows price times quantity. */
  price?: number;
  /** Currency symbol printed before the total. */
  currency?: string;
  /** Formats the total shown on the Checkout pill. Overrides `currency` when given. */
  formatPrice?: (total: number) => string;
  /** Controlled quantity. Pair with `onQuantityChange`. Leave undefined for uncontrolled use. */
  quantity?: number;
  /** Quantity the stepper opens with in uncontrolled use. */
  defaultQuantity?: number;
  /** Highest quantity the plus button allows. */
  max?: number;
  /** Called with the new quantity whenever plus, minus or the arrow keys change it. */
  onQuantityChange?: (quantity: number) => void;
  /** Called when the "Add to bag" pill is pressed and the stepper opens. */
  onAdd?: () => void;
  /** Called when the trash button removes the item and the pill folds back. */
  onRemove?: () => void;
  /** Called when Checkout is pressed, with the quantity and the total. */
  onCheckout?: (quantity: number, total: number) => void;
  /** Milliseconds the "Order placed" state holds before folding back to "Add to bag". 0 keeps it. */
  resetAfter?: number;
  /** Text on the idle pill. */
  addLabel?: string;
  /** Text on the dark pill while the stepper is open. */
  checkoutLabel?: string;
  /** Text on the green confirmation pill. */
  placedLabel?: string;
  /** Height of the controls in px. Every other dimension scales from it. */
  size?: number;
  /** Fill of the Checkout pill and the bag disc. */
  color?: string;
  /** Text and icon colour on the dark and green pills. */
  labelColor?: string;
  /** Colour of the total beside the Checkout label. */
  muted?: string;
  /** Colour of the count, the plus and minus marks and the idle label. */
  ink?: string;
  /** Base colour of the soft round buttons and the idle pill. */
  surface?: string;
  /** Success colour of the "Order placed" pill. */
  accent?: string;
  /** Colour of the trash icon; the remove button is tinted from it. */
  danger?: string;
  /** Colours of the confetti dashes that burst from the confirmation. */
  confettiColors?: string[];
  /** Colour of the keyboard focus ring. */
  ring?: string;
  /** Show the confetti burst on checkout. */
  confetti?: boolean;
  /** Plays the whole flow on a loop (add, step up and down, checkout) until someone interacts. */
  autoplay?: boolean;
  /** Font stack for every label and digit. */
  font?: string;
  /** Extra class on the root element. */
  className?: string;
  /** Extra inline styles on the root element. */
  style?: React.CSSProperties;
}

type Phase = "idle" | "cart" | "placed";
type RGB = [number, number, number];

const DEFAULT_FONT =
  'BlinkMacSystemFont, -apple-system, "SF Pro Text", Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/* ---------- colour helpers (literals in, rgb() out) ---------- */
function parseColor(input: string): RGB {
  const s = (input || "").trim().toLowerCase();
  if (s[0] === "#") {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/^rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map((v) => parseFloat(v));
    return [p[0] || 0, p[1] || 0, p[2] || 0];
  }
  const hs = s.match(/^hsla?\(([^)]+)\)/);
  if (hs) {
    const p = hs[1].split(/[\s,/]+/).filter(Boolean).map((v) => parseFloat(v));
    const hh = (((p[0] || 0) % 360) + 360) % 360 / 360, ss = (p[1] || 0) / 100, ll = (p[2] || 0) / 100;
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
  if (typeof document !== "undefined") {
    const ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#000000"; // ls:keep
      ctx.fillStyle = input;
      const v = String(ctx.fillStyle);
      if (v[0] === "#" || v.startsWith("rgb")) return parseColor(v);
    }
  }
  return [128, 128, 128];
}
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, a = 1) =>
  a >= 1
    ? `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`
    : `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a.toFixed(3)})`;

/* ---------- motion helpers ---------- */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

class Spring {
  x: number;
  v = 0;
  target: number;
  k: number;
  c: number;
  pend: number | null = null;
  at = 0;
  constructor(x: number, k = 180, c = 16.5) {
    this.x = x;
    this.target = x;
    this.k = k;
    this.c = c;
  }
  snap(x: number) {
    this.x = x;
    this.target = x;
    this.v = 0;
    this.pend = null;
  }
  /** retarget, optionally after a delay (ms on the animation clock) */
  aim(x: number, now: number, delay = 0, k?: number, c?: number) {
    if (k !== undefined) this.k = k;
    if (c !== undefined) this.c = c;
    if (delay > 0) {
      this.pend = x;
      this.at = now + delay;
    } else {
      this.pend = null;
      this.target = x;
    }
  }
  step(dt: number, now: number) {
    if (this.pend !== null && now >= this.at) {
      this.target = this.pend;
      this.pend = null;
    }
    const k = this.k, c = this.c;
    const n = Math.max(1, Math.ceil(dt * 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += (-k * (this.x - this.target) - c * this.v) * h;
      this.x += this.v * h;
    }
  }
  get settled() {
    return this.pend === null && Math.abs(this.x - this.target) < 0.01 && Math.abs(this.v) < 0.05;
  }
}

class Tween {
  from: number;
  to: number;
  t0 = 0;
  dur = 0;
  ease: (t: number) => number = easeOut;
  constructor(v: number) {
    this.from = v;
    this.to = v;
  }
  set(to: number, now: number, dur: number, ease: (t: number) => number = easeOut, from?: number, delay = 0) {
    this.from = from === undefined ? this.get(now) : from;
    this.to = to;
    this.t0 = now + delay;
    this.dur = dur;
    this.ease = ease;
  }
  snap(v: number) {
    this.from = v;
    this.to = v;
    this.dur = 0;
  }
  get(now: number) {
    if (this.dur <= 0 || now >= this.t0 + this.dur) return now < this.t0 ? this.from : this.to;
    if (now <= this.t0) return this.from;
    return this.from + (this.to - this.from) * this.ease((now - this.t0) / this.dur);
  }
  done(now: number) {
    return this.dur <= 0 || now >= this.t0 + this.dur;
  }
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- geometry in units of size/64 ---------- */
const G = {
  d: 64,
  gap: 10,
  ckPadL: 17.8,
  ckGap: 10.3,
  ckPadR: 18.6,
  ckFont: 20.4,
  addInset: 7,
  disc: 50.5,
  addGap: 10.8,
  addPadR: 20.4,
  addFont: 22.6,
  plPadL: 29.4,
  plCheck: 19.3,
  plGap: 11.3,
  plPadR: 28.8,
  plFont: 20.4,
  digitFont: 21,
  track: -0.034,
  roll: 13,
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  life: number;
  age: number;
  color: string;
  len: number;
}

const BagIcon = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9.1 9.4V6.4a3.05 3.05 0 0 1 6.1 0v3" />
    <path d="M7.9 9.4H16.1A1.5 1.5 0 0 1 17.58 10.65L18.98 18.55A2 2 0 0 1 17.01 20.9H6.99A2 2 0 0 1 5.02 18.55L6.42 10.65A1.5 1.5 0 0 1 7.9 9.4Z" />
    <path d="M9.1 11.6v.8a3.05 3.05 0 0 0 6.1 0v-.8" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.2 6.4h15.6" />
    <path d="M8.6 6.4V5.1a1.9 1.9 0 0 1 1.9-1.9h3A1.9 1.9 0 0 1 15.4 5.1v1.3" />
    <path d="M5.6 6.4l.95 12.3a2.5 2.5 0 0 0 2.5 2.3h5.9a2.5 2.5 0 0 0 2.5-2.3l.95-12.3" />
    <path d="M10.2 10.6v6.2M13.8 10.6v6.2" />
  </svg>
);

const MinusIcon = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" aria-hidden="true">
    <path d="M4.5 12h15" />
  </svg>
);

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" aria-hidden="true">
    <path d="M4.5 12h15M12 4.5v15" />
  </svg>
);

const CheckIcon = ({ color, pathRef }: { color: string; pathRef?: React.Ref<SVGPathElement> }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke={color} strokeWidth={2.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path ref={pathRef} d="M3.4 12.6l5.5 5.2L20.6 6.2" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1} />
  </svg>
);

let uid = 0;

export function CartStepper({
  price = 24,
  currency = "$",
  formatPrice,
  quantity,
  defaultQuantity = 1,
  max = 99,
  onQuantityChange,
  onAdd,
  onRemove,
  onCheckout,
  resetAfter = 2365,
  addLabel = "Add to bag",
  checkoutLabel = "Checkout",
  placedLabel = "Order placed",
  size = 64,
  color = "#08080a",
  labelColor = "#ffffff",
  muted = "#9d9d9f",
  ink = "#0a0a0a",
  surface = "#ebebeb",
  accent = "#0fe460",
  danger = "#e70c4b",
  confettiColors = ["#1f9f78", "#46c89c", "#14825f"],
  ring = "#8e8e93",
  confetti = true,
  autoplay = false,
  font = DEFAULT_FONT,
  className,
  style,
}: CartStepperProps) {
  const U = Math.max(0.6, size / 64);
  const [, rerender] = React.useReducer((x: number) => x + 1, 0);
  const [cls] = React.useState(() => `ls-cart-stepper-${++uid}`);

  /* colours, all derived from the named literals above */
  const pal = React.useMemo(() => {
    const s = parseColor(surface);
    const white: RGB = [255, 255, 255];
    const black: RGB = [0, 0, 0];
    const d = parseColor(danger);
    const top = mixRGB(s, white, 0.5);
    const mid = mixRGB(s, black, 0.009);
    const bot = mixRGB(s, white, 0.4);
    const pTop = mixRGB(top, d, 0.12), pMid = mixRGB(mid, d, 0.115), pBot = mixRGB(bot, d, 0.11);
    return {
      soft: `linear-gradient(180deg, ${css(top)} 0%, ${css(mid)} 40%, ${css(bot)} 100%)`,
      pink: `linear-gradient(180deg, ${css(pTop)} 0%, ${css(pMid)} 45%, ${css(pBot)} 100%)`,
      pillSoft: `linear-gradient(180deg, ${css(mixRGB(s, white, 0.7))} 0%, ${css(mixRGB(s, white, 0.2))} 50%, ${css(mixRGB(s, white, 0.4))} 100%)`,
      ink: parseColor(ink),
      danger: d,
    };
  }, [surface, danger, ink]);

  const fmt = React.useCallback(
    (q: number) => {
      const total = Math.round(price * q * 100) / 100;
      if (formatPrice) return formatPrice(total);
      const s = Number.isInteger(total) ? String(total) : total.toFixed(2);
      return `${currency}${s}`;
    },
    [price, currency, formatPrice]
  );

  /* ---------- refs to every animated node ---------- */
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const measureRef = React.useRef(null as HTMLSpanElement | null);
  const elRefs = React.useRef<(HTMLElement | null)[]>([null, null, null, null]);
  const baseRefs = React.useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const greenRefs = React.useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const pinkRef = React.useRef(null as HTMLDivElement | null);
  const darkRef = React.useRef(null as HTMLDivElement | null);
  const trashRef = React.useRef(null as HTMLSpanElement | null);
  const minusRef = React.useRef(null as HTMLSpanElement | null);
  const c1Content = React.useRef(null as HTMLSpanElement | null);
  const c2Content = React.useRef(null as HTMLSpanElement | null);
  const c3Content = React.useRef(null as HTMLSpanElement | null);
  const addRef = React.useRef(null as HTMLSpanElement | null);
  const discRef = React.useRef(null as HTMLSpanElement | null);
  const ckRef = React.useRef(null as HTMLSpanElement | null);
  const plRef = React.useRef(null as HTMLSpanElement | null);
  const chkRef = React.useRef(null as SVGPathElement | null);
  const digitA = React.useRef(null as HTMLSpanElement | null);
  const digitB = React.useRef(null as HTMLSpanElement | null);
  const priceA = React.useRef(null as HTMLSpanElement | null);
  const priceB = React.useRef(null as HTMLSpanElement | null);

  const controlled = quantity !== undefined;
  const clampQ = (q: number) => Math.max(1, Math.min(max, Math.round(q)));

  /* mutable animation state */
  const S = React.useRef(null as any);
  if (!S.current) {
    const q0 = clampQ(controlled ? (quantity as number) : defaultQuantity);
    S.current = {
      phase: "idle" as Phase,
      qty: q0,
      xs: [new Spring(0), new Spring(0), new Spring(0)],
      pL: new Spring(-95 * U, 335, 27),
      pR: new Spring(95 * U, 175, 16),
      vis: [new Tween(0), new Tween(0), new Tween(0)],
      dark: new Tween(0),
      base: new Tween(1),
      green: new Tween(0),
      addO: new Tween(1),
      ckO: new Tween(0),
      plO: new Tween(0),
      cO: new Tween(0),
      minus: new Tween(q0 > 1 ? 1 : 0),
      minusInk: new Tween(q0 > 1 ? 1 : 0),
      pinkO: new Tween(q0 > 1 ? 0 : 1),
      chk: new Tween(0),
      pBlur: new Tween(0),
      press: new Tween(0),
      disc: new Tween(0),
      digit: { from: String(q0), to: String(q0), dir: 1, t0: -1e9 },
      price: { from: fmt(q0), to: fmt(q0), dir: 1, t0: -1e9 },
      widths: { add: 98 * U, ck: 84 * U, pl: 114 * U, price: {} as Record<string, number> },
      placedAt: 0,
      parts: [] as Particle[],
      burstAt: -1,
      addBlur: true,
      lDelay: 12,
      bursts: 0,
      last: -1,
      raf: 0,
      visible: true,
      running: false,
      clock: 0,
      play: 0,
      touched: false,
      scale: 1,
      reduced: false,
      ready: false,
    };
  }

  const props = React.useRef({ onQuantityChange, onAdd, onRemove, onCheckout, resetAfter, fmt, max, controlled, confetti, confettiColors, autoplay, U, defaultQuantity });
  props.current = { onQuantityChange, onAdd, onRemove, onCheckout, resetAfter, fmt, max, controlled, confetti, confettiColors, autoplay, U, defaultQuantity };

  const now = () => (typeof performance !== "undefined" ? performance.now() : 0);

  /* ---------- measuring ---------- */
  const measure = React.useCallback(
    (text: string, px: number, weight: number) => {
      const m = measureRef.current;
      if (!m) return text.length * px * 0.55;
      m.style.fontSize = `${px}px`;
      m.style.letterSpacing = `${G.track}em`;
      m.style.fontWeight = String(weight);
      m.textContent = text;
      return m.getBoundingClientRect().width;
    },
    []
  );
  const priceWidth = React.useCallback(
    (s: string) => {
      const st = S.current;
      if (st.widths.price[s] === undefined) st.widths.price[s] = measure(s, G.ckFont * U, 640);
      return st.widths.price[s];
    },
    [measure, U]
  );
  const remeasure = React.useCallback(() => {
    const st = S.current;
    st.widths.add = measure(addLabel, G.addFont * U, 500);
    st.widths.ck = measure(checkoutLabel, G.ckFont * U, 640);
    st.widths.pl = measure(placedLabel, G.plFont * U, 640);
    st.widths.price = {};
  }, [measure, addLabel, checkoutLabel, placedLabel, U]);

  /* ---------- layout targets ---------- */
  const widthFor = React.useCallback(
    (phase: Phase, q: number) => {
      const st = S.current;
      if (phase === "idle") return (G.addInset + G.disc + G.addGap + G.addPadR) * U + st.widths.add;
      if (phase === "placed") return (G.plPadL + G.plCheck + G.plGap + G.plPadR) * U + st.widths.pl;
      return (G.ckPadL + G.ckGap + G.ckPadR) * U + st.widths.ck + priceWidth(props.current.fmt(q));
    },
    [U, priceWidth]
  );
  const layout = React.useCallback(
    (snap: boolean) => {
      const st = S.current;
      const D = G.d * U, g = G.gap * U;
      const t = now();
      const pw = widthFor(st.phase, st.qty);
      let cx = 0;
      if (st.phase === "cart") {
        const total = 3 * D + 3 * g + pw;
        const x0 = -total / 2;
        for (let i = 0; i < 3; i++) st.xs[i].aim(x0 + D / 2 + i * (D + g), t);
        cx = x0 + 3 * (D + g) + pw / 2;
      } else if (st.phase === "placed") {
        const pl = -pw / 2;
        for (let i = 0; i < 3; i++) st.xs[i].aim(pl + [24, 56, 81][i] * U, t, 0, 150, 17);
      } else {
        for (let i = 0; i < 3; i++) st.xs[i].aim(-pw / 2 + D / 2 + 4 * U, t, 0, 180, 16.5);
      }
      const lt = cx - pw / 2;
      if (st.phase === "placed") {
        st.pL.aim(lt, t, 0, 180, 16.5);
        st.pR.aim(cx + pw / 2, t, 25, 180, 16.5);
      } else {
        st.pL.aim(lt, t, lt > st.pL.target + 0.5 ? st.lDelay : 0, 335, 27);
        st.pR.aim(cx + pw / 2, t, 0, 175, 16);
      }
      if (st.phase === "cart") for (let i = 0; i < 3; i++) { st.xs[i].k = 180; st.xs[i].c = 16.5; }
      if (snap || st.reduced) {
        st.pL.snap(cx - pw / 2);
        st.pR.snap(cx + pw / 2);
        st.xs.forEach((s: Spring) => s.snap(s.pend ?? s.target));
      }
      // fit the widest state into the root
      const root = rootRef.current;
      if (root) {
        const avail = root.clientWidth - 24;
        const widest = 3 * D + 3 * g + widthFor("cart", Math.max(st.qty, 1));
        st.scale = avail > 0 ? Math.min(1, avail / Math.max(widest, widthFor("idle", 1), widthFor("placed", 1))) : 1;
      }
    },
    [U, widthFor]
  );

  /* ---------- drawing ---------- */
  const draw = React.useCallback(
    (t: number) => {
      const st = S.current;
      const D = G.d * U;
      const red = st.reduced;
      const els = elRefs.current;
      const blurOf = (v: number) => (red ? 0 : Math.min(4 * U, Math.abs(v) * 0.0018));
      const stage = stageRef.current;
      if (stage) stage.style.transform = `scale(${st.scale})`;
      // circles
      for (let i = 0; i < 3; i++) {
        const e = els[i];
        if (!e) continue;
        const o = st.vis[i].get(t);
        const x = st.xs[i].x;
        let sx = 1, sy = 1;
        if (st.phase === "placed" && !red) {
          const m = easeInOut(clamp01((t - st.placedAt - [55, 25, 10][i]) / 120));
          sx = 1 - 0.2 * m;
          sy = 1 - 0.3 * m;
        }
        e.style.transform = `translate3d(${(x - D / 2).toFixed(2)}px, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        e.style.opacity = o.toFixed(3);
        e.style.visibility = o < 0.002 ? "hidden" : "visible";
        const b = Math.max(blurOf(st.xs[i].v), red ? 0 : (1 - o) * 7 * U);
        e.style.filter = b > 0.15 ? `blur(${b.toFixed(2)}px)` : "none";
      }
      // pill
      const pill = els[3];
      if (pill) {
        const w = st.pR.x - st.pL.x;
        const sc = 1 - 0.045 * st.press.get(t);
        pill.style.width = `${w.toFixed(2)}px`;
        pill.style.transform = `translate3d(${st.pL.x.toFixed(2)}px, 0, 0) scale(${sc.toFixed(4)})`;
        const b = Math.max(blurOf((st.pL.v + st.pR.v) / 2) * 0.35, red ? 0 : st.pBlur.get(t));
        pill.style.filter = b > 0.15 ? `blur(${b.toFixed(2)}px)` : "none";
      }
      // surfaces
      const base = st.base.get(t), green = st.green.get(t), dark = st.dark.get(t);
      baseRefs.current.forEach((b) => b && (b.style.opacity = base.toFixed(3)));
      greenRefs.current.forEach((g) => g && (g.style.opacity = green.toFixed(3)));
      if (darkRef.current) darkRef.current.style.opacity = (dark * base).toFixed(3);
      const mn = st.minus.get(t);
      if (pinkRef.current) pinkRef.current.style.opacity = (st.pinkO.get(t) * base).toFixed(3);
      // circle contents
      const co = st.cO.get(t);
      [c1Content, c2Content, c3Content].forEach((r) => r.current && (r.current.style.opacity = co.toFixed(3)));
      if (trashRef.current) trashRef.current.style.opacity = (1 - mn).toFixed(3);
      if (minusRef.current) {
        minusRef.current.style.opacity = mn.toFixed(3);
        minusRef.current.style.color = css(mixRGB(pal.danger, pal.ink, st.minusInk.get(t)));
      }
      // pill contents
      const fade = (el: HTMLElement | null, o: number, blur = true) => {
        if (!el) return;
        el.style.opacity = o.toFixed(3);
        const bl = red || !blur ? 0 : Math.sqrt(1 - clamp01(o)) * 4.5 * U;
        el.style.filter = bl > 0.1 && o > 0.002 ? `blur(${bl.toFixed(2)}px)` : "none";
        el.style.visibility = o < 0.002 ? "hidden" : "visible";
      };
      fade(addRef.current, st.addO.get(t), st.addBlur);
      fade(ckRef.current, st.ckO.get(t));
      fade(plRef.current, st.plO.get(t));
      if (chkRef.current) chkRef.current.style.strokeDashoffset = (red ? 0 : 1 - st.chk.get(t)).toFixed(4);
      if (discRef.current) {
        const p = st.disc.get(t);
        discRef.current.style.transform = `translate3d(${(2.2 * U * p).toFixed(2)}px, 0, 0) scale(${(1 - 0.05 * p).toFixed(4)})`;
      }
      // rolls
      const roll = (r: { from: string; to: string; dir: number; t0: number }, a: HTMLElement | null, b: HTMLElement | null, dur: number, delay: number) => {
        if (!a || !b) return;
        const p = red ? 1 : clamp01((t - r.t0 - delay) / dur);
        const e = easeOut(p);
        const dist = G.roll * U;
        if (a.textContent !== r.to) a.textContent = r.to;
        if (b.textContent !== r.from) b.textContent = r.from;
        const bl = red ? 0 : Math.sin(Math.PI * Math.min(1, p * 1.15)) * 2 * U;
        a.style.transform = `translate3d(0, ${(r.dir * dist * (1 - e)).toFixed(2)}px, 0)`;
        a.style.opacity = (red ? 1 : clamp01(e * 1.15)).toFixed(3);
        a.style.filter = bl > 0.1 ? `blur(${bl.toFixed(2)}px)` : "none";
        b.style.transform = `translate3d(0, ${(-dist * e).toFixed(2)}px, 0)`;
        b.style.opacity = (p >= 1 ? 0 : clamp01(1 - e * 1.25)).toFixed(3);
        b.style.filter = bl > 0.1 ? `blur(${bl.toFixed(2)}px)` : "none";
        b.style.visibility = p >= 1 ? "hidden" : "visible";
      };
      roll(st.digit, digitA.current, digitB.current, 130, 55);
      roll(st.price, priceA.current, priceB.current, 135, 35);
      // confetti
      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext("2d");
        if (ctx) {
          const dpr = Math.min(3, (typeof window !== "undefined" && window.devicePixelRatio) || 1) * st.scale;
          const cw = cv.clientWidth, ch = cv.clientHeight;
          const W = Math.round(cw * dpr), H = Math.round(ch * dpr);
          if (cv.width !== W || cv.height !== H) {
            cv.width = W;
            cv.height = H;
          }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, W, H);
          if (st.parts.length) {
            ctx.setTransform(dpr, 0, 0, dpr, cw * dpr / 2, ch * dpr / 2);
            for (const p of st.parts) {
              if (p.age < 0) continue;
              const k = p.age / p.life;
              const a = 0.75 * Math.min(1, p.age / 0.05) * Math.pow(1 - k, 1.4);
              if (a <= 0.003) continue;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rot);
              ctx.globalAlpha = a;
              ctx.fillStyle = p.color;
              const L = p.len, T = 1.7 * U;
              ctx.beginPath();
              if ((ctx as any).roundRect) (ctx as any).roundRect(-L / 2, -T / 2, L, T, T / 2);
              else ctx.rect(-L / 2, -T / 2, L, T);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }
    },
    [U, pal]
  );

  /* ---------- the loop ---------- */
  const actions = React.useRef({} as any);
  const tick = React.useCallback(
    (ts: number) => {
      const st = S.current;
      st.raf = 0;
      if (!st.visible) {
        st.running = false;
        st.last = -1;
        return;
      }
      const dt = st.last < 0 ? 1 / 60 : Math.min(0.05, Math.max(0, (ts - st.last) / 1000));
      st.last = ts;
      const t = ts;
      // autoplay script, on its own clock so it pauses offscreen
      const P = props.current;
      if (P.autoplay && !st.touched && !st.reduced) {
        const prev = st.play;
        st.play += dt;
        const period = 9.6;
        const a = prev % period, b = st.play % period;
        const crossed = (s: number) => (a <= b ? a < s && b >= s : a < s || b >= s);
        const A = actions.current;
        if (crossed(0.65)) A.pressStart(t);
        if (crossed(0.9)) { A.pressEnd(t); A.primary(t, true); }
        if (crossed(1.95)) A.inc(t, true);
        if (crossed(2.55)) A.inc(t, true);
        if (crossed(3.15)) A.inc(t, true);
        if (crossed(4.05)) A.dec(t, true);
        if (crossed(4.95)) A.pressStart(t);
        if (crossed(5.3)) { A.pressEnd(t); A.primary(t, true); }
        if (crossed(period - 1.2) && st.phase !== "idle") A.reset(t);
      }
      // reset after placing
      if (st.phase === "placed" && P.resetAfter > 0 && t - st.placedAt >= P.resetAfter) actions.current.reset(t);
      // springs
      for (const s of [...st.xs, st.pL, st.pR] as Spring[]) {
        if (st.reduced) s.snap(s.pend ?? s.target);
        else s.step(dt, t);
      }
      // confetti
      if (st.burstAt >= 0 && t >= st.burstAt) {
        actions.current.burst();
        st.burstAt = -1;
      }
      if (st.parts.length) {
        const U2 = P.U;
        for (const p of st.parts) {
          p.age += dt;
          if (p.age < 0) continue;
          const drag = Math.exp(-3.2 * dt);
          p.vx *= drag;
          p.vy = p.vy * drag + 26 * U2 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
        }
        st.parts = st.parts.filter((p: Particle) => p.age < p.life);
      }
      draw(t);
      // keep going while anything moves
      const tw = [st.dark, st.base, st.green, st.addO, st.ckO, st.plO, st.cO, st.minus, st.minusInk, st.pinkO, st.chk, st.pBlur, st.press, st.disc, ...st.vis];
      const busy =
        (P.autoplay && !st.touched && !st.reduced) ||
        st.phase === "placed" ||
        st.parts.length > 0 ||
        st.burstAt >= 0 ||
        !st.pL.settled ||
        !st.pR.settled ||
        st.xs.some((s: Spring) => !s.settled) ||
        tw.some((w: Tween) => !w.done(t)) ||
        t - st.digit.t0 < 260 ||
        t - st.price.t0 < 260;
      if (busy) st.raf = requestAnimationFrame(tick);
      else {
        st.running = false;
        st.last = -1;
        for (const s of [...st.xs, st.pL, st.pR] as Spring[]) s.snap(s.target);
        draw(t);
      }
    },
    [draw]
  );
  const kick = React.useCallback(() => {
    const st = S.current;
    if (st.running || !st.visible) return;
    st.running = true;
    st.raf = requestAnimationFrame(tick);
  }, [tick]);

  /* ---------- actions ---------- */
  const setQty = (q: number, t: number, notify: boolean) => {
    const st = S.current;
    const nq = Math.max(1, Math.min(props.current.max, q));
    if (nq === st.qty) return;
    const dir = nq > st.qty ? 1 : -1;
    const shownD = st.digit.to, shownP = st.price.to;
    st.digit = { from: shownD, to: String(nq), dir, t0: t };
    st.price = { from: shownP, to: props.current.fmt(nq), dir, t0: t };
    const wasOne = st.qty === 1, isOne = nq === 1;
    st.qty = nq;
    if (wasOne !== isOne) {
      if (isOne) {
        st.pinkO.set(1, t, 90, easeOut);
        st.minus.set(0, t, 80, easeInOut);
        st.minusInk.set(0, t, 60, easeOut);
      } else {
        st.pinkO.set(0, t, 50, easeOut);
        st.minus.set(1, t, 55, easeInOut, undefined, 30);
        st.minusInk.set(1, t, 60, easeInOut, 0, 95);
      }
    }
    layout(false);
    rerender();
    if (notify) props.current.onQuantityChange?.(nq);
  };

  actions.current = {
    pressStart: (t: number) => {
      const st = S.current;
      if (st.phase === "idle") st.disc.set(1, t, 200, easeOut);
      else if (st.phase === "cart") st.press.set(1, t, 260, easeOut);
      kick();
    },
    pressEnd: (t: number) => {
      const st = S.current;
      st.disc.set(0, t, 160, easeOut);
      st.press.set(0, t, 180, easeOut);
      kick();
    },
    primary: (t: number, auto = false) => {
      const st = S.current;
      if (!auto) st.touched = true;
      if (st.phase === "idle") actions.current.add(t);
      else if (st.phase === "cart") actions.current.checkout(t);
      kick();
    },
    add: (t: number) => {
      const st = S.current;
      const D = G.d * U;
      st.phase = "cart";
      const pillLeft = st.pL.x, pillRight = st.pR.x;
      const cartW = widthFor("cart", st.qty);
      const cartLeft = (3 * D + 3 * G.gap * U + cartW) / 2 - cartW;
      for (let i = 0; i < 3; i++) {
        st.xs[i].snap([pillLeft + D / 2 + 4 * U, (pillLeft + pillRight) / 2 - 6 * U, cartLeft + D / 2][i]);
        st.vis[i].set(1, t, 90, easeOut, 0, [0, 25, 45][i]);
      }
      st.cO.snap(1);
      st.addBlur = true;
      st.dark.set(1, t, 140, easeOut);
      st.addO.set(0, t, 100, easeInOut, 1, 15);
      st.ckO.set(1, t, 95, easeOut, 0, 60);
      st.disc.set(0, t, 120, easeOut);
      st.press.snap(0);
      layout(false);
      for (let i = 1; i < 3; i++) {
        const tg = st.xs[i].target;
        st.xs[i].target = st.xs[i].x;
        st.xs[i].aim(tg, t, [0, 25, 45][i]);
      }
      rerender();
      props.current.onAdd?.();
      kick();
    },
    remove: (t: number) => {
      const st = S.current;
      st.phase = "idle";
      for (let i = 0; i < 3; i++) st.vis[i].set(0, t, 160, easeOut, undefined, 60);
      st.dark.set(0, t, 140, easeOut);
      st.addBlur = true;
      st.ckO.set(0, t, 90, easeOut);
      st.addO.set(1, t, 160, easeOut, 0, 50);
      layout(false);
      rerender();
      props.current.onRemove?.();
      kick();
    },
    checkout: (t: number) => {
      const st = S.current;
      st.phase = "placed";
      st.placedAt = t;
      st.base.snap(0);
      st.green.set(1, t, 190, easeOut, 0.34);
      st.cO.set(0, t, 45, easeOut);
      st.ckO.set(0, t, 60, easeOut);
      st.plO.set(1, t, 110, easeOut, 0, 20);
      st.chk.set(1, t, 120, easeInOut, 0, 120);
      st.press.set(0, t, 160, easeOut);
      for (let i = 0; i < 3; i++) st.vis[i].set(0, t, 60, easeOut, undefined, 230);
      layout(false);
      rerender();
      if (props.current.confetti && !st.reduced) st.burstAt = t + 150;
      props.current.onCheckout?.(st.qty, Math.round(price * st.qty * 100) / 100);
      kick();
    },
    reset: (t: number) => {
      const st = S.current;
      st.phase = "idle";
      st.green.snap(0);
      st.addBlur = false;
      st.base.snap(1);
      st.dark.snap(0);
      st.plO.set(0, t, 60, easeOut);
      st.chk.set(0, t, 60, easeOut);
      st.addO.set(1, t, 190, (x: number) => x, 0, 32);
      st.pBlur.set(0, t, 90, easeOut, 3 * U);
      st.cO.snap(0);
      for (let i = 0; i < 3; i++) st.vis[i].snap(0);
      if (!props.current.controlled) {
        const q = Math.max(1, Math.min(props.current.max, Math.round(props.current.defaultQuantity)));
        st.qty = q;
        st.digit = { from: String(q), to: String(q), dir: 1, t0: -1e9 };
        st.price = { from: props.current.fmt(q), to: props.current.fmt(q), dir: 1, t0: -1e9 };
        st.minus.snap(0);
        st.minusInk.snap(q > 1 ? 1 : 0);
        st.minus.snap(q > 1 ? 1 : 0);
        st.pinkO.snap(q > 1 ? 0 : 1);
      }
      layout(false);
      rerender();
      kick();
    },
    inc: (t: number, auto = false) => {
      const st = S.current;
      if (!auto) st.touched = true;
      if (st.phase !== "cart") return;
      if (props.current.controlled && !auto) props.current.onQuantityChange?.(Math.min(props.current.max, st.qty + 1));
      else setQty(st.qty + 1, t, true);
      kick();
    },
    dec: (t: number, auto = false) => {
      const st = S.current;
      if (!auto) st.touched = true;
      if (st.phase !== "cart") return;
      if (st.qty <= 1) {
        actions.current.remove(t);
        return;
      }
      if (props.current.controlled && !auto) props.current.onQuantityChange?.(st.qty - 1);
      else setQty(st.qty - 1, t, true);
      kick();
    },
    burst: () => {
      const st = S.current;
      const P = props.current;
      const rnd = mulberry(7919 + (st.bursts++ % 3) * 131);
      const w = st.pR.target - st.pL.target, h = G.d * U;
      const pcx = (st.pR.target + st.pL.target) / 2;
      const cols = P.confettiColors.length ? P.confettiColors : [accent];
      const parts: Particle[] = [];
      for (let i = 0; i < 18; i++) {
        const th = rnd() * Math.PI * 2;
        const ex = Math.cos(th), ey = Math.sin(th);
        const r0 = (rnd() * 18 - 2) * U;
        const sp = (70 + rnd() * 170) * U;
        const jitter = (rnd() - 0.5) * 0.7;
        parts.push({
          x: pcx + ex * (w / 2 - h * 0.18 + r0),
          y: ey * (h / 2 + r0),
          vx: Math.cos(th + jitter) * sp,
          vy: Math.sin(th + jitter) * sp * 0.85,
          rot: rnd() * Math.PI,
          spin: (rnd() - 0.5) * 9,
          life: 0.45 + rnd() * 0.55,
          age: -rnd() * 0.08,
          color: cols[Math.floor(rnd() * cols.length) % cols.length],
          len: (3 + rnd() * 2) * U,
        });
      }
      st.parts = parts;
    },
  };

  /* controlled quantity sync */
  React.useEffect(() => {
    if (!controlled) return;
    const st = S.current;
    const q = clampQ(quantity as number);
    if (q !== st.qty) {
      setQty(q, now(), false);
      kick();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quantity, controlled]);

  /* price or format changes */
  React.useEffect(() => {
    const st = S.current;
    const s = fmt(st.qty);
    if (st.price.to !== s) st.price = { from: s, to: s, dir: 1, t0: -1e9 };
    st.widths.price = {};
    layout(false);
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fmt]);

  /* mount: measure, observe, start */
  React.useLayoutEffect(() => {
    const st = S.current;
    st.reduced = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    remeasure();
    layout(true);
    st.ready = true;
    draw(now());
    const onFonts = () => {
      remeasure();
      layout(!st.running);
      draw(now());
      kick();
    };
    const fonts = (typeof document !== "undefined" && (document as any).fonts) || null;
    fonts?.ready?.then(onFonts);
    fonts?.addEventListener?.("loadingdone", onFonts);
    const root = rootRef.current;
    let ro: ResizeObserver | null = null;
    if (root && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        layout(!st.running);
        draw(now());
      });
      ro.observe(root);
    }
    let io: IntersectionObserver | null = null;
    if (root && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((en) => {
        const v = en[0]?.isIntersecting ?? true;
        st.visible = v && !document.hidden;
        if (st.visible) kick();
      });
      io.observe(root);
    }
    const onVis = () => {
      st.visible = !document.hidden;
      if (st.visible) kick();
    };
    document.addEventListener("visibilitychange", onVis);
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const onMq = () => {
      st.reduced = !!mq?.matches;
      layout(true);
      draw(now());
    };
    mq?.addEventListener?.("change", onMq);
    kick();
    return () => {
      if (st.raf) cancelAnimationFrame(st.raf);
      st.raf = 0;
      st.running = false;
      fonts?.removeEventListener?.("loadingdone", onFonts);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq?.removeEventListener?.("change", onMq);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    remeasure();
    layout(false);
    kick();
  }, [remeasure, layout, kick]);

  React.useEffect(() => {
    if (autoplay) {
      S.current.touched = false;
      kick();
    }
  }, [autoplay, kick]);

  /* ---------- render ---------- */
  const st = S.current;
  const D = G.d * U;
  const soft = `inset 0 ${1.2 * U}px 0 rgba(255, 255, 255, 0.95), inset 0 ${-1.2 * U}px ${0.6 * U}px rgba(255, 255, 255, 0.85), 0 0 0 ${0.5 * U}px rgba(0, 0, 0, 0.075), 0 ${0.7 * U}px ${0.7 * U}px rgba(0, 0, 0, 0.13), 0 ${6 * U}px ${12 * U}px rgba(0, 0, 0, 0.065)`;
  const solid = `0 ${0.8 * U}px ${1 * U}px rgba(0, 0, 0, 0.16), 0 ${6 * U}px ${13 * U}px rgba(0, 0, 0, 0.11)`;
  const layer: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: 9999, pointerEvents: "none" };
  const center: React.CSSProperties = { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" };
  const circle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    top: -D / 2,
    width: D,
    height: D,
    padding: 0,
    margin: 0,
    border: 0,
    borderRadius: 9999,
    background: "transparent",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
    touchAction: "manipulation",
    willChange: "transform, opacity",
  };
  const greenStyle: React.CSSProperties = { ...layer, background: accent, opacity: 0 };
  const inCart = st.phase === "cart";
  const ptr = (fn: (t: number) => void) => (e: React.SyntheticEvent) => {
    e.preventDefault();
    fn(now());
  };
  const onCountKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      actions.current.inc(now());
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      if (S.current.qty > 1) actions.current.dec(now());
    }
  };
  const text = (px: number, weight: number, col: string): React.CSSProperties => ({
    fontFamily: font,
    fontSize: px,
    fontWeight: weight,
    color: col,
    lineHeight: 1,
    letterSpacing: `${G.track}em`,
    whiteSpace: "nowrap",
    fontKerning: "normal",
  });
  const qtyNow = st.qty;

  return (
    <div
      ref={rootRef}
      className={[cls, className].filter(Boolean).join(" ")}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "clip",
        contain: "paint",
        fontFamily: font,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        userSelect: "none",
        ...style,
      }}
    >
      <style>{`.${cls} button:focus{outline:none}.${cls} button:focus-visible,.${cls} [role=spinbutton]:focus-visible{outline:${2 * U}px solid ${ring};outline-offset:${3 * U}px}.${cls} [role=spinbutton]:focus{outline:none}`}</style>
      <span
        ref={measureRef}
        aria-hidden="true"
        style={{ position: "absolute", visibility: "hidden", whiteSpace: "nowrap", fontFamily: font, letterSpacing: 0, left: 0, top: 0, pointerEvents: "none" }}
      />
      <span role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        {st.phase === "placed" ? placedLabel : st.phase === "cart" ? `${qtyNow} in bag, ${fmt(qtyNow)}` : ""}
      </span>
      <div ref={stageRef} style={{ position: "relative", width: 0, height: 0, transformOrigin: "0 0" }}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", left: -360 * U, top: -170 * U, width: 720 * U, height: 340 * U, pointerEvents: "none" }}
        />
        {/* remove / minus */}
        <button
          ref={(n) => (elRefs.current[0] = n)}
          data-part="minus"
          type="button"
          aria-label={qtyNow > 1 ? "Decrease quantity" : "Remove from bag"}
          aria-hidden={inCart ? undefined : true}
          tabIndex={inCart ? 0 : -1}
          onClick={ptr((t) => actions.current.dec(t))}
          style={{ ...circle, zIndex: 1, opacity: 0, visibility: "hidden" }}
        >
          <div ref={(n) => (baseRefs.current[0] = n)} style={{ ...layer, background: pal.soft, boxShadow: soft }}>
            <div ref={pinkRef} style={{ ...layer, background: pal.pink }} />
          </div>
          <div ref={(n) => (greenRefs.current[0] = n)} style={greenStyle} />
          <span ref={c1Content} style={center}>
            <span ref={trashRef} style={{ ...center, color: danger }}>
              <span style={{ width: 30 * U, height: 30 * U, display: "block" }}>
                <TrashIcon />
              </span>
            </span>
            <span ref={minusRef} style={{ ...center, color: ink, opacity: 0 }}>
              <span style={{ width: 22 * U, height: 22 * U, display: "block" }}>
                <MinusIcon />
              </span>
            </span>
          </span>
        </button>
        {/* count */}
        <div
          ref={(n) => (elRefs.current[1] = n)}
          data-part="count"
          role="spinbutton"
          aria-label="Quantity"
          aria-valuenow={qtyNow}
          aria-valuemin={1}
          aria-valuemax={max}
          aria-hidden={inCart ? undefined : true}
          tabIndex={inCart ? 0 : -1}
          onKeyDown={onCountKey}
          style={{ ...circle, cursor: "default", zIndex: 2, opacity: 0, visibility: "hidden" }}
        >
          <div ref={(n) => (baseRefs.current[1] = n)} style={{ ...layer, background: pal.soft, boxShadow: soft }} />
          <div ref={(n) => (greenRefs.current[1] = n)} style={greenStyle} />
          <span ref={c2Content} style={{ ...center, ...text(G.digitFont * U, 560, ink), fontVariantNumeric: "tabular-nums" }}>
            <span ref={digitB} style={{ position: "absolute", visibility: "hidden" }} />
            <span ref={digitA} style={{ position: "absolute" }} />
          </span>
        </div>
        {/* plus */}
        <button
          ref={(n) => (elRefs.current[2] = n)}
          data-part="plus"
          type="button"
          aria-label="Increase quantity"
          aria-hidden={inCart ? undefined : true}
          tabIndex={inCart ? 0 : -1}
          onClick={ptr((t) => actions.current.inc(t))}
          style={{ ...circle, zIndex: 3, opacity: 0, visibility: "hidden" }}
        >
          <div ref={(n) => (baseRefs.current[2] = n)} style={{ ...layer, background: pal.soft, boxShadow: soft }} />
          <div ref={(n) => (greenRefs.current[2] = n)} style={greenStyle} />
          <span ref={c3Content} style={{ ...center, color: ink }}>
            <span style={{ width: 22 * U, height: 22 * U, display: "block" }}>
              <PlusIcon />
            </span>
          </span>
        </button>
        {/* main pill */}
        <button
          ref={(n) => (elRefs.current[3] = n)}
          data-part="pill"
          type="button"
          aria-label={st.phase === "placed" ? placedLabel : st.phase === "cart" ? `${checkoutLabel}, ${fmt(qtyNow)}` : addLabel}
          onPointerDown={() => actions.current.pressStart(now())}
          onPointerUp={() => actions.current.pressEnd(now())}
          onPointerLeave={() => actions.current.pressEnd(now())}
          onPointerCancel={() => actions.current.pressEnd(now())}
          onClick={ptr((t) => actions.current.primary(t))}
          style={{ ...circle, width: 190 * U, zIndex: 4, overflow: "visible" }}
        >
          <div ref={(n) => (baseRefs.current[3] = n)} style={{ ...layer }}>
            <div style={{ ...layer, background: pal.pillSoft, boxShadow: soft }} />
            <div ref={darkRef} style={{ ...layer, background: color, boxShadow: `inset 0 ${0.8 * U}px 0 rgba(255, 255, 255, 0.07), ${solid}`, opacity: 0 }} />
          </div>
          <div ref={(n) => (greenRefs.current[3] = n)} style={{ ...greenStyle, boxShadow: solid }} />
          {/* idle content */}
          <span ref={addRef} style={{ position: "absolute", left: G.addInset * U, top: 0, bottom: 0, display: "flex", alignItems: "center", pointerEvents: "none" }}>
            <span
              ref={discRef}
              style={{ width: G.disc * U, height: G.disc * U, borderRadius: 9999, background: color, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}
            >
              <span style={{ width: 30.8 * U, height: 30.8 * U, display: "block", marginTop: -1.8 * U, flex: "none" }}>
                <BagIcon color={labelColor} />
              </span>
            </span>
            <span style={{ ...text(G.addFont * U, 500, ink), marginLeft: G.addGap * U }}>{addLabel}</span>
          </span>
          {/* checkout content */}
          <span
            ref={ckRef}
            style={{ position: "absolute", left: G.ckPadL * U, top: 0, bottom: 0, display: "flex", alignItems: "center", pointerEvents: "none", opacity: 0, visibility: "hidden" }}
          >
            <span style={text(G.ckFont * U, 640, labelColor)}>{checkoutLabel}</span>
            <span style={{ ...text(G.ckFont * U, 640, muted), position: "relative", marginLeft: G.ckGap * U, display: "inline-block", height: G.ckFont * U }}>
              <span ref={priceB} style={{ position: "absolute", left: 0, top: 0, visibility: "hidden" }} />
              <span ref={priceA} style={{ position: "relative", display: "inline-block" }} />
            </span>
          </span>
          {/* placed content */}
          <span
            ref={plRef}
            style={{ position: "absolute", left: G.plPadL * U, top: 0, bottom: 0, display: "flex", alignItems: "center", pointerEvents: "none", opacity: 0, visibility: "hidden" }}
          >
            <span style={{ width: G.plCheck * U, height: G.plCheck * U, display: "block", flex: "none" }}>
              <CheckIcon color={labelColor} pathRef={chkRef} />
            </span>
            <span style={{ ...text(G.plFont * U, 640, labelColor), marginLeft: G.plGap * U }}>{placedLabel}</span>
          </span>
        </button>
      </div>
    </div>
  );
}

export default CartStepper;
