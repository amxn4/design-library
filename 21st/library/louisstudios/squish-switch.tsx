"use client";
// Squish Switch by Louis Studios.
// 341 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react";

/* Squish Switch: a segmented control and switch whose thumb is a soft blob. The blob is a real
   outline rebuilt every frame from two spring-driven caps, a neck and loose droplets. */

export interface SquishSwitchOption {
  /** The value reported through onChange. */
  value: string;
  /** The visible text of the option. */
  label: string;
  /** An optional icon node drawn before the text. It inherits the text colour through currentColor. */
  icon?: React.ReactNode;
}

export interface SquishSwitchProps {
  /** The options of the control. Two options behave as a switch. Leave it out to render the showcase of three stacked controls. */
  options?: SquishSwitchOption[];
  /** The selected value when you control the component. Pair it with onChange. */
  value?: string;
  /** The value selected at first when the component keeps its own state. */
  defaultValue?: string;
  /** Called with the new value and its option when the user picks another option. */
  onChange?: (value: string, option: SquishSwitchOption) => void;
  /** The colour of the blob. The track and the text colours are derived from it. The showcase uses its own three colours unless this is set. */
  color?: string;
  /** Scale of the control, 1 is a 38 px tall track. The showcase scales itself to fit its container and uses this as an upper limit multiplier. */
  size?: number;
  /** Turns the control off: no pointer, no keyboard, dimmed. Defaults to false. */
  disabled?: boolean;
  /** Lets the piece play by itself: the blob travels between the options and bursts now and then. Any touch pauses it for a moment. Defaults to false. */
  demo?: boolean;
  /** The name of the group announced by screen readers. */
  ariaLabel?: string;
  /** Backdrop colour of the showcase stage. A single control has no backdrop. */
  background?: string;
  /** Font stack of the option text. */
  font?: string;
  /** Class name for the root element. */
  className?: string;
  /** Inline style for the root element. */
  style?: React.CSSProperties;
}

type RGB = [number, number, number];

function parseColor(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  const s = input.trim();
  let m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return [0, 1, 2].map((i) => parseInt(m![1][i] + m![1][i], 16)) as RGB;
  m = /^#([0-9a-f]{6})/i.exec(s);
  if (m) return [0, 2, 4].map((i) => parseInt(m![1].slice(i, i + 2), 16)) as RGB;
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return fallback;
}
const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB) => `rgb(${Math.round(clamp(c[0], 0, 255))}, ${Math.round(clamp(c[1], 0, 255))}, ${Math.round(clamp(c[2], 0, 255))})`;
function hueOf(c: RGB): number {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 1e-4) return 0;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}
function satOf(c: RGB): number {
  const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
  return mx === 0 ? 0 : (mx - mn) / mx;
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

const useIsoLayout = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/* ---------- geometry of the blob ---------- */

const f2 = (n: number) => (Math.round(n * 100) / 100).toString();

/** A closed clockwise circle. */
function circlePath(x: number, y: number, r: number): string {
  return `M${f2(x - r)} ${f2(y)}a${f2(r)} ${f2(r)} 0 1 1 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 1 ${f2(-2 * r)} 0Z`;
}

interface Bridge {
  p1: [number, number]; p2: [number, number]; p3: [number, number]; p4: [number, number];
  h1: [number, number]; h2: [number, number]; h3: [number, number]; h4: [number, number];
}

/** The two curved edges that join circle 1 to circle 2: tangent at both ends, pulled in to a waist. */
function bridge(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number, t1: number, t2: number, waist: number): Bridge {
  const phi = Math.atan2(y2 - y1, x2 - x1);
  const pt = (x: number, y: number, r: number, a: number): [number, number] => [x + r * Math.cos(a), y + r * Math.sin(a)];
  const p1 = pt(x1, y1, r1, phi - t1);
  const p2 = pt(x1, y1, r1, phi + t1);
  const p3 = pt(x2, y2, r2, phi + Math.PI + t2);
  const p4 = pt(x2, y2, r2, phi + Math.PI - t2);
  const span = Math.hypot(p3[0] - p1[0], p3[1] - p1[1]);
  const cs = Math.cos(t1) + Math.cos(t2);
  let h = cs < 0.06 ? span * 0.3 : ((r1 * Math.sin(t1) + r2 * Math.sin(t2)) / 2 - waist) / (0.375 * cs);
  h = clamp(h, 0, span * 0.56);
  const off = (p: [number, number], a: number): [number, number] => [p[0] + h * Math.cos(a), p[1] + h * Math.sin(a)];
  return {
    p1, p2, p3, p4,
    h1: off(p1, phi - t1 + Math.PI / 2),
    h3: off(p3, phi + t2 + Math.PI / 2),
    h2: off(p2, phi + t1 - Math.PI / 2),
    h4: off(p4, phi - t2 + (3 * Math.PI) / 2),
  };
}

interface Drop { x: number; y: number; vx: number; vy: number; r: number; r0: number; life: number; max: number; free: boolean; }

interface Sim {
  ready: boolean;
  idx: number;
  a: number; b: number; va: number; vb: number;
  s: number; vs: number;
  g: number; vg: number;
  q: number;
  mode: "rest" | "jump" | "drag" | "gone";
  dir: number;
  jumpT: number;
  travel: number;
  snapped: boolean;
  goneT: number;
  press: boolean;
  holdT: number;
  holdOk: boolean;
  burstDone: boolean;
  px: number;
  drops: Drop[];
  demoT: number;
  demoPause: number;
  last: number;
  raf: number;
  visible: boolean;
}

interface DemoStep { t: number; to?: number; hold?: boolean; }

interface ControlProps {
  options: SquishSwitchOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, option: SquishSwitchOption) => void;
  color: string;
  size: number;
  disabled: boolean;
  demo: boolean;
  script?: DemoStep[];
  loop?: number;
  seed: number;
  ariaLabel: string;
  font: string;
  reduced: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const HOLD_START = 0.3; // seconds of holding before the blob starts to swell
const HOLD_BURST = 0.9; // seconds of swelling before it bursts
const GONE_TIME = 0.55; // seconds the blob stays away after a burst

function Control({
  options,
  value,
  defaultValue,
  onChange,
  color,
  size,
  disabled,
  demo,
  script,
  loop,
  seed,
  ariaLabel,
  font,
  reduced,
  className,
  style,
}: ControlProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const controlled = value !== undefined;
  const [inner, setInner] = React.useState((() => defaultValue ?? options[0]?.value ?? "") as () => (string));
  const current = controlled ? (value as string) : inner;
  let index = options.findIndex((o) => o.value === current);
  if (index < 0) index = 0;

  const rootRef = React.useRef(null as (HTMLDivElement) | null);
  const optRefs = React.useRef(([]) as (HTMLDivElement | null)[]);
  const darkRef = React.useRef(null as (HTMLDivElement) | null);
  const bodyRef = React.useRef(null as (SVGPathElement) | null);
  const shadowRef = React.useRef(null as (SVGPathElement) | null);
  const clipRef = React.useRef(null as (SVGPathElement) | null);
  const blobRef = React.useRef(null as (SVGGElement) | null);
  const sheenRef = React.useRef(null as (SVGLineElement) | null);
  const dot1Ref = React.useRef(null as (SVGCircleElement) | null);
  const dot2Ref = React.useRef(null as (SVGCircleElement) | null);
  const segs = React.useRef(([]) as { x: number; w: number }[]);
  const rand = React.useRef(mulberry(seed * 7919 + 13));
  const sim = React.useRef(({
    ready: false, idx: index, a: 0, b: 0, va: 0, vb: 0, s: 0, vs: 0, g: 1, vg: 0, q: 0, mode: "rest", dir: 1, jumpT: 0, travel: 60,
    snapped: false, goneT: 0, press: false, holdT: 0, holdOk: false, burstDone: false, px: 0, drops: [], demoT: 0,
    demoPause: 0, last: 0, raf: 0, visible: true,
  }) as Sim);
  const pointer = React.useRef({ down: false, x0: 0, moved: false, onActive: false, id: -1 });
  const live = React.useRef({ options, index, onChange, controlled, disabled, demo, reduced, script, loop });
  live.current = { options, index, onChange, controlled, disabled, demo, reduced, script, loop };

  const H = 38 * size, INSET = 4 * size, TH = 30 * size, R = TH / 2, PADX = 11.5 * size, GAP = 3 * size, CY = H / 2;
  const geo = React.useRef({ H, R, CY, size });
  geo.current = { H, R, CY, size };

  /* colours, all derived from the one blob colour */
  const base = parseColor(color, [226, 96, 159]);
  const hue = Math.round(hueOf(base));
  const sat = satOf(base);
  const cTop = css(mix(base, [255, 255, 255], 0.34));
  const cMid = css(mix(base, [255, 255, 255], 0.2));
  const cLow = css(mix(base, [0, 0, 0], 0.05));
  const cBottom = css(mix(base, [0, 0, 0], 0.26));
  const cTrack = css(mix([23, 23, 26], base, 0.2));
  const cRim = css(mix([23, 23, 26], base, 0.3));
  const cRing = css(mix([16, 16, 18], base, 0.04));
  const cShadow = css(mix([0, 0, 0], base, 0.28));
  const cText = css(mix([255, 255, 255], base, 0.09));
  const cTextOn = `hsl(${hue}, ${Math.round(clamp(sat * 1.6) * 100)}%, 19%)`;
  const cFocus = css(mix(base, [255, 255, 255], 0.45));

  const targets = (i: number) => {
    const sg = segs.current[i] || segs.current[0] || { x: geo.current.R, w: geo.current.R * 3 };
    const r = geo.current.R;
    return { a: sg.x + r, b: Math.max(sg.x + r + 0.5, sg.x + sg.w - r) };
  };

  const draw = React.useCallback(() => {
    const S = sim.current;
    const { R: r, CY: cy, size: k } = geo.current;
    const body = bodyRef.current;
    if (!body || !S.ready) return;
    let d = "";
    const rest = targets(S.idx);
    const len = Math.max(0.5, S.b - S.a);
    const restFull = rest.b - rest.a + 2 * r;
    const e = clamp((len - (rest.b - rest.a)) / Math.min(r * 3.3, S.mode === "jump" ? S.travel * 0.84 : r * 3.3));
    const eEff = S.mode === "jump" && !S.snapped ? e : Math.min(e, 0.3);
    const tt = clamp((eEff - 0.22) / 0.78);
    const neck = tt * tt * (3 - 2 * tt);
    const fat = clamp(Math.pow(restFull / (len + 2 * r), 0.42), 0.8, 1.05);
    const tremble = S.q > 0 ? Math.sin(S.holdT * 46) * 0.012 * S.q : 0;
    const sy = (1 + S.s) * fat * S.g * (1 + 0.3 * S.q + tremble);
    const sx = (1 - 0.45 * S.s) * (0.55 + 0.45 * S.g) * (1 + 0.15 * S.q - tremble);
    const cx = (S.a + S.b) / 2;
    const X = (x: number) => cx + (x - cx) * sx;
    const Y = (y: number) => cy + (y - cy) * sy;
    const visible = S.mode !== "gone" && S.g > 0.03;
    if (visible) {
      const trailIsA = S.dir > 0;
      const rTrail = r * (1 - 0.34 * neck), rLead = r * (1 - 0.04 * neck);
      const ra = trailIsA ? rTrail : rLead, rb = trailIsA ? rLead : rTrail;
      const theta = Math.PI / 2 - 0.001 - neck * (Math.PI / 2 - 0.8);
      const waist = Math.min(ra, rb) * (1 - 0.9 * neck);
      const B = bridge(S.a, cy, ra, S.b, cy, rb, theta, theta, waist);
      const P = (p: [number, number]) => `${f2(X(p[0]))} ${f2(Y(p[1]))}`;
      d += `M${P(B.p1)}C${P(B.h1)} ${P(B.h3)} ${P(B.p3)}`;
      d += `A${f2(rb * sx)} ${f2(rb * sy)} 0 1 1 ${P(B.p4)}`;
      d += `C${P(B.h4)} ${P(B.h2)} ${P(B.p2)}`;
      d += `A${f2(ra * sx)} ${f2(ra * sy)} 0 1 1 ${P(B.p1)}Z`;
    }
    /* droplets, joined to the body by a neck while they are close */
    const rBody = r * Math.min(sx, sy) * 0.97;
    for (const p of S.drops) {
      if (p.r < 0.25) continue;
      d += circlePath(p.x, p.y, p.r);
      if (!visible || p.free) continue;
      const bx = clamp(p.x, X(S.a), X(S.b));
      const dist = Math.hypot(p.x - bx, p.y - cy);
      const reach = rBody + p.r * 3.4 + 3 * k;
      if (dist < reach && dist > rBody - p.r * 0.6) {
        const t2 = clamp((dist - rBody * 0.8) / (reach - rBody * 0.8));
        const B = bridge(bx, cy, rBody, p.x, p.y, p.r, 0.22 + 0.42 * (1 - t2), 0.55 + 0.8 * (1 - t2), p.r * (1 - 0.86 * t2) * 0.9);
        const P = (q: [number, number]) => `${f2(q[0])} ${f2(q[1])}`;
        d += `M${P(B.p1)}C${P(B.h1)} ${P(B.h3)} ${P(B.p3)}L${P(B.p4)}C${P(B.h4)} ${P(B.h2)} ${P(B.p2)}Z`;
      }
    }
    if (!d) d = "M0 0h0Z";
    body.setAttribute("d", d);
    shadowRef.current?.setAttribute("d", d);
    clipRef.current?.setAttribute("d", d);
    if (darkRef.current) {
      const cp = `path("${d}")`;
      darkRef.current.style.clipPath = cp;
      (darkRef.current.style as unknown as Record<string, string>).webkitClipPath = cp;
    }
    if (blobRef.current) blobRef.current.style.opacity = String(1 - 0.34 * S.q);
    const speed = Math.abs(S.va) + Math.abs(S.vb);
    const sheen = sheenRef.current;
    if (sheen) {
      const y = f2(Y(cy - r * 0.5));
      sheen.setAttribute("x1", f2(X(S.a) + r * 0.1));
      sheen.setAttribute("x2", f2(X(S.b) - r * 0.1));
      sheen.setAttribute("y1", y);
      sheen.setAttribute("y2", y);
      sheen.style.opacity = visible ? String(0.42 * clamp((speed - 60 * k) / (900 * k))) : "0";
    }
    if (dot1Ref.current) {
      dot1Ref.current.setAttribute("cx", f2(X(S.a) - r * 0.18 * sx));
      dot1Ref.current.setAttribute("cy", f2(Y(cy - r * 0.44)));
      dot1Ref.current.style.opacity = visible ? "0.95" : "0";
    }
    if (dot2Ref.current) {
      dot2Ref.current.setAttribute("cx", f2(X(S.b) + r * 0.38 * sx));
      dot2Ref.current.setAttribute("cy", f2(Y(cy + r * 0.4)));
      dot2Ref.current.style.opacity = visible ? "0.8" : "0";
    }
  }, []);

  const burst = () => {
    const S = sim.current;
    const { R: r, CY: cy, size: k } = geo.current;
    const rnd = rand.current;
    const cx = (S.a + S.b) / 2, half = (S.b - S.a) / 2 + r * 0.5;
    for (let i = 0; i < 22; i++) {
      const ang = (i / 22) * Math.PI * 2 + rnd() * 0.5;
      const sp = (70 + rnd() * 230) * k;
      const r0 = (1.3 + rnd() * rnd() * 3.4) * k;
      S.drops.push({
        x: cx + Math.cos(ang) * half * (0.5 + rnd() * 0.5), y: cy + Math.sin(ang) * r * 0.7,
        vx: Math.cos(ang) * sp * 1.25, vy: Math.sin(ang) * sp, r: r0, r0, life: 0, max: 0.42 + rnd() * 0.42, free: true,
      });
    }
    S.mode = "gone"; S.goneT = 0; S.g = 0; S.vg = 0; S.q = 0; S.s = 0; S.vs = 0; S.burstDone = true; S.holdOk = false;
    const t = targets(S.idx);
    S.a = t.a; S.b = t.b; S.va = 0; S.vb = 0;
  };

  const snap = () => {
    const S = sim.current;
    const { R: r, CY: cy, size: k } = geo.current;
    const rnd = rand.current;
    const d = S.dir;
    const trail = d > 0 ? S.a : S.b, lead = d > 0 ? S.b : S.a;
    const mid = trail + (lead - trail) * 0.42;
    /* the tail lets go and is pulled back in */
    S.drops.push({ x: trail, y: cy, vx: d * 260 * k, vy: 0, r: r * 0.6, r0: r * 0.6, life: 0, max: 1.2, free: false });
    for (let i = 0; i < 5; i++) {
      const up = i % 2 ? 1 : -1;
      const r0 = (1.3 + rnd() * 2.1) * k;
      S.drops.push({
        x: mid + (rnd() - 0.5) * r, y: cy + up * r * 0.2,
        vx: (rnd() - 0.65) * d * 190 * k, vy: up * (120 + rnd() * 190) * k, r: r0, r0, life: 0, max: 1.2, free: false,
      });
    }
    if (d > 0) { S.a = S.b - r * 0.25; S.va = S.vb * 0.4; } else { S.b = S.a + r * 0.25; S.vb = S.va * 0.4; }
    S.snapped = true;
    S.vs -= 0.9;
  };

  const step = (dt: number) => {
    const S = sim.current;
    const { R: r, CY: cy, size: k } = geo.current;
    const tg = targets(S.idx);
    let ta = tg.a, tb = tg.b;
    let ka = 430, za = 0.42, kb = 430, zb = 0.42;
    if (S.mode === "drag") {
      /* follow the pointer: the side facing the travel is stiff, the other side trails */
      const sg = segs.current;
      const first = sg[0], lastS = sg[sg.length - 1];
      const lo = first.x + first.w / 2, hi = lastS.x + lastS.w / 2;
      let px = S.px;
      if (px < lo) px = lo - (lo - px) * 0.18; else if (px > hi) px = hi + (px - hi) * 0.18;
      px = clamp(px, lo - 10 * k, hi + 10 * k);
      let w = first.w;
      for (let i = 0; i < sg.length - 1; i++) {
        const c0 = sg[i].x + sg[i].w / 2, c1 = sg[i + 1].x + sg[i + 1].w / 2;
        if (px >= c0) w = sg[i].w + (sg[i + 1].w - sg[i].w) * clamp((px - c0) / (c1 - c0));
      }
      ta = px - w / 2 + r; tb = px + w / 2 - r;
      const cxNow = (S.a + S.b) / 2;
      const right = px > cxNow;
      ka = right ? 190 : 900; za = right ? 0.8 : 0.7;
      kb = right ? 900 : 190; zb = right ? 0.7 : 0.8;
    } else if (S.mode === "jump") {
      S.jumpT += dt;
      const leadK = 400, leadZ = 0.5;
      let trailK = S.jumpT < 0.055 ? 0 : 70, trailZ = 1;
      if (S.snapped) { trailK = 460; trailZ = 0.4; }
      if (S.dir > 0) { kb = leadK; zb = leadZ; ka = trailK; za = trailZ; } else { ka = leadK; za = leadZ; kb = trailK; zb = trailZ; }
      const stretch = S.b - S.a - (tb - ta);
      if (!S.snapped && stretch >= Math.min(r * 3.3, S.travel * 0.84)) snap();
      const lead = S.dir > 0 ? S.b - tb : S.a - ta;
      /* a short hop never tears: once the front has arrived, the back simply follows */
      if (!S.snapped && Math.abs(lead) < 1.5 * k && S.jumpT > 0.12) { S.snapped = true; }
      if (S.snapped && Math.abs(S.a - ta) + Math.abs(S.b - tb) < 0.4 * k && Math.abs(S.va) + Math.abs(S.vb) < 6 * k) S.mode = "rest";
    }
    if (S.mode !== "gone") {
      S.va += (ka * (ta - S.a) - 2 * za * Math.sqrt(Math.max(ka, 1)) * S.va) * dt;
      S.vb += (kb * (tb - S.b) - 2 * zb * Math.sqrt(Math.max(kb, 1)) * S.vb) * dt;
      S.a += S.va * dt; S.b += S.vb * dt;
      if (S.b < S.a + 0.5) { const m = (S.a + S.b) / 2; S.a = m - 0.25; S.b = m + 0.25; }
    } else {
      S.goneT += dt;
      if (S.goneT > GONE_TIME) { S.mode = "rest"; S.g = 0.05; S.vg = 13; }
    }
    /* squash under the finger, wobble after */
    const sTarget = S.press && S.mode !== "gone" ? -0.075 : 0;
    S.vs += (520 * (sTarget - S.s) - 2 * 0.3 * Math.sqrt(520) * S.vs) * dt;
    S.s += S.vs * dt;
    if (S.mode !== "gone") {
      S.vg += (360 * (1 - S.g) - 2 * 0.32 * Math.sqrt(360) * S.vg) * dt;
      S.g += S.vg * dt;
    }
    /* hold to swell, then burst */
    if (S.press && S.holdOk && S.mode === "rest" && S.g > 0.9) {
      S.holdT += dt;
      S.q = clamp((S.holdT - HOLD_START) / HOLD_BURST);
      if (S.q >= 1) burst();
    } else if (S.q > 0) {
      S.q = Math.max(0, S.q - dt * 7);
    }
    /* droplets */
    const cxl = Math.min(S.a, S.b), cxr = Math.max(S.a, S.b);
    for (let i = S.drops.length - 1; i >= 0; i--) {
      const p = S.drops[i];
      p.life += dt;
      if (p.free) {
        const drag = Math.exp(-2.6 * dt);
        p.vx *= drag; p.vy *= drag;
        const u = p.life / p.max;
        p.r = p.r0 * (1 - u * u);
        if (u >= 1) { S.drops.splice(i, 1); continue; }
      } else {
        const bx = clamp(p.x, cxl, cxr);
        const big = p.r0 > r * 0.4;
        const kk = big ? 520 : 170, cc = big ? 30 : 7.5;
        p.vx += (kk * (bx - p.x) - cc * p.vx) * dt;
        p.vy += (kk * (cy - p.y) - cc * p.vy) * dt;
        const dist = Math.hypot(p.x - bx, p.y - cy);
        if ((dist < r * 0.55 && p.life > (big ? 0.03 : 0.12)) || p.life > p.max || S.mode === "gone") {
          S.vs += (big ? 0.9 : 0.5) * (p.r0 / r);
          S.drops.splice(i, 1);
          continue;
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  };

  const atRest = () => {
    const S = sim.current;
    const { size: k } = geo.current;
    if (S.mode !== "rest" || S.drops.length || S.press || S.q > 0) return false;
    const t = targets(S.idx);
    return Math.abs(S.a - t.a) + Math.abs(S.b - t.b) < 0.05 * k && Math.abs(S.va) + Math.abs(S.vb) < 1 * k
      && Math.abs(S.s) < 0.002 && Math.abs(S.vs) < 0.02 && Math.abs(S.g - 1) < 0.002 && Math.abs(S.vg) < 0.02;
  };

  const settle = () => {
    const S = sim.current;
    const t = targets(S.idx);
    S.a = t.a; S.b = t.b; S.va = 0; S.vb = 0; S.s = 0; S.vs = 0; S.g = 1; S.vg = 0; S.q = 0; S.mode = "rest"; S.drops.length = 0;
  };

  const animateTo = (i: number) => {
    const S = sim.current;
    if (i === S.idx) return;
    const from = S.idx;
    S.idx = i;
    if (!S.ready) return;
    if (live.current.reduced) { settle(); draw(); return; }
    if (S.mode === "gone" || S.mode === "drag") { wake(); return; }
    const tf = targets(from), tn = targets(i);
    S.travel = Math.max(geo.current.R * 2, Math.abs((tn.a + tn.b) / 2 - (tf.a + tf.b) / 2));
    S.mode = "jump"; S.dir = i > from ? 1 : -1; S.jumpT = 0; S.snapped = false; S.holdOk = false; S.q = 0;
    wake();
  };

  const choose = (i: number) => {
    const L = live.current;
    const n = L.options.length;
    if (!n) return;
    const j = ((i % n) + n) % n;
    if (j === L.index) return;
    const o = L.options[j];
    if (!L.controlled) setInner(o.value);
    L.onChange?.(o.value, o);
  };

  const runDemo = (dt: number) => {
    const S = sim.current;
    const L = live.current;
    if (!L.demo || L.reduced || L.disabled) return;
    if (S.demoPause > 0) { S.demoPause -= dt; return; }
    const n = L.options.length;
    const steps: DemoStep[] = L.script || (n === 2
      ? [{ t: 0.5, to: -1 }, { t: 1.9, to: -1 }, { t: 3.3, to: -1 }, { t: 4.7, to: -1 }, { t: 5.7, hold: true }]
      : [{ t: 0.5, to: -1 }, { t: 1.8, to: -1 }, { t: 3.1, to: -1 }, { t: 4.4, to: -1 }, { t: 5.6, hold: true }]);
    const period = L.loop || 8;
    const t0 = S.demoT, t1 = t0 + dt;
    for (const st of steps) {
      if (st.t >= t0 && st.t < t1) {
        if (st.hold) { S.press = true; S.holdOk = true; S.holdT = 0; S.burstDone = false; pointer.current.down = false; }
        else choose(st.to === undefined || st.to < 0 ? L.index + 1 : st.to);
      }
    }
    /* the pretend finger lifts once the blob has burst */
    if (S.press && !pointer.current.down && (S.burstDone || S.mode !== "rest" && S.mode !== "gone")) { S.press = false; }
    S.demoT = t1 >= period ? t1 - period : t1;
  };

  const frame = (ts: number) => {
    const S = sim.current;
    S.raf = 0;
    let dt = S.last ? (ts - S.last) / 1000 : 1 / 60;
    S.last = ts;
    dt = clamp(dt, 0, 0.05);
    runDemo(dt);
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    for (let i = 0; i < n; i++) step(dt / n);
    draw();
    const L = live.current;
    const keep = !atRest() || (L.demo && !L.reduced && !L.disabled && S.visible);
    if (keep) S.raf = requestAnimationFrame(frame); else S.last = 0;
  };
  const frameRef = React.useRef(frame);
  frameRef.current = frame;
  const wake = () => {
    const S = sim.current;
    if (S.raf || typeof requestAnimationFrame === "undefined") return;
    S.last = 0;
    S.raf = requestAnimationFrame((t) => frameRef.current(t));
  };

  /* measure the options, place the blob */
  useIsoLayout(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const S = sim.current;
      segs.current = options.map((_, i) => {
        const el = optRefs.current[i];
        return el ? { x: el.offsetLeft, w: el.offsetWidth } : { x: 0, w: 0 };
      });
      if (!segs.current.length || segs.current[0].w === 0) return;
      const first = !S.ready;
      S.ready = true;
      if (first || S.mode === "rest") { S.idx = clamp(S.idx, 0, options.length - 1); settle(); }
      draw();
    };
    measure();
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(root);
      optRefs.current.forEach((el) => el && ro!.observe(el));
    }
    return () => ro?.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.map((o) => o.label).join("|"), size, font]);

  /* follow the value */
  React.useEffect(() => {
    animateTo(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  /* the demo runs only while the control is on screen; everything stops on unmount */
  React.useEffect(() => {
    const S = sim.current;
    const root = rootRef.current;
    let io: IntersectionObserver | undefined;
    if (root && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((en) => {
        S.visible = en[0].isIntersecting;
        if (S.visible) wake();
      });
      io.observe(root);
    }
    if (reduced) { S.press = false; settle(); draw(); } else if (demo) wake();
    return () => {
      io?.disconnect();
      if (S.raf) cancelAnimationFrame(S.raf);
      S.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo, reduced, disabled]);

  /* ---------- pointer ---------- */
  const localX = (ev: React.PointerEvent) => {
    const root = rootRef.current!;
    const rect = root.getBoundingClientRect();
    const sc = rect.width / (root.offsetWidth || 1) || 1;
    return (ev.clientX - rect.left) / sc;
  };
  const nearest = (x: number) => {
    let best = 0, bd = Infinity;
    segs.current.forEach((sg, i) => {
      const dd = Math.abs(x - (sg.x + sg.w / 2));
      if (dd < bd) { bd = dd; best = i; }
    });
    return best;
  };
  const optionAt = (x: number) => {
    const sg = segs.current;
    for (let i = 0; i < sg.length; i++) {
      const hi = i === sg.length - 1 ? Infinity : (sg[i].x + sg[i].w + sg[i + 1].x) / 2;
      if (x < hi) return i;
    }
    return sg.length - 1;
  };

  const onPointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    const S = sim.current;
    if (!S.ready) return;
    const x = localX(ev);
    const i = optionAt(x);
    const P = pointer.current;
    P.down = true; P.x0 = x; P.moved = false; P.onActive = i === live.current.index; P.id = ev.pointerId;
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* not capturable */ }
    S.px = x; S.demoPause = 3.5; S.burstDone = false; S.holdT = 0;
    if (reduced) { if (!P.onActive) choose(i); return; }
    S.press = true; S.holdOk = P.onActive && S.mode === "rest";
    if (!P.onActive) choose(i);
    wake();
  };
  const onPointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const P = pointer.current;
    if (!P.down || ev.pointerId !== P.id || reduced) return;
    const S = sim.current;
    const x = localX(ev);
    if (!P.moved && Math.abs(x - P.x0) > 4 * size) {
      P.moved = true;
      S.holdOk = false;
      if (S.mode !== "gone") { S.mode = "drag"; S.drops = S.drops.filter((p) => p.free); }
    }
    if (P.moved) { S.px = x; if (S.mode === "rest") S.mode = "drag"; wake(); }
  };
  const endPointer = (ev: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const P = pointer.current;
    if (!P.down || ev.pointerId !== P.id) return;
    P.down = false;
    const S = sim.current;
    const wasHeld = S.holdT > HOLD_START;
    S.press = false; S.holdOk = false; S.demoPause = 3.5;
    if (reduced) {
      if (!cancelled && P.onActive && live.current.options.length === 2) choose(live.current.index + 1);
      return;
    }
    if (S.mode === "drag") {
      const to = cancelled ? S.idx : nearest((S.a + S.b) / 2);
      S.mode = "jump"; S.snapped = true; S.jumpT = 1; S.dir = to >= S.idx ? 1 : -1;
      if (to !== live.current.index) { S.idx = to; choose(to); }
    } else if (!cancelled && !P.moved && P.onActive && !S.burstDone && !wasHeld && live.current.options.length === 2) {
      choose(live.current.index + 1);
    }
    S.vs += 0.9;
    wake();
  };

  /* ---------- keyboard ---------- */
  const onKeyDown = (ev: React.KeyboardEvent<HTMLDivElement>, i: number) => {
    if (disabled) return;
    const n = options.length;
    let to = -1;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") to = (index + 1) % n;
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") to = (index - 1 + n) % n;
    else if (ev.key === "Home") to = 0;
    else if (ev.key === "End") to = n - 1;
    else if (ev.key === " " || ev.key === "Enter") to = n === 2 && i === index ? (index + 1) % n : i;
    if (to < 0) return;
    ev.preventDefault();
    sim.current.demoPause = 3.5;
    choose(to);
    optRefs.current[to]?.focus();
  };

  const fontSize = 15 * size;
  const rowStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: GAP,
    padding: `0 ${INSET}px`,
    height: H,
    boxSizing: "border-box",
    fontFamily: font,
    fontSize,
    fontWeight: 400,
    letterSpacing: "-0.005em",
    lineHeight: 1,
    whiteSpace: "nowrap",
  };
  const cell: React.CSSProperties = {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6 * size,
    height: TH,
    padding: `0 ${PADX}px`,
    borderRadius: R,
    boxSizing: "border-box",
    flex: "none",
  };

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={className}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endPointer(e, false)}
      onPointerCancel={(e) => endPointer(e, true)}
      style={{
        ...rowStyle,
        position: "relative",
        borderRadius: H / 2,
        background: cTrack,
        boxShadow: `inset 0 0 0 ${f2(Math.max(1, size))}px ${cRim}, 0 0 0 ${f2(1.5 * size)}px ${cRing}`,
        color: cText,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.45 : 1,
        touchAction: "pan-y",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
    >
      <style>{`.lsq-${uid}:focus{outline:none}.lsq-${uid}:focus-visible{outline:${f2(2 * size)}px solid ${cFocus};outline-offset:${f2(2 * size)}px}`}</style>
      <svg
        aria-hidden="true"
        focusable="false"
        width="100%"
        height="100%"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id={`g${uid}`} gradientUnits="userSpaceOnUse" x1="0" y1={INSET} x2="0" y2={H - INSET}>
            <stop offset="0" stopColor={cTop} />
            <stop offset="0.36" stopColor={cMid} />
            <stop offset="0.7" stopColor={cLow} />
            <stop offset="1" stopColor={cBottom} />
          </linearGradient>
          <clipPath id={`c${uid}`}>
            <path ref={clipRef} d="M0 0h0Z" />
          </clipPath>
        </defs>
        <g ref={blobRef}>
          <path ref={shadowRef} d="M0 0h0Z" fill={cShadow} opacity="0.55" transform={`translate(0 ${f2(1.6 * size)})`} />
          <path ref={bodyRef} d="M0 0h0Z" fill={`url(#g${uid})`} />
          <g clipPath={`url(#c${uid})`}>
            <line ref={sheenRef} stroke="#ffffff" strokeWidth={R * 0.3} strokeLinecap="round" style={{ opacity: 0 }} />
            <circle ref={dot1Ref} r={1.7 * size} fill="#ffffff" style={{ opacity: 0 }} />
            <circle ref={dot2Ref} r={1 * size} fill="#ffffff" style={{ opacity: 0 }} />
          </g>
        </g>
      </svg>
      {options.map((o, i) => (
        <div
          key={o.value}
          ref={(el) => { optRefs.current[i] = el; }}
          role="radio"
          aria-checked={i === index}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : i === index ? 0 : -1}
          className={`lsq-${uid}`}
          onKeyDown={(e) => onKeyDown(e, i)}
          style={cell}
        >
          {o.icon}
          <span>{o.label}</span>
        </div>
      ))}
      <div
        ref={darkRef}
        aria-hidden="true"
        style={{ ...rowStyle, position: "absolute", left: 0, top: 0, color: cTextOn, pointerEvents: "none", clipPath: 'path("M0 0h0Z")' }}
      >
        {options.map((o) => (
          <div key={o.value} style={cell}>
            {o.icon}
            <span>{o.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- the showcase: three stacked controls ---------- */

const SHOW_A: SquishSwitchOption[] = [
  { value: "now", label: "Now" },
  { value: "soon", label: "Soon" },
  { value: "later", label: "Later" },
];
const SHOW_B: SquishSwitchOption[] = [
  { value: "line", label: "Line" },
  { value: "card", label: "Card" },
];
const SHOW_C: SquishSwitchOption[] = [
  { value: "dim", label: "Dim" },
  { value: "lit", label: "Lit" },
];
const LOOP = 10;
const SCRIPT_A: DemoStep[] = [{ t: 0.4, to: 1 }, { t: 1.5, to: 2 }, { t: 4.4, to: 0 }];
const SCRIPT_B: DemoStep[] = [{ t: 2.5, to: 0 }, { t: 5.4, to: 1 }];
const SCRIPT_C: DemoStep[] = [{ t: 3.4, to: 0 }, { t: 6.2, to: 1 }, { t: 7.0, hold: true }];
const DESIGN_W = 270;
const DESIGN_H = 200;

export function SquishSwitch({
  options,
  value,
  defaultValue,
  onChange,
  color,
  size = 1,
  disabled = false,
  demo = false,
  ariaLabel = "View",
  background = "#17171a",
  font = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  className,
  style,
}: SquishSwitchProps) {
  const reduced = useReducedMotion();
  const stageRef = React.useRef(null as (HTMLDivElement) | null);
  const [fit, setFit] = React.useState(1);
  const showcase = !options || options.length < 2;

  useIsoLayout(() => {
    if (!showcase) return;
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const s = Math.min(w / DESIGN_W, h / DESIGN_H, 3.4) * clamp(size, 0.2, 1);
      setFit((prev) => (Math.abs(prev - s) < 0.001 ? prev : s));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showcase, size]);

  if (!showcase) {
    return (
      <Control
        options={options as SquishSwitchOption[]}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        color={color || "#e2609f"}
        size={size}
        disabled={disabled}
        demo={demo}
        seed={1}
        ariaLabel={ariaLabel}
        font={font}
        reduced={reduced}
        className={className}
        style={style}
      />
    );
  }

  return (
    <div
      ref={stageRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        overflow: "hidden",
        background,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <div
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          flex: "none",
          transform: `scale(${fit})`,
          transformOrigin: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 13.5,
        }}
      >
        <Control options={SHOW_A} defaultValue="now" onChange={onChange} color={color || "#e2609f"} size={1} disabled={disabled} demo={demo} script={SCRIPT_A} loop={LOOP} seed={2} ariaLabel="Sort" font={font} reduced={reduced} />
        <Control options={SHOW_B} defaultValue="card" onChange={onChange} color={color || "#6a9fe6"} size={1} disabled={disabled} demo={demo} script={SCRIPT_B} loop={LOOP} seed={3} ariaLabel="Layout" font={font} reduced={reduced} />
        <Control options={SHOW_C} defaultValue="lit" onChange={onChange} color={color || "#9cf266"} size={1} disabled={disabled} demo={demo} script={SCRIPT_C} loop={LOOP} seed={4} ariaLabel="Lamp" font={font} reduced={reduced} />
      </div>
    </div>
  );
}

export default SquishSwitch;
