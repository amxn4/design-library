"use client";

// Fortune Cookie by Louis Studios.
// 220 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react";

/*
  Fortune Cookie, Louis Studios.

  A cookie consent card with a real fortune cookie in it. Drag the cookie apart (or click it,
  or press Enter) and it cracks along a zig-zag seam, stretches its melted chocolate, snaps in
  two and unrolls a paper fortune. Accept and the halves click back together and take two bites;
  decline and the halves crumble into a line of crumbs while the title falls apart letter by
  letter. "Change my mind" bakes a fresh one.

  The cookie, its halves, the paper slip and every crumb are painted on one DPR-sharp 2D canvas
  from a cached cookie sprite, so a frame is a handful of image draws. Titles and buttons are real
  DOM text and real buttons. Every animation is a pure function of time since its action, so the
  piece is exact frame to frame, pauses offscreen and in hidden tabs, and settles instantly under
  reduced motion.
*/

/** What the visitor chose. */
export type FortuneCookieChoice = "pending" | "accepted" | "declined";

/** Props for {@link FortuneCookie}. */
export interface FortuneCookieProps {
  /** Title shown over the whole cookie, before it is broken. */
  title?: string;
  /** Hint on the wide button under the whole cookie. Clicking it breaks the cookie too. */
  hint?: string;
  /** Title shown once the cookie is open and the fortune is visible. */
  readyTitle?: string;
  /** The fortune printed on the paper slip. Wraps onto two lines. */
  fortune?: string;
  /** Small coloured line under the fortune, for example lucky numbers. Empty hides it. */
  luckyLine?: string;
  /** Text of the accept button. */
  acceptLabel?: string;
  /** Text of the decline button. */
  declineLabel?: string;
  /** Title after accepting. Its letters ripple while it rests. */
  acceptedTitle?: string;
  /** Title after declining. Three dots drop in after it, one at a time. */
  declinedTitle?: string;
  /** Text of the reset button shown after a choice. */
  changeLabel?: string;
  /** Controlled choice. Leave undefined to let the card manage it. */
  choice?: FortuneCookieChoice;
  /** Initial choice when uncontrolled. */
  defaultChoice?: FortuneCookieChoice;
  /** Called with the new choice when the visitor accepts, declines or changes their mind. */
  onChoiceChange?: (choice: FortuneCookieChoice) => void;
  /** Called when the visitor presses accept. */
  onAccept?: () => void;
  /** Called when the visitor presses decline. */
  onDecline?: () => void;
  /** Plays a looping demo (break, accept, reset, break, decline, reset) until the first real interaction. Turn off in production. */
  autoplay?: boolean;
  /** Speed multiplier for every animation. */
  speed?: number;
  /** Page colour painted behind the card. */
  background?: string;
  /** Card colour. */
  card?: string;
  /** Light centre of the cookie stage inside the card. */
  surface?: string;
  /** Darker lower edge of the cookie stage. */
  surfaceEdge?: string;
  /** Golden mid tone of the cookie. Its light and shaded tones blend from this and the two below. */
  cookie?: string;
  /** Pale highlight on the top of the cookie. */
  cookieLight?: string;
  /** Baked brown of the cookie rim and broken edges. */
  cookieDark?: string;
  /** Chocolate chip colour, also used for the melted strands and dark crumbs. */
  chocolate?: string;
  /** Paper colour of the fortune slip. */
  paper?: string;
  /** Colour of titles and labels. */
  ink?: string;
  /** Colour of the fortune text on the paper slip. Defaults to ink; set it when ink is light (a dark card), so the fortune stays readable on the paper. */
  paperInk?: string;
  /** Colour of the hint label and its icon. */
  muted?: string;
  /** Colour of the lucky line. */
  accent?: string;
  /** Fill of the light buttons. */
  button?: string;
  /** Fill of the accept button. */
  buttonPrimary?: string;
  /** Text colour on the accept button. */
  buttonPrimaryText?: string;
  /** Font stack for all text. */
  font?: string;
  /** Accessible name of the card region. */
  ariaLabel?: string;
  /** Class name on the root element. */
  className?: string;
  /** Inline style on the root element. */
  style?: React.CSSProperties;
}

/* ------------------------------------------------------------------ geometry (css px at scale 1) */

const CW = 380; // card
const CH = 322;
const CR = 29;
const HX = 8; // hero
const HY = 8;
const HW = 364;
const HH = 189;
const HR = 21;
const TITLE_Y = 227; // title centre in card space
const BY = 257; // button row
const BH = 45;
const BR = 13;
const SINGLE_X = 24;
const SINGLE_W = 332;
const PAIR_X = 20;
const PAIR_W = 340;
const PAIR_GAP = 8;

const CX = 182; // cookie centre in hero space
const CY = 88;
const R = 53;
const GROUND = 160;

// crack polyline, cookie local units of R (x, y)
const CRACK: [number, number][] = [
  [-0.03, -1.25], [-0.14, -0.86], [0.07, -0.62], [-0.18, -0.36], [0.05, -0.1], [-0.17, 0.16],
  [0.07, 0.42], [-0.14, 0.66], [0.04, 0.88], [-0.07, 1.25],
];
// four melted strands across the crack: y in units of R
const STRANDS = [-0.52, -0.2, 0.12, 0.44];

// chips: x, y (units of R), radius (units of R), squash, seed
const CHIPS: [number, number, number, number, number][] = [
  [-0.21, -0.75, 0.056, 1.0, 1], [0.25, -0.65, 0.1, 1.05, 2], [0.144, -0.285, 0.062, 1, 4],
  [0.63, -0.15, 0.112, 0.95, 5], [-0.667, -0.054, 0.077, 1, 6], [-0.117, 0.012, 0.11, 0.92, 7],
  [-0.417, 0.336, 0.096, 0.95, 8], [0.37, 0.38, 0.125, 0.9, 9], [0.766, 0.345, 0.066, 1, 10],
  [0.063, 0.718, 0.086, 0.95, 11], [0.543, 0.7, 0.058, 1, 12],
];
const GREY_CHIP: [number, number, number] = [-0.38, -0.46, 0.105];

/* ------------------------------------------------------------------ timing (seconds) */

const LOOP = 513 / 30;
const PULL_AUTO = 0.9; // auto crack length
// demo script: [time, action]
type DemoAct = "hover" | "unhover" | "press" | "pull" | "hoverAccept" | "pressAccept" | "accept" | "hoverDecline" | "pressDecline" | "decline" | "hoverChange" | "pressChange" | "change";
const DEMO: [number, DemoAct][] = [
  [0, "hover"], [2 / 30, "press"], [6 / 30, "pull"],
  [87 / 30, "hoverAccept"], [101 / 30, "pressAccept"], [102 / 30, "accept"],
  [174 / 30, "hoverChange"], [187 / 30, "pressChange"], [188.5 / 30, "change"],
  [224 / 30, "hover"], [233 / 30, "press"], [235.8 / 30, "pull"],
  [318 / 30, "hoverDecline"], [333 / 30, "pressDecline"], [334.5 / 30, "decline"],
  [457 / 30, "hoverChange"], [460 / 30, "pressChange"], [461.5 / 30, "change"],
];

/* ------------------------------------------------------------------ small maths */

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (t: number) => 1 - (1 - t) * (1 - t) * (1 - t);
const easeIn = (t: number) => t * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
function spring(t: number, w: number, z: number, v0: number) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  const a = z * w;
  return 1 - Math.exp(-a * t) * (Math.cos(wd * t) + ((a - v0) / wd) * Math.sin(wd * t));
}
function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hexRgb(c: string): [number, number, number] {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (m) {
    let h = m[1];
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const r = /rgba?\(([^)]+)\)/i.exec(c);
  if (r) {
    const p = r[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);
    return [p[0] || 0, p[1] || 0, p[2] || 0];
  }
  return [128, 128, 128];
}
const mix = (a: string, b: string, t: number) => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return `rgb(${Math.round(lerp(x[0], y[0], t))}, ${Math.round(lerp(x[1], y[1], t))}, ${Math.round(lerp(x[2], y[2], t))})`;
};
const alpha = (c: string, a: number) => {
  const x = hexRgb(c);
  return `rgba(${x[0]}, ${x[1]}, ${x[2]}, ${a})`;
};

/* ------------------------------------------------------------------ cookie outline */

function rimR(th: number) {
  return 1 + 0.014 * Math.sin(3 * th + 0.5) + 0.011 * Math.sin(5 * th + 1.3) + 0.006 * Math.sin(7 * th + 2.1);
}
function outline(ctx: CanvasRenderingContext2D, s: number, dy = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const th = (i / 96) * Math.PI * 2;
    const r = rimR(th) * s;
    const x = Math.cos(th) * r;
    const y = Math.sin(th) * r * 0.985 + dy;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
/** Half region: side -1 left of the crack, 1 right. Units of R scaled by s. */
function halfPath(ctx: CanvasRenderingContext2D, side: number, s: number) {
  ctx.beginPath();
  const far = 1.6 * side * s;
  ctx.moveTo(far, -1.6 * s);
  for (const [x, y] of CRACK) ctx.lineTo(x * s, y * s);
  ctx.lineTo(far, 1.6 * s);
  ctx.closePath();
}
function crackLine(ctx: CanvasRenderingContext2D, s: number, upto = 1) {
  ctx.beginPath();
  const n = CRACK.length - 1;
  const lim = upto * n;
  for (let i = 0; i <= n; i++) {
    const [x, y] = CRACK[i];
    if (i === 0) ctx.moveTo(x * s, y * s);
    else if (i <= lim) ctx.lineTo(x * s, y * s);
    else {
      const f = lim - (i - 1);
      if (f > 0) {
        const [px, py] = CRACK[i - 1];
        ctx.lineTo(lerp(px, x, f) * s, lerp(py, y, f) * s);
      }
      break;
    }
  }
}
function crackXAt(y: number) {
  for (let i = 1; i < CRACK.length; i++) {
    const [x0, y0] = CRACK[i - 1];
    const [x1, y1] = CRACK[i];
    if (y <= y1) return lerp(x0, x1, clamp((y - y0) / (y1 - y0)));
  }
  return CRACK[CRACK.length - 1][0];
}

type Colors = {
  cookie: string;
  cookieLight: string;
  cookieDark: string;
  chocolate: string;
  paper: string;
  ink: string;
  accent: string;
};

/** Paints the whole cookie (no ground shadow) centred in a square canvas. */
function paintSprite(c: HTMLCanvasElement, px: number, col: Colors) {
  const size = Math.ceil(R * 2.6 * px);
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  g.setTransform(px, 0, 0, px, size / 2, size / 2);
  const s = R;
  // rim (the baked side, peeking out under the face)
  outline(g, s * 1.002, 4.6);
  const rim = g.createLinearGradient(0, -s, 0, s + 5);
  rim.addColorStop(0, mix(col.cookieDark, col.cookie, 0.35));
  rim.addColorStop(0.75, col.cookieDark);
  rim.addColorStop(1, mix(col.cookieDark, "#000000", 0.18)); // ls:keep
  g.fillStyle = rim;
  g.fill();
  // face
  outline(g, s);
  const face = g.createRadialGradient(-0.08 * s, -0.36 * s, 0, -0.04 * s, -0.12 * s, 1.18 * s);
  face.addColorStop(0, col.cookieLight);
  face.addColorStop(0.3, mix(col.cookieLight, col.cookie, 0.4));
  face.addColorStop(0.56, col.cookie);
  face.addColorStop(1, mix(col.cookie, col.cookieDark, 0.42));
  g.fillStyle = face;
  g.fill();
  g.save();
  outline(g, s);
  g.clip();
  // edge darkening ring
  const ring = g.createRadialGradient(0, -0.02 * s, 0.78 * s, 0, 0, 1.02 * s);
  ring.addColorStop(0, alpha(col.cookieDark, 0));
  ring.addColorStop(1, alpha(col.cookieDark, 0.16));
  g.fillStyle = ring;
  g.fillRect(-s * 1.2, -s * 1.2, s * 2.4, s * 2.4);
  // lower shade
  const low = g.createLinearGradient(0, 0.2 * s, 0, s);
  low.addColorStop(0, alpha(col.cookieDark, 0));
  low.addColorStop(1, alpha(col.cookieDark, 0.22));
  g.fillStyle = low;
  g.fillRect(-s * 1.2, -s * 1.2, s * 2.4, s * 2.4);
  // surface cracks
  const rnd = mulberry(77);
  g.lineCap = "round";
  g.strokeStyle = alpha(col.cookieLight, 0.75);
  g.lineWidth = 0.55;
  const cracks: [number, number, number, number][] = [
    [-0.42, 0.05, 0.28, 1.2], [0.05, 0.4, 0.3, -0.2], [0.38, 0.0, 0.22, 1.8], [-0.1, 0.36, 0.18, 0.3],
  ];
  for (const [x, y, len, ang] of cracks) {
    g.beginPath();
    let px0 = x * s;
    let py0 = y * s;
    g.moveTo(px0, py0);
    let a = ang;
    for (let i = 0; i < 5; i++) {
      a += (rnd() - 0.5) * 0.9;
      px0 += Math.cos(a) * len * s * 0.2;
      py0 += Math.sin(a) * len * s * 0.2;
      g.lineTo(px0, py0);
    }
    g.stroke();
  }
  // sugar specks
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * 0.86 * s;
    g.fillStyle = i % 5 === 0 ? alpha(col.cookieDark, 0.45) : alpha("#fff4dc", 0.85); // ls:keep
    g.beginPath();
    g.arc(Math.cos(a) * d, Math.sin(a) * d, 0.35 + rnd() * 0.45, 0, Math.PI * 2);
    g.fill();
  }
  // the sunk, greyish chip
  {
    const [x, y, r] = GREY_CHIP;
    const gr = g.createRadialGradient(x * s - r * s * 0.2, y * s - r * s * 0.3, 0, x * s, y * s, r * s * 1.05);
    gr.addColorStop(0, alpha(mix(col.chocolate, "#c8b4a6", 0.55), 0.85)); // ls:keep
    gr.addColorStop(0.7, alpha(mix(col.chocolate, "#a08a7c", 0.45), 0.8)); // ls:keep
    gr.addColorStop(1, alpha(mix(col.chocolate, "#a08a7c", 0.45), 0)); // ls:keep
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x * s, y * s, r * s * 1.05, r * s * 0.95, -0.3, 0, Math.PI * 2);
    g.fill();
  }
  // chips
  for (const [x, y, r, sq, seed] of CHIPS) {
    const cr = mulberry(seed * 31);
    const cx = x * s;
    const cy = y * s;
    const rr = r * s * 1.12;
    // dough lip under the chip
    g.fillStyle = alpha(col.cookieDark, 0.28);
    g.beginPath();
    g.ellipse(cx + rr * 0.08, cy + rr * 0.22, rr * 1.12, rr * 1.0 * sq, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    const n = 7;
    const pts: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + cr() * 0.4;
      const d = rr * (0.86 + cr() * 0.26);
      pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * sq]);
    }
    for (let i = 0; i <= n; i++) {
      const p = pts[i % n];
      const q = pts[(i + 1) % n];
      const mx = (p[0] + q[0]) / 2;
      const my = (p[1] + q[1]) / 2;
      if (i === 0) g.moveTo(mx, my);
      else g.quadraticCurveTo(p[0], p[1], mx, my);
    }
    g.closePath();
    const cg = g.createRadialGradient(cx - rr * 0.35, cy - rr * 0.45, rr * 0.05, cx, cy, rr * 1.1);
    cg.addColorStop(0, mix(col.chocolate, "#b07850", 0.38)); // ls:keep
    cg.addColorStop(0.45, col.chocolate);
    cg.addColorStop(1, mix(col.chocolate, "#000000", 0.32)); // ls:keep
    g.fillStyle = cg;
    g.fill();
    g.fillStyle = alpha("#ffe9d0", 0.22); // ls:keep
    g.beginPath();
    g.ellipse(cx - rr * 0.32, cy - rr * 0.42, rr * 0.28, rr * 0.16, -0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/* ------------------------------------------------------------------ crumbs */

type Crumb = {
  x: number; y: number; vx: number; vy: number; t0: number; ground: number; r: number; ry: number;
  col: number; rot: number; g: number;
};
function crumbPos(c: Crumb, t: number): [number, number, boolean] {
  const dt = t - c.t0;
  if (dt <= 0) return [c.x, c.y, false];
  // solve landing time: y + vy dt + g dt^2 / 2 = ground
  const a = c.g / 2;
  const b = c.vy;
  const cc = c.y - c.ground;
  const disc = b * b - 4 * a * cc;
  const tl = disc > 0 ? (-b + Math.sqrt(disc)) / (2 * a) : 0;
  if (dt >= tl) return [c.x + c.vx * tl, c.ground, true];
  return [c.x + c.vx * dt, c.y + c.vy * dt + a * dt * dt, false];
}
function makeCrumbs(seed: number, n: number, t0: number, fn: (r: () => number, i: number) => Partial<Crumb>): Crumb[] {
  const r = mulberry(seed);
  const out: Crumb[] = [];
  for (let i = 0; i < n; i++) {
    const base: Crumb = { x: 0, y: 0, vx: 0, vy: 0, t0, ground: GROUND, r: 1.5, ry: 1.3, col: 0, rot: 0, g: 1700 };
    const sz = 0.7 + r() * 1.9;
    base.r = sz;
    base.ry = sz * (0.75 + r() * 0.3);
    base.rot = r() * Math.PI;
    const k = r();
    base.col = k < 0.16 ? 3 : k < 0.5 ? 0 : k < 0.8 ? 1 : 2;
    base.ground = GROUND - 8 + r() * 14;
    out.push(Object.assign(base, fn(r, i)));
  }
  return out;
}
// three crumbs that always lie under the whole cookie
const IDLE_CRUMBS: [number, number, number][] = [[149.5, 168.5, 1.5], [161.5, 152.5, 1.4], [188.5, 153.5, 2.0]];

/* ------------------------------------------------------------------ engine state */

type Phase = "idle" | "pull" | "open" | "accept" | "decline" | "reset";
type Lines = { a: string; b: string; ready: string; yes: string; no: string };

interface Eng {
  phase: Phase;
  t: number; // engine clock
  tp: number; // phase start
  pull: number; // 0..1
  pullMode: "none" | "auto" | "drag" | "heal";
  pullT0: number;
  pullFrom: number;
  snapGap: number;
  resetFrom: "accept" | "decline";
  hover: number; // target 0/1
  hoverT: number;
  hoverFrom: number;
  press: number;
  pressT: number;
  pressFrom: number;
  btnHover: "" | "accept" | "decline" | "single";
  btnPress: "" | "accept" | "decline" | "single";
  btnPressT: number;
  crumbs: Crumb[];
  bornT: number; // when the current whole cookie appeared (reset)
}

/* ------------------------------------------------------------------ component */

export function FortuneCookie({
  title = "We baked you some cookies",
  hint = "Break the cookie to choose",
  readyTitle = "Your fortune is ready",
  fortune = "You will make a wise choice in the next few seconds.",
  luckyLine = "Lucky numbers 3 8 21 34",
  acceptLabel = "Accept",
  declineLabel = "Decline",
  acceptedTitle = "Enjoy your cookie!",
  declinedTitle = "Only crumbs this time",
  changeLabel = "Change my mind",
  choice,
  defaultChoice = "pending",
  onChoiceChange,
  onAccept,
  onDecline,
  autoplay = true,
  speed = 1,
  background = "#ebe8df",
  card = "#ffffff",
  surface = "#faf7f0",
  surfaceEdge = "#f0ece1",
  cookie = "#dfab66", // ls:keep (a baked cookie stays cookie coloured)
  cookieLight = "#f2d5a3", // ls:keep
  cookieDark = "#8f5527", // ls:keep
  chocolate = "#4f2a12", // ls:keep
  paper = "#fcf9f2",
  ink = "#15120d",
  paperInk,
  muted = "#6f6b63",
  accent = "#b8443b",
  button = "#f2efe6",
  buttonPrimary = "#1d1a15",
  buttonPrimaryText = "#ffffff",
  font = '"Inter Display", Inter, -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  ariaLabel = "Cookie consent",
  className,
  style,
}: FortuneCookieProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const cardRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const titleRef = React.useRef(null as HTMLDivElement | null);
  const singleRef = React.useRef(null as HTMLButtonElement | null);
  const declineRef = React.useRef(null as HTMLButtonElement | null);
  const acceptRef = React.useRef(null as HTMLButtonElement | null);
  const hintLblRef = React.useRef(null as HTMLSpanElement | null);
  const changeLblRef = React.useRef(null as HTMLSpanElement | null);
  const declineLblRef = React.useRef(null as HTMLSpanElement | null);
  const acceptLblRef = React.useRef(null as HTMLSpanElement | null);
  const cookieBtnRef = React.useRef(null as HTMLDivElement | null);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const cls = `lsfc${uid}`;

  const [announce, setAnnounce] = React.useState(title);
  type CookieApi = {
    act: (a: DemoAct | "accept" | "decline" | "change", user?: boolean) => void;
    sync: (c: FortuneCookieChoice) => void;
  };
  const apiRef = React.useRef(null as CookieApi | null);

  const cbRef = React.useRef({ onChoiceChange, onAccept, onDecline });
  cbRef.current = { onChoiceChange, onAccept, onDecline };

  const colors: Colors = { cookie, cookieLight, cookieDark, chocolate, paper, ink, accent };
  const colorKey = JSON.stringify(colors) + font;
  const lines: Lines = { a: title, b: readyTitle, ready: readyTitle, yes: acceptedTitle, no: declinedTitle };
  const linesKey = [title, readyTitle, acceptedTitle, declinedTitle, fortune, luckyLine].join("|");

  // ---------------------------------------------------------------- engine
  React.useEffect(() => {
    const root = rootRef.current!;
    const cardEl = cardRef.current!;
    const canvas = canvasRef.current!;
    const titleEl = titleRef.current!;
    const single = singleRef.current!;
    const dec = declineRef.current!;
    const acc = acceptRef.current!;
    const hintLbl = hintLblRef.current!;
    const changeLbl = changeLblRef.current!;
    const decLbl = declineLblRef.current!;
    const accLbl = acceptLblRef.current!;
    const cookieBtn = cookieBtnRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reduced = !!reduce?.matches;
    const sprite = document.createElement("canvas");
    const layer = document.createElement("canvas");
    let scale = 1;
    let dpr = 1;
    let px = 1;

    // ---------- title lines (imperative letter spans)
    type Line = { el: HTMLDivElement; spans: HTMLSpanElement[]; text: string; split: number };
    const mkLine = (text: string): Line => {
      const el = document.createElement("div");
      el.className = `${cls}-line`;
      el.setAttribute("aria-hidden", "true");
      const spans: HTMLSpanElement[] = [];
      for (const ch of Array.from(text)) {
        const s = document.createElement("span");
        s.textContent = ch === " " ? " " : ch;
        s.className = `${cls}-ch`;
        el.appendChild(s);
        spans.push(s);
      }
      titleEl.appendChild(el);
      // split at the space closest to the middle
      let split = Math.floor(text.length / 2);
      let best = 1e9;
      Array.from(text).forEach((ch, i) => {
        if (ch === " " && Math.abs(i - text.length / 2) < best) {
          best = Math.abs(i - text.length / 2);
          split = i;
        }
      });
      return { el, spans, text, split };
    };
    titleEl.textContent = "";
    const L = {
      a: mkLine(lines.a),
      ready: mkLine(lines.ready),
      yes: mkLine(lines.yes),
      no: mkLine(lines.no + "..."),
    };
    const noDots = L.no.spans.length - 3;
    // a crumb caught in the crack of the first title
    const dot = document.createElement("span");
    dot.className = `${cls}-dot`;
    titleEl.appendChild(dot);
    let dotX = -100;
    const measureDot = () => {
      const sp = L.a.spans[L.a.split];
      if (sp) dotX = sp.offsetLeft + sp.offsetWidth * 0.35;
    };

    // ---------- state
    const E: Eng = {
      phase: "idle", t: 0, tp: -10, pull: 0, pullMode: "none", pullT0: 0, pullFrom: 0, snapGap: 0,
      resetFrom: "accept", hover: 0, hoverT: -10, hoverFrom: 0, press: 0, pressT: -10, pressFrom: 0,
      btnHover: "", btnPress: "", btnPressT: -10, crumbs: [], bornT: -10,
    };
    let demo = !!autoplay && choice === undefined && !reduced;
    let demoT = 0;
    let demoIdx = 0;

    // actions are stamped with their exact time (demo steps land between frames)
    let at: number | null = null;
    const T = () => (at === null ? E.t : at);
    const setPhase = (p: Phase) => {
      E.phase = p;
      E.tp = T();
      const txt = p === "idle" || p === "pull" ? lines.a : p === "open" ? lines.ready : p === "accept" ? lines.yes : p === "decline" ? lines.no : lines.a;
      setAnnounce(txt);
    };
    const hoverV = () => {
      const k = smooth(seg(E.t, E.hoverT, E.hoverT + 0.28));
      return lerp(E.hoverFrom, E.hover, k);
    };
    const pressV = () => {
      const k = smooth(seg(E.t, E.pressT, E.pressT + 0.12));
      return lerp(E.pressFrom, E.press, k);
    };
    const setHover = (v: number) => {
      if (E.hover === v) return;
      E.hoverFrom = hoverV();
      E.hover = v;
      E.hoverT = T();
    };
    const setPress = (v: number) => {
      if (E.press === v) return;
      E.pressFrom = pressV();
      E.press = v;
      E.pressT = T();
    };

    // auto pull curve: [t, pull]
    const PULLK: [number, number][] = [
      [0, 0], [0.04, 0.03], [0.07, 0.08], [0.1, 0.12], [0.18, 0.15], [0.25, 0.33], [0.3, 0.4],
      [0.75, 0.41], [0.77, 0.47], [0.8, 0.62], [0.83, 0.74], [0.87, 0.92], [0.9, 1.0],
    ];
    const pullCurve = (t: number) => {
      if (t <= 0) return 0;
      for (let i = 1; i < PULLK.length; i++) {
        if (t <= PULLK[i][0]) {
          const [t0, v0] = PULLK[i - 1];
          const [t1, v1] = PULLK[i];
          return lerp(v0, v1, (t - t0) / (t1 - t0));
        }
      }
      return 1;
    };
    const gapOf = (p: number) => Math.max(0, p - 0.06) / 0.94 * 36;

    const startPull = (mode: "auto" | "drag") => {
      if (E.phase !== "idle" && E.phase !== "pull") return;
      if (E.phase === "idle") setPhase("pull");
      E.pullMode = mode;
      E.pullT0 = T();
      E.pullFrom = E.pull;
    };
    const snap = () => {
      E.snapGap = gapOf(E.pull);
      E.pullMode = "none";
      setPhase("open");
      setPress(0);
      setHover(0);
      // burst of crumbs out of the break
      E.crumbs = E.crumbs.concat(
        makeCrumbs(11, 18, T(), (r, i) => ({
          x: CX - 4 + (r() - 0.5) * 16,
          y: CY - 10 + (r() - 0.5) * 50,
          vx: (r() - 0.5) * 120,
          vy: -(260 + r() * 300),
          ground: GROUND - 10 + r() * 12 + (i % 3) * 2,
        })),
      );
    };
    const doAccept = (user: boolean) => {
      if (E.phase !== "open") return;
      setPhase("accept");
      const t = T();
      // bite crumbs, two bites
      for (const [k, dt] of [[0, 0.85], [1, 0.95]] as [number, number][]) {
        E.crumbs = E.crumbs.concat(
          makeCrumbs(40 + k, 12, t + dt, (r) => ({
            x: CX + R * 0.62 + (r() - 0.5) * 10,
            y: CY - R * 0.66 + (r() - 0.5) * 8,
            vx: 30 + r() * 110,
            vy: -(120 + r() * 220),
            g: 1300,
            ground: GROUND - 6 + r() * 10,
          })),
        );
      }
      if (user) {
        cbRef.current.onAccept?.();
        cbRef.current.onChoiceChange?.("accepted");
      }
    };
    const doDecline = (user: boolean) => {
      if (E.phase !== "open") return;
      setPhase("decline");
      const t = T();
      // the halves crumble into a line of crumbs across the stage
      const LH = halfPose(-1, 1);
      const RH = halfPose(1, 1);
      for (const [side, H] of [[-1, LH], [1, RH]] as [number, { x: number; y: number }][]) {
        E.crumbs = E.crumbs.concat(
          makeCrumbs(side < 0 ? 91 : 92, 34, t + 0.45, (r) => {
            const a = r() * Math.PI * 2;
            const d = Math.sqrt(r()) * R * 0.55;
            const x = H.x + Math.cos(a) * d * 0.6;
            return {
              x,
              y: H.y + Math.sin(a) * d,
              vx: side * (20 + r() * 150) + (r() - 0.5) * 60,
              vy: -(60 + r() * 230),
              g: 1500,
              ground: GROUND - 9 + r() * 14,
              t0: t + 0.45 + r() * 0.35,
            };
          }),
        );
      }
      E.crumbs = E.crumbs.concat(
        makeCrumbs(93, 40, t + 0.5, (r) => ({
          x: 10 + r() * 344,
          y: GROUND - 40 - r() * 60,
          vx: (r() - 0.5) * 30,
          vy: r() * 40,
          g: 1400,
          ground: GROUND - 9 + r() * 14,
          t0: t + 0.5 + r() * 0.4,
        })),
      );
      if (user) {
        cbRef.current.onDecline?.();
        cbRef.current.onChoiceChange?.("declined");
      }
    };
    const doChange = (user: boolean) => {
      if (E.phase !== "accept" && E.phase !== "decline") return;
      E.resetFrom = E.phase;
      E.pull = 0;
      setPhase("reset");
      if (user) cbRef.current.onChoiceChange?.("pending");
    };

    // poses of each half: k = 0 joined (pull gap applies), 1 fortune
    function halfPose(side: number, k: number, gap = 0) {
      const cen = side * 22.5;
      const joined = { x: CX + cen + side * gap / 2, y: CY + 2.2 * (side < 0 ? 1 : 0.6), a: side * gap * 0.0035 };
      const open = side < 0 ? { x: 64, y: 99.5, a: -0.27 } : { x: 299, y: 98, a: 0.22 };
      return { x: lerp(joined.x, open.x, k), y: lerp(joined.y, open.y, k), a: lerp(joined.a, open.a, k), cen };
    }

    // ---------- layout
    const layout = () => {
      const r = root.getBoundingClientRect();
      const w = r.width || 380;
      const h = r.height || 360;
      scale = Math.min(1, (w - 24) / CW, (h - 24) / CH);
      if (!(scale > 0)) scale = 1;
      cardEl.style.transform = `translate(-50%, -50%) scale(${scale})`;
      dpr = Math.min(3, window.devicePixelRatio || 1);
      px = scale * dpr;
      const bw = Math.round(HW * px);
      const bh = Math.round(HH * px);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      paintSprite(sprite, px * 1.0, colors);
      measureDot();
      layer.width = sprite.width;
      layer.height = sprite.height;
    };

    // ---------- drawing helpers
    const drawShadow = (x: number, y: number, rx: number, a: number) => {
      if (a <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.22);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(92, 68, 44, ${0.55 * a})`);
      g.addColorStop(0.5, `rgba(110, 86, 60, ${0.3 * a})`);
      g.addColorStop(1, "rgba(120, 95, 70, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const blit = (img: HTMLCanvasElement) => {
      const hs = img.width / 2 / px;
      ctx.drawImage(img, -hs, -hs, hs * 2, hs * 2);
    };
    // whole cookie with optional seam, bites and blur
    const drawWhole = (x: number, y: number, rot: number, sc: number, op: number, blur: number, seam: number, bites: number[]) => {
      if (op <= 0.001) return;
      let img: HTMLCanvasElement = sprite;
      if (seam > 0 || bites.some((b) => b > 0)) {
        const g = layer.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, layer.width, layer.height);
        g.drawImage(sprite, 0, 0);
        g.setTransform(px, 0, 0, px, layer.width / 2, layer.height / 2);
        if (seam > 0) {
          g.save();
          outline(g, R);
          g.clip();
          g.lineJoin = "round";
          g.globalAlpha = seam;
          crackLine(g, R);
          g.strokeStyle = alpha(colors.cookieLight, 0.9);
          g.lineWidth = 1.6;
          g.translate(0.7, 0.5);
          g.stroke();
          g.translate(-0.7, -0.5);
          crackLine(g, R);
          g.strokeStyle = mix(colors.cookieDark, colors.cookie, 0.25);
          g.lineWidth = 1.0;
          g.stroke();
          g.restore();
        }
        // each bite is a row of overlapping tooth marks cut out of the top right edge
        const BITES: [number, number][][] = [[[-1.22, 0.2], [-0.98, 0.19]], [[-0.74, 0.2], [-0.5, 0.17]]];
        bites.forEach((b, i) => {
          if (b <= 0) return;
          const marks = BITES[i];
          g.save();
          g.globalCompositeOperation = "destination-out";
          for (const [a, r] of marks) {
            g.beginPath();
            g.arc(Math.cos(a) * R * 1.03, Math.sin(a) * R * 1.03, r * R * (0.4 + 0.6 * b), 0, Math.PI * 2);
            g.fill();
          }
          g.restore();
          // baked edge inside the bite
          g.save();
          g.globalCompositeOperation = "source-atop";
          g.strokeStyle = alpha(colors.cookieLight, 0.85);
          g.lineWidth = 1.6;
          for (const [a, r] of marks) {
            g.beginPath();
            g.arc(Math.cos(a) * R * 1.03, Math.sin(a) * R * 1.03, r * R * (0.4 + 0.6 * b) + 0.9, 0, Math.PI * 2);
            g.stroke();
          }
          g.restore();
        });
        img = layer;
      }
      ctx.save();
      ctx.globalAlpha = op;
      if (blur > 0.05) ctx.filter = `blur(${blur * scale}px)`;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      blit(img);
      ctx.restore();
    };
    // one half, posed
    const drawHalf = (side: number, pose: { x: number; y: number; a: number; cen: number }, op: number, sc = 1, tails = 0, edge = 1, crumble = 0) => {
      if (op <= 0.001) return;
      ctx.save();
      ctx.globalAlpha = op;
      ctx.translate(pose.x, pose.y);
      ctx.rotate(pose.a);
      ctx.scale(sc, sc);
      ctx.translate(-pose.cen, 0);
      ctx.save();
      halfPath(ctx, side, R);
      ctx.clip();
      blit(sprite);
      // broken cross-section along the crack
      if (edge > 0) {
        ctx.save();
        outline(ctx, R, 2.5);
        ctx.clip();
        ctx.lineJoin = "round";
        ctx.globalAlpha = op * edge;
        crackLine(ctx, R);
        ctx.strokeStyle = mix(colors.cookieLight, "#fff6e6", 0.35); // ls:keep
        ctx.lineWidth = 7.5;
        ctx.stroke();
        crackLine(ctx, R);
        ctx.strokeStyle = mix(colors.cookie, colors.cookieDark, 0.35);
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }
      // pitting as it crumbles: dark crumbs and holes spread across the half
      if (crumble > 0) {
        const r = mulberry(side < 0 ? 501 : 502);
        for (let i = 0; i < 46; i++) {
          const a = r() * Math.PI * 2;
          const d = Math.sqrt(r()) * R * 0.95;
          const x = Math.cos(a) * d;
          const y = Math.sin(a) * d;
          const on = clamp((crumble - r() * 0.7) * 4);
          if (on <= 0) continue;
          ctx.globalAlpha = op * on * 0.85;
          ctx.fillStyle = i % 2 === 1 ? colors.chocolate : mix(colors.cookie, colors.cookieDark, 0.5);
          ctx.beginPath();
          ctx.arc(x, y, 1.1 + r() * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = op;
      }
      ctx.restore();
      // dangling chocolate tails after the snap
      if (tails > 0) {
        ctx.strokeStyle = colors.chocolate;
        ctx.lineCap = "round";
        ctx.lineWidth = 2.6;
        STRANDS.forEach((sy, i) => {
          const ex = crackXAt(sy) * R;
          const ey = sy * R;
          const len = tails * (9 + (i % 2) * 4);
          ctx.beginPath();
          ctx.moveTo(ex - side * 1.5, ey);
          ctx.quadraticCurveTo(ex - side * len * 0.6, ey + len * 0.25, ex - side * len, ey + len * 0.55);
          ctx.stroke();
        });
      }
      ctx.restore();
    };
    const drawCrumbs = (t: number, op: number, filter?: (c: Crumb, i: number) => number) => {
      const pal = [colors.cookie, mix(colors.cookie, colors.cookieLight, 0.55), mix(colors.cookie, colors.cookieDark, 0.45), colors.chocolate];
      E.crumbs.forEach((c, i) => {
        if (t < c.t0) return;
        const f = filter ? filter(c, i) : 1;
        if (f <= 0) return;
        const [x, y] = crumbPos(c, t);
        ctx.globalAlpha = op * f;
        ctx.fillStyle = pal[c.col];
        ctx.beginPath();
        ctx.ellipse(x, y, c.r, c.ry, c.rot, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    const drawIdleCrumbs = (op: number) => {
      if (op <= 0) return;
      ctx.globalAlpha = op;
      ctx.fillStyle = mix(colors.cookie, colors.cookieDark, 0.3);
      for (const [x, y, r] of IDLE_CRUMBS) {
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.85, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    // fortune slip
    const slipFont = (w: number, sz: number) => `${w} ${sz}px ${font}`;
    const wrapFortune = (() => {
      const words = fortune.split(/\s+/);
      ctx.font = slipFont(500, 12.4);
      let best: [string, string] = [fortune, ""];
      let bestW = 1e9;
      for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(" ");
        const b = words.slice(i).join(" ");
        const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
        if (ctx.measureText(a).width >= ctx.measureText(b).width && w < bestW) {
          bestW = w;
          best = [a, b];
        }
      }
      return best;
    })();
    const drawSlip = (cx: number, cy: number, rot: number, sc: number, op: number, textOp: number, textBlur: number) => {
      if (op <= 0.001 || sc <= 0.01) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      const w = 214;
      const h = 67;
      ctx.globalAlpha = op;
      ctx.shadowColor = "rgba(90, 70, 40, 0.16)";
      ctx.shadowBlur = 14 * px;
      ctx.shadowOffsetY = 6 * px;
      const pg = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      pg.addColorStop(0, mix(paper, "#ffffff", 0.5));
      pg.addColorStop(1, mix(paper, "#efe6d4", 0.35));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.rect(-w / 2, -h / 2, w, h);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(120, 100, 70, 0.10)";
      ctx.lineWidth = 0.6;
      ctx.strokeRect(-w / 2, -h / 2, w, h);
      if (textOp > 0.001) {
        ctx.globalAlpha = op * textOp;
        if (textBlur > 0.05) ctx.filter = `blur(${textBlur * scale}px)`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = paperInk ?? ink;
        ctx.font = slipFont(500, 12.4);
        ctx.fillText(wrapFortune[0], 0, -11.6);
        ctx.fillText(wrapFortune[1], 0, 4.4);
        if (luckyLine) {
          ctx.fillStyle = accent;
          ctx.font = slipFont(500, 10.4);
          ctx.fillText(luckyLine, 0, 22.6);
        }
      }
      ctx.restore();
    };
    // melted strands across the gap while pulling
    const drawStrands = (gap: number, op: number) => {
      if (gap <= 0.5 || op <= 0) return;
      ctx.save();
      ctx.globalAlpha = op;
      ctx.lineCap = "round";
      STRANDS.forEach((sy, i) => {
        const ex = CX + crackXAt(sy) * R;
        const ey = CY + sy * R + 1;
        const x0 = ex - gap / 2 - 2;
        const x1 = ex + gap / 2 + 2;
        const sag = 1 + gap * (0.1 + 0.03 * (i % 2));
        const thin = clamp(1 - gap / 110, 0.6, 1);
        ctx.strokeStyle = colors.chocolate;
        ctx.lineWidth = 3.7 * thin;
        ctx.beginPath();
        ctx.moveTo(x0, ey);
        ctx.bezierCurveTo(x0 + gap * 0.3, ey + sag, x1 - gap * 0.3, ey + sag, x1, ey);
        ctx.stroke();
        ctx.strokeStyle = alpha("#c99a72", 0.5); // ls:keep
        ctx.lineWidth = 1.3 * thin;
        ctx.beginPath();
        ctx.moveTo(x0, ey - 0.6);
        ctx.bezierCurveTo(x0 + gap * 0.3, ey + sag - 0.8, x1 - gap * 0.3, ey + sag - 0.8, x1, ey - 0.6);
        ctx.stroke();
      });
      ctx.restore();
    };

    // ---------- title letter styling
    const styleLetter = (s: HTMLSpanElement, op: number, dx: number, dy: number, blur: number, rot = 0, sc = 1) => {
      const o = clamp(op);
      s.style.opacity = o < 0.002 ? "0" : String(Math.round(o * 1000) / 1000);
      s.style.transform = dx || dy || rot || sc !== 1 ? `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})` : "";
      s.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
    };
    const hideLine = (l: Line) => {
      if (l.el.style.visibility !== "hidden") l.el.style.visibility = "hidden";
    };
    const showLine = (l: Line) => {
      if (l.el.style.visibility !== "visible") l.el.style.visibility = "visible";
    };
    // A: whole-cookie title, cracks with the cookie and slides apart on the break
    const titleA = (gapCss: number, out: number, inK: number) => {
      // out: 0..1 break-out; inK: 0..1 entering after reset (1 = settled)
      const l = L.a;
      showLine(l);
      const crackD = clamp(gapCss / 36) * 2.2;
      let open = crackD;
      l.spans.forEach((s, i) => {
        const side = i < l.split ? -1 : i > l.split ? 1 : 0;
        if (out > 0) {
          const k = easeOut(out);
          styleLetter(s, 1 - smooth(clamp(out * 1.15)), side * (crackD + 22 * k), 2 * k, 4.5 * k);
        } else if (inK < 1) {
          const k = easeOut(inK);
          const rest = 1.6 * (1 - smooth(clamp((inK - 0.4) / 0.6)));
          open = rest;
          styleLetter(s, smooth(clamp(inK * 2)), side * (18 * (1 - k) + rest), 1.5 * (1 - k), 6 * (1 - k) * (1 - k));
        } else {
          styleLetter(s, 1, side * crackD, 0, 0);
        }
      });
      const dOp = out > 0 ? clamp(crackD) * (1 - clamp(out * 3)) : inK < 1 ? clamp(open) * smooth(clamp(inK * 1.4)) : clamp(crackD * 1.5);
      dot.style.opacity = dOp < 0.01 ? "0" : dOp.toFixed(3);
      dot.style.transform = `translate(${dotX.toFixed(2)}px, 0)`;
    };
    // ---------- buttons
    const setBtn = (b: HTMLElement, x: number, w: number, bg: string, op: number, sc: number, rl: number, rr: number, live: boolean) => {
      b.style.left = `${x}px`;
      b.style.width = `${Math.max(0, w)}px`;
      b.style.background = bg;
      b.style.opacity = op < 0.002 ? "0" : String(Math.round(op * 1000) / 1000);
      b.style.transform = sc !== 1 ? `scale(${sc.toFixed(3)})` : "";
      b.style.borderRadius = `${rl}px ${rr}px ${rr}px ${rl}px`;
      b.style.pointerEvents = live ? "auto" : "none";
      b.tabIndex = live ? 0 : -1;
      if (live) b.removeAttribute("aria-hidden");
      else b.setAttribute("aria-hidden", "true");
    };
    const setLbl = (el: HTMLElement, op: number, blur: number) => {
      el.style.opacity = op < 0.002 ? "0" : String(Math.round(op * 1000) / 1000);
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
    };
    const btnScale = (which: "accept" | "decline" | "single") => (E.btnPress === which ? 1 - 0.03 * smooth(seg(E.t, E.btnPressT, E.btnPressT + 0.08)) : 1);
    const hov = (which: string, base: string, dark: string) => (E.btnHover === which ? dark : base);
    const buttonDim = mix(button, ink, 0.05);
    const primaryHover = mix(buttonPrimary, "#ffffff", 0.08);

    // m: 0 single, 1 pair.  dark: 0..1 accept fill darkness. lbl: pair label opacity
    const buttonsPair = (m: number, dark: number, lblOp: number, lblBlur: number, live: boolean) => {
      const half = (SINGLE_W - 0) / 2;
      const dx = lerp(SINGLE_X, PAIR_X, m);
      const gap = PAIR_GAP * m;
      const bw = lerp(half, (PAIR_W - PAIR_GAP) / 2, m);
      const rin = BR * m;
      const accBg = dark >= 1 ? hov("accept", buttonPrimary, primaryHover) : mix(button, buttonPrimary, dark);
      setBtn(dec, dx, bw, hov("decline", button, buttonDim), 1, btnScale("decline"), BR, rin, live);
      setBtn(acc, dx + bw + gap, bw, accBg, 1, btnScale("accept"), rin, BR, live);
      setLbl(decLbl, lblOp, lblBlur);
      setLbl(accLbl, lblOp, lblBlur);
      setBtn(single, SINGLE_X, SINGLE_W, button, 0, 1, BR, BR, false);
    };
    const buttonsSingle = (hintOp: number, hintBlur: number, chOp: number, chBlur: number, live: boolean, bg = button) => {
      setBtn(single, SINGLE_X, SINGLE_W, E.btnHover === "single" && chOp > 0.5 ? buttonDim : bg, 1, btnScale("single"), BR, BR, live);
      setLbl(hintLbl, hintOp, hintBlur);
      setLbl(changeLbl, chOp, chBlur);
      setBtn(dec, SINGLE_X, SINGLE_W / 2, button, 0, 1, BR, 0, false);
      setBtn(acc, SINGLE_X + SINGLE_W / 2, SINGLE_W / 2, button, 0, 1, 0, BR, false);
      single.setAttribute("aria-label", chOp > hintOp ? changeLabel : hint);
    };
    // pair fading back to one (after a choice): k 0..1 grey, merge 0..1, label in
    const buttonsMerge = (grey: number, merge: number, chOp: number, chBlur: number, live: boolean) => {
      if (merge < 1) {
        const m = 1 - merge;
        const half = SINGLE_W / 2;
        const dx = lerp(SINGLE_X, PAIR_X, m);
        const gap = PAIR_GAP * m;
        const bw = lerp(half, (PAIR_W - PAIR_GAP) / 2, m);
        const rin = BR * m;
        setBtn(dec, dx, bw, mix(button, buttonDim, 0), 1, 1, BR, rin, false);
        setBtn(acc, dx + bw + gap, bw, mix(buttonPrimary, button, Math.min(1, 0.0 + grey)), 1, 1, rin, BR, false);
        const lo = 1 - smooth(clamp(grey * 1.6));
        setLbl(decLbl, lo, (1 - lo) * 3);
        setLbl(accLbl, lo, (1 - lo) * 3);
        setBtn(single, SINGLE_X, SINGLE_W, button, 0, 1, BR, BR, false);
        setLbl(changeLbl, 0, 0);
        setLbl(hintLbl, 0, 0);
      } else {
        buttonsSingle(0, 0, chOp, chBlur, live);
      }
    };

    // ---------- frame
    const render = () => {
      const t = E.t;
      const pt = t - E.tp;
      ctx.setTransform(px, 0, 0, px, 0, 0);
      ctx.clearRect(0, 0, HW, HH);
      ctx.filter = "none";

      const hv = hoverV();
      const pv = pressV();
      // hover leans the cookie a little clockwise; the lean lets go as the crack opens
      const wob = hv * 0.12 * (1 - clamp(E.pull / 0.06));

      // hide all title lines by default each frame
      hideLine(L.ready);
      hideLine(L.yes);
      hideLine(L.no);
      hideLine(L.a);
      dot.style.opacity = "0";

      if (E.phase === "idle" || E.phase === "pull") {
        const born = clamp((t - E.bornT) / 0.45);
        const p = E.pull;
        const gap = gapOf(p);
        const line = clamp(p / 0.07);
        const sc = 1 - 0.035 * pv * (1 - clamp(gap / 12));
        // ground shadow
        drawShadow(CX, CY + R * 1.06, R * 0.98 + gap * 0.5, 1);
        drawIdleCrumbs(1);
        if (E.phase === "pull" && p > 0) {
          // paper visible through the widening crack
          if (gap > 0.3) {
            ctx.save();
            ctx.fillStyle = mix(paper, "#ffffff", 0.6);
            ctx.beginPath();
            const n = CRACK.length;
            for (let i = 0; i < n; i++) {
              const [x, y] = CRACK[i];
              const yy = clamp(y, -0.98, 0.98);
              const xx = CX + crackXAt(yy) * R - gap / 2 - 1;
              if (i === 0) ctx.moveTo(xx, CY + yy * R);
              else ctx.lineTo(xx, CY + yy * R);
              void x;
            }
            for (let i = n - 1; i >= 0; i--) {
              const yy = clamp(CRACK[i][1], -0.98, 0.98);
              ctx.lineTo(CX + crackXAt(yy) * R + gap / 2 + 1, CY + yy * R);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          drawStrands(gap, 1);
          const lp = halfPose(-1, 0, gap);
          const rp = halfPose(1, 0, gap);
          if (gap < 0.3) {
            // a single cookie with a growing crack line
            drawWhole(CX, CY, wob, sc, 1, 0, 0, []);
            ctx.save();
            ctx.translate(CX, CY);
            ctx.rotate(wob);
            ctx.scale(sc, sc);
            outline(ctx, R);
            ctx.clip();
            crackLine(ctx, R, line);
            ctx.strokeStyle = mix(colors.cookieDark, colors.chocolate, 0.4);
            ctx.lineWidth = 1.5;
            ctx.lineJoin = "round";
            ctx.stroke();
            ctx.restore();
          } else {
            drawHalf(-1, lp, 1, sc, 0, clamp(gap / 6));
            drawHalf(1, rp, 1, sc, 0, clamp(gap / 6));
          }
        } else {
          // whole cookie, maybe being born after a reset
          const k = easeOut(born);
          drawWhole(CX, CY - 12 * (1 - k), wob, (0.9 + 0.1 * k) * (1 - 0.035 * pv), smooth(clamp(born * 1.6)), 5 * (1 - smooth(born)), 0, []);
        }
        // title
        const inK = clamp((t - E.bornT - 0.05) / 0.5);
        titleA(gap, 0, inK);
        buttonsSingle(smooth(clamp((t - E.bornT - 0.1) / 0.2)), 3 * (1 - smooth(clamp((t - E.bornT - 0.1) / 0.2))), 0, 0, true);
      } else if (E.phase === "open") {
        const k = spring(pt, 5.25, 0.82, 5.5);
        const gap0 = E.snapGap;
        const lp = halfPose(-1, k, gap0 * (1 - Math.min(1, k)));
        const rp = halfPose(1, k, gap0 * (1 - Math.min(1, k)));
        const lpo = halfPose(-1, 1);
        const rpo = halfPose(1, 1);
        // the halves' own shadows
        drawShadow(lp.x + 4, CY + R * 1.06 + 4 * k, R * 0.62, 1);
        drawShadow(rp.x - 4, CY + R * 1.06 + 4 * k, R * 0.62, 1);
        // slip
        const so = smooth(seg(pt, 0.04, 0.3));
        const rot = -0.045 * Math.min(1.05, k);
        drawSlip(CX + 0.5, 90 + 3 * (1 - k), rot, 1, so, smooth(seg(pt, 0.5, 0.78)), 4 * (1 - smooth(seg(pt, 0.5, 0.78))));
        drawCrumbs(t, 1);
        void lpo; void rpo;
        drawHalf(-1, lp, 1, 1, 1 - smooth(seg(pt, 0, 0.22)), 1);
        drawHalf(1, rp, 1, 1, 1 - smooth(seg(pt, 0, 0.22)), 1);
        // titles
        const out = seg(pt, 0, 0.3);
        if (out < 1) titleA(E.snapGap, Math.max(0.0001, out), 1);
        showLine(L.ready);
        const c = (L.ready.spans.length - 1) / 2;
        L.ready.spans.forEach((s, i) => {
          const d = 0.12 + Math.abs(i - c) * 0.038;
          const e = smooth(seg(pt, d, d + 0.22));
          styleLetter(s, e, 0, 0, 6 * (1 - e));
        });
        // buttons: hint out, split, darken, labels in
        if (pt < 0.45) {
          const ho = 1 - smooth(seg(pt, 0.38, 0.5));
          buttonsSingle(ho, 3 * (1 - ho), 0, 0, false);
        } else {
          const m = easeInOut(seg(pt, 0.45, 0.56));
          const dk = smooth(seg(pt, 0.5, 0.72));
          const lo = smooth(seg(pt, 0.56, 0.78));
          buttonsPair(m, dk, lo, 3 * (1 - lo), pt > 0.5);
        }
      } else if (E.phase === "accept") {
        // slip folds away, halves come back together, two bites
        const slipK = easeIn(seg(pt, 0, 0.19));
        const joinK = Math.pow(seg(pt, 0.13, 0.5), 2.1);
        const joined = joinK >= 1;
        const lp = halfPose(-1, 1 - joinK);
        const rp = halfPose(1, 1 - joinK);
        if (!joined) {
          drawShadow(lp.x + 4 * (1 - joinK), CY + R * 1.06 + 4 * (1 - joinK), R * 0.62 + joinK * 10, 1);
          drawShadow(rp.x - 4 * (1 - joinK), CY + R * 1.06 + 4 * (1 - joinK), R * 0.62 + joinK * 10, 1);
        } else drawShadow(CX, CY + R * 1.06, R * 0.98, 1);
        drawSlip(CX + 0.5, 90, -0.045 - 0.06 * slipK, 1 - 0.65 * slipK, 1 - smooth(clamp((slipK - 0.55) / 0.45)), 1, 0);
        drawCrumbs(t, 1);
        if (!joined) {
          drawHalf(-1, lp, 1, 1, 0, 1);
          drawHalf(1, rp, 1, 1, 0, 1);
        } else {
          const bump = Math.sin(clamp((pt - 0.45) / 0.12) * Math.PI) * 0.02;
          const b1 = easeOut(seg(pt, 0.83, 0.89));
          const b2 = easeOut(seg(pt, 0.93, 0.99));
          drawWhole(CX, CY + 1.4, 0, 1 + bump, 1, 0, 1, [b1, b2]);
        }
        // titles: ready vanishes right to left, then the accepted line pops in and ripples
        showLine(L.ready);
        const n = L.ready.spans.length;
        L.ready.spans.forEach((s, i) => {
          const d = 0.91 + (n - 1 - i) * 0.015;
          const e = smooth(seg(pt, d, d + 0.08));
          styleLetter(s, 1 - e, 0, 0, 5 * e);
        });
        showLine(L.yes);
        L.yes.spans.forEach((s, i) => {
          const d = 1.17 + i * 0.022;
          const u = pt - d;
          if (u <= 0) return styleLetter(s, 0, 0, 0, 0);
          const e = seg(u, 0, 0.12);
          const pop = spring(u, 22, 0.42, 0);
          let dy = 9 * (1 - pop);
          let scl = 0.7 + 0.3 * pop;
          // resting ripple: a bump that travels left to right
          const w = (pt - 1.75) / 0.57;
          if (w > 0 && !reduced) {
            const ph = w - Math.floor(w);
            const pos = ph * 1.75 - 0.35;
            const x = i / Math.max(1, L.yes.spans.length - 1);
            const g = Math.exp(-Math.pow((x - pos) / 0.11, 2));
            dy -= 2.6 * g;
            scl *= 1 + 0.07 * g;
          }
          styleLetter(s, e, 0, dy, 4 * (1 - e), 0, scl);
        });
        // buttons
        const grey = smooth(seg(pt, 0.6, 0.75));
        const merge = easeInOut(seg(pt, 0.73, 0.93));
        const ch = smooth(seg(pt, 1.0, 1.17));
        buttonsMerge(grey, merge, ch, 3 * (1 - ch), merge >= 1);
      } else if (E.phase === "decline") {
        const slipK = easeIn(seg(pt, 0, 0.19));
        const cr = seg(pt, 0.5, 0.92);
        const lp = halfPose(-1, 1);
        const rp = halfPose(1, 1);
        const crumb = easeIn(cr);
        drawShadow(lp.x + 4, CY + R * 1.06 + 4, R * 0.62 * (1 - crumb), 1 - crumb);
        drawShadow(rp.x - 4, CY + R * 1.06 + 4, R * 0.62 * (1 - crumb), 1 - crumb);
        drawSlip(CX + 0.5, 90, -0.045 - 0.06 * slipK, 1 - 0.65 * slipK, 1 - smooth(clamp((slipK - 0.55) / 0.45)), 1, 0);
        drawCrumbs(t, 1);
        if (cr < 1) {
          const shrink = 1 - 0.78 * crumb;
          const drop = 14 * crumb;
          drawHalf(-1, { ...lp, y: lp.y + drop, a: lp.a - 0.4 * crumb }, 1 - smooth(seg(cr, 0.8, 1)), shrink, 0, 1, clamp(cr * 2.2));
          drawHalf(1, { ...rp, y: rp.y + drop, a: rp.a + 0.4 * crumb }, 1 - smooth(seg(cr, 0.8, 1)), shrink, 0, 1, clamp(cr * 2.2));
        }
        // titles: ready letters fall, then the declined line types in with three dots
        showLine(L.ready);
        L.ready.spans.forEach((s, i) => {
          const r = mulberry(i * 13 + 5);
          const d = 0.42 + r() * 0.34;
          const dir = r() - 0.5;
          const u = Math.max(0, pt - d);
          const gone = smooth(seg(pt, 0.95, 1.1));
          const up = r() * 1.3 - 0.35;
          styleLetter(s, 1 - gone, dir * 10 * u, up * 36 * u + 70 * u * u, 4 * gone, dir * 60 * u, 1 - 0.18 * clamp(u / 0.4));
        });
        showLine(L.no);
        L.no.el.style.opacity = "0.78";
        L.no.spans.forEach((s, i) => {
          if (i >= noDots) {
            const j = i - noDots;
            const d = 2.0 + j * 0.3;
            const u = pt - d;
            if (u <= 0) return styleLetter(s, 0, 0, 0, 0);
            const fall = Math.min(1, u / 0.16);
            const dy = -10 * (1 - fall * fall) + (fall >= 1 ? -2.2 * Math.sin(Math.min(1, (u - 0.16) / 0.14) * Math.PI) : 0);
            return styleLetter(s, smooth(clamp(u / 0.08)), 0, dy, 0);
          }
          const d = 0.88 + i * 0.025;
          const e = smooth(seg(pt, d, d + 0.22));
          styleLetter(s, e, 0, 0, 5 * (1 - e));
        });
        const grey = smooth(seg(pt, 0.52, 0.64));
        const merge = easeInOut(seg(pt, 0.6, 0.76));
        const ch = smooth(seg(pt, 0.8, 0.98));
        buttonsMerge(grey, merge, ch, 3 * (1 - ch), merge >= 1);
      } else if (E.phase === "reset") {
        const fade = smooth(seg(pt, 0, 0.16));
        if (E.resetFrom === "accept") {
          drawShadow(CX, CY + R * 1.06, R * 0.98, 1 - fade);
          drawCrumbs(t, 1 - smooth(seg(pt, 0, 0.2)));
          drawWhole(CX, CY + 1.4, 0, 1 - 0.15 * fade, 1 - fade, 2 * fade, 1, [1, 1]);
        } else {
          drawCrumbs(t, 1 - smooth(seg(pt, 0, 0.22)));
        }
        const line = E.resetFrom === "accept" ? L.yes : L.no;
        showLine(line);
        line.spans.forEach((s, i) => {
          const d = i * 0.008;
          const e = smooth(seg(pt, d, d + 0.14));
          styleLetter(s, 1 - e, 0, 0, 6 * e);
        });
        // new cookie drops in
        const born = clamp((pt - 0.17) / 0.42);
        const k = easeOut(born);
        if (born > 0) {
          drawShadow(CX, CY + R * 1.06, R * 0.98, smooth(born));
          drawIdleCrumbs(smooth(born));
          drawWhole(CX, CY - 10 * (1 - k), 0, 0.82 + 0.18 * k, smooth(clamp(born * 1.7)), 2.5 * (1 - smooth(clamp(born * 2))), 0, []);
        }
        const inK = clamp((pt - 0.17) / 0.53);
        if (inK > 0) titleA(0, 0, inK);
        const lb = 1 - smooth(seg(pt, 0, 0.08));
        const hi = smooth(seg(pt, 0.28, 0.48));
        buttonsSingle(hi, 3 * (1 - hi), lb, 3 * (1 - lb), false);
        if (pt > 0.7) {
          E.bornT = -10;
          E.crumbs = [];
          E.pull = 0;
          E.pullMode = "none";
          setPhase("idle");
        }
      }
      // cookie hit target only when it can be broken
      const canBreak = E.phase === "idle";
      cookieBtn.style.pointerEvents = canBreak || E.phase === "pull" ? "auto" : "none";
      cookieBtn.tabIndex = canBreak ? 0 : -1;
      cookieBtn.style.cursor = canBreak || E.phase === "pull" ? "grab" : "default";
    };

    // ---------- step
    const step = (dt: number) => {
      E.t += dt;
      if (demo) {
        demoT += dt;
        const fire = () => {
          while (demoIdx < DEMO.length && demoT >= DEMO[demoIdx][0]) {
            at = E.t - (demoT - DEMO[demoIdx][0]);
            act(DEMO[demoIdx][1], false);
            at = null;
            demoIdx++;
          }
        };
        fire();
        if (demoT >= LOOP) {
          demoT -= LOOP;
          demoIdx = 0;
          E.btnHover = "";
          fire();
        }
      }
      // pull
      if (E.phase === "pull") {
        if (E.pullMode === "auto") {
          // continue from wherever a drag left it
          const base = pullCurve(E.t - E.pullT0);
          E.pull = Math.max(E.pullFrom, base);
          if (E.t - E.pullT0 >= PULL_AUTO) {
            E.pull = 1;
            at = E.pullT0 + PULL_AUTO;
            snap();
            at = null;
          }
        } else if (E.pullMode === "heal") {
          E.pull = E.pullFrom * (1 - smooth(clamp((E.t - E.pullT0) / 0.25)));
          if (E.pull <= 0.001) {
            E.pull = 0;
            E.pullMode = "none";
            setPhase("idle");
            E.bornT = -10;
          }
        }
      }
    };

    function act(a: DemoAct | "accept" | "decline" | "change", user = false) {
      switch (a) {
        case "hover":
          setHover(1);
          break;
        case "unhover":
          setHover(0);
          break;
        case "press":
          setPress(1);
          break;
        case "pull":
          startPull("auto");
          break;
        case "hoverAccept":
          E.btnHover = "accept";
          break;
        case "hoverDecline":
          E.btnHover = "decline";
          break;
        case "hoverChange":
          E.btnHover = "single";
          break;
        case "pressAccept":
          E.btnPress = "accept";
          E.btnPressT = T();
          break;
        case "pressDecline":
          E.btnPress = "decline";
          E.btnPressT = T();
          break;
        case "pressChange":
          E.btnPress = "single";
          E.btnPressT = T();
          break;
        case "accept":
          E.btnPress = "";
          E.btnHover = "";
          doAccept(user);
          break;
        case "decline":
          E.btnPress = "";
          E.btnHover = "";
          doDecline(user);
          break;
        case "change":
          E.btnPress = "";
          E.btnHover = "";
          doChange(user);
          break;
      }
    }

    // jump straight to a settled state (reduced motion, controlled value, first paint)
    const settle = (c: FortuneCookieChoice) => {
      E.crumbs = [];
      E.pull = 0;
      E.pullMode = "none";
      E.bornT = -10;
      if (c === "pending") {
        setPhase("idle");
      } else {
        setPhase("open");
        snap();
        E.t += 3;
        if (c === "accepted") doAccept(false);
        else doDecline(false);
        E.t += 4;
        E.tp -= 0; // phase start stays 4 s in the past: settled
      }
    };

    // ---------- loop
    let raf = 0;
    let last = 0;
    let visible = true;
    let onscreen = true;
    const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
    const tick = () => {
      raf = 0;
      const n = now();
      const dt = Math.min(0.1, Math.max(0, (n - last) / 1000)) * speed;
      last = n;
      if (reduced) {
        // finish whatever is running immediately and rest
        step(4);
        render();
        return;
      }
      step(dt);
      render();
      schedule();
    };
    const running = () => visible && onscreen;
    const schedule = () => {
      if (!raf && running()) raf = requestAnimationFrame(tick);
    };
    let dead = false;
    const wake = () => {
      if (!dead && !raf && running()) {
        last = now();
        raf = requestAnimationFrame(tick);
      }
    };

    // ---------- input
    const stopDemo = () => {
      if (demo) {
        demo = false;
        E.btnHover = "";
        E.btnPress = "";
        setHover(0);
        setPress(0);
      }
    };
    let drag: { id: number; x0: number; moved: boolean } | null = null;
    const onCookieDown = (e: PointerEvent) => {
      stopDemo();
      if (E.phase !== "idle" && E.phase !== "pull") return;
      e.preventDefault();
      cookieBtn.setPointerCapture?.(e.pointerId);
      drag = { id: e.pointerId, x0: e.clientX, moved: false };
      setPress(1);
      if (E.phase === "idle") {
        setPhase("pull");
        E.pull = 0;
      }
      E.pullMode = "drag";
      wake();
    };
    const onCookieMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id || E.phase !== "pull" || E.pullMode !== "drag") return;
      const dx = Math.abs(e.clientX - drag.x0) / Math.max(0.3, scale);
      if (dx > 4) drag.moved = true;
      E.pull = clamp(dx / 70);
      if (E.pull >= 1) {
        drag = null;
        snap();
      }
      wake();
    };
    const onCookieUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      setPress(0);
      if (E.phase !== "pull") return;
      if (!moved || E.pull > 0.55) startPull("auto");
      else {
        E.pullMode = "heal";
        E.pullFrom = E.pull;
        E.pullT0 = E.t;
      }
      wake();
    };
    const onCookieEnter = () => {
      if (demo) return;
      if (E.phase === "idle") setHover(1);
      wake();
    };
    const onCookieLeave = () => {
      if (demo) return;
      setHover(0);
      wake();
    };
    const onCookieKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        stopDemo();
        if (E.phase === "idle") {
          E.pull = 0;
          startPull("auto");
          wake();
        }
      }
    };
    const onSingle = () => {
      stopDemo();
      if (E.phase === "idle") {
        E.pull = 0;
        startPull("auto");
      } else if (E.phase === "accept" || E.phase === "decline") act("change", true);
      wake();
    };
    const onAcc = () => {
      stopDemo();
      act("accept", true);
      wake();
    };
    const onDec = () => {
      stopDemo();
      act("decline", true);
      wake();
    };
    const btnEnter = (w: "accept" | "decline" | "single") => () => {
      if (demo) return;
      E.btnHover = w;
      wake();
    };
    const btnLeave = () => {
      if (demo) return;
      E.btnHover = "";
      E.btnPress = "";
      wake();
    };
    const btnDown = (w: "accept" | "decline" | "single") => () => {
      stopDemo();
      E.btnPress = w;
      E.btnPressT = E.t;
      wake();
    };
    const anyDown = () => stopDemo();

    cookieBtn.addEventListener("pointerdown", onCookieDown);
    cookieBtn.addEventListener("pointermove", onCookieMove);
    cookieBtn.addEventListener("pointerup", onCookieUp);
    cookieBtn.addEventListener("pointercancel", onCookieUp);
    cookieBtn.addEventListener("pointerenter", onCookieEnter);
    cookieBtn.addEventListener("pointerleave", onCookieLeave);
    cookieBtn.addEventListener("keydown", onCookieKey);
    single.addEventListener("click", onSingle);
    acc.addEventListener("click", onAcc);
    dec.addEventListener("click", onDec);
    const hs: [HTMLElement, "accept" | "decline" | "single"][] = [[acc, "accept"], [dec, "decline"], [single, "single"]];
    const handlers = hs.map(([el, w]) => {
      const en = btnEnter(w);
      const dn = btnDown(w);
      el.addEventListener("pointerenter", en);
      el.addEventListener("pointerleave", btnLeave);
      el.addEventListener("pointerdown", dn);
      return [el, en, dn] as const;
    });
    root.addEventListener("pointerdown", anyDown);
    root.addEventListener("keydown", anyDown);

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { layout(); render(); }) : null;
    ro?.observe(root);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => { onscreen = es[0]?.isIntersecting ?? true; wake(); }) : null;
    io?.observe(root);
    const onVis = () => {
      visible = document.visibilityState !== "hidden";
      wake();
    };
    document.addEventListener("visibilitychange", onVis);
    const onReduce = () => {
      reduced = !!reduce?.matches;
      if (reduced) demo = false;
      wake();
    };
    reduce?.addEventListener?.("change", onReduce);

    apiRef.current = {
      act: (a, user) => { act(a, user); wake(); },
      sync: (c) => {
        const cur: FortuneCookieChoice = E.phase === "accept" ? "accepted" : E.phase === "decline" ? "declined" : "pending";
        if (c === cur) return;
        demo = false;
        if (c === "pending") {
          if (E.phase === "accept" || E.phase === "decline") doChange(false);
        } else if (E.phase === "open") {
          if (c === "accepted") doAccept(false);
          else doDecline(false);
        } else if (E.phase === "idle" || E.phase === "pull") {
          E.pull = 1;
          snap();
          E.t += 1.2;
          if (c === "accepted") doAccept(false);
          else doDecline(false);
        } else {
          settle(c);
        }
        wake();
      },
    };

    layout();
    document.fonts?.ready?.then(() => { measureDot(); wake(); });
    const initial = choice ?? defaultChoice;
    if (initial !== "pending") settle(initial);
    if (demo) {
      // run the demo's first instant so the resting hover is in place
      act("hover", false);
      demoIdx = 1;
      E.hoverT = -10;
      E.hoverFrom = 1;
    }
    render();
    last = now();
    wake();

    return () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      cookieBtn.removeEventListener("pointerdown", onCookieDown);
      cookieBtn.removeEventListener("pointermove", onCookieMove);
      cookieBtn.removeEventListener("pointerup", onCookieUp);
      cookieBtn.removeEventListener("pointercancel", onCookieUp);
      cookieBtn.removeEventListener("pointerenter", onCookieEnter);
      cookieBtn.removeEventListener("pointerleave", onCookieLeave);
      cookieBtn.removeEventListener("keydown", onCookieKey);
      single.removeEventListener("click", onSingle);
      acc.removeEventListener("click", onAcc);
      dec.removeEventListener("click", onDec);
      for (const [el, en, dn] of handlers) {
        el.removeEventListener("pointerenter", en);
        el.removeEventListener("pointerleave", btnLeave);
        el.removeEventListener("pointerdown", dn);
      }
      root.removeEventListener("pointerdown", anyDown);
      root.removeEventListener("keydown", anyDown);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduce?.removeEventListener?.("change", onReduce);
      apiRef.current = null;
      titleEl.textContent = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorKey, linesKey, autoplay, speed, ink, paperInk, muted, accent, paper, button, buttonPrimary, buttonPrimaryText, hint, changeLabel]);

  // controlled choice
  React.useEffect(() => {
    if (choice !== undefined) apiRef.current?.sync(choice);
  }, [choice]);

  const css = `
.${cls}{position:relative;width:100%;height:100%;min-height:360px;overflow:hidden;background:${background};font-family:${font};-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}
.${cls}-card{position:absolute;left:50%;top:50%;width:${CW}px;height:${CH}px;border-radius:${CR}px;background:${card};box-shadow:0 0 0 1px rgba(60,45,25,0.05),0 1px 2px rgba(60,45,25,0.06),0 10px 24px -4px rgba(70,55,35,0.16),0 28px 56px -18px rgba(70,55,35,0.22);transform-origin:50% 50%;}
.${cls}-hero{position:absolute;left:${HX}px;top:${HY}px;width:${HW}px;height:${HH}px;border-radius:${HR}px;overflow:hidden;background:radial-gradient(120% 95% at 50% 32%, ${surface} 0%, ${mix(surface, surfaceEdge, 0.45)} 58%, ${surfaceEdge} 100%);}
.${cls}-hero canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}
.${cls}-hit{position:absolute;left:${HX + CX - R - 6}px;top:${HY + CY - R - 6}px;width:${2 * R + 12}px;height:${2 * R + 12}px;border-radius:50%;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent;}
.${cls}-hit:focus-visible{box-shadow:0 0 0 2px ${card},0 0 0 4px ${ink};}
.${cls}-title{position:absolute;left:0;right:0;top:${TITLE_Y - 14}px;height:28px;pointer-events:none;}
.${cls}-line{position:absolute;left:0;right:0;top:0;height:28px;line-height:28px;text-align:center;white-space:nowrap;font-size:20px;font-weight:600;letter-spacing:-0.035em;color:${ink};visibility:hidden;}
.${cls}-dot{position:absolute;left:-1.2px;top:16.5px;width:2.6px;height:2.6px;border-radius:50%;background:${chocolate};opacity:0;}
.${cls}-ch{display:inline-block;white-space:pre;will-change:transform,opacity,filter;}
.${cls}-btn{position:absolute;top:${BY}px;height:${BH}px;border:0;margin:0;padding:0;font:inherit;font-size:14.2px;font-weight:500;letter-spacing:-0.01em;color:${ink};cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;outline:none;-webkit-tap-highlight-color:transparent;transition:none;}
.${cls}-btn:focus-visible{box-shadow:0 0 0 2px ${card},0 0 0 4px ${ink};}
.${cls}-btn span{display:inline-flex;align-items:center;gap:7px;position:absolute;inset:0;justify-content:center;}
.${cls}-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}
`;

  return (
    <div ref={rootRef} className={`${cls}${className ? " " + className : ""}`} style={style} role="region" aria-label={ariaLabel}>
      <style>{css}</style>
      <div ref={cardRef} className={`${cls}-card`}>
        <div className={`${cls}-hero`}>
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
        <div ref={cookieBtnRef} className={`${cls}-hit`} role="button" tabIndex={0} aria-label={`${hint}: break the cookie`} />
        <div ref={titleRef} className={`${cls}-title`} aria-hidden="true" />
        <div className={`${cls}-sr`} aria-live="polite">{announce}</div>
        <button ref={singleRef} type="button" className={`${cls}-btn`} style={{ left: SINGLE_X, width: SINGLE_W, background: button, borderRadius: BR }}>
          <span ref={hintLblRef} style={{ color: muted }}>
            <svg width="17" height="12" viewBox="0 0 17 12" fill="none" aria-hidden="true">
              <path d="M4.6 1.6 0.9 6l3.7 4.4" stroke={muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12.4 1.6 16.1 6l-3.7 4.4" stroke={muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8.5 0.8v10.4" stroke={muted} strokeWidth="1.2" strokeLinecap="round" strokeDasharray="1.6 1.9" />
            </svg>
            {hint}
          </span>
          <span ref={changeLblRef} style={{ opacity: 0, color: ink }}>
            <svg width="13" height="12" viewBox="0 0 13 12" fill="none" aria-hidden="true">
              <path d="M4.2 1.4 1.3 4.2l2.9 2.8" stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M1.6 4.2h6.2a3.4 3.4 0 0 1 0 6.8H5.6" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            {changeLabel}
          </span>
        </button>
        <button ref={declineRef} type="button" className={`${cls}-btn`} tabIndex={-1} aria-hidden="true" style={{ opacity: 0, pointerEvents: "none", background: button }}>
          <span ref={declineLblRef} style={{ color: ink }}>{declineLabel}</span>
        </button>
        <button ref={acceptRef} type="button" className={`${cls}-btn`} tabIndex={-1} aria-hidden="true" style={{ opacity: 0, pointerEvents: "none", background: buttonPrimary }}>
          <span ref={acceptLblRef} style={{ color: buttonPrimaryText }}>{acceptLabel}</span>
        </button>
      </div>
    </div>
  );
}

export default FortuneCookie;
