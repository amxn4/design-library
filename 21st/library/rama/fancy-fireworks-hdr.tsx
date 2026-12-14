"use client"

// FireworksHdr — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useInsertionEffect, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"

/**
 * A permanently identity-stable wrapper that always calls the most recent `fn`.
 * `undefined` yields a stable no-op returning `undefined`.
 *
 * The ref is written inside `useInsertionEffect`, NOT during render. Insertion effects
 * run before every layout effect, so a listener always sees the current callback, and
 * a concurrent render that React throws away can never publish a stale one. This is
 * the React counterpart of the getter-object call sites the Svelte sources use.
 *
 * Every `on*` option on every internals hook goes through this. It is also why
 * anchor-position's `newOpts.onPlacement !== options.onPlacement` reset branch is
 * unreachable from the hook path: the identity never changes.
 */
export function useEventCallback<A extends unknown[], R>(
	fn: ((...args: A) => R) | undefined
): (...args: A) => R | undefined {
	// Seeded with the first render's `fn` so a call made before the first
	// insertion effect — a mount-time layout effect — already reaches it.
	const ref = useRef<((...args: A) => R) | undefined>(fn);

	useInsertionEffect(() => {
		ref.current = fn;
	}, [fn]);

	return useCallback((...args: A) => ref.current?.(...args), []);
}

/**
 * A read-only ref mirroring `value`, written in `useInsertionEffect` for the same
 * reason as `useEventCallback`. The React counterpart of a Svelte getter for a
 * NON-callback value: a long-lived closure (a document listener, an observer
 * callback, a stack entry) reads `ref.current` and sees the latest render's value
 * without being rebuilt.
 */
export function useLiveRef<T>(value: T): { readonly current: T } {
	const ref = useRef<T>(value);

	useInsertionEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

// Dev-only diagnostics gate.
//
// `process.env.NODE_ENV` is the one flag every React toolchain already
// replaces statically, so it is read as that exact literal, inside try/catch:
// where nothing rewrites it and no `process` exists the read throws, is caught,
// and the gate reads false, the safe default for a published package. No
// `typeof process` guard may sit in front: in a browser bundle it would
// short-circuit before the rewritten literal is reached. `process` is declared
// locally so no Node typings are needed.
//
// Read lazily, inside a function: nothing here may run at module scope, so the
// value can never differ between a server render and its hydration.
declare const process: { env: { NODE_ENV?: string } };

export function isDev(): boolean {
	try {
		return process.env.NODE_ENV !== "production";
	} catch {
		return false;
	}
}

// Pure physics/animation core for FireworksHdr — DOM-free and GPU-free.
//
// Transcribes the frozen physics spec (§1–§7). Positions are normalized
// [0,1] with a top-left, y-down origin. Velocities and accelerations are in
// VISUAL units (screen-heights/sec, isotropic); aspect A = canvasW/canvasH is
// applied only when integrating x (`pos.x += (vel.x / A) · dt`) and when
// converting a normalized position error to visual units (seeker springs).
//
// Determinism invariant: everything reachable from `step()` derives its
// randomness from stored per-particle seeds (hash-based value noise), never
// `Math.random`. `Math.random` only ever appears behind an injectable `rng()`
// used at spawn/schedule time (launch, ambient scheduling), so a fixed seed +
// fixed rng reproduce a frame exactly. This is what makes the lib testable.

// =============================================================================
// §1 — Pool layout, field map, enums, public types
// =============================================================================

/** Floats per particle in the interleaved pool. */
export const STRIDE = 17;

/** Field offsets inside one particle's STRIDE-float slot. */
export const F = {
	posX: 0,
	posY: 1,
	velX: 2,
	velY: 3,
	age: 4,
	ttl: 5,
	size: 6,
	r: 7,
	g: 8,
	b: 9,
	brightness: 10,
	type: 11,
	seed: 12,
	targetX: 13,
	targetY: 14,
	dragScale: 15,
	/**
	 * Per-particle depth dim in (0,1] — the launch's `depth` folded into a
	 * single multiplier applied to the resolved brightness every frame (§3.6).
	 * Defaults to 1 for every spawn (see `appendParticle`), so only depth-aware
	 * spawns need to write it.
	 */
	depthDim: 16,
} as const;

export const TYPE = {
	ROCKET: 0,
	SPARK: 1,
	EMBER: 2,
	SMOKE: 3,
	FLASH: 4,
	SEEKER: 5,
} as const;
export type ParticleType = (typeof TYPE)[keyof typeof TYPE];

export interface Vec2 {
	x: number;
	y: number;
}
/** Linear RGB; channels may exceed 1.0 (HDR headroom). */
export interface Rgb {
	r: number;
	g: number;
	b: number;
}

export type ShellKind = "peony" | "willow" | "ring" | "glyph" | "heart" | "star" | "shape";
export type Intensity = "intro" | "ambient";
export type QualityTier = "high" | "mid" | "low";

export interface LaunchOptions {
	apex: Vec2;
	from?: Vec2;
	/** @default 'peony' */
	shell?: ShellKind;
	/** Single hue or an adjacent duo; omitted → palette ping-pong sweep. */
	color?: Rgb | Rgb[];
	/** REQUIRED when `shell === 'glyph'`: normalized target points. */
	glyphPoints?: Vec2[];
	/**
	 * REQUIRED when `shell === 'shape'`: the closed figure the burst is cut
	 * from, as y-UP points around the origin. Scale is free — the outline is
	 * normalized to the unit circle, then drawn at the shell's radius. Points are
	 * walked in order and the figure is closed automatically, so a hand-written
	 * polygon works as well as a sampled curve.
	 */
	shapePoints?: Vec2[];
	scale?: number;
	flightMs?: number;
	/** @default 'ambient' */
	intensity?: Intensity;
	/** [0,1] — far shells render dimmer, smaller, less saturated. */
	depth?: number;
	seed?: number;
	/** Glyph only: sim self-triggers seeker release at this time (ms after launch). */
	releaseAtMs?: number;
}

export interface LaunchResult {
	flightMs: number;
	/** flightMs + fuse-hang; when the shell detonates. */
	breakMs: number;
}

/**
 * How the fireworks are actually being rendered (sampled once at handle
 * creation; does not follow the window to another display):
 * - "webgpu-hdr": WebGPU with extended tone mapping active AND a display
 *   reporting `(dynamic-range: high)` — true brighter-than-white output.
 * - "webgpu-sdr": WebGPU float16 + P3, but the browser clamped tone mapping or
 *   the display is SDR.
 * - "webgl-p3":  WebGL2 fallback with a display-p3 drawing buffer.
 * - "webgl-sdr": WebGL2 fallback, plain sRGB.
 * - "none":      no GPU rendering available; the component never fires onReady.
 */
export type FireworksRenderLevel = "webgpu-hdr" | "webgpu-sdr" | "webgl-p3" | "webgl-sdr" | "none";

/**
 * Imperative control surface handed to `FireworksHdr`'s `onReady` callback
 * (§1). Coordinates are normalized [0,1], top-left origin.
 */
export interface FireworksHandle {
	/** Fire a shell; returns the resolved flight/break timing. */
	launch(opts: LaunchOptions): LaunchResult;
	/** Toggle the ambient auto-scheduler; optionally set its intensity [0,1]. */
	setAmbient(on: boolean, intensity?: number): void;
	/** Set (or clear) the keep-clear rect ambient apexes must avoid. */
	setKeepClear(rect: Rect | null): void;
	/** Set the display exposure multiplier (clamped [1,4] by the renderer). */
	setExposure(v: number): void;
	readonly renderLevel: FireworksRenderLevel;
	/** Stop the loop, remove listeners, and release GPU resources. */
	cleanup(): void;
}

export interface Zone {
	rect: Rect;
	weight: number;
}
export interface Rect {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

export interface TierSpec {
	maxParticles: number;
	trailRate: number;
}
export interface ShellRecipe {
	counts: Record<QualityTier, number>;
	emberFrac: number;
	smoke: number;
	radius: [number, number];
	builder: BurstBuilderKind;
	/**
	 * Pattern shells only: the unit outline the burst is cut from, sampled at
	 * `t ∈ [0,1)`. Points are y-UP and bounded by the unit circle; the burst
	 * converts to the sim's y-down convention.
	 */
	outline?: Outline;
	/**
	 * Pattern shells hold a readable figure, so they suppress the break
	 * asymmetry, the stragglers and most of the embers that would smear it.
	 */
	crisp?: boolean;
}
type BurstBuilderKind = "sphere" | "willow" | "ring" | "glyph" | "outline";

/** A closed unit figure: `t ∈ [0,1)` → point, y-up, `|p| ≤ 1`. */
export type Outline = (t: number) => Vec2;

export interface Sim {
	launch(opts: LaunchOptions): LaunchResult;
	spawnFlash(pos: Vec2, brightness: number, sizeNorm: number, hue: Rgb): void;
	/** Advances the simulation; `dt` is clamped to DT_MAX internally. */
	step(dtSeconds: number, wind?: Vec2): void;
	/** Writes 8-float instances into `out`; returns the live instance count. */
	writeInstances(out: Float32Array): number;
	setAspect(aspect: number): void;
	/**
	 * Set (or clear) the keep-clear rect. Detonation apexes are the scheduler's
	 * job to steer away; here it only soft-dims stray particles (§4.5) that drift
	 * inside so the area behind the card stays calm.
	 */
	setKeepClear(rect: Rect | null): void;
	/**
	 * Scale new burst particle counts (spawn density) in [0,1]. The adaptive
	 * downgrade uses this as its pop-free CPU lever; glyph seekers are driven by
	 * explicit points and are never scaled. Default 1 (no change).
	 */
	setSpawnScale(scale: number): void;
	reset(): void;
	readonly count: number;
	readonly capacity: number;
	readonly droppedSpawns: number;
	/** Interleaved pool, read-only view (first `count · STRIDE` floats live). */
	readonly data: Float32Array;
}

export interface SimOptions {
	quality: QualityTier;
	aspect: number;
	hdr: boolean;
	/** Injectable spawn/schedule randomness; defaults to Math.random. */
	rng?: () => number;
	wind?: Vec2;
	/** Linear-RGB palette (ping-pong order); defaults to PALETTE. */
	palette?: Rgb[];
}

// =============================================================================
// §2 — Constants
// =============================================================================

// §2.1 World
export const G = 3.6; // visual gravity, +y down
export const DT_MAX = 0.033;
export const LAUNCH_Y: [number, number] = [1.02, 1.08];
export const LAUNCH_X: [number, number] = [0.08, 0.92];

// §2.4 Render/exposure
export const EXPOSURE_AMBIENT = 2.2;
export const EXPOSURE_INTRO = 2.6;
export const SDR_KNEE_START = 0.8;
export const SDR_CORE_SCALE = 1.4;
export const SDR_SAT_BOOST = 0.12;

// §7 instance velocity-stretch (seconds of motion baked into the quad's major
// axis). Small on purpose — the accumulation trail already conveys motion, and
// stacking a long stretch on top of it turns every spark into a needle.
export const STRETCH = 0.01;

// §2.3 Brightness ladder (pre-exposure; 1.0 = SDR white)
export const B_FLASH_INTRO = 3.4;
export const B_FLASH_AMBIENT = 2.1;
export const B_SPARK_FRESH = 2.2;
export const B_SPARK_STEADY = 0.9;
export const B_SPARK_TERMINAL = 0.15;
export const B_ASCENT_HEAD = 2.8;
export const B_ASCENT_TAIL = 0.45;
export const B_BURST_STREAK = 0.5;
export const B_EMBER_MEAN = 0.35;
export const B_SMOKE_MIN = 0.05;
export const B_SMOKE_MAX = 0.12;
export const B_GLYPH_HOLD = 1.3;
export const B_GLYPH_RELEASE = 2.6;
export const B_HAZE_CEIL = 0.18;
export const CRACKLE_HZ = 24;

// §2.5 Palette (ping-pong index order: cyan, blue, violet, magenta)
export const PALETTE_HEX = ["#42cfff", "#3d5bff", "#a142ff", "#ff2fd6"] as const;
export const COOL_END_HEX = "#ffcf9c";
export const MAGNESIUM_HEX = "#f4f8ff";
export const COMET_HEAD_HEX = "#fff2e0";
export const SMOKE_HEX = "#0a0b10";

// Shell hue jitter (oklab degrees) and spark hue jitter — §2.5 / §1.6
export const SHELL_JITTER_DEG = 7;
export const SPARK_JITTER_DEG = 3;

// Ascent wobble (§4): lateral drift rate and its frequency. Applied to the
// rocket's position only — the velocity, and therefore the solved apex, is
// untouched, so the wobble cannot walk a shell off its target.
export const ROCKET_WOBBLE_AMP = 0.045;
export const ROCKET_WOBBLE_HZ = 11;

// Spark life-color schedule (§1.7): white → shell hue → cool end.
export const HUE_ARRIVES_AT = 0.34;
export const COOL_START = 0.72;
// Share of a shell's sparks that crackle — a fast on/off flicker (CRACKLE_HZ)
// on top of the normal decay. This is the "silver" chatter of a real break.
export const CRACKLE_FRAC = 0.06;

// Depth response for `depth ∈ [0,1]`: a far shell is dimmer, smaller, less
// saturated AND spatially tighter. Every term is applied at spawn (the dim as a
// per-particle multiplier on the brightness curve) so the same shell reads as
// "further back" on all of its debris — sparks, embers, smoke, flash, glyph.
export const DEPTH_DIM = 0.45; // brightness ×(1 − 0.45·d)
export const DEPTH_SIZE = 0.5; // particle size ×(1 − 0.5·d)
export const DEPTH_CHROMA = 0.35; // saturation ×(1 − 0.35·d)
export const DEPTH_RADIUS = 0.25; // burst radius ×(1 − 0.25·d)

// §2.6 Wind: session vector magnitudes (visual accel)
const WIND_X: [number, number] = [0.02, 0.05];
const WIND_Y: [number, number] = [0.01, 0.02];

// Per-type wind scale (§2.2 windScale column)
const WIND_SCALE: Record<ParticleType, number> = {
	[TYPE.ROCKET]: 0.05,
	[TYPE.SPARK]: 0.3,
	[TYPE.EMBER]: 0.7,
	[TYPE.SMOKE]: 1.0,
	[TYPE.FLASH]: 0,
	[TYPE.SEEKER]: 0.4,
};

// Per-type gravity scale (§2.2 gravScale column). Sparks and embers fall at a
// small fraction of the rocket's gravity: at full G their terminal velocity
// (g·G/drag) dwarfs the burst's own expansion speed, so a shell never opens
// into a sphere — it rains straight down as a fountain. Keeping ember gravity
// above spark gravity is what still separates a willow's droop from a peony.
const GRAV_SCALE: Record<ParticleType, number> = {
	[TYPE.ROCKET]: 1.0,
	[TYPE.SPARK]: 0.15,
	[TYPE.EMBER]: 0.3,
	[TYPE.SMOKE]: -0.05,
	[TYPE.FLASH]: 0,
	[TYPE.SEEKER]: 0, // gravity is phase-driven for seekers
};

// Per-type drag (1/s, §2.2 drag column)
const DRAG: Record<ParticleType, number> = {
	[TYPE.ROCKET]: 0.6,
	[TYPE.SPARK]: 2.2,
	[TYPE.EMBER]: 2.4,
	[TYPE.SMOKE]: 3.0,
	[TYPE.FLASH]: 0,
	[TYPE.SEEKER]: 1.2,
};

// Burst initial speed = radius · this (visual units). Under linear drag a spark
// coasts v0/drag, so k ≈ drag makes the shell open to about its nominal radius
// before the droop takes over. Not spec-pinned — a visual constant.
const BURST_SPEED_K = 3.0;

// §3 Quality tiers
export const QUALITY: Record<QualityTier, TierSpec> = {
	high: { maxParticles: 4096, trailRate: 180 },
	mid: { maxParticles: 2560, trailRate: 120 },
	low: { maxParticles: 1280, trailRate: 60 },
};

// §3 Shell recipes
export const SHELL: Record<ShellKind, ShellRecipe> = {
	peony: {
		counts: { high: 320, mid: 200, low: 120 },
		emberFrac: 0.15,
		smoke: 1,
		radius: [0.1, 0.2],
		builder: "sphere",
	},
	willow: {
		counts: { high: 200, mid: 130, low: 80 },
		emberFrac: 0.8,
		smoke: 1,
		radius: [0.14, 0.22],
		builder: "willow",
	},
	ring: {
		counts: { high: 180, mid: 120, low: 70 },
		emberFrac: 0.1,
		smoke: 0,
		radius: [0.12, 0.2],
		builder: "ring",
	},
	glyph: {
		counts: { high: 0, mid: 0, low: 0 }, // driven by glyphPoints + garnish
		emberFrac: 0,
		smoke: 1,
		radius: [0.14, 0.14],
		builder: "glyph",
	},
	// Pattern shells: the figure IS the shell, so they run denser than a peony of
	// the same radius (an outline needs particles per unit of arc, not per unit of
	// volume) and suppress everything that would blur it.
	heart: {
		counts: { high: 260, mid: 170, low: 100 },
		emberFrac: 0.05,
		smoke: 1,
		radius: [0.13, 0.2],
		builder: "outline",
		outline: heartOutline,
		crisp: true,
	},
	star: {
		counts: { high: 240, mid: 160, low: 95 },
		emberFrac: 0.05,
		smoke: 1,
		radius: [0.13, 0.2],
		builder: "outline",
		outline: starOutline(5, 0.45),
		crisp: true,
	},
	// Caller-supplied figure — see LaunchOptions.shapePoints.
	shape: {
		counts: { high: 260, mid: 170, low: 100 },
		emberFrac: 0.05,
		smoke: 1,
		radius: [0.13, 0.2],
		builder: "outline",
		crisp: true,
	},
};

// §4.4 Ambient burst radius ceiling (fraction of min-dim). Distinct from the
// larger "feature" band (0.24) reserved for non-ambient bursts — the ambient
// scheduler derives its own scale per shell to respect this at any intensity.
export const AMBIENT_RADIUS_MAX = 0.2;

// §4.2 Ambient apex zones (weights sum to 1.0)
export const AMBIENT_ZONES: Zone[] = [
	{ rect: { x0: 0.04, y0: 0.08, x1: 0.34, y1: 0.4 }, weight: 0.28 }, // UL
	{ rect: { x0: 0.66, y0: 0.08, x1: 0.96, y1: 0.4 }, weight: 0.28 }, // UR
	{ rect: { x0: 0.34, y0: 0.05, x1: 0.66, y1: 0.24 }, weight: 0.18 }, // TC
	{ rect: { x0: 0.02, y0: 0.34, x1: 0.2, y1: 0.62 }, weight: 0.13 }, // LM
	{ rect: { x0: 0.8, y0: 0.34, x1: 0.98, y1: 0.62 }, weight: 0.13 }, // RM
];

// §4.5 Keep-clear rects (desktop / mobile) — the card area apexes must avoid.
export const KEEP_CLEAR_DESKTOP: Rect = { x0: 0.28, y0: 0.3, x1: 0.72, y1: 0.82 };
export const KEEP_CLEAR_MOBILE: Rect = { x0: 0.1, y0: 0.22, x1: 0.9, y1: 0.9 };

// §4.5 soft dim — brightness multiplier for stray particles that drift behind
// the keep-clear card. Apexes are hard-rejected there, so this only ever bites
// drift-ins (embers, smoke, spent sparks, rocket trails), keeping the haze
// behind the card under the §4.6 ceiling.
export const KEEP_CLEAR_DIM = 0.35;

// =============================================================================
// §2.7 — Deterministic value noise
// =============================================================================

/** Sign-stable fract; matches the WGSL `fract`. */
function fract(x: number): number {
	return x - Math.floor(x);
}

/** hash11(x) = fract(sin(x·127.1)·43758.5453) — deterministic scalar hash. */
export function hash11(x: number): number {
	return fract(Math.sin(x * 127.1) * 43758.5453);
}

/**
 * 1-D value noise in [0,1). Smooth-interpolated hash lattice sampled at
 * `age·freq`, offset by `seed`. Deterministic per (seed, age, freq).
 */
export function flickerNoise(seed: number, ageSec: number, freqHz: number): number {
	const t = ageSec * freqHz;
	const i = Math.floor(t);
	const f = t - i;
	const a = hash11(seed + i);
	const b = hash11(seed + i + 1);
	const u = f * f * (3 - 2 * f);
	return a + (b - a) * u;
}

/** smoothstep with edge0 possibly > edge1 (used by the death gate). */
export function smoothstep(edge0: number, edge1: number, x: number): number {
	const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
	return t * t * (3 - 2 * t);
}

/**
 * Last-10%-of-life brightness gate (§2.1 / §3.6). Equals 1 up to lifeT 0.9,
 * eases to 0 at lifeT 1.0 — so a particle's brightness reaches 0 exactly when
 * it is removed, honoring "nothing removed at nonzero brightness".
 */
export function deathGate(lifeT: number): number {
	return smoothstep(1.0, 0.9, lifeT);
}

// =============================================================================
// Color: sRGB ↔ linear ↔ oklab, hue rotation, life ramps
// =============================================================================

function srgbToLinear(c: number): number {
	return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function linearToSrgb(c: number): number {
	const x = Math.max(0, c);
	return x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
}

/** Parse `#rrggbb` to linear RGB. Falls back to white on malformed input. */
export function hexToLinearRgb(hex: string): Rgb {
	const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	if (!m) return { r: 1, g: 1, b: 1 };
	return {
		r: srgbToLinear(parseInt(m[1]!, 16) / 255),
		g: srgbToLinear(parseInt(m[2]!, 16) / 255),
		b: srgbToLinear(parseInt(m[3]!, 16) / 255),
	};
}

interface Oklab {
	L: number;
	a: number;
	b: number;
}

// Alloc-free scratch for the color math. The hot path (writeInstances →
// displayColor) reuses `*Into` variants so no oklab/RGB objects are minted per
// particle per frame; the exported pure functions below delegate to the same
// code so there is one arithmetic source of truth (determinism-preserving).
// Safe as module-level singletons: the sim is single-threaded and one
// writeInstances call fully unwinds before the next, so no two conversions are
// ever in flight at once.
const _okA: Oklab = { L: 0, a: 0, b: 0 };
const _okB: Oklab = { L: 0, a: 0, b: 0 };
const _okMix: Oklab = { L: 0, a: 0, b: 0 };
const _sparkHue: Rgb = { r: 0, g: 0, b: 0 };

/** Linear RGB → oklab, into `out` (no allocation). */
function linearToOklabInto(c: Rgb, out: Oklab): void {
	const l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
	const m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
	const s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
	const l_ = Math.cbrt(l);
	const m_ = Math.cbrt(m);
	const s_ = Math.cbrt(s);
	out.L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
	out.a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
	out.b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
}

/** oklab → linear RGB, into `out` (no allocation). */
function oklabToLinearInto(o: Oklab, out: Rgb): void {
	const l_ = o.L + 0.3963377774 * o.a + 0.2158037573 * o.b;
	const m_ = o.L - 0.1055613458 * o.a - 0.0638541728 * o.b;
	const s_ = o.L - 0.0894841775 * o.a - 1.291485548 * o.b;
	const l = l_ * l_ * l_;
	const m = m_ * m_ * m_;
	const s = s_ * s_ * s_;
	out.r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
	out.g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
	out.b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
}

/** hueRotate into `out` (no allocation). `out` may not alias `c`. */
function hueRotateInto(c: Rgb, deg: number, out: Rgb): void {
	linearToOklabInto(c, _okA);
	const chroma = Math.hypot(_okA.a, _okA.b);
	const h = Math.atan2(_okA.b, _okA.a) + (deg * Math.PI) / 180;
	_okMix.L = _okA.L;
	_okMix.a = chroma * Math.cos(h);
	_okMix.b = chroma * Math.sin(h);
	oklabToLinearInto(_okMix, out);
}

/** mixOklab into `out` (no allocation). `out` may not alias `a` or `b`. */
function mixOklabInto(a: Rgb, b: Rgb, t: number, out: Rgb): void {
	linearToOklabInto(a, _okA);
	linearToOklabInto(b, _okB);
	_okMix.L = _okA.L + (_okB.L - _okA.L) * t;
	_okMix.a = _okA.a + (_okB.a - _okA.a) * t;
	_okMix.b = _okA.b + (_okB.b - _okA.b) * t;
	oklabToLinearInto(_okMix, out);
}

/** Linear RGB → oklab. */
export function linearToOklab(c: Rgb): Oklab {
	const out: Oklab = { L: 0, a: 0, b: 0 };
	linearToOklabInto(c, out);
	return out;
}

/** oklab → linear RGB (may return negative channels for out-of-gamut hues). */
export function oklabToLinear(o: Oklab): Rgb {
	const out: Rgb = { r: 0, g: 0, b: 0 };
	oklabToLinearInto(o, out);
	return out;
}

/** Rotate a linear-RGB color's oklab hue by `deg` degrees (chroma preserved). */
export function hueRotate(c: Rgb, deg: number): Rgb {
	const out: Rgb = { r: 0, g: 0, b: 0 };
	hueRotateInto(c, deg, out);
	return out;
}

/** Scale a color's oklab chroma by `k` (desaturate when k<1). */
function scaleChroma(c: Rgb, k: number): Rgb {
	const o = linearToOklab(c);
	return oklabToLinear({ L: o.L, a: o.a * k, b: o.b * k });
}

/** Perceptual mix of two linear-RGB colors in oklab. */
export function mixOklab(a: Rgb, b: Rgb, t: number): Rgb {
	const out: Rgb = { r: 0, g: 0, b: 0 };
	mixOklabInto(a, b, t, out);
	return out;
}

/** sparkColorAtLife into `out` (no allocation). `out` may not alias `shellHue`. */
function sparkColorAtLifeInto(
	shellHue: Rgb,
	lifeT: number,
	whiteHold: number,
	seed: number,
	out: Rgb
): void {
	hueRotateInto(shellHue, (hash11(seed) * 2 - 1) * SPARK_JITTER_DEG, _sparkHue);
	if (lifeT <= whiteHold) {
		out.r = MAGNESIUM.r;
		out.g = MAGNESIUM.g;
		out.b = MAGNESIUM.b;
		return;
	}
	// The magnesium flash reads as the detonation, not as the shell: it has to
	// hand over to the shell hue early (by ~a third of the life) or a burst is
	// a white ball for most of the time anyone is looking at it.
	if (lifeT < HUE_ARRIVES_AT) {
		const t = (lifeT - whiteHold) / (HUE_ARRIVES_AT - whiteHold);
		mixOklabInto(MAGNESIUM, _sparkHue, Math.min(1, t), out);
		return;
	}
	if (lifeT < COOL_START) {
		out.r = _sparkHue.r;
		out.g = _sparkHue.g;
		out.b = _sparkHue.b;
		return;
	}
	const t = (lifeT - COOL_START) / (1 - COOL_START);
	mixOklabInto(_sparkHue, COOL_END, Math.min(1, t), out);
}

// Resolved palette constants (linear).
export const PALETTE: Rgb[] = PALETTE_HEX.map(hexToLinearRgb);
const COOL_END = hexToLinearRgb(COOL_END_HEX);
const MAGNESIUM = hexToLinearRgb(MAGNESIUM_HEX);
const COMET_HEAD = hexToLinearRgb(COMET_HEAD_HEX);
const SMOKE_COLOR = hexToLinearRgb(SMOKE_HEX);
// How far the ascent trail is pulled from the comet head toward the shell hue.
// The blend is done once per launch (stored on the spec) so emitTrail never
// re-mixes (3 oklab allocations) per emitted spark, and a branded palette gets
// its own trail instead of the built-in cyan.
export const COMET_TRAIL_MIX = 0.25;
// Fallback tint for a trail whose launch spec is already gone (the rocket
// outlived its detonation record) — the built-in palette's cool end.
const COMET_TRAIL_HUE = mixOklab(COMET_HEAD, PALETTE[0]!, COMET_TRAIL_MIX);

// =============================================================================
// §1 pure helpers — kinematics, bursts, spring, hue sweep, scheduling
// =============================================================================

/**
 * The medium a solved launch actually flies through. Omit it (or pass zeroed
 * fields) for the textbook undamped, square-canvas trajectory; pass the sim's
 * own numbers and the solve inverts the SAME model `integrate` applies, so the
 * shell really peaks at `apex` instead of undershooting by the drag it was
 * never told about.
 */
export interface LaunchMedium {
	/** Linear drag on the rocket (1/s) — `DRAG[TYPE.ROCKET]`. 0 → ballistic. */
	drag?: number;
	/** Canvas aspect W/H; x integrates as `pos.x += (vel.x / A) · dt`. */
	aspect?: number;
	/** Horizontal wind accel, already scaled by the rocket's windScale. */
	windX?: number;
	/** Vertical wind accel (+y down), already scaled by the rocket's windScale. */
	windY?: number;
}

/** Rise height reached by an up-velocity `vu0` under gravity `g` and drag `k`. */
function riseUnderDrag(vu0: number, g: number, k: number): number {
	return vu0 / k - (g / (k * k)) * Math.log(1 + (k * vu0) / g);
}

/**
 * Solve a rocket's launch velocity (§4). With `flightMs` the timing wins
 * (vy = 0 exactly at flight, apex.y only targets x); without it the flight is
 * derived so the trajectory peaks at apex.y.
 *
 * `medium` makes the solve match the integrator: with drag `k` the vertical
 * motion is `vu(t) = (vu0 + g/k)·e^(−kt) − g/k` (apex where that hits 0) and
 * the horizontal one integrates to `(vx0 − ax/k)(1 − e^(−kt))/k + (ax/k)·t`,
 * divided by the aspect. Without it both collapse to the undamped forms.
 */
export function solveLaunch(
	from: Vec2,
	apex: Vec2,
	g: number,
	flightMs?: number,
	medium?: LaunchMedium
): { v0: Vec2; flightMs: number } {
	const k = medium?.drag ?? 0;
	const aspect = medium?.aspect ?? 1;
	const ax = medium?.windX ?? 0;
	// Wind on y is a constant accel, so it just shifts effective gravity.
	const gEff = Math.max(1e-4, g + (medium?.windY ?? 0));
	const dy = Math.max(0, from.y - apex.y);
	const dx = (apex.x - from.x) * aspect;

	if (k <= 0) {
		const fs = flightMs !== undefined ? flightMs / 1000 : Math.sqrt((2 * dy) / gEff);
		const safeFs = fs > 1e-4 ? fs : 1e-4;
		// Δx = vx0·t + ½·ax·t² → vx0 = Δx/t − ½·ax·t.
		return {
			v0: { x: dx / safeFs - 0.5 * ax * safeFs, y: -gEff * fs },
			flightMs: fs * 1000,
		};
	}

	let vu0: number;
	let fs: number;
	if (flightMs !== undefined) {
		fs = flightMs / 1000;
		// vu(t) = 0 at t = fs  ⇒  vu0 = (g/k)·(e^(k·fs) − 1).
		vu0 = (gEff / k) * (Math.exp(k * Math.max(0, fs)) - 1);
	} else {
		// Invert rise(vu0) = dy by Newton (monotonic; rise' = vu0/(g + k·vu0)),
		// seeded with the undamped answer — converges in a handful of steps.
		vu0 = Math.sqrt(2 * gEff * dy);
		for (let i = 0; i < 12; i++) {
			const err = riseUnderDrag(vu0, gEff, k) - dy;
			const slope = vu0 / (gEff + k * vu0);
			if (Math.abs(err) < 1e-9 || slope <= 0) break;
			vu0 = Math.max(0, vu0 - err / slope);
		}
		fs = (1 / k) * Math.log(1 + (k * vu0) / gEff);
	}

	const safeFs = fs > 1e-4 ? fs : 1e-4;
	// Δx = (ax/k)·t + (vx0 − ax/k)·(1 − e^(−k·t))/k → solve for vx0.
	const decay = 1 - Math.exp(-k * safeFs);
	const drift = ax / k;
	const vx0 = drift + ((dx - drift * safeFs) * k) / decay;
	return { v0: { x: vx0, y: -vu0 }, flightMs: fs * 1000 };
}

/** Gravity that makes a launch from `from` peak at `apex.y` in `flightSec`. */
export function solveGravity(from: Vec2, apex: Vec2, flightSec: number): number {
	return (2 * (from.y - apex.y)) / (flightSec * flightSec);
}

export interface BurstDir {
	dir: Vec2;
	z: number;
}

/** Fibonacci-sphere burst (peony). `dir` is the in-plane projection, `z` depth. */
export function sphereBurst(n: number, seed: number): BurstDir[] {
	const out: BurstDir[] = [];
	const golden = Math.PI * (3 - Math.sqrt(5));
	const phi0 = hash11(seed) * Math.PI * 2;
	for (let i = 0; i < n; i++) {
		const z = 1 - (2 * (i + 0.5)) / n;
		const r = Math.sqrt(Math.max(0, 1 - z * z));
		const phi = phi0 + i * golden;
		out.push({ dir: { x: r * Math.cos(phi), y: r * Math.sin(phi) }, z });
	}
	return out;
}

/** Even ring of unit in-plane directions with a slight per-seed tilt (ring shell). */
export function ringBurst(n: number, seed: number): BurstDir[] {
	const out: BurstDir[] = [];
	const a0 = hash11(seed) * Math.PI * 2;
	const tilt = 0.03 * (hash11(seed + 1) * 2 - 1);
	for (let i = 0; i < n; i++) {
		const a = a0 + (i / n) * Math.PI * 2;
		out.push({ dir: { x: Math.cos(a), y: Math.sin(a) }, z: tilt * Math.cos(a) });
	}
	return out;
}

/**
 * Classic heart curve, normalized into the unit circle and y-up.
 * `x = 16sin³t`, `y = 13cos t − 5cos 2t − 2cos 3t − cos 4t` — the 17 divisor is
 * the curve's own extent, so the figure fills the shell radius without clipping.
 */
export function heartOutline(t: number): Vec2 {
	const a = t * Math.PI * 2;
	const s = Math.sin(a);
	return {
		x: (16 * s * s * s) / 17,
		y: (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17,
	};
}

/**
 * A `points`-pointed star walked along its edges (not just its vertices), so a
 * sparse particle count still draws the figure rather than a scatter of tips.
 * `inner` is the valley radius as a fraction of the tip radius.
 */
export function starOutline(points = 5, inner = 0.45): Outline {
	const verts = points * 2;
	return (t: number): Vec2 => {
		const u = ((t % 1) + 1) % 1;
		const scaled = u * verts;
		const i = Math.floor(scaled);
		const f = scaled - i;
		const radiusAt = (k: number) => (k % 2 === 0 ? 1 : inner);
		// Vertices start at the top (−π/2 in y-up math) so a star sits point-up.
		const angleAt = (k: number) => (k / verts) * Math.PI * 2 + Math.PI / 2;
		const a0 = angleAt(i);
		const a1 = angleAt(i + 1);
		const r0 = radiusAt(i);
		const r1 = radiusAt(i + 1);
		const x0 = Math.cos(a0) * r0;
		const y0 = Math.sin(a0) * r0;
		const x1 = Math.cos(a1) * r1;
		const y1 = Math.sin(a1) * r1;
		return { x: lerp(x0, x1, f), y: lerp(y0, y1, f) };
	};
}

/**
 * Cut a burst from a closed unit figure (§3.7). Each direction keeps the
 * outline point's own magnitude, so the spawn speed is proportional to its
 * distance from the centre — under linear drag every spark coasts `v0/drag`,
 * which is what redraws the figure in the sky at `radius` scale.
 *
 * Points are y-up going in and y-down coming out, matching the sim.
 */
export function outlineBurst(n: number, seed: number, outline: Outline, jitter = 0.06): BurstDir[] {
	const out: BurstDir[] = [];
	const phase = hash11(seed) * 0.5;
	for (let i = 0; i < n; i++) {
		// Half-step stagger keeps consecutive shells from sampling identically.
		const t = (i + phase) / n;
		const p = outline(t);
		// Radial jitter only — lateral jitter would fray the outline.
		const j = 1 + (hash11(seed + i * 1.7) * 2 - 1) * jitter;
		out.push({
			dir: { x: p.x * j, y: -p.y * j },
			// A figure is a plane facing the viewer: keep z shallow so the burst
			// reads flat rather than as a sphere wearing the outline.
			z: (hash11(seed + i + 401) * 2 - 1) * 0.12,
		});
	}
	return out;
}

/**
 * Turn caller points into an {@link Outline}: normalized to the unit circle
 * about their own centroid and walked as a closed polygon, so both a sampled
 * curve and a hand-written polygon draw correctly.
 */
export function polygonOutline(points: Vec2[]): Outline {
	if (!points.length) return () => ({ x: 0, y: 0 });
	// Centre on the bounding box, not the vertex mean: a mean moves when the
	// caller inserts a vertex mid-edge, which would silently re-aim the figure
	// around the break point even though the drawn shape is identical.
	let minX = Infinity;
	let maxX = -Infinity;
	let minY = Infinity;
	let maxY = -Infinity;
	for (const p of points) {
		if (p.x < minX) minX = p.x;
		if (p.x > maxX) maxX = p.x;
		if (p.y < minY) minY = p.y;
		if (p.y > maxY) maxY = p.y;
	}
	const cx = (minX + maxX) / 2;
	const cy = (minY + maxY) / 2;
	let max = 0;
	const centered = points.map((p) => {
		const v = { x: p.x - cx, y: p.y - cy };
		max = Math.max(max, Math.hypot(v.x, v.y));
		return v;
	});
	const scale = max > 1e-6 ? 1 / max : 1;
	const n = centered.length;

	// Walk by PERIMETER, not by vertex index: `t → segment t·n` hands every edge
	// the same share of the sparks, so a short edge comes out as dense as a long
	// one and inserting a vertex mid-edge changes the figure's density. Cumulative
	// edge lengths spread the particles evenly around the outline instead.
	const cumulative: number[] = new Array(n + 1);
	cumulative[0] = 0;
	for (let i = 0; i < n; i++) {
		const a = centered[i]!;
		const b = centered[(i + 1) % n]!;
		cumulative[i + 1] = cumulative[i]! + Math.hypot(b.x - a.x, b.y - a.y);
	}
	const perimeter = cumulative[n]!;

	return (t: number): Vec2 => {
		const u = ((t % 1) + 1) % 1;
		// Degenerate outline (all points equal): every sample is the same point.
		if (perimeter <= 1e-9) return { x: centered[0]!.x * scale, y: centered[0]!.y * scale };
		const target = u * perimeter;
		// Linear scan: outlines are a handful of points and this runs once per
		// spawned spark, not per frame.
		let i = 0;
		while (i < n - 1 && cumulative[i + 1]! <= target) i++;
		const segLen = cumulative[i + 1]! - cumulative[i]!;
		const f = segLen > 1e-9 ? (target - cumulative[i]!) / segLen : 0;
		const a = centered[i]!;
		const b = centered[(i + 1) % n]!;
		return { x: lerp(a.x, b.x, f) * scale, y: lerp(a.y, b.y, f) * scale };
	};
}

/** Upward-biased, vertically compressed sphere (willow droop before gravity). */
export function willowBurst(n: number, seed: number): BurstDir[] {
	return sphereBurst(n, seed).map((d) => ({
		dir: { x: d.dir.x, y: d.dir.y * 0.55 - 0.15 },
		z: d.z * 0.7,
	}));
}

/**
 * One semi-implicit Euler step of a damped spring toward `target`.
 * a = −ω²(p−target) − 2ζω·v (§5.2). Stable for the seeker's ω=6, ζ=0.9 at
 * dt up to 33 ms.
 */
export function springStep(
	pos: number,
	vel: number,
	target: number,
	dt: number,
	omega: number,
	zeta: number
): { pos: number; vel: number } {
	const a = -omega * omega * (pos - target) - 2 * zeta * omega * vel;
	const v = vel + a * dt;
	return { pos: pos + v * dt, vel: v };
}

/**
 * Ping-pong index over 0..3 (§1). Returns the current index, then advances,
 * reflecting at the ends: 0,1,2,3,2,1,0,1,…
 */
export function nextShellHue(state: { i: number; dir: 1 | -1 }): number {
	const cur = state.i;
	let ni = state.i + state.dir;
	if (ni > 3) {
		state.dir = -1;
		ni = state.i - 1;
	} else if (ni < 0) {
		state.dir = 1;
		ni = state.i + 1;
	}
	state.i = ni;
	return cur;
}

/** Palette color at a ping-pong index, jittered ±`jitterDeg` in oklab hue. */
export function shellHueColor(
	hueIndex: number,
	palette: Rgb[],
	jitterDeg: number,
	rng: () => number
): Rgb {
	const base = palette[((hueIndex % palette.length) + palette.length) % palette.length]!;
	const deg = (rng() * 2 - 1) * jitterDeg;
	return hueRotate(base, deg);
}

/**
 * Spark color at life fraction (§1.3 / §3.1): pure white → hue crossfade →
 * full hue → cool warm-white. `whiteHold` is the life fraction the white core
 * holds before crossfading; `seed` adds a small deterministic hue jitter.
 */
export function sparkColorAtLife(
	shellHue: Rgb,
	lifeT: number,
	whiteHold: number,
	seed: number
): Rgb {
	const out: Rgb = { r: 0, g: 0, b: 0 };
	sparkColorAtLifeInto(shellHue, lifeT, whiteHold, seed, out);
	return out;
}

/**
 * Poisson (exponential) inter-arrival time in ms, clamped to [min,max]. The
 * clamp (rather than truncation) keeps the sampled mean near `meanMs`.
 */
export function poissonIntervalMs(
	meanMs: number,
	rng: () => number,
	clampMin: number,
	clampMax: number
): number {
	const u = rng();
	const x = -meanMs * Math.log(1 - Math.min(0.999999, u));
	return Math.min(clampMax, Math.max(clampMin, x));
}

/** Margin the keep-clear rect is grown by before rejecting an apex (§6). */
export const KEEP_CLEAR_MARGIN = 0.02;

/**
 * Whether `(x, y)` falls inside `rect` grown by `margin`. Exported so callers
 * that derive an apex from a sampled one (e.g. a mirrored double) can re-run
 * the same rejection test rather than assume the transform preserved it.
 */
export function rectExpandedContains(
	rect: Rect,
	x: number,
	y: number,
	margin = KEEP_CLEAR_MARGIN
): boolean {
	return (
		x >= rect.x0 - margin && x <= rect.x1 + margin && y >= rect.y0 - margin && y <= rect.y1 + margin
	);
}

/**
 * Sample an apex from weighted zones (§6). Rejects points inside the expanded
 * keep-clear rect (resampling up to `maxTries`), edge-biases x by depth, and
 * falls back to the zone farthest from the keep-clear center.
 */
export function sampleZone(
	zones: Zone[],
	rng: () => number,
	keepClear: Rect | null,
	maxTries = 8
): { apex: Vec2; depth: number } {
	const total = zones.reduce((s, z) => s + z.weight, 0);
	const pickZone = (): Zone => {
		let t = rng() * total;
		for (const z of zones) {
			t -= z.weight;
			if (t <= 0) return z;
		}
		return zones[zones.length - 1]!;
	};
	const KEEP_MARGIN = KEEP_CLEAR_MARGIN;

	for (let attempt = 0; attempt < maxTries; attempt++) {
		const z = pickZone();
		let x = z.rect.x0 + rng() * (z.rect.x1 - z.rect.x0);
		const y = z.rect.y0 + rng() * (z.rect.y1 - z.rect.y0);
		const depth = rng();
		// Edge-bias: nudge x toward the zone's nearer outer edge as depth rises,
		// staying within the zone rect so zone weights are preserved.
		const mid = (z.rect.x0 + z.rect.x1) / 2;
		const edge = x < mid ? z.rect.x0 : z.rect.x1;
		x = x + (edge - x) * depth * 0.4;
		if (keepClear && rectExpandedContains(keepClear, x, y, KEEP_MARGIN)) continue;
		return { apex: { x, y }, depth };
	}

	// Fallback: the zone whose center is farthest from the keep-clear center.
	const cc = keepClear
		? { x: (keepClear.x0 + keepClear.x1) / 2, y: (keepClear.y0 + keepClear.y1) / 2 }
		: { x: 0.5, y: 0.5 };
	let best = zones[0]!;
	let bestD = -1;
	for (const z of zones) {
		const zx = (z.rect.x0 + z.rect.x1) / 2;
		const zy = (z.rect.y0 + z.rect.y1) / 2;
		const d = Math.hypot(zx - cc.x, zy - cc.y);
		if (d > bestD) {
			bestD = d;
			best = z;
		}
	}
	return {
		apex: { x: (best.rect.x0 + best.rect.x1) / 2, y: (best.rect.y0 + best.rect.y1) / 2 },
		depth: rng(),
	};
}

/**
 * SDR soft-knee tone map (§7.2): identity below `knee`, then an asymptotic
 * approach to 1.0 so over-white energy compresses instead of hard-clipping.
 * Shared by the renderers (WGSL / GLSL inline the same formula) and unit-tested
 * here so the ladder has one canonical definition.
 */
export function softKnee(x: number, knee: number): number {
	if (x <= knee) return x;
	const over = x - knee;
	const span = Math.max(1 - knee, 1e-3);
	return knee + span * (1 - Math.exp(-over / span));
}

/**
 * Resolve the effective quality tier for `quality="auto"` (or pass a fixed tier
 * through unchanged). Extracted from the component so the ladder is testable:
 *
 * - an explicit tier ("high"/"mid"/"low") always wins;
 * - a small viewport (min-dim < 480 px) → "low" (covers phones);
 * - a low-power device on the WebGL2 fallback → "low" (weak GPU + modest
 *   CPU/RAM; only ever downgrades the fallback path, never WebGPU);
 * - "webgpu-hdr" → "high"; "webgpu-sdr" → "high" on a retina DPR, else "mid";
 * - the WebGL2 levels ("webgl-p3"/"webgl-sdr") → "mid" (the fallback renderer is
 *   fill-rate bound; "none" is unreachable here — no sim is built without an
 *   engine — but maps to "mid" for completeness).
 */
export function resolveQualityTier(
	requested: "auto" | QualityTier,
	level: FireworksRenderLevel,
	dpr: number,
	minDim: number,
	lowPower = false
): QualityTier {
	if (requested !== "auto") return requested;
	if (minDim > 0 && minDim < 480) return "low";
	const isWebGl = level === "webgl-p3" || level === "webgl-sdr";
	if (lowPower && isWebGl) return "low";
	if (level === "webgpu-hdr") return "high";
	if (level === "webgpu-sdr") return dpr >= 2 ? "high" : "mid";
	return "mid";
}

// =============================================================================
// Adaptive downgrade — a session-sticky, GPU-then-CPU quality ladder
// =============================================================================
//
// The CPU sim has large headroom (benchmarked well under 2 ms/frame at 4k
// particles); the real budget risk is GPU fill-rate on the HDR float path. So
// the ladder sheds GPU cost first (accumulation renderScale 1 → 0.75 → 0.5),
// then CPU/GPU cost (spawn density 1 → 0.66 → 0.4, which shrinks new burst
// particle counts — glyph seekers are driven by explicit points and are never
// scaled, so the intro word stays intact). It only ever downgrades: once a
// notch drops it never returns within the session (no oscillation), matching a
// user who would rather have a stable lower quality than a hunting one.
//
// The pool is fixed-size (capacity is frozen at createSim), so runtime tier
// (capacity) changes are intentionally NOT supported — rebuilding the pool
// mid-show would pop every live particle. Reducing spawn density is the cheap,
// pop-free CPU lever and is what the ladder uses instead.

/** One rung of the adaptive quality ladder. */
export interface AdaptiveLevel {
	/** Accumulation-buffer resolution scale relative to the canvas. */
	renderScale: number;
	/** Multiplier on new burst particle counts (spawn density). */
	spawnScale: number;
}

/** The fixed ladder. Index 0 is full quality; each step sheds more. */
export const ADAPTIVE_LADDER: AdaptiveLevel[] = [
	{ renderScale: 1, spawnScale: 1 }, // 0 — full
	{ renderScale: 0.75, spawnScale: 1 }, // 1 — GPU: 0.75× accum
	{ renderScale: 0.5, spawnScale: 1 }, // 2 — GPU: 0.5× accum
	{ renderScale: 0.5, spawnScale: 0.66 }, // 3 — CPU: 0.66× spawn
	{ renderScale: 0.5, spawnScale: 0.4 }, // 4 — CPU: 0.4× spawn (floor)
];

export interface AdaptiveTuning {
	/** EMA smoothing factor (higher = more reactive). */
	alpha: number;
	/** Frame-time (ms) above which frames count toward a downgrade. */
	thresholdMs: number;
	/** Consecutive over-threshold frames required to drop a notch. */
	sustainFrames: number;
}

/** Defaults: EMA α=0.1, downgrade when the average frame holds > 24 ms (~<42 fps) for ~60 frames (~1 s). */
export const ADAPTIVE_DEFAULTS: AdaptiveTuning = {
	alpha: 0.1,
	thresholdMs: 24,
	sustainFrames: 60,
};

export interface AdaptiveState {
	/** EMA of frame time (ms). */
	emaMs: number;
	/** Consecutive frames the EMA has been over threshold. */
	overCount: number;
	/** Current ladder index (only ever increases). */
	step: number;
	/** Whether the EMA has been seeded (avoids a ramp-up from 0). */
	started: boolean;
}

export function createAdaptiveState(): AdaptiveState {
	return { emaMs: 0, overCount: 0, step: 0, started: false };
}

/**
 * Fold one ACTIVE frame's wall time into the adaptive controller. The caller
 * must invoke this only for frames that actually did work (particles present,
 * not reduced-motion-idle, not `document.hidden`) so paused/quiet frames don't
 * skew the average. Mutates `state` (EMA, counter, step) and returns `true` on
 * the frame a downgrade fires — the caller then applies `adaptiveLevel(state)`.
 * Session-sticky: never upgrades; a no-op once at the ladder floor.
 */
export function adaptiveDowngradeStep(
	state: AdaptiveState,
	frameMs: number,
	tuning: AdaptiveTuning = ADAPTIVE_DEFAULTS
): boolean {
	// Seed on the first active frame so the EMA starts at the real cost.
	if (!state.started) {
		state.emaMs = frameMs;
		state.started = true;
	} else {
		state.emaMs += tuning.alpha * (frameMs - state.emaMs);
	}

	// At the floor there is nothing left to shed.
	if (state.step >= ADAPTIVE_LADDER.length - 1) {
		state.overCount = 0;
		return false;
	}

	if (state.emaMs > tuning.thresholdMs) {
		state.overCount++;
		if (state.overCount >= tuning.sustainFrames) {
			state.step++;
			state.overCount = 0; // give the new level time to take effect
			return true;
		}
	} else {
		state.overCount = 0;
	}
	return false;
}

/** The current ladder rung for `state.step`. */
export function adaptiveLevel(state: AdaptiveState): AdaptiveLevel {
	return ADAPTIVE_LADDER[Math.min(state.step, ADAPTIVE_LADDER.length - 1)]!;
}

// =============================================================================
// §1 factory — createSim
// =============================================================================

interface LaunchSpec {
	shell: ShellKind;
	colors: Rgb[]; // one or two hues
	/** Ascent-trail hue for this shell (comet head mixed toward `colors[0]`). */
	trailHue: Rgb;
	scale: number;
	depth: number;
	seed: number;
	intensity: Intensity;
	glyphPoints?: Vec2[];
	/** Resolved figure for a pattern shell (built once per launch). */
	outline?: Outline;
	releaseAtMs?: number;
	breakMs: number;
}

type BurstReq = { origin: Vec2; spec: LaunchSpec };
type FlashReq = { pos: Vec2; brightness: number; size: number; hue: Rgb; dim?: number };
type SparkReq = {
	pos: Vec2;
	vel: Vec2;
	ttl: number;
	size: number;
	hue: Rgb;
	seed: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (rng: () => number, lo: number, hi: number) => lo + rng() * (hi - lo);

export function createSim(opts: SimOptions): Sim {
	const tier = QUALITY[opts.quality];
	const capacity = tier.maxParticles;
	const palette = opts.palette ?? PALETTE;
	const rng = opts.rng ?? Math.random;

	const pool = new Float32Array(capacity * STRIDE);
	let count = 0;
	let droppedSpawns = 0;
	let aspect = opts.aspect;
	// §4.5 soft-dim rect. Null until the caller sets it (the app only does so
	// once the card is on screen), so the intro glyph is never dimmed.
	let keepClear: Rect | null = null;
	// Adaptive spawn-density lever (1 = full). Scales new burst counts only.
	let spawnScale = 1;

	// Session wind (seeded once). `a += w · windScale[type]` each step.
	const sessionWind: Vec2 = opts.wind ?? {
		x: (rng() < 0.5 ? -1 : 1) * rand(rng, WIND_X[0], WIND_X[1]),
		y: (rng() < 0.5 ? -1 : 1) * rand(rng, WIND_Y[0], WIND_Y[1]),
	};

	// Deferred spawns: enqueued during step (detonations, flashes, trail sparks),
	// drained at the top of the NEXT step so the pool is never grown mid-iterate.
	let burstQueue: BurstReq[] = [];
	let flashQueue: FlashReq[] = [];
	let sparkQueue: SparkReq[] = [];

	// Monotonic seed for step-time randomness that has no stored particle seed
	// (keeps determinism: a fixed call order reproduces the same sequence).
	let seq = 1;
	const stepSeed = () => hash11(seq++ * 0.61803398875);

	function appendParticle(write: (base: number) => void): boolean {
		if (count >= capacity) {
			droppedSpawns++;
			return false;
		}
		const base = count * STRIDE;
		// Zero the slot so unset fields are deterministic.
		for (let k = 0; k < STRIDE; k++) pool[base + k] = 0;
		// Depth dim is a multiplier, so its neutral value is 1, not 0. Set before
		// the writer runs so depth-aware spawns can still override it.
		pool[base + F.depthDim] = 1;
		write(base);
		count++;
		return true;
	}

	function setAspect(a: number) {
		aspect = a;
	}

	function setKeepClear(rect: Rect | null) {
		keepClear = rect;
	}

	function setSpawnScale(scale: number) {
		spawnScale = Number.isFinite(scale) ? Math.max(0, Math.min(1, scale)) : 1;
	}

	function reset() {
		count = 0;
		droppedSpawns = 0;
		burstQueue = [];
		flashQueue = [];
		sparkQueue = [];
		seq = 1;
	}

	// ---- launch (§4) --------------------------------------------------------
	function launch(o: LaunchOptions): LaunchResult {
		const shell = o.shell ?? "peony";
		const seed = o.seed ?? Math.floor(rng() * 1e6);
		const from: Vec2 = o.from ?? {
			x: clamp(o.apex.x + (rng() * 2 - 1) * 0.04, LAUNCH_X[0], LAUNCH_X[1]),
			y: rand(rng, LAUNCH_Y[0], LAUNCH_Y[1]),
		};
		// Solve against the medium the rocket is actually integrated through
		// (drag, session wind, aspect) — a ballistic solve undershoots the apex by
		// ~25% of the rise and misses horizontally on non-square canvases.
		const { v0, flightMs } = solveLaunch(from, o.apex, G * GRAV_SCALE[TYPE.ROCKET], o.flightMs, {
			drag: DRAG[TYPE.ROCKET],
			aspect,
			windX: sessionWind.x * WIND_SCALE[TYPE.ROCKET],
			windY: sessionWind.y * WIND_SCALE[TYPE.ROCKET],
		});
		// Fuse hang 80–140 ms (intro glyph "?" uses 140 via explicit releaseAtMs path).
		const hangMs = o.intensity === "intro" ? 140 : rand(rng, 80, 140);
		const breakMs = flightMs + hangMs;

		const colors = resolveColors(o.color, seed);
		const spec: LaunchSpec = {
			shell,
			colors,
			// The ascent trail is tinted toward THIS shell's hue (§4) — mixed once
			// per launch, not per emitted spark, and never from the default palette.
			trailHue: mixOklab(COMET_HEAD, colors[0]!, COMET_TRAIL_MIX),
			scale: o.scale ?? 1,
			depth: clamp(o.depth ?? 0, 0, 1),
			seed,
			intensity: o.intensity ?? "ambient",
			glyphPoints: o.glyphPoints,
			// Resolved here, not per particle: normalizing the caller's points is
			// O(n) and the burst is expanded a frame later, once.
			outline: o.shapePoints?.length ? polygonOutline(o.shapePoints) : undefined,
			releaseAtMs: o.releaseAtMs,
			breakMs,
		};
		const launchId = registerSpec(spec);

		appendParticle((base) => {
			pool[base + F.posX] = from.x;
			pool[base + F.posY] = from.y;
			pool[base + F.velX] = v0.x;
			pool[base + F.velY] = v0.y;
			pool[base + F.ttl] = breakMs / 1000;
			pool[base + F.size] = 0.004;
			pool[base + F.r] = COMET_HEAD.r;
			pool[base + F.g] = COMET_HEAD.g;
			pool[base + F.b] = COMET_HEAD.b;
			pool[base + F.brightness] = B_ASCENT_HEAD;
			pool[base + F.type] = TYPE.ROCKET;
			pool[base + F.seed] = seed;
			// Field reuse for rockets: targetX = launchId, targetY = trail accumulator.
			pool[base + F.targetX] = launchId;
			pool[base + F.targetY] = 0;
			pool[base + F.dragScale] = 1;
		});

		return { flightMs, breakMs };
	}

	function resolveColors(color: Rgb | Rgb[] | undefined, seed: number): Rgb[] {
		if (Array.isArray(color)) return color.length ? color : [PALETTE[0]!];
		if (color) return [color];
		// Omitted → ping-pong sweep seeded off the launch seed (deterministic).
		const idx = Math.floor(hash11(seed) * palette.length) % palette.length;
		return [hueRotate(palette[idx]!, (hash11(seed + 7) * 2 - 1) * SHELL_JITTER_DEG)];
	}

	// Active launch specs by id (freed at detonation). Tiny (≤ a few at once).
	const specs = new Map<number, LaunchSpec>();
	let specId = 1;
	function registerSpec(spec: LaunchSpec): number {
		const id = specId++;
		specs.set(id, spec);
		return id;
	}

	function spawnFlash(pos: Vec2, brightness: number, sizeNorm: number, hue: Rgb): void {
		flashQueue.push({ pos: { ...pos }, brightness, size: sizeNorm, hue });
	}

	// ---- detonation → burst expansion --------------------------------------
	function expandBurst(req: BurstReq) {
		const { origin, spec } = req;
		const recipe = SHELL[spec.shell];
		if (spec.shell === "glyph") {
			expandGlyph(origin, spec);
			return;
		}
		// Spawn-density lever (adaptive downgrade): scale burst counts, floor at 1.
		const n = Math.max(1, Math.round(recipe.counts[opts.quality] * spawnScale));
		// Depth also pulls the burst in spatially, so a far shell is a smaller
		// bloom and not just a desaturated one at full size.
		const radius =
			rand(seededRng(spec.seed + 3), recipe.radius[0], recipe.radius[1]) *
			spec.scale *
			(1 - DEPTH_RADIUS * spec.depth);
		const dim = depthDim(spec.depth);
		const baseSpeed = radius * BURST_SPEED_K;
		const outline = spec.outline ?? recipe.outline;
		let dirs: BurstDir[];
		if (recipe.builder === "outline") {
			// A "shape" shell launched without points has no figure to draw; fall
			// back to a plain sphere so the shell still breaks instead of vanishing.
			dirs = outline ? outlineBurst(n, spec.seed, outline) : sphereBurst(n, spec.seed);
		} else if (recipe.builder === "ring") {
			dirs = ringBurst(n, spec.seed);
		} else if (recipe.builder === "willow") {
			dirs = willowBurst(n, spec.seed);
		} else {
			dirs = sphereBurst(n, spec.seed);
		}

		for (let i = 0; i < dirs.length; i++) {
			const { dir, z } = dirs[i]!;
			// Break asymmetry ±12% and 5% stragglers ×1.4 speed / dragScale×0.7.
			// A pattern shell keeps neither: both are read as a broken figure.
			const asymAmount = recipe.crisp ? 0.03 : 0.12;
			const asym = 1 + (hash11(spec.seed + i) * 2 - 1) * asymAmount;
			const straggler = !recipe.crisp && hash11(spec.seed + i + 991) < 0.05;
			const speed = baseSpeed * asym * (straggler ? 1.4 : 1);
			const isEmber = hash11(spec.seed + i + 313) < recipe.emberFrac;
			const type: ParticleType = isEmber ? TYPE.EMBER : TYPE.SPARK;
			const crackles = !isEmber && hash11(spec.seed + i + 577) < CRACKLE_FRAC;
			const hue = depthAdjust(pickShellColor(spec, i), spec.depth);
			const ttl = isEmber
				? rand(seededRng(spec.seed + i + 17), 1.4, 2.4)
				: rand(seededRng(spec.seed + i + 17), 0.75, 1.3);
			const size =
				(isEmber
					? rand(seededRng(spec.seed + i + 29), 0.002, 0.003)
					: rand(seededRng(spec.seed + i + 29), 0.0025, 0.004)) *
				(1 - DEPTH_SIZE * spec.depth);
			appendParticle((base) => {
				pool[base + F.posX] = origin.x;
				pool[base + F.posY] = origin.y;
				pool[base + F.velX] = dir.x * speed;
				pool[base + F.velY] = dir.y * speed;
				pool[base + F.ttl] = ttl;
				pool[base + F.size] = size;
				pool[base + F.r] = hue.r;
				pool[base + F.g] = hue.g;
				pool[base + F.b] = hue.b;
				pool[base + F.brightness] = B_SPARK_FRESH;
				pool[base + F.type] = type;
				pool[base + F.seed] = spec.seed + i;
				// z-parallax folded into dragScale as a mild size/brightness proxy is
				// avoided; dragScale carries the straggler multiplier and a per-spark
				// spread — identical drag makes every spark fall at one speed, which
				// combs the debris into a parallel curtain instead of a shell.
				//
				// A pattern shell gets NO spread: a spark coasts `v0 / (drag·dragScale)`,
				// so varying the scale scales each spark's reach independently and the
				// figure never expands as one shape. The ±6% radial jitter in
				// `outlineBurst` is the deliberate, bounded version of that.
				pool[base + F.dragScale] = recipe.crisp
					? 1
					: straggler
						? 0.7
						: 0.85 + 0.45 * hash11(spec.seed + i + 233);
				pool[base + F.depthDim] = dim;
				// Field reuse for sparks: targetX flags the cracklers.
				pool[base + F.targetX] = crackles ? 1 : 0;
				// Stash burst z in targetY (unused for sparks/embers) for future
				// parallax; harmless if ignored by the renderer.
				pool[base + F.targetY] = z;
			});
		}

		// Apex smoke puff(s) + one detonation flash.
		for (let s = 0; s < recipe.smoke; s++) {
			spawnSmoke(origin, spec, s);
		}
		const flashB = spec.intensity === "intro" ? B_FLASH_INTRO : B_FLASH_AMBIENT;
		flashQueue.push({
			pos: { ...origin },
			brightness: flashB,
			size: rand(seededRng(spec.seed + 5), 0.025, 0.05) * (1 - DEPTH_SIZE * spec.depth),
			hue: depthAdjust(spec.colors[0]!, spec.depth),
			dim,
		});
	}

	function expandGlyph(origin: Vec2, spec: LaunchSpec) {
		const points = spec.glyphPoints ?? [];
		const releaseDelaySec = Math.max(
			0.3,
			((spec.releaseAtMs ?? spec.breakMs + 1500) - spec.breakMs) / 1000
		);
		const hue = depthAdjust(spec.colors[0]!, spec.depth);
		const dim = depthDim(spec.depth);
		for (let i = 0; i < points.length; i++) {
			const p = points[i]!;
			appendParticle((base) => {
				pool[base + F.posX] = origin.x;
				pool[base + F.posY] = origin.y;
				// Pop velocity toward target, magnitude dist/0.08 (§5.1).
				const dx = (p.x - origin.x) * aspect;
				const dy = p.y - origin.y;
				const d = Math.hypot(dx, dy) || 1e-4;
				const mag = d / 0.08;
				pool[base + F.velX] = (dx / d) * mag;
				pool[base + F.velY] = (dy / d) * mag;
				pool[base + F.ttl] = releaseDelaySec + 0.9; // hold window + release fade
				pool[base + F.size] = 0.003 * (1 - DEPTH_SIZE * spec.depth);
				pool[base + F.depthDim] = dim;
				pool[base + F.r] = hue.r;
				pool[base + F.g] = hue.g;
				pool[base + F.b] = hue.b;
				pool[base + F.brightness] = B_GLYPH_HOLD;
				pool[base + F.type] = TYPE.SEEKER;
				pool[base + F.seed] = spec.seed + i;
				pool[base + F.targetX] = p.x;
				pool[base + F.targetY] = p.y;
				// Field reuse for seekers: dragScale carries the release delay (s).
				pool[base + F.dragScale] = releaseDelaySec;
			});
		}
	}

	function spawnSmoke(origin: Vec2, spec: LaunchSpec, s: number) {
		appendParticle((base) => {
			pool[base + F.posX] = origin.x + (hash11(spec.seed + s + 41) * 2 - 1) * 0.01;
			pool[base + F.posY] = origin.y + (hash11(spec.seed + s + 43) * 2 - 1) * 0.01;
			pool[base + F.velX] = (hash11(spec.seed + s + 47) * 2 - 1) * 0.02;
			pool[base + F.velY] = -0.02;
			pool[base + F.ttl] = rand(seededRng(spec.seed + s + 51), 1.5, 3.0);
			pool[base + F.size] = 0.01;
			pool[base + F.r] = SMOKE_COLOR.r;
			pool[base + F.g] = SMOKE_COLOR.g;
			pool[base + F.b] = SMOKE_COLOR.b;
			pool[base + F.brightness] = B_SMOKE_MIN;
			pool[base + F.type] = TYPE.SMOKE;
			pool[base + F.seed] = spec.seed + s + 61;
			pool[base + F.dragScale] = 1;
			pool[base + F.depthDim] = depthDim(spec.depth);
		});
	}

	function pickShellColor(spec: LaunchSpec, i: number): Rgb {
		if (spec.colors.length === 1) return spec.colors[0]!;
		// Adjacent duo: split the shell between the two hues.
		return hash11(spec.seed + i + 137) < 0.5 ? spec.colors[0]! : spec.colors[1]!;
	}

	function depthAdjust(hue: Rgb, depth: number): Rgb {
		if (depth <= 0) return hue;
		return scaleChroma(hue, 1 - DEPTH_CHROMA * depth);
	}

	/** Brightness multiplier a launch's `depth` imposes on all of its debris. */
	function depthDim(depth: number): number {
		return depth <= 0 ? 1 : 1 - DEPTH_DIM * depth;
	}

	// A small deterministic rng seeded off an integer, for spawn-time jitter
	// during a detonation (which happens inside step and must stay reproducible).
	function seededRng(seed: number): () => number {
		let s = seed;
		return () => {
			s += 1;
			return hash11(s);
		};
	}

	// ---- step (§7) ----------------------------------------------------------
	function step(dtSeconds: number, wind?: Vec2) {
		const dt = Math.min(dtSeconds, DT_MAX);
		const w = wind ?? sessionWind;

		// 2. Drain the previous frame's deferred spawns.
		if (burstQueue.length) {
			const q = burstQueue;
			burstQueue = [];
			for (let bi = 0; bi < q.length; bi++) expandBurst(q[bi]!);
		}
		if (flashQueue.length) {
			const q = flashQueue;
			flashQueue = [];
			for (let fi = 0; fi < q.length; fi++) {
				const f = q[fi]!;
				appendParticle((base) => {
					pool[base + F.posX] = f.pos.x;
					pool[base + F.posY] = f.pos.y;
					pool[base + F.ttl] = rand(seededRng(seq++ | 0), 0.06, 0.12);
					pool[base + F.size] = f.size;
					pool[base + F.r] = f.hue.r;
					pool[base + F.g] = f.hue.g;
					pool[base + F.b] = f.hue.b;
					pool[base + F.brightness] = f.brightness;
					pool[base + F.type] = TYPE.FLASH;
					pool[base + F.seed] = stepSeed() * 1000;
					pool[base + F.depthDim] = f.dim ?? 1;
				});
			}
		}
		if (sparkQueue.length) {
			const q = sparkQueue;
			sparkQueue = [];
			for (let si = 0; si < q.length; si++) {
				const sp = q[si]!;
				appendParticle((base) => {
					pool[base + F.posX] = sp.pos.x;
					pool[base + F.posY] = sp.pos.y;
					pool[base + F.velX] = sp.vel.x;
					pool[base + F.velY] = sp.vel.y;
					pool[base + F.ttl] = sp.ttl;
					pool[base + F.size] = sp.size;
					pool[base + F.r] = sp.hue.r;
					pool[base + F.g] = sp.hue.g;
					pool[base + F.b] = sp.hue.b;
					pool[base + F.brightness] = B_ASCENT_TAIL;
					pool[base + F.type] = TYPE.SPARK;
					pool[base + F.seed] = sp.seed;
					pool[base + F.dragScale] = 1;
				});
			}
		}

		// 3. Per-live update with swap-remove (re-examine i after a removal). Aging
		// happens exactly once per particle here; type routines only integrate.
		let i = 0;
		while (i < count) {
			const base = i * STRIDE;
			const type = pool[base + F.type]! as ParticleType;

			if (type === TYPE.ROCKET) {
				emitTrail(base, dt);
				integrate(base, type, dt, w);
				// Ascent wobble: a real shell corkscrews slightly on its way up, and
				// the perfectly straight column the integrator draws reads as a wire.
				// Positional only (velocity untouched), and small enough that the
				// apex the launch solved for still holds.
				const wob = pool[base + F.seed]!;
				pool[base + F.posX] =
					pool[base + F.posX]! +
					Math.sin(pool[base + F.age]! * ROCKET_WOBBLE_HZ + hash11(wob) * 6.283) *
						ROCKET_WOBBLE_AMP *
						dt;
			} else if (type === TYPE.SEEKER) {
				stepSeeker(base, dt);
			} else {
				integrate(base, type, dt, w);
				if (type === TYPE.SMOKE) stepSmoke(base, dt);
			}

			pool[base + F.age] = pool[base + F.age]! + dt;
			const lifeT = pool[base + F.ttl]! > 0 ? pool[base + F.age]! / pool[base + F.ttl]! : 1;
			// The launch's depth rides along as a per-particle multiplier: the type
			// curves stay the single source of the shape, depth only scales it.
			pool[base + F.brightness] =
				brightnessCurve(type, base, lifeT) * deathGate(lifeT) * pool[base + F.depthDim]!;

			// §4.5 soft-dim: drift-ins behind the card fade to KEEP_CLEAR_DIM so the
			// haze there stays under the §4.6 ceiling (this brightness feeds the
			// additive accumulation write in writeInstances). Rockets transit and
			// glyph seekers are the show — both exempt — and the branch only runs
			// once a keep-clear rect is set.
			if (keepClear !== null && type !== TYPE.ROCKET && type !== TYPE.SEEKER) {
				const px = pool[base + F.posX]!;
				const py = pool[base + F.posY]!;
				if (px >= keepClear.x0 && px <= keepClear.x1 && py >= keepClear.y0 && py <= keepClear.y1) {
					pool[base + F.brightness] = pool[base + F.brightness]! * KEEP_CLEAR_DIM;
				}
			}

			let removed = false;
			if (lifeT >= 1) {
				// A rocket reaching its ttl detonates: enqueue the shell at the head's
				// current position (drained next frame), then die like any particle.
				if (type === TYPE.ROCKET) {
					const spec = specs.get(pool[base + F.targetX]!);
					if (spec) {
						burstQueue.push({
							origin: { x: pool[base + F.posX]!, y: pool[base + F.posY]! },
							spec,
						});
						specs.delete(pool[base + F.targetX]!);
					}
				}
				removed = true;
			}

			if (removed) {
				// Swap-remove: copy the last live particle into slot i, shrink, and
				// re-examine i (do not advance).
				const last = (count - 1) * STRIDE;
				if (base !== last) pool.copyWithin(base, last, last + STRIDE);
				count--;
			} else {
				i++;
			}
		}
	}

	// Generic semi-implicit Euler with per-type gravity, wind, and drag (§2.1).
	function integrate(base: number, type: ParticleType, dt: number, w: Vec2) {
		const ax = w.x * WIND_SCALE[type];
		const ay = G * GRAV_SCALE[type] + w.y * WIND_SCALE[type];
		let vx = pool[base + F.velX]! + ax * dt;
		let vy = pool[base + F.velY]! + ay * dt;
		const damp = 1 + DRAG[type] * pool[base + F.dragScale]! * dt;
		vx /= damp;
		vy /= damp;
		pool[base + F.velX] = vx;
		pool[base + F.velY] = vy;
		pool[base + F.posX] = pool[base + F.posX]! + (vx / aspect) * dt;
		pool[base + F.posY] = pool[base + F.posY]! + vy * dt;
	}

	// Rocket ascent trail (§4): fractional accumulator in targetY, deferred
	// spawns so the pool is never grown while the per-live loop iterates.
	function emitTrail(base: number, dt: number) {
		let emit = pool[base + F.targetY]! + tier.trailRate * dt;
		const seed = pool[base + F.seed]!;
		const px = pool[base + F.posX]!;
		const py = pool[base + F.posY]!;
		// targetX carries the launch id: the trail wears the launched shell's hue.
		const hue = specs.get(pool[base + F.targetX]!)?.trailHue ?? COMET_TRAIL_HUE;
		let k = 0;
		while (emit >= 1) {
			emit -= 1;
			const j = hash11(seed + pool[base + F.age]! * 1000 + k);
			sparkQueue.push({
				pos: { x: px, y: py },
				// Wider lateral scatter: a rigidly co-linear trail reads as a drawn
				// beam rather than a comet shedding sparks.
				vel: { x: (j * 2 - 1) * 0.035, y: (hash11(j) * 2 - 1) * 0.02 },
				ttl: rand(seededRng(seed + k + 71), 0.22, 0.45),
				size: 0.0018,
				hue,
				seed: seed + k + 500,
			});
			k++;
		}
		pool[base + F.targetY] = emit;
	}

	function stepSeeker(base: number, dt: number) {
		const age = pool[base + F.age]!;
		const releaseDelay = pool[base + F.dragScale]!;
		const tX = pool[base + F.targetX]!;
		const tY = pool[base + F.targetY]!;
		const seed = pool[base + F.seed]!;

		if (age < 0.08) {
			// Pop phase: ballistic toward target, mild drag, no gravity (§5.1).
			let vx = pool[base + F.velX]!;
			let vy = pool[base + F.velY]!;
			const damp = 1 + DRAG[TYPE.SEEKER] * dt;
			vx /= damp;
			vy /= damp;
			pool[base + F.velX] = vx;
			pool[base + F.velY] = vy;
			pool[base + F.posX] = pool[base + F.posX]! + (vx / aspect) * dt;
			pool[base + F.posY] = pool[base + F.posY]! + vy * dt;
		} else if (age < releaseDelay) {
			// Spring phase, per axis in VISUAL units (errX = (targetX−posX)·A).
			// Inlined from springStep (a = −ω²(p−target) − 2ζω·v; v += a·dt;
			// p += v·dt) with ω=6, ζ=0.9 so the held-glyph hot loop mints no
			// per-seeker objects. Kept byte-identical to springStep.
			const omega = 6;
			const zeta = 0.9;
			const px = pool[base + F.posX]! * aspect;
			const ax = -omega * omega * (px - tX * aspect) - 2 * zeta * omega * pool[base + F.velX]!;
			const nvx = pool[base + F.velX]! + ax * dt;
			pool[base + F.velX] = nvx;
			pool[base + F.posX] = (px + nvx * dt) / aspect;
			const py = pool[base + F.posY]!;
			const ay = -omega * omega * (py - tY) - 2 * zeta * omega * pool[base + F.velY]!;
			const nvy = pool[base + F.velY]! + ay * dt;
			pool[base + F.velY] = nvy;
			pool[base + F.posY] = py + nvy * dt;
		} else {
			// Release phase: spring off, gravity on, ballistic fall.
			const vy = pool[base + F.velY]! + G * 1.0 * dt;
			pool[base + F.velY] = vy;
			pool[base + F.posX] = pool[base + F.posX]! + (pool[base + F.velX]! / aspect) * dt;
			pool[base + F.posY] = pool[base + F.posY]! + vy * dt;
		}
	}

	function stepSmoke(base: number, _dt: number) {
		// Two-stage expand: grow size toward 0.05 over life (§2.2 / §3.5).
		const lifeT = pool[base + F.ttl]! > 0 ? pool[base + F.age]! / pool[base + F.ttl]! : 1;
		pool[base + F.size] = lerp(0.01, 0.05, Math.min(1, lifeT));
	}

	function brightnessCurve(type: ParticleType, base: number, lifeT: number): number {
		const seed = pool[base + F.seed]!;
		const age = pool[base + F.age]!;
		switch (type) {
			case TYPE.FLASH:
				// Steep decay: the flash marks the break, it must not sit on top of
				// the shell as a white disc while the sparks are opening.
				return pool[base + F.brightness]! > 0
					? Math.max(pool[base + F.brightness]!, B_FLASH_AMBIENT) * Math.exp(-5.5 * lifeT)
					: B_FLASH_AMBIENT * Math.exp(-5.5 * lifeT);
			case TYPE.SPARK: {
				// Two-stage: fast drop 2.2→~0.9, then cubic ease-in to 0 past 0.7.
				let b = B_SPARK_STEADY + (B_SPARK_FRESH - B_SPARK_STEADY) * Math.exp(-lifeT * 8);
				if (lifeT > 0.7) {
					const u = (lifeT - 0.7) / 0.3;
					b = Math.max(B_SPARK_TERMINAL, b * (1 - u) * (1 - u) * (1 - u));
				}
				// Crackle: flagged sparks chatter on/off at CRACKLE_HZ instead of
				// fading smoothly (field reuse — targetX is free for sparks).
				if (pool[base + F.targetX]! > 0.5) {
					b *= flickerNoise(seed, age, CRACKLE_HZ) > 0.5 ? 1.9 : 0.25;
				}
				return b;
			}
			case TYPE.EMBER: {
				// Irregular flicker 8–14 Hz, ×0.6–2.0, over a slow near-linear fade.
				const freq = 8 + 6 * hash11(seed);
				const mul = 0.6 + 1.4 * flickerNoise(seed, age, freq);
				return B_EMBER_MEAN * mul * (1 - 0.6 * lifeT);
			}
			case TYPE.SMOKE:
				// Rise then fall within the haze ceiling.
				return lerp(B_SMOKE_MIN, B_SMOKE_MAX, Math.sin(Math.min(1, lifeT) * Math.PI));
			case TYPE.SEEKER: {
				const releaseDelay = pool[base + F.dragScale]!;
				if (age < releaseDelay) {
					return B_GLYPH_HOLD * (0.85 + 0.3 * flickerNoise(seed, age, 10));
				}
				// Release pop then decay.
				const rt = (age - releaseDelay) / 0.9;
				return B_GLYPH_RELEASE * Math.exp(-3 * Math.max(0, rt));
			}
			case TYPE.ROCKET:
			default:
				return B_ASCENT_HEAD;
		}
	}

	// ---- writeInstances (§7) -----------------------------------------------
	// Per-sim display scratch: `_dispHue` holds the raw pool hue, `_dispColor`
	// the resolved display color. Reused every particle every frame so the hot
	// loop mints zero objects.
	const _dispHue: Rgb = { r: 0, g: 0, b: 0 };
	const _dispColor: Rgb = { r: 0, g: 0, b: 0 };

	function writeInstances(out: Float32Array): number {
		let n = 0;
		for (let idx = 0; idx < count; idx++) {
			const base = idx * STRIDE;
			const type = pool[base + F.type]! as ParticleType;
			const bright = pool[base + F.brightness]!;
			const lifeT = pool[base + F.ttl]! > 0 ? pool[base + F.age]! / pool[base + F.ttl]! : 1;
			displayColorInto(type, base, lifeT, _dispColor);
			const o = n * 8;
			out[o + 0] = pool[base + F.posX]!;
			out[o + 1] = pool[base + F.posY]!;
			out[o + 2] = pool[base + F.size]!;
			out[o + 3] = _dispColor.r * bright;
			out[o + 4] = _dispColor.g * bright;
			out[o + 5] = _dispColor.b * bright;
			out[o + 6] = pool[base + F.velX]! * STRETCH;
			out[o + 7] = pool[base + F.velY]! * STRETCH;
			n++;
		}
		return n;
	}

	// Resolve a particle's display color into `out` (no allocation). `out` must
	// not alias `_dispHue`.
	function displayColorInto(type: ParticleType, base: number, lifeT: number, out: Rgb): void {
		_dispHue.r = pool[base + F.r]!;
		_dispHue.g = pool[base + F.g]!;
		_dispHue.b = pool[base + F.b]!;
		const seed = pool[base + F.seed]!;
		switch (type) {
			case TYPE.SPARK: {
				const whiteHold = 0.04 + 0.07 * hash11(seed);
				sparkColorAtLifeInto(_dispHue, lifeT, whiteHold, seed, out);
				return;
			}
			case TYPE.EMBER:
				// Cool toward warm-white only as it dims (§1.7).
				mixOklabInto(_dispHue, COOL_END, Math.min(1, lifeT) * 0.5, out);
				return;
			case TYPE.FLASH:
				// White core crossfading to hue as it decays (§3.2).
				mixOklabInto(MAGNESIUM, _dispHue, Math.min(1, lifeT), out);
				return;
			case TYPE.SMOKE:
				out.r = SMOKE_COLOR.r;
				out.g = SMOKE_COLOR.g;
				out.b = SMOKE_COLOR.b;
				return;
			case TYPE.SEEKER:
			case TYPE.ROCKET:
			default:
				out.r = _dispHue.r;
				out.g = _dispHue.g;
				out.b = _dispHue.b;
				return;
		}
	}

	return {
		launch,
		spawnFlash,
		step,
		writeInstances,
		setAspect,
		setKeepClear,
		setSpawnScale,
		reset,
		get count() {
			return count;
		},
		get capacity() {
			return capacity;
		},
		get droppedSpawns() {
			return droppedSpawns;
		},
		get data() {
			return pool;
		},
	};
}

/// <reference types="@webgpu/types" />
// WebGPU HDR renderer for FireworksHdr.
//
// Consumes 8-float particle instances from the DOM/GPU-free Sim (see
// fireworks-shared.ts §7) and renders them into an `rgba16float` accumulation
// buffer, then to a canvas configured with `colorSpace: "display-p3"` and
// `toneMapping: { mode: "extended" }`. On an HDR display the exposure boost
// pushes encoded values above 1.0, which extended tone mapping renders brighter
// than SDR white; browsers that ignore `toneMapping` clamp to SDR and the
// effect still runs (just without the over-white separation).
//
// Honesty invariants (mirrored from fluid-cursor/webgpu-engine.ts):
//   - the configuration is probed on a DETACHED canvas first, because a canvas
//     that has vended a "webgpu" context can never provide a WebGL one — the
//     WebGL2 fallback must stay possible if configure() fails;
//   - `extendedToneMapping` is read back from getConfiguration() and surfaced
//     as data so "webgpu-hdr" can be told apart from a clamped fallback;
//   - renderLevel is "webgpu-hdr" only when extended tone mapping is active AND
//     the display reports `(dynamic-range: high)`;
//   - that same predicate drives the shaders' `sdr` uniform, so an SDR display
//     always gets the exposure-1 soft-knee path even when the browser did keep
//     extended tone mapping (otherwise its highlights clip to white).
//
// Three passes per frame:
//   (a) decay:     accum.read → accum.write × exp(-TRAIL_FADE_RATE·dt)
//   (b) particles: instanced velocity-stretched quads, additive (one/one),
//                  two-lobe gaussian (hot core + soft halo), into accum.write
//                  (loadOp "load"), then swap
//   (c) display:   accum.read → canvas, HDR c·exposure premultiplied, or SDR
//                  soft-knee (§7) + saturation boost.


/**
 * Single global accumulation fade rate (1/s). Per-frame factor is
 * exp(-TRAIL_FADE_RATE·dt); at 60 fps that is ≈0.889, fading a trail to 10% in
 * ~330 ms (AD §3.3 ascent range 350–500 ms). Held deliberately short: the
 * accumulation buffer is what smears a moving particle into a line, so a slower
 * fade turns falling debris into long straight filaments instead of sparks.
 */
export const TRAIL_FADE_RATE = 7.0;

/** Device-pixel-ratio clamp — HDR float buffers are fill-rate heavy. */
const webgpuRendererMAX_DPR = 2;

export interface WebGpuFireworksOptions {
	/** Max instances the buffer must hold (the Sim's capacity). */
	maxInstances: number;
	/** Accumulation resolution scale relative to the canvas (default 1). */
	renderScale?: number;
	/** Initial display exposure multiplier (clamped [1,4]). */
	exposure?: number;
}

export interface FrameUniforms {
	/** Display exposure multiplier (clamped [1,4] internally). */
	exposure: number;
}

/**
 * Renderer control surface owned by the component. The rAF loop lives in the
 * component; it calls `frame` once per tick with the live instance data.
 */
export interface FireworksEngineHandle {
	/** Render one frame: decay, additive particles, display. */
	frame(
		dt: number,
		instanceData: Float32Array<ArrayBuffer>,
		liveCount: number,
		uniforms: FrameUniforms
	): void;
	/** Reconcile the drawing buffer + accumulation textures with the CSS size. */
	resizeIfNeeded(): void;
	/**
	 * Set the accumulation-buffer resolution scale (relative to the canvas) and
	 * rebuild the accumulation textures at the new scale. Used by the component's
	 * adaptive downgrade to shed GPU fill-rate. No-op where there is no separate
	 * accumulation buffer (WebGL2 Path B).
	 */
	setRenderScale(scale: number): void;
	/** Whether the browser actually kept extended tone mapping (true HDR path). */
	readonly extendedToneMapping: boolean;
	/** "webgpu-hdr" or "webgpu-sdr" (never a webgl-* / none level here). */
	readonly renderLevel: FireworksRenderLevel;
	readonly lost: boolean;
	readonly instanceCapacity: number;
	destroy(): void;
}

const ACCUM_FORMAT: GPUTextureFormat = "rgba16float";
const webgpuRendererINSTANCE_FLOATS = 8;
const webgpuRendererINSTANCE_STRIDE = webgpuRendererINSTANCE_FLOATS * 4; // bytes

const WGSL = /* wgsl */ `
// ---- shared fullscreen-triangle vertex ------------------------------------
struct FSOut {
	@builtin(position) pos: vec4f,
	@location(0) uv: vec2f,
}

@vertex
fn vs_fullscreen(@builtin(vertex_index) i: u32) -> FSOut {
	var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(-1.0, 1.0), vec2f(3.0, 1.0));
	var out: FSOut;
	out.pos = vec4f(p[i], 0.0, 1.0);
	// v=0 is the top texel row (top-left origin, matching normalized positions).
	out.uv = vec2f(p[i].x, -p[i].y) * 0.5 + 0.5;
	return out;
}

// ---- (a) decay ------------------------------------------------------------
struct DecayU { fade: f32, _pad0: f32, _pad1: f32, _pad2: f32 }
@group(0) @binding(0) var<uniform> du: DecayU;
@group(0) @binding(1) var accumSmp: sampler;
@group(0) @binding(2) var accumTex: texture_2d<f32>;

@fragment
fn fs_decay(in: FSOut) -> @location(0) vec4f {
	return textureSample(accumTex, accumSmp, in.uv) * du.fade;
}

// ---- (b) particles --------------------------------------------------------
struct ParticleU { aspect: f32, sdr: f32, coreScale: f32, _pad: f32 }
@group(0) @binding(0) var<uniform> pu: ParticleU;

// Quad oversize so the halo can fall to zero before the geometry ends.
const QUAD_PAD: f32 = 1.35;

struct PVOut {
	@builtin(position) pos: vec4f,
	@location(0) local: vec2f,  // quad-local coords in [-1,1]
	@location(1) color: vec3f,
}

@vertex
fn vs_particle(
	@builtin(vertex_index) vi: u32,
	@location(0) iPos: vec2f,     // normalized [0,1], top-left origin
	@location(1) iSize: f32,      // half-size in screen-heights
	@location(2) iColor: vec3f,   // linear RGB · brightness
	@location(3) iVel: vec2f,     // velocity · STRETCH (screen-height displacement)
) -> PVOut {
	// 4-vertex triangle strip corners.
	var corners = array<vec2f, 4>(
		vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(1.0, 1.0)
	);
	let c = corners[vi];

	// SDR trades brightness headroom for size — bigger, not brighter (§7.4).
	let size = iSize * select(1.0, pu.coreScale, pu.sdr > 0.5);

	// Velocity-stretch: major axis along velocity, clamped 1–2.5× the minor.
	let velLen = length(iVel);
	var dir = vec2f(1.0, 0.0);
	if (velLen > 1e-6) { dir = iVel / velLen; }
	let perp = vec2f(-dir.y, dir.x);
	// QUAD_PAD gives the halo room to reach zero INSIDE the quad; the fragment
	// keeps the gaussian in un-padded units so the visible size is unchanged.
	let minorHalf = size * QUAD_PAD;
	let majorHalf = clamp(size + velLen, size, size * 2.5) * QUAD_PAD;

	// Offset in isotropic screen-height units, then map to [0,1] (x compressed
	// by aspect) and to NDC (flip y for the top-left origin).
	let off = dir * (majorHalf * c.x) + perp * (minorHalf * c.y);
	let p01 = iPos + vec2f(off.x / pu.aspect, off.y);
	let ndc = vec2f(p01.x * 2.0 - 1.0, 1.0 - p01.y * 2.0);

	var out: PVOut;
	out.pos = vec4f(ndc, 0.0, 1.0);
	out.local = c * QUAD_PAD;
	out.color = iColor;
	return out;
}

@fragment
fn fs_particle(in: PVOut) -> @location(0) vec4f {
	// Two-lobe gaussian: tight hot core + soft wide halo.
	let r2 = dot(in.local, in.local);
	let core = exp(-r2 * 6.0);
	let halo = exp(-r2 * 1.6) * 0.35;
	// Window it to exactly zero at the quad edge. The halo alone still carries
	// ~7% of its peak there, and additive blending turns that step into a
	// hard-edged square around anything bright (a flash reads as a lit box).
	let win = smoothstep(QUAD_PAD, QUAD_PAD * 0.6, sqrt(r2));
	let intensity = (core + halo) * win;
	// Additive (one/one): premultiplied contribution.
	return vec4f(in.color * intensity, intensity);
}

// ---- (c) display ----------------------------------------------------------
struct DisplayU { exposure: f32, sdr: f32, knee: f32, satBoost: f32 }
@group(0) @binding(0) var<uniform> disp: DisplayU;
@group(0) @binding(1) var dispSmp: sampler;
@group(0) @binding(2) var dispTex: texture_2d<f32>;

fn softKnee(x: f32, knee: f32) -> f32 {
	// Below the knee: identity. Above: asymptotic approach to 1.0 (§7.2).
	if (x <= knee) { return x; }
	let over = x - knee;
	let span = max(1.0 - knee, 1e-3);
	return knee + span * (1.0 - exp(-over / span));
}

@fragment
fn fs_display(in: FSOut) -> @location(0) vec4f {
	let c = max(textureSample(dispTex, dispSmp, in.uv).rgb, vec3f(0.0));

	if (disp.sdr > 0.5) {
		// SDR: exposure pinned to 1.0, soft-knee compression, saturation lift.
		var k = vec3f(softKnee(c.r, disp.knee), softKnee(c.g, disp.knee), softKnee(c.b, disp.knee));
		let luma = dot(k, vec3f(0.2126, 0.7152, 0.0722));
		k = mix(vec3f(luma), k, 1.0 + disp.satBoost);
		let a = min(max(k.r, max(k.g, k.b)), 1.0);
		return vec4f(clamp(k, vec3f(0.0), vec3f(1.0)), a);
	}

	// HDR: encoded values above 1.0 render brighter than SDR white. Alpha stays
	// clamped for premultiplied compositing; color intentionally exceeds it.
	let a = min(max(c.r, max(c.g, c.b)), 1.0);
	return vec4f(c * disp.exposure, a);
}
`;

function webgpuRendererScaleByPixelRatio(input: number): number {
	const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, webgpuRendererMAX_DPR);
	return Math.floor(input * dpr);
}

interface DoubleTex {
	read: GPUTexture;
	write: GPUTexture;
	readView: GPUTextureView;
	writeView: GPUTextureView;
	width: number;
	height: number;
	swap(): void;
}

/**
 * Build the WebGPU renderer, or `null` when WebGPU is unavailable / rejected
 * (the caller then tries the WebGL2 path, or gives up silently).
 */
export async function startWebGpuFireworks(
	canvas: HTMLCanvasElement,
	opts: WebGpuFireworksOptions
): Promise<FireworksEngineHandle | null> {
	try {
		const gpu = navigator.gpu;
		if (!gpu) return null;
		const adapter = await gpu.requestAdapter();
		if (!adapter) return null;
		const device = await adapter.requestDevice();

		const configuration = {
			device,
			format: ACCUM_FORMAT,
			alphaMode: "premultiplied",
			colorSpace: "display-p3",
			toneMapping: { mode: "extended" },
		} as GPUCanvasConfiguration;

		// Probe on a detached canvas first (see file header — keeps the WebGL2
		// fallback possible if configure() throws).
		try {
			const probe = document.createElement("canvas").getContext("webgpu");
			if (!probe) {
				device.destroy();
				return null;
			}
			probe.configure(configuration);
			probe.unconfigure();
		} catch {
			device.destroy();
			return null;
		}

		const maybeContext = canvas.getContext("webgpu");
		if (!maybeContext) {
			device.destroy();
			return null;
		}
		const context: GPUCanvasContext = maybeContext;
		context.configure(configuration);

		// Surface whether extended tone mapping actually stuck (data, not just a
		// DEV log) so the render level is honest.
		let extendedToneMapping = false;
		try {
			const applied = context.getConfiguration?.() as
				| (GPUCanvasConfiguration & { toneMapping?: { mode?: string } })
				| null;
			extendedToneMapping = applied?.toneMapping?.mode === "extended";
		} catch {
			// getConfiguration unsupported (e.g. Safari): assume clamped output.
		}

		// Extended tone mapping only proves the browser kept the configuration —
		// an SDR display still clamps — so true HDR output requires both. Sampled
		// once; it does not follow the window to another monitor.
		const hdrDisplay =
			typeof window !== "undefined" && typeof window.matchMedia === "function"
				? window.matchMedia("(dynamic-range: high)").matches
				: false;
		// The single HDR predicate: the shaders' SDR path and the reported render
		// level must never disagree, or an SDR display gets HDR exposure and
		// clips its highlights while the handle claims "webgpu-sdr".
		const hdrOutput = extendedToneMapping && hdrDisplay;

		let destroyed = false;
		let lost = false;
		device.lost.then(() => {
			lost = true;
		});

		const module = device.createShaderModule({ code: WGSL });
		let renderScale = opts.renderScale ?? 1;
		const instanceCapacity = Math.max(1, opts.maxInstances);
		let exposure = webgpuRendererClampExposure(opts.exposure ?? EXPOSURE_AMBIENT);

		// --- layouts + pipelines ---------------------------------------------
		const fsLayout = device.createBindGroupLayout({
			entries: [
				{ binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
				{ binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: "filtering" } },
				{ binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "float" } },
			],
		});
		const particleLayout = device.createBindGroupLayout({
			entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: "uniform" } }],
		});

		const decayPipeline = device.createRenderPipeline({
			layout: device.createPipelineLayout({ bindGroupLayouts: [fsLayout] }),
			vertex: { module, entryPoint: "vs_fullscreen" },
			fragment: { module, entryPoint: "fs_decay", targets: [{ format: ACCUM_FORMAT }] },
			primitive: { topology: "triangle-list" },
		});

		const particlePipeline = device.createRenderPipeline({
			layout: device.createPipelineLayout({ bindGroupLayouts: [particleLayout] }),
			vertex: {
				module,
				entryPoint: "vs_particle",
				buffers: [
					{
						arrayStride: webgpuRendererINSTANCE_STRIDE,
						stepMode: "instance",
						attributes: [
							{ shaderLocation: 0, offset: 0, format: "float32x2" }, // pos
							{ shaderLocation: 1, offset: 8, format: "float32" }, // size
							{ shaderLocation: 2, offset: 12, format: "float32x3" }, // color
							{ shaderLocation: 3, offset: 24, format: "float32x2" }, // vel
						],
					},
				],
			},
			fragment: {
				module,
				entryPoint: "fs_particle",
				targets: [
					{
						format: ACCUM_FORMAT,
						blend: {
							color: { srcFactor: "one", dstFactor: "one", operation: "add" },
							alpha: { srcFactor: "one", dstFactor: "one", operation: "add" },
						},
					},
				],
			},
			primitive: { topology: "triangle-strip" },
		});

		const displayPipeline = device.createRenderPipeline({
			layout: device.createPipelineLayout({ bindGroupLayouts: [fsLayout] }),
			vertex: { module, entryPoint: "vs_fullscreen" },
			fragment: { module, entryPoint: "fs_display", targets: [{ format: ACCUM_FORMAT }] },
			primitive: { topology: "triangle-list" },
		});

		const sampler = device.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge",
		});

		// --- buffers ----------------------------------------------------------
		const decayU = device.createBuffer({
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
		});
		const particleU = device.createBuffer({
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
		});
		const displayU = device.createBuffer({
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
		});
		const instanceBuffer = device.createBuffer({
			size: instanceCapacity * webgpuRendererINSTANCE_STRIDE,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
		});
		const particleBindGroup = device.createBindGroup({
			layout: particleLayout,
			entries: [{ binding: 0, resource: { buffer: particleU } }],
		});

		const scratch4 = new Float32Array(4);

		// --- accumulation textures -------------------------------------------
		let accum: DoubleTex | null = null;
		// The ping-pong has exactly two orientations, so the decay/display bind
		// groups are precomputed once per texture generation (one pair per stable
		// view) and selected by reference each frame — no per-frame createBindGroup.
		let accumViewA: GPUTextureView | null = null;
		let bgDecayA: GPUBindGroup | null = null;
		let bgDecayB: GPUBindGroup | null = null;
		let bgDisplayA: GPUBindGroup | null = null;
		let bgDisplayB: GPUBindGroup | null = null;

		function makeTexture(w: number, h: number): GPUTexture {
			return device.createTexture({
				size: { width: w, height: h },
				format: ACCUM_FORMAT,
				usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
			});
		}

		function makeDoubleTex(w: number, h: number): DoubleTex {
			const a = makeTexture(w, h);
			const b = makeTexture(w, h);
			return {
				read: a,
				write: b,
				readView: a.createView(),
				writeView: b.createView(),
				width: w,
				height: h,
				swap() {
					const t = this.read;
					const tv = this.readView;
					this.read = this.write;
					this.readView = this.writeView;
					this.write = t;
					this.writeView = tv;
				},
			};
		}

		function bindGroupFor(uniform: GPUBuffer, texView: GPUTextureView): GPUBindGroup {
			return device.createBindGroup({
				layout: fsLayout,
				entries: [
					{ binding: 0, resource: { buffer: uniform } },
					{ binding: 1, resource: sampler },
					{ binding: 2, resource: texView },
				],
			});
		}

		function initTextures(w: number, h: number) {
			const aw = Math.max(1, Math.round(w * renderScale));
			const ah = Math.max(1, Math.round(h * renderScale));
			if (accum && accum.width === aw && accum.height === ah) return;
			accum?.read.destroy();
			accum?.write.destroy();
			accum = makeDoubleTex(aw, ah);
			// Capture the two stable views (readView/writeView never change identity,
			// only which role they play), and build the decay/display bind group for
			// each. `frame` picks the pair matching the current read view.
			accumViewA = accum.readView;
			bgDecayA = bindGroupFor(decayU, accum.readView);
			bgDecayB = bindGroupFor(decayU, accum.writeView);
			bgDisplayA = bindGroupFor(displayU, accum.readView);
			bgDisplayB = bindGroupFor(displayU, accum.writeView);
		}

		function resizeIfNeeded() {
			if (destroyed || lost) return;
			const w = webgpuRendererScaleByPixelRatio(canvas.clientWidth);
			const h = webgpuRendererScaleByPixelRatio(canvas.clientHeight);
			if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
				canvas.width = w;
				canvas.height = h;
				initTextures(w, h);
			}
		}

		function setRenderScale(scale: number) {
			if (destroyed || lost) return;
			const next = Number.isFinite(scale) ? Math.max(0.25, Math.min(1, scale)) : 1;
			if (next === renderScale) return;
			renderScale = next;
			// Rebuild the accumulation textures at the new scale (initTextures sees a
			// different aw/ah and swaps in fresh textures).
			if (canvas.width > 0 && canvas.height > 0) initTextures(canvas.width, canvas.height);
		}

		function frame(
			dt: number,
			instanceData: Float32Array<ArrayBuffer>,
			liveCount: number,
			uniforms: FrameUniforms
		) {
			if (destroyed || lost || !accum) return;
			exposure = webgpuRendererClampExposure(uniforms.exposure);
			const sdr = hdrOutput ? 0 : 1;
			const count = Math.max(0, Math.min(liveCount, instanceCapacity));

			// Upload live instances (float count must be a multiple of 4 for
			// writeBuffer; webgpuRendererINSTANCE_FLOATS=8 keeps that true).
			if (count > 0) {
				device.queue.writeBuffer(instanceBuffer, 0, instanceData, 0, count * webgpuRendererINSTANCE_FLOATS);
			}

			// Decay uniform: per-frame multiplicative fade.
			scratch4.fill(0);
			scratch4[0] = Math.exp(-TRAIL_FADE_RATE * Math.max(0, dt));
			device.queue.writeBuffer(decayU, 0, scratch4);

			// Particle uniform: aspect + SDR flags.
			scratch4.fill(0);
			scratch4[0] = canvas.width / Math.max(1, canvas.height);
			scratch4[1] = sdr;
			scratch4[2] = 1.4; // SDR_CORE_SCALE
			device.queue.writeBuffer(particleU, 0, scratch4);

			// Display uniform.
			scratch4.fill(0);
			scratch4[0] = exposure;
			scratch4[1] = sdr;
			scratch4[2] = 0.8; // SDR_KNEE_START
			scratch4[3] = 0.12; // SDR_SAT_BOOST
			device.queue.writeBuffer(displayU, 0, scratch4);

			const encoder = device.createCommandEncoder();

			// (a) decay: accum.read → accum.write. Pick the precomputed bind group
			// whose bound texture is the current read view (reference compare — the
			// swap only reassigns roles, never the view identities).
			const readIsA = accum.readView === accumViewA;
			const decayBindGroup = readIsA ? bgDecayA! : bgDecayB!;
			runFullscreen(encoder, decayPipeline, decayBindGroup, accum.writeView, "clear");

			// (b) particles: additive into accum.write, preserving the decayed copy.
			if (count > 0) {
				const pass = encoder.beginRenderPass({
					colorAttachments: [{ view: accum.writeView, loadOp: "load", storeOp: "store" }],
				});
				pass.setPipeline(particlePipeline);
				pass.setBindGroup(0, particleBindGroup);
				pass.setVertexBuffer(0, instanceBuffer);
				pass.draw(4, count);
				pass.end();
			}

			// The freshly-written buffer becomes the read buffer for display and for
			// next frame's decay. After the swap the read view has flipped, so the
			// display bind group is the OTHER orientation.
			accum.swap();
			const displayBindGroup = readIsA ? bgDisplayB! : bgDisplayA!;

			// (c) display: accum.read → canvas.
			runFullscreen(
				encoder,
				displayPipeline,
				displayBindGroup,
				context.getCurrentTexture().createView(),
				"clear"
			);

			device.queue.submit([encoder.finish()]);
		}

		function runFullscreen(
			encoder: GPUCommandEncoder,
			pipeline: GPURenderPipeline,
			bindGroup: GPUBindGroup,
			target: GPUTextureView,
			loadOp: GPULoadOp
		) {
			const pass = encoder.beginRenderPass({
				colorAttachments: [
					{ view: target, loadOp, storeOp: "store", clearValue: { r: 0, g: 0, b: 0, a: 0 } },
				],
			});
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, bindGroup);
			pass.draw(3);
			pass.end();
		}

		const renderLevel: FireworksRenderLevel = hdrOutput ? "webgpu-hdr" : "webgpu-sdr";

		// Prime the drawing buffer + accumulation textures at the current size.
		{
			const w = webgpuRendererScaleByPixelRatio(canvas.clientWidth) || 1;
			const h = webgpuRendererScaleByPixelRatio(canvas.clientHeight) || 1;
			canvas.width = w;
			canvas.height = h;
			initTextures(w, h);
		}

		return {
			frame,
			resizeIfNeeded,
			setRenderScale,
			extendedToneMapping,
			renderLevel,
			get lost() {
				return lost;
			},
			instanceCapacity,
			destroy() {
				destroyed = true;
				accum?.read.destroy();
				accum?.write.destroy();
				device.destroy();
			},
		};
	} catch {
		return null;
	}
}

function webgpuRendererClampExposure(v: number): number {
	if (!Number.isFinite(v)) return 1;
	return Math.max(1, Math.min(4, v));
}

// STRETCH is re-exported for callers that build instance data by hand; the
// component uses the Sim's writeInstances which already bakes it in.


// WebGL2 fallback renderer for FireworksHdr.
//
// The counterpart to webgpu-renderer.ts: same `FireworksEngineHandle` seam,
// same 8-float instance format, same renderer-agnostic Sim (fireworks-shared.ts)
// — so FireworksHdr.svelte drives WebGPU and WebGL2 through one code path. This
// is the path taken when WebGPU is unavailable or its canvas configuration is
// rejected (Firefox/Safari without WebGPU, headless, blocked adapters, …).
//
// WebGL has no extended tone mapping: the drawing buffer clamps at 1.0, so the
// output is ALWAYS SDR (the §7 soft-knee ladder, never over-white). The only
// HDR-adjacent lever is a `display-p3` drawing buffer — a wider gamut, more
// saturated, but still SDR luminance. Honesty invariant (mirrored from
// fluid-cursor): the color space is READ BACK after assignment, because setting
// an unsupported value silently leaves the buffer in sRGB; renderLevel is
// "webgl-p3" only when the read-back confirms it, else "webgl-sdr".
//
// Two rendering strategies, chosen by float-buffer support:
//
//   Path A — float accumulation (EXT_color_buffer_float present):
//     Ping-pong two RGBA16F textures, exactly like the WebGPU passes:
//       (a) decay    accum.read × exp(-TRAIL_FADE_RATE·dt) → accum.write
//       (b) particles additive (one/one) velocity-stretched two-lobe quads
//                     into accum.write (kept, not cleared), then swap
//       (c) display  accum.read → default framebuffer, SDR soft-knee ladder
//                     applied to the ACCUMULATED sum (§7 done properly).
//
//   Path B — no float buffers (the honest cheapest fallback):
//     There is no HDR buffer to accumulate into, so render straight to the
//     default framebuffer with `preserveDrawingBuffer` and a blend-based decay:
//       (a) a fullscreen quad multiplies the framebuffer (rgb+alpha) by
//           exp(-TRAIL_FADE_RATE·dt) via blendFuncSeparate(ZERO, 1-SRC_ALPHA);
//       (b) additive particles with the SDR ladder baked PER-PARTICLE (soft-knee
//           + saturation lift) since there is no separate display pass.
//     Trade-off: the tone map is per-particle rather than post-accumulation and
//     the 8-bit buffer hard-clips where bright particles overlap, so trails are
//     a touch weaker and dense cores clip — an accepted degradation (the frame
//     is mostly deep black with surgical bright points, so overlap is rare).


/** Device-pixel-ratio clamp (matches the WebGPU renderer — fill-rate is the cap). */
const webgl2RendererMAX_DPR = 2;

const webgl2RendererINSTANCE_FLOATS = 8;
const webgl2RendererINSTANCE_STRIDE = webgl2RendererINSTANCE_FLOATS * 4; // bytes

export interface WebGl2FireworksOptions {
	/** Max instances the buffer must hold (the resolved tier's capacity). */
	maxInstances: number;
	/** Accumulation resolution scale relative to the canvas (default 1). */
	renderScale?: number;
	/** Initial display exposure — accepted for parity; SDR pins it to 1.0. */
	exposure?: number;
	/** Attempt a `display-p3` drawing buffer (wide-gamut fallback). Default true. */
	hdr?: boolean;
}

function webgl2RendererScaleByPixelRatio(input: number): number {
	const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, webgl2RendererMAX_DPR);
	return Math.floor(input * dpr);
}

/**
 * Whether RGBA16F is color-renderable (EXT_color_buffer_float) on this GPU,
 * checked on a throwaway context so the real canvas can be created with the
 * right `preserveDrawingBuffer` before its one-shot context attributes lock in.
 * Extension availability is a driver capability, so the probe generalizes to
 * the real context. Returns false (→ keep preserveDrawingBuffer) if anything is
 * unavailable, which is the safe default.
 */
function probeFloatAccum(): boolean {
	if (typeof document === "undefined") return false;
	try {
		const probe = document.createElement("canvas").getContext("webgl2");
		if (!probe) return false;
		const has = !!probe.getExtension("EXT_color_buffer_float");
		// Free the probe context promptly rather than waiting for GC.
		probe.getExtension("WEBGL_lose_context")?.loseContext();
		return has;
	} catch {
		return false;
	}
}

// ---- GLSL ES 3.00 shaders ---------------------------------------------------
// Ports of the WGSL in webgpu-renderer.ts. The velocity-stretch and two-lobe
// gaussian math is identical; only the SDR ladder placement differs by path.

const FULLSCREEN_VS = /* glsl */ `#version 300 es
// Fullscreen triangle from gl_VertexID; uv round-trips y consistently with the
// particle pass (clip.y = 1 - 2·posY there, uv = clip·0.5+0.5 here), so nothing
// is flipped and rockets rise upward.
const vec2 P[3] = vec2[3](vec2(-1.0, -3.0), vec2(-1.0, 1.0), vec2(3.0, 1.0));
out vec2 vUv;
void main() {
	vec2 p = P[gl_VertexID];
	gl_Position = vec4(p, 0.0, 1.0);
	vUv = p * 0.5 + 0.5;
}`;

const DECAY_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uAccum;
uniform float uFade;
out vec4 frag;
void main() {
	frag = texture(uAccum, vUv) * uFade;
}`;

// Shared soft-knee — byte-for-byte the WGSL `softKnee` and the JS `softKnee`
// in fireworks-shared.ts.
const SOFT_KNEE_GLSL = /* glsl */ `
float softKnee(float x, float knee) {
	if (x <= knee) return x;
	float over = x - knee;
	float span = max(1.0 - knee, 1e-3);
	return knee + span * (1.0 - exp(-over / span));
}
vec3 sdrLadder(vec3 c, float knee, float sat) {
	vec3 k = vec3(softKnee(c.r, knee), softKnee(c.g, knee), softKnee(c.b, knee));
	float luma = dot(k, vec3(0.2126, 0.7152, 0.0722));
	return mix(vec3(luma), k, 1.0 + sat);
}`;

const DISPLAY_FS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uAccum;
uniform float uKnee;
uniform float uSat;
out vec4 frag;
${SOFT_KNEE_GLSL}
void main() {
	// SDR always: exposure pinned to 1.0, soft-knee on the accumulated sum,
	// saturation lift, alpha clamped for premultiplied compositing.
	vec3 c = max(texture(uAccum, vUv).rgb, vec3(0.0));
	vec3 k = sdrLadder(c, uKnee, uSat);
	float a = min(max(k.r, max(k.g, k.b)), 1.0);
	frag = vec4(clamp(k, vec3(0.0), vec3(1.0)), a);
}`;

const PARTICLE_VS = /* glsl */ `#version 300 es
layout(location = 0) in vec2 iPos;    // normalized [0,1], top-left origin
layout(location = 1) in float iSize;  // half-size in screen-heights
layout(location = 2) in vec3 iColor;  // linear RGB · brightness
layout(location = 3) in vec2 iVel;    // velocity · STRETCH (screen-height displacement)
uniform float uAspect;
uniform float uCoreScale; // SDR trades headroom for size (§7.4); always on in WebGL
out vec2 vLocal;
out vec3 vColor;
const vec2 C[4] = vec2[4](vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(-1.0, 1.0), vec2(1.0, 1.0));
// Quad oversize so the halo can fall to zero before the geometry ends.
const float QUAD_PAD = 1.35;
void main() {
	vec2 c = C[gl_VertexID];
	float size = iSize * uCoreScale;
	float velLen = length(iVel);
	vec2 dir = velLen > 1e-6 ? iVel / velLen : vec2(1.0, 0.0);
	vec2 perp = vec2(-dir.y, dir.x);
	float minorHalf = size * QUAD_PAD;
	float majorHalf = clamp(size + velLen, size, size * 2.5) * QUAD_PAD;
	vec2 off = dir * (majorHalf * c.x) + perp * (minorHalf * c.y);
	vec2 p01 = iPos + vec2(off.x / uAspect, off.y);
	vec2 ndc = vec2(p01.x * 2.0 - 1.0, 1.0 - p01.y * 2.0);
	gl_Position = vec4(ndc, 0.0, 1.0);
	vLocal = c * QUAD_PAD;
	vColor = iColor;
}`;

// Windowed to exactly zero at the quad edge — an unwindowed halo still carries
// ~7% there, which additive blending shows as a hard-edged square.
const PARTICLE_LOBE_GLSL = /* glsl */ `
	const float QUAD_PAD = 1.35;
	float r2 = dot(vLocal, vLocal);
	float core = exp(-r2 * 6.0);
	float halo = exp(-r2 * 1.6) * 0.35;
	float win = smoothstep(QUAD_PAD, QUAD_PAD * 0.6, sqrt(r2));
	float intensity = (core + halo) * win;`;

// Path A particle fragment: raw premultiplied HDR contribution; the display
// pass owns the SDR ladder.
const PARTICLE_FS_ACCUM = /* glsl */ `#version 300 es
precision highp float;
in vec2 vLocal;
in vec3 vColor;
out vec4 frag;
void main() {
${PARTICLE_LOBE_GLSL}
	frag = vec4(vColor * intensity, intensity);
}`;

// Path B particle fragment: no display pass, so the SDR ladder is baked in per
// particle before the additive write clips against the 8-bit framebuffer.
const PARTICLE_FS_DIRECT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vLocal;
in vec3 vColor;
uniform float uKnee;
uniform float uSat;
out vec4 frag;
${SOFT_KNEE_GLSL}
void main() {
${PARTICLE_LOBE_GLSL}
	vec3 c = sdrLadder(vColor * intensity, uKnee, uSat);
	float a = min(max(c.r, max(c.g, c.b)), 1.0);
	frag = vec4(clamp(c, vec3(0.0), vec3(1.0)), a);
}`;

// Path B fade: a fullscreen black quad whose alpha carries the decay factor.
// blendFuncSeparate(ZERO, 1-SRC_ALPHA) multiplies the whole framebuffer
// (rgb AND alpha) by exp(-rate·dt), so empty sky decays back to transparent.
const FADE_FS = /* glsl */ `#version 300 es
precision highp float;
uniform float uAlpha;
out vec4 frag;
void main() {
	frag = vec4(0.0, 0.0, 0.0, uAlpha);
}`;

function compileShader(
	gl: WebGL2RenderingContext,
	type: number,
	source: string
): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

function linkProgram(
	gl: WebGL2RenderingContext,
	vsSrc: string,
	fsSrc: string
): WebGLProgram | null {
	const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
	const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
	if (!vs || !fs) {
		if (vs) gl.deleteShader(vs);
		if (fs) gl.deleteShader(fs);
		return null;
	}
	const program = gl.createProgram();
	if (!program) {
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		return null;
	}
	gl.attachShader(program, vs);
	gl.attachShader(program, fs);
	gl.linkProgram(program);
	// Shaders are flagged for deletion; they are freed once detached with the
	// program at destroy() (or immediately if linking failed).
	gl.deleteShader(vs);
	gl.deleteShader(fs);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}
	return program;
}

interface DoubleFbo {
	readTex: WebGLTexture;
	writeTex: WebGLTexture;
	readFbo: WebGLFramebuffer;
	writeFbo: WebGLFramebuffer;
	width: number;
	height: number;
	swap(): void;
}

/**
 * Build the WebGL2 fallback renderer, or `null` when WebGL2 is unavailable (no
 * context, missing programs) — the caller then gives up silently (no onReady).
 * Synchronous: WebGL has no async init, but the shape matches the WebGPU seam so
 * the component treats `await startWebGpu…` and `startWebGl2…` uniformly.
 */
export function startWebGl2Fireworks(
	canvas: HTMLCanvasElement,
	opts: WebGl2FireworksOptions
): FireworksEngineHandle | null {
	// Only Path B (no float accumulation) reads the previous frame back for its
	// blend-based decay and therefore needs `preserveDrawingBuffer`; Path A never
	// touches the default framebuffer between frames. Context attributes are
	// fixed at creation and the extension query that selects the path needs a
	// context, so probe a throwaway context first (mirrors the WebGPU
	// detached-probe pattern in webgpu-renderer.ts). EXT_color_buffer_float is a
	// driver capability, so the probe and the real context agree on the same GPU.
	const wantFloatAccum = probeFloatAccum();

	let gl: WebGL2RenderingContext | null;
	try {
		gl = canvas.getContext("webgl2", {
			alpha: true,
			antialias: false,
			depth: false,
			stencil: false,
			premultipliedAlpha: true,
			// False on Path A (the common HDR-float fallback) — a real fill-rate/
			// memory saving; true only where Path B's frame-to-frame readback needs it.
			preserveDrawingBuffer: !wantFloatAccum,
		}) as WebGL2RenderingContext | null;
	} catch {
		gl = null;
	}
	if (!gl) return null;
	const glc = gl; // non-null alias for closures

	// HDR-adjacent: a display-p3 drawing buffer. Assigning an unsupported value
	// silently no-ops, so the property is READ BACK to decide the honest level.
	const wantP3 = opts.hdr ?? true;
	let renderLevel: FireworksRenderLevel = "webgl-sdr";
	if (wantP3 && "drawingBufferColorSpace" in glc) {
		try {
			(
				glc as WebGL2RenderingContext & { drawingBufferColorSpace: string }
			).drawingBufferColorSpace = "display-p3";
			if (
				(glc as WebGL2RenderingContext & { drawingBufferColorSpace: string })
					.drawingBufferColorSpace === "display-p3"
			) {
				renderLevel = "webgl-p3";
			}
		} catch {
			// Unsupported color space: the buffer stays sRGB (webgl-sdr).
		}
	}

	// Float accumulation needs RGBA16F to be color-renderable (this extension) —
	// its absence selects the blend-based Path B. RGBA16F is texture-filterable
	// in core WebGL2, so no linear-filter extension is required.
	const floatAccum = !!glc.getExtension("EXT_color_buffer_float");

	// Defensive: the probe and the real context should always agree on the same
	// GPU. If they somehow disagree such that we disabled preserveDrawingBuffer
	// (expecting Path A) but the real context lacks float — Path B without its
	// required readback — bail cleanly rather than render a flickering buffer.
	// (No listeners/resources are allocated yet at this point.)
	if (wantFloatAccum && !floatAccum) {
		return null;
	}

	let renderScale = opts.renderScale ?? 1;
	const instanceCapacity = Math.max(1, opts.maxInstances);
	// Accepted for API parity; the SDR path never applies exposure (§7.1), so it
	// is only stored for potential diagnostics.
	let exposure = webgl2RendererClampExposure(opts.exposure ?? EXPOSURE_AMBIENT);

	let destroyed = false;
	let lost = false;
	function onContextLost(e: Event) {
		e.preventDefault(); // a prevented default keeps restore possible; we just stop
		lost = true;
	}
	canvas.addEventListener("webglcontextlost", onContextLost, false);

	// --- GPU resources -------------------------------------------------------
	// All declared up front (and initialized to null) so `cleanupPartial` can run
	// at any early bail without tripping the temporal dead zone.
	let accum: DoubleFbo | null = null;
	let particleProgram: WebGLProgram | null = null;
	let decayProgram: WebGLProgram | null = null;
	let displayProgram: WebGLProgram | null = null;
	let fadeProgram: WebGLProgram | null = null;
	let instanceBuffer: WebGLBuffer | null = null;
	let particleVao: WebGLVertexArrayObject | null = null;
	let fullscreenVao: WebGLVertexArrayObject | null = null;

	function cleanupPartial() {
		canvas.removeEventListener("webglcontextlost", onContextLost, false);
		if (particleProgram) glc.deleteProgram(particleProgram);
		if (decayProgram) glc.deleteProgram(decayProgram);
		if (displayProgram) glc.deleteProgram(displayProgram);
		if (fadeProgram) glc.deleteProgram(fadeProgram);
		if (instanceBuffer) glc.deleteBuffer(instanceBuffer);
		if (particleVao) glc.deleteVertexArray(particleVao);
		if (fullscreenVao) glc.deleteVertexArray(fullscreenVao);
		destroyAccum();
	}

	// --- programs ------------------------------------------------------------
	particleProgram = linkProgram(
		glc,
		PARTICLE_VS,
		floatAccum ? PARTICLE_FS_ACCUM : PARTICLE_FS_DIRECT
	);
	decayProgram = floatAccum ? linkProgram(glc, FULLSCREEN_VS, DECAY_FS) : null;
	displayProgram = floatAccum ? linkProgram(glc, FULLSCREEN_VS, DISPLAY_FS) : null;
	fadeProgram = floatAccum ? null : linkProgram(glc, FULLSCREEN_VS, FADE_FS);

	const programsOk = floatAccum
		? particleProgram && decayProgram && displayProgram
		: particleProgram && fadeProgram;
	if (!programsOk) {
		cleanupPartial();
		return null;
	}

	// Uniform locations.
	const uAspect = glc.getUniformLocation(particleProgram!, "uAspect");
	const uCoreScale = glc.getUniformLocation(particleProgram!, "uCoreScale");
	const uPartKnee = floatAccum ? null : glc.getUniformLocation(particleProgram!, "uKnee");
	const uPartSat = floatAccum ? null : glc.getUniformLocation(particleProgram!, "uSat");
	const uDecayFade = decayProgram ? glc.getUniformLocation(decayProgram, "uFade") : null;
	const uDecayAccum = decayProgram ? glc.getUniformLocation(decayProgram, "uAccum") : null;
	const uDispAccum = displayProgram ? glc.getUniformLocation(displayProgram, "uAccum") : null;
	const uDispKnee = displayProgram ? glc.getUniformLocation(displayProgram, "uKnee") : null;
	const uDispSat = displayProgram ? glc.getUniformLocation(displayProgram, "uSat") : null;
	const uFadeAlpha = fadeProgram ? glc.getUniformLocation(fadeProgram, "uAlpha") : null;

	// --- geometry: instance VBO + VAOs --------------------------------------
	instanceBuffer = glc.createBuffer();
	particleVao = glc.createVertexArray();
	fullscreenVao = glc.createVertexArray(); // empty; fullscreen/fade draws
	if (!instanceBuffer || !particleVao || !fullscreenVao) {
		cleanupPartial();
		return null;
	}
	glc.bindVertexArray(particleVao);
	glc.bindBuffer(glc.ARRAY_BUFFER, instanceBuffer);
	glc.bufferData(glc.ARRAY_BUFFER, instanceCapacity * webgl2RendererINSTANCE_STRIDE, glc.DYNAMIC_DRAW);
	// All four attributes are per-instance (divisor 1); the quad corner comes
	// from gl_VertexID, so there is no per-vertex attribute.
	glc.enableVertexAttribArray(0);
	glc.vertexAttribPointer(0, 2, glc.FLOAT, false, webgl2RendererINSTANCE_STRIDE, 0);
	glc.vertexAttribDivisor(0, 1);
	glc.enableVertexAttribArray(1);
	glc.vertexAttribPointer(1, 1, glc.FLOAT, false, webgl2RendererINSTANCE_STRIDE, 8);
	glc.vertexAttribDivisor(1, 1);
	glc.enableVertexAttribArray(2);
	glc.vertexAttribPointer(2, 3, glc.FLOAT, false, webgl2RendererINSTANCE_STRIDE, 12);
	glc.vertexAttribDivisor(2, 1);
	glc.enableVertexAttribArray(3);
	glc.vertexAttribPointer(3, 2, glc.FLOAT, false, webgl2RendererINSTANCE_STRIDE, 24);
	glc.vertexAttribDivisor(3, 1);
	glc.bindVertexArray(null);

	// --- accumulation textures (Path A only) --------------------------------
	function makeAccumTex(w: number, h: number): WebGLTexture | null {
		const tex = glc.createTexture();
		if (!tex) return null;
		glc.bindTexture(glc.TEXTURE_2D, tex);
		glc.texImage2D(glc.TEXTURE_2D, 0, glc.RGBA16F, w, h, 0, glc.RGBA, glc.HALF_FLOAT, null);
		glc.texParameteri(glc.TEXTURE_2D, glc.TEXTURE_MIN_FILTER, glc.LINEAR);
		glc.texParameteri(glc.TEXTURE_2D, glc.TEXTURE_MAG_FILTER, glc.LINEAR);
		glc.texParameteri(glc.TEXTURE_2D, glc.TEXTURE_WRAP_S, glc.CLAMP_TO_EDGE);
		glc.texParameteri(glc.TEXTURE_2D, glc.TEXTURE_WRAP_T, glc.CLAMP_TO_EDGE);
		return tex;
	}

	function makeFbo(tex: WebGLTexture): WebGLFramebuffer | null {
		const fbo = glc.createFramebuffer();
		if (!fbo) return null;
		glc.bindFramebuffer(glc.FRAMEBUFFER, fbo);
		glc.framebufferTexture2D(glc.FRAMEBUFFER, glc.COLOR_ATTACHMENT0, glc.TEXTURE_2D, tex, 0);
		// Clear to transparent black so the first decay reads a clean buffer.
		glc.clearColor(0, 0, 0, 0);
		glc.clear(glc.COLOR_BUFFER_BIT);
		if (glc.checkFramebufferStatus(glc.FRAMEBUFFER) !== glc.FRAMEBUFFER_COMPLETE) {
			glc.deleteFramebuffer(fbo);
			return null;
		}
		return fbo;
	}

	function destroyAccum() {
		if (!accum) return;
		glc.deleteTexture(accum.readTex);
		glc.deleteTexture(accum.writeTex);
		glc.deleteFramebuffer(accum.readFbo);
		glc.deleteFramebuffer(accum.writeFbo);
		accum = null;
	}

	function initAccum(w: number, h: number): boolean {
		if (!floatAccum) return true; // Path B keeps no accumulation textures
		const aw = Math.max(1, Math.round(w * renderScale));
		const ah = Math.max(1, Math.round(h * renderScale));
		if (accum && accum.width === aw && accum.height === ah) return true;
		destroyAccum();
		const rt = makeAccumTex(aw, ah);
		const wt = makeAccumTex(aw, ah);
		if (!rt || !wt) {
			if (rt) glc.deleteTexture(rt);
			if (wt) glc.deleteTexture(wt);
			return false;
		}
		const rf = makeFbo(rt);
		const wf = makeFbo(wt);
		if (!rf || !wf) {
			glc.deleteTexture(rt);
			glc.deleteTexture(wt);
			if (rf) glc.deleteFramebuffer(rf);
			if (wf) glc.deleteFramebuffer(wf);
			return false;
		}
		accum = {
			readTex: rt,
			writeTex: wt,
			readFbo: rf,
			writeFbo: wf,
			width: aw,
			height: ah,
			swap() {
				let t: WebGLTexture | WebGLFramebuffer = this.readTex;
				this.readTex = this.writeTex;
				this.writeTex = t as WebGLTexture;
				t = this.readFbo;
				this.readFbo = this.writeFbo;
				this.writeFbo = t as WebGLFramebuffer;
			},
		};
		return true;
	}

	function resizeIfNeeded() {
		if (destroyed || lost) return;
		const w = webgl2RendererScaleByPixelRatio(canvas.clientWidth);
		const h = webgl2RendererScaleByPixelRatio(canvas.clientHeight);
		if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
			canvas.width = w;
			canvas.height = h;
			initAccum(w, h);
		}
	}

	function setRenderScale(scale: number) {
		if (destroyed || lost) return;
		const next = Number.isFinite(scale) ? Math.max(0.25, Math.min(1, scale)) : 1;
		if (next === renderScale) return;
		renderScale = next;
		// Only the float-accumulation path (A) has a resolution-scaled buffer to
		// rebuild; Path B renders straight to the (full-res) default framebuffer,
		// so renderScale is inert there — the adaptive controller then falls
		// through to the spawn-density lever for relief.
		if (floatAccum && canvas.width > 0 && canvas.height > 0) initAccum(canvas.width, canvas.height);
	}

	function frame(
		dt: number,
		instanceData: Float32Array<ArrayBuffer>,
		liveCount: number,
		uniforms: FrameUniforms
	) {
		if (destroyed || lost) return;
		exposure = webgl2RendererClampExposure(uniforms.exposure);
		const count = Math.max(0, Math.min(liveCount, instanceCapacity));
		const fade = Math.exp(-TRAIL_FADE_RATE * Math.max(0, dt));
		const aspect = canvas.width / Math.max(1, canvas.height);

		// Upload live instances once per frame. Orphan the buffer first
		// (reallocate its full store) so the driver doesn't stall waiting for the
		// previous frame's draw to finish reading it — the standard streaming-VBO
		// trick for a per-frame ~80–128 KB bufferSubData. Only [0,count) is drawn,
		// so the uninitialized tail is never sampled.
		if (count > 0) {
			glc.bindBuffer(glc.ARRAY_BUFFER, instanceBuffer);
			glc.bufferData(glc.ARRAY_BUFFER, instanceCapacity * webgl2RendererINSTANCE_STRIDE, glc.DYNAMIC_DRAW);
			glc.bufferSubData(glc.ARRAY_BUFFER, 0, instanceData, 0, count * webgl2RendererINSTANCE_FLOATS);
		}

		if (floatAccum) {
			if (!accum) return;
			// (a) decay: accum.read × fade → accum.write.
			glc.bindFramebuffer(glc.FRAMEBUFFER, accum.writeFbo);
			glc.viewport(0, 0, accum.width, accum.height);
			glc.disable(glc.BLEND);
			glc.useProgram(decayProgram!);
			glc.uniform1f(uDecayFade, fade);
			glc.activeTexture(glc.TEXTURE0);
			glc.bindTexture(glc.TEXTURE_2D, accum.readTex);
			glc.uniform1i(uDecayAccum, 0);
			glc.bindVertexArray(fullscreenVao);
			glc.drawArrays(glc.TRIANGLES, 0, 3);

			// (b) particles: additive into accum.write (kept, not cleared).
			if (count > 0) {
				glc.useProgram(particleProgram!);
				glc.uniform1f(uAspect, aspect);
				glc.uniform1f(uCoreScale, SDR_CORE_SCALE);
				glc.enable(glc.BLEND);
				glc.blendEquation(glc.FUNC_ADD);
				glc.blendFunc(glc.ONE, glc.ONE);
				glc.bindVertexArray(particleVao);
				glc.drawArraysInstanced(glc.TRIANGLE_STRIP, 0, 4, count);
			}

			// The freshly-written buffer becomes the read source for display and
			// for next frame's decay.
			accum.swap();

			// (c) display: accum.read → default framebuffer, SDR ladder.
			glc.bindFramebuffer(glc.FRAMEBUFFER, null);
			glc.viewport(0, 0, canvas.width, canvas.height);
			glc.disable(glc.BLEND);
			glc.useProgram(displayProgram!);
			glc.uniform1f(uDispKnee, SDR_KNEE_START);
			glc.uniform1f(uDispSat, SDR_SAT_BOOST);
			glc.activeTexture(glc.TEXTURE0);
			glc.bindTexture(glc.TEXTURE_2D, accum.readTex);
			glc.uniform1i(uDispAccum, 0);
			glc.bindVertexArray(fullscreenVao);
			glc.drawArrays(glc.TRIANGLES, 0, 3);
			glc.bindVertexArray(null);
			return;
		}

		// Path B — straight to the default framebuffer.
		glc.bindFramebuffer(glc.FRAMEBUFFER, null);
		glc.viewport(0, 0, canvas.width, canvas.height);

		// (a) fade the whole buffer (rgb+alpha) by exp(-rate·dt).
		glc.useProgram(fadeProgram!);
		glc.uniform1f(uFadeAlpha, 1 - fade);
		glc.enable(glc.BLEND);
		glc.blendEquation(glc.FUNC_ADD);
		glc.blendFuncSeparate(glc.ZERO, glc.ONE_MINUS_SRC_ALPHA, glc.ZERO, glc.ONE_MINUS_SRC_ALPHA);
		glc.bindVertexArray(fullscreenVao);
		glc.drawArrays(glc.TRIANGLES, 0, 3);

		// (b) additive particles with the SDR ladder baked in.
		if (count > 0) {
			glc.useProgram(particleProgram!);
			glc.uniform1f(uAspect, aspect);
			glc.uniform1f(uCoreScale, SDR_CORE_SCALE);
			glc.uniform1f(uPartKnee, SDR_KNEE_START);
			glc.uniform1f(uPartSat, SDR_SAT_BOOST);
			glc.blendFunc(glc.ONE, glc.ONE);
			glc.bindVertexArray(particleVao);
			glc.drawArraysInstanced(glc.TRIANGLE_STRIP, 0, 4, count);
		}
		glc.bindVertexArray(null);
	}

	// Prime the drawing buffer + accumulation textures at the current size.
	{
		const w = webgl2RendererScaleByPixelRatio(canvas.clientWidth) || 1;
		const h = webgl2RendererScaleByPixelRatio(canvas.clientHeight) || 1;
		canvas.width = w;
		canvas.height = h;
		if (!initAccum(w, h)) {
			// Float path advertised but the FBOs would not complete: bail cleanly.
			cleanupPartial();
			return null;
		}
	}

	return {
		frame,
		resizeIfNeeded,
		setRenderScale,
		extendedToneMapping: false, // WebGL has no extended tone mapping — always SDR
		renderLevel,
		get lost() {
			return lost;
		},
		instanceCapacity,
		destroy() {
			destroyed = true;
			cleanupPartial();
		},
	};
}

function webgl2RendererClampExposure(v: number): number {
	if (!Number.isFinite(v)) return 1;
	return Math.max(1, Math.min(4, v));
}



/** Props for {@link FireworksHdr}. */
export interface FireworksHdrProps {
	/**
	 * Brand hues (hex). Order is irrelevant — they are parsed and sorted into
	 * the canonical cool→warm ping-pong order (cyan, blue, violet, magenta)
	 * so the shell sweep is stable however they are listed.
	 */
	palette?: string[];
	/**
	 * Opt into the GPU engine: WebGPU HDR first, then a WebGL2 fallback
	 * (display-p3 SDR where supported, else plain sRGB). When false, no engine
	 * boots at all.
	 */
	hdr?: boolean;
	/** Display exposure multiplier, clamped [1,4]. */
	exposure?: number;
	/** Run the ambient auto-scheduler. */
	ambient?: boolean;
	/** Ambient intensity [0,1] — scales shell size/energy. */
	ambientIntensity?: number;
	/**
	 * Launch a shell toward the pointer on window pointerdown. Read once, when
	 * the engine activates — a later change does not re-wire the listener.
	 */
	interactive?: boolean;
	/** Quality tier, or "auto" to pick from the render level + DPR. */
	quality?: "auto" | "high" | "mid" | "low";
	/**
	 * Which shells the ambient scheduler is allowed to fire, picked uniformly.
	 * Defaults to the weighted peony/willow/ring mix. Pattern shells ("heart",
	 * "star") are valid here; "glyph" and "shape" are not — they need points
	 * the scheduler has no way to invent, so they are ignored if listed.
	 */
	ambientShells?: ShellKind[];
	/** Force ambient off under prefers-reduced-motion (launches still work). */
	respectReducedMotion?: boolean;
	/** Extra classes on the canvas wrapper. */
	className?: string;
	/**
	 * Called when the engine is live, with an imperative handle. Never called
	 * when no GPU renderer comes up (the caller uses its own timeout). Called
	 * again after a GPU context loss is recovered, with a fresh handle whose
	 * `renderLevel` reflects the engine that came back (a lost WebGPU device
	 * can return as the WebGL2 fallback).
	 */
	onReady?: (handle: FireworksHandle) => void;
	/**
	 * Called once when the GPU context is lost and cannot be brought back.
	 * The component has torn itself down by then: the loop is stopped, the
	 * listeners are gone, and any handle it handed out is inert. Use it to
	 * swap in a static fallback.
	 */
	onLost?: () => void;
}

// Largest instance buffer we might need — the engine is sized for the high
// tier up front so the resolved (auto) quality can be any tier ≤ high.
const MAX_INSTANCES = QUALITY.high.maxParticles;
const DT_CLAMP = 0.05; // guards against huge dt after a tab switch
// AD §4.3 / physics §6: "ambient 2–3 (rare 4)" — the scheduler's own cadence
// stays gated at 2; a mirrored double (§5.2) may push a third shell in
// flight, but never a fourth.
const MAX_AMBIENT_INFLIGHT_SOFT = 2;
const MAX_AMBIENT_INFLIGHT_HARD = 3;
// How long a lost WebGL context is given to announce its restoration before
// the component gives up and reports the failure through `onLost`.
const RESTORE_TIMEOUT_MS = 4000;

function clampExposure(v: number): number {
	return Number.isFinite(v) ? Math.max(1, Math.min(4, v)) : 1;
}

/** Parse palette hexes to linear RGB, sorted cool→warm by oklab hue angle. */
function resolvePalette(hexes: string[]): Rgb[] {
	const parsed = (hexes.length ? hexes : ["#42cfff", "#3d5bff", "#a142ff", "#ff2fd6"]).map(
		hexToLinearRgb
	);
	return parsed
		.map((c) => {
			const o = linearToOklab(c);
			// Angle folded to [0,2π); cyan≈196°→…→magenta≈312° sort ascending.
			let h = Math.atan2(o.b, o.a);
			if (h < 0) h += Math.PI * 2;
			return { c, h };
		})
		.sort((a, b) => a.h - b.h)
		.map((x) => x.c);
}

/** Clamped device-pixel ratio, matching the renderers' MAX_DPR. */
function currentDpr(): number {
	return Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
}

/**
 * A conservative low-power signal (modest RAM or few logical cores). Only ever
 * consulted on the WebGL2 fallback path (a weak-GPU signal already), where it
 * drops the auto tier from "mid" to "low". WebGPU machines are never affected.
 */
function detectLowPower(): boolean {
	if (typeof navigator === "undefined") return false;
	const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
	const cores = navigator.hardwareConcurrency;
	return (typeof mem === "number" && mem <= 4) || (typeof cores === "number" && cores <= 4);
}

export function FireworksHdr({
	palette = ["#ff2fd6", "#a142ff", "#3d5bff", "#42cfff"],
	hdr = true,
	exposure = EXPOSURE_AMBIENT,
	ambient = true,
	ambientIntensity = 0.35,
	interactive = true,
	quality = "auto",
	ambientShells,
	respectReducedMotion = true,
	className = "",
	onReady,
	onLost,
}: FireworksHdrProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	// Two props are read again AFTER mount by closures the engine owns —
	// `quality` when a post-loss reboot re-resolves the tier, `interactive` when
	// the (asynchronous) engine activation decides whether to hook the pointer
	// listener. Teardown unhooks what was actually wired, not what the prop says
	// at unmount time, so a post-mount flip cannot strand the listener. They go through
	// live refs, the React counterpart of the reference implementation's
	// reactive prop reads; the callbacks go through identity-stable wrappers for
	// the same reason. Every other prop is read exactly once, at mount.
	const qualityRef = useLiveRef(quality);
	const interactiveRef = useLiveRef(interactive);
	const handleReady = useEventCallback(onReady);
	const handleLost = useEventCallback(onLost);

	// Mount/unmount only, matching the source's onMount + its returned teardown:
	// the engine is booted once and no prop change re-inits it. The refs above
	// are what keeps the long-lived closures current, so the dependency list is
	// honestly empty rather than artificially frozen.
	useEffect(() => {
		const node = canvasRef.current;
		if (!node) return;
		// Re-bound with a non-nullable declared type: the helpers below are hoisted
		// function declarations, which TypeScript analyses independently of the
		// guard above and would otherwise still see `HTMLCanvasElement | null`.
		const canvas: HTMLCanvasElement = node;

		let disposed = false;
		let engine: FireworksEngineHandle | null = null;
		let sim: Sim | null = null;
		let instances: Float32Array<ArrayBuffer> | null = null;
		let rafId = 0;
		let running = false;
		let lastTime = 0;

		// Adaptive downgrade: session-sticky quality ladder driven by an
		// EMA of frame time. Applied only on active frames (see `loop`).
		const adaptive = createAdaptiveState();
		let currentRenderScale = 1;
		let currentSpawnScale = 1;

		let currentExposure = clampExposure(exposure);
		// Reused per-frame uniforms object (no per-frame allocation in the loop).
		const frameUniforms = { exposure: currentExposure };
		let keepClear: Rect | null = KEEP_CLEAR_DESKTOP;
		const paletteRgb = resolvePalette(palette);

		const prefersReduced =
			respectReducedMotion &&
			typeof window !== "undefined" &&
			typeof window.matchMedia === "function" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		// Sampled once; only consulted on the WebGL2 fallback tier resolution.
		const lowPower = detectLowPower();

		let ambientOn = ambient && !prefersReduced;
		let ambientLevel = Math.max(0, Math.min(1, ambientIntensity));

		// Ambient scheduling state.
		const hueState = { i: 0, dir: 1 as 1 | -1 };
		let ambientElapsed = 0;
		let nextInterval = poissonIntervalMs(2200, Math.random, 900, 5200);
		let ambientInFlight = 0;
		const pendingDoubles: { at: number; mirror: boolean }[] = [];

		let isVisible = true;
		let observer: IntersectionObserver | null = null;
		let resizeObs: ResizeObserver | null = null;

		// GPU context loss: one recovery attempt (WebGPU asks for a new device,
		// WebGL waits for `webglcontextrestored`), then a full teardown so the
		// caller can fall back instead of holding a dead handle.
		let wired = false; // observers/listeners are registered exactly once
		// Latches whether the pointer listener was actually attached, so teardown
		// unhooks exactly what was hooked: reading the live `interactive` prop at
		// unmount would strand the listener on `window` after a true→false flip.
		let pointerBound = false;
		let recovering = false;
		let recoveryUsed = false;
		let restoreTimer = 0;

		function updateAspect() {
			if (!sim || !canvas) return;
			const w = canvas.clientWidth || 1;
			const h = canvas.clientHeight || 1;
			sim.setAspect(w / h);
		}

		function currentAspect(): number {
			return (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
		}

		// Shells the scheduler can fire unaided — "glyph" and "shape" need caller
		// points, so they are dropped from any list rather than breaking blank.
		const SELF_DRAWING: ShellKind[] = ["peony", "willow", "ring", "heart", "star"];
		const ambientMix = (ambientShells ?? []).filter((k) => SELF_DRAWING.includes(k));

		/** The stock weighted mix — what a launch uses when nothing overrides it. */
		function pickShell(): ShellKind {
			const r = Math.random();
			if (r < 0.62) return "peony";
			if (r < 0.82) return "willow";
			return "ring";
		}

		/**
		 * The scheduler's own pick. `ambientShells` is scoped to the scheduler, so
		 * pointer launches keep the stock mix — a prop named for the ambient loop
		 * must not quietly rewrite what a click does.
		 */
		function pickAmbientShell(): ShellKind {
			if (ambientMix.length) return ambientMix[Math.floor(Math.random() * ambientMix.length)]!;
			return pickShell();
		}

		function ambientColor(): Rgb {
			return shellHueColor(nextShellHue(hueState), paletteRgb, SHELL_JITTER_DEG, Math.random);
		}

		/**
		 * AD §4.4: ambient bursts must stay within 0.10–0.20 (fraction of
		 * min-dim) — distinct from the larger "feature" band reserved for
		 * intro/feature shells. `SHELL[shell].radius[1]` is each shell's own
		 * frozen max (willow runs a touch larger than peony/ring), so the scale
		 * ceiling is derived per shell rather than shared, guaranteeing the
		 * 0.20 cap holds at ambientLevel 1 for every shell kind.
		 */
		function ambientScale(shell: ShellKind, level: number): number {
			const raw = 0.7 + 0.4 * level;
			const ceiling = AMBIENT_RADIUS_MAX / SHELL[shell].radius[1];
			return Math.min(raw, ceiling);
		}

		function doAmbientLaunch(mirror: boolean) {
			if (!sim || ambientInFlight >= MAX_AMBIENT_INFLIGHT_HARD) return;
			let picked = sampleZone(AMBIENT_ZONES, Math.random, keepClear);
			let apex = picked.apex;
			if (mirror) {
				const mirrored = { x: 1 - picked.apex.x, y: picked.apex.y };
				// sampleZone validated the ORIGINAL point; reflecting it can drop the
				// double straight into an asymmetric keep-clear rect. Re-test, and
				// take a freshly sampled (validated) apex when the mirror lands in it.
				if (keepClear && rectExpandedContains(keepClear, mirrored.x, mirrored.y)) {
					picked = sampleZone(AMBIENT_ZONES, Math.random, keepClear);
					apex = picked.apex;
				} else {
					apex = mirrored;
				}
			}
			const shell = pickAmbientShell();
			const res = sim.launch({
				apex,
				shell,
				color: ambientColor(),
				depth: picked.depth,
				scale: ambientScale(shell, ambientLevel),
				intensity: "ambient",
			});
			ambientInFlight++;
			// Release the in-flight slot shortly after the shell detonates.
			window.setTimeout(() => {
				ambientInFlight = Math.max(0, ambientInFlight - 1);
			}, res.breakMs + 200);
		}

		function ambientTick(dtMs: number) {
			if (!ambientOn) return;
			// Fire any scheduled double-launches whose delay has elapsed.
			for (let i = pendingDoubles.length - 1; i >= 0; i--) {
				const pending = pendingDoubles[i]!;
				pending.at -= dtMs;
				if (pending.at <= 0) {
					doAmbientLaunch(pending.mirror);
					pendingDoubles.splice(i, 1);
				}
			}
			ambientElapsed += dtMs;
			if (ambientElapsed >= nextInterval && ambientInFlight < MAX_AMBIENT_INFLIGHT_SOFT) {
				doAmbientLaunch(false);
				ambientElapsed = 0;
				nextInterval = poissonIntervalMs(2200, Math.random, 900, 5200);
				// 18% chance of a mirrored double, +120–320 ms later.
				if (Math.random() < 0.18) {
					pendingDoubles.push({ at: 120 + Math.random() * 200, mirror: true });
				}
			}
		}

		function applyAdaptiveLevel() {
			const level = adaptiveLevel(adaptive);
			if (level.renderScale !== currentRenderScale) {
				currentRenderScale = level.renderScale;
				engine?.setRenderScale(currentRenderScale);
			}
			if (level.spawnScale !== currentSpawnScale) {
				currentSpawnScale = level.spawnScale;
				sim?.setSpawnScale(currentSpawnScale);
			}
			if (isDev()) {
				console.info(
					`[FireworksHdr] adaptive downgrade → step ${adaptive.step} ` +
						`(renderScale ${currentRenderScale}, spawnScale ${currentSpawnScale})`
				);
			}
		}

		function loop(now: number) {
			if (!running || disposed || !sim || !engine || !instances) return;
			// A lost device/context never recovers on its own: reboot or tear down
			// rather than leave a live component driving a dead engine.
			if (engine.lost) {
				handleEngineLoss();
				return;
			}
			const rawFrameMs = now - lastTime;
			const dt = Math.min((now - lastTime) / 1000, DT_CLAMP);
			lastTime = now;

			ambientTick(dt * 1000);
			engine.resizeIfNeeded();
			sim.step(dt);
			const n = sim.writeInstances(instances);
			frameUniforms.exposure = currentExposure;
			engine.frame(dt, instances, n, frameUniforms);

			// Fold only ACTIVE, foreground frames into the adaptive controller so
			// paused / reduced-motion-idle frames (n === 0) never skew the average.
			if (n > 0 && !document.hidden && adaptiveDowngradeStep(adaptive, rawFrameMs)) {
				applyAdaptiveLevel();
			}

			rafId = requestAnimationFrame(loop);
		}

		function startLoop() {
			if (running) return;
			running = true;
			lastTime = performance.now();
			rafId = requestAnimationFrame(loop);
		}
		function stopLoop() {
			running = false;
			if (rafId) cancelAnimationFrame(rafId);
			rafId = 0;
		}

		// --- pointer-driven launches -----------------------------------------
		function handlePointerDown(e: PointerEvent) {
			if (!sim) return;
			const rect = canvas.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;
			if (x < 0 || x > 1 || y < 0 || y > 1) return;
			sim.launch({
				apex: { x, y },
				shell: pickShell(),
				color: ambientColor(),
				intensity: "ambient",
			});
		}

		function handleVisibility() {
			if (document.hidden) stopLoop();
			else if (isVisible && !disposed && sim) startLoop();
		}

		// --- imperative handle (§1) ------------------------------------------
		function buildHandle(level: FireworksRenderLevel): FireworksHandle {
			return {
				launch(o: LaunchOptions): LaunchResult {
					if (!sim) return { flightMs: 0, breakMs: 0 };
					return sim.launch(o);
				},
				setAmbient(on: boolean, intensity?: number) {
					ambientOn = on && !prefersReduced;
					if (intensity !== undefined) ambientLevel = Math.max(0, Math.min(1, intensity));
				},
				setKeepClear(rect: Rect | null) {
					keepClear = rect;
					// Also drives the per-particle soft dim (AD §4.5) — apex sampling
					// alone only keeps burst origins clear, not drift-in trails/embers.
					sim?.setKeepClear(rect);
				},
				setExposure(v: number) {
					currentExposure = clampExposure(v);
				},
				renderLevel: level,
				cleanup: teardown,
			};
		}

		function teardown() {
			disposed = true;
			stopLoop();
			observer?.disconnect();
			resizeObs?.disconnect();
			if (pointerBound) {
				window.removeEventListener("pointerdown", handlePointerDown);
				pointerBound = false;
			}
			document.removeEventListener("visibilitychange", handleVisibility);
			canvas.removeEventListener("webglcontextrestored", onContextRestored);
			if (restoreTimer) window.clearTimeout(restoreTimer);
			restoreTimer = 0;
			wired = false;
			engine?.destroy();
			engine = null;
			sim = null;
			instances = null;
		}

		/** Drop the dead engine and its sim, keeping observers/listeners alive. */
		function releaseEngine() {
			stopLoop();
			engine?.destroy();
			engine = null;
			sim = null;
			instances = null;
		}

		function giveUp() {
			if (disposed) return;
			teardown();
			handleLost();
		}

		async function reboot() {
			recovering = true;
			let revived = false;
			try {
				revived = await boot();
			} catch (error) {
				if (isDev()) {
					console.warn("[FireworksHdr] engine reboot failed:", error);
				}
			}
			recovering = false;
			if (!revived && !disposed) giveUp();
		}

		function onContextRestored() {
			if (restoreTimer) window.clearTimeout(restoreTimer);
			restoreTimer = 0;
			if (disposed) return;
			void reboot();
		}

		/**
		 * A WebGPU device loss or a `webglcontextlost` leaves the engine dead: no
		 * frame it draws lands. Reboot once (which also re-runs the WebGPU →
		 * WebGL2 fallback), and if that fails tear the component down and report
		 * it instead of leaving observers, listeners, and a handle wired to
		 * nothing.
		 */
		function handleEngineLoss() {
			if (disposed || recovering) return;
			const wasWebgl = engine ? engine.renderLevel.startsWith("webgl") : false;
			releaseEngine();
			if (recoveryUsed) {
				giveUp();
				return;
			}
			recoveryUsed = true;
			if (wasWebgl) {
				// A lost WebGL context only vends a usable one again once the browser
				// fires webglcontextrestored — which it may never do.
				recovering = true;
				canvas.addEventListener("webglcontextrestored", onContextRestored, { once: true });
				restoreTimer = window.setTimeout(() => {
					restoreTimer = 0;
					canvas.removeEventListener("webglcontextrestored", onContextRestored);
					recovering = false;
					giveUp();
				}, RESTORE_TIMEOUT_MS);
			} else {
				// WebGPU: a fresh device can be requested straight away.
				void reboot();
			}
		}

		/**
		 * Wire the sim, observers, and listeners around a live engine and hand out
		 * a handle. Shared by both the WebGPU and WebGL2 paths so the render level
		 * flows through from whichever engine actually came up — and re-entrant,
		 * so a post-loss reboot re-seats the sim without double-wiring the
		 * observers and listeners it already owns.
		 */
		function activate(eng: FireworksEngineHandle) {
			engine = eng;
			const level = eng.renderLevel;
			const minDim = Math.min(canvas.clientWidth, canvas.clientHeight);
			const q = resolveQualityTier(qualityRef.current, level, currentDpr(), minDim, lowPower);

			sim = createSim({
				quality: q,
				aspect: currentAspect(),
				hdr: true,
				palette: paletteRgb,
			});
			sim.setKeepClear(keepClear);
			instances = new Float32Array(sim.capacity * 8);

			if (!wired) {
				// Observers: pause off-screen / when hidden; track aspect + resize.
				observer = new IntersectionObserver(
					([entry]) => {
						isVisible = entry!.isIntersecting;
						if (isVisible && !document.hidden && !disposed) startLoop();
						else stopLoop();
					},
					{ threshold: 0 }
				);
				observer.observe(canvas);

				resizeObs = new ResizeObserver(() => {
					updateAspect();
					engine?.resizeIfNeeded();
				});
				resizeObs.observe(canvas);

				if (interactiveRef.current) {
					window.addEventListener("pointerdown", handlePointerDown);
					pointerBound = true;
				}
				document.addEventListener("visibilitychange", handleVisibility);
				wired = true;
			}

			updateAspect();
			startLoop();
			// Re-fired after a recovery: the level may have dropped to the WebGL2
			// fallback, and the caller needs a handle that says so.
			handleReady(buildHandle(level));
		}

		// --- boot the engine, then wire everything ---------------------------
		// WebGPU first (if present), then the WebGL2 fallback. Only if BOTH fail do
		// we stay silent — the app's own timeout then shows the static fallback
		// (renderLevel "none"). Resolves to whether an engine actually activated,
		// which is what the post-loss reboot decides on.
		async function boot(): Promise<boolean> {
			let eng: FireworksEngineHandle | null = null;

			if (typeof navigator !== "undefined" && "gpu" in navigator) {
				eng = await startWebGpuFireworks(canvas, {
					maxInstances: MAX_INSTANCES,
					renderScale: 1,
					exposure: currentExposure,
				}).catch((error) => {
					if (isDev()) {
						console.warn("[FireworksHdr] WebGPU start failed:", error);
					}
					return null;
				});
			}

			if (disposed) {
				eng?.destroy();
				return false;
			}

			if (!eng) {
				// WebGL2 fallback. It only ever reports webgl-p3 / webgl-sdr, which
				// resolve to the same tier, so the tier is resolved up front to size
				// the instance buffer to the resolved tier (not high's 4096).
				const minDim = Math.min(canvas.clientWidth, canvas.clientHeight);
				const webglTier = resolveQualityTier(
					qualityRef.current,
					"webgl-p3",
					currentDpr(),
					minDim,
					lowPower
				);
				eng = startWebGl2Fireworks(canvas, {
					maxInstances: QUALITY[webglTier].maxParticles,
					renderScale: 1,
					exposure: currentExposure,
					hdr: true,
				});
				if (disposed) {
					eng?.destroy();
					return false;
				}
			}

			// Both paths exhausted: no GPU renderer. Stay silent (no onReady); the
			// app's timeout owns the static fallback.
			if (!eng) return false;

			activate(eng);
			return true;
		}

		if (hdr) {
			boot().catch((error) => {
				if (isDev()) {
					console.warn("[FireworksHdr] engine boot failed:", error);
				}
				return false;
			});
		}

		return teardown;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div
			className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
			aria-hidden="true"
		>
			<canvas ref={canvasRef} className="block h-full w-full" />
		</div>
	);
}

export default FireworksHdr
