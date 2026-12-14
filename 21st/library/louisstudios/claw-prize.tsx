"use client";
// Claw Prize by Louis Studios.
// 402 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react";

/** One prize in the machine. Every field has a sensible default. */
export interface ClawPrizeItem {
  /** Short line printed inside the glass box, wraps to two lines. */
  title: string;
  /** Small wordmark shown above the box while it sits under the claw, and on the win screen. */
  mark?: string;
  /** Sentence shown under the win headline, for example what the prize is. */
  detail?: string;
  /** Capsule colours: [cap half, body half]. */
  colors?: [string, string];
  /** Units still available. 0 shows the box as taken and disables the grab. */
  left?: number;
  /** Units in total, shown as left/total under the boxes. */
  total?: number;
}

/** Imperative controls written into controlRef, for driving the machine from your own UI. */
export interface ClawPrizeControls {
  /** Bring the box on the right under the claw. */
  next: () => void;
  /** Bring the box on the left under the claw. */
  prev: () => void;
  /** Bring the box at this index under the claw. */
  select: (index: number) => void;
  /** Drop the claw on the box under it. */
  grab: () => void;
  /** Close the win screen and return to the machine. */
  claim: () => void;
}

export interface ClawPrizeProps {
  /** The prizes on the turntable, in order. Defaults to five Louis Studios capsules. */
  prizes?: ClawPrizeItem[];
  /** Controlled index of the prize under the claw. */
  value?: number;
  /** Starting index when uncontrolled. */
  defaultValue?: number;
  /** Called when a new prize settles under the claw. */
  onChange?: (index: number) => void;
  /** Called when the claw drops. Return false (or a promise of false) to make the claw slip and miss; anything else wins. */
  onGrab?: (prize: ClawPrizeItem, index: number) => boolean | void | Promise<boolean | void>;
  /** Called when the win screen opens. */
  onWin?: (prize: ClawPrizeItem, index: number) => void;
  /** Called when the claim button on the win screen is pressed. */
  onClaim?: (prize: ClawPrizeItem, index: number) => void;
  /** Called when the sound key is toggled. */
  onSoundChange?: (on: boolean) => void;
  /** Receives next, prev, select, grab and claim so your own buttons can drive the machine. */
  controlRef?: React.MutableRefObject<ClawPrizeControls | null>;
  /** Cost of one grab, printed on the coin chip under the button. */
  cost?: number;
  /** Label on the big grab button. */
  label?: string;
  /** Headline on the win screen. */
  winTitle?: string;
  /** Label on the win screen button. */
  claimLabel?: string;
  /** Text after the count under the boxes, for example "capsules left". */
  countLabel?: string;
  /** Ribbon text on a box with nothing left. */
  takenLabel?: string;
  /** Ticker text while idle. */
  ticker?: string;
  /** Ticker text while the claw is working. */
  grabbingTicker?: string;
  /** Ticker text after a miss. */
  missTicker?: string;
  /** Turns off the grab button, for example when the player has no coins. Defaults to false. */
  disabled?: boolean;
  /** Plays a self-running showcase loop until someone touches it. Defaults to false. */
  demo?: boolean;
  /** Starts with sound on. Sound still waits for the first tap or key press. Defaults to false. */
  sound?: boolean;
  /** Page colour behind the machine. */
  background?: string;
  /** Cabinet panel colour. */
  color?: string;
  /** Neon colour of the ticker and side lights while idle. */
  accent?: string;
  /** Neon colour while the claw is working, and the grab button face. */
  activeColor?: string;
  /** Colour of the counts under the boxes. */
  highlight?: string;
  /** Main text colour. */
  textColor?: string;
  /** Muted text colour. */
  mutedColor?: string;
  /** Font stack for every label. */
  font?: string;
  /** Extra class on the root element. */
  className?: string;
  /** Extra style on the root element. */
  style?: React.CSSProperties;
}

const DEFAULT_PRIZES: ClawPrizeItem[] = [
  { title: "lime capsule, a rare find", mark: "LS LIME", detail: "a rare lime capsule, it is yours", colors: ["#c8ff2e", "#f1f2ec"], left: 1204, total: 2000 },
  { title: "gold capsule, a lucky find", mark: "LS GOLD", detail: "a lucky gold capsule, it is yours", colors: ["#ffcf4a", "#f4efe2"], left: 386, total: 500 },
  { title: "night capsule, a quiet find", mark: "LS NOIR", detail: "a quiet night capsule, it is yours", colors: ["#3a3a44", "#e7e7ec"], left: 0, total: 300 },
  { title: "wave capsule, a cool find", mark: "LS WAVE", detail: "a cool wave capsule, it is yours", colors: ["#6f9dff", "#e8eefb"], left: 921, total: 1500 },
  { title: "bloom capsule, a sweet find", mark: "LS BLOOM", detail: "a sweet bloom capsule, it is yours", colors: ["#ff7eb6", "#fdeef5"], left: 147, total: 400 },
];

const FONT = '"Avenir Next", Avenir, "Futura", "Century Gothic", "Segoe UI", Inter, system-ui, sans-serif';

// ---- geometry (design units: the machine is drawn in a 750 x 1340 box, viewBox origin 25,300) ----
const VX = 25, VY = 300, VW = 750, VH = 1340;
const CX = 400; // centre line
const SPACING = 362; // distance between boxes on the turntable
const SIDE_SHRINK = 0.21; // scale lost one slot away from centre
const SIDE_DROP = 59; // how much lower a box one slot away sits
const BOX_TOP = 920; // top of the centre box
const REST_HUB = 556; // top of the claw cap at rest
const CARRIAGE = 492; // bottom of the carriage the cord leaves from

// Turntable slide progress per 60 fps frame (measured): slow start, long soft landing. 28 frames.
const SLIDE = [0, 0.007, 0.019, 0.037, 0.062, 0.095, 0.142, 0.203, 0.275, 0.357, 0.443, 0.53, 0.606, 0.672, 0.728, 0.777, 0.818, 0.853, 0.882, 0.908, 0.927, 0.945, 0.959, 0.972, 0.982, 0.989, 0.994, 0.998, 1];
const SLIDE_MS = (SLIDE.length - 1) * (1000 / 60);

// Claw cap top per 60 fps frame from the press (measured): a small hop, the drop, the soft landing,
// the slow grip, the hard lift and one bounce at the top.
const HUB = [556, 556, 554, 554, 552, 548, 542, 536, 530, 524, 522, 520, 520, 520, 520, 526, 538, 550, 562, 576, 588, 600, 612, 626, 638, 650, 662, 676, 688, 700, 712, 724, 738, 750, 764, 778, 792, 806, 814, 816, 818, 820, 822, 822, 824, 824, 824, 824, 824, 824, 824, 822, 822, 820, 818, 816, 814, 812, 810, 808, 806, 804, 802, 800, 798, 796, 794, 790, 786, 782, 776, 770, 762, 752, 742, 726, 708, 682, 648, 622, 606, 596, 592, 590, 590, 590, 592, 594, 604, 608, 610, 610, 612, 612, 610, 610, 606, 604];
const GRAB_CUT = 112; // frames from the press to the win screen
const LIFT_AT = 67; // frame where the box leaves the shelf (the outcome must be known by then)
const GRIP_HOLD = 63; // frame the claw waits at while the outcome is pending

// Box offset while gripped, before it travels with the claw (measured squash on impact).
function boxDrop(k: number, hub: number) {
  if (k < 37) return 0;
  if (k < 38) return 2;
  if (k < 59) return 8;
  if (k < 61) return 6;
  if (k < 63) return 4;
  if (k < 64) return 2;
  if (k < 65) return 0;
  return hub + 122 - BOX_TOP;
}

// Win screen: prize scale per frame from the cut (measured, overshoot then settle).
const POP = [0.99, 1.01, 1.01, 1.03, 1.05, 1.07, 1.08, 1.13, 1.16, 1.2, 1.25, 1.32, 1.43, 1.55, 1.64, 1.75, 1.79, 1.83, 1.85, 1.87, 1.87, 1.88, 1.88, 1.89, 1.89, 1.9, 1.9, 1.9, 1.89, 1.88, 1.88, 1.87, 1.87, 1.87, 1.86, 1.86, 1.85, 1.85, 1.85, 1.85, 1.84, 1.83, 1.82, 1.81, 1.81, 1.82, 1.8, 1.79, 1.79, 1.79, 1.78, 1.77, 1.77, 1.76, 1.76];

type Pose = { pk: number; uk: [number, number]; k: [number, number]; t: [number, number]; c: number };
// Claw poses measured from the reference: plate height, upper knuckle, lower knuckle, finger tip, centre finger tip.
const OPEN: Pose = { pk: 92, uk: [47, 66], k: [82, 139], t: [92, 199], c: 201 };
const CLOSED: Pose = { pk: 88, uk: [47, 64], k: [52, 134], t: [53, 187], c: 172 };
const SPREAD: Pose = { pk: 80, uk: [50, 58], k: [49, 127], t: [56, 180], c: 170 };
const GRIP: Pose = { pk: 82, uk: [50, 66], k: [60, 133], t: [40, 183], c: 128 };

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp(v: number, a: number, b: number) { return v < a ? a : v > b ? b : v; }
function ease(t: number) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function mixPose(a: Pose, b: Pose, t: number): Pose {
  const e = ease(t);
  return { pk: lerp(a.pk, b.pk, e), uk: [lerp(a.uk[0], b.uk[0], e), lerp(a.uk[1], b.uk[1], e)], k: [lerp(a.k[0], b.k[0], e), lerp(a.k[1], b.k[1], e)], t: [lerp(a.t[0], b.t[0], e), lerp(a.t[1], b.t[1], e)], c: lerp(a.c, b.c, e) };
}
function poseAt(k: number): Pose {
  if (k < 3) return OPEN;
  if (k < 9) return mixPose(OPEN, CLOSED, (k - 3) / 6);
  if (k < 32) return CLOSED;
  if (k < 37) return mixPose(CLOSED, SPREAD, (k - 32) / 5);
  if (k < 39) return SPREAD;
  if (k < 45) return mixPose(SPREAD, GRIP, (k - 39) / 6);
  return GRIP;
}
function table(arr: number[], f: number) {
  if (f <= 0) return arr[0];
  if (f >= arr.length - 1) return arr[arr.length - 1];
  const i = Math.floor(f);
  return lerp(arr[i], arr[i + 1], f - i);
}
function wrap(d: number, n: number) {
  let r = ((d % n) + n) % n;
  if (r > n / 2) r -= n;
  return r;
}
function lines(s: string, max = 24): string[] {
  // one line when it fits, otherwise the most even two-line split
  const w = s.trim().split(/\s+/);
  if (s.length <= max || w.length < 2) return [s];
  let best = [s], score = 1e9;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(" "), b = w.slice(i).join(" ");
    const sc = Math.max(a.length, b.length) + (a.length > b.length + 2 ? 0 : 0.5);
    if (sc < score) { score = sc; best = [a, b]; }
  }
  return best;
}
function fmt(n: number) { return Math.max(0, Math.round(n)).toLocaleString("en-US"); }

// ---- shards and sparkles on the win screen (fixed so the loop is identical every time) ----
const SHARDS = [
  [-150, -200, -40, -60, 46, 0.2, 1], [-120, -150, -10, 30, 22, -0.4, 0], [150, -190, 30, -50, 38, 0.5, 2], [170, -120, 20, 20, 16, -0.3, 0],
  [-160, 150, -30, 30, 40, 0.3, 0], [-110, 175, 20, 10, 36, -0.2, 2], [150, 160, 10, 40, 36, 0.4, 0], [120, 70, 30, 0, 12, 0.2, 0],
  [-90, 10, -30, 0, 10, -0.3, 0], [130, -90, 50, 0, 20, 0.6, 1], [-185, -110, -20, 10, 26, -0.5, 1], [-140, -45, -30, 10, 12, 0.3, 0],
  [95, 40, 40, 20, 10, -0.2, 0], [175, 30, 30, 10, 28, 0.4, 1],
];
const SPARKS = [
  [-122, -200, 0.95, 12], [180, -170, 1.9, 7], [-140, 90, 2.6, 6], [150, 120, 3.3, 8], [60, -260, 4.1, 6], [-60, 150, 4.8, 7],
];

type Phase = "idle" | "grab" | "miss" | "reveal" | "return";

// ---- static art ----
const Star = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <path d={`M${x} ${y - r}C${x + r * 0.12} ${y - r * 0.12} ${x + r * 0.12} ${y - r * 0.12} ${x + r} ${y}C${x + r * 0.12} ${y + r * 0.12} ${x + r * 0.12} ${y + r * 0.12} ${x} ${y + r}C${x - r * 0.12} ${y + r * 0.12} ${x - r * 0.12} ${y + r * 0.12} ${x - r} ${y}C${x - r * 0.12} ${y - r * 0.12} ${x - r * 0.12} ${y - r * 0.12} ${x} ${y - r}Z`} />
);

function Capsule({ a, b, id }: { a: string; b: string; id: string }) {
  // A two tone capsule, 172 long and 64 wide, tilted, centred on 0,0.
  return (
    <g transform="rotate(-28)">
      <defs>
        <linearGradient id={`${id}cs`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.34" />
          <stop offset="0.22" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.78" stopColor="#000000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path d="M-32 0V-54A32 32 0 0 1 32 -54V0Z" fill={a} />
      <path d="M-32 0V54A32 32 0 0 0 32 54V0Z" fill={b} />
      <path d="M-32 -54A32 32 0 0 1 32 -54V54A32 32 0 0 1 -32 54Z" fill={`url(#${id}cs)`} />
      <path d="M-33 -1H33V3H-33Z" fill="#000000" opacity="0.22" />
      <path d="M-33 3H33" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M-20 -64C-14 -76 4 -80 14 -76" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round" fill="none" />
      <text x="0" y="-26" textAnchor="middle" fontSize="15" fontWeight="800" fontStyle="italic" fill="#000000" opacity="0.45" fontFamily={FONT}>LS</text>
    </g>
  );
}

const CubeBack = React.memo(function CubeBack({ id }: { id: string }) {
  return (
    <g>
      <rect x="-130" y="0" width="261" height="282" fill={`url(#${id}bk)`} />
      <path d="M-156 14L-130 0V282L-156 366Z" fill={`url(#${id}wl)`} />
      <path d="M157 14L131 0V282L157 366Z" fill="#19171b" />
      <path d="M-130 282H131L157 366H-156Z" fill="#121013" />
      <path d="M-130 0V282H131V0" stroke="#3c3a3e" strokeWidth="1.4" fill="none" />
      <path d="M-130 0H131L157 14H-156Z" fill={`url(#${id}tp)`} />
      <path d="M-130 0L-156 14M131 0L157 14" stroke="#8b898c" strokeWidth="1.2" />
    </g>
  );
});

const CubeFront = React.memo(function CubeFront({ id, title, taken, takenLabel, text, font }: { id: string; title: string; taken: boolean; takenLabel: string; text: string; font: string }) {
  const label = lines(title);
  const y0 = label.length > 1 ? 326 : 339;
  return (
    <g>
      <rect x="-156" y="14" width="313" height="352" fill={`url(#${id}gl)`} />
      <path d="M-156 14H157" stroke="#a9a7ab" strokeWidth="1.5" />
      <path d="M-156 14V366M157 14V366" stroke={`url(#${id}ed)`} strokeWidth="2" />
      {taken ? (
        <g>
          <rect x="-155" y="226" width="311" height="42" fill={`url(#${id}rb)`} />
          <text x="-140" y="255" fontSize="23" fontWeight="700" fill="#ffffff" fontFamily={font}>{takenLabel}</text>
        </g>
      ) : null}
      {label.map((l, i) => (
        <text key={i} x="0" y={y0 + i * 25} textAnchor="middle" fontSize="23" fontWeight="500" fill={text} fontFamily={font}>{l}</text>
      ))}
      <path d="M-160 366H161V384H-160Z" fill="#1b191c" />
      <path d="M-162 385H163" stroke="#6a686c" strokeWidth="3" />
      <path d="M-162 387H163V398H-162Z" fill="#0e0c0f" />
    </g>
  );
});

function ClawArt({ pose, id }: { pose: Pose; id: string }) {
  const { pk, uk, k, t, c } = pose;
  const arm = (s: number) => {
    const px = 31 * s, py = pk + 9;
    const kx = k[0] * s, ky = k[1];
    const tx = t[0] * s, ty = t[1];
    const ang = Math.atan2(ty - ky, tx - kx);
    const nx = Math.sin(ang), ny = -Math.cos(ang);
    const ang2 = Math.atan2(ky - py, kx - px);
    const mx = Math.sin(ang2) * 5.5, my = -Math.cos(ang2) * 5.5;
    const w0 = 6, w1 = 1.5;
    const fill = s < 0 ? `url(#${id}al)` : `url(#${id}ar)`;
    return (
      <g key={s}>
        <path d={`M${34 * s} 16L${uk[0] * s} ${uk[1]}L${30 * s} ${pk + 2}`} stroke="#29272c" strokeWidth="7.5" strokeLinejoin="round" fill="none" />
        <path d={`M${34 * s} 16L${uk[0] * s} ${uk[1]}L${30 * s} ${pk + 2}`} stroke="#6e6c71" strokeWidth="1.3" strokeLinejoin="round" fill="none" />
        <circle cx={uk[0] * s} cy={uk[1]} r="5.5" fill="#1b191e" stroke="#8d8b90" strokeWidth="1.5" />
        <path d={`M${px + mx} ${py + my}L${kx + mx} ${ky + my}L${kx - mx} ${ky - my}L${px - mx} ${py - my}Z`} fill={fill} />
        <path d={`M${kx + nx * w0} ${ky + ny * w0}L${tx + nx * w1} ${ty + ny * w1}L${tx - nx * w1} ${ty - ny * w1}L${kx - nx * w0} ${ky - ny * w0}Z`} fill={fill} />
        <path d={`M${kx - nx * w0 * s} ${ky - ny * w0 * s}L${tx - nx * w1 * s} ${ty - ny * w1 * s}`} stroke="#a9a7ac" strokeWidth="1.1" />
        <circle cx={kx} cy={ky} r="6" fill="#1b191e" stroke="#97959a" strokeWidth="1.5" />
      </g>
    );
  };
  return (
    <g>
      <rect x="-6" y="62" width="12" height={Math.max(0, pk - 58)} fill="#141216" />
      {arm(-1)}
      {arm(1)}
      <path d={`M-12 ${pk + 14}H12L9 ${c - 9}L0 ${c}L-9 ${c - 9}Z`} fill={`url(#${id}cf)`} />
      <rect x="-12" y={pk + 18} width="24" height="16" rx="2" fill="#1d1b20" stroke="#5c5a5f" strokeWidth="1" />
      <path d={`M-37 ${pk}A37 6 0 0 0 37 ${pk}V${pk + 13}A37 6 0 0 1 -37 ${pk + 13}Z`} fill={`url(#${id}pl)`} />
      <ellipse cx="0" cy={pk} rx="37" ry="6" fill={`url(#${id}pt)`} />
      <path d="M-22 14H22V62H-22Z" fill={`url(#${id}bd)`} />
      <path d="M-22 49H22V59H-22Z" fill={`url(#${id}bn)`} />
      <path d="M-37 5A37 5 0 0 0 37 5V16A37 5 0 0 1 -37 16Z" fill="#242227" />
      <path d="M-37 16A37 5 0 0 0 37 16" stroke="#4a484d" strokeWidth="1" fill="none" />
      <ellipse cx="0" cy="5" rx="37" ry="5" fill={`url(#${id}cp)`} />
      <ellipse cx="0" cy="4.5" rx="7" ry="2.2" fill="#2a282c" />
    </g>
  );
}

const Cabinet = React.memo(function Cabinet({ id, panel }: { id: string; panel: string }) {
  const vents = [0, 1, 2, 3, 4];
  return (
    <g>
      <path d="M25 404L60 368H92V420H25Z" fill={panel} />
      <path d="M25 404L60 368H92" stroke="#2e2c31" strokeWidth="1.5" fill="none" />
      <path d="M775 404L740 368H708V420H775Z" fill={panel} />
      <path d="M775 404L740 368H708" stroke="#2e2c31" strokeWidth="1.5" fill="none" />
      <rect x="25" y="412" width="750" height="74" fill={panel} />
      <path d="M25 486H775" stroke="#050407" strokeWidth="4" />
      <path d="M92 420H708" stroke="#1d1b20" strokeWidth="1.5" />
      <rect x="25" y="488" width="750" height="98" fill={panel} />
      {vents.map((i) => (
        <g key={i}>
          <rect x={110 + i * 21.5} y="508" width="11" height="38" rx="5.5" fill="#030205" />
          <rect x={575 + i * 21.5} y="508" width="11" height="38" rx="5.5" fill="#030205" />
        </g>
      ))}
      <rect x="25" y="586" width="67" height="710" fill="#09080d" />
      <rect x="708" y="586" width="67" height="710" fill="#09080d" />
      <path d="M57 586V1290M743 586V1290" stroke="#141217" strokeWidth="1.5" />
      <rect x="92" y="586" width="616" height="720" rx="22" fill={`url(#${id}wn)`} />
      <path d="M255 412H545L522 432H278Z" fill="#060508" />
      <rect x="278" y="410" width="244" height="30" fill={`url(#${id}lb)`} opacity="0.55" />
      <rect x="280" y="420" width="240" height="8" rx="4" fill="#ffffff" />
      <ellipse cx="400" cy="440" rx="112" ry="9" fill="#0c0b0e" />
      <path d="M288 440A112 9 0 0 0 512 440" stroke="#2a282d" strokeWidth="1.5" fill="none" />
      <rect x="358" y="438" width="84" height="52" rx="7" fill={`url(#${id}cr)`} />
      <path d="M400 444V488" stroke="#141216" strokeWidth="1.5" />
      <rect x="384" y="486" width="32" height="12" rx="2" fill="#2a282d" />
      <path d="M452 470C470 470 470 500 486 500C506 500 504 452 528 452H640V440" stroke="#4a484d" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="25" y="1252" width="750" height="42" fill="#0b0a0d" />
      <path d="M25 1252H775" stroke="#18161b" strokeWidth="1.5" />
      <path d="M25 1294H775V1332H25Z" fill={`url(#${id}sh)`} />
      <path d="M25 1332H775" stroke="#2c2a2f" strokeWidth="2" />
      <path d="M25 1334H150L176 1360H624L650 1334H775V1400H25Z" fill="#0d0c0f" />
      <path d="M150 1334L176 1360H624L650 1334" stroke="#1f1d22" strokeWidth="1.5" fill="none" />
      <path d="M25 1398H775V1506H25Z" fill="#141216" />
      <path d="M25 1398H775" stroke="#26242a" strokeWidth="1.5" />
      <path d="M50 1458H146L141 1476H45Z" fill="#000000" />
      <path d="M45 1476H141" stroke="#3a383c" strokeWidth="1.5" />
      <path d="M25 1508H775V1640H25Z" fill="#09080c" />
      <path d="M160 1508L182 1530H618L640 1508" fill="none" stroke="#2a282c" strokeWidth="1.5" />
      <path d="M25 1508H160M640 1508H775" stroke="#2a282c" strokeWidth="1.5" />
      <path d="M182 1530H618V1640H182Z" fill="#100f12" />
    </g>
  );
});

function useMedia(q: string) {
  const [m, setM] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, [q]);
  return m;
}

// ---- sound (Web Audio, created only after a user gesture) ----
function makeSound() {
  let ctx: AudioContext | null = null;
  const get = () => {
    if (!ctx) {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx!.state === "suspended") ctx!.resume();
    return ctx;
  };
  const blip = (f: number, d: number, type: OscillatorType, vol: number, f2?: number, delay = 0) => {
    const c = get();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  return {
    tick: () => blip(1800, 0.04, "square", 0.03),
    press: () => { blip(140, 0.12, "triangle", 0.2, 70); blip(900, 0.03, "square", 0.03); },
    motor: (d: number) => blip(90, d, "sawtooth", 0.035, 70),
    lift: (d: number) => blip(70, d, "sawtooth", 0.035, 120),
    clank: () => { blip(520, 0.07, "square", 0.05, 260); blip(180, 0.1, "triangle", 0.1, 90); },
    win: () => [660, 880, 1100, 1320].forEach((f, i) => blip(f, 0.32, "sine", 0.09, undefined, i * 0.07)),
    miss: () => blip(300, 0.35, "triangle", 0.08, 120),
    close: () => { if (ctx) ctx.close(); ctx = null; },
  };
}

export function ClawPrize({
  prizes = DEFAULT_PRIZES,
  value,
  defaultValue = 0,
  onChange,
  onGrab,
  onWin,
  onClaim,
  onSoundChange,
  controlRef,
  cost = 12500,
  label = "Drop claw",
  winTitle = "nice catch",
  claimLabel = "Claim prize",
  countLabel = "capsules left",
  takenLabel = "all taken",
  ticker = "LOUIS STUDIOS CLAW",
  grabbingTicker = "GRABBING YOUR CAPSULE",
  missTicker = "SO CLOSE, TRY AGAIN",
  disabled = false,
  demo = false,
  sound = false,
  background = "#010002",
  color = "#121013",
  accent = "#3fe39a",
  activeColor = "#fcf437",
  highlight = "#e48a52",
  textColor = "#ffffff",
  mutedColor = "#8a888c",
  font = FONT,
  className,
  style,
}: ClawPrizeProps) {
  const rawId = React.useId();
  const id = "cp" + rawId.replace(/[^a-zA-Z0-9]/g, "");
  const list = prizes.length ? prizes : DEFAULT_PRIZES;
  const N = list.length;
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const rootRef = React.useRef(null as (HTMLDivElement) | null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const [, setTick] = React.useState(0);
  const [soundOn, setSoundOn] = React.useState(sound);
  const [phaseUi, setPhaseUi] = React.useState("idle" as Phase);
  const [live, setLive] = React.useState("");
  const controlled = typeof value === "number";
  const start = ((controlled ? (value as number) : defaultValue) % N + N) % N;

  const S = React.useRef({
    now: 0,
    pos: start, // continuous turntable position (index under the claw)
    vel: 0,
    anim: null as null | { from: number; to: number; t0: number },
    spring: null as null | { to: number },
    drag: null as null | { x: number; pos: number; lastX: number; lastT: number; v: number; id: number; moved: boolean },
    index: start,
    won: start, // prize shown on the win screen
    phase: "idle" as Phase,
    t0: 0,
    press: 0, // grab button press depth 0..1
    lit: 0, // 1 while the claw works: the button light goes out
    pressV: 0,
    claimPress: 0,
    outcome: null as null | boolean,
    pending: false,
    hold: 0, // ms the grab timeline has been held while waiting
    logo: 1,
    logoHideAt: -1,
    active: 0, // 0 idle neon, 1 working neon
    sold: 0, // 0 enabled, 1 taken (button grey)
    tickOff: 0, // ticker scroll offset
    tickMsg: [] as number[], // message ids per ticker segment: 0 idle, 1 grabbing, 2 miss
    tickFirst: 0, // x of first segment
    demoStart: 0,
    demoDone: -1,
    userAt: -1e9,
    lastFrame: 0,
    started: false,
  }).current;

  const grabBtn = React.useRef(null as (HTMLButtonElement) | null);
  const claimBtn = React.useRef(null as (HTMLButtonElement) | null);
  // keyboard focus follows the screens: claim button on the win screen, grab button back on the machine
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof document === "undefined") return;
    const inside = root.contains(document.activeElement) || document.activeElement === document.body;
    if (!inside || !gestured.current) return;
    if (phaseUi === "reveal") setTimeout(() => claimBtn.current?.focus({ preventScroll: true }), 1500);
    if (phaseUi === "idle" && root.contains(document.activeElement) === false) grabBtn.current?.focus({ preventScroll: true });
  }, [phaseUi]);
  const sfx = React.useRef(null as ReturnType<typeof makeSound> | null);
  const soundRef = React.useRef(soundOn);
  soundRef.current = soundOn;
  const gestured = React.useRef(false);
  const play = (k: "tick" | "press" | "clank" | "win" | "miss", arg?: number) => {
    if (!soundRef.current || !gestured.current || typeof window === "undefined") return;
    if (!sfx.current) sfx.current = makeSound();
    (sfx.current as any)[k](arg);
  };
  const playMotor = (k: "motor" | "lift", d: number) => {
    if (!soundRef.current || !gestured.current) return;
    if (!sfx.current) sfx.current = makeSound();
    sfx.current[k](d);
  };
  React.useEffect(() => () => sfx.current?.close(), []);

  const cb = React.useRef({ onChange, onGrab, onWin, onClaim });
  cb.current = { onChange, onGrab, onWin, onClaim };
  const listRef = React.useRef(list);
  listRef.current = list;
  const leftOf = (i: number) => Math.max(0, list[i].left ?? 1);
  const leftRef = (i: number) => Math.max(0, listRef.current[i].left ?? 1);

  // resize: the machine keeps its proportions and scales to fit
  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const on = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    on();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ticker: measure segment widths once fonts are ready
  const measRef = React.useRef(null as (SVGTextElement) | null);
  const segW = React.useRef(([420, 460, 420]) as number[]);
  const tickTexts = [ticker, grabbingTicker, missTicker];
  React.useLayoutEffect(() => {
    const t = measRef.current;
    if (!t || !t.getComputedTextLength) return;
    const measure = () => {
      segW.current = tickTexts.map((s) => {
        t.textContent = "• " + s + " •";
        const w = t.getComputedTextLength();
        return (w > 10 ? w : s.length * 17) + 44;
      });
    };
    measure();
    (document as any).fonts?.ready?.then(measure);
  }, [ticker, grabbingTicker, missTicker, font]);

  const setIndex = (i: number) => {
    const n = ((i % N) + N) % N;
    if (n !== S.index) {
      S.index = n;
      cb.current.onChange?.(n);
      const p = listRef.current[n];
      setLive(`${p.title}. ${leftRef(n) > 0 ? `${fmt(leftRef(n))} of ${fmt(p.total ?? 0)} left` : takenLabel}`);
    }
  };

  const go = (target: number, t?: number) => {
    // animate the turntable to a whole position with the measured slide curve
    if (S.phase !== "idle") return;
    const now = t ?? S.now;
    S.spring = null;
    S.drag = null;
    if (reduced) { S.pos = target; S.anim = null; setIndex(Math.round(target)); return; }
    S.anim = { from: S.pos, to: target, t0: now };
    S.logoHideAt = now;
    play("tick");
  };
  const step = (dir: number) => {
    const base = S.anim ? S.anim.to : S.spring ? S.spring.to : Math.round(S.pos);
    go(base + dir);
  };
  const selectIndex = (i: number) => {
    const cur = S.anim ? S.anim.to : Math.round(S.pos);
    const d = wrap(i - cur, N);
    if (d) go(cur + d);
  };

  React.useEffect(() => {
    if (!controlled) return;
    const v = (((value as number) % N) + N) % N;
    if (v !== S.index && S.phase === "idle") { selectIndex(v); }
  }, [value, controlled, N]);

  const grab = () => {
    if (S.phase !== "idle" || disabled) return;
    const i = ((Math.round(S.anim ? S.anim.to : S.pos) % N) + N) % N;
    if (leftRef(i) <= 0) return;
    if (S.anim || S.spring) { S.pos = Math.round(S.anim ? S.anim.to : S.spring!.to); S.anim = null; S.spring = null; }
    setIndex(i);
    S.phase = "grab";
    S.t0 = S.now;
    S.hold = 0;
    S.outcome = null;
    S.pending = true;
    S.pressV = 0.02;
    S.lit = 1;
    setPhaseUi("grab");
    setLive("Claw dropping");
    play("press");
    playMotor("motor", 0.8);
    // swap the ticker to the working message from the next segment boundary
    const vis = S.tickFirst;
    let x = vis;
    for (let k = 0; k < S.tickMsg.length; k++) {
      if (x > 120) S.tickMsg[k] = 1;
      x += segW.current[S.tickMsg[k]];
    }
    const res = cb.current.onGrab?.(listRef.current[i], i);
    if (res && typeof (res as any).then === "function") {
      (res as Promise<boolean | void>).then((r) => { S.outcome = r !== false; S.pending = false; }, () => { S.outcome = false; S.pending = false; });
    } else { S.outcome = res !== false; S.pending = false; }
  };
  const win = (i: number, at?: number) => {
    S.phase = "reveal";
    S.won = i;
    S.t0 = at ?? S.now;
    setPhaseUi("reveal");
    const p = listRef.current[i];
    setLive(`${winTitle}: ${p.detail || p.title}`);
    play("win");
    cb.current.onWin?.(p, i);
  };
  const claim = () => {
    if (S.phase !== "reveal") return;
    S.claimPress = 1;
    S.phase = "return";
    S.t0 = S.now;
    setPhaseUi("return");
    const i = S.won;
    cb.current.onClaim?.(listRef.current[i], i);
    if (demo && !reduced && S.now - S.userAt > 9000) {
      // the showcase starts its next round three boxes along, while the machine is out of sight
      S.pos = Math.round(S.pos) + 3;
      S.index = ((Math.round(S.pos) % N) + N) % N;
    }
  };
  const user = () => {
    S.userAt = S.now;
    gestured.current = true;
  };

  if (controlRef) controlRef.current = { next: () => step(1), prev: () => step(-1), select: selectIndex, grab, claim };

  // ---- the frame loop ----
  const frame = (now: number) => {
    const dt = S.lastFrame ? Math.min(50, now - S.lastFrame) : 0;
    S.lastFrame = now;
    S.now = now;
    if (!S.started) {
      S.started = true;
      S.demoStart = now;
      S.tickFirst = 0;
      S.tickMsg = [0, 0, 0, 0];
    }
    // demo script, a 10 s loop: grab at 0.3 s, claim at 5.6 s, then three slides back to the start
    if (demo && !reduced && now - S.userAt > 9000) {
      const lt = (now - S.demoStart) % 10000;
      const cyc = Math.floor((now - S.demoStart) / 10000);
      const acts: [number, () => void][] = [
        [300, () => { if (S.phase === "idle") grab(); }],
        [5600, () => claim()],
        [6550, () => { if (S.phase === "idle") step(-1); }],
        [7550, () => { if (S.phase === "idle") step(-1); }],
        [8550, () => { if (S.phase === "idle") step(-1); }],
      ];
      for (let a = 0; a < acts.length; a++) {
        const key = cyc * 10 + a;
        if (lt >= acts[a][0] && S.demoDone < key) {
          S.demoDone = key;
          const at = S.demoStart + cyc * 10000 + acts[a][0];
          const keep = S.now;
          S.now = at; // stamp the action on the script time so every loop is identical
          acts[a][1]();
          S.now = keep;
        }
      }
    }

    // turntable
    if (S.drag) {
      // position follows the finger directly
    } else if (S.anim) {
      const f = (now - S.anim.t0) / SLIDE_MS;
      if (f >= 1) { S.pos = S.anim.to; S.anim = null; setIndex(Math.round(S.pos)); }
      else S.pos = lerp(S.anim.from, S.anim.to, table(SLIDE, f * (SLIDE.length - 1)));
    } else if (S.spring) {
      const k = 170, c = 2 * Math.sqrt(k) * 0.8;
      const h = dt / 1000;
      for (let s = 0; s < 4; s++) {
        const a = -k * (S.pos - S.spring.to) - c * S.vel;
        S.vel += a * h / 4;
        S.pos += S.vel * h / 4;
      }
      if (Math.abs(S.pos - S.spring.to) < 0.0015 && Math.abs(S.vel) < 0.01) { S.pos = S.spring.to; S.spring = null; S.vel = 0; setIndex(Math.round(S.pos)); }
    }
    // keep pos bounded
    if (!S.anim && !S.drag && !S.spring && Math.abs(S.pos) > N * 4) S.pos = ((S.pos % N) + N) % N;

    // grab timeline
    if (S.phase === "grab" || S.phase === "miss") {
      if (reduced && S.phase === "grab") {
        if (!S.pending) {
          if (S.outcome) win(S.index);
          else { S.phase = "idle"; setPhaseUi("idle"); setLive(missTicker.toLowerCase()); }
        }
      }
      let k = (now - S.t0 - S.hold) / (1000 / 60);
      if (S.phase === "grab" && k >= GRIP_HOLD && S.pending) { S.hold += dt; k = GRIP_HOLD; }
      if (S.phase === "grab" && !reduced && k >= LIFT_AT - 2 && S.outcome === false) {
        S.phase = "miss";
        S.t0 = now;
        S.hold = 0;
        play("miss");
        let x = S.tickFirst;
        for (let q = 0; q < S.tickMsg.length; q++) { if (x > 120) S.tickMsg[q] = 2; x += segW.current[S.tickMsg[q]]; }
        setLive(missTicker.toLowerCase());
      }
      if (S.phase === "grab" && !reduced) {
        const prev = (now - dt - S.t0 - S.hold) / (1000 / 60);
        if (prev < 37 && k >= 37) play("clank");
        if (prev < LIFT_AT && k >= LIFT_AT) playMotor("lift", 0.5);
        if (k >= GRAB_CUT) win(S.index, S.t0 + S.hold + (GRAB_CUT * 1000) / 60);
      } else if (S.phase === "miss" && now - S.t0 > 1500) {
        S.phase = "idle";
        setPhaseUi("idle");
        for (let q = 0; q < S.tickMsg.length; q++) S.tickMsg[q] = S.tickMsg[q] === 2 && q > 0 ? 0 : S.tickMsg[q];
      }
    } else if (S.phase === "return" && now - S.t0 > 600) {
      S.phase = "idle";
      setPhaseUi("idle");
    }

    // grab button press spring
    const pressTarget = S.phase === "grab" || S.phase === "miss" ? 1 : 0;
    {
      const k = 900, c = 2 * Math.sqrt(k) * 0.55, h = dt / 1000;
      const a = -k * (S.press - pressTarget) - c * S.pressV;
      S.pressV += a * h;
      S.press += S.pressV * h;
    }
    S.claimPress = Math.max(0, S.claimPress - dt / 300);
    S.lit = pressTarget ? 1 : Math.max(0, S.lit - dt / 120);

    // ticker
    const speed = 29; // px per second, measured
    if (S.phase === "return" || (S.phase === "reveal" && now - S.t0 > 300)) {
      // rebuild from the loop so it lines up again when the machine returns
      const total = segW.current[0];
      const lt = demo ? (now - S.demoStart) % 10000 : now;
      // phase it so the scroll lands back on zero exactly when the showcase loop wraps
      const off = ((((speed * (lt - 10000)) / 1000) % total) + total) % total;
      S.tickFirst = -off;
      for (let q = 0; q < S.tickMsg.length; q++) S.tickMsg[q] = 0;
    } else if (!reduced) {
      S.tickFirst -= (speed * dt) / 1000;
      while (S.tickFirst < -segW.current[S.tickMsg[0]]) {
        S.tickFirst += segW.current[S.tickMsg[0]];
        S.tickMsg.shift();
        const want = S.phase === "grab" ? 1 : S.phase === "miss" ? 2 : 0;
        S.tickMsg.push(want);
      }
    }
    // neon colour and button state
    const working = S.phase === "grab" || S.phase === "miss" ? 1 : 0;
    S.active += (working - S.active) * Math.min(1, dt / 40);
    const ci = ((Math.round(S.anim ? S.anim.to : S.spring ? S.spring.to : S.pos) % N) + N) % N;
    const soldT = leftRef(ci) <= 0 || disabled ? 1 : 0;
    S.sold += (soldT - S.sold) * Math.min(1, dt / 60);
    // brand mark above the box
    const settled = !S.anim && !S.drag && !S.spring && S.phase === "idle";
    const settledP = S.anim ? (now - S.anim.t0) / SLIDE_MS : 1;
    let logoT = (settled || (S.anim && settledP > 0.62)) && S.phase === "idle" ? 1 : 0;
    if (S.phase === "grab" || S.phase === "miss") {
      const k = (now - S.t0) / (1000 / 60);
      logoT = S.phase === "grab" && (k < 11 || (k >= 14 && k < 17)) ? 1 : 0;
      if (S.phase === "miss") logoT = 0;
      S.logo = logoT;
    } else {
      const r = Math.min(1, dt / 35);
      S.logo += (logoT - S.logo) * r;
      if (logoT === 0 && S.anim && now - S.anim.t0 < 30) S.logo = Math.min(S.logo, 0.4);
    }
    setTick((t) => (t + 1) % 1000000);
  };

  // run the loop only while visible; the loop always calls the latest frame function
  const frameRef = React.useRef(frame);
  frameRef.current = frame;
  React.useEffect(() => {
    const el = rootRef.current;
    let raf = 0;
    let visible = true;
    let inView = true;
    const loop = (t: number) => {
      frameRef.current(t);
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      const run = visible && inView;
      if (run && !raf) { S.lastFrame = 0; raf = requestAnimationFrame(loop); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const onVis = () => { visible = document.visibilityState !== "hidden"; sync(); };
    document.addEventListener("visibilitychange", onVis);
    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((e) => { inView = e[0]?.isIntersecting ?? true; sync(); });
      io.observe(el);
    }
    sync();
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // ---- input ----
  const onKey = (e: React.KeyboardEvent) => {
    user();
    if (S.phase === "reveal") {
      if (e.key === "Escape") { e.preventDefault(); claim(); }
      return;
    }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "Home") { e.preventDefault(); selectIndex(0); }
    else if (e.key === "End") { e.preventDefault(); selectIndex(N - 1); }
    else if ((e.key === "Enter" || e.key === " ") && (e.target as HTMLElement).getAttribute("role") === "listbox") { e.preventDefault(); grab(); }
  };
  const stageScale = React.useRef(1);
  const onDown = (e: React.PointerEvent) => {
    user();
    if (S.phase !== "idle") return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    S.anim = null;
    S.spring = null;
    S.drag = { x: e.clientX, pos: S.pos, lastX: e.clientX, lastT: S.now, v: 0, id: e.pointerId, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = S.drag;
    if (!d || d.id !== e.pointerId) return;
    const px = (e.clientX - d.x) / (SPACING * stageScale.current);
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    S.pos = d.pos - px;
    const t = performance.now();
    const dtm = Math.max(1, t - d.lastT);
    d.v = lerp(d.v, -((e.clientX - d.lastX) / (SPACING * stageScale.current)) / (dtm / 1000), 0.5);
    d.lastX = e.clientX;
    d.lastT = t;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = S.drag;
    if (!d || d.id !== e.pointerId) return;
    S.drag = null;
    if (!d.moved) {
      // a tap on a side box brings it under the claw
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * VW + VX;
      const off = (x - CX) / SPACING;
      if (Math.abs(off) > 0.5) { S.pos = d.pos; step(Math.sign(off)); return; }
      S.pos = d.pos;
      return;
    }
    const proj = S.pos + clamp(d.v, -6, 6) * 0.16;
    let to = Math.round(proj);
    to = clamp(to, Math.round(d.pos) - 2, Math.round(d.pos) + 2);
    S.vel = clamp(d.v, -6, 6);
    if (reduced) { S.pos = to; setIndex(to); return; }
    S.spring = { to };
    S.logoHideAt = S.now;
    play("tick");
  };

  // ---- derived frame values ----
  const now = S.now;
  const k = S.phase === "grab" || S.phase === "miss" ? (S.phase === "grab" ? Math.min(GRAB_CUT, (now - S.t0 - S.hold) / (1000 / 60)) : 0) : 0;
  let hub = REST_HUB;
  let pose = OPEN;
  let boxDy = 0;
  if (S.phase === "grab") {
    hub = table(HUB, k);
    pose = poseAt(k);
    boxDy = boxDrop(k, hub);
  } else if (S.phase === "miss") {
    const mt = (now - S.t0) / 1000;
    const start = table(HUB, LIFT_AT - 2);
    const up = ease(mt / 0.9);
    hub = lerp(start, REST_HUB, up);
    pose = mt < 0.25 ? mixPose(GRIP, SPREAD, mt / 0.25) : mt < 1.0 ? mixPose(SPREAD, OPEN, (mt - 0.25) / 0.75) : OPEN;
    boxDy = Math.max(0, 8 * Math.exp(-mt * 6) * Math.cos(mt * 22));
  }
  const showReveal = S.phase === "reveal" || S.phase === "return";
  // under reduced motion the win screen shows its settled frame at once
  const rt = S.phase === "reveal" ? (reduced ? 3 : (now - S.t0) / 1000) : S.phase === "return" ? 3 : 0;
  const retT = S.phase === "return" ? clamp((now - S.t0) / 500, 0, 1) : 1;
  const machineOpacity = S.phase === "reveal" ? 0 : S.phase === "return" ? ease(retT) : 1;
  const revealOpacity = S.phase === "reveal" ? 1 : S.phase === "return" ? 1 - ease(clamp((now - S.t0) / 350, 0, 1)) : 0;
  const machineScale = S.phase === "return" ? lerp(0.965, 1, 1 - Math.pow(1 - retT, 3)) : 1;

  // fit the 750 x 1340 machine into the box
  const W = box.w || 375, H = box.h || 600;
  const sc = Math.min(W / VW, H / VH) * 0.96;
  stageScale.current = sc;
  const sw = VW * sc, sh = VH * sc;

  const cur = S.index;
  const prize = list[S.won] || list[0];
  const capA = (p: ClawPrizeItem) => (p.colors || ["#c8ff2e", "#f1f2ec"])[0];
  const capB = (p: ClawPrizeItem) => (p.colors || ["#c8ff2e", "#f1f2ec"])[1];
  const pressDepth = clamp(S.press, -0.2, 1.15);
  const ctrIndex = ((Math.round(S.pos) % N) + N) % N;
  const ctrLeft = leftOf(ctrIndex);
  const ctrPrize = list[ctrIndex];
  const neon = (a: number) => (S.active > 0.5 ? activeColor : accent);

  // ticker segments
  const segs: { x: number; m: number }[] = [];
  {
    let x = S.tickFirst;
    for (let q = 0; q < S.tickMsg.length; q++) { segs.push({ x, m: S.tickMsg[q] }); x += segW.current[S.tickMsg[q]]; }
  }

  // turntable items
  const items = list.map((p, i) => {
    const d = wrap(i - S.pos, N);
    const ad = Math.abs(d);
    const isCur = i === S.index && (S.phase === "grab" || S.phase === "miss");
    const x = CX + SPACING * d;
    const y = BOX_TOP + SIDE_DROP * ad + (isCur ? boxDy : 0);
    const s = 1 - SIDE_SHRINK * ad;
    return { p, i, d, ad, x, y, s, vis: ad < 1.75 };
  });

  const press = clamp(pressDepth, 0, 1.1);
  const btnY = 14 * press;
  const tr = (x: number, y: number, s: number) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`;

  // win screen values
  const popF = rt * 60;
  const pop = rt > 0 ? table(POP, popF) : 1;
  const bowlA = clamp((rt - 0.52) / 0.42, 0, 1);
  const raysA = clamp((rt - 0.6) / 0.4, 0, 1);
  const wonA = clamp((rt - 0.78) / 0.08, 0, 1);
  const wonS = 0.55 + 0.45 * ease(clamp((rt - 0.76) / 0.16, 0, 1));
  const markA = clamp((rt - 0.9) / 0.1, 0, 1);
  const markS = 0.4 + 0.6 * ease(clamp((rt - 0.88) / 0.14, 0, 1));
  const subA = clamp((rt - 1.03) / 0.12, 0, 1);
  const btnA = clamp((rt - 1.45) / 0.17, 0, 1);
  const sway = reduced ? 0 : Math.sin(now / 1400) * 1.6;

  const dark = background;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="prize claw"
      aria-label="Prize claw machine"
      className={className}
      onKeyDown={onKey}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 360, overflow: "hidden", background, fontFamily: font, userSelect: "none", WebkitUserSelect: "none", touchAction: "pan-y", ...style }}
    >
      <style>{`.${id}b{position:absolute;background:transparent;border:0;padding:0;margin:0;cursor:pointer;outline:none;border-radius:10px;-webkit-tap-highlight-color:transparent}.${id}b:focus-visible{box-shadow:0 0 0 2px ${dark},0 0 0 4px ${activeColor}}.${id}b:disabled{cursor:default}.${id}l{position:absolute;outline:none;border-radius:14px;cursor:grab}.${id}l:active{cursor:grabbing}.${id}l:focus-visible{box-shadow:inset 0 0 0 2px ${accent}}`}</style>
      <div style={{ position: "absolute", left: (W - sw) / 2, top: (H - sh) / 2, width: sw, height: sh }}>
        <svg viewBox={`${VX} ${VY} ${VW} ${VH}`} width={sw} height={sh} style={{ display: "block", overflow: "hidden" }} aria-hidden="true">
          <defs>
            <linearGradient id={`${id}wn`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b0a0e" />
              <stop offset="0.04" stopColor="#030206" />
              <stop offset="0.45" stopColor="#030206" />
              <stop offset="0.85" stopColor="#0e0c10" />
              <stop offset="1" stopColor="#0e0c10" />
            </linearGradient>
            <radialGradient id={`${id}lb`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${id}cr`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2a282d" />
              <stop offset="0.3" stopColor="#56545a" />
              <stop offset="0.55" stopColor="#2c2a2f" />
              <stop offset="1" stopColor="#161418" />
            </linearGradient>
            <linearGradient id={`${id}sh`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d0c0f" />
              <stop offset="1" stopColor="#151317" />
            </linearGradient>
            <linearGradient id={`${id}wl`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#343237" />
              <stop offset="1" stopColor="#29272c" />
            </linearGradient>
            <linearGradient id={`${id}gl`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="0.2" stopColor="#ffffff" stopOpacity="0.04" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id={`${id}bk`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#262428" />
              <stop offset="0.45" stopColor="#1f1d21" />
              <stop offset="1" stopColor="#141216" />
            </linearGradient>
            <linearGradient id={`${id}tp`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a585d" />
              <stop offset="1" stopColor="#8a888d" />
            </linearGradient>
            <linearGradient id={`${id}ed`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#bdbbc0" />
              <stop offset="0.6" stopColor="#6c6a6f" />
              <stop offset="1" stopColor="#4a484d" />
            </linearGradient>
            <linearGradient id={`${id}rb`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c0233a" />
              <stop offset="1" stopColor="#7a1220" />
            </linearGradient>
            <linearGradient id={`${id}al`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8f8d92" />
              <stop offset="1" stopColor="#3e3c41" />
            </linearGradient>
            <linearGradient id={`${id}ar`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4a484d" />
              <stop offset="1" stopColor="#c4c2c7" />
            </linearGradient>
            <linearGradient id={`${id}pl`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3a383d" />
              <stop offset="0.3" stopColor="#6a686d" />
              <stop offset="1" stopColor="#1e1c21" />
            </linearGradient>
            <linearGradient id={`${id}pt`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#bdbbc0" />
              <stop offset="1" stopColor="#7a787d" />
            </linearGradient>
            <linearGradient id={`${id}cf`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#b4b2b7" />
              <stop offset="0.5" stopColor="#77757a" />
              <stop offset="1" stopColor="#3a383d" />
            </linearGradient>
            <linearGradient id={`${id}bd`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#232126" />
              <stop offset="0.3" stopColor="#4a484d" />
              <stop offset="0.6" stopColor="#1d1b20" />
              <stop offset="1" stopColor="#121014" />
            </linearGradient>
            <linearGradient id={`${id}bn`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8e8c91" />
              <stop offset="0.35" stopColor="#d6d4d9" />
              <stop offset="1" stopColor="#5a585d" />
            </linearGradient>
            <linearGradient id={`${id}cp`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#d9d7dc" />
              <stop offset="1" stopColor="#8a888d" />
            </linearGradient>
            <pattern id={`${id}co`} width="10" height="5" patternUnits="userSpaceOnUse">
              <rect width="10" height="5" fill="#29272c" />
              <rect y="0" width="10" height="2" fill="#6f6d72" />
            </pattern>
            <linearGradient id={`${id}gy`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.12" stopColor="#feffdb" />
              <stop offset="0.6" stopColor={activeColor} />
              <stop offset="1" stopColor={activeColor} />
            </linearGradient>
            <linearGradient id={`${id}gf`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7a6530" />
              <stop offset="1" stopColor="#6d5a22" />
            </linearGradient>
            <linearGradient id={`${id}go`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5f5d50" />
              <stop offset="1" stopColor="#5a5818" />
            </linearGradient>
            <linearGradient id={`${id}gg`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4e4c50" />
              <stop offset="1" stopColor="#4a484c" />
            </linearGradient>
            <linearGradient id={`${id}mk`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#69676c" />
              <stop offset="1" stopColor="#38363b" />
            </linearGradient>
            <linearGradient id={`${id}ch`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8e671d" />
              <stop offset="0.5" stopColor="#3a2c10" />
              <stop offset="1" stopColor="#6b5018" />
            </linearGradient>
            <radialGradient id={`${id}cn`} cx="0.4" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#fff3b0" />
              <stop offset="0.5" stopColor="#f2c14a" />
              <stop offset="1" stopColor="#c7851f" />
            </radialGradient>
            <radialGradient id={`${id}rg`} cx="0.5" cy="0.45" r="0.6">
              <stop offset="0" stopColor="#1c1a1f" />
              <stop offset="0.55" stopColor="#0a080d" />
              <stop offset="1" stopColor={background} />
            </radialGradient>
            <linearGradient id={`${id}bw`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
              <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="0.85" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}ry`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.07" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="0.68" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`${id}sl`}>
              <path d="M25 404L60 368H90V328A6 6 0 0 1 96 322H704A6 6 0 0 1 710 328V368H740L775 404V1598A42 42 0 0 1 733 1640H67A42 42 0 0 1 25 1598Z" />
            </clipPath>
            <clipPath id={`${id}dc`}>
              <rect x="118" y="330" width="564" height="64" rx="4" />
            </clipPath>
            <clipPath id={`${id}tc`}>
              <rect x="25" y="586" width="750" height="760" />
            </clipPath>
            <filter id={`${id}gw`} x="-20%" y="-60%" width="140%" height="220%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={`${id}nb`} x="-200%" y="-20%" width="500%" height="140%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <linearGradient id={`${id}eg`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.08" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="0.92" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}em`}>
              <rect x="25" y="300" width="750" height="1340" fill={`url(#${id}eg)`} />
            </mask>
            <mask id={`${id}rm`}>
              <rect x="25" y="300" width="750" height="1340" fill="#000000" />
              <path d="M25 320H775V930C620 1010 520 1050 400 1060C280 1050 180 1010 25 930Z" fill={`url(#${id}ry)`} />
            </mask>
          </defs>

          <rect x={VX} y={VY} width={VW} height={VH} fill={background} />

          {/* ---- the machine ---- */}
          <g opacity={machineOpacity} transform={machineScale !== 1 ? `translate(${CX} 970) scale(${machineScale}) translate(${-CX} -970)` : undefined} style={{ display: machineOpacity <= 0.001 ? "none" : undefined }}>
            <g clipPath={`url(#${id}sl)`}>
            <Cabinet id={id} panel={color} />
            {/* side lights */}
            {[0, 1].map((side) => {
              const m = side ? -1 : 1, x0 = side ? 775 : 25;
              const p1 = `M${x0} 512L${x0 + 12 * m} 524V578L${x0} 590`;
              const p2 = `M${x0} 604L${x0 + 12 * m} 616V838L${x0} 850`;
              return (
                <g key={side}>
                  <path d={`${p1}${p2}`} stroke={neon(S.active)} strokeWidth="9" fill="none" opacity="0.55" filter={`url(#${id}nb)`} />
                  <path d={`${p1}${p2}`} stroke={neon(S.active)} strokeWidth="4.5" fill="none" />
                  <path d={`${p1}${p2}`} stroke="#ffffff" strokeWidth="1.8" fill="none" opacity="0.85" />
                </g>
              );
            })}
            {/* ticker */}
            <path d="M90 328A6 6 0 0 1 96 322H704A6 6 0 0 1 710 328V406A6 6 0 0 1 704 412H96A6 6 0 0 1 90 406Z" fill="#141216" />
            <path d="M96 322H704" stroke="#3a383d" strokeWidth="1.5" />
            <path d="M90 404V406A6 6 0 0 0 96 412H704A6 6 0 0 0 710 406V404" stroke="#26242a" strokeWidth="1.5" fill="none" />
            <rect x="140" y="412" width="45" height="6" fill="#0b0a0d" />
            <rect x="615" y="412" width="45" height="6" fill="#0b0a0d" />
            <rect x="118" y="330" width="564" height="64" rx="4" fill="#010002" />
            <g clipPath={`url(#${id}dc)`}>
              <g transform={`translate(${(118 + S.tickFirst).toFixed(2)} 0)`} filter={`url(#${id}gw)`}>
                {segs.map((g, q) => (
                  <text key={q} x={g.x - S.tickFirst} y="371" fontSize="22" fontWeight="700" letterSpacing="3.6" fill={neon(S.active)} fontFamily={font}>
                    {"• " + tickTexts[g.m] + " •"}
                  </text>
                ))}
              </g>
            </g>
            <text ref={measRef} x="-9999" y="-9999" fontSize="22" fontWeight="700" letterSpacing="3.6" fontFamily={font} opacity="0" />

            {/* turntable */}
            <g clipPath={`url(#${id}tc)`}>
              {items.filter((it) => it.vis).sort((a, b) => b.ad - a.ad).map((it) => (
                <g key={"b" + it.i} transform={tr(it.x, it.y, it.s)}>
                  <CubeBack id={id} />
                  <g transform="translate(0 162)">
                    <Capsule a={capA(it.p)} b={capB(it.p)} id={`${id}k${it.i}`} />
                  </g>
                </g>
              ))}
            </g>
            {/* claw */}
            <g>
              <rect x="394" y={CARRIAGE} width="12" height={Math.max(0, hub - 10 - CARRIAGE)} fill={`url(#${id}co)`} />
              <rect x="390" y={CARRIAGE - 2} width="20" height="12" rx="2" fill="#2c2a2f" />
              <rect x="396.5" y={hub - 12} width="7" height="14" fill="#6f6d72" />
              <g transform={`translate(${CX} ${hub.toFixed(2)})`}>
                <ClawArt pose={pose} id={id} />
              </g>
            </g>
            <g clipPath={`url(#${id}tc)`}>
              {items.filter((it) => it.vis).sort((a, b) => b.ad - a.ad).map((it) => (
                <g key={"f" + it.i} transform={tr(it.x, it.y, it.s)}>
                  <CubeFront id={id} title={it.p.title} taken={leftOf(it.i) <= 0} takenLabel={takenLabel} text={textColor} font={font} />
                </g>
              ))}
            </g>
            {/* brand mark over the box under the claw */}
            <g opacity={S.logo}>
              <text x={CX} y="882" textAnchor="middle" fontSize="34" fontWeight="900" fontStyle="italic" letterSpacing="-0.5" fill={textColor} fontFamily={font}>
                {ctrPrize.mark || "LOUIS STUDIOS"}
              </text>
            </g>

            {/* counts */}
            <text x={CX} y="1378" textAnchor="middle" fontSize="23" fontWeight="500" fill={mutedColor} fontFamily={font}>
              {countLabel + " "}
              <tspan fill={highlight}>{fmt(ctrLeft)}</tspan>
              <tspan fill={mutedColor} opacity="0.8">/</tspan>
              <tspan fill={highlight}>{fmt(ctrPrize.total ?? 0)}</tspan>
            </text>

            {/* grab button: a lit slab that sinks 14 units when pressed */}
            <g>
              <path d="M206 1480H597V1498H206Z" fill="#151316" />
              <path d="M206 1498H597" stroke="#000000" strokeWidth="3" />
              <rect x="216" y="1492" width="7" height="10" fill="#57555a" />
              <rect x="580" y="1492" width="7" height="10" fill="#57555a" />
              <g transform={`translate(0 ${btnY.toFixed(2)})`}>
                <path d="M207 1460H596L594 1482H209Z" fill={`url(#${id}gf)`} opacity={1 - S.sold} />
                <path d="M207 1460H596L594 1482H209Z" fill="#000000" opacity={0.62 * S.lit * (1 - S.sold)} />
                <path d="M207 1460H596L594 1482H209Z" fill="#2a282b" opacity={S.sold} />
                <path d="M207 1458V1474L210 1482H214V1462Z" fill="#f2f0f3" opacity={(1 - S.sold * 0.75) * (1 - 0.6 * S.lit)} />
                <path d="M596 1458V1474L593 1482H589V1462Z" fill="#dcdadd" opacity={(1 - S.sold * 0.75) * (1 - 0.6 * S.lit)} />
                <path d="M241 1396H562L596 1458V1460H207V1458Z" fill={`url(#${id}gy)`} />
                <path d="M241 1396H562L596 1458V1460H207V1458Z" fill={`url(#${id}go)`} opacity={S.lit * (1 - S.sold)} />
                <path d="M241 1396H562L596 1458V1460H207V1458Z" fill={`url(#${id}gg)`} opacity={S.sold} />
                <path d="M214 1461H589" stroke="#ffffff" strokeOpacity={0.4 * (1 - S.sold) * (1 - S.lit)} strokeWidth="1.5" />
                <text x={CX} y="1436" textAnchor="middle" fontSize="23" fontWeight="700" fill={S.sold > 0.5 ? "#2a282b" : S.lit > 0.5 ? "#2e2c14" : "#151417"} fontFamily={font}>{label}</text>
              </g>
            </g>
            {/* sound key */}
            <g>
              <path d="M621 1420L647 1473L754 1460L750 1478L650 1490L618 1436Z" fill="#1c1a1f" stroke="#1c1a1f" strokeWidth="4" strokeLinejoin="round" />
              <path d="M647 1473L754 1460L750 1478L650 1490Z" fill="#2a282d" />
              <path d="M624 1415L734 1410L751 1456L649 1469Z" fill={`url(#${id}mk)`} stroke={`url(#${id}mk)`} strokeWidth="8" strokeLinejoin="round" />
              <path d="M648 1474L754 1461" stroke="#7a787d" strokeWidth="1.2" />
              <g transform="translate(686 1441) rotate(-4)" fill="#ffffff">
                <path d="M-14 -5H-8L0 -12V12L-8 5H-14Z" />
                {soundOn ? (
                  <path d="M5 -6A9 9 0 0 1 5 6M9 -10A15 15 0 0 1 9 10" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                ) : (
                  <path d="M6 -5L14 3M14 -5L6 3" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                )}
              </g>
            </g>
            {/* coin chip */}
            <rect x="294" y="1544" width="212" height="46" rx="23" fill="#030204" stroke={`url(#${id}ch)`} strokeWidth="1.6" />
            <circle cx="353" cy="1567" r="12" fill={`url(#${id}cn)`} />
            <circle cx="353" cy="1567" r="7.5" fill="none" stroke="#b5741a" strokeWidth="1.6" />
            <path d="M353 1562.5L354.5 1566H358L355.2 1568.2L356.3 1571.6L353 1569.5L349.7 1571.6L350.8 1568.2L348 1566H351.5Z" fill="#b5741a" />
            <text x="376" y="1575.5" fontSize="23" fontWeight="700" letterSpacing="1" fill={textColor} fontFamily={font}>{fmt(cost)}</text>
            </g>
            <path d="M25 404L60 368H90V328A6 6 0 0 1 96 322H704A6 6 0 0 1 710 328V368H740L775 404V1598A42 42 0 0 1 733 1640H67A42 42 0 0 1 25 1598Z" fill="none" stroke="#2a282d" strokeWidth="1.5" />
          </g>

          {/* ---- the win screen ---- */}
          {showReveal ? (
            <g opacity={revealOpacity}>
              <rect x={VX} y={VY} width={VW} height={VH} fill={`url(#${id}rg)`} opacity={clamp(rt / 0.15, 0, 1)} />
              <g mask={`url(#${id}em)`}>
              <g opacity={raysA} mask={`url(#${id}rm)`}>
                {Array.from({ length: 9 }, (_, r) => {
                  const a0 = -72 + r * 18, a1 = a0 + 8.5;
                  const L = 1200, ox = 400, oy = 1010;
                  const p = (a: number) => `${(ox + Math.sin((a * Math.PI) / 180) * L).toFixed(1)} ${(oy - Math.cos((a * Math.PI) / 180) * L).toFixed(1)}`;
                  return <path key={r} d={`M${ox} ${oy}L${p(a0)}L${p(a1)}Z`} fill="#ffffff" opacity="0.06" />;
                })}
                {Array.from({ length: 10 }, (_, r) => {
                  const a = -72 + r * 18 - 0.25;
                  const L = 1200, ox = 400, oy = 1010;
                  return <path key={r} d={`M${ox} ${oy}L${(ox + Math.sin((a * Math.PI) / 180) * L).toFixed(1)} ${(oy - Math.cos((a * Math.PI) / 180) * L).toFixed(1)}`} stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />;
                })}
              </g>
              <g opacity={bowlA}>
                <path d="M25 930C150 1060 280 1150 400 1152C540 1150 660 1050 775 950V1400H25Z" fill={`url(#${id}bg)`} />
                <g fill="none" stroke={`url(#${id}bw)`} strokeLinecap="round">
                  <path d={`M25 ${930 + sway}C170 ${1070 + sway} 290 ${1150 - sway} 400 ${1150}C540 ${1148 + sway} 660 ${1060 - sway} 775 ${948 - sway}`} strokeWidth="2.6" />
                  <path d={`M25 ${978 - sway}C140 ${1080 - sway} 270 ${1162 + sway} 410 ${1164}C560 ${1160 - sway} 680 ${1070 + sway} 775 ${985 + sway}`} strokeWidth="1.6" opacity="0.8" />
                  <path d={`M25 ${948 + sway * 0.5}C190 ${1110 + sway} 330 ${1125 - sway} 430 ${1120 + sway}C580 ${1108} 690 ${1010 + sway} 775 ${930 - sway * 0.5}`} strokeWidth="1.3" opacity="0.65" />
                </g>
              </g>
              </g>
              {/* shards fly off the box */}
              {rt < 0.6 && !reduced
                ? SHARDS.map((s, q) => {
                    const e = 1 - Math.pow(1 - clamp(rt / 0.55, 0, 1), 2.2);
                    const x = CX + s[0] * (0.55 + 0.6 * e) + s[2] * e;
                    const y = 890 + s[1] * (0.55 + 0.6 * e) + s[3] * e;
                    const a = clamp(1 - (rt - 0.25) / 0.3, 0, 1) * clamp(rt / 0.03, 0, 1);
                    const sz = s[4] * 1.3;
                    const sk = s[6] === 1 ? "skewY(-28)" : s[6] === 2 ? "skewX(-35) scale(1 0.5)" : "";
                    return (
                      <g key={q} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(s[5] * 60 * e).toFixed(1)}) ${sk}`} opacity={a}>
                        <rect x={-sz / 2} y={-sz / 2} width={sz} height={sz} fill="#000000" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.3" />
                      </g>
                    );
                  })
                : null}
              {/* the prize */}
              <g transform={`translate(${CX} ${(888 + (reduced ? 0 : Math.sin(now / 1100) * 2 * clamp(rt - 1, 0, 1))).toFixed(2)}) scale(${(pop * 1.0).toFixed(4)})`}>
                <Capsule a={capA(prize)} b={capB(prize)} id={`${id}w`} />
              </g>
              {/* sparkles */}
              <g fill="#ffffff">
                {SPARKS.map((s, q) => {
                  const life = 1.4;
                  const t0 = s[2];
                  const ph = reduced ? (q === 0 ? 0.5 : -1) : ((rt - t0) % 4.2) / life;
                  if (rt < t0 || ph < 0 || ph > 1) return null;
                  const sz = s[3] * Math.sin(Math.PI * ph);
                  return <Star key={q} x={CX + s[0]} y={890 + s[1]} r={sz} />;
                })}
              </g>
              <g opacity={markA} transform={`translate(${CX} 608) scale(${markS.toFixed(3)})`}>
                <text x="0" y="12" textAnchor="middle" fontSize="38" fontWeight="900" fontStyle="italic" letterSpacing="-0.5" fill={textColor} fontFamily={font}>{prize.mark || "LOUIS STUDIOS"}</text>
              </g>
              <g opacity={wonA} transform={`translate(${CX} 1262) scale(${wonS.toFixed(3)})`}>
                <text x="0" y="9" textAnchor="middle" fontSize="27" fontWeight="600" fill={textColor} fontFamily={font}>{winTitle}</text>
              </g>
              <text x={CX} y="1330" textAnchor="middle" fontSize="26" fontWeight="500" fill={mutedColor} opacity={subA} fontFamily={font}>{prize.detail || prize.title}</text>
              <g opacity={btnA} transform={`translate(${CX} 1482) scale(${(1 - 0.035 * Math.sin(Math.PI * clamp(1 - S.claimPress, 0, 1)) * (S.claimPress > 0 ? 1 : 0)).toFixed(4)}) translate(${-CX} -1482)`}>
                <rect x="85" y="1435" width="630" height="94" fill="#fffdff" />
                <text x="372" y="1490" textAnchor="middle" fontSize="23" fontWeight="600" fill="#151417" fontFamily={font}>{claimLabel}</text>
                <path d="M514 1484H548M538 1475L549 1484L538 1493" stroke="#151417" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          ) : null}
        </svg>

        {/* real controls over the drawing */}
        <div
          role="listbox"
          tabIndex={phaseUi === "reveal" ? -1 : 0}
          aria-label="Prizes, use left and right to choose, Enter to drop the claw"
          aria-activedescendant={`${id}o${cur}`}
          className={`${id}l`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          style={{ left: 0, top: ((840 - VY) / VH) * sh, width: sw, height: ((470) / VH) * sh, display: phaseUi === "reveal" ? "none" : undefined, touchAction: "pan-y" }}
        >
          {list.map((p, i) => (
            <div key={i} id={`${id}o${i}`} role="option" aria-selected={i === cur} style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
              {`${p.title}, ${leftOf(i) > 0 ? `${fmt(leftOf(i))} of ${fmt(p.total ?? 0)} left` : takenLabel}`}
            </div>
          ))}
        </div>
        <button
          ref={grabBtn}
          type="button"
          className={`${id}b`}
          aria-label={`${label}, costs ${fmt(cost)} coins`}
          disabled={phaseUi === "reveal" || disabled || ctrLeft <= 0}
          onPointerDown={() => user()}
          onClick={() => { user(); grab(); }}
          style={{ left: ((205 - VX) / VW) * sw, top: ((1394 - VY) / VH) * sh, width: (393 / VW) * sw, height: (106 / VH) * sh, display: phaseUi === "reveal" ? "none" : undefined }}
        />
        <button
          type="button"
          className={`${id}b`}
          aria-label="Sound"
          aria-pressed={soundOn}
          onClick={() => { user(); const v = !soundOn; setSoundOn(v); onSoundChange?.(v); }}
          style={{ left: ((610 - VX) / VW) * sw, top: ((1408 - VY) / VH) * sh, width: (145 / VW) * sw, height: (82 / VH) * sh, display: phaseUi === "reveal" ? "none" : undefined }}
        />
        {phaseUi === "reveal" ? (
          <button
            ref={claimBtn}
            type="button"
            className={`${id}b`}
            onClick={() => { user(); claim(); }}
            style={{ left: ((85 - VX) / VW) * sw, top: ((1435 - VY) / VH) * sh, width: (630 / VW) * sw, height: (94 / VH) * sh, borderRadius: 2 }}
          >
            <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{claimLabel}</span>
          </button>
        ) : null}
      </div>
      <div role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{live}</div>
    </div>
  );
}

export default ClawPrize;
