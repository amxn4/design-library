/**
 * Cart — Buy Now Button that becomes the truck, by Code and Chill.
 * https://codeandchill.store/components/cart?utm_source=21st&utm_medium=code
 */
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";

/* =========================================================================
   Cart: the button is the cargo box.

   Nothing flies in to fetch the order. Press "Buy now" and the button itself
   is fitted out: its pill ends square off into a box body, a cream cab slides
   out from behind its right end, three wheels lower from under its skirt and
   lift it onto a kerb line, the headlamp warms, and the petrol-green box truck
   pulls away off the page. Behind it a tracking slip is left in the same
   place: "Ordered", the arrival day and the order number.

   One clock drives everything. paint(t) turns elapsed milliseconds into
   every transform, so the beats can never drift apart, and the wheels turn
   by exactly the distance the truck has travelled (deg = px / r) so they
   never slip on the road.

   State machine: idle → fitting → driving → done → (Buy again) → idle
   ========================================================================= */

type Phase = "idle" | "fitting" | "driving" | "done";

export type BuyNowTruckButtonProps = {
  /** Text on the button. */
  label?: string;
  /** Price shown beside the label, after a hairline. Empty hides it. */
  price?: string;
  /** Headline of the tracking slip left behind. */
  doneLabel?: string;
  /** Second line of the slip, e.g. the arrival day. */
  eta?: string;
  /** Order number painted on the box and printed on the slip. */
  orderNumber?: string;
  /** Announced to screen readers when the order is placed. */
  doneMessage?: string;
  /** Livery colour of the box. Lit and shaded tones are mixed from it. */
  accent?: string;
  /** Colour of the tick on the slip. */
  success?: string;
  /** Page look the button sits on. */
  theme?: "light" | "dark";
  /** Play the small Web Audio effects. */
  sound?: boolean;
  /** Show a mute / unmute toggle under the button. */
  showSoundToggle?: boolean;
  /** Show the "Buy again" link after the order. */
  showReset?: boolean;
  /** Text of the reset link. */
  resetLabel?: string;
  /** The real work. The slip waits for it to resolve. */
  onOrder?: () => Promise<void> | void;
  /** Called when the reset link is pressed. */
  onReset?: () => void;
  className?: string;
};

/* ---- easing ------------------------------------------------------------ */
type Ease = (t: number) => number;
function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 22; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
const OUT = bezier(0.22, 1, 0.36, 1);
const IN_OUT = bezier(0.45, 0, 0.25, 1);
const LAUNCH = bezier(0.55, 0, 0.8, 0.35);
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- the beats, in ms -------------------------------------------------- */
const T = {
  labelOut: [0, 240],
  square: [60, 520],
  livery: [300, 640],
  cab: [160, 660],
  wheels: [420, 820],
  lamp: [760, 940],
  drive: [1000, 2100],
  slip: 1380,
} as const;

/* ---- geometry, px ------------------------------------------------------ */
const H = 58; // box height
const CAB_W = 66;
const CAB_H = 50;
const CAB_TUCK = 18; // how far the cab sits under the box's right end
const WHEEL_R = 11;
const LIFT = 7; // the box rises this much as the wheels lower
const WHEEL_HIDDEN = -16; // wheel offset while tucked under the skirt

const CSS = `
.ck-root{
  --ck-lit:color-mix(in srgb, var(--ck-livery), #fff 16%);
  --ck-deep:color-mix(in srgb, var(--ck-livery), #000 30%);
  --ck-cream:#f3ead6; --ck-cream-lo:#d9ccb0; --ck-brass:#c9a35c; --ck-brass-lo:#8f6f35;
  --ck-tyre:#1c1e1f; --ck-tyre-edge:rgb(255 255 255 / .06); --ck-glass:#1f2d2c;
  --ck-ease:cubic-bezier(.22,1,.36,1);
  display:flex; flex-direction:column; align-items:center; gap:22px;
  font-family:ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing:antialiased;
}
.ck-root[data-theme="dark"]{ --ck-tyre:#262a2b; --ck-tyre-edge:rgb(255 255 255 / .2); }
.ck-slot{ position:relative; width:min(80vw, 300px); height:${H}px; }

/* the rig moves as one: box, cab, wheels, shadow */
.ck-rig{ position:absolute; inset:0; z-index:2; will-change:transform; }
.ck-shadow{
  position:absolute; left:6%; right:-14%; top:calc(100% + ${LIFT + 4}px); height:10px; z-index:0;
  border-radius:50%; background:radial-gradient(closest-side, rgb(10 25 24 / .32), transparent);
  opacity:0;
}
.ck-root[data-theme="dark"] .ck-shadow{ background:radial-gradient(closest-side, rgb(0 0 0 / .6), transparent); }

.ck-cab{ position:absolute; z-index:1; left:calc(100% - ${CAB_TUCK}px); top:${H - CAB_H}px; width:${CAB_W}px; height:${CAB_H}px; opacity:0; overflow:visible; }
.ck-wheel{ position:absolute; z-index:2; width:${WHEEL_R * 2}px; height:${WHEEL_R * 2}px; top:${H - WHEEL_R + 3}px; opacity:0; }
.ck-wheel svg{ display:block; width:100%; height:100%; }
.ck-spin{ transform-box:fill-box; transform-origin:center; }

/* the button: a pill now, a box body in a moment */
.ck-box{
  position:absolute; inset:0; z-index:3; display:block; width:100%; height:100%;
  padding:0; border:0; border-radius:${H / 2}px; overflow:hidden; cursor:pointer;
  font:inherit; color:var(--ck-cream);
  background:
    linear-gradient(180deg, rgb(255 255 255 / .14), rgb(255 255 255 / 0) 46%),
    linear-gradient(180deg, var(--ck-lit), var(--ck-livery) 52%, var(--ck-deep));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .28),
    inset 0 -2px 0 rgb(0 0 0 / .16),
    0 0 0 1px color-mix(in srgb, var(--ck-deep), transparent 30%),
    0 14px 24px -16px color-mix(in srgb, var(--ck-deep), #000 30%);
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:transform .35s var(--ck-ease), box-shadow .35s var(--ck-ease);
}
@media (hover:hover){
  .ck-root[data-phase="idle"] .ck-box:hover{
    transform:translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / .34),
      inset 0 -2px 0 rgb(0 0 0 / .16),
      0 0 0 1px color-mix(in srgb, var(--ck-deep), transparent 30%),
      0 18px 28px -16px color-mix(in srgb, var(--ck-deep), #000 30%);
  }
  .ck-root[data-phase="idle"] .ck-box:hover .ck-glyph-lid{ transform:translateY(-1.5px); }
}
.ck-root[data-phase="idle"] .ck-box:active{ transform:translateY(0) scale(.985); transition-duration:.12s; }
.ck-box:focus-visible{ outline:2px solid var(--ck-livery); outline-offset:4px; }
.ck-root[data-theme="dark"] .ck-box:focus-visible{ outline-color:var(--ck-cream); }
.ck-box[aria-disabled="true"]{ cursor:default; }

.ck-label{
  position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:12px;
  font-size:15px; font-weight:600; letter-spacing:-.006em; white-space:nowrap;
}
.ck-label-main{ display:inline-flex; align-items:center; gap:9px; }
.ck-rule{ width:1px; height:18px; background:rgb(243 234 214 / .32); }
.ck-price{ font-weight:500; font-variant-numeric:tabular-nums; letter-spacing:.005em; color:rgb(243 234 214 / .82); }
.ck-glyph{ width:18px; height:18px; overflow:visible; }
.ck-glyph-lid{ transition:transform .35s var(--ck-ease); }

/* livery that appears as the box is fitted out */
.ck-livery{ position:absolute; inset:0; opacity:0; pointer-events:none; }
.ck-door{ position:absolute; top:7px; bottom:9px; width:1px; background:rgb(0 0 0 / .22); box-shadow:1px 0 0 rgb(255 255 255 / .1); }
.ck-stripe{ position:absolute; left:26px; right:26px; bottom:15px; height:2px; border-radius:2px; background:linear-gradient(90deg, var(--ck-brass-lo), var(--ck-brass) 30%, var(--ck-brass)); }
.ck-stripe::after{ content:""; position:absolute; left:0; right:0; top:4px; height:1px; background:color-mix(in srgb, var(--ck-brass), transparent 55%); }
.ck-plate{
  position:absolute; left:28px; top:12px; display:flex; align-items:baseline; gap:6px;
  font-size:10.5px; font-weight:600; letter-spacing:.06em; font-variant-numeric:tabular-nums; color:var(--ck-cream);
}

/* kerb line the truck stands on */
.ck-kerb{
  position:absolute; z-index:1; left:-28%; right:-28%; top:calc(100% + ${LIFT + 8}px); height:1px; opacity:0;
  background:linear-gradient(90deg, transparent, currentColor 22%, currentColor 78%, transparent);
}
.ck-lines{ position:absolute; z-index:0; right:calc(100% + 8px); top:12px; width:54px; height:34px; opacity:0; }
.ck-lines i{ position:absolute; right:0; height:1.5px; border-radius:2px; background:linear-gradient(90deg, transparent, currentColor); }

/* the tracking slip left behind */
.ck-slip{
  position:absolute; inset:0; z-index:1; display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:12px;
  padding:0 18px 2px 14px; border-radius:16px; overflow:hidden;
  opacity:0; visibility:hidden; transform:translateY(6px);
  transition:opacity .45s var(--ck-ease), transform .55s var(--ck-ease), visibility 0s linear .45s;
}
.ck-root[data-phase="done"] .ck-slip, .ck-slip.ck-on{ opacity:1; visibility:visible; transform:none; transition-delay:0s; }
.ck-tick{ width:28px; height:28px; }
.ck-tick circle{ fill:color-mix(in srgb, var(--ck-ok), transparent 88%); stroke:color-mix(in srgb, var(--ck-ok), transparent 55%); stroke-width:1; }
.ck-tick path{ fill:none; stroke:var(--ck-ok); stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:16; stroke-dashoffset:16; transition:stroke-dashoffset .5s var(--ck-ease) .15s; }
.ck-slip.ck-on .ck-tick path{ stroke-dashoffset:0; }
.ck-slip-head{ display:block; font-size:14.5px; font-weight:650; letter-spacing:-.01em; line-height:1.15; }
.ck-slip-sub{ display:block; margin-top:2px; font-size:12px; font-weight:450; line-height:1.2; }
.ck-slip-no{ font-size:12px; font-weight:600; letter-spacing:.04em; font-variant-numeric:tabular-nums; }
.ck-route{ position:absolute; left:14px; right:18px; bottom:6px; height:2px; }
.ck-route::before{ content:""; position:absolute; inset:0; background:repeating-linear-gradient(90deg, currentColor 0 3px, transparent 3px 7px); opacity:.28; }
.ck-route b{ position:absolute; left:0; top:0; bottom:0; width:0; border-radius:2px; background:var(--ck-livery); transition:width 1.1s var(--ck-ease) .35s; }
.ck-root[data-theme="dark"] .ck-route b{ background:var(--ck-brass); }
.ck-slip.ck-on .ck-route b{ width:18%; }

.ck-row{ display:flex; align-items:center; gap:10px; min-height:34px; }
.ck-link{
  display:inline-flex; align-items:center; gap:7px; height:34px; padding:0 14px; border-radius:999px;
  font:inherit; font-size:13px; font-weight:550; cursor:pointer; background:transparent;
  transition:background-color .25s var(--ck-ease), color .25s var(--ck-ease), opacity .4s var(--ck-ease);
}
.ck-link{ animation:ck-return .5s var(--ck-ease); }
.ck-link svg{ transition:transform .45s var(--ck-ease); }
.ck-link:hover svg{ transform:translateX(-1px); }
.ck-sound{ display:grid; place-items:center; width:34px; height:34px; border-radius:999px; cursor:pointer; background:transparent; transition:background-color .25s var(--ck-ease), opacity .25s var(--ck-ease); }
.ck-sound[aria-pressed="false"]{ opacity:.6; }
.ck-link:focus-visible, .ck-sound:focus-visible{ outline:2px solid currentColor; outline-offset:2px; }
.ck-sr{ position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }
.ck-return{ animation:ck-return .5s var(--ck-ease); }
@keyframes ck-return{ from{ opacity:0; transform:translateY(8px); } to{ opacity:1; transform:none; } }

@media (prefers-reduced-motion: reduce){
  .ck-box, .ck-slip, .ck-glyph-lid, .ck-link svg, .ck-tick path, .ck-route b{ transition-duration:.01ms !important; transition-delay:0s !important; }
  .ck-return, .ck-link{ animation:none; }
}
@media (forced-colors: active){ .ck-box{ border:1px solid ButtonText; } }
`;

/* ---- sound: tiny Web Audio effects, gesture-gated ----------------------- */
type AudioCtor = typeof AudioContext;
function useSfx(enabled: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  const on = useRef(enabled);
  on.current = enabled;

  const ac = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctx.current) {
      const w = window as Window & { webkitAudioContext?: AudioCtor };
      const AC = window.AudioContext ?? w.webkitAudioContext;
      if (AC) ctx.current = new AC();
    }
    if (ctx.current?.state === "closed") ctx.current = null;
    if (ctx.current?.state === "suspended") void ctx.current.resume();
    return ctx.current;
  }, []);

  const tone = useCallback(
    (freq: number, start: number, dur: number, gain: number, type: OscillatorType, glideTo?: number, force = false) => {
      if (!on.current && !force) return;
      const c = ac();
      if (!c) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      const t = c.currentTime + start;
      osc.frequency.setValueAtTime(freq, t);
      if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    },
    [ac],
  );

  useEffect(
    () => () => {
      const c = ctx.current;
      ctx.current = null;
      if (c && c.state !== "closed") void c.close().catch(() => undefined);
    },
    [],
  );

  return {
    click: () => tone(420, 0, 0.07, 0.08, "triangle"),
    latch: () => {
      tone(210, 0, 0.06, 0.07, "triangle");
      tone(150, 0.36, 0.07, 0.07, "triangle");
    },
    pull: () => {
      tone(62, 0, 0.9, 0.08, "sawtooth", 170);
      tone(124, 0.02, 0.85, 0.035, "sawtooth", 330);
    },
    chime: () => [784, 1175.5].forEach((f, i) => tone(f, i * 0.11, 0.55, 0.08, "sine")),
    blip: (force = false) => tone(880, 0, 0.1, 0.07, "sine", undefined, force),
  };
}

/* ---- art ---------------------------------------------------------------- */
function Cab({ uid }: { uid: string }) {
  return (
    <svg viewBox={`0 0 ${CAB_W} ${CAB_H}`} width={CAB_W} height={CAB_H} aria-hidden="true" focusable="false" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`${uid}cab`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf5e8" />
          <stop offset=".6" stopColor="var(--ck-cream)" />
          <stop offset="1" stopColor="var(--ck-cream-lo)" />
        </linearGradient>
        <linearGradient id={`${uid}glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b5350" />
          <stop offset="1" stopColor="var(--ck-glass)" />
        </linearGradient>
        <radialGradient id={`${uid}lamp`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="1" stopColor="var(--ck-brass)" />
        </radialGradient>
      </defs>
      {/* body, with the arch cut for the front wheel (centre 44, 53) */}
      <path
        d="M0 4 H34 Q39 4 42 8.5 L50.5 22 Q63 23.5 64 31 V44.5 Q64 47 61.5 47 H55.5 A13 13 0 0 0 32.5 47 H0 Z"
        fill={`url(#${uid}cab)`}
        stroke="rgb(60 48 28 / .28)"
        strokeWidth=".8"
      />
      <path d="M1 5 H33.5 Q38 5 40.8 9" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1" strokeLinecap="round" />
      {/* livery band carried round from the box */}
      <path d="M0 36 H64 V40 H0 Z" fill="var(--ck-livery)" />
      <path d="M0 40 H64 V41 H0 Z" fill="var(--ck-brass)" opacity=".85" />
      {/* side window */}
      <path d="M29 9 H37.5 Q39.8 9 41.2 11 L47.6 21.5 H29 Z" fill={`url(#${uid}glass)`} />
      <path d="M34 9.5 L41 21" stroke="#fff" strokeOpacity=".22" strokeWidth="2.2" />
      {/* door */}
      <path d="M26 6 V44" stroke="rgb(60 48 28 / .3)" strokeWidth=".8" />
      <path d="M29.5 27 H34" stroke="rgb(60 48 28 / .45)" strokeWidth="1.4" strokeLinecap="round" />
      {/* mirror */}
      <path d="M47 15.5 L51.5 12.5 V18" fill="none" stroke="var(--ck-glass)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      {/* grille and bumper */}
      <path d="M60.5 26.5 V33 M62.3 27 V33" stroke="rgb(60 48 28 / .35)" strokeWidth=".8" />
      <rect x="44" y="44.5" width="21.5" height="4" rx="2" fill="#2a2b2a" />
      {/* headlamp: its glow is warmed by paint() */}
      <circle className="ck-lamp-glow" cx="63" cy="30.5" r="7" fill="#ffe6a3" opacity="0" />
      <circle cx="61.6" cy="30.5" r="2.3" fill={`url(#${uid}lamp)`} />
      {/* rear marker */}
      <rect x="0" y="12" width="2" height="5" rx="1" fill="#c8553a" opacity=".85" />
    </svg>
  );
}

function Wheel({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 22 22" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}rim`} cx=".38" cy=".34" r=".8">
          <stop offset="0" stopColor="#f0dcaa" />
          <stop offset=".55" stopColor="var(--ck-brass)" />
          <stop offset="1" stopColor="var(--ck-brass-lo)" />
        </radialGradient>
      </defs>
      <circle cx="11" cy="11" r="10.6" fill="var(--ck-tyre)" stroke="var(--ck-tyre-edge)" strokeWidth=".8" />
      <circle cx="11" cy="11" r="8.6" fill="none" stroke="#33373a" strokeWidth=".8" />
      <g className="ck-spin">
        <circle cx="11" cy="11" r="6" fill={`url(#${uid}rim)`} />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={11 + 3.6 * Math.cos((a * Math.PI) / 180)} cy={11 + 3.6 * Math.sin((a * Math.PI) / 180)} r=".75" fill="#5d4824" />
        ))}
        <circle cx="11" cy="11" r="1.6" fill="#3a2e18" />
      </g>
    </svg>
  );
}

/* A small parcel whose lid lifts on hover. */
function Glyph() {
  return (
    <svg className="ck-glyph" viewBox="0 0 18 18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M3 7.5 H15 V15 Q15 16 14 16 H4 Q3 16 3 15 Z" />
      <path d="M9 7.5 V16" strokeOpacity=".55" />
      <g className="ck-glyph-lid">
        <path d="M2 4.5 H16 V7.5 H2 Z" />
        <path d="M9 4.5 Q7.4 1.6 5.6 2.6 Q4.6 3.6 9 4.5 Q13.4 3.6 12.4 2.6 Q10.6 1.6 9 4.5" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/* ---- component ---------------------------------------------------------- */
export default function BuyNowTruckButton({
  label = "Buy now",
  price = "",
  doneLabel = "Ordered",
  eta = "Arrives in 2 days",
  orderNumber = "20418",
  doneMessage,
  accent = "#1c5c5f",
  success = "#2f7d5b",
  theme = "light",
  sound = true,
  showSoundToggle = true,
  showReset = true,
  resetLabel = "Buy again",
  onOrder,
  onReset,
  className,
}: BuyNowTruckButtonProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [phase, setPhase] = useState<Phase>("idle");
  const [slipOn, setSlipOn] = useState(false);
  const [returning, setReturning] = useState(false);
  const [soundOn, setSoundOn] = useState(sound);
  const [live, setLive] = useState("");
  useEffect(() => setSoundOn(sound), [sound]);

  const rigRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const runRef = useRef(0);
  const rafRef = useRef(0);
  const focusAfter = useRef(false);
  const sfx = useSfx(soundOn);

  /* paint(t): every moving part from one clock. */
  const paint = useCallback((t: number, travel: number) => {
    const rig = rigRef.current;
    if (!rig) return;
    const seg = (r: readonly [number, number], e: Ease = OUT) => e(clamp((t - r[0]) / (r[1] - r[0])));
    const labelK = seg(T.labelOut, IN_OUT);
    const squareK = seg(T.square);
    const liveryK = seg(T.livery);
    const cabK = seg(T.cab);
    const wheelK = seg(T.wheels);
    const lampK = seg(T.lamp, IN_OUT);
    const driveK = seg(T.drive, LAUNCH);
    const runX = driveK * travel;
    const linesK = clamp((t - T.drive[0]) / 160) * (1 - clamp((t - T.drive[0] - 260) / 360));

    const q = <E extends Element>(sel: string) => rig.querySelector<E>(sel);
    const box = q<HTMLElement>(".ck-box");
    const label = q<HTMLElement>(".ck-label");
    const livery = q<HTMLElement>(".ck-livery");
    const cab = q<HTMLElement>(".ck-cab");
    const glow = q<SVGCircleElement>(".ck-lamp-glow");
    const shadow = q<HTMLElement>(".ck-shadow");
    const lines = q<HTMLElement>(".ck-lines");

    rig.style.transform = `translate3d(${lerp(0, -(CAB_W - CAB_TUCK) / 2, cabK) + runX}px, ${-LIFT * wheelK}px, 0)`;
    if (box) box.style.borderRadius = `${lerp(H / 2, 9, squareK)}px ${lerp(H / 2, 6, squareK)}px ${lerp(H / 2, 6, squareK)}px ${lerp(H / 2, 9, squareK)}px`;
    if (label) {
      label.style.opacity = String(1 - labelK);
      label.style.transform = `translateY(${-10 * labelK}px)`;
    }
    if (livery) livery.style.opacity = String(liveryK);
    const cabX = lerp(-CAB_W + 6, 0, cabK);
    if (cab) {
      cab.style.opacity = String(clamp(cabK * 3));
      cab.style.transform = `translateX(${cabX}px)`;
    }
    if (glow) glow.setAttribute("opacity", String(0.55 * lampK));
    if (shadow) shadow.style.opacity = String(wheelK);
    if (lines) lines.style.opacity = String(0.55 * linesK);

    const spin = ((runX / WHEEL_R) * 180) / Math.PI;
    rig.querySelectorAll<HTMLElement>(".ck-wheel").forEach((w) => {
      const front = w.dataset.front === "1";
      w.style.opacity = String(clamp(wheelK * 4));
      w.style.transform = `translate(${front ? cabX : 0}px, ${lerp(WHEEL_HIDDEN, LIFT, wheelK)}px)`;
      const s = w.querySelector<SVGGElement>(".ck-spin");
      if (s) s.style.transform = `rotate(${spin}deg)`;
    });
  }, []);

  const kerb = useRef<HTMLSpanElement>(null);

  const order = async () => {
    if (phase !== "idle") return;
    const run = ++runRef.current;
    const alive = () => runRef.current === run;
    const work = Promise.resolve(onOrder?.()).catch(() => undefined);
    focusAfter.current = document.activeElement === boxRef.current;
    setReturning(false);
    sfx.click();
    setLive("Placing your order");

    const finish = () => {
      setPhase("done");
      setSlipOn(true);
      setLive(doneMessage ?? `${doneLabel}. ${eta}. Order ${orderNumber}.`);
      sfx.chime();
    };

    if (reducedMotion()) {
      setPhase("driving");
      await work;
      if (!alive()) return;
      finish();
      return;
    }

    setPhase("fitting");
    const slot = rigRef.current?.parentElement;
    const rect = slot?.getBoundingClientRect();
    const travel = rect ? window.innerWidth - rect.left + 40 : 900;
    const k = kerb.current;
    if (k) {
      k.style.transition = "opacity .6s cubic-bezier(.22,1,.36,1) .4s";
      k.style.opacity = theme === "dark" ? ".22" : ".18";
    }
    window.setTimeout(() => alive() && sfx.latch(), T.cab[0] + 120);
    window.setTimeout(() => alive() && (setPhase("driving"), sfx.pull()), T.drive[0]);

    const start = performance.now();
    let slipShown = false;
    await new Promise<void>((resolve) => {
      const frame = (now: number) => {
        if (!alive()) return resolve();
        const t = now - start;
        paint(t, travel);
        if (!slipShown && t >= T.slip) {
          slipShown = true;
          void work.then(() => alive() && setSlipOn(true));
        }
        if (t < T.drive[1]) rafRef.current = requestAnimationFrame(frame);
        else resolve();
      };
      rafRef.current = requestAnimationFrame(frame);
    });
    if (!alive()) return;
    if (k) k.style.opacity = "0";
    await work;
    if (!alive()) return;
    finish();
  };

  /* Move focus to "Buy again" once the box has left, if the box had it. */
  useEffect(() => {
    if (phase === "done" && focusAfter.current) {
      focusAfter.current = false;
      requestAnimationFrame(() => resetRef.current?.focus());
    }
  }, [phase]);

  const reset = () => {
    runRef.current++;
    cancelAnimationFrame(rafRef.current);
    paint(0, 0);
    const k = kerb.current;
    if (k) {
      k.style.transition = "none";
      k.style.opacity = "0";
    }
    setSlipOn(false);
    setPhase("idle");
    setReturning(true);
    setLive("");
    onReset?.();
    requestAnimationFrame(() => boxRef.current?.focus());
  };

  useEffect(
    () => () => {
      runRef.current++;
      cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const busy = phase !== "idle";
  const gone = phase === "done";

  return (
    <div
      className={`ck-root text-foreground ${className ?? ""}`}
      data-theme={theme}
      data-phase={phase}
      style={{ "--ck-livery": accent, "--ck-ok": success } as CSSProperties}
    >
      <style>{CSS}</style>

      <div className="ck-slot">
        <div className={`ck-slip bg-card text-card-foreground border border-border ${slipOn ? "ck-on" : ""}`} aria-hidden={!slipOn}>
          <svg className="ck-tick" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
            <circle cx="14" cy="14" r="13" />
            <path d="M9 14.5 L12.4 17.8 L19 10.6" />
          </svg>
          <span>
            <span className="ck-slip-head">{doneLabel}</span>
            {eta && <span className="ck-slip-sub text-muted-foreground">{eta}</span>}
          </span>
          {orderNumber && <span className="ck-slip-no text-muted-foreground">No. {orderNumber}</span>}
          <span className="ck-route text-muted-foreground" aria-hidden="true">
            <b />
          </span>
        </div>

        <span ref={kerb} className="ck-kerb text-foreground" aria-hidden="true" />

        <div ref={rigRef} className={`ck-rig ${returning ? "ck-return" : ""}`} style={{ visibility: gone ? "hidden" : undefined }} onAnimationEnd={() => setReturning(false)}>
          <span className="ck-shadow" aria-hidden="true" />
          <span className="ck-lines text-muted-foreground" aria-hidden="true">
            <i style={{ top: 4, width: 38 }} />
            <i style={{ top: 15, width: 54 }} />
            <i style={{ top: 26, width: 30 }} />
          </span>
          <span className="ck-cab" aria-hidden="true">
            <Cab uid={uid} />
          </span>
          <span className="ck-wheel" style={{ left: 40 - WHEEL_R }} aria-hidden="true">
            <Wheel uid={`${uid}a`} />
          </span>
          <span className="ck-wheel" style={{ left: 66 - WHEEL_R }} aria-hidden="true">
            <Wheel uid={`${uid}b`} />
          </span>
          <span className="ck-wheel" data-front="1" style={{ left: `calc(100% - ${CAB_TUCK}px + ${44 - WHEEL_R}px)` }} aria-hidden="true">
            <Wheel uid={`${uid}c`} />
          </span>

          <button
            ref={boxRef}
            type="button"
            className="ck-box"
            onClick={order}
            aria-disabled={busy}
            aria-label={price ? `${label}, ${price}` : label}
            tabIndex={gone ? -1 : undefined}
          >
            <span className="ck-livery" aria-hidden="true">
              <span className="ck-door" style={{ left: 12 }} />
              <span className="ck-door" style={{ left: 18 }} />
              <span className="ck-plate">
                No. {orderNumber}
              </span>
              <span className="ck-stripe" />
            </span>
            <span className="ck-label" aria-hidden="true">
              <span className="ck-label-main">
                <Glyph />
                {label}
              </span>
              {price && (
                <>
                  <span className="ck-rule" />
                  <span className="ck-price">{price}</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      <div className="ck-row">
        {showReset && gone && (
          <button
            ref={resetRef}
            type="button"
            className="ck-link border border-border text-foreground hover:bg-muted"
            onClick={reset}
          >
            <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
            {resetLabel}
          </button>
        )}
        {showSoundToggle && (
          <button
            type="button"
            className="ck-sound border border-border text-muted-foreground hover:bg-muted"
            aria-pressed={soundOn}
            aria-label={soundOn ? "Mute sound effects" : "Unmute sound effects"}
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (next) sfx.blip(true);
            }}
          >
            {soundOn ? <Volume2 size={15} strokeWidth={1.8} aria-hidden="true" /> : <VolumeX size={15} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        )}
      </div>

      <p className="ck-sr" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
