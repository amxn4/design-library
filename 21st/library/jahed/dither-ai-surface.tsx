"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* ============================================================================
   TYPES & THEME TOKENS
   ============================================================================ */

export type DitherMode = "wave" | "perimeter" | "outer-perimeter";
export type DitherState = "idle" | "listening" | "thinking" | "generating" | "completed";
export type DitherColorTheme = "auto" | "dark" | "light";
export type RGBStop = readonly [number, number, number];

const COMPONENT_TOKENS = {
  "--dither-ease-spring": "cubic-bezier(0.32, 1.24, 0.52, 1)",
  "--dither-ease-smooth": "cubic-bezier(0.22, 1, 0.36, 1)",
} as React.CSSProperties;

// Vivid neon spectrum for dark surfaces (with hot-white peak blending)
const DARK_SPECTRUM_PALETTE: ReadonlyArray<RGBStop> = [
  [40, 240, 165], // Mint Emerald
  [45, 228, 255], // Electric Cyan
  [72, 132, 255], // Vivid Blue
  [168, 88, 255], // Neon Violet
  [255, 62, 188], // Hot Magenta
  [255, 74, 72],  // Coral Red
  [255, 168, 46], // Warm Amber
];

// Deep saturated prism spectrum for light surfaces
const LIGHT_SPECTRUM_PALETTE: ReadonlyArray<RGBStop> = [
  [5, 150, 105],  // Emerald
  [2, 132, 199],  // Sky Blue
  [37, 99, 235],  // Royal Blue
  [124, 58, 237], // Violet
  [219, 39, 119], // Magenta Pink
  [225, 29, 72],  // Rose
  [217, 119, 6],  // Amber
];

/* ============================================================================
   ORDERED BAYER DITHERING & SDF MATH (ZERO-ALLOCATION HOT PATH)
   ============================================================================ */

function generateRawBayer(size: number): number[][] {
  if (size <= 1) return [[0]];
  const half = size >> 1;
  const sub = generateRawBayer(half);
  const out: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  for (let y = 0; y < half; y++) {
    for (let x = 0; x < half; x++) {
      const v = sub[y][x] * 4;
      out[y][x] = v;
      out[y][x + half] = v + 2;
      out[y + half][x] = v + 3;
      out[y + half][x + half] = v + 1;
    }
  }
  return out;
}

function buildNormalizedBayer(size: 4 | 8): Float32Array {
  const raw = generateRawBayer(size);
  const norm = size * size;
  const flat = new Float32Array(norm);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      flat[y * size + x] = (raw[y][x] + 0.5) / norm;
    }
  }
  return flat;
}

const BAYER_4 = buildNormalizedBayer(4);
const BAYER_8 = buildNormalizedBayer(8);

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (span === 0 || !Number.isFinite(x)) return 0;
  const t = clamp((x - edge0) / span, 0, 1);
  return t * t * (3 - 2 * t);
}

function sampleSpectrum(
  t: number,
  intensity: number,
  palette: ReadonlyArray<RGBStop>,
  isDark: boolean,
  out: [number, number, number]
): [number, number, number] {
  const n = palette.length || 1;
  const safeT = Number.isFinite(t) ? t : 0;
  const wrapped = ((safeT % 1) + 1) % 1;
  const scaled = wrapped * n;
  const idx = Math.floor(scaled);
  const i0 = ((idx % n) + n) % n;
  const i1 = (i0 + 1) % n;
  const f = scaled - idx;
  const u = f * f * (3 - 2 * f);

  const c0 = palette[i0];
  const c1 = palette[i1];
  const r = c0[0] + (c1[0] - c0[0]) * u;
  const g = c0[1] + (c1[1] - c0[1]) * u;
  const b = c0[2] + (c1[2] - c0[2]) * u;

  if (isDark) {
    const hot = smoothstep(0.56, 1.0, intensity) * 0.82;
    out[0] = Math.round(clamp(r + (255 - r) * hot, 0, 255));
    out[1] = Math.round(clamp(g + (255 - g) * hot, 0, 255));
    out[2] = Math.round(clamp(b + (255 - b) * hot, 0, 255));
  } else {
    const rich = smoothstep(0.62, 1.0, intensity) * 0.16;
    out[0] = Math.round(clamp(r * (1 - rich), 0, 255));
    out[1] = Math.round(clamp(g * (1 - rich), 0, 255));
    out[2] = Math.round(clamp(b * (1 - rich), 0, 255));
  }
  return out;
}

interface SDFProjection {
  sdf: number;
  s: number;
  perimeter: number;
  nx: number;
  ny: number;
}

/**
 * Exact Rounded-Rectangle Signed Distance Field + Continuous Clockwise
 * Perimeter Arc-Length Projection across all 4 edges & 4 circular corners.
 */
function roundedRectSDFAndArc(
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  out: SDFProjection
): SDFProjection {
  const hx = w * 0.5;
  const hy = h * 0.5;
  const r = Math.min(radius, hx, hy);
  const bx = Math.max(0, hx - r);
  const by = Math.max(0, hy - r);

  const px = x - hx;
  const py = y - hy;

  const ax = Math.abs(px);
  const ay = Math.abs(py);
  const qx = ax - bx;
  const qy = ay - by;

  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  const sdf = outDist + inDist - r;

  const lh = 2 * bx;
  const lv = 2 * by;
  const lc = 0.5 * Math.PI * r;
  const perimeter = Math.max(1, 2 * lh + 2 * lv + 4 * lc);

  let s = 0;
  let nx = 0;
  let ny = -1;

  if (px > bx && py < -by) {
    const dx = px - bx;
    const dy = py + by;
    const len = Math.hypot(dx, dy) || 1;
    nx = dx / len;
    ny = dy / len;
    s = lh + Math.atan2(dx, -dy) * r;
  } else if (px > bx && py >= by) {
    const dx = px - bx;
    const dy = py - by;
    const len = Math.hypot(dx, dy) || 1;
    nx = dx / len;
    ny = dy / len;
    s = lh + lc + lv + Math.atan2(dy, dx) * r;
  } else if (px < -bx && py > by) {
    const dx = px + bx;
    const dy = py - by;
    const len = Math.hypot(dx, dy) || 1;
    nx = dx / len;
    ny = dy / len;
    s = 2 * lh + 2 * lc + lv + Math.atan2(-dx, dy) * r;
  } else if (px < -bx && py <= -by) {
    const dx = px + bx;
    const dy = py + by;
    const len = Math.hypot(dx, dy) || 1;
    nx = dx / len;
    ny = dy / len;
    s = 2 * lh + 3 * lc + 2 * lv + Math.atan2(-dy, -dx) * r;
  } else {
    const dv = hy - ay;
    const dh = hx - ax;
    if (dv <= dh) {
      if (py <= 0) {
        s = clamp(px + bx, 0, lh);
        nx = 0;
        ny = -1;
      } else {
        s = lh + 2 * lc + lv + clamp(bx - px, 0, lh);
        nx = 0;
        ny = 1;
      }
    } else {
      if (px >= 0) {
        s = lh + lc + clamp(py + by, 0, lv);
        nx = 1;
        ny = 0;
      } else {
        s = 2 * lh + 3 * lc + lv + clamp(by - py, 0, lv);
        nx = -1;
        ny = 0;
      }
    }
  }

  out.sdf = sdf;
  out.s = s;
  out.perimeter = perimeter;
  out.nx = nx;
  out.ny = ny;
  return out;
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  const r = Math.min(radius, w * 0.5, h * 0.5);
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

/** Detects whether a host element sits on a dark surface (supports oklch, rgb, dark class). */
function detectDarkSurface(host: HTMLElement, probeCtx: CanvasRenderingContext2D | null): boolean {
  const docDark =
    typeof document !== "undefined" &&
    (document.documentElement.classList.contains("dark") || Boolean(host.closest(".dark")));

  if (probeCtx) {
    const bg = getComputedStyle(host).backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = bg;
      probeCtx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
      if (a > 20) {
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance < 0.5;
      }
    }
  }

  if (docDark) return true;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return true;
}

/* ============================================================================
   PARTICLE & ENGINE DATA STRUCTURES
   ============================================================================ */

interface LitCell {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  a: number;
  nx: number;
  ny: number;
}

interface FerroSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  r: number;
  g: number;
  b: number;
  size: number;
}

interface StreakParticle {
  type: "suck" | "burst";
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  delay: number;
  age: number;
  maxAge: number;
  accel: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  size: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  size: number;
  phase: number;
}

/* ============================================================================
   DITHER SURFACE COMPONENT
   ============================================================================ */

const ditherSurfaceVariants = cva(
  "relative isolate bg-card text-card-foreground border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_50px_-14px_rgba(0,0,0,0.45)] transition-colors select-none",
  {
    variants: {
      surface: {
        card: "rounded-[28px]",
        pill: "rounded-full",
        panel: "rounded-2xl",
        none: "",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  }
);

export interface DitherSurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof ditherSurfaceVariants> {
  /** Render onto child element via Radix Slot */
  asChild?: boolean;
  /** Field mode: 'wave' (voice wave), 'perimeter' (inner orbit), 'outer-perimeter' (exterior aura) */
  mode?: DitherMode;
  /** Animation lifecycle state */
  state?: DitherState;
  /** Orthogonal grid cell pitch in CSS px */
  pitch?: number;
  /** Crisp square pixel size in CSS px */
  dotSize?: number;
  /** Ordered Bayer matrix size (4 or 8) */
  bayerSize?: 4 | 8;
  /** Speed multiplier */
  speed?: number;
  /** Low-res bloom glow intensity (0..1) */
  glow?: number;
  /** Canvas overflow margin in px for unclipped embers and outer aura */
  overflowPad?: number;
  /** Enables cursor ferrofluid spire pull and sparks in 'wave' mode */
  interactive?: boolean;
  /** Duration of one clockwise perimeter lap in seconds */
  orbitPeriod?: number;
  /** Radial depth of the perimeter dither band in px */
  bandDepth?: number;
  /** Maximum rise of the bottom voice wave in px */
  waveHeight?: number;
  /** Initial phase offset */
  phaseOffset?: number;
  /** Normalized audio amplitude (0..1) or null for organic simulated speech */
  audioLevel?: number | null;
  /** Normalized external agitation/urgency (0..1) */
  agitation?: number;
  /** Optional element reference used as burst-in / suck-out origin */
  particleOriginRef?: React.RefObject<HTMLElement | null>;
  /** Color theme strategy */
  colorTheme?: DitherColorTheme;
  /** Custom RGB spectrum stops */
  palette?: ReadonlyArray<RGBStop>;
  /** ClassName applied to the inner content layer (above the dither canvas) */
  contentClassName?: string;
}

const DitherSurface = React.forwardRef<HTMLDivElement, DitherSurfaceProps>(
  (
    {
      className,
      contentClassName,
      surface,
      asChild = false,
      mode = "wave",
      state = "listening",
      pitch = 4,
      dotSize = 2.4,
      bayerSize = 8,
      speed = 1,
      glow = 0.6,
      overflowPad = 56,
      interactive = false,
      orbitPeriod = 2.7,
      bandDepth = 26,
      waveHeight = 54,
      phaseOffset = 0,
      audioLevel = null,
      agitation = 0,
      particleOriginRef,
      colorTheme = "auto",
      palette,
      style,
      children,
      ...props
    },
    forwardedRef
  ) => {
    const internalHostRef = React.useRef<HTMLDivElement | null>(null);

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        internalHostRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    // Keep latest props in a mutable ref so the rAF loop never restarts on prop updates
    const configRef = React.useRef({
      mode,
      state,
      pitch,
      dotSize,
      bayerSize,
      speed,
      glow,
      overflowPad,
      interactive,
      orbitPeriod,
      bandDepth,
      waveHeight,
      audioLevel,
      agitation,
      colorTheme,
      palette,
      asChild,
    });
    configRef.current = {
      mode,
      state,
      pitch,
      dotSize,
      bayerSize,
      speed,
      glow,
      overflowPad,
      interactive,
      orbitPeriod,
      bandDepth,
      waveHeight,
      audioLevel,
      agitation,
      colorTheme,
      palette,
      asChild,
    };

    const engineRef = React.useRef<{
      width: number;
      height: number;
      radius: number;
      dpr: number;
      glowScale: number;
      time: number;
      fieldGain: number;
      targetFieldGain: number;
      thinkingMix: number;
      simAudio: number;
      isDark: boolean;
      lastLitCells: LitCell[];
      ferroSparks: FerroSpark[];
      streakParticles: StreakParticle[];
      emberParticles: EmberParticle[];
      pointer: {
        active: boolean;
        x: number;
        y: number;
        sx: number;
        sy: number;
        vx: number;
        vy: number;
        hoverStrength: number;
      };
      triggerSuckOut: (tx: number, ty: number) => void;
      triggerBurstIn: (ox: number, oy: number) => void;
      triggerDissolve: () => void;
    } | null>(null);

    const prevStateRef = React.useRef<DitherState>(state);

    // Mount canvas, ResizeObserver, pointer interaction, theme detection & rAF renderer
    React.useEffect(() => {
      const host = internalHostRef.current;
      if (!host) return;

      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.position = "absolute";
      canvas.style.pointerEvents = "none";
      canvas.style.zIndex = configRef.current.asChild ? "0" : "1";

      const ctx = canvas.getContext("2d", { alpha: true });
      const glowCanvas = document.createElement("canvas");
      const gCtx = glowCanvas.getContext("2d", { alpha: true });
      const probeCanvas = document.createElement("canvas");
      probeCanvas.width = 1;
      probeCanvas.height = 1;
      const probeCtx = probeCanvas.getContext("2d", { willReadFrequently: true });

      if (!ctx || !gCtx) return;

      host.prepend(canvas);

      const initialGain =
        configRef.current.state === "idle" || configRef.current.state === "completed" ? 0 : 1;

      const engine = {
        width: 0,
        height: 0,
        radius: 24,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        glowScale: 0.14,
        time: phaseOffset,
        fieldGain: initialGain,
        targetFieldGain: initialGain,
        thinkingMix: configRef.current.state === "thinking" ? 1 : 0,
        simAudio: 0.58,
        isDark: true,
        lastLitCells: [] as LitCell[],
        ferroSparks: [] as FerroSpark[],
        streakParticles: [] as StreakParticle[],
        emberParticles: [] as EmberParticle[],
        pointer: {
          active: false,
          x: 0,
          y: 0,
          sx: 0,
          sy: 0,
          vx: 0,
          vy: 0,
          hoverStrength: 0,
        },
        triggerSuckOut(tx: number, ty: number) {
          const cells = engine.lastLitCells;
          if (!cells.length) return;
          const step = Math.max(1, Math.floor(cells.length / 150));
          const dot = configRef.current.dotSize;
          for (let i = 0; i < cells.length; i += step) {
            const c = cells[i];
            const dist = Math.hypot(tx - c.x, ty - c.y);
            engine.streakParticles.push({
              type: "suck",
              x: c.x,
              y: c.y,
              vx: (Math.random() - 0.5) * 36,
              vy: -16 - Math.random() * 24,
              tx,
              ty,
              delay: (dist / Math.max(1, engine.width)) * 0.14 + Math.random() * 0.08,
              age: 0,
              maxAge: 0.72 + Math.random() * 0.2,
              accel: 1280 + Math.random() * 720,
              r: c.r,
              g: c.g,
              b: c.b,
              alpha: Math.min(1, c.a * 1.15),
              size: dot,
            });
          }
          engine.fieldGain = Math.min(engine.fieldGain, 0.35);
        },
        triggerBurstIn(ox: number, oy: number) {
          const w = engine.width;
          const h = engine.height;
          if (!w || !h) return;
          const cfg = configRef.current;
          const pal =
            cfg.palette || (engine.isDark ? DARK_SPECTRUM_PALETTE : LIGHT_SPECTRUM_PALETTE);
          const rgbScratch: [number, number, number] = [0, 0, 0];
          engine.fieldGain = 0;

          for (let i = 0; i < 135; i++) {
            const u = 0.08 + Math.random() * 0.84;
            const targetX = u * w;
            const targetY = h - 3 - Math.random() * 26 * Math.sin(u * Math.PI);
            const dx = targetX - ox;
            const dy = targetY - oy;
            const speedScale = 2.6 + Math.random() * 1.9;
            const hue = u * 0.9 - engine.time * 0.18 + Math.random() * 0.08;
            const col = sampleSpectrum(
              hue,
              0.55 + Math.random() * 0.35,
              pal,
              engine.isDark,
              rgbScratch
            );

            engine.streakParticles.push({
              type: "burst",
              x: ox + (Math.random() - 0.5) * 10,
              y: oy + (Math.random() - 0.5) * 10,
              vx: dx * speedScale,
              vy: dy * speedScale + (Math.random() - 0.3) * 75,
              tx: targetX,
              ty: targetY,
              delay: Math.random() * 0.14,
              age: 0,
              maxAge: 0.62 + Math.random() * 0.22,
              accel: 0,
              r: col[0],
              g: col[1],
              b: col[2],
              alpha: 0.95,
              size: cfg.dotSize,
            });
          }
        },
        triggerDissolve() {
          const cells = engine.lastLitCells;
          if (!cells.length) return;
          const step = Math.max(1, Math.floor(cells.length / 260));
          const dot = configRef.current.dotSize;
          for (let i = 0; i < cells.length; i += step) {
            const c = cells[i];
            const tx = -c.ny;
            const ty = c.nx;
            const outSpeed = 14 + Math.random() * 34;
            const tanSpeed = 8 + Math.random() * 24;
            engine.emberParticles.push({
              x: c.x,
              y: c.y,
              vx: c.nx * outSpeed + tx * tanSpeed + (Math.random() - 0.5) * 16,
              vy: c.ny * outSpeed + ty * tanSpeed + 6 + Math.random() * 18,
              age: 0,
              maxAge: 0.68 + Math.random() * 0.72,
              r: c.r,
              g: c.g,
              b: c.b,
              alpha: Math.min(1, c.a * 1.12),
              size: dot * (0.85 + Math.random() * 0.35),
              phase: Math.random() * Math.PI * 2,
            });
          }
          engine.fieldGain = 0;
        },
      };

      engineRef.current = engine;

      const updateTheme = () => {
        const themeMode = configRef.current.colorTheme;
        if (themeMode === "dark") {
          engine.isDark = true;
        } else if (themeMode === "light") {
          engine.isDark = false;
        } else {
          engine.isDark = detectDarkSurface(host, probeCtx);
        }
      };

      const resize = () => {
        const rect = host.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        engine.width = rect.width;
        engine.height = rect.height;

        const cs = getComputedStyle(host);
        const parsedR = parseFloat(cs.borderTopLeftRadius) || 0;
        engine.radius = Math.min(parsedR, engine.width * 0.5, engine.height * 0.5);

        const pad = configRef.current.overflowPad;
        const totalW = engine.width + pad * 2;
        const totalH = engine.height + pad * 2;

        canvas.style.left = `${-pad}px`;
        canvas.style.top = `${-pad}px`;
        canvas.style.width = `${totalW}px`;
        canvas.style.height = `${totalH}px`;

        engine.dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(totalW * engine.dpr));
        canvas.height = Math.max(1, Math.round(totalH * engine.dpr));

        engine.glowScale = 0.14;
        glowCanvas.width = Math.max(16, Math.round(totalW * engine.glowScale));
        glowCanvas.height = Math.max(16, Math.round(totalH * engine.glowScale));

        updateTheme();
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      const themeObserver = new MutationObserver(updateTheme);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });

      const onPointerMove = (e: PointerEvent) => {
        if (!configRef.current.interactive) return;
        const rect = host.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        engine.pointer.vx = (x - engine.pointer.x) * 0.6 + engine.pointer.vx * 0.4;
        engine.pointer.vy = (y - engine.pointer.y) * 0.6 + engine.pointer.vy * 0.4;
        engine.pointer.x = x;
        engine.pointer.y = y;
        if (!engine.pointer.active) {
          engine.pointer.sx = x;
          engine.pointer.sy = y;
        }
        engine.pointer.active = true;
      };

      const onPointerLeave = () => {
        engine.pointer.active = false;
      };

      host.addEventListener("pointermove", onPointerMove);
      host.addEventListener("pointerleave", onPointerLeave);

      resize();

      const geoScratch: SDFProjection = { sdf: 0, s: 0, perimeter: 1, nx: 0, ny: 0 };
      const rgbScratch: [number, number, number] = [0, 0, 0];
      const drawCells: number[] = [];

      let running = true;
      let lastFrameTime = performance.now();
      let rafId = 0;

      const tick = (now: number) => {
        if (!running) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        const cfg = configRef.current;
        const W = engine.width;
        const H = engine.height;
        const R = engine.radius;

        if (W > 0 && H > 0) {
          updateTheme();

          const activePalette =
            cfg.palette || (engine.isDark ? DARK_SPECTRUM_PALETTE : LIGHT_SPECTRUM_PALETTE);
          engine.time += dt * cfg.speed;

          // 1. Update continuous envelope interpolation
          const hasBurst = engine.streakParticles.some(
            (p) => p.type === "burst" && p.age < 0.25
          );
          const gainRate =
            engine.targetFieldGain > engine.fieldGain ? (hasBurst ? 2.2 : 5.2) : 10.0;
          engine.fieldGain +=
            (engine.targetFieldGain - engine.fieldGain) * Math.min(1, dt * gainRate);

          const targetThink = cfg.state === "thinking" ? 1 : 0;
          engine.thinkingMix += (targetThink - engine.thinkingMix) * Math.min(1, dt * 5.5);

          // 2. Audio amplitude (external live mic or organic multi-harmonic speech envelope)
          if (cfg.audioLevel !== null && cfg.audioLevel !== undefined) {
            engine.simAudio += (clamp(cfg.audioLevel, 0, 1) - engine.simAudio) * Math.min(1, dt * 14);
          } else {
            const t = engine.time;
            const speech =
              0.52 +
              0.22 * Math.sin(t * 2.7) +
              0.16 * Math.sin(t * 6.3 + 1.1) * Math.cos(t * 1.9) +
              0.12 * Math.sin(t * 11.4 + 0.4);
            engine.simAudio += (clamp(speech, 0.28, 1.0) - engine.simAudio) * Math.min(1, dt * 6);
          }

          // 3. Cursor ferrofluid pull & swirling sparks
          const ptr = engine.pointer;
          const targetHover =
            cfg.interactive && ptr.active && cfg.state === "listening" && engine.fieldGain > 0.3
              ? 1
              : 0;
          ptr.hoverStrength += (targetHover - ptr.hoverStrength) * Math.min(1, dt * 7);
          ptr.sx += (ptr.x - ptr.sx) * Math.min(1, dt * 14);
          ptr.sy += (ptr.y - ptr.sy) * Math.min(1, dt * 14);
          ptr.vx *= Math.pow(0.05, dt);
          ptr.vy *= Math.pow(0.05, dt);

          if (ptr.hoverStrength > 0.25 && cfg.mode === "wave") {
            const spawnRate = 28 * ptr.hoverStrength;
            const toSpawn =
              Math.floor(spawnRate * dt) + (Math.random() < (spawnRate * dt) % 1 ? 1 : 0);
            for (let i = 0; i < toSpawn && engine.ferroSparks.length < 48; i++) {
              const spawnX = clamp(ptr.sx + (Math.random() - 0.5) * 58, 12, W - 12);
              const spawnY = H - 6 - Math.random() * 24;
              const u = spawnX / W;
              const hue =
                (u * 0.9 - engine.time * 0.16) * 0.4 +
                0.82 * 0.6 +
                (Math.random() - 0.5) * 0.08;
              const col = sampleSpectrum(
                hue,
                0.45 + Math.random() * 0.35,
                activePalette,
                engine.isDark,
                [0, 0, 0]
              );
              engine.ferroSparks.push({
                x: spawnX,
                y: spawnY,
                vx: (Math.random() - 0.5) * 45 + ptr.vx * 1.4,
                vy: -40 - Math.random() * 55,
                age: 0,
                maxAge: 0.48 + Math.random() * 0.45,
                r: col[0],
                g: col[1],
                b: col[2],
                size: cfg.dotSize,
              });
            }
          }

          for (let i = engine.ferroSparks.length - 1; i >= 0; i--) {
            const s = engine.ferroSparks[i];
            s.age += dt;
            if (s.age >= s.maxAge) {
              engine.ferroSparks.splice(i, 1);
              continue;
            }
            if (ptr.hoverStrength > 0.1) {
              const dx = ptr.sx - s.x;
              const dy = ptr.sy + 6 - s.y;
              const d = Math.hypot(dx, dy) + 14;
              const pull = (320 / d) * ptr.hoverStrength;
              s.vx += ((dx / d) * pull - (dy / d) * pull * 0.25) * dt * 22;
              s.vy += ((dy / d) * pull + (dx / d) * pull * 0.25) * dt * 22;
            } else {
              s.vy += 180 * dt;
            }
            s.vx *= Math.pow(0.18, dt);
            s.vy *= Math.pow(0.18, dt);
            s.x += s.vx * dt;
            s.y += s.vy * dt;
          }

          for (let i = engine.streakParticles.length - 1; i >= 0; i--) {
            const sp = engine.streakParticles[i];
            sp.age += dt;
            if (sp.age < sp.delay) continue;
            const activeAge = sp.age - sp.delay;

            if (sp.type === "suck") {
              const dx = sp.tx - sp.x;
              const dy = sp.ty - sp.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 10 || activeAge > sp.maxAge) {
                engine.streakParticles.splice(i, 1);
                continue;
              }
              sp.vx += (dx / dist) * sp.accel * dt;
              sp.vy += (dy / dist) * sp.accel * dt;
              sp.vx *= Math.pow(0.55, dt);
              sp.vy *= Math.pow(0.55, dt);
              sp.x += sp.vx * dt;
              sp.y += sp.vy * dt;
            } else {
              if (activeAge > sp.maxAge) {
                engine.streakParticles.splice(i, 1);
                continue;
              }
              sp.vx *= Math.pow(0.035, dt);
              sp.vy *= Math.pow(0.035, dt);
              sp.vy += (sp.ty - sp.y) * 5.0 * dt;
              sp.x += sp.vx * dt;
              sp.y += sp.vy * dt;
            }
          }

          for (let i = engine.emberParticles.length - 1; i >= 0; i--) {
            const ep = engine.emberParticles[i];
            ep.age += dt;
            if (ep.age >= ep.maxAge) {
              engine.emberParticles.splice(i, 1);
              continue;
            }
            ep.vx += Math.sin(engine.time * 4 + ep.phase) * 18 * dt;
            ep.vy += (24 + Math.cos(engine.time * 3.5 + ep.phase) * 14) * dt;
            ep.vx *= Math.pow(0.32, dt);
            ep.vy *= Math.pow(0.45, dt);
            ep.x += ep.vx * dt;
            ep.y += ep.vy * dt;
          }

          // 4. Render frame
          const pad = cfg.overflowPad;
          ctx.setTransform(engine.dpr, 0, 0, engine.dpr, 0, 0);
          ctx.clearRect(0, 0, W + pad * 2, H + pad * 2);

          gCtx.setTransform(1, 0, 0, 1, 0, 0);
          gCtx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);

          ctx.save();
          ctx.translate(pad, pad);

          engine.lastLitCells.length = 0;
          drawCells.length = 0;

          const pitchPx = Math.max(2, cfg.pitch);
          const dotPx = Math.max(1, cfg.dotSize);
          const halfDot = dotPx * 0.5;
          const bayer = cfg.bayerSize === 4 ? BAYER_4 : BAYER_8;
          const bSize = cfg.bayerSize;
          const bMask = bSize - 1;
          const gScale = engine.glowScale;
          const t = engine.time;
          const gain = engine.fieldGain;

          if (gain > 0.005) {
            if (cfg.mode === "wave") {
              const think = engine.thinkingMix;
              const amp = engine.simAudio;
              const scanU = 0.5 + 0.43 * Math.sin(t * 2.05);
              const cursorReach =
                ptr.hoverStrength > 0.01 ? clamp(H - ptr.sy + 24, 0, H) : 0;
              const maxReach = Math.min(H, Math.max(cfg.waveHeight * 1.45, cursorReach) + 12);
              const startRow = Math.max(0, Math.floor((H - maxReach) / pitchPx));
              const endRow = Math.ceil(H / pitchPx);
              const cols = Math.ceil(W / pitchPx);

              for (let gy = startRow; gy < endRow; gy++) {
                const y = gy * pitchPx + pitchPx * 0.5;
                const dy = H - y;
                if (dy < 0) continue;

                for (let gx = 0; gx < cols; gx++) {
                  const x = gx * pitchPx + pitchPx * 0.5;
                  const geo = roundedRectSDFAndArc(x, y, W, H, R, geoScratch);
                  if (geo.sdf > -1.0) continue;

                  const u = x / W;
                  const edgeWin = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 1.1);

                  const h1 = Math.sin(u * 6.2 - t * 2.1) * 0.5 + 0.5;
                  const h2 = Math.sin(u * 10.8 + t * 3.0 + 1.3) * 0.5 + 0.5;
                  const h3 = Math.sin(u * 17.4 - t * 4.2 + 2.5) * 0.5 + 0.5;
                  const organic = h1 * 0.5 + h2 * 0.32 + h3 * 0.18;
                  let listenH =
                    (12 + (cfg.waveHeight - 12) * amp * (0.42 + 0.58 * organic)) * edgeWin;

                  let cursorBoost = 0;
                  if (ptr.hoverStrength > 0.01 && think < 0.9) {
                    const lagDx = x - ptr.sx - ptr.vx * 0.16 * (dy / 45);
                    const spireW = 28 + 18 * (1 - clamp(dy / 75, 0, 1));
                    const gauss = Math.exp(-(lagDx * lagDx) / (2 * spireW * spireW));
                    const lift = clamp(H - ptr.sy, 14, H * 0.82);
                    cursorBoost = gauss * lift * 0.88 * ptr.hoverStrength * (1 - think);
                    listenH += cursorBoost;
                  }

                  const dScan = u - scanU;
                  const packet = Math.exp(-(dScan * dScan) / (2 * 0.125 * 0.125));
                  const wakeRipple = 0.5 + 0.5 * Math.sin(u * 26 - t * 5.5);
                  const thinkH =
                    (6 + 22 * packet + 5 * wakeRipple * edgeWin) *
                    (0.35 + 0.65 * Math.max(0, Math.sin(u * Math.PI)));

                  const localH = listenH * (1 - think) + thinkH * think;
                  if (dy > localH + 2) continue;

                  const rawIntensity = clamp(1 - dy / Math.max(1, localH), 0, 1);
                  const intensity = Math.pow(rawIntensity, 1.12) * gain;

                  const threshold = bayer[(gy & bMask) * bSize + (gx & bMask)];
                  const alpha = smoothstep(threshold - 0.055, threshold + 0.085, intensity);
                  if (alpha <= 0.02) continue;

                  const hueShift =
                    cursorBoost > 8 ? (dy / Math.max(1, localH)) * 0.18 : 0;
                  const hue =
                    u * 0.92 - t * 0.16 + Math.sin(u * 4 + t * 0.8) * 0.05 + hueShift;
                  const rgb = sampleSpectrum(
                    hue,
                    intensity,
                    activePalette,
                    engine.isDark,
                    rgbScratch
                  );

                  drawCells.push(x, y, rgb[0], rgb[1], rgb[2], alpha);
                  engine.lastLitCells.push({
                    x,
                    y,
                    r: rgb[0],
                    g: rgb[1],
                    b: rgb[2],
                    a: alpha,
                    nx: 0,
                    ny: -1,
                  });

                  if (cfg.glow > 0.01 && ((gx + gy) & 1) === 0) {
                    const gAlpha = clamp(alpha * intensity * 0.45, 0, 1);
                    gCtx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${gAlpha.toFixed(3)})`;
                    gCtx.fillRect(
                      (x + pad) * gScale - 1.6,
                      (y + pad) * gScale - 1.6,
                      3.4,
                      3.4
                    );
                  }
                }
              }

              if (cfg.glow > 0.01 && drawCells.length) {
                ctx.save();
                traceRoundedRect(ctx, 0.5, 0.5, W - 1, H - 1, Math.max(0, R - 0.5));
                ctx.clip();
                ctx.globalCompositeOperation = engine.isDark ? "lighter" : "source-over";
                ctx.globalAlpha = cfg.glow * (engine.isDark ? 0.72 : 0.25);
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(glowCanvas, -pad, -pad, W + pad * 2, H + pad * 2);
                ctx.restore();
              }
            } else {
              const isOuter = cfg.mode === "outer-perimeter";
              const effectiveDepth = cfg.bandDepth * (1 - clamp(cfg.agitation, 0, 1) * 0.35);
              const orbitProgress = ((t / Math.max(0.2, cfg.orbitPeriod)) % 1 + 1) % 1;

              const margin = isOuter ? Math.ceil(effectiveDepth + 8) : 0;
              const gxMin = Math.floor(-margin / pitchPx);
              const gxMax = Math.ceil((W + margin) / pitchPx);
              const gyMin = Math.floor(-margin / pitchPx);
              const gyMax = Math.ceil((H + margin) / pitchPx);

              const skipInnerX0 = effectiveDepth + 6;
              const skipInnerX1 = W - effectiveDepth - 6;
              const skipInnerY0 = effectiveDepth + 6;
              const skipInnerY1 = H - effectiveDepth - 6;

              for (let gy = gyMin; gy <= gyMax; gy++) {
                const y = gy * pitchPx + pitchPx * 0.5;
                for (let gx = gxMin; gx <= gxMax; gx++) {
                  const x = gx * pitchPx + pitchPx * 0.5;

                  if (
                    !isOuter &&
                    x > skipInnerX0 &&
                    x < skipInnerX1 &&
                    y > skipInnerY0 &&
                    y < skipInnerY1
                  ) {
                    continue;
                  }

                  const geo = roundedRectSDFAndArc(x, y, W, H, R, geoScratch);
                  const distFromBorder = isOuter ? geo.sdf : -geo.sdf;

                  if (isOuter) {
                    if (distFromBorder < 1.5 || distFromBorder > effectiveDepth) continue;
                  } else {
                    if (distFromBorder < 1.0 || distFromBorder > effectiveDepth) continue;
                  }

                  const sNorm = geo.s / geo.perimeter;
                  let lag = (orbitProgress - sNorm) % 1;
                  if (lag < 0) lag += 1;

                  let envelope = 0;
                  if (lag > 0.82) {
                    const ahead = 1 - lag;
                    envelope = Math.exp(-(ahead * ahead) / (2 * 0.048 * 0.048));
                  } else {
                    envelope = Math.exp(-(lag * lag) / (2 * 0.195 * 0.195));
                  }

                  if (isOuter) {
                    const lag2 = ((orbitProgress + 0.52 - sNorm) % 1 + 1) % 1;
                    const d2 = Math.min(lag2, 1 - lag2);
                    envelope = Math.max(envelope, 0.72 * Math.exp(-(d2 * d2) / (2 * 0.16 * 0.16)));
                  }

                  const ripple = 0.84 + 0.16 * Math.sin(sNorm * Math.PI * 10 - t * 4.2);
                  const localThickness = Math.max(3, effectiveDepth * envelope * ripple);
                  if (distFromBorder > localThickness) continue;

                  const rawIntensity = clamp(
                    (1 - distFromBorder / localThickness) * (0.28 + 0.72 * envelope),
                    0,
                    1
                  );
                  const intensity = Math.pow(rawIntensity, 1.08) * gain;

                  const threshold =
                    bayer[((gy & bMask) + bSize) % bSize * bSize + ((gx & bMask) + bSize) % bSize];
                  const alpha = smoothstep(threshold - 0.055, threshold + 0.085, intensity);
                  if (alpha <= 0.02) continue;

                  const hue =
                    sNorm * 1.15 -
                    t * 0.22 +
                    clamp(cfg.agitation, 0, 1) * 0.15 * Math.sin(t * 14);
                  const rgb = sampleSpectrum(
                    hue,
                    intensity,
                    activePalette,
                    engine.isDark,
                    rgbScratch
                  );

                  drawCells.push(x, y, rgb[0], rgb[1], rgb[2], alpha);
                  engine.lastLitCells.push({
                    x,
                    y,
                    r: rgb[0],
                    g: rgb[1],
                    b: rgb[2],
                    a: alpha,
                    nx: geo.nx,
                    ny: geo.ny,
                  });

                  if (cfg.glow > 0.01 && ((gx + gy) & 1) === 0) {
                    const gAlpha = clamp(alpha * intensity * 0.48, 0, 1);
                    gCtx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${gAlpha.toFixed(3)})`;
                    gCtx.fillRect(
                      (x + pad) * gScale - 1.6,
                      (y + pad) * gScale - 1.6,
                      3.4,
                      3.4
                    );
                  }
                }
              }

              if (cfg.glow > 0.01 && drawCells.length) {
                ctx.save();
                if (!isOuter) {
                  traceRoundedRect(ctx, 0.5, 0.5, W - 1, H - 1, Math.max(0, R - 0.5));
                  ctx.clip();
                }
                ctx.globalCompositeOperation = engine.isDark ? "lighter" : "source-over";
                ctx.globalAlpha =
                  cfg.glow * (engine.isDark ? (isOuter ? 0.55 : 0.75) : isOuter ? 0.22 : 0.28);
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(glowCanvas, -pad, -pad, W + pad * 2, H + pad * 2);
                ctx.restore();
              }
            }

            // Crisp orthogonal pixel grid squares
            for (let i = 0; i < drawCells.length; i += 6) {
              const r = drawCells[i + 2];
              const g = drawCells[i + 3];
              const b = drawCells[i + 4];
              const a = clamp(drawCells[i + 5], 0, 1);
              ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
              ctx.fillRect(drawCells[i] - halfDot, drawCells[i + 1] - halfDot, dotPx, dotPx);
            }
          }

          // 5. Internal clipped particles (ferrofluid sparks + burst/suck streaks)
          if (engine.ferroSparks.length || engine.streakParticles.length) {
            ctx.save();
            traceRoundedRect(ctx, 0.5, 0.5, W - 1, H - 1, Math.max(0, R - 0.5));
            ctx.clip();

            for (let i = 0; i < engine.ferroSparks.length; i++) {
              const s = engine.ferroSparks[i];
              const life = s.age / s.maxAge;
              const a = clamp(Math.sin(life * Math.PI) * 0.95, 0, 1);
              if (a <= 0.02) continue;
              ctx.fillStyle = `rgba(${s.r},${s.g},${s.b},${a.toFixed(3)})`;
              ctx.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
            }

            ctx.lineCap = "round";
            for (let i = 0; i < engine.streakParticles.length; i++) {
              const sp = engine.streakParticles[i];
              if (sp.age < sp.delay) continue;
              const activeAge = sp.age - sp.delay;
              const life = clamp(activeAge / sp.maxAge, 0, 1);
              const fade =
                sp.type === "burst"
                  ? Math.sin(Math.min(1, life * 1.15) * Math.PI)
                  : 1 - life * 0.65;
              const a = clamp(sp.alpha * fade, 0, 1);
              if (a <= 0.02) continue;

              const tailX = sp.x - sp.vx * 0.048;
              const tailY = sp.y - sp.vy * 0.048;
              const grad = ctx.createLinearGradient(sp.x, sp.y, tailX, tailY);
              grad.addColorStop(0, `rgba(${sp.r},${sp.g},${sp.b},${a.toFixed(3)})`);
              grad.addColorStop(1, `rgba(${sp.r},${sp.g},${sp.b},0)`);

              ctx.strokeStyle = grad;
              ctx.lineWidth = Math.max(1.2, sp.size * 0.65);
              ctx.beginPath();
              ctx.moveTo(sp.x, sp.y);
              ctx.lineTo(tailX, tailY);
              ctx.stroke();

              const hr = Math.min(255, sp.r + 50);
              const hg = Math.min(255, sp.g + 50);
              const hb = Math.min(255, sp.b + 50);
              ctx.fillStyle = `rgba(${hr},${hg},${hb},${a.toFixed(3)})`;
              ctx.fillRect(sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
            }

            ctx.restore();
          }

          // 6. Unclipped ember dissolution particles (Completed state)
          for (let i = 0; i < engine.emberParticles.length; i++) {
            const ep = engine.emberParticles[i];
            const life = ep.age / ep.maxAge;
            const twinkle = 0.78 + 0.22 * Math.sin(ep.age * 24 + ep.phase);
            const a = clamp(ep.alpha * Math.pow(Math.max(0, 1 - life), 1.45) * twinkle, 0, 1);
            if (a <= 0.015) continue;
            ctx.fillStyle = `rgba(${ep.r},${ep.g},${ep.b},${a.toFixed(3)})`;
            ctx.fillRect(ep.x - ep.size * 0.5, ep.y - ep.size * 0.5, ep.size, ep.size);
          }

          ctx.restore();
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        running = false;
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        themeObserver.disconnect();
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
        canvas.remove();
        engineRef.current = null;
      };
    }, [phaseOffset]);

    // Handle declarative state transitions (suck-out, burst-in, ember dissolve)
    React.useEffect(() => {
      const prev = prevStateRef.current;
      prevStateRef.current = state;
      const engine = engineRef.current;
      const host = internalHostRef.current;
      if (!engine || !host || prev === state) return;

      const getOrigin = () => {
        const originEl = particleOriginRef?.current;
        if (originEl) {
          const hr = host.getBoundingClientRect();
          const ar = originEl.getBoundingClientRect();
          return {
            x: ar.left - hr.left + ar.width * 0.5,
            y: ar.top - hr.top + ar.height * 0.5,
          };
        }
        return { x: engine.width - 42, y: engine.height - 36 };
      };

      if (mode === "wave") {
        const origin = getOrigin();
        if (state === "idle") {
          engine.triggerSuckOut(origin.x, origin.y);
          engine.targetFieldGain = 0;
        } else if (state === "listening" || state === "thinking") {
          if (prev === "idle") {
            engine.triggerBurstIn(origin.x, origin.y);
          }
          engine.targetFieldGain = 1;
        }
      } else {
        if (state === "completed" || state === "idle") {
          if (prev === "generating") {
            engine.triggerDissolve();
          }
          engine.targetFieldGain = 0;
        } else {
          engine.emberParticles.length = 0;
          engine.targetFieldGain = 1;
        }
      }
    }, [state, mode, particleOriginRef]);

    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={setRefs}
        className={cn(ditherSurfaceVariants({ surface }), className)}
        style={{ ...COMPONENT_TOKENS, ...style }}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <div className={cn("relative z-10 h-full w-full", contentClassName)}>
            {children}
          </div>
        )}
      </Comp>
    );
  }
);
DitherSurface.displayName = "DitherSurface";

/* ============================================================================
   COMPANION PRIMITIVE: GOOEY METABALL ACTION CLUSTER
   ============================================================================ */

export interface DitherGooeyClusterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Expands secondary action out of the primary pill with a liquid metaball bridge */
  expanded: boolean;
  /** Compact size variant */
  size?: "sm" | "md";
  /** Icon rendered inside the primary toggle button */
  primaryIcon: React.ReactNode;
  /** Icon rendered inside the secondary satellite button */
  secondaryIcon?: React.ReactNode;
  /** Click handler for primary button */
  onPrimaryClick?: () => void;
  /** Click handler for secondary satellite button */
  onSecondaryClick?: () => void;
  /** Accessible label for primary button */
  primaryLabel?: string;
  /** Accessible label for secondary button */
  secondaryLabel?: string;
  /** Ref forwarded to the primary button (useful as particleOriginRef) */
  primaryButtonRef?: React.Ref<HTMLButtonElement>;
}

const DitherGooeyCluster = React.forwardRef<HTMLDivElement, DitherGooeyClusterProps>(
  (
    {
      className,
      expanded,
      size = "md",
      primaryIcon,
      secondaryIcon,
      onPrimaryClick,
      onSecondaryClick,
      primaryLabel = "Toggle action",
      secondaryLabel = "Secondary action",
      primaryButtonRef,
      style,
      ...props
    },
    ref
  ) => {
    const rawId = React.useId();
    const filterId = `dither-goo-${rawId.replace(/:/g, "")}`;

    const dim = size === "sm" ? 40 : 44;
    const width = size === "sm" ? 92 : 102;
    const shift = size === "sm" ? -50 : -56;

    return (
      <div
        ref={ref}
        className={cn("relative inline-block shrink-0", className)}
        style={{ width, height: dim, ...COMPONENT_TOKENS, ...style }}
        {...props}
      >
        {/* Scoped SVG Gooey Metaball Filter */}
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter id={filterId} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="goo"
              />
            </filter>
          </defs>
        </svg>

        {/* Filtered Opaque Backdrop Layer (creates the liquid bridge) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3.5"
          style={{ filter: `url(#${filterId})` }}
        >
          <div
            className="bg-secondary absolute top-3.5 right-3.5 rounded-full transition-transform duration-300"
            style={{
              width: dim,
              height: dim,
              transitionTimingFunction: "var(--dither-ease-spring)",
              transform: expanded ? `translateX(${shift}px)` : "translateX(0px)",
            }}
          />
          <div
            className="bg-secondary absolute top-3.5 right-3.5 rounded-full"
            style={{ width: dim, height: dim }}
          />
        </div>

        {/* Crisp Unfiltered Icon Buttons */}
        <div className="relative z-10 h-full w-full">
          {secondaryIcon && (
            <button
              type="button"
              aria-label={secondaryLabel}
              onClick={onSecondaryClick}
              className={cn(
                "text-secondary-foreground hover:text-foreground absolute top-0 right-0 grid place-items-center rounded-full bg-transparent transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                expanded ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
              )}
              style={{
                width: dim,
                height: dim,
                transitionTimingFunction: "var(--dither-ease-spring)",
                transform: expanded
                  ? `translateX(${shift}px) scale(1)`
                  : "translateX(0px) scale(0.6)",
              }}
            >
              {secondaryIcon}
            </button>
          )}
          <button
            ref={primaryButtonRef}
            type="button"
            aria-label={primaryLabel}
            onClick={onPrimaryClick}
            className="text-secondary-foreground hover:text-foreground absolute top-0 right-0 grid place-items-center rounded-full bg-transparent transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ width: dim, height: dim }}
          >
            {primaryIcon}
          </button>
        </div>
      </div>
    );
  }
);
DitherGooeyCluster.displayName = "DitherGooeyCluster";

/* ============================================================================
   COMPANION PRIMITIVE: SHIMMERING STATUS TEXT
   ============================================================================ */

export interface DitherShimmerTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
}

const DitherShimmerText = React.forwardRef<HTMLSpanElement, DitherShimmerTextProps>(
  ({ className, active = true, style, children, ...props }, ref) => {
    const uid = React.useId().replace(/:/g, "");
    const animName = `dither-shimmer-${uid}`;

    return (
      <>
        {active && (
          <style>{`
            @keyframes ${animName} {
              0% { background-position: 140% 0; }
              100% { background-position: -100% 0; }
            }
          `}</style>
        )}
        <span
          ref={ref}
          className={cn(
            "inline-block transition-all duration-300",
            active
              ? "bg-clip-text text-transparent"
              : "text-foreground/85",
            className
          )}
          style={
            active
              ? {
                  backgroundImage:
                    "linear-gradient(110deg, color-mix(in oklab, currentColor 38%, transparent) 32%, var(--foreground) 50%, color-mix(in oklab, currentColor 38%, transparent) 68%)",
                  backgroundSize: "240% 100%",
                  color: "transparent",
                  WebkitBackgroundClip: "text",
                  animation: `${animName} 2.1s linear infinite`,
                  ...style,
                }
              : style
          }
          {...props}
        >
          {children}
        </span>
      </>
    );
  }
);
DitherShimmerText.displayName = "DitherShimmerText";

export { DitherSurface, DitherGooeyCluster, DitherShimmerText, ditherSurfaceVariants };