"use client"

// MosaicGlow — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useRef, type Ref, type RefCallback, useEffect, useLayoutEffect, useSyncExternalStore, useState, useInsertionEffect, forwardRef, type HTMLAttributes, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * Non-hook form, for use inside an existing callback ref.
 *
 * Returns the cleanup a React 19 callback ref may hand back, or `undefined`.
 * React 19 runs that cleanup on detach INSTEAD of calling the ref with
 * `null`, so a composer that swallowed the return value would silently drop
 * the consumer's teardown. React 18 has no such channel and ignores whatever
 * a callback ref returns — which is why the value is passed on rather than
 * acted upon here, and why every caller must still be able to cope with a
 * plain `assignRef(ref, null)` detach.
 */
export function assignRef<T>(
	ref: Ref<T> | undefined | null,
	node: T | null
): (() => void) | undefined {
	if (typeof ref === "function") {
		const cleanup = ref(node);
		return typeof cleanup === "function" ? (cleanup as () => void) : undefined;
	}
	if (ref) (ref as { current: T | null }).current = node;
	return undefined;
}

/** Merges any number of refs into one callback ref. Skips nullish entries. */
export function useComposedRefs<T>(...refs: Array<Ref<T> | undefined | null>): RefCallback<T> {
	// The teardown owed for the CURRENT attachment: one entry per incoming
	// ref, either the cleanup that ref returned or a null-write standing in
	// for the one it did not. Held in a ref rather than a closure variable so
	// it survives the composed callback changing identity mid-life, which is
	// exactly when a detach of the old callback is followed by an attach of
	// the new one.
	const pending = useRef<Array<() => void> | null>(null);

	const detach = useCallback(() => {
		const cleanups = pending.current;
		pending.current = null;
		if (!cleanups) return;
		for (const cleanup of cleanups) cleanup();
	}, []);

	// The rest array IS the dependency list: the composed callback's identity
	// changes exactly when one of the incoming refs does, never on every render.
	// A call site always passes the same number of refs, so the list length is
	// stable — which is the one thing a dynamic dependency list must guarantee.
	// `detach` is appended and permanently identity-stable, so the length stays
	// stable too.
	return useCallback<RefCallback<T>>(
		(node) => {
			// Returns NOTHING, on purpose, on both React versions.
			//
			// React 18 treats a ref callback that returns a function as a
			// mistake and logs "Unexpected return value from a callback ref"
			// once per attach — for a package whose peer range is
			// `^18 || ^19`, that is dev-console noise on every element wired
			// through here, and a hard failure in any consumer whose CI fails
			// on console.error. React 19's cleanup channel would accept a
			// returned function and call it INSTEAD of passing `null`, but it
			// buys nothing: `detach()` at the head of this callback plus the
			// `node === null` branch below already release the previous
			// attachment on both versions, and `detach` is idempotent, so no
			// cleanup can run twice or be skipped. One code path, one
			// observable behaviour, no warning.
			detach();
			if (node === null) return;
			pending.current = refs.map((ref) => {
				const cleanup = assignRef(ref, node);
				// A ref that returned no cleanup keeps the pre-19 contract: it
				// is cleared by being called with `null`. A ref that DID return
				// one must never also be nulled — running its cleanup is the
				// whole of its teardown.
				return cleanup ?? (() => assignRef(ref, null));
			});
		},
		[...refs, detach]
	);
}

/**
 * `useLayoutEffect` in the browser, `useEffect` on the server. Everything whose
 * absence is visible in the first painted frame — position, focus, scroll lock, a
 * transition leg — runs through this.
 *
 * The branch is taken once at module scope, never in a render path, so it costs
 * nothing per render and cannot desynchronise a hydration.
 */
export const useIsomorphicLayoutEffect: typeof useLayoutEffect =
	typeof document !== "undefined" ? useLayoutEffect : useEffect;

const emptySubscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * `false` on the server AND during the hydration render, `true` from the first
 * post-hydration render on. useSyncExternalStore, not useState+useEffect: no extra
 * commit, and tear-free under concurrent rendering.
 */
export function useIsHydrated(): boolean {
	return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);
}

/** Nothing a caller can produce is this symbol, so it is a safe "not created yet". */
const UNSET = Symbol("useConstant.unset");

/**
 * Lazily create a per-instance value exactly once. StrictMode-safe only because every
 * `create*` factory in this contract is allocation-only — no listeners, no timers.
 */
export function useConstant<T>(create: () => T): T {
	const ref = useRef<T | typeof UNSET>(UNSET);
	if (ref.current === UNSET) ref.current = create();
	return ref.current as T;
}

/**
 * The node, and the callback ref that publishes it. THE way a component hands an
 * element to an internals hook (convention C-1).
 *
 * Returns state, not a ref, so a hook keyed on `[node]` re-runs the moment the node
 * appears — which is the only correct behaviour for a node whose existence is
 * conditional (a presence-mounted panel, an `{#if}`-equivalent branch). The setter
 * identity is stable for the life of the component.
 */
export function useElementRef<T extends Element = HTMLElement>(): [T | null, RefCallback<T>] {
	const [node, setNode] = useState<T | null>(null);

	// Block body, never a concise arrow: React 19 reads a returned value as a
	// cleanup function (convention C-3). The `[]` deps keep the identity stable
	// for the life of the component, so React never detaches and reattaches.
	const ref = useCallback<RefCallback<T>>((next) => {
		setNode(next);
	}, []);

	return [node, ref];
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

/**
 * MosaicGlow core — the framework-free half of the component.
 *
 * First the pure math, unit-testable without a browser: a seeded PRNG, per-tile
 * grid state, the halo falloff curve, the fps-independent heat step, ambient
 * flicker, the colour LUT and the idle drift path. Then `createMosaicGlow`, the
 * engine that owns the canvas, the rAF loop and the pointer listeners. No
 * framework imports, and nothing touches `window` or `document` at module scope,
 * so the file is safe to import on the server.
 *
 * Compiles under `noUncheckedIndexedAccess`, which widens every indexed read
 * to `| undefined`. The `!` assertions below are all in bounds by construction
 * (the loops are driven by the array's own length, the regex groups are
 * guaranteed by a successful match), so they change no behaviour.
 */

export type Rgb = [number, number, number];

// --- randomness --------------------------------------------------------------

/** Small, fast, seedable PRNG (32-bit state). Same seed → same sequence. */
export function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Mix three integers into one uint32 (order-sensitive). */
function hash3(seed: number, a: number, b: number, salt: number): number {
	let h = (seed >>> 0) ^ 0x9e3779b9;
	h = Math.imul(h ^ (a + 0x7f4a7c15), 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h ^ (b + 0x165667b1), 0xc2b2ae35);
	h ^= h >>> 16;
	h = Math.imul(h ^ (salt + 0x27d4eb2f), 0x9e3779b1);
	h ^= h >>> 15;
	return h >>> 0;
}

/**
 * Deterministic random in [0, 1) for a tile, keyed by its (col, row) coordinates
 * rather than its linear index so a resize never reshuffles the field.
 */
export function tileRandom(seed: number, col: number, row: number, salt: number): number {
	return mulberry32(hash3(seed, col, row, salt))();
}

// --- grid --------------------------------------------------------------------

export interface MosaicGrid {
	cols: number;
	rows: number;
	/** Per-tile peak response to the halo, in [1 - noise, 1]. */
	weight: Float32Array;
	/** Current ambient level (LUT space, 0..ambient). */
	ambient: Float32Array;
	/** Flicker eases `ambient` toward this. */
	ambientTarget: Float32Array;
	/** Lit level driven by the halo, 0..1. */
	heat: Float32Array;
}

/** Brightest resting tile at `ambient = 1`, in LUT space (keeps them well under the halo colour). */
export const AMBIENT_CEILING = 0.4;

/** Cubic skew so most tiles sit near black and only a few read as "on". */
export function ambientLevel(u: number, ambient: number): number {
	return u * u * u * ambient * AMBIENT_CEILING;
}

export function createGrid(
	cols: number,
	rows: number,
	seed: number,
	noise: number,
	ambient: number
): MosaicGrid {
	const n = Math.max(0, cols * rows);
	const weight = new Float32Array(n);
	const amb = new Float32Array(n);
	const ambientTarget = new Float32Array(n);
	const heat = new Float32Array(n);
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const i = r * cols + c;
			weight[i] = 1 - noise * tileRandom(seed, c, r, 1);
			const a = ambientLevel(tileRandom(seed, c, r, 2), ambient);
			amb[i] = a;
			ambientTarget[i] = a;
		}
	}
	return { cols, rows, weight, ambient: amb, ambientTarget, heat };
}

// --- halo --------------------------------------------------------------------

/**
 * 1 - smoothstep(d): exactly 1 at the centre, exactly 0 at the rim, zero slope
 * at both ends so there is never a visible hard ring.
 */
export function falloff(d: number): number {
	if (d <= 0) return 1;
	if (d >= 1) return 0;
	const s = 1 - d;
	return s * s * (1 + 2 * d);
}

/** Fraction of the remaining distance to cover after `dt` seconds (exponential approach). */
export function rate(dt: number, tau: number): number {
	if (tau <= 0) return 1;
	if (dt <= 0) return 0;
	return 1 - Math.exp(-dt / tau);
}

export interface Halo {
	/** Centre, in the same units as tile positions (device px). */
	x: number;
	y: number;
	/** Radius, same units. */
	r: number;
}

export interface StepParams {
	/** Distance between tile origins (device px). */
	pitch: number;
	/** Tile edge length (device px). */
	tile: number;
	attackTau: number;
	releaseTau: number;
}

/** Seconds to reach ~63% of the target when lighting up (≈0.34/frame at 60fps). */
export const ATTACK_TAU = 0.04;

/**
 * Advance every tile's heat toward its target for this frame.
 * Returns the largest remaining |target - heat| so the caller can stop the loop
 * once the field has settled.
 */
export function updateTiles(g: MosaicGrid, halo: Halo | null, dt: number, p: StepParams): number {
	const { cols, rows, weight, heat } = g;
	const kAttack = rate(dt, p.attackTau);
	const kRelease = rate(dt, p.releaseTau);
	const half = p.tile / 2;
	let maxDelta = 0;

	if (!halo || halo.r <= 0) {
		for (let i = 0; i < heat.length; i++) {
			const h = heat[i]!;
			if (h === 0) continue;
			const next = h - h * kRelease;
			heat[i] = next < 1e-4 ? 0 : next;
			if (next > maxDelta) maxDelta = next;
		}
		return maxDelta;
	}

	const invR2 = 1 / (halo.r * halo.r);
	for (let r = 0; r < rows; r++) {
		const dy = r * p.pitch + half - halo.y;
		const dy2 = dy * dy;
		for (let c = 0; c < cols; c++) {
			const i = r * cols + c;
			const dx = c * p.pitch + half - halo.x;
			const d2 = (dx * dx + dy2) * invR2;
			const target = d2 >= 1 ? 0 : falloff(Math.sqrt(d2)) * weight[i]!;
			const h = heat[i]!;
			const delta = target - h;
			if (delta === 0) continue;
			const next = h + delta * (delta > 0 ? kAttack : kRelease);
			heat[i] = next < 1e-4 ? 0 : next;
			const rem = Math.abs(target - heat[i]!);
			if (rem > maxDelta) maxDelta = rem;
		}
	}
	return maxDelta;
}

/** Slow ambient life: occasionally retarget a tile, then ease toward the target. */
export function flickerTiles(
	g: MosaicGrid,
	dt: number,
	chancePerSec: number,
	ambient: number,
	rng: () => number = Math.random
): void {
	const { ambient: amb, ambientTarget } = g;
	const p = chancePerSec * dt;
	const k = rate(dt, 0.4);
	for (let i = 0; i < amb.length; i++) {
		if (rng() < p) ambientTarget[i] = ambientLevel(rng(), ambient);
		amb[i] = amb[i]! + (ambientTarget[i]! - amb[i]!) * k;
	}
}

// --- colour ------------------------------------------------------------------

/** Parse `#rgb`, `#rrggbb` or `rgb(r, g, b)`. Returns null on anything else. */
export function parseRgb(input: string): Rgb | null {
	const s = input.trim();
	const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
	if (hex) {
		let h = hex[1]!;
		if (h.length === 3) h = h[0]! + h[0]! + h[1]! + h[1]! + h[2]! + h[2]!;
		const n = Number.parseInt(h, 16);
		return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
	}
	const rgb = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/i.exec(s);
	if (rgb) {
		return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])].map((v) => Math.min(255, v)) as Rgb;
	}
	return null;
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
	const u = t < 0 ? 0 : t > 1 ? 1 : t;
	return [
		Math.round(a[0] + (b[0] - a[0]) * u),
		Math.round(a[1] + (b[1] - a[1]) * u),
		Math.round(a[2] + (b[2] - a[2]) * u),
	];
}

export const DEFAULT_COLOR: Rgb = [242, 195, 24];
export const DEFAULT_BACKGROUND: Rgb = [10, 10, 10];

/** Level at which the ramp reaches the pure halo colour; above it heads to the peak. */
export const LUT_KNEE = 0.55;

function rgbString(c: Rgb): string {
	return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/**
 * Build the tile colour ramp: a hair above the background at 0, the halo colour
 * at the knee, a near-white tint of the halo colour at 1.
 */
export function buildLut(background: string, color: string, size = 64): string[] {
	const bg = parseRgb(background) ?? DEFAULT_BACKGROUND;
	const fg = parseRgb(color) ?? DEFAULT_COLOR;
	const tileBase = mix(bg, fg, 0.05);
	const peak = mix(fg, [255, 255, 255], 0.7);
	const out = new Array<string>(size);
	for (let i = 0; i < size; i++) {
		const t = size > 1 ? i / (size - 1) : 0;
		const c =
			t <= LUT_KNEE
				? mix(tileBase, fg, t / LUT_KNEE)
				: mix(fg, peak, (t - LUT_KNEE) / (1 - LUT_KNEE));
		out[i] = rgbString(c);
	}
	return out;
}

export function lutIndex(ambient: number, heat: number, intensity: number, size: number): number {
	let level = ambient + heat * intensity;
	if (level > 1) level = 1;
	else if (level < 0) level = 0;
	return (level * (size - 1)) | 0;
}

// --- idle drift + prop mapping -----------------------------------------------

const TWO_PI = Math.PI * 2;

/** Slow Lissajous wander that stays inside the box (periods 9s / 13s). */
export function driftPoint(t: number, w: number, h: number): { x: number; y: number } {
	return {
		x: w * (0.5 + 0.38 * Math.sin((TWO_PI * t) / 9 + 1.3)),
		y: h * (0.5 + 0.32 * Math.sin((TWO_PI * t) / 13)),
	};
}

/** `trail` 0..1 → release time constant in seconds. */
export function releaseTau(trail: number): number {
	return 0.05 + 0.7 * clamp01(trail);
}

/** `smoothing` 0..1 → pointer lag time constant in seconds (0 = instant). */
export function smoothingTau(smoothing: number): number {
	return 0.8 * clamp01(smoothing);
}

export function clamp01(v: number): number {
	if (!Number.isFinite(v)) return 0;
	return v < 0 ? 0 : v > 1 ? 1 : v;
}

// --- engine ------------------------------------------------------------------
//
// The browser half of the effect: canvas contexts, the rAF loop, the cached
// glass layer and the pointer listeners. Framework-free on purpose — a wrapper
// owns markup, a11y, the reduced-motion query and the observers, and feeds this
// engine through `setOptions` / `resize` / `destroy`.

/** What the halo does with no pointer: wander on its own or switch off. */
export type MosaicGlowIdle = "drift" | "none";

/** Wait after the pointer leaves before the idle drift takes over (ms). */
export const IDLE_DELAY_MS = 1500;
/** Ambient-only frames are drawn at most this often (ms). */
export const AMBIENT_FRAME_MS = 50;
/** Chance per second that a tile re-rolls its resting level. */
export const FLICKER_CHANCE = 0.15;
/** Steps in the tile colour ramp. */
export const LUT_SIZE = 64;

/** `tileSize` → tile edge in CSS px. */
export function normalizeTileSize(v: number): number {
	return Math.max(1, Number.isFinite(v) ? v : 18);
}

/** `gap` → gap between tiles in CSS px. */
export function normalizeGap(v: number): number {
	return Math.max(0, Number.isFinite(v) ? v : 2);
}

/** `radius` → halo radius in CSS px. */
export function normalizeRadius(v: number): number {
	return Math.max(1, Number.isFinite(v) ? v : 170);
}

export interface MosaicGlowElements {
	/** Positioned host: measured for the backing store, and the pointer surface. */
	host: HTMLElement;
	/** Canvas the mosaic is painted on. The engine owns its width/height. */
	canvas: HTMLCanvasElement;
}

/**
 * Mount-only options. MosaicGlow has none — every prop the wrapper passes is
 * reacted to after mount — so the split is recorded here as "nothing is frozen".
 */
export type MosaicGlowInitOptions = Record<never, never>;

/**
 * Options the engine reacts to after mount. `setOptions` acts on the keys that
 * are present (an absent or `undefined` key is left alone), grouped by concern
 * exactly as the wrapper's effects are:
 * structural (`tileSize`, `gap`, `seed`, `noise`, `ambient`) rebuilds the grid,
 * colour (`color`, `background`) drops the ramp cache, visual (`idle`,
 * `flicker`, `radius`, `intensity`) repaints, `reducedMotion` swaps the loop for
 * a single static frame, `interactive` attaches or detaches the pointer
 * listeners, `visible` pauses and resumes the loop. `trail` and `smoothing` are
 * read by the next frame and schedule nothing.
 */
export interface MosaicGlowLiveOptions {
	/** Tile edge in CSS px. */
	tileSize?: number;
	/** Gap between tiles in CSS px. */
	gap?: number;
	/** Halo / tile colour — hex or rgb(). */
	color?: string;
	/** Surface colour behind the tiles — hex or rgb(). */
	background?: string;
	/** Halo radius in CSS px. */
	radius?: number;
	/** Overall brightness of lit tiles, 0–1. */
	intensity?: number;
	/** How long lit tiles linger after the halo moves on, 0–1. */
	trail?: number;
	/** Pointer lag, 0 (instant) to 1 (very laggy). */
	smoothing?: number;
	/** Spread of per-tile random brightness inside the halo, 0–1. */
	noise?: number;
	/** Visibility of the random faint tiles outside the halo, 0–1. */
	ambient?: number;
	/** Slowly re-roll the faint tiles over time. */
	flicker?: boolean;
	/** What the halo does with no pointer. */
	idle?: MosaicGlowIdle;
	/** Follow the pointer. Off leaves only the idle behaviour. */
	interactive?: boolean;
	/** Seed for the per-tile randomness — same seed, same mosaic. */
	seed?: number;
	/** The wrapper's `prefers-reduced-motion` gate: no loop, one settled frame. */
	reducedMotion?: boolean;
	/** The wrapper's visibility gate: false parks the loop. */
	visible?: boolean;
	/**
	 * Called after every painted frame with the light field, for a renderer
	 * that adds light on top (the HDR layer). `null` removes it. A callback
	 * that throws is dropped; it never stops the mosaic.
	 */
	onFrame?: ((frame: MosaicGlowFrame) => void) | null;
}

/** What one painted frame looked like, in device px (the canvas backing store). */
export interface MosaicGlowFrame {
	/** Per-tile lit level 0..1, row-major; live view, read it synchronously. */
	heat: Float32Array;
	cols: number;
	rows: number;
	/** Distance between tile origins and tile edge. */
	pitch: number;
	tile: number;
	/** Backing-store size. */
	width: number;
	height: number;
	/** Smoothed halo centre and radius; `fade` 0..1 (0 = no halo). */
	halo: { x: number; y: number; r: number; fade: number };
	/** 0..1, as passed. */
	intensity: number;
	/** Tile / halo colour, as passed. */
	color: string;
}

export interface MosaicGlowEngine {
	setOptions(next: Partial<MosaicGlowLiveOptions>): void;
	/** Re-measure the host; rebuilds only when the box or the pixel ratio moved. */
	resize(): void;
	destroy(): void;
}

/**
 * Drive a MosaicGlow canvas. Returns null when no 2D context is available
 * (server, jsdom without a stub, a browser that refuses the context) — the
 * caller then simply renders an inert canvas.
 *
 * `random` feeds the ambient flicker only; the per-tile field is seeded through
 * the `seed` option and stays deterministic.
 */
export function createMosaicGlow(
	el: MosaicGlowElements,
	options: MosaicGlowInitOptions & MosaicGlowLiveOptions = {},
	random: () => number = Math.random
): MosaicGlowEngine | null {
	const host = el.host;
	const canvas = el.canvas;
	if (!host || !canvas) return null;
	let ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
	if (!ctx) return null;

	// --- options ---------------------------------------------------------------

	let tile = normalizeTileSize(options.tileSize ?? 18);
	let gap = normalizeGap(options.gap ?? 2);
	let color = options.color ?? "#f2c318";
	let background = options.background ?? "#0a0a0a";
	let radius = normalizeRadius(options.radius ?? 170);
	let intensity = clamp01(options.intensity ?? 1);
	let trail = clamp01(options.trail ?? 0.6);
	let smoothing = clamp01(options.smoothing ?? 0.15);
	let noise = clamp01(options.noise ?? 0.7);
	let ambient = clamp01(options.ambient ?? 0.35);
	let flicker = options.flicker ?? true;
	let idle: MosaicGlowIdle = options.idle ?? "drift";
	let interactive = options.interactive ?? true;
	let seed = options.seed ?? 1;
	let reducedMotion = options.reducedMotion ?? false;
	let visible = options.visible ?? true;
	let onFrame: ((frame: MosaicGlowFrame) => void) | null = options.onFrame ?? null;

	// --- frame state (touched every frame, never rendered) ---------------------

	let glassLayer: HTMLCanvasElement | null = null;
	let grid: MosaicGrid | null = null;
	let lut: string[] | null = null;
	let dpr = 1;
	let cssW = 0;
	let cssH = 0;
	let w = 0;
	let h = 0;
	let pitchDev = 20;
	let tileDev = 18;

	let px = 0;
	let py = 0;
	let pointerOver = false;
	let sx = 0;
	let sy = 0;
	let sInit = false;
	let haloFade = 0;
	let driftT = 0;
	let lastLeaveAt = -1;

	let rafId: number | null = null;
	let lastTime = 0;
	let lastDraw = 0;
	/** Something structural changed (size, grid, colours): the next frame must paint. */
	let dirty = true;
	let destroyed = false;
	let pointerAttached = false;

	// --- setup -----------------------------------------------------------------

	/** Backing-store scale, capped so dense displays do not blow up the fill rate. */
	function currentDpr(): number {
		return Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
	}

	/** Unconditional rebuild: backing store, grid, glass layer, first paint. */
	function applyResize(): void {
		if (!ctx) return;
		cssW = host.clientWidth;
		cssH = host.clientHeight;
		dpr = currentDpr();
		w = Math.max(1, Math.round(cssW * dpr));
		h = Math.max(1, Math.round(cssH * dpr));
		canvas.width = w;
		canvas.height = h;
		tileDev = Math.max(1, Math.round(tile * dpr));
		pitchDev = Math.max(tileDev, Math.round((tile + gap) * dpr));
		const cols = Math.ceil(w / pitchDev);
		const rows = Math.ceil(h / pitchDev);
		grid = createGrid(cols, rows, seed, noise, ambient);
		rebuildGlass(cols, rows);
		dirty = true;
		if (reducedMotion) drawStatic(initialHalo());
		else requestFrame();
	}

	/** One cached full-size layer with a glassy highlight stamped on every tile. */
	function rebuildGlass(cols: number, rows: number): void {
		glassLayer = null;
		if (typeof document === "undefined") return;
		const sprite = document.createElement("canvas");
		sprite.width = tileDev;
		sprite.height = tileDev;
		const sctx = sprite.getContext("2d");
		if (!sctx) return;
		const grad = sctx.createRadialGradient(
			tileDev * 0.35,
			tileDev * 0.3,
			0,
			tileDev * 0.5,
			tileDev * 0.5,
			tileDev * 0.7
		);
		grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
		grad.addColorStop(1, "rgba(255, 255, 255, 0)");
		sctx.fillStyle = grad;
		sctx.fillRect(0, 0, tileDev, tileDev);

		const layer = document.createElement("canvas");
		layer.width = w;
		layer.height = h;
		const lctx = layer.getContext("2d");
		if (!lctx) return;
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				lctx.drawImage(sprite, c * pitchDev, r * pitchDev);
			}
		}
		glassLayer = layer;
	}

	function ensureLut(): string[] {
		if (!lut) lut = buildLut(background, color, LUT_SIZE);
		return lut;
	}

	function initialHalo(): Halo | null {
		if (idle !== "drift") return null;
		const p = driftPoint(0, w, h);
		return { x: p.x, y: p.y, r: radius * dpr };
	}

	// --- loop ------------------------------------------------------------------

	function requestFrame(): void {
		if (rafId !== null || !visible || reducedMotion || !ctx) return;
		if (typeof requestAnimationFrame !== "function") return;
		lastTime = 0;
		rafId = requestAnimationFrame(tick);
	}

	function stopLoop(): void {
		if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
		rafId = null;
	}

	function tick(now: number): void {
		rafId = null;
		if (!ctx || !grid) return;

		const dt = lastTime === 0 ? 1 / 60 : Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
		lastTime = now;

		const drifting =
			idle === "drift" && !pointerOver && (lastLeaveAt < 0 || now - lastLeaveAt > IDLE_DELAY_MS);
		let tx = 0;
		let ty = 0;
		let hasTarget = false;
		if (pointerOver) {
			tx = px;
			ty = py;
			hasTarget = true;
		} else if (drifting) {
			driftT += dt;
			const p = driftPoint(driftT, w, h);
			tx = p.x;
			ty = p.y;
			hasTarget = true;
		}

		if (hasTarget) {
			if (!sInit) {
				sx = tx;
				sy = ty;
				sInit = true;
			} else {
				const tau = drifting ? Math.max(smoothingTau(smoothing), 0.35) : smoothingTau(smoothing);
				const k = rate(dt, tau);
				sx += (tx - sx) * k;
				sy += (ty - sy) * k;
			}
		}

		const rel = releaseTau(trail);
		const fadeTarget = hasTarget ? 1 : 0;
		haloFade += (fadeTarget - haloFade) * rate(dt, fadeTarget > haloFade ? ATTACK_TAU : rel);
		if (haloFade < 0.005) haloFade = 0;

		const halo: Halo | null = hasTarget ? { x: sx, y: sy, r: radius * dpr } : null;
		const maxDelta = updateTiles(grid, halo, dt, {
			pitch: pitchDev,
			tile: tileDev,
			attackTau: ATTACK_TAU,
			releaseTau: rel,
		});
		if (flicker) flickerTiles(grid, dt, FLICKER_CHANCE, ambient, random);

		const active = hasTarget || maxDelta > 0.002 || haloFade > 0;
		if (active || dirty || now - lastDraw >= AMBIENT_FRAME_MS) {
			draw(halo);
			lastDraw = now;
			dirty = false;
		}

		const keepGoing = active || flicker || (idle === "drift" && !pointerOver);
		if (keepGoing && visible && typeof requestAnimationFrame === "function") {
			rafId = requestAnimationFrame(tick);
		}
	}

	/** Reduced motion: no loop — settle the field instantly and paint once. */
	function drawStatic(halo: Halo | null): void {
		if (!ctx || !grid) return;
		updateTiles(grid, halo, 1, { pitch: pitchDev, tile: tileDev, attackTau: 0, releaseTau: 0 });
		haloFade = halo ? 1 : 0;
		if (halo) {
			sx = halo.x;
			sy = halo.y;
		}
		draw(halo);
	}

	function draw(halo: Halo | null): void {
		const c = ctx;
		const g = grid;
		if (!c || !g) return;
		const table = ensureLut();
		const { cols, rows, ambient: amb, heat } = g;

		c.globalCompositeOperation = "source-over";
		c.fillStyle = background;
		c.fillRect(0, 0, w, h);

		let current = -1;
		for (let r = 0; r < rows; r++) {
			const y = r * pitchDev;
			for (let col = 0; col < cols; col++) {
				const i = r * cols + col;
				// In bounds by construction: the loops are driven by the grid's own dimensions,
				// and `lutIndex` clamps into [0, size - 1].
				const idx = lutIndex(amb[i]!, heat[i]!, intensity, LUT_SIZE);
				if (idx !== current) {
					c.fillStyle = table[idx]!;
					current = idx;
				}
				c.fillRect(col * pitchDev, y, tileDev, tileDev);
			}
		}

		if (glassLayer) {
			c.globalCompositeOperation = "soft-light";
			c.drawImage(glassLayer, 0, 0);
		}

		if (haloFade > 0) {
			const rgb = parseRgb(color) ?? DEFAULT_COLOR;
			const r = (halo ? halo.r : radius * dpr) * 1.15;
			const a = intensity * haloFade;
			const grad = c.createRadialGradient(sx, sy, 0, sx, sy, r);
			grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.2 * a).toFixed(3)})`);
			grad.addColorStop(0.45, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.07 * a).toFixed(3)})`);
			grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
			c.globalCompositeOperation = "lighter";
			c.fillStyle = grad;
			c.fillRect(sx - r, sy - r, r * 2, r * 2);
		}

		c.globalCompositeOperation = "source-over";

		if (onFrame) {
			try {
				onFrame({
					heat: g.heat,
					cols,
					rows,
					pitch: pitchDev,
					tile: tileDev,
					width: w,
					height: h,
					halo: { x: sx, y: sy, r: (halo ? halo.r : radius * dpr) * 1.15, fade: haloFade },
					intensity,
					color,
				});
			} catch (error) {
				onFrame = null;
				console.warn("[MosaicGlow] light layer disabled:", error);
			}
		}
	}

	// --- pointer ---------------------------------------------------------------

	function onMove(e: PointerEvent): void {
		const rect = host.getBoundingClientRect();
		px = (e.clientX - rect.left) * dpr;
		py = (e.clientY - rect.top) * dpr;
		pointerOver = true;
		if (reducedMotion) drawStatic({ x: px, y: py, r: radius * dpr });
		else requestFrame();
	}

	function onLeave(): void {
		pointerOver = false;
		lastLeaveAt = typeof performance !== "undefined" ? performance.now() : Date.now();
		if (reducedMotion) drawStatic(initialHalo());
		else requestFrame();
	}

	function syncPointer(): void {
		const want = interactive && !destroyed;
		if (want === pointerAttached) return;
		if (want) {
			host.addEventListener("pointermove", onMove, { passive: true });
			host.addEventListener("pointerleave", onLeave);
			host.addEventListener("pointercancel", onLeave);
		} else {
			host.removeEventListener("pointermove", onMove);
			host.removeEventListener("pointerleave", onLeave);
			host.removeEventListener("pointercancel", onLeave);
			pointerOver = false;
		}
		pointerAttached = want;
	}

	// --- public surface --------------------------------------------------------

	function setOptions(next: Partial<MosaicGlowLiveOptions>): void {
		if (destroyed) return;
		const structural =
			next.tileSize !== undefined ||
			next.gap !== undefined ||
			next.seed !== undefined ||
			next.noise !== undefined ||
			next.ambient !== undefined;
		const colour = next.color !== undefined || next.background !== undefined;
		const visual =
			next.idle !== undefined ||
			next.flicker !== undefined ||
			next.radius !== undefined ||
			next.intensity !== undefined;
		const motion = next.reducedMotion !== undefined;
		const pointer = next.interactive !== undefined;
		const visibility = next.visible !== undefined;
		const layer = "onFrame" in next;
		if (layer) onFrame = next.onFrame ?? null;

		if (next.tileSize !== undefined) tile = normalizeTileSize(next.tileSize);
		if (next.gap !== undefined) gap = normalizeGap(next.gap);
		if (next.seed !== undefined) seed = next.seed;
		if (next.noise !== undefined) noise = clamp01(next.noise);
		if (next.ambient !== undefined) ambient = clamp01(next.ambient);
		if (next.color !== undefined) color = next.color;
		if (next.background !== undefined) background = next.background;
		if (next.radius !== undefined) radius = normalizeRadius(next.radius);
		if (next.intensity !== undefined) intensity = clamp01(next.intensity);
		if (next.trail !== undefined) trail = clamp01(next.trail);
		if (next.smoothing !== undefined) smoothing = clamp01(next.smoothing);
		if (next.flicker !== undefined) flicker = next.flicker;
		if (next.idle !== undefined) idle = next.idle;
		if (next.interactive !== undefined) interactive = next.interactive;
		if (next.reducedMotion !== undefined) reducedMotion = next.reducedMotion;
		if (next.visible !== undefined) visible = next.visible;

		if (pointer) syncPointer();

		// Structural props rebuild the grid (heat resets — acceptable, it is structural).
		if (structural) applyResize();

		if (colour) {
			lut = null;
			dirty = true;
			if (reducedMotion) drawStatic(haloFade > 0 ? { x: sx, y: sy, r: radius * dpr } : null);
			else requestFrame();
		}

		// Loop- and paint-affecting props: restart a stopped loop, repaint a static frame.
		if (visual) {
			dirty = true;
			if (reducedMotion)
				drawStatic(pointerOver ? { x: sx, y: sy, r: radius * dpr } : initialHalo());
			else requestFrame();
		}

		if (motion) {
			if (reducedMotion) {
				stopLoop();
				drawStatic(initialHalo());
			} else {
				requestFrame();
			}
		}

		if (visibility) {
			if (visible) requestFrame();
			else stopLoop();
		}

		// A light layer attached to a settled or static mosaic needs one frame.
		if (layer) {
			dirty = true;
			if (reducedMotion) drawStatic(haloFade > 0 ? { x: sx, y: sy, r: radius * dpr } : null);
			else requestFrame();
		}
	}

	function resize(): void {
		if (destroyed || !ctx) return;
		// Zoom and display moves can change the pixel ratio at a constant CSS size.
		if (host.clientWidth === cssW && host.clientHeight === cssH && currentDpr() === dpr) return;
		applyResize();
	}

	function destroy(): void {
		if (destroyed) return;
		destroyed = true;
		stopLoop();
		syncPointer();
		ctx = null;
		grid = null;
		glassLayer = null;
		lut = null;
	}

	applyResize();
	syncPointer();

	return { setOptions, resize, destroy };
}

/**
 * MosaicGlow HDR light — framework-free, byte-identical in the Svelte, React
 * and Vue trees (see shared-cores.json).
 *
 * The mosaic itself is painted in a 2D canvas, which stops at SDR white. This
 * module lays a WebGPU canvas over it, configured with `rgba16float` +
 * `toneMapping: { mode: "extended" }`, and adds only the light ABOVE white:
 * hot tiles inside the halo climb toward {@link MOSAIC_GLOW_HDR_PEAK} (≈1000
 * nits against a 203-nit SDR reference white) and the halo gets a hot core.
 * Resting and ambient tiles get nothing, so the SDR picture is unchanged.
 *
 * It starts only when the browser keeps extended tone mapping AND the display
 * reports `(dynamic-range: high)`; otherwise `startMosaicGlowHdr` resolves to
 * null and the 2D mosaic runs alone. No browser global is touched at import.
 */


/** SDR white ≈ 203 nits; 1000 nits / 203 ≈ 4.9. */
export const MOSAIC_GLOW_HDR_PEAK = 4.9;

export interface MosaicGlowHdr {
	/** Draws the light for one painted mosaic frame. */
	render(frame: MosaicGlowFrame): void;
	destroy(): void;
}

const FORMAT = "rgba16float" as GPUTextureFormat;

const WGSL = /* wgsl */ `
struct Frame {
	size: vec2f,
	pitch: f32,
	tile: f32,
	halo: vec4f,     // x, y, r, fade
	accent: vec4f,   // linear rgb, peak
	grid: vec4u,     // cols, rows, -, -
};
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var<storage, read> heat: array<f32>;

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
	let p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
	return vec4f(p[vi], 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let p = pos.xy;
	let cell = floor(p / frame.pitch);
	let local = p - cell * frame.pitch;
	var h = 0.0;
	if (cell.x >= 0.0 && cell.y >= 0.0 && u32(cell.x) < frame.grid.x && u32(cell.y) < frame.grid.y
		&& local.x < frame.tile && local.y < frame.tile) {
		h = heat[u32(cell.y) * frame.grid.x + u32(cell.x)];
	}
	let peak = frame.accent.w;
	// Only the hottest tiles leave SDR: the excess above white ramps in late.
	let hot = smoothstep(0.5, 1.0, h);
	let tileLight = hot * (peak - 1.0);
	let d = distance(p, frame.halo.xy);
	let core = frame.halo.z * 0.22;
	let haloLight = frame.halo.w * 0.9 * exp(-(d * d) / max(core * core, 1.0));
	let v = tileLight + haloLight;
	let colour = mix(frame.accent.rgb, vec3f(1.0), 0.25 * hot);
	return vec4f(colour * v, clamp(v * 0.05, 0.0, 1.0));
}
`;

function srgbToLinear(c: number): number {
	const s = c / 255;
	return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export async function startMosaicGlowHdr(canvas: HTMLCanvasElement): Promise<MosaicGlowHdr | null> {
	try {
		if (typeof navigator === "undefined" || typeof window === "undefined") return null;
		const hdrDisplay =
			typeof window.matchMedia === "function" && window.matchMedia("(dynamic-range: high)").matches;
		if (!hdrDisplay) return null;
		const gpu = (navigator as Navigator & { gpu?: GPU }).gpu;
		if (!gpu) return null;
		const adapter = await gpu.requestAdapter();
		if (!adapter) return null;
		const device = await adapter.requestDevice();
		const context = canvas.getContext("webgpu");
		if (!context) {
			device.destroy();
			return null;
		}
		context.configure({
			device,
			format: FORMAT,
			alphaMode: "premultiplied",
			colorSpace: "display-p3",
			toneMapping: { mode: "extended" },
		} as GPUCanvasConfiguration);
		let extended = false;
		try {
			const applied = context.getConfiguration?.() as
				| (GPUCanvasConfiguration & { toneMapping?: { mode?: string } })
				| null;
			extended = applied?.toneMapping?.mode === "extended";
		} catch {
			extended = false;
		}
		if (!extended) {
			context.unconfigure();
			device.destroy();
			return null;
		}

		const module = device.createShaderModule({ code: WGSL });
		const pipeline = device.createRenderPipeline({
			layout: "auto",
			vertex: { module, entryPoint: "vs" },
			fragment: {
				module,
				entryPoint: "fs",
				targets: [
					{
						format: FORMAT,
						blend: {
							color: { srcFactor: "one", dstFactor: "one", operation: "add" },
							alpha: { srcFactor: "one", dstFactor: "one", operation: "add" },
						},
					},
				],
			},
			primitive: { topology: "triangle-list" },
		});
		const uniform = device.createBuffer({
			size: 64,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
		});
		const uniformData = new ArrayBuffer(64);
		const f32 = new Float32Array(uniformData);
		const u32 = new Uint32Array(uniformData);

		let heatBuffer: GPUBuffer | null = null;
		let heatCapacity = 0;
		let scaled = new Float32Array(0);
		let bindGroup: GPUBindGroup | null = null;
		let colourKey = "";
		let accent: [number, number, number] = [1, 0.6, 0.1];
		let destroyed = false;

		function ensureHeat(count: number): void {
			if (heatBuffer && count <= heatCapacity) return;
			heatBuffer?.destroy();
			heatCapacity = Math.max(count, 64);
			heatBuffer = device.createBuffer({
				size: heatCapacity * 4,
				usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
			});
			scaled = new Float32Array(heatCapacity);
			bindGroup = device.createBindGroup({
				layout: pipeline.getBindGroupLayout(0),
				entries: [
					{ binding: 0, resource: { buffer: uniform } },
					{ binding: 1, resource: { buffer: heatBuffer } },
				],
			});
		}

		return {
			render(frame) {
				if (destroyed || frame.width <= 0 || frame.height <= 0) return;
				if (canvas.width !== frame.width) canvas.width = frame.width;
				if (canvas.height !== frame.height) canvas.height = frame.height;
				if (frame.color !== colourKey) {
					colourKey = frame.color;
					const rgb = parseRgb(frame.color) ?? DEFAULT_COLOR;
					accent = [srgbToLinear(rgb[0]), srgbToLinear(rgb[1]), srgbToLinear(rgb[2])];
				}
				const count = frame.cols * frame.rows;
				ensureHeat(count);
				for (let i = 0; i < count; i++) scaled[i] = (frame.heat[i] ?? 0) * frame.intensity;

				f32[0] = frame.width;
				f32[1] = frame.height;
				f32[2] = frame.pitch;
				f32[3] = frame.tile;
				f32[4] = frame.halo.x;
				f32[5] = frame.halo.y;
				f32[6] = frame.halo.r;
				f32[7] = frame.halo.fade * frame.intensity;
				f32[8] = accent[0];
				f32[9] = accent[1];
				f32[10] = accent[2];
				f32[11] = MOSAIC_GLOW_HDR_PEAK;
				u32[12] = frame.cols;
				u32[13] = frame.rows;
				device.queue.writeBuffer(uniform, 0, uniformData);
				if (heatBuffer && count) device.queue.writeBuffer(heatBuffer, 0, scaled, 0, count);

				const encoder = device.createCommandEncoder();
				const pass = encoder.beginRenderPass({
					colorAttachments: [
						{
							view: context.getCurrentTexture().createView(),
							clearValue: { r: 0, g: 0, b: 0, a: 0 },
							loadOp: "clear",
							storeOp: "store",
						},
					],
				});
				if (bindGroup && count) {
					pass.setPipeline(pipeline);
					pass.setBindGroup(0, bindGroup);
					pass.draw(3);
				}
				pass.end();
				device.queue.submit([encoder.finish()]);
			},
			destroy() {
				destroyed = true;
				try {
					context.unconfigure();
				} catch {
					// already gone
				}
				heatBuffer?.destroy();
				device.destroy();
			},
		};
	} catch {
		return null;
	}
}

export type MosaicGlowIdle = "drift" | "none";

/**
 * MosaicGlow — a cursor-lit canvas mosaic.
 *
 * A dark surface tiled with small squares. A soft halo follows the pointer
 * with a slight lag and lights the tiles under it to random intensities;
 * lit tiles fade slowly so the pointer leaves a comet trail. An additive
 * bloom bleeds over the gaps, a glassy highlight sits on every tile, and a
 * scattering of faint tiles stays visible outside the halo. With nobody
 * pointing, the halo drifts on its own.
 */
export interface MosaicGlowProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	"color" | "children"
> {
	/** Additional classes on the host */
	className?: string;
	/** Content rendered above the canvas — give the host a height */
	children?: ReactNode;
	/** Tile edge in CSS px */
	tileSize?: number;
	/** Gap between tiles in CSS px */
	gap?: number;
	/** Halo / tile colour — hex or rgb() */
	color?: string;
	/** Surface colour behind the tiles — hex or rgb() */
	background?: string;
	/** Halo radius in CSS px */
	radius?: number;
	/** Overall brightness of lit tiles, 0–1 */
	intensity?: number;
	/** How long lit tiles linger after the halo moves on, 0–1 */
	trail?: number;
	/** Pointer lag, 0 (instant) to 1 (very laggy) */
	smoothing?: number;
	/** Spread of per-tile random brightness inside the halo, 0–1 */
	noise?: number;
	/** Visibility of the random faint tiles outside the halo, 0–1 */
	ambient?: number;
	/** Slowly re-roll the faint tiles over time */
	flicker?: boolean;
	/** What the halo does with no pointer: wander on its own or switch off */
	idle?: MosaicGlowIdle;
	/** Follow the pointer. Off leaves only the idle behaviour. */
	interactive?: boolean;
	/** Seed for the per-tile randomness — same seed, same mosaic */
	seed?: number;
	/**
	 * On a display that reports HDR, add the light above SDR white in a WebGPU
	 * layer with extended tone mapping: the hottest tiles peak around 1000
	 * nits and the halo gets a hot core. Elsewhere the mosaic is unchanged.
	 */
	hdr?: boolean;
}

/** Wait after the pointer leaves before the idle drift takes over (ms). */
/** Ambient-only frames are drawn at most this often (ms). */

/**
 * Everything the frame loop touches and nothing React renders — the counterpart
 * of the Svelte source's plain (non-`$state`) module closure variables. It is
 * one object, created once per instance, so a prop effect and the running loop
 * mutate the same field without either of them re-rendering the component.
 *
 * `reducedMotion` is mirrored here as well as held in React state: the state is
 * what an effect can depend on, the mirror is what the long-lived loop and
 * pointer closures read.
 */
interface MosaicMachine {
	ctx: CanvasRenderingContext2D | null;
	glassLayer: HTMLCanvasElement | null;
	grid: MosaicGrid | null;
	lut: string[] | null;
	dpr: number;
	cssW: number;
	cssH: number;
	w: number;
	h: number;
	pitchDev: number;
	tileDev: number;
	px: number;
	py: number;
	pointerOver: boolean;
	sx: number;
	sy: number;
	sInit: boolean;
	haloFade: number;
	driftT: number;
	lastLeaveAt: number;
	rafId: number | null;
	lastTime: number;
	lastDraw: number;
	/** Something structural changed (size, grid, colours): the next frame must paint. */
	dirty: boolean;
	visible: boolean;
	reducedMotion: boolean;
	/** Light-layer callback, called after every painted frame. */
	onFrame: ((frame: MosaicGlowFrame) => void) | null;
}

function createMachine(): MosaicMachine {
	return {
		ctx: null,
		glassLayer: null,
		grid: null,
		lut: null,
		dpr: 1,
		cssW: 0,
		cssH: 0,
		w: 0,
		h: 0,
		pitchDev: 20,
		tileDev: 18,
		px: 0,
		py: 0,
		pointerOver: false,
		sx: 0,
		sy: 0,
		sInit: false,
		haloFade: 0,
		driftT: 0,
		lastLeaveAt: -1,
		rafId: null,
		lastTime: 0,
		lastDraw: 0,
		dirty: true,
		visible: true,
		reducedMotion: false,
		onFrame: null,
	};
}

/**
 * The handful of loop entry points a prop effect needs. They are closures over
 * the live canvas, so they only exist between the mount effect and its cleanup;
 * every caller checks first, which is the React shape of the Svelte source's
 * `if (!ctx) return`.
 */
interface MosaicRuntime {
	resize: () => void;
	requestFrame: () => void;
	stopLoop: () => void;
	drawStatic: (halo: Halo | null) => void;
	initialHalo: () => Halo | null;
}

/** Every prop the loop reads per frame, in its already-clamped form. */
interface LiveProps {
	color: string;
	background: string;
	idle: MosaicGlowIdle;
	flicker: boolean;
	intensityC: number;
	trailC: number;
	smoothingC: number;
	noiseC: number;
	ambientC: number;
	radiusC: number;
	tileC: number;
	gapC: number;
	seed: number;
}

export const MosaicGlow = forwardRef<HTMLDivElement, MosaicGlowProps>(function MosaicGlow(
	{
		className,
		children,
		tileSize = 18,
		gap = 2,
		color = "#f2c318",
		background = "#0a0a0a",
		radius = 170,
		intensity = 1,
		trail = 0.6,
		smoothing = 0.15,
		noise = 0.7,
		ambient = 0.35,
		flicker = true,
		idle = "drift",
		interactive = true,
		seed = 1,
		hdr = true,
		style,
		...restProps
	},
	forwardedRef
) {
	const intensityC = clamp01(intensity);
	const trailC = clamp01(trail);
	const smoothingC = clamp01(smoothing);
	const noiseC = clamp01(noise);
	const ambientC = clamp01(ambient);
	const radiusC = Math.max(1, Number.isFinite(radius) ? radius : 170);
	const tileC = Math.max(1, Number.isFinite(tileSize) ? tileSize : 18);
	const gapC = Math.max(0, Number.isFinite(gap) ? gap : 2);

	// C-1: the nodes, not refs — the setup effect is keyed on them, so it runs
	// the moment both exist rather than racing the first commit.
	const [host, hostRef] = useElementRef<HTMLDivElement>();
	const [canvas, canvasRef] = useElementRef<HTMLCanvasElement>();
	// C-2: composed above every early return; there are none here, but the
	// forwarded ref and the internal one must still be merged in one callback.
	const composedHostRef = useComposedRefs<HTMLDivElement>(forwardedRef, hostRef);

	const machine = useConstant(createMachine);
	const runtimeRef = useRef<MosaicRuntime | null>(null);

	// The Svelte source reads these as `$props()` getters from inside the frame
	// loop, which is outside any tracking context: a new colour or intensity
	// lands on the next frame and never tears the canvas down.
	const live = useLiveRef<LiveProps>({
		color,
		background,
		idle,
		flicker,
		intensityC,
		trailC,
		smoothingC,
		noiseC,
		ambientC,
		radiusC,
		tileC,
		gapC,
		seed,
	});

	const [reducedMotion, setReducedMotion] = useState(false);
	const [hdrCanvas, hdrCanvasRef] = useElementRef<HTMLCanvasElement>();
	const [hdrOn, setHdrOn] = useState(false);
	/** Set once the draw runtime exists, so the HDR effect can attach to it. */
	const [engineReady, setEngineReady] = useState(false);

	// --- mount: context, observers, reduced motion -----------------------------

	useEffect(() => {
		if (!host || !canvas) return;
		const hostEl: HTMLDivElement = host;
		const canvasEl: HTMLCanvasElement = canvas;
		const context = canvasEl.getContext("2d");
		if (!context) return;
		// Re-bound with an explicit non-null type: the draw helpers below are
		// hoisted function declarations, and TypeScript does not carry the null
		// check above into one.
		const ctx: CanvasRenderingContext2D = context;
		const m = machine;
		m.ctx = ctx;

		/** Backing-store scale, capped so dense displays do not blow up the fill rate. */
		function currentDpr() {
			return Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
		}

		function resize() {
			if (!m.ctx) return;
			const p = live.current;
			m.cssW = hostEl.clientWidth;
			m.cssH = hostEl.clientHeight;
			m.dpr = currentDpr();
			m.w = Math.max(1, Math.round(m.cssW * m.dpr));
			m.h = Math.max(1, Math.round(m.cssH * m.dpr));
			canvasEl.width = m.w;
			canvasEl.height = m.h;
			m.tileDev = Math.max(1, Math.round(p.tileC * m.dpr));
			m.pitchDev = Math.max(m.tileDev, Math.round((p.tileC + p.gapC) * m.dpr));
			const cols = Math.ceil(m.w / m.pitchDev);
			const rows = Math.ceil(m.h / m.pitchDev);
			m.grid = createGrid(cols, rows, p.seed, p.noiseC, p.ambientC);
			rebuildGlass(cols, rows);
			m.dirty = true;
			if (m.reducedMotion) drawStatic(initialHalo());
			else requestFrame();
		}

		/** One cached full-size layer with a glassy highlight stamped on every tile. */
		function rebuildGlass(cols: number, rows: number) {
			m.glassLayer = null;
			if (typeof document === "undefined") return;
			const sprite = document.createElement("canvas");
			sprite.width = m.tileDev;
			sprite.height = m.tileDev;
			const sctx = sprite.getContext("2d");
			if (!sctx) return;
			const grad = sctx.createRadialGradient(
				m.tileDev * 0.35,
				m.tileDev * 0.3,
				0,
				m.tileDev * 0.5,
				m.tileDev * 0.5,
				m.tileDev * 0.7
			);
			grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
			grad.addColorStop(1, "rgba(255, 255, 255, 0)");
			sctx.fillStyle = grad;
			sctx.fillRect(0, 0, m.tileDev, m.tileDev);

			const layer = document.createElement("canvas");
			layer.width = m.w;
			layer.height = m.h;
			const lctx = layer.getContext("2d");
			if (!lctx) return;
			for (let r = 0; r < rows; r++) {
				for (let c = 0; c < cols; c++) {
					lctx.drawImage(sprite, c * m.pitchDev, r * m.pitchDev);
				}
			}
			m.glassLayer = layer;
		}

		function ensureLut(): string[] {
			if (!m.lut) m.lut = buildLut(live.current.background, live.current.color, LUT_SIZE);
			return m.lut;
		}

		function initialHalo(): Halo | null {
			if (live.current.idle !== "drift") return null;
			const p = driftPoint(0, m.w, m.h);
			return { x: p.x, y: p.y, r: live.current.radiusC * m.dpr };
		}

		// --- loop ---------------------------------------------------------------

		function requestFrame() {
			if (m.rafId !== null || !m.visible || m.reducedMotion || !m.ctx) return;
			if (typeof requestAnimationFrame !== "function") return;
			m.lastTime = 0;
			m.rafId = requestAnimationFrame(tick);
		}

		function stopLoop() {
			if (m.rafId !== null && typeof cancelAnimationFrame === "function")
				cancelAnimationFrame(m.rafId);
			m.rafId = null;
		}

		function tick(now: number) {
			m.rafId = null;
			const g = m.grid;
			if (!m.ctx || !g) return;
			const p = live.current;

			const dt = m.lastTime === 0 ? 1 / 60 : Math.min(0.1, Math.max(0, (now - m.lastTime) / 1000));
			m.lastTime = now;

			const drifting =
				p.idle === "drift" &&
				!m.pointerOver &&
				(m.lastLeaveAt < 0 || now - m.lastLeaveAt > IDLE_DELAY_MS);
			let tx = 0;
			let ty = 0;
			let hasTarget = false;
			if (m.pointerOver) {
				tx = m.px;
				ty = m.py;
				hasTarget = true;
			} else if (drifting) {
				m.driftT += dt;
				const point = driftPoint(m.driftT, m.w, m.h);
				tx = point.x;
				ty = point.y;
				hasTarget = true;
			}

			if (hasTarget) {
				if (!m.sInit) {
					m.sx = tx;
					m.sy = ty;
					m.sInit = true;
				} else {
					const tau = drifting
						? Math.max(smoothingTau(p.smoothingC), 0.35)
						: smoothingTau(p.smoothingC);
					const k = rate(dt, tau);
					m.sx += (tx - m.sx) * k;
					m.sy += (ty - m.sy) * k;
				}
			}

			const rel = releaseTau(p.trailC);
			const fadeTarget = hasTarget ? 1 : 0;
			m.haloFade +=
				(fadeTarget - m.haloFade) * rate(dt, fadeTarget > m.haloFade ? ATTACK_TAU : rel);
			if (m.haloFade < 0.005) m.haloFade = 0;

			const halo: Halo | null = hasTarget ? { x: m.sx, y: m.sy, r: p.radiusC * m.dpr } : null;
			const maxDelta = updateTiles(g, halo, dt, {
				pitch: m.pitchDev,
				tile: m.tileDev,
				attackTau: ATTACK_TAU,
				releaseTau: rel,
			});
			if (p.flicker) flickerTiles(g, dt, FLICKER_CHANCE, p.ambientC);

			const active = hasTarget || maxDelta > 0.002 || m.haloFade > 0;
			if (active || m.dirty || now - m.lastDraw >= AMBIENT_FRAME_MS) {
				draw(halo);
				m.lastDraw = now;
				m.dirty = false;
			}

			const keepGoing = active || p.flicker || (p.idle === "drift" && !m.pointerOver);
			if (keepGoing && m.visible && typeof requestAnimationFrame === "function") {
				m.rafId = requestAnimationFrame(tick);
			}
		}

		/** Reduced motion: no loop — settle the field instantly and paint once. */
		function drawStatic(halo: Halo | null) {
			const g = m.grid;
			if (!m.ctx || !g) return;
			updateTiles(g, halo, 1, {
				pitch: m.pitchDev,
				tile: m.tileDev,
				attackTau: 0,
				releaseTau: 0,
			});
			m.haloFade = halo ? 1 : 0;
			if (halo) {
				m.sx = halo.x;
				m.sy = halo.y;
			}
			draw(halo);
		}

		function draw(halo: Halo | null) {
			const c = m.ctx;
			const g = m.grid;
			if (!c || !g) return;
			const p = live.current;
			const table = ensureLut();
			const { cols, rows, ambient: amb, heat } = g;

			c.globalCompositeOperation = "source-over";
			c.fillStyle = p.background;
			c.fillRect(0, 0, m.w, m.h);

			let current = -1;
			for (let r = 0; r < rows; r++) {
				const y = r * m.pitchDev;
				for (let col = 0; col < cols; col++) {
					const i = r * cols + col;
					const idx = lutIndex(amb[i]!, heat[i]!, p.intensityC, LUT_SIZE);
					if (idx !== current) {
						c.fillStyle = table[idx]!;
						current = idx;
					}
					c.fillRect(col * m.pitchDev, y, m.tileDev, m.tileDev);
				}
			}

			if (m.glassLayer) {
				c.globalCompositeOperation = "soft-light";
				c.drawImage(m.glassLayer, 0, 0);
			}

			if (m.haloFade > 0) {
				const rgb = parseRgb(p.color) ?? DEFAULT_COLOR;
				const r = (halo ? halo.r : p.radiusC * m.dpr) * 1.15;
				const a = p.intensityC * m.haloFade;
				const grad = c.createRadialGradient(m.sx, m.sy, 0, m.sx, m.sy, r);
				grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.2 * a).toFixed(3)})`);
				grad.addColorStop(0.45, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.07 * a).toFixed(3)})`);
				grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
				c.globalCompositeOperation = "lighter";
				c.fillStyle = grad;
				c.fillRect(m.sx - r, m.sy - r, r * 2, r * 2);
			}

			c.globalCompositeOperation = "source-over";

			if (m.onFrame) {
				try {
					m.onFrame({
						heat: g.heat,
						cols,
						rows,
						pitch: m.pitchDev,
						tile: m.tileDev,
						width: m.w,
						height: m.h,
						halo: {
							x: m.sx,
							y: m.sy,
							r: (halo ? halo.r : p.radiusC * m.dpr) * 1.15,
							fade: m.haloFade,
						},
						intensity: p.intensityC,
						color: p.color,
					});
				} catch (error) {
					m.onFrame = null;
					console.warn("[MosaicGlow] light layer disabled:", error);
				}
			}
		}

		runtimeRef.current = { resize, requestFrame, stopLoop, drawStatic, initialHalo };
		setEngineReady(true);

		let mq: MediaQueryList | undefined;
		let onMq: ((e: MediaQueryListEvent) => void) | undefined;
		if (typeof window.matchMedia === "function") {
			mq = window.matchMedia("(prefers-reduced-motion: reduce)");
			m.reducedMotion = mq.matches;
			setReducedMotion(mq.matches);
			onMq = (e) => {
				m.reducedMotion = e.matches;
				setReducedMotion(e.matches);
			};
			mq.addEventListener("change", onMq);
		}

		resize();

		let ro: ResizeObserver | undefined;
		if (typeof ResizeObserver !== "undefined") {
			ro = new ResizeObserver(() => {
				// Zoom and display moves can change the pixel ratio at a constant CSS size.
				if (
					hostEl.clientWidth === m.cssW &&
					hostEl.clientHeight === m.cssH &&
					currentDpr() === m.dpr
				)
					return;
				resize();
			});
			ro.observe(hostEl);
		}

		let io: IntersectionObserver | undefined;
		if (typeof IntersectionObserver !== "undefined") {
			io = new IntersectionObserver(
				([entry]) => {
					if (!entry) return;
					m.visible = entry.isIntersecting;
					if (m.visible) requestFrame();
					else stopLoop();
				},
				{ rootMargin: "128px" }
			);
			io.observe(hostEl);
		}

		return () => {
			stopLoop();
			ro?.disconnect();
			io?.disconnect();
			if (mq && onMq) mq.removeEventListener("change", onMq);
			runtimeRef.current = null;
			setEngineReady(false);
			m.ctx = null;
			m.grid = null;
			m.glassLayer = null;
		};
	}, [host, canvas, machine, live]);

	// --- reactivity ------------------------------------------------------------

	// Structural props rebuild the grid (heat resets — acceptable, it is structural).
	// The first run only records dependencies; the mount effect does the initial setup.
	const structuralInit = useRef(false);
	useEffect(() => {
		if (!structuralInit.current) {
			structuralInit.current = true;
			return;
		}
		runtimeRef.current?.resize();
	}, [tileC, gapC, seed, noiseC, ambientC]);

	useEffect(() => {
		machine.lut = null;
		machine.dirty = true;
		const runtime = runtimeRef.current;
		if (!runtime) return;
		if (machine.reducedMotion)
			runtime.drawStatic(
				machine.haloFade > 0
					? { x: machine.sx, y: machine.sy, r: live.current.radiusC * machine.dpr }
					: null
			);
		else runtime.requestFrame();
	}, [color, background, machine, live]);

	// Loop- and paint-affecting props: restart a stopped loop, repaint a static frame.
	const visualInit = useRef(false);
	useEffect(() => {
		if (!visualInit.current) {
			visualInit.current = true;
			return;
		}
		const runtime = runtimeRef.current;
		if (!runtime) return;
		machine.dirty = true;
		if (machine.reducedMotion)
			runtime.drawStatic(
				machine.pointerOver
					? { x: machine.sx, y: machine.sy, r: radiusC * machine.dpr }
					: runtime.initialHalo()
			);
		else runtime.requestFrame();
	}, [idle, flicker, radiusC, intensityC, machine]);

	useEffect(() => {
		const runtime = runtimeRef.current;
		if (!runtime) return;
		if (reducedMotion) {
			runtime.stopLoop();
			runtime.drawStatic(runtime.initialHalo());
		} else {
			runtime.requestFrame();
		}
	}, [reducedMotion]);

	useEffect(() => {
		if (!host || !interactive) return;
		const hostEl: HTMLDivElement = host;
		const m = machine;

		const move = (e: PointerEvent) => {
			const rect = hostEl.getBoundingClientRect();
			m.px = (e.clientX - rect.left) * m.dpr;
			m.py = (e.clientY - rect.top) * m.dpr;
			m.pointerOver = true;
			const runtime = runtimeRef.current;
			if (!runtime) return;
			if (m.reducedMotion)
				runtime.drawStatic({ x: m.px, y: m.py, r: live.current.radiusC * m.dpr });
			else runtime.requestFrame();
		};
		const leave = () => {
			m.pointerOver = false;
			m.lastLeaveAt = typeof performance !== "undefined" ? performance.now() : Date.now();
			const runtime = runtimeRef.current;
			if (!runtime) return;
			if (m.reducedMotion) runtime.drawStatic(runtime.initialHalo());
			else runtime.requestFrame();
		};

		hostEl.addEventListener("pointermove", move, { passive: true });
		hostEl.addEventListener("pointerleave", leave);
		hostEl.addEventListener("pointercancel", leave);
		return () => {
			hostEl.removeEventListener("pointermove", move);
			hostEl.removeEventListener("pointerleave", leave);
			hostEl.removeEventListener("pointercancel", leave);
			m.pointerOver = false;
		};
	}, [host, interactive, machine, live]);

	// HDR light: async WebGPU start; resolves to null off HDR displays.
	useEffect(() => {
		if (!hdrCanvas || !engineReady) return;
		const m = machine;
		let cancelled = false;
		let stop: (() => void) | null = null;
		void startMosaicGlowHdr(hdrCanvas).then((light) => {
			const runtime = runtimeRef.current;
			if (!light) return;
			if (cancelled || !runtime) {
				light.destroy();
				return;
			}
			// A light layer attached to a settled or static mosaic needs one frame.
			const repaint = () => {
				m.dirty = true;
				if (m.reducedMotion)
					runtime.drawStatic(
						m.haloFade > 0 ? { x: m.sx, y: m.sy, r: live.current.radiusC * m.dpr } : null
					);
				else runtime.requestFrame();
			};
			m.onFrame = (frame) => light.render(frame);
			repaint();
			setHdrOn(true);
			stop = () => {
				m.onFrame = null;
				light.destroy();
				repaint();
				setHdrOn(false);
			};
		});
		return () => {
			cancelled = true;
			stop?.();
		};
	}, [hdrCanvas, engineReady, machine, live]);

	return (
		<div
			ref={composedHostRef}
			className={cn("mosaic-glow relative overflow-hidden", className)}
			style={{ ...style, backgroundColor: background }}
			data-hdr={hdrOn ? "" : undefined}
			{...restProps}
		>
			<canvas
				ref={canvasRef}
				className="pointer-events-none absolute inset-0 block h-full w-full"
				aria-hidden="true"
			/>
			{hdr ? (
				<canvas
					ref={hdrCanvasRef}
					className="mosaic-glow__hdr pointer-events-none absolute inset-0 block h-full w-full"
					aria-hidden="true"
				/>
			) : null}
			{children != null ? (
				<div className="mosaic-glow__content relative z-[1] h-full w-full">{children}</div>
			) : null}
		</div>
	);
});

export default MosaicGlow
