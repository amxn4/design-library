"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

// --------------------------------------------------------------------------
// Public Types
// --------------------------------------------------------------------------

export type LiquidGlassMode = "auto" | "refract" | "frost";
export type GlassMaterial = "clear" | "regular";
export type GlassAppearance = "auto" | "light" | "dark";
export type GlassMotion = "full" | "reduced" | "none";
export type GlassCornerShape = "squircle" | "round" | "auto";
export type GlassEngine = "chromium" | "webkit" | "gecko";

export interface LiquidGlassOptions {
  /** Optical fill preset. "clear" = pure smoothed refraction, "regular" = frosted. Default "clear". */
  material?: GlassMaterial;
  /** Light/dark calibration; "auto" syncs live with shadcn `.dark` theme class. Default "auto". */
  appearance?: GlassAppearance;
  /** Rim refraction pull in px. Default 18 for toast surface, 10 for close bead. */
  refraction?: number;
  /** Curved optical bezel width in px. Default min(26, shortSide / 2). */
  bezel?: number;
  /** Internal smoothing blur (px) inside the SVG refraction filter. Default 3. */
  blur?: number;
  /** Fallback saturation when frosting on non-Chromium engines. Default 1.35. */
  saturation?: number;
  /** Fallback brightness when frosting on non-Chromium engines. Default 1.06. */
  brightness?: number;
  /** Chromatic R/G/B split at the rim (0–1). Default 0.14. */
  dispersion?: number;
  /** Frost fallback blur (px) on Safari/Firefox. Default 12. */
  fallbackBlur?: number;
  /** "auto" uses SVG displacement refraction on Chromium and optical frost elsewhere. */
  mode?: LiquidGlassMode;
  /** Optional pigment hex (#rrggbb) tinting transmitted light and rim highlights. */
  tint?: string;
  /** Body tint veil opacity (0–0.85). Default 0.36 in light mode, 0.46 in dark mode. */
  tintStrength?: number;
  /** Corner geometry: Lissé G2 squircle, circular round, or CSS-feature auto. Default "squircle". */
  cornerShape?: GlassCornerShape;
  /** Enable whole-toast spring press/drag physics and click-only caustic glow. Default true. */
  interactive?: boolean;
  /** Motion level; "full" respects prefers-reduced-motion. Default "full". */
  motion?: GlassMotion;
}

export interface LiquidGlassToastProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    LiquidGlassOptions,
    Omit<VariantProps<typeof liquidGlassToastVariants>, "material"> {
  /** Primary notification heading (rendered at 16px, 380 weight). */
  title: React.ReactNode;
  /** Secondary metadata line (rendered at 15px, muted-foreground, 2px below title). */
  description?: React.ReactNode;
  /** Label for the full-bleed 81×76 right-hand action zone. */
  actionLabel?: React.ReactNode;
  /** Callback fired when the 81×76 action button is activated. */
  onAction?: () => void;
  /** Callback fired when the external top-right close button or countdown completes. */
  onDismiss?: () => void;
  /** Auto-dismiss countdown duration in ms (0 disables auto-dismiss). Default 8000. */
  duration?: number;
  /** Pause the circular SVG countdown ring (e.g. while stack is hovered). */
  paused?: boolean;
  /** Show the external 28×28 touch-target (24×24 visual, offset 4) close button. Default true. */
  showCloseButton?: boolean;
  /** Render the root wrapper via Radix Slot. */
  asChild?: boolean;
}

export interface LiquidGlassToastItem {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actionLabel?: React.ReactNode;
  onAction?: () => void;
  duration?: number;
  tint?: string;
}

export interface LiquidGlassToastStackProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">,
    LiquidGlassOptions {
  /** Ordered array of toasts (index 0 = front-most active toast). */
  toasts: LiquidGlassToastItem[];
  /** Called when a toast is dismissed manually or via timer completion. */
  onDismiss?: (id: string) => void;
  /** Vertical peek step in px between stacked background toasts. Default 14. */
  stackOffset?: number;
  /** Maximum visible stacked surfaces. Default 3. */
  maxVisible?: number;
  /** Default auto-dismiss duration in ms for items without an explicit duration. Default 8000. */
  defaultDuration?: number;
}

// --------------------------------------------------------------------------
// Local Tokens & Variants
// --------------------------------------------------------------------------

const COMPONENT_THEME = {
  "--ease-spring": "cubic-bezier(0.22, 1, 0.36, 1)",
  "--lg-shadow-light":
    "0 1px 2px rgb(0 0 0 / 0.05), 0 12px 28px -8px rgb(0 0 0 / 0.16), 0 24px 48px -16px rgb(0 0 0 / 0.12)",
  "--lg-shadow-dark":
    "0 1px 2px rgb(0 0 0 / 0.32), 0 16px 34px -8px rgb(0 0 0 / 0.56), 0 28px 56px -16px rgb(0 0 0 / 0.48)",
} as React.CSSProperties;

const liquidGlassToastVariants = cva(
  [
    "group/toast relative isolate select-none text-foreground",
    "w-[420px] max-w-[calc(100vw-2rem)] min-h-[76px] rounded-[22px]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  ].join(" "),
  {
    variants: {
      material: {
        clear: "",
        regular: "",
      },
    },
    defaultVariants: {
      material: "clear",
    },
  }
);

// --------------------------------------------------------------------------
// Environment & Theme Detection
// --------------------------------------------------------------------------

const SVG_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

let cachedEngine: GlassEngine | null = null;

export function detectEngine(): GlassEngine {
  if (cachedEngine) return cachedEngine;
  if (typeof navigator === "undefined") return "webkit";
  const ua = navigator.userAgent;
  if (/Firefox\//.test(ua)) {
    cachedEngine = "gecko";
    return cachedEngine;
  }
  const brands = (
    navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }
  ).userAgentData?.brands;
  if (brands && brands.length > 0) {
    const isChromium = brands.some((b) =>
      /Chromium|Google Chrome|Microsoft Edge/i.test(b.brand)
    );
    cachedEngine = isChromium ? "chromium" : "webkit";
    return cachedEngine;
  }
  const isChromium =
    /(Chrome|Chromium|Edg|SamsungBrowser)\/\d+/.test(ua) && !/Firefox\//.test(ua);
  cachedEngine = isChromium ? "chromium" : "webkit";
  return cachedEngine;
}

function useResolvedAppearance(appearance: GlassAppearance = "auto"): "light" | "dark" {
  const [systemDark, setSystemDark] = React.useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  React.useEffect(() => {
    if (appearance !== "auto" || typeof document === "undefined") return;
    const root = document.documentElement;
    const sync = () => setSystemDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, [appearance]);

  if (appearance === "light" || appearance === "dark") return appearance;
  return systemDark ? "dark" : "light";
}

function resolveCornerShape(shape: GlassCornerShape = "squircle"): "squircle" | "round" {
  if (shape === "squircle" || shape === "round") return shape;
  if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
    if (CSS.supports("corner-shape", "squircle")) return "squircle";
  }
  return detectEngine() === "webkit" ? "round" : "squircle";
}

// --------------------------------------------------------------------------
// Analytical Springs & Rubber-Band Physics
// --------------------------------------------------------------------------

interface SpringOptions {
  duration: number;
  bounce: number;
}

const SPRINGS = {
  press: { duration: 0.22, bounce: 0.18 },
  release: { duration: 0.48, bounce: 0.36 },
  glow: { duration: 0.36, bounce: 0 },
  track: { duration: 0.16, bounce: 0 },
} as const satisfies Record<string, SpringOptions>;

class Spring {
  value: number;
  velocity = 0;
  target: number;
  private stiffness = 0;
  private damping = 0;

  constructor(value: number, options: SpringOptions) {
    this.value = value;
    this.target = value;
    this.configure(options);
  }

  configure({ duration, bounce }: SpringOptions): this {
    const omega = (2 * Math.PI) / duration;
    this.stiffness = omega * omega;
    this.damping =
      bounce >= 0
        ? (4 * Math.PI * (1 - bounce)) / duration
        : (4 * Math.PI) / (duration * (1 + bounce));
    return this;
  }

  get settled(): boolean {
    return this.value === this.target && this.velocity === 0;
  }

  step(dt: number): this {
    if (this.settled || !(dt > 0)) return this;
    const clampedDt = Math.min(dt, 0.064);
    const omega = Math.sqrt(this.stiffness);
    const zeta = this.damping / (2 * omega);
    const x0 = this.value - this.target;
    const v0 = this.velocity;
    let x: number;
    let v: number;

    if (zeta < 1) {
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * omega * clampedDt);
      const a = x0;
      const b = (v0 + zeta * omega * x0) / wd;
      const cos = Math.cos(wd * clampedDt);
      const sin = Math.sin(wd * clampedDt);
      x = decay * (a * cos + b * sin);
      v = decay * ((b * wd - zeta * omega * a) * cos - (a * wd + zeta * omega * b) * sin);
    } else if (zeta === 1) {
      const decay = Math.exp(-omega * clampedDt);
      const b = v0 + omega * x0;
      x = decay * (x0 + b * clampedDt);
      v = decay * (b - omega * (x0 + b * clampedDt));
    } else {
      const root = omega * Math.sqrt(zeta * zeta - 1);
      const r1 = -zeta * omega + root;
      const r2 = -zeta * omega - root;
      const c2 = (v0 - r1 * x0) / (r2 - r1);
      const c1 = x0 - c2;
      const e1 = Math.exp(r1 * clampedDt);
      const e2 = Math.exp(r2 * clampedDt);
      x = c1 * e1 + c2 * e2;
      v = c1 * r1 * e1 + c2 * r2 * e2;
    }

    const scale = Math.max(1, Math.abs(this.target), Math.abs(x0));
    if (Math.abs(x) < 1e-4 * scale && Math.abs(v) < 1e-3 * scale) {
      this.value = this.target;
      this.velocity = 0;
    } else {
      this.value = this.target + x;
      this.velocity = v;
    }
    return this;
  }
}

function rubberBand(offset: number, limit: number, coefficient = 0.52): number {
  if (limit <= 0) return 0;
  const magnitude = Math.abs(offset);
  return Math.sign(offset) * limit * (1 - 1 / ((magnitude * coefficient) / limit + 1));
}

function resolveMotion(motion: GlassMotion | undefined): GlassMotion {
  if (motion === "none" || motion === "reduced") return motion;
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
  }
  return "full";
}

// --------------------------------------------------------------------------
// Optical Materials & 33-Point Tone Curves
// --------------------------------------------------------------------------

const MATERIALS = {
  clear: {
    light: { shadowLift: 0.2, highlightRolloff: 0.02 },
    dark: { shadowLift: 0.16, highlightRolloff: 0.22 },
  },
  regular: {
    blur: 4.5,
    light: { fillSigma: 15, fillOpacity: 0.38, tone: [0.36, 0.67, -0.1113, 1.12] as const },
    dark: { fillSigma: 14, fillOpacity: 0.62, tone: [0.105, 0.83, -0.2091, 1.08] as const },
  },
} as const;

const toneTableCache = new Map<string, string>();

function toneTable(material: GlassMaterial, dark: boolean): string {
  const key = `${material}|${dark ? "d" : "l"}`;
  const cached = toneTableCache.get(key);
  if (cached) return cached;

  let values: number[];
  if (material === "regular") {
    const [a, b, q] = (dark ? MATERIALS.regular.dark : MATERIALS.regular.light).tone;
    const weight = dark ? 0.9 : 0.82;
    values = Array.from({ length: 33 }, (_, n) => {
      const v = n / 32;
      return Math.max(0, Math.min(1, weight * (a + b * v + q * v * v) + (1 - weight) * v));
    });
  } else {
    const spec = dark ? MATERIALS.clear.dark : MATERIALS.clear.light;
    values = Array.from({ length: 33 }, (_, n) => {
      const v = n / 32;
      const tone = v + spec.shadowLift * (1 - v) ** 3 - spec.highlightRolloff * v ** 3;
      const tinted = dark ? 0.34 * v + 0.14 : 0.74 * v + 0.28;
      const tintWeight = dark ? 0.28 : 0.22;
      return Math.max(0, Math.min(1, (1 - tintWeight) * tone + tintWeight * tinted));
    });
  }

  const table = values.map((v) => v.toFixed(5)).join(" ");
  toneTableCache.set(key, table);
  return table;
}

function parseTintHex(tint: string | undefined): [number, number, number] | undefined {
  if (!tint || !/^#[\da-f]{6}$/i.test(tint)) return undefined;
  return [
    parseInt(tint.slice(1, 3), 16) / 255,
    parseInt(tint.slice(3, 5), 16) / 255,
    parseInt(tint.slice(5, 7), 16) / 255,
  ];
}

// --------------------------------------------------------------------------
// Lissé G2 Squircle & Safari Round Outline SDF Engine
// --------------------------------------------------------------------------

const SMOOTHING = 0.8125;
const rad = (d: number) => (d * Math.PI) / 180;
const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

function cornerParams(radius: number, budget: number) {
  const e = radius;
  let p = (1 + SMOOTHING) * e;
  const o = 90 * (1 - SMOOTHING);
  const i = Math.sin(rad(o / 2)) * e * Math.SQRT2;
  const g = e * Math.tan(rad((90 - o) / 4));
  const c = g * Math.cos(rad(45 * SMOOTHING));
  const d = c * Math.tan(rad(45 * SMOOTHING));
  let u = (p - i - c - d) / 3;
  let a = 2 * u;
  if (p > budget) {
    const rem = budget - d - i - c;
    const m = rem / 6;
    const l = rem - m;
    u = Math.min(u, l);
    a = rem - u;
    p = budget;
  }
  return { a, b: u, c, d, p, i, radius: e };
}

export interface GlassOutline {
  corners: [Float64Array, Float64Array, Float64Array, Float64Array];
  extent: number;
  polygon: string;
  width: number;
  height: number;
  radius: number;
}

const outlineCache = new Map<string, GlassOutline>();

function pushCubicBezier(
  out: number[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  steps: number
) {
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const w = 1 - t;
    out.push(
      x0 * w * w * w + 3 * w * w * t * x1 + 3 * w * t * t * x2 + t * t * t * x3,
      y0 * w * w * w + 3 * w * w * t * y1 + 3 * w * t * t * y2 + t * t * t * y3
    );
  }
}

export function squircleOutline(
  w: number,
  h: number,
  radius: number,
  kind: "squircle" | "round" = "squircle"
): GlassOutline {
  const key = `${kind}|${w}|${h}|${radius}`;
  const cached = outlineCache.get(key);
  if (cached) return cached;

  const hw = w / 2;
  const hh = h / 2;
  const budget = Math.min(hw, hh);
  const r = Math.min(radius, budget);

  if (r < 0.5) {
    const box: GlassOutline = {
      corners: [new Float64Array(0), new Float64Array(0), new Float64Array(0), new Float64Array(0)],
      extent: 0,
      polygon: `polygon(0px 0px, ${w}px 0px, ${w}px ${h}px, 0px ${h}px)`,
      width: w,
      height: h,
      radius: 0,
    };
    outlineCache.set(key, box);
    return box;
  }

  let withAnchors: number[] = [];
  let extentP = r;

  if (kind === "round" || r >= budget - 0.5) {
    extentP = r;
    const cx = hw - r;
    const cy = -hh + r;
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const theta = -Math.PI / 2 + (Math.PI / 2) * (s / steps);
      withAnchors.push(cx + r * Math.cos(theta), cy + r * Math.sin(theta));
    }
  } else {
    const { a, b, c, d, p, i } = cornerParams(r, budget);
    extentP = p;
    const pts: number[] = [];
    const x0 = hw - p;
    const y0 = -hh;
    pushCubicBezier(pts, x0, y0, x0 + a, y0, x0 + a + b, y0, x0 + a + b + c, y0 + d, 20);
    const ax = x0 + a + b + c;
    const ay = y0 + d;
    const chord = i * Math.SQRT2;
    const offset = Math.sqrt(Math.max(0, r * r - (chord * chord) / 4));
    const cx = ax + i / 2 - (i / chord) * offset;
    const cy = ay + i / 2 + (i / chord) * offset;
    const startAngle = Math.atan2(ay - cy, ax - cx);
    const sweep = 2 * Math.asin(Math.min(1, chord / (2 * r)));
    for (let s = 1; s <= 8; s++) {
      const theta = startAngle + (sweep * s) / 8;
      pts.push(cx + r * Math.cos(theta), cy + r * Math.sin(theta));
    }
    const qx = ax + i;
    const qy = ay + i;
    pushCubicBezier(pts, qx, qy, qx + d, qy + c, qx + d, qy + b + c, qx + d, qy + a + b + c, 20);
    withAnchors = [x0, y0, ...pts, hw, -hh + p];
  }

  const count = withAnchors.length / 2;
  const trPts = new Float64Array(count * 2);
  const trNormals = new Float64Array(count * 2);

  for (let k = 0; k < count; k++) {
    const px = withAnchors[2 * k];
    const py = withAnchors[2 * k + 1];
    const prevX = withAnchors[2 * Math.max(0, k - 1)];
    const prevY = withAnchors[2 * Math.max(0, k - 1) + 1];
    const nextX = withAnchors[2 * Math.min(count - 1, k + 1)];
    const nextY = withAnchors[2 * Math.min(count - 1, k + 1) + 1];
    let tdx = nextX - prevX;
    let tdy = nextY - prevY;
    if (k === 0) {
      tdx = 1;
      tdy = 0;
    } else if (k === count - 1) {
      tdx = 0;
      tdy = 1;
    }
    const len = Math.hypot(tdx, tdy) || 1;
    trPts[2 * k] = px;
    trPts[2 * k + 1] = py;
    trNormals[2 * k] = tdy / len;
    trNormals[2 * k + 1] = -tdx / len;
  }

  const mirror = (mx: boolean, my: boolean): Float64Array => {
    const run = new Float64Array(count * 4);
    const sx = mx ? -1 : 1;
    const sy = my ? -1 : 1;
    for (let k = 0; k < count; k++) {
      run[4 * k] = sx * trPts[2 * k];
      run[4 * k + 1] = sy * trPts[2 * k + 1];
      run[4 * k + 2] = sx * trNormals[2 * k];
      run[4 * k + 3] = sy * trNormals[2 * k + 1];
    }
    return run;
  };

  const tr = mirror(false, false);
  const br = mirror(false, true);
  const bl = mirror(true, true);
  const tl = mirror(true, false);

  const poly: string[] = [];
  const pushRun = (run: Float64Array, step: number) => {
    for (let k = step > 0 ? 0 : count - 1; step > 0 ? k < count : k >= 0; k += step) {
      poly.push(`${(run[4 * k] + hw).toFixed(2)}px ${(run[4 * k + 1] + hh).toFixed(2)}px`);
    }
  };
  pushRun(tr, 1);
  pushRun(br, -1);
  pushRun(bl, 1);
  pushRun(tl, -1);

  const outline: GlassOutline = {
    corners: [tr, br, bl, tl],
    extent: extentP,
    polygon: `polygon(${poly.join(", ")})`,
    width: w,
    height: h,
    radius: r,
  };

  if (outlineCache.size > 128) {
    const oldest = outlineCache.keys().next().value;
    if (oldest !== undefined) outlineCache.delete(oldest);
  }
  outlineCache.set(key, outline);
  return outline;
}

function sampleOutlineField(
  px: number,
  py: number,
  outline: GlassOutline
): { d: number; nx: number; ny: number } {
  const hw = outline.width / 2;
  const hh = outline.height / 2;
  const p = outline.extent;
  const ax = Math.abs(px);
  const ay = Math.abs(py);
  const qx = ax - (hw - p);
  const qy = ay - (hh - p);

  if (qx > 0 && qy > 0) {
    const run =
      px >= 0
        ? py < 0
          ? outline.corners[0]
          : outline.corners[1]
        : py < 0
          ? outline.corners[3]
          : outline.corners[2];

    if (run.length === 0) {
      const dx = ax - hw;
      const dy = ay - hh;
      const dist = Math.hypot(dx, dy);
      return { d: dist, nx: dx / (dist || 1), ny: dy / (dist || 1) };
    }

    let best2 = Infinity;
    let bx = 0;
    let by = 0;
    let bnx = 0;
    let bny = 0;
    const n = run.length / 4;

    for (let k = 0; k < n - 1; k++) {
      const x1 = run[4 * k];
      const y1 = run[4 * k + 1];
      const ex = run[4 * k + 4] - x1;
      const ey = run[4 * k + 5] - y1;
      const len2 = ex * ex + ey * ey;
      const t = len2 > 1e-12 ? sat(((px - x1) * ex + (py - y1) * ey) / len2) : 0;
      const sx = x1 + ex * t;
      const sy = y1 + ey * t;
      const dx = px - sx;
      const dy = py - sy;
      const d2 = dx * dx + dy * dy;
      if (d2 < best2) {
        best2 = d2;
        bx = sx;
        by = sy;
        bnx = run[4 * k + 2];
        bny = run[4 * k + 3];
      }
    }

    const dist = Math.sqrt(best2);
    const inv = dist > 1e-5 ? 1 / dist : 0;
    const dx = px - bx;
    const dy = py - by;
    const sign = dx * bnx + dy * bny >= 0 ? 1 : -1;

    return {
      d: dist * sign,
      nx: dist > 1e-5 ? dx * inv * sign : bnx,
      ny: dist > 1e-5 ? dy * inv * sign : bny,
    };
  }

  if (qx > qy) return { d: qx - p, nx: Math.sign(px) || 1, ny: 0 };
  return { d: qy - p, nx: 0, ny: Math.sign(py) || 1 };
}

// --------------------------------------------------------------------------
// Displacement Field & 2x Supersampled Specular Rim Overlay Maps
// --------------------------------------------------------------------------

const COS_SPREAD = Math.cos(1.08);
const COS_DIFFUSE = Math.cos(1.08 * 0.65);
const COS_SIDE = Math.cos(0.98);

const fieldCache = new Map<string, string>();
const overlayCache = new Map<string, string>();

function rememberMap(cache: Map<string, string>, key: string, build: () => string): string {
  const hit = cache.get(key);
  if (hit) return hit;
  const created = build();
  if (!created) return "";
  if (cache.size >= 48) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, created);
  return created;
}

function buildGlassMaps(
  w: number,
  h: number,
  radius: number,
  bezel: number,
  dark: boolean,
  cornerKind: "squircle" | "round",
  needField: boolean,
  tintRGB?: [number, number, number]
): { field: string; overlay: string; clip: string } {
  const outline = squircleOutline(w, h, radius, cornerKind);
  if (typeof document === "undefined") {
    return { field: "", overlay: "", clip: outline.polygon };
  }

  const hw = w / 2;
  const hh = h / 2;
  const p = outline.extent;
  const bz = Math.max(1, Math.min(bezel, hw, hh));

  const field = needField
    ? rememberMap(fieldCache, `${cornerKind}|${w}x${h}r${radius}b${bz}`, () => {
        const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
        const scale = w * h > 220_000 ? 0.75 : dpr;
        const mw = Math.max(1, Math.round(w * scale));
        const mh = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement("canvas");
        canvas.width = mw;
        canvas.height = mh;
        const ctx = canvas.getContext("2d");
        if (!ctx) return "";
        const img = ctx.createImageData(mw, mh);
        const data = img.data;

        for (let j = 0; j < mh; j++) {
          const py = (j + 0.5) / scale - hh;
          for (let i = 0; i < mw; i++) {
            const px = (i + 0.5) / scale - hw;
            const o = (j * mw + i) * 4;
            const qx = Math.abs(px) - (hw - p);
            const qy = Math.abs(py) - (hh - p);
            if (qx < -(bz + 4) && qy < -(bz + 4)) {
              data[o] = 128;
              data[o + 1] = 128;
              data[o + 2] = 128;
              data[o + 3] = 255;
              continue;
            }
            const { d, nx, ny } = sampleOutlineField(px, py, outline);
            const coverage = sat(0.5 - d);
            if (d < -(bz + 4)) {
              data[o] = 128;
              data[o + 1] = 128;
              data[o + 2] = 128;
              data[o + 3] = 255;
              continue;
            }
            const depth = sat(-d / bz);
            const edge = 1 - sat(Math.sqrt((2 - depth) * depth));
            data[o] = Math.round(255 * (0.5 - nx * edge * 0.5));
            data[o + 1] = Math.round(255 * (0.5 - ny * edge * 0.5));
            data[o + 2] = 128;
            data[o + 3] = Math.round(255 * coverage);
          }
        }
        ctx.putImageData(img, 0, 0);
        return canvas.toDataURL("image/png");
      })
    : "";

  const overlay = rememberMap(
    overlayCache,
    `${cornerKind}|${w}x${h}r${radius}|${dark ? "d" : "l"}|${tintRGB ? tintRGB.join(",") : ""}`,
    () => {
      const pad = 2;
      const bw = w + pad * 2;
      const bh = h + pad * 2;
      const scale = 2; // Always 2x supersampled for crisp anti-aliased specular rim
      const omw = Math.max(1, Math.round(bw * scale));
      const omh = Math.max(1, Math.round(bh * scale));
      const canvas = document.createElement("canvas");
      canvas.width = omw;
      canvas.height = omh;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";
      const img = ctx.createImageData(omw, omh);
      const data = img.data;

      for (let j = 0; j < omh; j++) {
        const py = (j + 0.5) / scale - bh / 2;
        for (let i = 0; i < omw; i++) {
          const px = (i + 0.5) / scale - bw / 2;
          const qx = Math.abs(px) - (hw - p);
          const qy = Math.abs(py) - (hh - p);
          if (Math.max(qx, qy) - p > pad + 6) continue;
          if (qx < -8 && qy < -8) continue;

          const { d, nx, ny } = sampleOutlineField(px, py, outline);
          const coverage = sat(0.5 - d);
          const directional = Math.pow(sat((Math.abs(ny) - COS_SPREAD) / (1 - COS_SPREAD)), 1.25);
          const diffuseDir = Math.pow(sat((Math.abs(ny) - COS_DIFFUSE) / (1 - COS_DIFFUSE)), 1.25);
          const stroke = sat(d + 1.4) * coverage;
          let specular = directional * stroke;
          specular = specular / (1 + 0.5 * (1 - specular));
          const diffuse = diffuseDir * 0.2 * Math.pow(1 - sat(-d / 4.5), 2) * coverage;
          const highlight = sat(specular * (dark ? 0.86 : 1) + diffuse * (dark ? 0.44 : 1));

          const adjusted = d - 0.5;
          const falloff = 1 - sat(-adjusted / 0.5);
          const ramp = (falloff > 0 ? 1 : 0) * 0.25 + falloff * 0.75;
          const outlineBand = ramp * sat(adjusted + 1) * sat(-adjusted + 0.5);
          const wx = sat((nx - COS_SIDE) / (1 - COS_SIDE)) * outlineBand;
          const wy = sat((-nx - COS_SIDE) / (1 - COS_SIDE)) * outlineBand;
          const shade =
            (wx / (1 + 0.4 * (1 - wx)) + wy / (1 + 0.4 * (1 - wy))) * (dark ? 0.62 : 0.46);

          const alpha = highlight + shade * (1 - highlight);
          if (alpha <= 0.002) continue;

          const o = (j * omw + i) * 4;
          if (tintRGB) {
            const base = highlight / Math.max(alpha, 1e-5);
            data[o] = Math.round(255 * Math.min(1, base * (0.45 + 0.55 * tintRGB[0])));
            data[o + 1] = Math.round(255 * Math.min(1, base * (0.45 + 0.55 * tintRGB[1])));
            data[o + 2] = Math.round(255 * Math.min(1, base * (0.45 + 0.55 * tintRGB[2])));
            data[o + 3] = Math.round(255 * alpha);
          } else {
            const light = ((dark ? 0.85 : 1) * highlight) / Math.max(alpha, 1e-5);
            const channel = Math.round(255 * Math.min(1, light));
            data[o] = channel;
            data[o + 1] = channel;
            data[o + 2] = channel;
            data[o + 3] = Math.round(255 * alpha);
          }
        }
      }
      ctx.putImageData(img, 0, 0);
      return canvas.toDataURL("image/png");
    }
  );

  return { field, overlay, clip: outline.polygon };
}

// --------------------------------------------------------------------------
// Shared Namespace-Safe SVG <filter> Host
// --------------------------------------------------------------------------

let svgDefsHost: SVGSVGElement | null = null;
let svgDefsNode: SVGDefsElement | null = null;
const activeFilters = new Map<string, { el: SVGFilterElement; refs: number }>();

function ensureFilterDefs(): SVGDefsElement {
  if (svgDefsNode && svgDefsHost?.isConnected) return svgDefsNode;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "fixed";
  svg.style.width = "0";
  svg.style.height = "0";
  svg.style.overflow = "hidden";
  svg.style.pointerEvents = "none";
  const defs = document.createElementNS(SVG_NS, "defs");
  svg.appendChild(defs);
  document.body.appendChild(svg);
  svgDefsHost = svg;
  svgDefsNode = defs;
  return defs;
}

function createSvgNode(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

interface FilterBuildParams {
  id: string;
  w: number;
  h: number;
  field: string;
  material: GlassMaterial;
  dark: boolean;
  blur: number;
  refraction: number;
  dispersion: number;
  tintRGB?: [number, number, number];
}

function acquireGlassFilter(params: FilterBuildParams): void {
  const existing = activeFilters.get(params.id);
  if (existing) {
    existing.refs += 1;
    return;
  }

  const { id, w, h, field, material, dark, blur, refraction, dispersion, tintRGB } = params;
  const filter = createSvgNode("filter", {
    id,
    x: "0%",
    y: "0%",
    width: "100%",
    height: "100%",
    filterUnits: "objectBoundingBox",
    primitiveUnits: "userSpaceOnUse",
    "color-interpolation-filters": "sRGB",
  }) as SVGFilterElement;

  const feImg = createSvgNode("feImage", {
    x: 0,
    y: 0,
    width: w,
    height: h,
    preserveAspectRatio: "none",
    result: "field",
  });
  feImg.setAttribute("href", field);
  feImg.setAttributeNS(XLINK_NS, "xlink:href", field);
  filter.appendChild(feImg);

  let baseSource = "SourceGraphic";
  if (material === "regular") {
    const spec = dark ? MATERIALS.regular.dark : MATERIALS.regular.light;
    const frostSigma = Math.max(MATERIALS.regular.blur, blur);
    filter.appendChild(
      createSvgNode("feGaussianBlur", {
        in: "SourceGraphic",
        stdDeviation: frostSigma,
        result: "frost",
      })
    );
    filter.appendChild(
      createSvgNode("feGaussianBlur", {
        in: "SourceGraphic",
        stdDeviation: spec.fillSigma,
        result: "fill",
      })
    );
    filter.appendChild(
      createSvgNode("feBlend", {
        in: "frost",
        in2: "fill",
        mode: dark ? "darken" : "lighten",
        result: "blend",
      })
    );
    filter.appendChild(
      createSvgNode("feComposite", {
        in: "blend",
        in2: "frost",
        operator: "arithmetic",
        k1: 0,
        k2: spec.fillOpacity,
        k3: 1 - spec.fillOpacity,
        k4: 0,
        result: "mix",
      })
    );
    baseSource = "mix";
  } else if (blur > 0) {
    filter.appendChild(
      createSvgNode("feGaussianBlur", {
        in: "SourceGraphic",
        stdDeviation: blur,
        result: "preblur",
      })
    );
    baseSource = "preblur";
  }

  const scale = refraction * 2;
  if (dispersion > 0.005) {
    const channels = [
      { res: "dr", col: "r", s: scale * (1 + dispersion), m: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
      { res: "dg", col: "g", s: scale, m: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
      { res: "db", col: "b", s: scale * (1 - dispersion), m: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
    ];
    for (const ch of channels) {
      filter.appendChild(
        createSvgNode("feDisplacementMap", {
          in: baseSource,
          in2: "field",
          scale: ch.s.toFixed(2),
          xChannelSelector: "R",
          yChannelSelector: "G",
          result: ch.res,
        })
      );
      filter.appendChild(
        createSvgNode("feColorMatrix", {
          in: ch.res,
          type: "matrix",
          values: ch.m,
          result: ch.col,
        })
      );
    }
    filter.appendChild(createSvgNode("feBlend", { in: "r", in2: "g", mode: "screen", result: "rg" }));
    filter.appendChild(
      createSvgNode("feBlend", { in: "rg", in2: "b", mode: "screen", result: "refracted" })
    );
  } else {
    filter.appendChild(
      createSvgNode("feDisplacementMap", {
        in: baseSource,
        in2: "field",
        scale: scale.toFixed(2),
        xChannelSelector: "R",
        yChannelSelector: "G",
        result: "refracted",
      })
    );
  }

  const table = toneTable(material, dark);
  const transfer = createSvgNode("feComponentTransfer", { in: "refracted", result: "tone" });
  transfer.appendChild(createSvgNode("feFuncR", { type: "table", tableValues: table }));
  transfer.appendChild(createSvgNode("feFuncG", { type: "table", tableValues: table }));
  transfer.appendChild(createSvgNode("feFuncB", { type: "table", tableValues: table }));
  filter.appendChild(transfer);

  let outputNode = "tone";
  if (material === "regular") {
    const satVal = (dark ? MATERIALS.regular.dark : MATERIALS.regular.light).tone[3];
    filter.appendChild(
      createSvgNode("feColorMatrix", {
        in: "tone",
        type: "saturate",
        values: satVal,
        result: "saturated",
      })
    );
    outputNode = "saturated";
  }

  if (tintRGB) {
    const body = material === "regular" ? 0.55 : 0.42;
    const rest = 1 - body;
    filter.appendChild(
      createSvgNode("feColorMatrix", {
        in: outputNode,
        type: "saturate",
        values: 0.35,
        result: "luma",
      })
    );
    const tintTransfer = createSvgNode("feComponentTransfer", { in: "luma", result: "tinted" });
    tintTransfer.appendChild(
      createSvgNode("feFuncR", {
        type: "linear",
        slope: (rest + tintRGB[0] * 0.25).toFixed(4),
        intercept: (tintRGB[0] * body * 0.45).toFixed(4),
      })
    );
    tintTransfer.appendChild(
      createSvgNode("feFuncG", {
        type: "linear",
        slope: (rest + tintRGB[1] * 0.25).toFixed(4),
        intercept: (tintRGB[1] * body * 0.45).toFixed(4),
      })
    );
    tintTransfer.appendChild(
      createSvgNode("feFuncB", {
        type: "linear",
        slope: (rest + tintRGB[2] * 0.25).toFixed(4),
        intercept: (tintRGB[2] * body * 0.45).toFixed(4),
      })
    );
    filter.appendChild(tintTransfer);
    outputNode = "tinted";
  }

  filter.appendChild(
    createSvgNode("feComposite", {
      in: outputNode,
      in2: "field",
      operator: "in",
    })
  );

  ensureFilterDefs().appendChild(filter);
  activeFilters.set(id, { el: filter, refs: 1 });
}

function releaseGlassFilter(id: string): void {
  const entry = activeFilters.get(id);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    entry.el.remove();
    activeFilters.delete(id);
  }
}

// --------------------------------------------------------------------------
// Whole-Toast Spring Drag + Click-Only Caustic Glow
// --------------------------------------------------------------------------

function attachWholeToastPhysics(
  unitEl: HTMLElement,
  glowHostEl: HTMLElement,
  getMotion: () => GlassMotion
): () => void {
  const view = unitEl.ownerDocument.defaultView;
  if (!view) return () => {};

  const tx = new Spring(0, SPRINGS.track);
  const ty = new Spring(0, SPRINGS.track);
  const press = new Spring(0, SPRINGS.press);
  const glow = new Spring(0, SPRINGS.glow);

  let pointer: {
    id: number;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    dragged: boolean;
  } | null = null;

  let suppressNextClick = false;
  let glowX = 210;
  let glowY = 38;
  let prevTime = 0;
  let rafId = 0;
  let awake = false;
  let dirty = false;

  const updateGlowCoords = (clientX: number, clientY: number) => {
    const rect = glowHostEl.getBoundingClientRect();
    const w = glowHostEl.offsetWidth || 1;
    const h = glowHostEl.offsetHeight || 1;
    glowX = ((clientX - rect.left) * w) / (rect.width || 1);
    glowY = ((clientY - rect.top) * h) / (rect.height || 1);
  };

  const stepFrame = (now: number): boolean => {
    const dt = prevTime ? Math.max(0, (now - prevTime) / 1000) : 1 / 60;
    prevTime = now;

    const motionLevel = getMotion();
    const w = glowHostEl.offsetWidth || 420;
    const h = glowHostEl.offsetHeight || 76;

    if (pointer) {
      const dx = pointer.clientX - pointer.startX;
      const dy = pointer.clientY - pointer.startY;
      if (!pointer.dragged && Math.hypot(dx, dy) > 7) {
        pointer.dragged = true;
      }
      tx.target = rubberBand(dx, 18);
      ty.target = rubberBand(dy, 14);
      updateGlowCoords(pointer.clientX, pointer.clientY);
    }

    tx.step(dt);
    ty.step(dt);
    press.step(dt);
    glow.step(dt);

    const elastic = motionLevel === "full";
    const pressScale = elastic ? -0.012 * press.value : 0;
    const stretchX = elastic
      ? Math.min(0.045, (0.28 * Math.abs(tx.value)) / w + 0.00004 * Math.abs(tx.velocity))
      : 0;
    const stretchY = elastic
      ? Math.min(0.055, (0.28 * Math.abs(ty.value)) / h + 0.00004 * Math.abs(ty.velocity))
      : 0;

    const sx = ((1 + pressScale) * (1 + stretchX)) / Math.sqrt(1 + stretchY);
    const sy = ((1 + pressScale) * (1 + stretchY)) / Math.sqrt(1 + stretchX);

    const hasMove = elastic && (Math.abs(tx.value) > 0.02 || Math.abs(ty.value) > 0.02);
    const hasScale = Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4;
    const hasGlow = glow.value > 0.002;

    if (hasMove || hasScale || hasGlow || pointer) {
      dirty = true;
      unitEl.style.translate = hasMove ? `${tx.value.toFixed(2)}px ${ty.value.toFixed(2)}px` : "";
      unitEl.style.scale = hasScale ? `${sx.toFixed(4)} ${sy.toFixed(4)}` : "";
      glowHostEl.style.setProperty("--lg-glow", hasGlow ? glow.value.toFixed(4) : "0");
      glowHostEl.style.setProperty("--lg-glow-x", `${glowX.toFixed(1)}px`);
      glowHostEl.style.setProperty("--lg-glow-y", `${glowY.toFixed(1)}px`);
    } else if (dirty) {
      dirty = false;
      unitEl.style.translate = "";
      unitEl.style.scale = "";
      glowHostEl.style.removeProperty("--lg-glow");
    }

    const stillActive =
      Boolean(pointer) || !tx.settled || !ty.settled || !press.settled || !glow.settled;
    if (!stillActive) prevTime = 0;
    return stillActive;
  };

  const loop = (now: number) => {
    if (stepFrame(now)) {
      rafId = view.requestAnimationFrame(loop);
    } else {
      awake = false;
    }
  };

  const wake = () => {
    if (!awake) {
      awake = true;
      rafId = view.requestAnimationFrame(loop);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    pointer.clientX = e.clientX;
    pointer.clientY = e.clientY;
    wake();
  };

  const onPointerUp = (e?: PointerEvent) => {
    if (e && (!pointer || e.pointerId !== pointer.id)) return;
    if (pointer?.dragged) {
      suppressNextClick = true;
      view.setTimeout(() => {
        suppressNextClick = false;
      }, 60);
    }
    pointer = null;
    view.removeEventListener("pointermove", onPointerMove);
    view.removeEventListener("pointerup", onPointerUp);
    view.removeEventListener("pointercancel", onPointerUp);
    press.configure(SPRINGS.release).target = 0;
    tx.configure(SPRINGS.release).target = 0;
    ty.configure(SPRINGS.release).target = 0;
    // Strictly click-only glow: always decays to 0 on release (never stays lit on hover)
    glow.configure(SPRINGS.glow).target = 0;
    wake();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    pointer = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      dragged: false,
    };
    updateGlowCoords(e.clientX, e.clientY);
    press.configure(SPRINGS.press).target = 1;
    glow.configure(SPRINGS.press).target = 1;
    tx.configure(SPRINGS.track).target = 0;
    ty.configure(SPRINGS.track).target = 0;
    view.addEventListener("pointermove", onPointerMove);
    view.addEventListener("pointerup", onPointerUp);
    view.addEventListener("pointercancel", onPointerUp);
    wake();
  };

  const onClickCapture = (e: MouseEvent) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      e.stopPropagation();
      e.preventDefault();
    }
  };

  unitEl.addEventListener("pointerdown", onPointerDown);
  unitEl.addEventListener("click", onClickCapture, true);

  return () => {
    onPointerUp();
    view.cancelAnimationFrame(rafId);
    unitEl.removeEventListener("pointerdown", onPointerDown);
    unitEl.removeEventListener("click", onClickCapture, true);
    unitEl.style.translate = "";
    unitEl.style.scale = "";
    glowHostEl.style.removeProperty("--lg-glow");
  };
}

// --------------------------------------------------------------------------
// Internal Liquid Glass Surface Hook
// --------------------------------------------------------------------------

interface GlassLayerState {
  field: string;
  overlay: string;
  clip: string;
  filterId: string;
  refracting: boolean;
}

function useGlassLens(
  measureRef: React.RefObject<HTMLElement | null>,
  radiusPx: number,
  options: {
    material: GlassMaterial;
    dark: boolean;
    refraction: number;
    bezel?: number;
    blur: number;
    saturation: number;
    brightness: number;
    dispersion: number;
    fallbackBlur: number;
    mode: LiquidGlassMode;
    tint?: string;
    tintStrength?: number;
    cornerKind: "squircle" | "round";
    enableClickGlow?: boolean;
  }
) {
  const {
    material,
    dark,
    refraction,
    bezel,
    blur,
    saturation,
    brightness,
    dispersion,
    fallbackBlur,
    mode,
    tint,
    tintStrength,
    cornerKind,
    enableClickGlow = false,
  } = options;

  const [state, setState] = React.useState<GlassLayerState | null>(null);
  const tintRGB = React.useMemo(() => parseTintHex(tint), [tint]);
  const engine = React.useMemo(
    () => (typeof window === "undefined" ? "chromium" : detectEngine()),
    []
  );

  const resolvedMode: "refract" | "frost" =
    mode === "auto" ? (engine === "chromium" ? "refract" : "frost") : mode;

  useIsoLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    let raf = 0;
    let heldFilterId: string | null = null;

    const rebuild = () => {
      raf = 0;
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 4 || h < 4) return;

      const r = Math.min(radiusPx, Math.floor(Math.min(w, h) / 2));
      const bz = Math.round(bezel ?? Math.min(26, Math.min(w, h) / 2));
      const wantRefract = resolvedMode === "refract";

      const maps = buildGlassMaps(w, h, r, bz, dark, cornerKind, wantRefract, tintRGB);

      if (wantRefract && maps.field) {
        const filterId = [
          "lg",
          cornerKind === "squircle" ? "sq" : "rd",
          `${w}x${h}r${r}b${bz}`,
          `rf${Math.round(refraction * 10)}`,
          `bl${Math.round(blur * 10)}`,
          `dp${Math.round(dispersion * 100)}`,
          dark ? "d" : "l",
          material === "regular" ? "R" : "C",
          tint ? tint.slice(1) : "n",
        ].join("-");

        if (heldFilterId && heldFilterId !== filterId) {
          releaseGlassFilter(heldFilterId);
        }
        if (heldFilterId !== filterId) {
          acquireGlassFilter({
            id: filterId,
            w,
            h,
            field: maps.field,
            material,
            dark,
            blur,
            refraction,
            dispersion,
            tintRGB,
          });
          heldFilterId = filterId;
        }

        setState((prev) =>
          prev && prev.filterId === filterId
            ? prev
            : {
                field: maps.field,
                overlay: maps.overlay,
                clip: maps.clip,
                filterId,
                refracting: true,
              }
        );
      } else {
        if (heldFilterId) {
          releaseGlassFilter(heldFilterId);
          heldFilterId = null;
        }
        const frostId = `frost-${cornerKind}-${w}x${h}r${r}-${dark ? "d" : "l"}-${tint ?? ""}`;
        setState((prev) =>
          prev && prev.filterId === frostId
            ? prev
            : {
                field: "",
                overlay: maps.overlay,
                clip: maps.clip,
                filterId: frostId,
                refracting: false,
              }
        );
      }
    };

    rebuild();
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(rebuild);
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      if (heldFilterId) releaseGlassFilter(heldFilterId);
    };
  }, [
    measureRef,
    radiusPx,
    resolvedMode,
    bezel,
    dark,
    cornerKind,
    tintRGB,
    tint,
    refraction,
    blur,
    dispersion,
    material,
  ]);

  const frostTone = `saturate(${saturation}) brightness(${
    dark ? (brightness * 0.88).toFixed(3) : brightness
  })`;
  const frostSigma = engine === "webkit" ? Math.min(fallbackBlur, 16) : fallbackBlur;

  const backdropValue = state?.refracting
    ? `url(#${state.filterId})`
    : `blur(${frostSigma}px) ${frostTone}`;

  const defaultVeilStrength =
    material === "regular" ? (dark ? 0.54 : 0.44) : dark ? 0.46 : 0.36;
  const veilAlpha = Math.max(0, Math.min(0.88, tintStrength ?? defaultVeilStrength));

  const veilColor = tintRGB
    ? `rgb(${tintRGB.map((c) => Math.round(c * 255)).join(" ")} / ${veilAlpha.toFixed(3)})`
    : dark
      ? `rgb(14 16 22 / ${veilAlpha.toFixed(3)})`
      : `rgb(255 255 255 / ${veilAlpha.toFixed(3)})`;

  const clipStyle = state?.clip ? { clipPath: state.clip } : undefined;

  const layers = (
    <>
      {/* Inset elevation shadow emitter — never bleeds outside the Lissé squircle diagonal */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] -z-20 rounded-[inherit]"
        style={{
          boxShadow: dark ? "var(--lg-shadow-dark)" : "var(--lg-shadow-light)",
        }}
      />
      {/* Optical Refraction / Frost Backdrop Lens */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={
          {
            backdropFilter: backdropValue,
            WebkitBackdropFilter: backdropValue,
            ...clipStyle,
          } as React.CSSProperties
        }
      />
      {/* Rich Body Tint Veil */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] transition-colors duration-200"
        style={{
          backgroundColor: veilColor,
          ...clipStyle,
        }}
      />
      {/* Click-Only Pointer Caustic Glow (0 on hover, blooms on active press) */}
      {enableClickGlow ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
          style={{
            backgroundImage: `radial-gradient(150px circle at var(--lg-glow-x, 50%) var(--lg-glow-y, 50%), ${
              dark ? "rgb(255 255 255 / 0.18)" : "rgb(255 255 255 / 0.36)"
            }, transparent 68%)`,
            opacity: "var(--lg-glow, 0)" as unknown as number,
            ...clipStyle,
          }}
        />
      ) : null}
      {/* 2x Supersampled +2px Specular Rim & Fresnel Side-Shade Overlay */}
      {state?.overlay ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[2px] z-20"
          style={{
            backgroundImage: `url(${state.overlay})`,
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
          }}
        />
      ) : null}
    </>
  );

  return { clip: state?.clip, layers };
}

// --------------------------------------------------------------------------
// External Top-Right Liquid Glass Circular Timer Close Button
// (touch 28 - icon 24 = offset 4)
// --------------------------------------------------------------------------

interface ExternalCloseTimerButtonProps {
  dark: boolean;
  material: GlassMaterial;
  mode: LiquidGlassMode;
  tint?: string;
  tintStrength?: number;
  duration: number;
  paused: boolean;
  onDismiss?: () => void;
}

function ExternalCloseTimerButton({
  dark,
  material,
  mode,
  tint,
  tintStrength,
  duration,
  paused,
  onDismiss,
}: ExternalCloseTimerButtonProps) {
  const beadRef = React.useRef<HTMLSpanElement | null>(null);
  const progressCircleRef = React.useRef<SVGCircleElement | null>(null);
  const onDismissRef = React.useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const { layers } = useGlassLens(beadRef, 12, {
    material,
    dark,
    refraction: 10,
    bezel: 11,
    blur: 2.5,
    saturation: 1.35,
    brightness: 1.06,
    dispersion: 0.08,
    fallbackBlur: 10,
    mode,
    tint,
    tintStrength: tintStrength !== undefined ? Math.min(0.85, tintStrength + 0.06) : undefined,
    cornerKind: "round",
  });

  React.useEffect(() => {
    const circle = progressCircleRef.current;
    if (!circle || !(duration > 0)) return;

    const radius = 10.75;
    const circumference = 2 * Math.PI * radius;
    circle.style.strokeDasharray = `${circumference}`;

    let elapsed = 0;
    let lastTick: number | null = null;
    let raf = 0;
    let completed = false;

    const tick = (now: number) => {
      if (lastTick === null) lastTick = now;
      const delta = now - lastTick;
      lastTick = now;

      if (!paused) {
        elapsed += delta;
        const progress = Math.min(1, elapsed / duration);
        circle.style.strokeDashoffset = `${(circumference * progress).toFixed(3)}`;
        if (progress >= 1 && !completed) {
          completed = true;
          onDismissRef.current?.();
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, paused]);

  return (
    <button
      type="button"
      aria-label="Close notification"
      onClick={(e) => {
        e.stopPropagation();
        onDismiss?.();
      }}
      className={cn(
        // 28×28 touch hit area positioned so the 24×24 visual bead sits exactly 4px above toast top
        "group/close absolute -top-[30px] right-0 z-30 flex h-7 w-7 cursor-pointer items-center justify-center",
        "rounded-full border-0 bg-transparent p-0 text-foreground/75 outline-none",
        "transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <span
        ref={beadRef}
        className="relative isolate flex h-6 w-6 items-center justify-center rounded-full"
      >
        {layers}
        {duration > 0 ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute inset-0 z-30 h-6 w-6 -rotate-90"
          >
            <circle
              cx="12"
              cy="12"
              r="10.75"
              fill="none"
              stroke="currentColor"
              strokeOpacity={dark ? 0.16 : 0.14}
              strokeWidth="1.4"
            />
            <circle
              ref={progressCircleRef}
              cx="12"
              cy="12"
              r="10.75"
              fill="none"
              stroke="currentColor"
              strokeOpacity={dark ? 0.86 : 0.72}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : null}
        <X className="relative z-30 h-3 w-3 stroke-[2.1] transition-transform duration-150 group-hover/close:scale-105" />
      </span>
    </button>
  );
}

// --------------------------------------------------------------------------
// Primary Component: LiquidGlassToast
// --------------------------------------------------------------------------

const LiquidGlassToast = React.forwardRef<HTMLDivElement, LiquidGlassToastProps>(
  (
    {
      className,
      style,
      asChild = false,
      title,
      description,
      actionLabel = "Undo",
      onAction,
      onDismiss,
      duration = 8000,
      paused: externalPaused = false,
      showCloseButton = true,
      material = "clear",
      appearance = "auto",
      refraction = 18,
      bezel,
      blur = 3,
      saturation = 1.35,
      brightness = 1.06,
      dispersion = 0.14,
      fallbackBlur = 12,
      mode = "auto",
      tint,
      tintStrength,
      cornerShape = "squircle",
      interactive = true,
      motion = "full",
      onPointerEnter,
      onPointerLeave,
      ...props
    },
    forwardedRef
  ) => {
    const unitRef = React.useRef<HTMLDivElement | null>(null);
    const surfaceRef = React.useRef<HTMLDivElement | null>(null);
    const [hovered, setHovered] = React.useState(false);
    const [undone, setUndone] = React.useState(false);

    const resolvedAppearance = useResolvedAppearance(appearance);
    const dark = resolvedAppearance === "dark";
    const cornerKind = React.useMemo(() => resolveCornerShape(cornerShape), [cornerShape]);

    const { clip, layers } = useGlassLens(surfaceRef, 22, {
      material,
      dark,
      refraction,
      bezel,
      blur,
      saturation,
      brightness,
      dispersion,
      fallbackBlur,
      mode,
      tint,
      tintStrength,
      cornerKind,
      enableClickGlow: interactive,
    });

    // Attach spring drag + press physics to the ENTIRE toast unit so Undo never separates
    useIsoLayoutEffect(() => {
      if (!interactive) return;
      const unitEl = unitRef.current;
      const surfaceEl = surfaceRef.current;
      if (!unitEl || !surfaceEl) return;
      return attachWholeToastPhysics(unitEl, surfaceEl, () => resolveMotion(motion));
    }, [interactive, motion]);

    const setMergedRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        unitRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    const handleActionClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (undone) return;
      setUndone(true);
      onAction?.();
    };

    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={setMergedRefs}
        role="status"
        aria-live="polite"
        data-liquid-glass-toast=""
        data-appearance={resolvedAppearance}
        data-corner-shape={cornerKind}
        onPointerEnter={(e: React.PointerEvent<HTMLDivElement>) => {
          setHovered(true);
          onPointerEnter?.(e);
        }}
        onPointerLeave={(e: React.PointerEvent<HTMLDivElement>) => {
          setHovered(false);
          onPointerLeave?.(e);
        }}
        className={cn(
          liquidGlassToastVariants({ material }),
          interactive && "cursor-grab active:cursor-grabbing",
          className
        )}
        style={{ ...COMPONENT_THEME, ...style }}
        {...props}
      >
        {showCloseButton && onDismiss ? (
          <ExternalCloseTimerButton
            dark={dark}
            material={material}
            mode={mode}
            tint={tint}
            tintStrength={tintStrength}
            duration={duration}
            paused={externalPaused || hovered || undone}
            onDismiss={onDismiss}
          />
        ) : null}

        {/* Unified 420×76 Glass Body — single shape authority across lens, veil, glow, and content */}
        <div
          ref={surfaceRef}
          className="relative isolate min-h-[76px] w-full rounded-[22px]"
          style={
            !clip
              ? ({ cornerShape: cornerKind } as React.CSSProperties)
              : undefined
          }
        >
          {layers}

          <div
            className={cn(
              "relative z-10 flex min-h-[76px] w-full items-stretch rounded-[22px]",
              !clip && "overflow-hidden"
            )}
            style={clip ? { clipPath: clip } : undefined}
          >
            {/* Copy Stack: 16px / 380-weight title + exact 2px gap + 15px muted description */}
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-[2px] py-3.5 pl-[22px] pr-4">
              <div
                className="truncate text-[16px] leading-[1.26] tracking-[-0.015em] text-foreground"
                style={{
                  fontWeight: 380,
                  fontVariationSettings: "'wght' 380",
                }}
              >
                {title}
              </div>
              {description ? (
                <div
                  className="truncate text-[15px] leading-[1.3] tracking-[-0.01em] text-muted-foreground"
                  style={{
                    fontWeight: 380,
                    fontVariationSettings: "'wght' 380",
                  }}
                >
                  {description}
                </div>
              ) : null}
            </div>

            {/* Expanded Full-Bleed 81×76 Main Action Zone — calm flat hover tint, no shimmer sweep */}
            {actionLabel ? (
              <button
                type="button"
                onClick={handleActionClick}
                className={cn(
                  "relative flex min-h-[76px] w-[81px] shrink-0 cursor-pointer items-center justify-center",
                  "border-0 border-l border-foreground/[0.09] bg-transparent px-2 dark:border-foreground/[0.13]",
                  "text-[15px] tracking-[-0.01em] text-foreground outline-none",
                  "transition-colors duration-150 hover:bg-foreground/[0.055] active:bg-foreground/[0.1]",
                  "focus-visible:bg-foreground/[0.07] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                )}
                style={{
                  fontWeight: 430,
                  fontVariationSettings: "'wght' 430",
                }}
              >
                {undone ? (
                  <span className="inline-flex items-center gap-1 text-[14px] text-foreground">
                    <Check className="h-3.5 w-3.5 stroke-[2.25]" />
                    Done
                  </span>
                ) : (
                  actionLabel
                )}
              </button>
            ) : null}
          </div>
        </div>
      </Comp>
    );
  }
);
LiquidGlassToast.displayName = "LiquidGlassToast";

// --------------------------------------------------------------------------
// Stacked Controller: LiquidGlassToastStack (offset = 14)
// --------------------------------------------------------------------------

const LiquidGlassToastStack = React.forwardRef<HTMLDivElement, LiquidGlassToastStackProps>(
  (
    {
      toasts,
      onDismiss,
      stackOffset = 14,
      maxVisible = 3,
      defaultDuration = 8000,
      className,
      style,
      material = "clear",
      appearance = "auto",
      refraction = 18,
      bezel,
      blur = 3,
      saturation = 1.35,
      brightness = 1.06,
      dispersion = 0.14,
      fallbackBlur = 12,
      mode = "auto",
      tint,
      tintStrength,
      cornerShape = "squircle",
      interactive = true,
      motion = "full",
      ...props
    },
    ref
  ) => {
    const [stackHovered, setStackHovered] = React.useState(false);

    return (
      <div
        ref={ref}
        role="region"
        aria-label="Notifications"
        onPointerEnter={() => setStackHovered(true)}
        onPointerLeave={() => setStackHovered(false)}
        className={cn(
          "relative flex min-h-[116px] w-[420px] max-w-[calc(100vw-2rem)] items-end justify-center pt-9",
          className
        )}
        style={{ ...COMPONENT_THEME, ...style }}
        {...props}
      >
        {toasts.slice(0, maxVisible + 1).map((item, index) => {
          const isFront = index === 0;
          const hidden = index >= maxVisible;
          const scale = Math.max(0.86, 1 - index * 0.038);
          const translateY = -index * stackOffset;

          return (
            <div
              key={item.id}
              className={cn(
                "w-full origin-top transition-transform duration-500 ease-[var(--ease-spring)]",
                index === 0 ? "relative z-30" : " absolute bottom-0 left-0 right-0",
                hidden && "pointer-events-none opacity-0"
              )}
              style={{
                zIndex: 30 - index,
                // Keep opacity unset (1) on visible stack items so backdrop-filter never loses the root backdrop
                transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
              }}
            >
              <LiquidGlassToast
                title={item.title}
                description={item.description}
                actionLabel={item.actionLabel ?? "Undo"}
                onAction={() => {
                  item.onAction?.();
                  if (onDismiss) {
                    window.setTimeout(() => onDismiss(item.id), 520);
                  }
                }}
                onDismiss={onDismiss ? () => onDismiss(item.id) : undefined}
                duration={item.duration ?? defaultDuration}
                paused={!isFront || stackHovered}
                showCloseButton={isFront && Boolean(onDismiss)}
                interactive={isFront && interactive}
                material={material}
                appearance={appearance}
                refraction={refraction}
                bezel={bezel}
                blur={blur}
                saturation={saturation}
                brightness={brightness}
                dispersion={dispersion}
                fallbackBlur={fallbackBlur}
                mode={mode}
                tint={item.tint ?? tint}
                tintStrength={tintStrength}
                cornerShape={cornerShape}
                motion={motion}
              />
            </div>
          );
        })}
      </div>
    );
  }
);
LiquidGlassToastStack.displayName = "LiquidGlassToastStack";

export { LiquidGlassToast, LiquidGlassToastStack, liquidGlassToastVariants };