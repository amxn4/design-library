"use client";

import * as React from "react";

/* -------------------------------------------------------------------------- */
/*  Pocket Cassette Player                                                     */
/*  A retro personal stereo built in real CSS 3D: a brushed-metal body, a      */
/*  hinged cassette door with a smoked window, latching piano keys on top, a   */
/*  thumb-wheel volume on the side and a rolling tape counter. Press play and  */
/*  the reels turn while the tape packs grow and shrink; fast-wind, auto       */
/*  reverse and eject all work.                                                */
/* -------------------------------------------------------------------------- */

export interface PocketCassettePlayerProps {
  /** Main body colour (brushed metal). */
  bodyColor?: string;
  /** Play key, stripes and indicator light. */
  accentColor?: string;
  /** Piano keys and volume wheel. */
  keyColor?: string;
  /** Tint of the window in the cassette door. */
  windowTint?: string;
  /** Cassette shell. */
  cassetteColor?: string;
  /** Paper label on the cassette. */
  labelColor?: string;
  /** Magnetic tape wound on the reels. */
  tapeColor?: string;
  /** Background behind the player. Leave it unset to follow the theme (bg-background); "transparent" drops it. */
  backgroundColor?: string;
  /** Wordmark on the body and cassette. */
  brandName?: string;
  /** Model name printed on the door. */
  modelName?: string;
  /** Handwritten title on the cassette label. */
  tapeTitle?: string;
  /** Reel speed multiplier (visual only). */
  speed?: number;
  /** Rendered width in px (the player scales to fit smaller screens). */
  size?: number;
  /** Cassette door position. Changing it animates the hinge. */
  doorOpen?: boolean;
  /** Load a cassette. Without it you see the empty tape well. */
  showCassette?: boolean;
  /** Flip to the other side at the end of the tape instead of stopping. */
  autoReverse?: boolean;
  /** Tilt the player slightly towards the pointer. */
  tilt?: boolean;
  /** Start playing on mount (ignored with prefers-reduced-motion). */
  autoPlay?: boolean;
  /** Synthesised key, door and end-of-tape sounds. */
  clickSound?: boolean;
  /** Called when playback starts or stops. */
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
  /** Rendered under the player. */
  children?: React.ReactNode;
}

type Mode = "stop" | "play" | "ff" | "rew";
type RGB = [number, number, number];

/* ------------------------------ colour helpers ----------------------------- */

function parseColor(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  const c = input.trim();
  const hex = c.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    if (h.length >= 6) {
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
  }
  const rgb = c.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const p = rgb[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (p.length >= 3 && p.slice(0, 3).every((n) => Number.isFinite(n))) return [p[0], p[1], p[2]];
  }
  return fallback;
}

function mix(a: RGB, b: RGB, t: number): string {
  const k = Math.min(1, Math.max(0, t));
  const r = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return `rgb(${r[0]},${r[1]},${r[2]})`;
}

function alpha(a: RGB, o: number): string {
  return `rgba(${a[0]},${a[1]},${a[2]},${o})`;
}

const luma = (c: RGB) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;

const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

const clamp = (n: number, lo: number, hi: number) =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;

/* ------------------------------ procedural grain --------------------------- */

/** Tileable noise as an SVG data URI: a flat colour whose alpha follows the noise. */
function noiseUri(fx: number, fy: number, seed: number, k: number, b: number, light: boolean, w: number, h: number) {
  const c = light ? 1 : 0;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>` +
    `<filter id='n' x='0' y='0' width='100%' height='100%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${fx} ${fy}' numOctaves='3' seed='${seed}' stitchTiles='stitch'/>` +
    `<feColorMatrix values='0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 0 ${c} ${k} 0 0 0 ${b}'/>` +
    `</filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%2523/g, "%23")}")`;
}

/** Hairline streaks for brushed metal (long in x, tight in y). */
const BRUSH_LIGHT = noiseUri(0.003, 0.9, 4, 0.9, -0.38, true, 480, 160);
const BRUSH_DARK = noiseUri(0.004, 1.3, 9, 0.55, -0.22, false, 480, 160);
/** Same streaks running vertically, for the side faces. */
const BRUSH_LIGHT_V = noiseUri(0.9, 0.003, 4, 0.9, -0.38, true, 160, 480);
const MATTE = noiseUri(0.95, 0.95, 5, 0.28, -0.12, true, 140, 140);

/** An SVG mask that is opaque everywhere except a rounded-rect hole. */
function holeMask(w: number, h: number, x: number, y: number, hw: number, hh: number, r: number) {
  const hole =
    `M${x + r} ${y}H${x + hw - r}A${r} ${r} 0 0 1 ${x + hw} ${y + r}V${y + hh - r}A${r} ${r} 0 0 1 ${x + hw - r} ${y + hh}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + hh - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>` +
    `<path fill='black' fill-rule='evenodd' d='M0 0H${w}V${h}H0Z${hole}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/* --------------------------------- geometry -------------------------------- */

const W = 380; // body width
const H = 260; // body height
const T = 72; // body thickness

// Door opening on the front face
const DX = 14;
const DY = 40;
const DW = W - DX * 2;
const DH = H - DY - 14;
const WELL_D = 14; // depth of the tape well behind the door
const DOOR_T = 4;
const DOOR_DEG = 32;

// Window in the door (door-local)
const WX = 26;
const WY = 30;
const WW = DW - WX * 2;
const WH = 116;

// Cassette on the well floor (floor-local), hub centres
const CAS_X = 16;
const CAS_Y = 3;
const CAS_W = 320;
const CAS_H = 200;
const HUB_Y = CAS_Y + 88;
const HUB_L = CAS_X + 92;
const HUB_R = CAS_X + 228;
const R_CORE = 20;
const R_FULL = 66;

// Keys on top
const KEY_W = 52;
const KEY_GAP = 6;
const KEY_H = 13;
const KEY_D = 46;
const KEY_Z_FRONT = T / 2 - 4;
const KEY_X0 = W - 16 - (KEY_W * 4 + KEY_GAP * 3);

// Volume thumb wheel on the right side
const WHEEL_R = 32;
const WHEEL_CX = W - WHEEL_R + 15;
const WHEEL_CY = 118;
const WHEEL_T = 14;
const VOL_MAX = 10;
const VOL_STEP_DEG = 24;

// Camera
const TILT_X = -17;
const TILT_Y = -27;
const BASE_W = 440;
const STAGE_RATIO = 0.8;
const OFFSET_Y = 6;

// Tape transport
const LIN = 2 * Math.PI * R_CORE * 1.35; // px of tape per second at speed 1 (≈1.35 rev/s on an empty hub)
const SIDE_SECONDS = 180; // one side at speed 1
const FAST = 12; // fast-wind multiplier
const COUNTER_SPAN = 500; // counter reading across the whole tape

const P3D: React.CSSProperties = { position: "absolute", transformStyle: "preserve-3d" };
const ABS: React.CSSProperties = { position: "absolute" };

/** Absolutely position a plane by its centre (x, y in body space, z toward the viewer). */
function face(x: number, y: number, z: number, w: number, h: number, rot = ""): React.CSSProperties {
  return {
    ...ABS,
    left: x - w / 2,
    top: y - h / 2,
    width: w,
    height: h,
    transform: `translateZ(${z}px) ${rot}`.trim(),
  };
}

const packRadius = (fill: number) => Math.sqrt(R_CORE * R_CORE + (R_FULL * R_FULL - R_CORE * R_CORE) * clamp(fill, 0, 1));

function KeyIcon({ kind, color }: { kind: string; color: string }) {
  const common = { fill: color };
  return (
    <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true">
      {kind === "stop" && (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1" {...common} />
          <path d="M15 9 L19.5 3 L24 9 Z" {...common} />
          <rect x="15" y="10" width="9" height="1.6" {...common} />
        </>
      )}
      {kind === "rew" && (
        <>
          <path d="M12 2 L4 7 L12 12 Z" {...common} />
          <path d="M21 2 L13 7 L21 12 Z" {...common} />
        </>
      )}
      {kind === "ff" && (
        <>
          <path d="M5 2 L13 7 L5 12 Z" {...common} />
          <path d="M14 2 L22 7 L14 12 Z" {...common} />
        </>
      )}
      {kind === "play" && <path d="M8 1.5 L19 7 L8 12.5 Z" {...common} />}
    </svg>
  );
}

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/* -------------------------------------------------------------------------- */

export function PocketCassettePlayer({
  bodyColor = "#C3C6CB",
  accentColor = "#E8692C",
  keyColor = "#2A2A2D",
  windowTint = "#3A2716",
  cassetteColor = "#26262A",
  labelColor = "#F3EBDD",
  tapeColor = "#5A3A24",
  backgroundColor,
  brandName = "CLEF",
  modelName = "PS-2",
  tapeTitle = "Summer Mix '86",
  speed = 1,
  size = 600,
  doorOpen = false,
  showCassette = true,
  autoReverse = true,
  tilt = true,
  autoPlay = false,
  clickSound = true,
  onPlayingChange,
  className,
  children,
}: PocketCassettePlayerProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  /* ----------------------------- colours ----------------------------- */
  const body = parseColor(bodyColor, [195, 198, 203]);
  const accent = parseColor(accentColor, [232, 105, 44]);
  const keyC = parseColor(keyColor, [42, 42, 45]);
  const tint = parseColor(windowTint, [58, 39, 22]);
  const shell = parseColor(cassetteColor, [38, 38, 42]);
  const paper = parseColor(labelColor, [243, 235, 221]);
  const tape = parseColor(tapeColor, [90, 58, 36]);
  const lightBody = luma(body) > 140;
  const lightKey = luma(keyC) > 150;
  const lightShell = luma(shell) > 150;
  const ink = lightBody ? alpha([28, 28, 32], 0.82) : alpha(WHITE, 0.78);
  const inkSoft = lightBody ? alpha([28, 28, 32], 0.5) : alpha(WHITE, 0.5);
  const labelInk = luma(paper) > 120 ? "#2A2A2E" : "#F4F1EA";

  const spd = clamp(speed, 0, 4);
  const px = clamp(size, 240, 1400);

  /* ------------------------------ state ------------------------------ */
  const [mode, setMode] = React.useState<Mode>("stop");
  const [dir, setDir] = React.useState<1 | -1>(1);
  const [open, setOpen] = React.useState(doorOpen);
  const [volume, setVolume] = React.useState(6);
  const [pressed, setPressed] = React.useState<string | null>(null);
  const [fit, setFit] = React.useState(1);
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => setOpen(doorOpen), [doorOpen]);

  /* ------------------------------- refs ------------------------------ */
  const rootRef = React.useRef<HTMLDivElement>(null);
  const sceneRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const hubL = React.useRef<SVGGElement>(null);
  const hubR = React.useRef<SVGGElement>(null);
  const packL = React.useRef<SVGCircleElement>(null);
  const packR = React.useRef<SVGCircleElement>(null);
  const spinL = React.useRef<SVGGElement>(null);
  const spinR = React.useRef<SVGGElement>(null);
  const digits = React.useRef<(SVGGElement | null)[]>([]);
  const rafRef = React.useRef<number | null>(null);
  const lastRef = React.useRef<number | null>(null);
  const visibleRef = React.useRef(true);
  const audioRef = React.useRef<AudioContext | null>(null);
  const pressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const doorTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const sim = React.useRef({ p: 0.22, angL: 0, angR: 0, motor: 0, mult: 1, sign: 1, base: 0.22 * COUNTER_SPAN });

  const live = React.useRef({ mode, dir, speed: spd, showCassette, autoReverse, clickSound, onPlayingChange });
  live.current = { ...live.current, speed: spd, showCassette, autoReverse, clickSound, onPlayingChange };

  const commitMode = React.useCallback((m: Mode) => {
    live.current.mode = m;
    setMode(m);
  }, []);
  const commitDir = React.useCallback((d: 1 | -1) => {
    live.current.dir = d;
    setDir(d);
  }, []);

  /* ------------------------------ sound ------------------------------ */
  const click = React.useCallback((kind: "light" | "heavy" | "clunk") => {
    if (!live.current.clickSound || typeof window === "undefined") return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = audioRef.current ?? new Ctx();
      audioRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const heavy = kind !== "light";
      const t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * (kind === "clunk" ? 0.08 : 0.05));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = kind === "clunk" ? 600 : heavy ? 1100 : 3400;
      bp.Q.value = heavy ? 0.9 : 1.4;
      const g = ctx.createGain();
      g.gain.value = kind === "clunk" ? 0.8 : heavy ? 0.6 : 0.28;
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start(t);
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.frequency.setValueAtTime(kind === "clunk" ? 95 : heavy ? 150 : 280, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.1);
      og.gain.setValueAtTime(kind === "clunk" ? 0.4 : heavy ? 0.22 : 0.07, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(og).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.15);
    } catch {
      /* audio is optional */
    }
  }, []);

  /* ---------------------------- rendering ---------------------------- */
  const apply = React.useCallback(() => {
    const S = sim.current;
    const rl = packRadius(1 - S.p);
    const rr = packRadius(S.p);
    packL.current?.setAttribute("r", rl.toFixed(2));
    packR.current?.setAttribute("r", rr.toFixed(2));
    hubL.current?.setAttribute("transform", `rotate(${S.angL.toFixed(2)} ${HUB_L} ${HUB_Y})`);
    hubR.current?.setAttribute("transform", `rotate(${S.angR.toFixed(2)} ${HUB_R} ${HUB_Y})`);
    spinL.current?.setAttribute("transform", `rotate(${S.angL.toFixed(2)} ${HUB_L} ${HUB_Y})`);
    spinR.current?.setAttribute("transform", `rotate(${S.angR.toFixed(2)} ${HUB_R} ${HUB_Y})`);

    // Odometer: the units wheel rolls continuously, higher wheels roll as the one below passes 9.
    const raw = S.p * COUNTER_SPAN - S.base;
    const c = ((raw % 1000) + 1000) % 1000;
    [1, 10, 100].forEach((k, i) => {
      const v = c / k;
      const d = Math.floor(v) % 10;
      const roll = k === 1 ? v - Math.floor(v) : clamp((c % k) - (k - 1), 0, 1);
      const g = digits.current[i];
      if (g) g.setAttribute("transform", `translate(0 ${(-(d + roll) * 16).toFixed(2)})`);
    });
  }, []);

  const tick = React.useCallback(
    (now: number) => {
      const last = lastRef.current ?? now;
      const dt = Math.min(0.05, (now - last) / 1000);
      lastRef.current = now;
      const L = live.current;
      const S = sim.current;
      const running = L.mode !== "stop";
      if (running) {
        S.mult = L.mode === "play" ? 1 : FAST;
        S.sign = L.mode === "rew" ? -L.dir : L.dir;
      }
      const target = running ? 1 : 0;
      const rate = running ? (L.mode === "play" ? 9 : 4) : 6;
      S.motor += (target - S.motor) * Math.min(1, dt * rate);
      if (Math.abs(target - S.motor) < (running ? 0.004 : 0.03)) S.motor = target;

      const v = LIN * L.speed * S.mult * S.motor; // px of tape per second
      const deg = 180 / Math.PI;
      if (L.showCassette) {
        const rl = packRadius(1 - S.p);
        const rr = packRadius(S.p);
        S.p = clamp(S.p + (S.sign * v * dt) / (LIN * SIDE_SECONDS), 0, 1);
        S.angL = (S.angL - (S.sign * v * dt * deg) / rl) % 360;
        S.angR = (S.angR - (S.sign * v * dt * deg) / rr) % 360;
      } else {
        S.angL = (S.angL - (S.sign * v * dt * deg) / 9) % 360;
        S.angR = (S.angR - (S.sign * v * dt * deg) / 9) % 360;
      }
      apply();

      // End of tape: auto-reverse or the keys pop up with a clunk.
      if (running && L.showCassette && ((S.sign > 0 && S.p >= 1) || (S.sign < 0 && S.p <= 0))) {
        if (L.mode === "play" && L.autoReverse) {
          commitDir(L.dir === 1 ? -1 : 1);
          S.sign = -S.sign;
          S.motor = 0.2;
        } else {
          commitMode("stop");
          S.motor = 0;
        }
        click("clunk");
      }

      const busy = live.current.mode !== "stop" || S.motor > 0;
      if (busy && visibleRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastRef.current = null;
      }
    },
    [apply, click, commitDir, commitMode]
  );

  const ensureLoop = React.useCallback(() => {
    if (rafRef.current == null && visibleRef.current && typeof window !== "undefined") {
      lastRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const lastPlaying = React.useRef(false);
  React.useEffect(() => {
    ensureLoop();
    const isPlaying = mode === "play";
    if (isPlaying !== lastPlaying.current) {
      lastPlaying.current = isPlaying;
      live.current.onPlayingChange?.(isPlaying);
    }
  }, [mode, ensureLoop]);

  useIsoLayoutEffect(() => {
    apply();
  }, [apply, showCassette]);

  // Reduced motion, autoplay, cleanup
  React.useEffect(() => {
    const mq = typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-motion: reduce)") : null;
    const rm = !!mq?.matches;
    setReduced(rm);
    if (autoPlay && !rm && !doorOpen) commitMode("play");
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      [pressTimer, doorTimer].forEach((r) => r.current && clearTimeout(r.current));
      audioRef.current?.close().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause off-screen, fit to the container
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) ensureLoop();
      });
      io.observe(el);
    }
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(([entry]) => {
        const w = entry.contentRect.width;
        setFit(w > 0 ? Math.min(1, (w - 32) / px) : 1);
      });
      ro.observe(el);
    }
    return () => {
      io?.disconnect();
      ro?.disconnect();
    };
  }, [ensureLoop, px]);

  // Mouse-wheel volume needs a non-passive listener so the page does not scroll.
  React.useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setVolume((v) => clamp(v + (e.deltaY < 0 ? 1 : -1), 0, VOL_MAX));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  /* ------------------------------ actions ---------------------------- */
  const bounce = (id: string) => {
    setPressed(id);
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = setTimeout(() => setPressed(null), 160);
  };

  const closeDoor = () => {
    setOpen(false);
    if (doorTimer.current) clearTimeout(doorTimer.current);
    doorTimer.current = setTimeout(() => click("heavy"), 260);
  };

  const openDoor = () => {
    setOpen(true);
    click("light");
  };

  const atEnd = (sign: number) => {
    const p = sim.current.p;
    return (sign > 0 && p >= 1) || (sign < 0 && p <= 0);
  };

  const transport = (m: Exclude<Mode, "stop">) => {
    const L = live.current;
    if (L.mode === m) {
      // pressing a latched key again releases it
      commitMode("stop");
      click("light");
      return;
    }
    if (open) closeDoor();
    let d = L.dir;
    const sign = m === "rew" ? -d : d;
    if (L.showCassette && atEnd(sign)) {
      if (m === "play" && L.autoReverse) {
        d = d === 1 ? -1 : 1;
        commitDir(d);
      } else {
        bounce(m);
        click("light");
        return;
      }
    }
    click("heavy");
    commitMode(m);
  };

  const stopEject = () => {
    bounce("stop");
    if (live.current.mode !== "stop") {
      commitMode("stop");
      click("light");
    } else if (open) {
      closeDoor();
    } else {
      openDoor();
    }
  };

  const onDoor = () => {
    if (open) closeDoor();
    else transport("play");
  };

  const resetCounter = () => {
    sim.current.base = sim.current.p * COUNTER_SPAN;
    bounce("reset");
    click("light");
    apply();
  };

  const keyHandler = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };

  /* ------------------------------- tilt ------------------------------ */
  const s = (px / BASE_W) * fit;
  const sceneTransform = (tx: number, ty: number) =>
    `translate3d(0, ${(OFFSET_Y * s).toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${(TILT_X - ty * 6).toFixed(2)}deg) rotateY(${(TILT_Y + tx * 10).toFixed(2)}deg)`;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tilt || reduced || e.pointerType === "touch" || !sceneRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    const ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    sceneRef.current.style.transform = sceneTransform(tx, ty);
  };
  const onPointerLeave = () => {
    if (sceneRef.current) sceneRef.current.style.transform = sceneTransform(0, 0);
  };

  /* --------------------------- wheel dragging ------------------------- */
  const drag = React.useRef<{ y: number; v: number } | null>(null);
  const onWheelDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { y: e.clientY, v: volume };
  };
  const onWheelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const n = clamp(Math.round(drag.current.v + (drag.current.y - e.clientY) / 9), 0, VOL_MAX);
    if (n !== volume) setVolume(n);
  };
  const onWheelUp = () => {
    drag.current = null;
  };
  const onWheelKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setVolume((v) => clamp(v + step, 0, VOL_MAX));
  };

  /* ------------------------------ palette ---------------------------- */
  const frontC = mix(body, BLACK, 0.02);
  const topC = mix(body, WHITE, 0.16);
  const sideC = mix(body, BLACK, 0.2);
  const bottomC = mix(body, BLACK, 0.45);
  const wellC = mix(body, BLACK, 0.62);
  const wallLit = mix(body, BLACK, 0.4);
  const wallDark = mix(body, BLACK, 0.68);
  const doorC = mix(body, WHITE, 0.05);
  const doorInner = mix(body, BLACK, 0.35);
  const keyTop = mix(keyC, WHITE, lightKey ? 0 : 0.14);
  const keyFront = mix(keyC, BLACK, 0.12);
  const keySide = mix(keyC, BLACK, 0.4);
  const keyIconC = lightKey ? alpha(BLACK, 0.7) : alpha(WHITE, 0.82);
  const playTop = mix(accent, WHITE, 0.06);
  const playFront = mix(accent, BLACK, 0.15);
  const playSide = mix(accent, BLACK, 0.4);
  const shellC = mix(shell, BLACK, 0);
  const shellDark = mix(shell, BLACK, 0.3);
  const shellLight = mix(shell, WHITE, lightShell ? 0 : 0.12);
  const screwC = lightShell ? "#8E9095" : "#B9BBC0";

  const brushedH = (base: string, sheenAngle = 100) =>
    `linear-gradient(${sheenAngle}deg, rgba(255,255,255,.30) 0%, rgba(255,255,255,0) 32%, rgba(0,0,0,.07) 58%, rgba(255,255,255,.16) 84%, rgba(255,255,255,0) 100%), ${BRUSH_LIGHT}, ${BRUSH_DARK}, ${base}`;

  const running = mode !== "stop";
  const playing = mode === "play";
  const ledOn = running;

  const frontMask = holeMask(W, H, DX, DY, DW, DH, 9);
  const doorMask = holeMask(DW, DH, WX, WY, WW, WH, 10);

  const keys = [
    { id: "stop", label: open ? "Close door" : running ? "Stop" : "Eject", icon: "stop", text: "STOP/EJ", fn: stopEject, accent: false },
    { id: "rew", label: "Rewind", icon: "rew", text: "REW", fn: () => transport("rew"), accent: false },
    { id: "ff", label: "Fast forward", icon: "ff", text: "F.FWD", fn: () => transport("ff"), accent: false },
    { id: "play", label: "Play", icon: "play", text: "PLAY", fn: () => transport("play"), accent: true },
  ];

  const wheelAngle = -volume * VOL_STEP_DEG;
  const knurl = mix(keyC, WHITE, lightKey ? 0 : 0.18);
  const knurlDark = mix(keyC, BLACK, 0.35);
  const wheelLayers = Array.from({ length: 8 }, (_, i) => -WHEEL_T / 2 + (i * WHEEL_T) / 7);

  const sideA = dir === 1;

  /* ------------------------------ cassette ---------------------------- */
  const winPath = (x: number, y: number, w: number, h: number, r: number) =>
    `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  const cx0 = CAS_X;
  const cy0 = CAS_Y;
  const CW_X = HUB_L - 46;
  const CW_Y = cy0 + 64;
  const CW_W = HUB_R - HUB_L + 92;
  const CW_H = 54;
  const holes = winPath(CW_X, CW_Y, CW_W, CW_H, 14);
  const shellPath = winPath(cx0, cy0, CAS_W, CAS_H, 10) + holes;
  const labelPath = winPath(cx0 + 14, cy0 + 14, CAS_W - 28, 116, 6) + holes;

  const hubTeeth = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => (
      <rect
        key={i}
        x={cx - 1.6}
        y={cy - 11}
        width={3.2}
        height={4.5}
        rx={0.8}
        fill="#E9E5DC"
        transform={`rotate(${i * 60} ${cx} ${cy})`}
      />
    ));

  const spindle = (cx: number, cy: number, ref: React.RefObject<SVGGElement | null>) => (
    <g ref={ref}>
      <circle cx={cx} cy={cy} r={9} fill="#DAD6CD" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={cx - 1.5}
          y={cy - 12}
          width={3}
          height={5}
          rx={0.8}
          fill="#DAD6CD"
          transform={`rotate(${i * 60} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={3.2} fill="#8D8A84" />
    </g>
  );

  return (
    <div
      ref={rootRef}
      data-mode={mode}
      data-side={sideA ? "A" : "B"}
      className={["relative w-full overflow-hidden text-foreground", backgroundColor ? "" : "bg-background", className]
        .filter(Boolean)
        .join(" ")}
      style={{
        background: backgroundColor || undefined,
        position: "relative",
        width: "100%",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: "40px 16px",
        boxSizing: "border-box",
      }}
    >
      <div
        className="relative select-none"
        style={{
          width: px * fit,
          height: px * fit * STAGE_RATIO,
          perspective: `${Math.round(2200 * fit * (px / BASE_W))}px`,
          perspectiveOrigin: "50% 35%",
          touchAction: "manipulation",
        }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div
          ref={sceneRef}
          style={{
            ...P3D,
            left: "50%",
            top: "50%",
            width: W,
            height: H,
            marginLeft: -W / 2,
            marginTop: -H / 2,
            transform: sceneTransform(0, 0),
            transition: "transform 700ms cubic-bezier(.2,.7,.2,1)",
          }}
        >
          {/* ---------------- floor glow (follows the theme's text colour, so it reads on light and dark) ---------------- */}
          <div
            aria-hidden="true"
            style={{
              ...face(W / 2 + 10, H + 2, -6, W + 200, T + 220, "rotateX(90deg)"),
              borderRadius: "50%",
              background: "radial-gradient(ellipse at 50% 50%, color-mix(in oklab, currentColor 17%, transparent), color-mix(in oklab, currentColor 7%, transparent) 42%, transparent 68%)",
              filter: "blur(16px)",
              pointerEvents: "none",
            }}
          />
          {/* ---------------- ground shadow ---------------- */}
          <div
            style={{
              ...face(W / 2 + 10, H + 2, -4, W + 90, T + 120, "rotateX(90deg)"),
              borderRadius: "50%",
              background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.38), rgba(0,0,0,.14) 50%, rgba(0,0,0,0) 70%)",
              filter: "blur(10px)",
            }}
          />

          {/* ---------------- body ---------------- */}
          <div style={{ ...face(W / 2, H / 2, -T / 2, W, H, "rotateY(180deg)"), background: sideC }} />
          <div style={{ ...face(W / 2, H, 0, W, T, "rotateX(-90deg)"), background: bottomC }} />
          <div
            style={{
              ...face(0, H / 2, 0, T, H, "rotateY(-90deg)"),
              background: `${BRUSH_LIGHT_V}, ${sideC}`,
            }}
          />

          {/* right side with the volume slot */}
          <div
            style={{
              ...face(W, H / 2, 0, T, H, "rotateY(90deg)"),
              background: `linear-gradient(90deg, rgba(255,255,255,.22) 0, rgba(255,255,255,0) 3px, rgba(0,0,0,0) calc(100% - 4px), rgba(0,0,0,.25) 100%), ${BRUSH_LIGHT_V}, ${sideC}`,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                ...ABS,
                left: T / 2 - WHEEL_T / 2 - 3,
                top: WHEEL_CY - 40,
                width: WHEEL_T + 6,
                height: 80,
                borderRadius: 4,
                background: alpha(BLACK, 0.55),
                boxShadow: `inset 0 1px 2px ${alpha(BLACK, 0.6)}, 0 1px 0 ${alpha(WHITE, 0.25)}`,
              }}
            />
            <div
              style={{
                ...ABS,
                left: 0,
                top: WHEEL_CY + 50,
                width: T,
                textAlign: "center",
                font: "700 7px/1 system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                letterSpacing: "0.18em",
                color: ink,
              }}
            >
              VOLUME
            </div>
            <div
              style={{
                ...ABS,
                left: 0,
                top: WHEEL_CY - 58,
                width: T,
                textAlign: "center",
                font: "700 7px/1 system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                letterSpacing: "0.14em",
                color: inkSoft,
              }}
            >
              ▲ MAX
            </div>
            <div
              style={{
                ...ABS,
                left: T / 2 - 9,
                top: H - 44,
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: `radial-gradient(circle, #111 0 4px, ${mix(body, BLACK, 0.4)} 4.5px 6px, ${mix(body, WHITE, 0.3)} 6.5px 8px, rgba(0,0,0,0) 8.5px)`,
              }}
            />
            <div
              style={{
                ...ABS,
                left: 0,
                top: H - 22,
                width: T,
                textAlign: "center",
                font: "700 6px/1 system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                letterSpacing: "0.16em",
                color: inkSoft,
              }}
            >
              DC IN 3V
            </div>
          </div>

          {/* top face */}
          <div
            style={{
              ...face(W / 2, 0, 0, W, T, "rotateX(90deg)"),
              background: `linear-gradient(0deg, rgba(255,255,255,.45) 0, rgba(255,255,255,0) 3px), linear-gradient(90deg, rgba(255,255,255,.12), rgba(255,255,255,0) 40%, rgba(0,0,0,.05)), ${BRUSH_LIGHT}, ${BRUSH_DARK}, ${topC}`,
              pointerEvents: "none",
            }}
          >
            {/* headphone jack */}
            <div
              style={{
                ...ABS,
                left: 30,
                top: T / 2 - 13,
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: `radial-gradient(circle, #0c0c0d 0 5px, #3a3a3c 5.5px 7px, ${mix(body, WHITE, 0.45)} 7.5px 10px, ${mix(body, BLACK, 0.3)} 10.5px 12px, rgba(0,0,0,0) 12.5px)`,
              }}
            />
            <div
              style={{
                ...ABS,
                left: 14,
                top: T / 2 + 17,
                width: 58,
                textAlign: "center",
                font: "700 6.5px/1 system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                letterSpacing: "0.18em",
                color: ink,
              }}
            >
              PHONES
            </div>
            {/* tape type switch */}
            <div
              style={{
                ...ABS,
                left: 80,
                top: T / 2 - 6,
                width: 34,
                height: 12,
                borderRadius: 6,
                background: alpha(BLACK, 0.5),
                boxShadow: `inset 0 1px 2px ${alpha(BLACK, 0.6)}`,
              }}
            >
              <div
                style={{
                  ...ABS,
                  left: 3,
                  top: 2,
                  width: 14,
                  height: 8,
                  borderRadius: 4,
                  background: keyTop,
                }}
              />
            </div>
            <div
              style={{
                ...ABS,
                left: 72,
                top: T / 2 + 10,
                width: 50,
                textAlign: "center",
                font: "700 5.5px/1.3 system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                letterSpacing: "0.12em",
                color: inkSoft,
              }}
            >
              NORM · METAL
            </div>
            {/* key legends behind the keys */}
            {keys.map((k, i) => (
              <div
                key={k.id}
                style={{
                  ...ABS,
                  left: KEY_X0 + i * (KEY_W + KEY_GAP),
                  top: 6,
                  width: KEY_W,
                  textAlign: "center",
                  font: "700 6.5px/1 system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                  letterSpacing: "0.12em",
                  color: k.accent ? mix(accent, BLACK, 0.15) : ink,
                }}
              >
                {k.text}
              </div>
            ))}
          </div>

          {/* ---------------- keys ---------------- */}
          {keys.map((k, i) => {
            const latched = mode === k.id;
            const down = latched || pressed === k.id;
            const x0 = KEY_X0 + i * (KEY_W + KEY_GAP);
            const zc = KEY_Z_FRONT - KEY_D / 2;
            const tc = k.accent ? playTop : keyTop;
            const fc = k.accent ? playFront : keyFront;
            const sc = k.accent ? playSide : keySide;
            return (
              <div
                key={k.id}
                style={{
                  ...P3D,
                  left: x0,
                  top: 0,
                  width: KEY_W,
                  height: 0,
                  transform: `translateY(${down ? -KEY_H * 0.3 : -KEY_H}px)`,
                  transition: down ? "transform 70ms ease-out" : "transform 160ms cubic-bezier(.3,1.6,.5,1)",
                }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={k.label}
                  aria-pressed={k.id === "stop" ? undefined : latched}
                  onClick={k.fn}
                  onKeyDown={keyHandler(k.fn)}
                  style={{
                    ...face(KEY_W / 2, 0, zc, KEY_W, KEY_D, "rotateX(90deg)"),
                    cursor: "pointer",
                    outline: "none",
                    borderRadius: 3,
                    background: `linear-gradient(0deg, ${alpha(WHITE, 0.25)} 0, ${alpha(WHITE, 0)} 4px), linear-gradient(90deg, ${alpha(WHITE, 0.08)}, ${alpha(BLACK, 0.08)}), ${MATTE}, ${tc}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <KeyIcon kind={k.icon} color={k.accent ? alpha(WHITE, 0.92) : keyIconC} />
                </div>
                <div
                  style={{
                    ...face(KEY_W / 2, KEY_H / 2, KEY_Z_FRONT, KEY_W, KEY_H),
                    background: `linear-gradient(180deg, ${alpha(WHITE, 0.18)}, ${alpha(BLACK, 0.18)}), ${fc}`,
                    borderRadius: "2px 2px 0 0",
                  }}
                />
                <div style={{ ...face(KEY_W, KEY_H / 2, zc, KEY_D, KEY_H, "rotateY(90deg)"), background: sc }} />
                <div style={{ ...face(0, KEY_H / 2, zc, KEY_D, KEY_H, "rotateY(-90deg)"), background: sc }} />
              </div>
            );
          })}

          {/* ---------------- volume wheel ---------------- */}
          <div
            ref={wheelRef}
            onPointerDown={onWheelDown}
            onPointerMove={onWheelMove}
            onPointerUp={onWheelUp}
            onPointerCancel={onWheelUp}
            style={{ ...P3D, left: 0, top: 0, width: W, height: 0, cursor: "ns-resize", touchAction: "none" }}
          >
            {/* hit area: the part of the wheel that sticks out of the body, on the front plane */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Volume"
              aria-valuemin={0}
              aria-valuemax={VOL_MAX}
              aria-valuenow={volume}
              aria-orientation="vertical"
              onKeyDown={onWheelKey}
              style={{
                ...face(W + 10, WHEEL_CY, T / 2 + 0.5, 34, WHEEL_R * 2 + 8),
                outline: "none",
                borderRadius: 6,
              }}
            />
            {wheelLayers.map((z, i) => {
              const outer = i === wheelLayers.length - 1;
              return (
                <div
                  key={i}
                  style={{
                    ...face(WHEEL_CX, WHEEL_CY, z, WHEEL_R * 2, WHEEL_R * 2, `rotateZ(${wheelAngle}deg)`),
                    borderRadius: "50%",
                    transition: "transform 180ms ease-out",
                    background: outer
                      ? `radial-gradient(circle, ${mix(keyC, WHITE, lightKey ? 0 : 0.08)} 0 ${WHEEL_R - 5}px, ${knurlDark} ${WHEEL_R - 4.5}px)`
                      : `repeating-conic-gradient(from 0deg, ${knurl} 0deg 4deg, ${knurlDark} 4deg 8deg)`,
                  }}
                >
                  {outer &&
                    Array.from({ length: VOL_MAX + 1 }, (_, n) => (
                      <div
                        key={n}
                        style={{
                          ...ABS,
                          left: WHEEL_R - 6,
                          top: WHEEL_R - 5,
                          width: 12,
                          height: 10,
                          textAlign: "center",
                          font: "700 8px/10px system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                          color: n >= 8 ? mix(accent, WHITE, 0.1) : lightKey ? "#222" : alpha(WHITE, 0.85),
                          transform: `rotate(${n * VOL_STEP_DEG}deg) translateX(${WHEEL_R - 11}px) rotate(90deg)`,
                        }}
                      >
                        {n}
                      </div>
                    ))}
                </div>
              );
            })}
          </div>

          {/* ---------------- tape well ---------------- */}
          <div
            style={{
              ...face(DX + DW / 2, DY + DH / 2, T / 2 - WELL_D, DW, DH),
              background: `${MATTE}, ${wellC}`,
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            <svg width={DW} height={DH} viewBox={`0 0 ${DW} ${DH}`} style={{ display: "block" }} aria-hidden="true">
              <defs>
                <radialGradient id={`${uid}pk`} cx="50%" cy="50%" r="50%">
                  <stop offset="0" stopColor={mix(tape, BLACK, 0.2)} />
                  <stop offset="0.35" stopColor={mix(tape, WHITE, 0.08)} />
                  <stop offset="0.6" stopColor={mix(tape, BLACK, 0.1)} />
                  <stop offset="0.85" stopColor={mix(tape, WHITE, 0.12)} />
                  <stop offset="1" stopColor={mix(tape, BLACK, 0.25)} />
                </radialGradient>
                <linearGradient id={`${uid}lb`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={mix(paper, WHITE, 0.25)} />
                  <stop offset="1" stopColor={mix(paper, BLACK, 0.06)} />
                </linearGradient>
              </defs>

              {/* empty well: spindles, head, capstan and pinch roller */}
              <rect x={DW / 2 - 16} y={DH - 20} width={32} height={12} rx={2} fill="#9C9EA3" />
              <rect x={DW / 2 - 10} y={DH - 18} width={20} height={4} rx={1} fill="#5E6065" />
              <circle cx={HUB_R + 20} cy={DH - 16} r={3.5} fill="#C9CBD0" />
              <circle cx={HUB_R + 34} cy={DH - 16} r={7} fill="#151517" />
              {!showCassette && (
                <>
                  {spindle(HUB_L, HUB_Y, spinL)}
                  {spindle(HUB_R, HUB_Y, spinR)}
                  <text
                    x={DW / 2}
                    y={HUB_Y + 4}
                    textAnchor="middle"
                    fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                    fontSize="8"
                    fontWeight="700"
                    letterSpacing="2"
                    fill={alpha(WHITE, 0.35)}
                  >
                    INSERT TAPE
                  </text>
                </>
              )}

              {showCassette && (
                <g>
                  <rect x={cx0 + 2} y={cy0 + 4} width={CAS_W} height={CAS_H} rx={10} fill={alpha(BLACK, 0.45)} />
                  {/* tape packs and hubs sit behind the shell */}
                  <circle ref={packL} cx={HUB_L} cy={HUB_Y} r={packRadius(0.78)} fill={`url(#${uid}pk)`} />
                  <circle ref={packR} cx={HUB_R} cy={HUB_Y} r={packRadius(0.22)} fill={`url(#${uid}pk)`} />
                  {[
                    { x: HUB_L, ref: hubL },
                    { x: HUB_R, ref: hubR },
                  ].map((h) => (
                    <g key={h.x} ref={h.ref}>
                      <circle cx={h.x} cy={HUB_Y} r={R_CORE - 2} fill="#F1EDE4" />
                      <circle cx={h.x} cy={HUB_Y} r={11.5} fill="#1C1C1E" />
                      {hubTeeth(h.x, HUB_Y)}
                      <circle cx={h.x + 12} cy={HUB_Y} r={1.4} fill="#BDB8AD" />
                    </g>
                  ))}
                  {/* tape running across the bottom */}
                  <path
                    d={`M${cx0 + 40} ${cy0 + 186} L${cx0 + 280} ${cy0 + 186}`}
                    stroke={mix(tape, BLACK, 0.15)}
                    strokeWidth={2}
                  />
                  {/* shell */}
                  <path d={shellPath} fillRule="evenodd" fill={shellC} />
                  <path
                    d={`M${cx0 + 58} ${cy0 + CAS_H} L${cx0 + 74} ${cy0 + 146} L${cx0 + 246} ${cy0 + 146} L${cx0 + 262} ${cy0 + CAS_H} Z`}
                    fill={shellDark}
                  />
                  {[cx0 + 110, cx0 + 210].map((x) => (
                    <circle key={x} cx={x} cy={cy0 + 178} r={5.5} fill="#0E0E10" />
                  ))}
                  {[cx0 + 140, cx0 + 172].map((x) => (
                    <rect key={x} x={x} y={cy0 + 172} width={8} height={9} rx={1.5} fill="#0E0E10" />
                  ))}
                  <path
                    d={winPath(cx0, cy0, CAS_W, CAS_H, 10)}
                    fill="none"
                    stroke={shellLight}
                    strokeWidth={1}
                    opacity={0.7}
                  />
                  {[
                    [cx0 + 9, cy0 + 9],
                    [cx0 + CAS_W - 9, cy0 + 9],
                    [cx0 + 9, cy0 + CAS_H - 9],
                    [cx0 + CAS_W - 9, cy0 + CAS_H - 9],
                    [cx0 + CAS_W / 2, cy0 + 140],
                  ].map(([x, y]) => (
                    <g key={`${x}-${y}`}>
                      <circle cx={x} cy={y} r={3.4} fill={screwC} />
                      <path d={`M${x - 2} ${y}H${x + 2}M${x} ${y - 2}V${y + 2}`} stroke="#5D5F63" strokeWidth={0.9} />
                    </g>
                  ))}
                  {/* label */}
                  <path d={labelPath} fillRule="evenodd" fill={`url(#${uid}lb)`} />
                  <rect x={cx0 + 14} y={cy0 + 20} width={CAS_W - 28} height={11} fill={alpha(accent, 0.95)} />
                  <rect x={cx0 + 14} y={cy0 + 33} width={CAS_W - 28} height={3} fill={mix(accent, BLACK, 0.25)} />
                  <text
                    x={cx0 + 24}
                    y={cy0 + 28.6}
                    fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                    fontSize="7.5"
                    fontWeight="800"
                    letterSpacing="2"
                    fill={alpha(WHITE, 0.95)}
                  >
                    {brandName.toUpperCase().slice(0, 14)}
                  </text>
                  <text
                    x={cx0 + CAS_W - 24}
                    y={cy0 + 28.6}
                    textAnchor="end"
                    fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                    fontSize="7"
                    fontWeight="700"
                    letterSpacing="1.5"
                    fill={alpha(WHITE, 0.95)}
                  >
                    C-60 · NORMAL
                  </text>
                  <text
                    x={cx0 + 22}
                    y={cy0 + 56}
                    fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                    fontSize="22"
                    fontWeight="900"
                    fill={labelInk}
                  >
                    {sideA ? "A" : "B"}
                  </text>
                  <line x1={cx0 + 46} y1={cy0 + 55} x2={cx0 + CAS_W - 24} y2={cy0 + 55} stroke={alpha([0, 0, 0], 0.18)} />
                  <text
                    x={cx0 + 50}
                    y={cy0 + 52}
                    fontFamily="'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Comic Sans MS', cursive"
                    fontSize="14"
                    fill={mix([30, 40, 110], paper, 0.05)}
                    textLength={Math.min(220, Math.max(40, tapeTitle.length * 8))}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {tapeTitle.slice(0, 32)}
                  </text>
                  <line x1={cx0 + 24} y1={cy0 + 120} x2={cx0 + CAS_W - 24} y2={cy0 + 120} stroke={alpha([0, 0, 0], 0.14)} />
                  <text
                    x={cx0 + CAS_W / 2}
                    y={cy0 + 127}
                    textAnchor="middle"
                    fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                    fontSize="5.5"
                    fontWeight="700"
                    letterSpacing="1.6"
                    fill={alpha([0, 0, 0], 0.5)}
                  >
                    HIGH OUTPUT · LOW NOISE · 120μs EQ
                  </text>
                  {/* clear window over the tape */}
                  <path d={winPath(CW_X, CW_Y, CW_W, CW_H, 14)} fill={alpha(WHITE, 0.06)} stroke={alpha(BLACK, 0.4)} />
                  <path d={`M${CW_X + 18} ${CW_Y + 4} L${CW_X + 46} ${CW_Y + 4} L${CW_X + 30} ${CW_Y + CW_H - 4} L${CW_X + 8} ${CW_Y + CW_H - 4} Z`} fill={alpha(WHITE, 0.07)} />
                  {[HUB_L, HUB_R].map((x) => (
                    <circle key={x} cx={x} cy={HUB_Y} r={R_FULL + 1} fill="none" stroke={alpha(WHITE, 0.06)} />
                  ))}
                </g>
              )}
            </svg>
          </div>
          {/* well walls */}
          <div style={{ ...face(DX + DW / 2, DY + DH, T / 2 - WELL_D / 2, DW, WELL_D, "rotateX(90deg)"), background: wallLit }} />
          <div style={{ ...face(DX + DW / 2, DY, T / 2 - WELL_D / 2, DW, WELL_D, "rotateX(-90deg)"), background: wallDark }} />
          <div style={{ ...face(DX, DY + DH / 2, T / 2 - WELL_D / 2, WELL_D, DH, "rotateY(90deg)"), background: wallLit }} />
          <div style={{ ...face(DX + DW, DY + DH / 2, T / 2 - WELL_D / 2, WELL_D, DH, "rotateY(-90deg)"), background: wallDark }} />

          {/* ---------------- front frame ---------------- */}
          <div
            style={{
              ...face(W / 2, H / 2, T / 2, W, H),
              background: `linear-gradient(180deg, rgba(255,255,255,.55) 0, rgba(255,255,255,0) 2px, rgba(0,0,0,0) calc(100% - 3px), rgba(0,0,0,.22) 100%), linear-gradient(90deg, rgba(0,0,0,.12) 0, rgba(0,0,0,0) 3px, rgba(0,0,0,0) calc(100% - 2px), rgba(255,255,255,.4) 100%), ${brushedH(frontC)}`,
              WebkitMaskImage: frontMask,
              maskImage: frontMask,
              pointerEvents: "none",
            }}
          >
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }} aria-hidden="true">
              <defs>
                <clipPath id={`${uid}cw`}>
                  <rect x={292} y={11} width={48} height={18} rx={2} />
                </clipPath>
              </defs>
              <text
                x={DX + 4}
                y={29}
                fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                fontSize="19"
                fontWeight="900"
                fontStyle="italic"
                letterSpacing="-0.5"
                fill={ink}
              >
                {brandName.slice(0, 10)}
              </text>
              <text
                x={DX + 4 + Math.min(10, brandName.length) * 13 + 8}
                y={28}
                fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                fontSize="6.5"
                fontWeight="700"
                letterSpacing="2.2"
                fill={inkSoft}
              >
                POCKET STEREO
              </text>
              {/* run indicator */}
              <circle cx={274} cy={20} r={3} fill={ledOn ? alpha(accent, 1) : alpha(BLACK, 0.35)} />
              {ledOn && <circle cx={274} cy={20} r={6} fill={alpha(accent, 0.35)} />}
              {/* tape counter */}
              <rect x={290} y={9} width={52} height={22} rx={3} fill={alpha(BLACK, 0.18)} />
              <rect x={292} y={11} width={48} height={18} rx={2} fill="#0F0F11" />
              <g clipPath={`url(#${uid}cw)`}>
                {[2, 1, 0].map((place, col) => (
                  <g
                    key={place}
                    ref={(el) => {
                      digits.current[place] = el;
                    }}
                  >
                    {Array.from({ length: 11 }, (_, n) => (
                      <text
                        key={n}
                        x={300 + col * 16}
                        y={25 + n * 16}
                        textAnchor="middle"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                        fontSize="13"
                        fontWeight="700"
                        fill="#F2F0EA"
                      >
                        {n % 10}
                      </text>
                    ))}
                  </g>
                ))}
                <rect x={292} y={11} width={48} height={18} fill="url(#none)" />
                <rect x={292} y={11} width={48} height={5} fill={alpha(BLACK, 0.45)} />
                <rect x={292} y={24} width={48} height={5} fill={alpha(BLACK, 0.45)} />
              </g>
              <line x1={308} y1={11} x2={308} y2={29} stroke="#2a2a2c" />
              <line x1={324} y1={11} x2={324} y2={29} stroke="#2a2a2c" />
            </svg>
          </div>
          {/* counter reset button (separate so it can be clicked) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Reset tape counter"
            onClick={resetCounter}
            onKeyDown={keyHandler(resetCounter)}
            style={{
              ...face(356, 20, T / 2 + (pressed === "reset" ? 0.3 : 1.2), 11, 11),
              borderRadius: "50%",
              cursor: "pointer",
              outline: "none",
              background: `radial-gradient(circle at 40% 35%, ${mix(keyC, WHITE, 0.3)}, ${keyC} 70%)`,
              boxShadow: `0 0 0 1.5px ${alpha(BLACK, 0.25)}`,
              transition: "transform 80ms",
            }}
          />

          {/* ---------------- cassette door ---------------- */}
          <div
            role="button"
            tabIndex={0}
            aria-label={open ? "Close door" : playing ? "Stop tape" : "Play tape"}
            aria-expanded={open}
            onClick={onDoor}
            onKeyDown={keyHandler(onDoor)}
            style={{
              ...P3D,
              left: DX,
              top: DY,
              width: DW,
              height: DH,
              cursor: "pointer",
              outline: "none",
              transformOrigin: "50% 100%",
              transform: `translateZ(${T / 2}px) rotateX(${open ? -DOOR_DEG : 0}deg)`,
              transition: open
                ? "transform 650ms cubic-bezier(.25,1.45,.45,1)"
                : "transform 260ms cubic-bezier(.5,0,.9,.6)",
            }}
          >
            {/* glass */}
            <div
              style={{
                ...ABS,
                left: WX,
                top: WY,
                width: WW,
                height: WH,
                borderRadius: 10,
                transform: `translateZ(${-DOOR_T / 2}px)`,
                background: `linear-gradient(118deg, rgba(255,255,255,0) 18%, rgba(255,255,255,.2) 24%, rgba(255,255,255,.05) 34%, rgba(255,255,255,0) 52%, rgba(255,255,255,.1) 70%, rgba(255,255,255,0) 76%), ${alpha(tint, 0.42)}`,
                boxShadow: `inset 0 0 0 1px ${alpha(BLACK, 0.35)}, inset 0 6px 14px ${alpha(BLACK, 0.25)}`,
              }}
            />
            {/* inner plate */}
            <div
              style={{
                ...ABS,
                left: 0,
                top: 0,
                width: DW,
                height: DH,
                borderRadius: 8,
                transform: `translateZ(${-DOOR_T}px) rotateY(180deg)`,
                backfaceVisibility: "hidden",
                background: doorInner,
                WebkitMaskImage: doorMask,
                maskImage: doorMask,
              }}
            />
            {/* edges */}
            <div style={{ ...face(DW / 2, 0, -DOOR_T / 2, DW, DOOR_T, "rotateX(90deg)"), background: mix(body, WHITE, 0.25) }} />
            <div style={{ ...face(0, DH / 2, -DOOR_T / 2, DOOR_T, DH, "rotateY(-90deg)"), background: mix(body, BLACK, 0.25) }} />
            <div style={{ ...face(DW, DH / 2, -DOOR_T / 2, DOOR_T, DH, "rotateY(90deg)"), background: mix(body, BLACK, 0.3) }} />
            {/* outer plate */}
            <div
              style={{
                ...ABS,
                left: 0,
                top: 0,
                width: DW,
                height: DH,
                borderRadius: 8,
                background: `linear-gradient(180deg, rgba(255,255,255,.5) 0, rgba(255,255,255,0) 2px), ${brushedH(doorC, 104)}`,
                WebkitMaskImage: doorMask,
                maskImage: doorMask,
                boxShadow: `inset 0 0 0 1px ${alpha(BLACK, 0.18)}`,
              }}
            >
              <svg width={DW} height={DH} viewBox={`0 0 ${DW} ${DH}`} style={{ display: "block" }} aria-hidden="true">
                {/* window bezel */}
                <rect
                  x={WX - 1.5}
                  y={WY - 1.5}
                  width={WW + 3}
                  height={WH + 3}
                  rx={11}
                  fill="none"
                  stroke={alpha(BLACK, 0.4)}
                  strokeWidth={1.2}
                />
                <rect
                  x={WX - 3.5}
                  y={WY - 3.5}
                  width={WW + 7}
                  height={WH + 7}
                  rx={13}
                  fill="none"
                  stroke={alpha(WHITE, 0.45)}
                  strokeWidth={1}
                />
                <text
                  x={WX}
                  y={21}
                  fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                  fontSize="12"
                  fontWeight="900"
                  letterSpacing="0.5"
                  fill={ink}
                >
                  {modelName.slice(0, 12)}
                </text>
                <text
                  x={WX + Math.min(12, modelName.length) * 8.5 + 8}
                  y={20}
                  fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                  fontSize="6"
                  fontWeight="700"
                  letterSpacing="1.8"
                  fill={inkSoft}
                >
                  STEREO CASSETTE PLAYER
                </text>
                {/* side / direction indicators */}
                <g fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" fontSize="7" fontWeight="800">
                  <path
                    d={`M${WX + WW - 52} 14 l7 4 l-7 4 z`}
                    fill={sideA && running ? alpha(accent, 1) : inkSoft}
                  />
                  <text x={WX + WW - 42} y={21} fill={sideA ? ink : inkSoft}>
                    A
                  </text>
                  <text x={WX + WW - 26} y={21} fill={!sideA ? ink : inkSoft}>
                    B
                  </text>
                  <path d={`M${WX + WW - 4} 14 l-7 4 l7 4 z`} fill={!sideA && running ? alpha(accent, 1) : inkSoft} />
                </g>
                {/* lower panel */}
                <rect x={WX} y={WY + WH + 14} width={WW} height={2.5} fill={alpha(accent, 0.95)} />
                <text
                  x={WX}
                  y={WY + WH + 32}
                  fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                  fontSize="7"
                  fontWeight="800"
                  letterSpacing="2"
                  fill={ink}
                >
                  {autoReverse ? "⇄ AUTO REVERSE" : "SINGLE SIDE"}
                </text>
                <text
                  x={WX}
                  y={WY + WH + 44}
                  fontFamily="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
                  fontSize="5.5"
                  fontWeight="700"
                  letterSpacing="1.6"
                  fill={inkSoft}
                >
                  METAL · CrO2 · NORMAL
                </text>
                {Array.from({ length: 5 }, (_, i) => (
                  <rect
                    key={i}
                    x={WX + WW - 120}
                    y={WY + WH + 25 + i * 4.5}
                    width={120}
                    height={1.6}
                    rx={0.8}
                    fill={alpha(BLACK, 0.16)}
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

export default PocketCassettePlayer;
