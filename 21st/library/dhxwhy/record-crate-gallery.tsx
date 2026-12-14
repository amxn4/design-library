"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export interface CrateRecord {
  id: string;
  /** Album title, used for the sleeve sticker, the caption and the detail heading. */
  title: string;
  artist: string;
  year?: string;
  genre?: string;
  /** Square cover art; other shapes are cropped to a square. */
  image: string;
  /** Colour of the paper label in the middle of the record (any CSS colour). */
  label?: string;
  /** Short price text shown in the detail view. */
  price?: string;
  /** Track names for the detail view; the first half is side A, the rest side B. */
  tracks?: string[];
}

export interface RecordCrateGalleryLabels {
  previous: string;
  next: string;
  close: string;
  play: string;
  pause: string;
  open: string;
}

type SectionBase = React.ComponentProps<"section">;
/** Section props without the media `onPlay` event, which this component reuses for its preview button. */
type SectionProps = { [K in keyof SectionBase as K extends "onPlay" ? never : K]: SectionBase[K] };

export interface RecordCrateGalleryProps extends SectionProps {
  items: CrateRecord[];
  eyebrow?: string;
  heading?: string;
  /** Short instruction shown under the crate. */
  caption?: string;
  /** Call to action rendered under the caption. */
  action?: React.ReactNode;
  /** Controlled index of the sleeve at the front of the crate. */
  index?: number;
  /** Starting index when the component is uncontrolled. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Digs through the crate on its own until the visitor interacts. */
  autoplay?: boolean;
  /** Milliseconds between autoplay flips. */
  interval?: number;
  onOpenChange?: (index: number | null) => void;
  /** Fired by the visual-only preview button in the detail view; no audio is played. */
  onPlay?: (item: CrateRecord, playing: boolean) => void;
  labels?: RecordCrateGalleryLabels;
}

const DEFAULT_LABELS: RecordCrateGalleryLabels = {
  previous: "Previous record",
  next: "Next record",
  close: "Close",
  play: "Play preview",
  pause: "Pause preview",
  open: "Pull the record out",
};

/** Tilt in degrees of a sleeve resting on the pile; negative values tip the top towards the viewer. */
const FLIP = 66;
const TILT_K = 150;
const TILT_C = 2 * Math.sqrt(TILT_K) * 0.78;
const LIFT_K = 260;
const LIFT_C = 2 * Math.sqrt(LIFT_K) * 0.72;
const PEEK_K = 140;
const PEEK_C = 2 * Math.sqrt(PEEK_K) * 0.6;
/** Flick velocity decay (1/s) and the distance at which a glide hands the last sleeve to its spring. */
const DECAY = 3;
const HANDOFF = 0.35;
/* Geometry in sleeve sizes. */
const PIVOT = 0.85;
const RISE = 7 / 360;
const SHRINK = 0.97;
const DIM = 0.1;
const LIFT = 0.04;
const PEEK = 0.18;
/** Pile spacing per resting sleeve (1.4 × the cardboard) so the stacked backs fan out. */
const THICK = 4.76 / 360;
/** Eye height above the lip in sleeve sizes: a sleeve resting at FLIP lies about 8° past edge-on, so its printed back faces the viewer. */
const EYE = 3.2;
const DIST = 5;
const EDGE = (Math.atan(DIST / EYE) * 180) / Math.PI;
/** Extra tilt (degrees) per sleeve resting above, capped, so lower sleeves on the pile peek out underneath. */
const FAN = 0.9;
const FAN_MAX = 2.5;
const CLIP = Math.round((1 - PIVOT) * 1000) / 10;
const CRATE_W = 1.42;
const TOP = 0.25;
const WALL = 0.24;
const DRAG = 0.44;
const JITTER = [0, 0.006, -0.005, 0.004, -0.007, 0.003, -0.002, 0.006, -0.004];
const TWIST = [0, -0.5, 0.4, -0.3, 0.6, -0.45, 0.35, -0.6, 0.25];
/* Detail figure in sleeve sizes: the sleeve rests at x 0 and the record sits on the platter to its right. */
const FIG_W = 2.14;
const DECK_X = 0.76;
const DISC = 0.94;
/** Left edge of the record on the platter; the sleeve ends at 1, so they overlap by 1 - DISC_X. */
const DISC_X = 0.92;
const PLATTER_X = DISC_X - (1 - DISC) / 2;
const ARM_X = PLATTER_X + 1.07;
/** While the record slides out to the right, the sleeve slides this far to the left. */
const PULL = 0.35;
/** The sleeve's flight from the crate and the pull-out end together after PULL_MS; ARRIVE is where the flight hands over to the pull. */
const PULL_MS = 380;
const PULL_DELAY = 0;
const ARRIVE = 0.4;
const STROBE_MASK = "radial-gradient(circle, transparent 0 47.4%, black 47.8% 49.3%, transparent 49.7%)";

const PAPER = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}")`;
const GROOVES = [
  "radial-gradient(circle, transparent 0 31%, color-mix(in oklab, white 7%, black) 31.5% 33.5%, transparent 34%)",
  "repeating-radial-gradient(circle, color-mix(in oklab, white 17%, black) 0 0.8px, black 0.8px 2.4px)",
  "radial-gradient(circle, black 0 48.4%, color-mix(in oklab, white 26%, black) 49.2% 50%)",
].join(", ");
const SHINE = "radial-gradient(70% 45% at 30% 18%, color-mix(in oklab, white 14%, transparent), transparent 70%), conic-gradient(from 208deg, transparent 0deg, color-mix(in oklab, white 30%, transparent) 15deg, transparent 36deg, transparent 180deg, color-mix(in oklab, white 24%, transparent) 195deg, transparent 216deg, transparent 360deg)";
const SHINE_MASK = "radial-gradient(circle, transparent 0 18%, black 19% 49%, transparent 50%)";
const GRAIN = [
  "repeating-linear-gradient(178.4deg, transparent 0 6px, color-mix(in oklab, var(--crate-dark) 26%, transparent) 6px 7px, transparent 7px 13px)",
  "repeating-linear-gradient(181.3deg, transparent 0 9px, color-mix(in oklab, var(--crate-dark) 18%, transparent) 9px 10.5px, transparent 10.5px 17px)",
  "repeating-linear-gradient(179.6deg, transparent 0 3px, color-mix(in oklab, var(--crate-light) 22%, transparent) 3px 4px, transparent 4px 8px)",
].join(", ");
const METAL = "linear-gradient(90deg, color-mix(in oklab, var(--color-muted-foreground) 45%, white), color-mix(in oklab, var(--color-muted-foreground) 20%, white) 35%, var(--color-muted-foreground) 70%, color-mix(in oklab, var(--color-muted-foreground) 60%, black))";
const FALLBACK = [
  "radial-gradient(circle at 68% 34%, var(--color-chart-4) 0 15%, transparent 15.5%), linear-gradient(160deg, var(--color-chart-3), color-mix(in oklab, var(--color-chart-3) 50%, black))",
  "radial-gradient(circle at 50% 44%, var(--color-chart-1) 0 23%, transparent 23.5%), linear-gradient(180deg, color-mix(in oklab, var(--color-chart-5) 55%, white) 0 60%, var(--color-chart-5) 60%)",
  "repeating-linear-gradient(90deg, color-mix(in oklab, var(--color-background) 70%, transparent) 0 2px, transparent 2px 13px), linear-gradient(135deg, var(--color-muted-foreground), var(--color-foreground))",
  "radial-gradient(120% 90% at 18% 112%, var(--color-chart-2) 0 42%, transparent 42.5%), linear-gradient(150deg, color-mix(in oklab, var(--color-chart-2) 22%, white), color-mix(in oklab, var(--color-chart-4) 28%, white))",
  "repeating-linear-gradient(0deg, color-mix(in oklab, var(--color-chart-4) 70%, transparent) 0 2px, transparent 2px 18px), linear-gradient(180deg, color-mix(in oklab, var(--color-chart-1) 55%, black), var(--color-chart-4))",
  "radial-gradient(circle at 36% 40%, transparent 0 17%, color-mix(in oklab, var(--color-chart-5) 55%, transparent) 17.5% 19.5%, transparent 20%), linear-gradient(140deg, color-mix(in oklab, var(--color-chart-5) 10%, white), color-mix(in oklab, var(--color-chart-5) 24%, white))",
  "linear-gradient(180deg, color-mix(in oklab, var(--color-chart-2) 32%, white) 0 47%, color-mix(in oklab, var(--color-chart-2) 70%, var(--color-chart-3)) 47%)",
  "radial-gradient(circle at 42% 50%, color-mix(in oklab, var(--color-chart-4) 75%, white) 0 9%, var(--color-chart-4) 22%, color-mix(in oklab, var(--color-chart-5) 65%, black) 62%)",
];

type Sample = { t: number; x: number };
type Sim = {
  p: number;
  target: number;
  glide: boolean;
  drag: boolean;
  tilt: number[];
  vtilt: number[];
  goal: number[];
  lift: number[];
  vlift: number[];
  peek: number[];
  vpeek: number[];
  raf: number;
  last: number;
};

function emptySim(): Sim {
  return { p: 0, target: 0, glide: false, drag: false, tilt: [], vtilt: [], goal: [], lift: [], vlift: [], peek: [], vpeek: [], raf: 0, last: 0 };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function rubber(value: number, max: number) {
  if (value < 0) return -Math.min(0.5, -value * 0.35);
  if (value > max) return max + Math.min(0.5, (value - max) * 0.35);
  return value;
}

/** Where the spring of sleeve i is heading for a crate position p (continuous index). */
function tiltTarget(i: number, p: number, n: number) {
  if (i === 0 && p < 0) return Math.min(16, -p * 40);
  if (i === n - 1) return p > i ? -Math.min(14, (p - i) * 40) : 0;
  return -FLIP * clamp(p - i, 0, 1);
}

function labelColor(item: CrateRecord, i: number) {
  return item.label ?? `var(--color-chart-${(i % 5) + 1})`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function releaseVelocity(samples: Sample[], now: number) {
  const last = samples[samples.length - 1];
  if (!last || now - last.t > 90) return 0;
  let first = last;
  for (let j = samples.length - 1; j >= 0; j--) {
    const sample = samples[j];
    if (!sample || last.t - sample.t > 110) break;
    first = sample;
  }
  const span = last.t - first.t;
  return span > 8 ? (last.x - first.x) / span : 0;
}

function sideOf(tracks: string[], k: number) {
  const half = Math.ceil(tracks.length / 2);
  return k < half ? `A${k + 1}` : `B${k - half + 1}`;
}

function Cover({ item, index, failed, onFail, eager }: { item: CrateRecord; index: number; failed: boolean; onFail: () => void; eager: boolean }) {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0" style={{ background: FALLBACK[index % FALLBACK.length] }} />
      {!failed && <img src={item.image} alt="" draggable={false} decoding="async" loading={eager ? "eager" : "lazy"} onError={onFail} onLoad={(event) => { event.currentTarget.style.opacity = "1"; }} className="pointer-events-none absolute inset-0 size-full select-none object-cover opacity-0 transition-opacity duration-300 motion-reduce:transition-none" />}
    </>
  );
}

function Sleeve({ item, index, failed, onFail, eager, sticker }: { item: CrateRecord; index: number; failed: boolean; onFail: () => void; eager: boolean; sticker: number }) {
  return (
    <>
      <Cover item={item} index={index} failed={failed} onFail={onFail} eager={eager} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-10 mix-blend-multiply" style={{ backgroundImage: PAPER }} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 50%, transparent 0 45.5%, color-mix(in oklab, white 13%, transparent) 46.5% 47.5%, transparent 48.5%), linear-gradient(90deg, color-mix(in oklab, black 34%, transparent), color-mix(in oklab, black 8%, transparent) 3.5%, transparent 7%, transparent 94%, color-mix(in oklab, black 12%, transparent))" }} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[2px]" style={{ boxShadow: "inset 0 0 0 1px color-mix(in oklab, white 34%, transparent), inset 0 0 7px 1px color-mix(in oklab, white 20%, transparent), inset 0 -1px 0 color-mix(in oklab, black 25%, transparent)" }} />
      {sticker > 0 && (
        <span aria-hidden="true" className="pointer-events-none absolute bottom-[19.5%] left-[6%] max-w-[66%] -rotate-1 rounded-[2px] bg-card px-[0.6em] py-[0.32em] text-left leading-tight shadow-[0_1px_2px_color-mix(in_oklab,black_28%,transparent)]" style={{ fontSize: sticker }}>
          <span className="block truncate font-semibold tracking-tight text-card-foreground">{item.title}</span>
          <span className="block truncate text-muted-foreground">{item.artist}</span>
        </span>
      )}
    </>
  );
}

/** The printed back of a sleeve, seen on the pile: thumbnail, track list, a strip in the label colour and a catalogue number. The top 15% sits below the crate lip. */
function BackCover({ item, index, color, failed, onFail, size }: { item: CrateRecord; index: number; color: string; failed: boolean; onFail: () => void; size: number }) {
  const tracks = item.tracks ?? [];
  const font = Math.max(5, Math.round(size * 0.034 * 10) / 10);
  return (
    <span data-back-cover className="pointer-events-none absolute inset-0 text-foreground">
      <span className="absolute inset-x-0 top-[16.5%] h-[3.4%]" style={{ background: color }} />
      <span className="absolute left-[7%] top-[24.5%] size-[31%] overflow-hidden rounded-[1px] shadow-[0_0_0_1px_color-mix(in_oklab,black_22%,transparent)]" style={{ background: FALLBACK[index % FALLBACK.length] }}>
        {!failed && <img data-back-thumb src={item.image} alt="" draggable={false} decoding="async" loading="lazy" onError={onFail} className="absolute inset-0 size-full select-none object-cover" />}
      </span>
      <span className="absolute left-[44%] right-[7%] top-[24.5%] flex flex-col leading-[1.3]" style={{ fontSize: font }}>
        <span className="truncate font-semibold uppercase tracking-[0.08em]">{item.title}</span>
        <span className="mb-[0.55em] truncate opacity-70">{item.artist}</span>
        {tracks.map((track, k) => (
          <span key={`${track}-${k}`} data-track className="flex min-w-0 gap-[0.6em] opacity-85">
            <span className="shrink-0 font-mono opacity-60">{sideOf(tracks, k)}</span>
            <span className="truncate">{track}</span>
          </span>
        ))}
      </span>
      <span className="absolute inset-x-[7%] top-[76%] h-px" style={{ background: "color-mix(in oklab, var(--color-foreground) 28%, transparent)" }} />
      <span className="absolute bottom-[8%] left-[7%] font-mono uppercase tracking-[0.18em] opacity-60" style={{ fontSize: font * 0.9 }}>Stereo · 33⅓</span>
      <span data-catalog className="absolute bottom-[8%] right-[7%] font-mono font-semibold tracking-[0.12em]" style={{ fontSize: font }}>LP-{pad(index + 1)}{item.year ? ` · ${item.year}` : ""}</span>
      <span className="absolute inset-0 opacity-[0.08] mix-blend-multiply" style={{ backgroundImage: PAPER }} />
      <span className="absolute inset-x-0 bottom-0 h-[3%]" style={{ background: "linear-gradient(0deg, color-mix(in oklab, black 34%, transparent), transparent)" }} />
    </span>
  );
}

export function RecordCrateGallery({
  items,
  eyebrow,
  heading,
  caption,
  action,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  autoplay = false,
  interval = 2200,
  onOpenChange,
  onPlay,
  labels = DEFAULT_LABELS,
  className,
  style,
  ...rest
}: RecordCrateGalleryProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = items.length;
  const last = Math.max(0, count - 1);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const slots = React.useRef([] as (HTMLButtonElement | null)[]);
  const lifts = React.useRef([] as (HTMLSpanElement | null)[]);
  const vinyls = React.useRef([] as (HTMLSpanElement | null)[]);
  const fronts = React.useRef([] as (HTMLSpanElement | null)[]);
  const backs = React.useRef([] as (HTMLSpanElement | null)[]);
  const shades = React.useRef([] as (HTMLSpanElement | null)[]);
  const backShades = React.useRef([] as (HTMLSpanElement | null)[]);
  const shadows = React.useRef([] as (HTMLSpanElement | null)[]);
  const sheens = React.useRef([] as (HTMLSpanElement | null)[]);
  const sim = React.useRef(emptySim());
  const drawn = React.useRef({ front: [] as boolean[], z: [] as number[] });
  const [size, setSize] = React.useState({ width: 0, s: 0 });
  const [inner, setInner] = React.useState(() => clamp(Math.round(defaultIndex), 0, last));
  const controlled = indexProp !== undefined;
  const index = clamp(Math.round(controlled ? indexProp : inner), 0, last);
  const [openIndex, setOpenIndex] = React.useState(null as number | null);
  const [lifted, setLifted] = React.useState(null as number | null);
  const [reduced, setReduced] = React.useState(false);
  const [playing, setPlaying] = React.useState(autoplay);
  const [failed, setFailed] = React.useState({} as { [id: string]: boolean });
  const returnFocus = React.useRef(null as number | null);
  const pendingOpen = React.useRef(-1);
  const advanced = React.useRef(false);
  const pointer = React.useRef({ id: -1, hit: -1, x: 0, y: 0, p0: 0, moved: false, kind: "", samples: [] as Sample[] });
  const wheel = React.useRef({ acc: 0, t: 0, step: 0 });
  const live = React.useRef({ count, index, size, reduced, openIndex: null as number | null, hover: -1, focus: -1, touch: -1, auto: -1, peek: -1 });
  live.current = { ...live.current, count, index, size, reduced, openIndex };

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  React.useEffect(() => { setPlaying(autoplay); }, [autoplay]);

  React.useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const width = stage.clientWidth;
      const cap = width >= 1024 ? 360 : width >= 640 ? 280 : 240;
      const s = Math.max(120, Math.floor(Math.min(cap, (width - 40) / CRATE_W, (window.innerHeight || 800) * 0.4)));
      setSize((old) => (Math.abs(old.width - width) < 0.5 && old.s === s ? old : { width, s }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("resize", measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const paint = React.useCallback(() => {
    const s = sim.current;
    const { count: n, size: box } = live.current;
    const S = box.s;
    if (!S) return;
    const flips = [] as number[];
    let flipped = 0;
    for (let i = 0; i < n; i++) { const f = clamp(-(s.tilt[i] ?? 0) / FLIP, 0, 1); flips[i] = f; flipped += f; }
    let standingBefore = 0;
    let flippedBefore = 0;
    const eye = EYE * S;
    const dist = DIST * S;
    for (let i = 0; i < n; i++) {
      const f = flips[i] ?? 0;
      const k = standingBefore;
      const d = flipped - flippedBefore - f;
      standingBefore += 1 - f;
      flippedBefore += f;
      const slot = slots.current[i];
      if (!slot) continue;
      const theta = s.tilt[i] ?? 0;
      const sc = Math.pow(SHRINK, k);
      const ty = -RISE * S * k - PIVOT * S * (1 - sc) + THICK * S * d;
      const tx = (JITTER[i % JITTER.length] ?? 0) * S;
      const rz = (TWIST[i % TWIST.length] ?? 0) * Math.min(1, k + d * 0.6);
      slot.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) rotate(${rz.toFixed(3)}deg) scale(${sc.toFixed(4)}) translateY(${(-eye).toFixed(1)}px) perspective(${dist.toFixed(1)}px) translateY(${eye.toFixed(1)}px) rotateX(${theta.toFixed(3)}deg)`;
      slot.style.opacity = clamp(7.2 - k, 0, 1).toFixed(3);
      const front = -theta < EDGE;
      const z = front ? 200 - i : 300 + i;
      if (drawn.current.z[i] !== z) { drawn.current.z[i] = z; slot.style.zIndex = String(z); }
      if (drawn.current.front[i] !== front) {
        drawn.current.front[i] = front;
        const face = fronts.current[i];
        const back = backs.current[i];
        const vinyl = vinyls.current[i];
        if (face) face.style.opacity = front ? "1" : "0";
        if (vinyl) vinyl.style.opacity = front ? "1" : "0";
        if (back) back.style.opacity = front ? "0" : "1";
      }
      const lift = s.lift[i] ?? 0;
      const peek = s.peek[i] ?? 0;
      const lf = lifts.current[i];
      if (lf) lf.style.transform = `translate3d(0,${(-LIFT * S * lift).toFixed(2)}px,0)`;
      const vinyl = vinyls.current[i];
      if (vinyl) vinyl.style.transform = `translate3d(0,${(-PEEK * S * peek).toFixed(2)}px,0) rotate(${(peek * 16).toFixed(2)}deg)`;
      const lean = Math.sin((Math.min(EDGE, Math.max(0, -theta)) * Math.PI) / 180);
      const shade = shades.current[i];
      if (shade) shade.style.opacity = Math.min(0.72, DIM * k + 0.4 * lean * lean).toFixed(3);
      const backShade = backShades.current[i];
      if (backShade) backShade.style.opacity = Math.min(0.42, 0.06 + d * 0.07).toFixed(3);
      const shadow = shadows.current[i];
      if (shadow) shadow.style.opacity = front ? (0.6 + 0.4 * lift).toFixed(3) : "0";
      if (shadow) shadow.style.transform = `translate3d(0,${(S * 0.012 * (1 - lift)).toFixed(2)}px,0) scale(${(1 + 0.05 * lift).toFixed(3)})`;
      const sheen = sheens.current[i];
      if (sheen) sheen.style.transform = `translate3d(0,${((-theta / FLIP) * 46 - lift * 10).toFixed(2)}%,0)`;
    }
  }, []);

  const settle = React.useCallback(() => {
    const s = sim.current;
    const n = live.current.count;
    if (s.glide) { s.p = s.target; s.glide = false; }
    let above = 0;
    for (let i = n - 1; i >= 0; i--) {
      const goal = tiltTarget(i, s.p, n) - Math.min(FAN_MAX, FAN * above);
      s.goal[i] = goal; s.tilt[i] = goal; s.vtilt[i] = 0;
      above += clamp(-goal / FLIP, 0, 1);
      const want = live.current.peek === i ? 1 : 0;
      s.lift[i] = want; s.vlift[i] = 0; s.peek[i] = want; s.vpeek[i] = 0;
    }
  }, []);

  const step = React.useCallback((now: number) => {
    const s = sim.current;
    const n = live.current.count;
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60;
    s.last = now;
    if (!s.drag && s.glide) {
      s.p += (s.target - s.p) * (1 - Math.exp(-DECAY * dt));
      if (Math.abs(s.target - s.p) < HANDOFF) { s.p = s.target; s.glide = false; }
    }
    const peekAt = live.current.peek;
    const sub = 3;
    const h = dt / sub;
    for (let pass = 0; pass < sub; pass++) {
      let above = 0;
      for (let i = n - 1; i >= 0; i--) {
        const goal = tiltTarget(i, s.p, n) - Math.min(FAN_MAX, FAN * above);
        s.goal[i] = goal;
        const a = -TILT_K * ((s.tilt[i] ?? 0) - goal) - TILT_C * (s.vtilt[i] ?? 0);
        s.vtilt[i] = (s.vtilt[i] ?? 0) + a * h;
        s.tilt[i] = (s.tilt[i] ?? 0) + (s.vtilt[i] ?? 0) * h;
        above += clamp(-(s.tilt[i] ?? 0) / FLIP, 0, 1);
        const want = peekAt === i ? 1 : 0;
        const la = -LIFT_K * ((s.lift[i] ?? 0) - want) - LIFT_C * (s.vlift[i] ?? 0);
        s.vlift[i] = (s.vlift[i] ?? 0) + la * h;
        s.lift[i] = (s.lift[i] ?? 0) + (s.vlift[i] ?? 0) * h;
        const pa = -PEEK_K * ((s.peek[i] ?? 0) - want) - PEEK_C * (s.vpeek[i] ?? 0);
        s.vpeek[i] = (s.vpeek[i] ?? 0) + pa * h;
        s.peek[i] = (s.peek[i] ?? 0) + (s.vpeek[i] ?? 0) * h;
      }
    }
    paint();
    let busy = s.drag || s.glide;
    for (let i = 0; i < n && !busy; i++) {
      const want = peekAt === i ? 1 : 0;
      if (Math.abs((s.tilt[i] ?? 0) - (s.goal[i] ?? 0)) > 0.04 || Math.abs(s.vtilt[i] ?? 0) > 0.05 || Math.abs((s.lift[i] ?? 0) - want) > 0.002 || Math.abs(s.vlift[i] ?? 0) > 0.004 || Math.abs((s.peek[i] ?? 0) - want) > 0.002 || Math.abs(s.vpeek[i] ?? 0) > 0.004) busy = true;
    }
    if (busy) s.raf = requestAnimationFrame(step);
    else {
      s.raf = 0;
      s.last = 0;
      settle();
      paint();
    }
  }, [paint, settle]);

  const kick = React.useCallback(() => {
    const s = sim.current;
    if (live.current.reduced) {
      if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; s.last = 0; }
      settle();
      paint();
      return;
    }
    if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(step); }
  }, [paint, settle, step]);

  const updatePeek = React.useCallback(() => {
    const l = live.current;
    const s = sim.current;
    const valid = (i: number) => (i >= 0 && i <= l.index && i < l.count ? i : -1);
    const hover = valid(l.hover);
    const next = s.drag || l.openIndex !== null ? -1 : hover >= 0 ? hover : l.focus === l.index ? l.focus : l.touch === l.index ? l.touch : l.auto === l.index ? l.auto : -1;
    if (next === l.peek) return;
    l.peek = next;
    kick();
  }, [kick]);

  const glideTo = React.useCallback((target: number) => {
    const s = sim.current;
    s.target = target;
    if (Math.abs(target - s.p) <= 1.0001) { s.p = target; s.glide = false; }
    else s.glide = true;
    kick();
  }, [kick]);

  const commit = React.useCallback((next: number) => {
    const value = clamp(Math.round(next), 0, Math.max(0, live.current.count - 1));
    if (value === live.current.index) return;
    live.current.index = value;
    if (!controlled) setInner(value);
    onIndexChange?.(value);
  }, [controlled, onIndexChange]);

  React.useLayoutEffect(() => {
    const s = sim.current;
    if (s.tilt.length !== count) {
      s.tilt.length = count; s.vtilt.length = count; s.goal.length = count; s.lift.length = count; s.vlift.length = count; s.peek.length = count; s.vpeek.length = count;
      drawn.current = { front: [], z: [] };
      s.p = live.current.index; s.target = s.p; s.glide = false;
      settle();
    }
    paint();
  }, [count, size, settle, paint]);

  React.useLayoutEffect(() => {
    live.current.index = index;
    if (!sim.current.drag) glideTo(index);
    updatePeek();
  }, [index, glideTo, updatePeek]);

  React.useEffect(() => { kick(); }, [reduced, kick]);

  React.useEffect(() => () => { cancelAnimationFrame(sim.current.raf); sim.current.raf = 0; }, []);

  const riffled = React.useRef(false);
  React.useEffect(() => {
    if (!size.s || riffled.current || reduced) return;
    const timers = items.slice(0, 7).map((_, k) => window.setTimeout(() => {
      riffled.current = true;
      const s = sim.current;
      const i = live.current.index + k;
      if (i >= live.current.count || s.drag) return;
      s.vtilt[i] = (s.vtilt[i] ?? 0) - (62 - k * 6);
      kick();
    }, 140 + k * 70));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [size.s, reduced, items, kick]);

  const setAuto = React.useCallback((i: number) => { live.current.auto = i; updatePeek(); }, [updatePeek]);
  const stop = React.useCallback(() => { setPlaying(false); setAuto(-1); }, [setAuto]);

  React.useEffect(() => {
    if (!playing || reduced || openIndex !== null || count < 2 || !size.s) return;
    const first = !advanced.current;
    const total = first ? 1300 : interval;
    const timers = [
      window.setTimeout(() => setAuto(index), first ? 120 : 550),
      window.setTimeout(() => setAuto(-1), first ? 1200 : Math.max(600, total - 650)),
      window.setTimeout(() => { advanced.current = true; setAuto(-1); commit(index >= count - 1 ? 0 : index + 1); }, total),
    ];
    return () => { timers.forEach((t) => window.clearTimeout(t)); };
  }, [playing, reduced, openIndex, count, size.s, interval, index, commit, setAuto]);

  React.useLayoutEffect(() => {
    if (openIndex !== null || lifted !== null || returnFocus.current === null) return;
    const i = returnFocus.current;
    returnFocus.current = null;
    slots.current[i]?.focus({ preventScroll: true });
  }, [openIndex, lifted]);

  const goTo = React.useCallback((i: number) => { stop(); commit(i); }, [stop, commit]);

  const open = React.useCallback((i: number) => {
    stop();
    live.current.touch = -1;
    live.current.hover = -1;
    setOpenIndex(i);
    live.current.openIndex = i;
    updatePeek();
    onOpenChange?.(i);
  }, [stop, updatePeek, onOpenChange]);

  const source = React.useCallback(() => (openIndex === null ? null : fronts.current[openIndex]?.getBoundingClientRect() ?? null), [openIndex]);
  const onLift = React.useCallback((on: boolean) => setLifted(on ? live.current.openIndex : null), []);
  const onClose = React.useCallback(() => {
    returnFocus.current = live.current.openIndex;
    setOpenIndex(null);
    live.current.openIndex = null;
    onOpenChange?.(null);
  }, [onOpenChange]);

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      const l = live.current;
      if (l.openIndex !== null || l.count < 2) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
      const dy = event.deltaY * unit;
      const dx = event.deltaX * unit;
      const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (!delta) return;
      const dir = delta > 0 ? 1 : -1;
      const next = clamp(l.index + dir, 0, l.count - 1);
      const w = wheel.current;
      if (next === l.index) { w.acc = 0; return; }
      event.preventDefault();
      const now = performance.now();
      if (now - w.t > 240 || Math.sign(w.acc) !== dir) w.acc = 0;
      w.acc += delta;
      w.t = now;
      if (Math.abs(w.acc) >= 50 && now - w.step > 150) {
        w.acc = 0;
        w.step = now;
        stop();
        commit(next);
      }
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [commit, stop]);

  const sleeveAt = (target: EventTarget | null) => {
    const node = target instanceof Element ? target.closest("[data-sleeve]") : null;
    const value = node?.getAttribute("data-sleeve");
    return value === null || value === undefined ? -1 : Number(value);
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 || live.current.openIndex !== null) return;
    const now = event.timeStamp || performance.now();
    pendingOpen.current = -1;
    pointer.current = { id: event.pointerId, hit: sleeveAt(event.target), x: event.clientX, y: event.clientY, p0: sim.current.p, moved: false, kind: event.pointerType, samples: [{ t: now, x: event.clientX }] };
    stop();
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const pt = pointer.current;
    if (pt.id !== event.pointerId) return;
    const stage = stageRef.current;
    const dx = event.clientX - pt.x;
    const dy = event.clientY - pt.y;
    const s = sim.current;
    if (!pt.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) || live.current.count < 2) return;
      pt.moved = true;
      s.drag = true;
      s.glide = false;
      live.current.touch = -1;
      if (stage?.isConnected) stage.setPointerCapture(event.pointerId);
      updatePeek();
    }
    const now = event.timeStamp || performance.now();
    const per = DRAG * Math.max(1, live.current.size.s);
    s.p = rubber(pt.p0 - (event.clientX - pt.x) / per, live.current.count - 1);
    pt.samples.push({ t: now, x: event.clientX });
    if (pt.samples.length > 12) pt.samples.shift();
    commit(clamp(Math.round(s.p), 0, live.current.count - 1));
    kick();
  };

  const finishPointer = (event: React.PointerEvent, cancelled: boolean) => {
    const pt = pointer.current;
    if (pt.id !== event.pointerId) return;
    pointer.current = { ...pt, id: -1 };
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    const s = sim.current;
    if (pt.moved) {
      s.drag = false;
      const now = event.timeStamp || performance.now();
      const per = DRAG * Math.max(1, live.current.size.s);
      const velocity = cancelled ? 0 : (-releaseVelocity(pt.samples, now) * 1000) / per;
      const target = clamp(Math.round(s.p + velocity / DECAY), 0, live.current.count - 1);
      s.target = target;
      s.glide = Math.abs(target - s.p) > 0.0005;
      commit(target);
      kick();
      requestAnimationFrame(() => { if (!sim.current.drag && sim.current.target !== live.current.index) glideTo(live.current.index); });
      updatePeek();
      return;
    }
    if (cancelled || pt.hit < 0) return;
    const i = pt.hit;
    if (i === live.current.index) {
      if (pt.kind !== "mouse" && live.current.peek !== i) { live.current.touch = i; updatePeek(); return; }
      pendingOpen.current = i;
      return;
    }
    if (pt.kind !== "mouse") live.current.touch = i;
    goTo(i);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key) || count < 2) return;
    event.preventDefault();
    stop();
    const from = live.current.index;
    const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : clamp(from + (event.key === "ArrowRight" ? 1 : -1), 0, count - 1);
    live.current.focus = next;
    commit(next);
    slots.current[next]?.focus({ preventScroll: true });
  };

  const S = size.s;
  const W = size.width;
  const cx = W / 2;
  const hw = (CRATE_W * S) / 2;
  const lip = (TOP + PIVOT) * S;
  const backY = lip - 0.3 * S;
  const bx = hw * 0.9;
  const plank = 0.05 * S;
  const rimAngle = S ? (Math.atan2(backY - lip, hw - bx) * 180) / Math.PI : 0;
  const stageH = S ? Math.round((TOP + PIVOT + WALL + 0.08) * S) : 360;
  const sticker = S ? Math.max(8, Math.round(S * 0.028 * 10) / 10) : 0;
  const current = items[index];
  const markFailed = (id: string) => setFailed((old) => (old[id] ? old : { ...old, [id]: true }));

  return (
    <section
      {...rest}
      data-slot="record-crate-gallery"
      data-index={index}
      className={`relative isolate w-full overflow-hidden bg-background text-foreground [--crate-wood:color-mix(in_oklab,var(--color-chart-5)_50%,color-mix(in_oklab,var(--color-muted-foreground)_70%,var(--color-card)))] dark:[--crate-wood:color-mix(in_oklab,var(--color-chart-3)_30%,var(--color-muted))] [--crate-paper:color-mix(in_oklab,var(--color-card)_93%,var(--color-chart-5))] dark:[--crate-paper:color-mix(in_oklab,var(--color-muted-foreground)_55%,var(--color-card))] ${className ?? ""}`}
      style={{ ["--crate-dark" as string]: "color-mix(in oklab, var(--crate-wood) 58%, black)", ["--crate-light" as string]: "color-mix(in oklab, var(--crate-wood) 70%, white)", ...style }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(70% 55% at 50% 30%, color-mix(in oklab, var(--color-foreground) 6%, transparent), transparent 70%), linear-gradient(to bottom, transparent 60%, color-mix(in oklab, var(--color-foreground) 5%, transparent))" }} />
      {(eyebrow || heading) && (
        <header className="relative z-10 flex flex-col items-center gap-2 px-6 pt-6 text-center">
          {eyebrow && <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted-foreground">{eyebrow}</p>}
          {heading && <h2 className="max-w-[48ch] text-balance text-2xl font-medium tracking-tight md:text-3xl">{heading}</h2>}
        </header>
      )}

      <div
        ref={stageRef}
        data-stage
        role="group"
        aria-roledescription="record crate"
        aria-label={heading ?? "Record crate"}
        className="relative mt-3 w-full touch-pan-y select-none"
        style={{ height: stageH }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finishPointer(event, false)}
        onPointerCancel={(event) => finishPointer(event, true)}
        onPointerLeave={(event) => { if (event.pointerType === "mouse" && live.current.hover >= 0) { live.current.hover = -1; updatePeek(); } }}
        onKeyDown={onKeyDown}
      >
        {S > 0 && (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute z-0 rounded-[50%] bg-black/25 blur-[12px] dark:bg-black/70" style={{ left: cx - hw * 1.06, top: lip + WALL * S - 0.035 * S, width: hw * 2.12, height: 0.08 * S }} />
            <svg aria-hidden="true" data-crate className="pointer-events-none absolute inset-0 z-0 overflow-visible" width={W} height={stageH} viewBox={`0 0 ${W} ${stageH}`}>
              <defs>
                <linearGradient id={`${uid}-inside`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="black" stopOpacity="0.28" />
                  <stop offset="1" stopColor="black" stopOpacity="0.62" />
                </linearGradient>
                <linearGradient id={`${uid}-rim`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="white" stopOpacity="0.34" />
                  <stop offset="1" stopColor="white" stopOpacity="0.08" />
                </linearGradient>
                {[["h", 0], ["l", rimAngle], ["r", 180 - rimAngle]].map(([key, angle]) => (
                  <pattern key={key} id={`${uid}-grain-${key}`} width="90" height="8" patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
                    <path d="M0 1.5 C22 0.8 48 2.3 90 1.4" fill="none" stroke="black" strokeOpacity="0.15" strokeWidth="0.7" />
                    <path d="M0 4.6 C30 5.3 60 3.9 90 4.8" fill="none" stroke="black" strokeOpacity="0.09" strokeWidth="1.2" />
                    <path d="M0 6.8 C18 6.3 52 7.4 90 6.6" fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="0.6" />
                  </pattern>
                ))}
              </defs>
              <rect x={cx - bx} y={backY} width={bx * 2} height={lip - backY} style={{ fill: "var(--crate-wood)" }} />
              <rect x={cx - bx} y={backY} width={bx * 2} height={lip - backY} fill={`url(#${uid}-grain-h)`} />
              <rect x={cx - bx} y={backY} width={bx * 2} height={lip - backY} fill={`url(#${uid}-inside)`} />
              {[-1, 1].map((side) => {
                const outerFront = cx + side * hw;
                const outerBack = cx + side * bx;
                const innerFront = cx + side * (hw - plank);
                const innerBack = cx + side * (bx - plank * 0.82);
                return (
                  <g key={side}>
                    <polygon points={`${innerFront},${lip} ${innerBack},${backY} ${innerBack},${lip}`} style={{ fill: "var(--crate-wood)" }} />
                    <polygon points={`${innerFront},${lip} ${innerBack},${backY} ${innerBack},${lip}`} fill={`url(#${uid}-grain-${side < 0 ? "l" : "r"})`} />
                    <polygon points={`${innerFront},${lip} ${innerBack},${backY} ${innerBack},${lip}`} fill="black" fillOpacity={0.4} />
                    <polygon points={`${outerFront},${lip} ${outerBack},${backY - 0.012 * S} ${innerBack},${backY - 0.012 * S} ${innerFront},${lip}`} style={{ fill: "var(--crate-light)" }} />
                    <polygon points={`${outerFront},${lip} ${outerBack},${backY - 0.012 * S} ${innerBack},${backY - 0.012 * S} ${innerFront},${lip}`} fill={`url(#${uid}-grain-${side < 0 ? "l" : "r"})`} />
                    <polygon points={`${outerFront},${lip} ${outerBack},${backY - 0.012 * S} ${innerBack},${backY - 0.012 * S} ${innerFront},${lip}`} fill={`url(#${uid}-rim)`} />
                    <line x1={outerFront} y1={lip} x2={outerBack} y2={backY - 0.012 * S} stroke="black" strokeOpacity="0.22" strokeWidth="1" />
                  </g>
                );
              })}
              <rect x={cx - bx} y={backY - 0.018 * S} width={bx * 2} height={0.018 * S} style={{ fill: "var(--crate-light)" }} />
              <rect x={cx - bx} y={backY - 0.018 * S} width={bx * 2} height={0.018 * S} fill={`url(#${uid}-rim)`} />
            </svg>
            <div aria-hidden="true" data-wall className="pointer-events-none absolute z-[1] overflow-hidden rounded-b-[3px]" style={{ left: cx - hw, top: lip, width: hw * 2, height: WALL * S, background: `linear-gradient(180deg, color-mix(in oklab, black 24%, transparent), transparent 9%, transparent 47%, color-mix(in oklab, black 16%, transparent) 48.5%, color-mix(in oklab, white 10%, transparent) 50.5%, transparent 54%, transparent 88%, color-mix(in oklab, black 22%, transparent)), ${GRAIN}, var(--crate-wood)`, boxShadow: "inset 0 -2px 0 color-mix(in oklab, black 22%, transparent)" }}>
              <span className="absolute inset-0 opacity-10 mix-blend-multiply dark:opacity-25" style={{ backgroundImage: PAPER }} />
              {[0, 1].map((side) => (
                <span key={side} className="absolute inset-y-0" style={{ [side ? "right" : "left"]: 0, width: plank, background: `linear-gradient(90deg, color-mix(in oklab, black ${side ? 10 : 22}%, transparent), color-mix(in oklab, black ${side ? 22 : 10}%, transparent)), repeating-linear-gradient(90deg, transparent 0 3px, color-mix(in oklab, var(--crate-dark) 30%, transparent) 3px 4px), var(--crate-wood)` }} />
              ))}
            </div>
            <span aria-hidden="true" data-tab className="pointer-events-none absolute z-[400] flex items-center justify-center rounded-[3px] p-[2px] shadow-[0_2px_4px_color-mix(in_oklab,black_35%,transparent)]" style={{ left: cx + S * 0.505, top: lip - 0.058 * S, width: 0.18 * S, height: 0.088 * S, background: METAL }}>
              <span className="flex size-full items-center justify-center rounded-[2px] bg-card font-mono font-semibold tracking-[0.1em] text-card-foreground" style={{ fontSize: Math.max(8, S * 0.036), boxShadow: "inset 0 1px 2px color-mix(in oklab, black 22%, transparent)" }}>A – M</span>
              <span className="absolute -bottom-[3px] left-1/2 h-[6px] w-[38%] -translate-x-1/2 rounded-b-[2px]" style={{ background: METAL }} />
            </span>
            <div aria-hidden="true" data-lip className="pointer-events-none absolute z-[250] rounded-t-[2px]" style={{ left: cx - hw, top: lip - 0.03 * S, width: hw * 2, height: 0.03 * S + 1, background: `linear-gradient(180deg, color-mix(in oklab, white 30%, transparent), color-mix(in oklab, white 6%, transparent) 70%, color-mix(in oklab, black 20%, transparent)), ${GRAIN}, var(--crate-light)`, boxShadow: "0 -1px 0 color-mix(in oklab, black 12%, transparent), 0 -7px 10px -7px color-mix(in oklab, black 45%, transparent)" }} />
          </>
        )}

        {S > 0 && items.map((item, i) => {
          const isFront = i === index;
          const color = labelColor(item, i);
          return (
            <button
              key={item.id}
              ref={(node) => { slots.current[i] = node; }}
              type="button"
              data-sleeve={i}
              data-front={isFront || undefined}
              data-flipped={i < index || undefined}
              tabIndex={isFront ? 0 : -1}
              aria-label={`${item.title} — ${item.artist}`}
              aria-current={isFront ? "true" : undefined}
              aria-describedby={isFront ? `${uid}-hint` : undefined}
              className="group absolute cursor-pointer rounded-[2px] outline-none [-webkit-tap-highlight-color:transparent]"
              style={{ left: cx - S / 2, top: TOP * S, width: S, height: S, transformOrigin: `50% ${PIVOT * 100}%`, clipPath: `inset(-60% -30% ${CLIP}% -30%)`, zIndex: 200 - i, visibility: lifted === i ? "hidden" : undefined }}
              onPointerEnter={(event) => { if (event.pointerType !== "mouse" || pointer.current.id >= 0) return; live.current.hover = i; stop(); updatePeek(); }}
              onPointerLeave={(event) => { if (event.pointerType === "mouse" && live.current.hover === i) { live.current.hover = -1; updatePeek(); } }}
              onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) { live.current.focus = i; stop(); updatePeek(); } }}
              onBlur={() => { if (live.current.focus === i) { live.current.focus = -1; updatePeek(); } }}
              onClick={(event) => {
                const pending = pendingOpen.current;
                pendingOpen.current = -1;
                if (i !== live.current.index) { if (event.detail === 0) goTo(i); return; }
                if (event.detail === 0 || pending === i) open(i);
              }}
            >
              <span ref={(node) => { shadows.current[i] = node; }} aria-hidden="true" className="pointer-events-none absolute inset-x-[3%] bottom-0 top-[4%] rounded-[3px] bg-black/30 blur-[10px] dark:bg-black/75" />
              <span ref={(node) => { lifts.current[i] = node; }} className="absolute inset-0">
                <span ref={(node) => { vinyls.current[i] = node; }} data-vinyl aria-hidden="true" className="absolute left-[3%] top-[2%] aspect-square w-[94%] rounded-full shadow-[0_-1px_4px_color-mix(in_oklab,black_35%,transparent)] dark:shadow-[0_0_0_1px_color-mix(in_oklab,white_14%,transparent),0_-2px_10px_color-mix(in_oklab,white_9%,transparent)]" style={{ background: GROOVES }}>
                  <span className="pointer-events-none absolute inset-0 rounded-full" style={{ background: SHINE, WebkitMask: SHINE_MASK, mask: SHINE_MASK }} />
                </span>
                <span ref={(node) => { fronts.current[i] = node; }} data-face="front" className="absolute inset-0 overflow-hidden rounded-[2px] bg-muted">
                  <Sleeve item={item} index={i} failed={!!failed[item.id]} onFail={() => markFailed(item.id)} eager={i < index + 4} sticker={sticker} />
                  <span ref={(node) => { sheens.current[i] = node; }} aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-1/2 h-[200%]" style={{ background: "linear-gradient(176deg, transparent 22%, color-mix(in oklab, white 0%, transparent) 27%, color-mix(in oklab, white 26%, transparent) 31%, color-mix(in oklab, white 6%, transparent) 36%, transparent 41%)", mixBlendMode: "screen" }} />
                  <span ref={(node) => { shades.current[i] = node; }} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: Math.min(0.72, DIM * Math.max(0, i - index)) }} />
                </span>
                <span ref={(node) => { backs.current[i] = node; }} data-face="back" aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[2px] opacity-0" style={{ transform: "scaleY(-1)", background: "var(--crate-paper)" }}>
                  <BackCover item={item} index={i} color={color} failed={!!failed[item.id]} onFail={() => markFailed(item.id)} size={S} />
                  <span ref={(node) => { backShades.current[i] = node; }} className="absolute inset-0 bg-black opacity-0" />
                </span>
                <span aria-hidden="true" className="pointer-events-none absolute -inset-x-1 -top-1 bottom-[14%] rounded-[4px] opacity-0 ring-2 ring-ring ring-offset-2 ring-offset-background transition-opacity group-focus-visible:opacity-100 motion-reduce:transition-none" />
              </span>
            </button>
          );
        })}
        <span id={`${uid}-hint`} className="sr-only">{labels.open}</span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-3 px-6 pb-6 pt-3 text-center">
        <div className="flex items-center gap-2">
          <button type="button" aria-label={labels.previous} disabled={index === 0} onClick={() => goTo(index - 1)} className="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35 motion-reduce:transition-none">
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <div id={`${uid}-caption`} aria-live="polite" className="flex min-w-0 max-w-[min(70vw,26rem)] items-baseline gap-2 px-1">
            <span className="shrink-0 font-mono text-[11px] tabular-nums tracking-[0.14em] text-muted-foreground">{pad(index + 1)} / {pad(count)}</span>
            {current && <span className="line-clamp-2 text-balance text-left text-sm font-medium">{current.title} <span className="text-muted-foreground">· {current.artist}</span></span>}
          </div>
          <button type="button" aria-label={labels.next} disabled={index >= last} onClick={() => goTo(index + 1)} className="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35 motion-reduce:transition-none">
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
        {caption && <p className="max-w-[min(92vw,40rem)] text-[13px] leading-snug text-muted-foreground">{caption}</p>}
        {action}
      </div>

      {openIndex !== null && items[openIndex] && (
        <Detail
          uid={uid}
          item={items[openIndex]}
          index={openIndex}
          total={count}
          color={labelColor(items[openIndex], openIndex)}
          failed={!!failed[items[openIndex].id]}
          labels={labels}
          reduced={reduced}
          source={source}
          onLift={onLift}
          onClose={onClose}
          onPlay={onPlay}
        />
      )}
    </section>
  );
}

function Detail({ uid, item, index, total, color, failed, labels, reduced, source, onLift, onClose, onPlay }: {
  uid: string;
  item: CrateRecord;
  index: number;
  total: number;
  color: string;
  failed: boolean;
  labels: RecordCrateGalleryLabels;
  reduced: boolean;
  source: () => DOMRect | null;
  onLift: (lifted: boolean) => void;
  onClose: () => void;
  onPlay?: (item: CrateRecord, playing: boolean) => void;
}) {
  const dialogRef = React.useRef(null as HTMLDivElement | null);
  const sleeveRef = React.useRef(null as HTMLDivElement | null);
  const vinylRef = React.useRef(null as HTMLDivElement | null);
  const closeRef = React.useRef(null as HTMLButtonElement | null);
  const bars = React.useRef([] as (HTMLSpanElement | null)[]);
  const playingRef = React.useRef(false);
  const closing = React.useRef(false);
  const [shown, setShown] = React.useState(false);
  const [out, setOut] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [view, setView] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const titleId = `${uid}-detail-title`;
  const wide = view.w >= 640;
  const s = Math.max(120, Math.floor(wide ? Math.min(view.h * 0.42, (view.w - 420) / FIG_W, 300) : Math.min(view.h * 0.32, (view.w - 48) / FIG_W, 300)));
  const tracks = item.tracks ?? [];

  React.useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  React.useLayoutEffect(() => {
    const sleeve = sleeveRef.current;
    const vinyl = vinylRef.current;
    const from = source();
    const to = sleeve?.getBoundingClientRect() ?? null;
    closeRef.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const running = [] as Animation[];
    if (!reduced && sleeve && vinyl && to && to.width > 0) {
      const unit = to.width;
      const pre = `translate(${(PULL * unit).toFixed(1)}px, ${(-0.02 * unit).toFixed(1)}px) scale(1.02)`;
      const flies = !!from && from.width > 0;
      const start = from && flies
        ? { transform: `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width})`, clipPath: `inset(0 0 ${CLIP}% 0)`, opacity: 1 }
        : { transform: pre, clipPath: "inset(0 0 0% 0)", opacity: 0 };
      if (flies) onLift(true);
      running.push(sleeve.animate([
        { ...start, easing: "cubic-bezier(.2,.75,.3,1)" },
        { transform: pre, clipPath: "inset(0 0 0% 0)", opacity: 1, offset: ARRIVE, easing: "cubic-bezier(.4,0,.2,1)" },
        { transform: "none", clipPath: "inset(0 0 0% 0)", opacity: 1 },
      ], { duration: PULL_MS }));
      const tucked = `translateX(${((0.5 + PULL - DISC_X - DISC / 2) * unit).toFixed(1)}px)`;
      const slide = vinyl.animate([
        { transform: tucked, opacity: 0 },
        { transform: tucked, opacity: 0, offset: ARRIVE - 0.05 },
        { transform: tucked, opacity: 1, offset: ARRIVE, easing: "cubic-bezier(.4,0,.2,1)" },
        { transform: "none", opacity: 1 },
      ], { duration: PULL_MS, delay: PULL_DELAY, fill: "backwards" });
      slide.onfinish = () => setOut(true);
      running.push(slide);
    } else setOut(true);
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      running.forEach((animation) => animation.cancel());
      document.body.style.overflow = overflow;
      onLift(false);
    };
  }, [source, reduced, onLift]);

  React.useEffect(() => {
    if (!playing || reduced) return;
    const running = bars.current.map((bar, k) => bar?.animate([{ transform: "scaleY(0.3)" }, { transform: "scaleY(1)" }, { transform: "scaleY(0.55)" }], { duration: 520 + k * 110, delay: k * 60, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }) ?? null);
    return () => running.forEach((animation) => animation?.cancel());
  }, [playing, reduced]);

  const toggle = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
    onPlay?.(item, next);
  };

  const dismiss = React.useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    setOut(false);
    if (playingRef.current) { playingRef.current = false; setPlaying(false); onPlay?.(item, false); }
    const sleeve = sleeveRef.current;
    const vinyl = vinylRef.current;
    const to = source();
    if (reduced || !sleeve || !to || to.width === 0) { onClose(); return; }
    const from = sleeve.getBoundingClientRect();
    const unit = from.width;
    const pre = `translate(${(PULL * unit).toFixed(1)}px, ${(-0.02 * unit).toFixed(1)}px) scale(1.02)`;
    const tucked = `translateX(${((0.5 + PULL - DISC_X - DISC / 2) * unit).toFixed(1)}px)`;
    vinyl?.animate([
      { transform: "none", opacity: 1 },
      { transform: tucked, opacity: 1, offset: 0.9 },
      { transform: tucked, opacity: 0 },
    ], { duration: 240, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" });
    const scale = to.width / from.width;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const flight = sleeve.animate([
      { transform: "none", clipPath: "inset(0 0 0% 0)", easing: "cubic-bezier(.5,0,.6,1)" },
      { transform: pre, clipPath: "inset(0 0 0% 0)", offset: 0.4, easing: "cubic-bezier(.45,0,.55,1)" },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, clipPath: `inset(0 0 ${CLIP}% 0)` },
    ], { duration: 560, fill: "forwards" });
    flight.onfinish = () => onClose();
  }, [source, reduced, onClose, onPlay, item]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.contains(event.target as Node)) return;
      if (event.key === "Escape") { event.preventDefault(); dismiss(); }
      else if (event.key === "Tab") { const first = dialog.querySelector("button"); if (first) { event.preventDefault(); first.focus(); } }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dismiss]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); dismiss(); return; }
    if (event.key !== "Tab") return;
    const controls = [...(dialogRef.current?.querySelectorAll("button") ?? [])].filter((node) => !node.disabled);
    const first = controls[0];
    const lastControl = controls.at(-1);
    if (!first || !lastControl) return;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); lastControl.focus(); }
    else if (!event.shiftKey && document.activeElement === lastControl) { event.preventDefault(); first.focus(); }
  };

  const fade = `transition-opacity duration-300 motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`;

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-6 text-foreground [--crate-deck:color-mix(in_oklab,var(--color-foreground)_86%,var(--color-card))] [--crate-deck-ink:color-mix(in_oklab,var(--color-background)_86%,transparent)] dark:[--crate-deck:color-mix(in_oklab,var(--color-foreground)_9%,var(--color-card))] dark:[--crate-deck-ink:color-mix(in_oklab,var(--color-foreground)_82%,transparent)]" onKeyDown={onKeyDown}>
      <div aria-hidden="true" className={`absolute inset-0 bg-background/95 backdrop-blur-sm ${fade}`} onClick={dismiss} />
      <button ref={closeRef} type="button" onClick={dismiss} className={`absolute right-5 top-5 z-10 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring ${fade}`}>
        {labels.close}
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg>
      </button>
      <div className="relative grid w-full max-w-5xl items-center justify-items-center gap-6 sm:gap-8" style={{ gridTemplateColumns: wide ? "auto minmax(0, 18rem)" : undefined }}>
        <div data-figure className="relative shrink-0" style={{ width: s * FIG_W, height: s }}>
          <div aria-hidden="true" data-deck className={`absolute rounded-[calc(var(--s)*0.06)] ${fade}`} style={{ ["--s" as string]: `${s}px`, left: s * DECK_X, top: -s * 0.07, width: s * (FIG_W - DECK_X), height: s * 1.14, background: "linear-gradient(160deg, color-mix(in oklab, white 10%, transparent), transparent 36%, color-mix(in oklab, black 16%, transparent)), var(--crate-deck)", boxShadow: "inset 0 1px 0 color-mix(in oklab, white 16%, transparent), inset 0 -2px 0 color-mix(in oklab, black 30%, transparent), 0 20px 40px -18px color-mix(in oklab, black 60%, transparent)" }}>
            <span className={`absolute size-[5px] rounded-full bg-chart-2 transition-opacity duration-300 motion-reduce:transition-none ${playing ? "opacity-100 shadow-[0_0_8px_var(--color-chart-2)]" : "opacity-70"}`} style={{ right: s * 0.08, bottom: s * 0.07 }} />
            <span className="absolute font-mono tracking-wide" style={{ right: s * 0.12, bottom: s * 0.055, fontSize: Math.max(8, s * 0.035), color: "var(--crate-deck-ink)" }}>33⅓</span>
          </div>
          <div aria-hidden="true" data-platter className={`absolute rounded-full ${fade}`} style={{ left: s * PLATTER_X, top: 0, width: s, height: s, background: "radial-gradient(circle, color-mix(in oklab, var(--crate-deck) 46%, black) 0 46%, color-mix(in oklab, var(--crate-deck) 66%, black) 50%)", boxShadow: "0 0 0 1px color-mix(in oklab, var(--crate-deck-ink) 12%, transparent), 0 6px 16px color-mix(in oklab, black 40%, transparent)" }}>
            <span className="absolute inset-0 rounded-full" style={{ background: "repeating-conic-gradient(color-mix(in oklab, var(--crate-deck-ink) 72%, transparent) 0deg 1.2deg, transparent 1.2deg 4.5deg)", WebkitMask: STROBE_MASK, mask: STROBE_MASK }} />
          </div>
          <div ref={vinylRef} aria-hidden="true" className="absolute" style={{ left: s * DISC_X, top: (s * (1 - DISC)) / 2, width: s * DISC, height: s * DISC }}>
            <div data-vinyl className={`absolute inset-0 rounded-full shadow-[0_4px_14px_color-mix(in_oklab,black_45%,transparent)] will-change-transform dark:shadow-[0_0_0_1px_color-mix(in_oklab,white_12%,transparent),0_6px_18px_color-mix(in_oklab,black_60%,transparent)] ${out && !reduced ? "animate-spin motion-reduce:animate-none" : ""}`} style={{ background: GROOVES, animationDuration: out && !reduced ? "1.8s" : undefined }}>
              <span className="absolute inset-[33%] flex flex-col items-center justify-center rounded-full text-center" style={{ background: `radial-gradient(circle, transparent 0 7%, color-mix(in oklab, ${color} 80%, black) 7.5% 10%, ${color} 10.5%)` }}>
                <span data-vinyl-label className="max-w-[80%] truncate font-semibold uppercase tracking-[0.12em] text-black/75" style={{ fontSize: Math.max(6, s * 0.022) }}>{item.title}</span>
                <span className="mt-[4%] font-mono text-black/60" style={{ fontSize: Math.max(5, s * 0.018) }}>33⅓ · {sideOf(tracks.length ? tracks : ["A"], 0)}</span>
                <span className="absolute left-1/2 top-1/2 size-[9%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-background shadow-[inset_0_1px_1px_color-mix(in_oklab,black_50%,transparent)]" />
              </span>
            </div>
            <span className="pointer-events-none absolute inset-0 rounded-full" style={{ background: SHINE, WebkitMask: SHINE_MASK, mask: SHINE_MASK }} />
          </div>
          <div aria-hidden="true" className={`absolute ${fade}`} style={{ left: s * ARM_X, top: s * 0.08, width: 0, height: 0 }}>
            <span className="absolute rounded-full" style={{ left: -s * 0.075, top: -s * 0.075, width: s * 0.15, height: s * 0.15, background: `radial-gradient(circle at 38% 34%, color-mix(in oklab, white 55%, transparent), transparent 46%), ${METAL}`, boxShadow: "0 3px 8px color-mix(in oklab, black 35%, transparent)" }} />
            <span className="absolute rounded-full" style={{ left: -s * 0.018, top: s * 0.54, width: s * 0.036, height: s * 0.036, background: "color-mix(in oklab, var(--crate-deck-ink) 32%, transparent)" }} />
            <span className="absolute origin-top transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ left: 0, top: 0, width: 0, height: 0, transform: `rotate(${playing ? 30 : 0}deg)` }}>
              <span className="absolute rounded-full" style={{ left: -s * 0.032, top: -s * 0.15, width: s * 0.064, height: s * 0.1, background: METAL, boxShadow: "0 2px 4px color-mix(in oklab, black 30%, transparent)" }} />
              <span className="absolute rounded-full" style={{ left: -s * 0.011, top: 0, width: s * 0.022, height: s * 0.6, background: METAL, boxShadow: "1px 2px 4px color-mix(in oklab, black 28%, transparent)" }} />
              <span className="absolute rounded-[2px]" style={{ left: -s * 0.032, top: s * 0.57, width: s * 0.064, height: s * 0.1, transform: "rotate(-14deg)", background: METAL, boxShadow: "0 2px 4px color-mix(in oklab, black 45%, transparent)" }} />
            </span>
          </div>
          <div ref={sleeveRef} data-detail-sleeve className="absolute left-0 top-0 overflow-hidden rounded-[3px] shadow-[0_16px_34px_-12px_color-mix(in_oklab,black_55%,transparent)]" style={{ width: s, height: s }}>
            <Cover item={item} index={index} failed={failed} onFail={() => undefined} eager />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-10 mix-blend-multiply" style={{ backgroundImage: PAPER }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 50%, transparent 0 45.5%, color-mix(in oklab, white 13%, transparent) 46.5% 47.5%, transparent 48.5%), linear-gradient(90deg, color-mix(in oklab, black 34%, transparent), color-mix(in oklab, black 8%, transparent) 3.5%, transparent 7%), linear-gradient(176deg, transparent 18%, color-mix(in oklab, white 22%, transparent) 26%, transparent 34%)", boxShadow: "inset 0 0 0 1px color-mix(in oklab, white 34%, transparent), inset 0 0 7px 1px color-mix(in oklab, white 20%, transparent)" }} />
          </div>
        </div>
        <div className={`flex w-full max-w-sm flex-col gap-3 text-center transition-[opacity,transform] duration-[250ms] motion-reduce:transition-none sm:text-left ${shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground">{pad(index + 1)} / {pad(total)}</p>
          <div>
            <h3 id={titleId} className="text-2xl font-medium tracking-tight sm:text-3xl">{item.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{[item.artist, item.year, item.genre].filter(Boolean).join(" · ")}</p>
          </div>
          {tracks.length > 0 && (
            <ol className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
              {tracks.map((track, k) => (
                <li key={`${track}-${k}`} className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                  <span className="font-mono text-[10px] text-foreground/70">{sideOf(tracks, k)}</span>
                  {track}
                </li>
              ))}
            </ol>
          )}
          <div className="mt-1 flex items-center justify-center gap-4 sm:justify-start">
            {item.price && <span className="text-lg font-medium tabular-nums">{item.price}</span>}
            <button type="button" aria-pressed={playing} onClick={toggle} className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background outline-none transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none">
              {playing ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
              {playing ? labels.pause : labels.play}
              <span aria-hidden="true" className="ml-0.5 flex h-3 items-end gap-[2px]">
                {[0.55, 0.9, 0.4, 0.75].map((height, k) => (
                  <span key={k} ref={(node) => { bars.current[k] = node; }} className={`block w-[3px] origin-bottom rounded-[1px] ${playing ? "bg-chart-2" : "bg-background/60"}`} style={{ height: "100%", transform: `scaleY(${playing && reduced ? height : 0.3})` }} />
                ))}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default RecordCrateGallery;
