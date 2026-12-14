"use client"

// AnimatedBeam — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useId, useEffect, useLayoutEffect, useRef, useSyncExternalStore, useCallback, useInsertionEffect, useState, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

// Ids for components that need to wire up aria-labelledby / aria-describedby
// without colliding across instances.
//
// Two generators, and the choice between them is not a matter of taste:
//
// `useFancyId()` is THE id source a component reaches for. It wraps React's
// `useId()`, so the id is identical in the server HTML and in the hydration
// render — the counterpart of the Svelte side's `$props.id()`. Derive every
// sub-id by suffixing one seed (`${id}-description`, `${id}-error`) rather
// than calling it once per id.
//
// `uid()` is the module-scoped counter, kept for an id minted inside an event
// handler or an effect. CLIENT-ONLY, and it throws rather than letting the
// mistake through: the counter is shared by every request on a long-lived
// server while a freshly loaded client bundle always restarts at 1, so an id
// generated during SSR would never match the one the client regenerates on
// hydration.
//
// The output of `useFancyId()` is NOT transformed. React's ids contain
// delimiters (`:r0:` on 18, `«r0»` on 19) which are legal in `id`/`aria-*`
// and in `getElementById`, and illegal in an unescaped `querySelector` — so
// no id from here may ever become a CSS selector.


let n = 0;

/**
 * A unique, SSR-stable id string for the calling component instance, e.g.
 * "fui-«r0»". Stable across the server render and hydration, and stable for
 * the life of the component.
 *
 * Call it once and suffix the result for every id the component needs; a
 * second call is a second seed, not a second id off the same one.
 *
 * @param prefix - Prefix for the generated id (defaults to "fui").
 */
export function useFancyId(prefix = "fui"): string {
	const id = useId();
	return `${prefix}-${id}`;
}

/**
 * Returns a unique, stable id string, e.g. "fui-1", "fui-2", ...
 *
 * Client-only: throws when called on the server, since the id produced
 * there would not match the one the client regenerates on hydration. Call
 * this only from browser-only code paths (effects, event handlers) — use
 * `useFancyId()` for ids that must survive SSR + hydration.
 *
 * @param prefix - Prefix for the generated id (defaults to "fui").
 */
export function uid(prefix = "fui"): string {
	if (typeof window === "undefined") {
		throw new Error(
			"uid() is client-only and must not be called during SSR; use useFancyId() for SSR-stable ids."
		);
	}

	n += 1;
	return `${prefix}-${n}`;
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
 * Live `matchMedia` state as a hook.
 *
 * `useSyncExternalStore`, and this file is the archetype for choosing it: a
 * store React does not own, mutated outside React's knowledge, that must not
 * tear across a concurrent render — and whose `getServerSnapshot` returns
 * `fallback` for the server render AND the hydration render, which eliminates
 * the whole mismatch class rather than papering over it. A
 * `useState` + `useEffect` version reaches the same end state with one extra
 * committed frame and a real hydration mismatch the moment someone
 * "optimises" the initializer into a lazy `window.matchMedia` read.
 *
 * The Svelte source's `start()`/`stop()` pair has no counterpart here (D-4): it
 * exists only because that framework has no lifecycle-bound reactive
 * primitive, so the factory had to be constructible during SSR before any
 * effect ran. `useSyncExternalStore` IS that lifecycle, with the hydration
 * guarantee on top. The consuming pattern collapses from three lines to
 * `const reduced = useReducedMotion();`.
 *
 * `getSnapshot` is called by React on every render and again after every store
 * change, so it must not allocate: `window.matchMedia(query)` mints a NEW
 * `MediaQueryList` on each call, and one `useReducedMotion()` in a
 * scroll-driven tree turns that into garbage on every frame. The list is
 * therefore memoised per query, and dropped again on the two events that can
 * make a memoised one wrong:
 *
 * - `window.matchMedia` itself being replaced. The cache is keyed on the
 *   current function as well as the query, which is what keeps the source's
 *   own rationale intact: a test that overrides `matchMedia` wholesale
 *   installs a different function, the key stops matching, and the very next
 *   call resolves against the new implementation.
 * - A `change` event actually firing. A real `MediaQueryList.matches` is live
 *   — the browser updates the object you already hold — but a stub that
 *   captures `matches` at construction is not, and re-resolving once per real
 *   preference change (a rare, user-driven event) costs nothing and makes the
 *   hook correct against both. The subscription itself stays on the list it
 *   was added to, so no listener is stranded.
 *
 * Between those, every render reuses one list. `matches` is a boolean, so
 * snapshot identity is a non-issue either way.
 */


export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function canMatchMedia(): boolean {
	return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

/** The `window.matchMedia` the cache below was built against. A different
 *  function means a different implementation, so the cache is dropped. */
let cachedImpl: typeof window.matchMedia | undefined;
let cache = new Map<string, MediaQueryList>();

/**
 * The `MediaQueryList` for `query`, allocated once per (implementation, query)
 * pair. Called through `window.` rather than a saved reference, because
 * `matchMedia` is a `Window` method and an unbound call throws in a real
 * browser; the saved reference is only ever compared, never invoked.
 */
function mediaQueryList(query: string): MediaQueryList {
	if (cachedImpl !== window.matchMedia) {
		cachedImpl = window.matchMedia;
		cache = new Map();
	}

	const existing = cache.get(query);
	if (existing) return existing;

	const mql = window.matchMedia(query);
	cache.set(query, mql);
	return mql;
}

/** Drop one query's memoised list, so the next snapshot resolves a fresh one. */
function invalidate(query: string): void {
	cache.delete(query);
}

/**
 * `true` while `query` matches. `fallback` is the answer on the server, during
 * hydration, and on a host without `matchMedia` at all.
 */
export function useMediaQuery(query: string, fallback = false): boolean {
	const subscribe = useCallback(
		(onStoreChange: () => void) => {
			if (!canMatchMedia()) return () => {};

			const mql = mediaQueryList(query);
			// Invalidate BEFORE waking React, so the snapshot it reads next is
			// resolved against the media state that just changed.
			const handleChange = () => {
				invalidate(query);
				onStoreChange();
			};

			mql.addEventListener("change", handleChange);
			return () => {
				mql.removeEventListener("change", handleChange);
			};
		},
		[query]
	);

	const getSnapshot = useCallback(() => {
		if (!canMatchMedia()) return fallback;
		return mediaQueryList(query).matches;
	}, [query, fallback]);

	const getServerSnapshot = useCallback(() => fallback, [fallback]);

	return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** `useMediaQuery(REDUCED_MOTION_QUERY, false)` — reduced motion is never
 * assumed before the browser has actually been asked. */
export function useReducedMotion(): boolean {
	return useMediaQuery(REDUCED_MOTION_QUERY, false);
}

/**
 * A target element for the beam. The Svelte side receives the live elements
 * (`bind:this` values); in React the same prop also accepts a ref object,
 * since `ref.current` is how a React consumer holds an element.
 */
export type AnimatedBeamTarget = HTMLElement | { readonly current: HTMLElement | null };

export interface AnimatedBeamProps {
	className?: string;
	containerRef: AnimatedBeamTarget | null;
	fromRef: AnimatedBeamTarget | null;
	toRef: AnimatedBeamTarget | null;
	/** Vertical bend of the fibre in px (the quadratic control point sits this far above the start). */
	curvature?: number;
	/** Send the light from `toRef` back to `fromRef` (the bloom then lands on `fromRef`). */
	reverse?: boolean;
	/** Fibre colour. Unset = theme-aware glass (dark on light, pale on dark). */
	pathColor?: string;
	/** Width of the fibre core and of the light packet, in px. */
	pathWidth?: number;
	/** Opacity of the fibre. Unset = 1 for the theme-aware glass, 0.2 when `pathColor` is set. */
	pathOpacity?: number;
	/** Colour of the packet's leading edge (its white-hot head is this colour mixed with white). */
	gradientStartColor?: string;
	/** Colour of the far end of the dispersing tail, and of the arrival bloom. */
	gradientStopColor?: string;
	/** Seconds before the first packet leaves. */
	delay?: number;
	/** Seconds per packet cycle. Unset = derived from `seed` (between 4 and 7). */
	duration?: number;
	startXOffset?: number;
	startYOffset?: number;
	endXOffset?: number;
	endYOffset?: number;
	/** Packets in flight at once, spaced evenly over one cycle. */
	pulses?: number;
	/** Length of the packet's tail as a fraction of the fibre (0.05–0.9). */
	tail?: number;
	/** Strength of the soft glow under the packet and the arrival bloom (0–1). */
	glow?: number;
	/** Seed for the default `duration`, so server and browser agree. */
	seed?: number;
}

/** Small seedable PRNG. Same seed → same sequence, on the server and in the browser. */
function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** The default cycle length for a seed: somewhere between 4 and 7 seconds. */
export function beamDuration(seed = 1): number {
	return mulberry32(seed)() * 3 + 4;
}

/** Every flow path is normalised to this length, so dash maths is in fractions of the fibre. */
const PATH_LENGTH = 1000;
/** Share of the cycle the head spends travelling; the rest drains the tail into the node. */
export const ARRIVAL = 0.78;

export interface PacketLayer {
	key: "stop" | "mid" | "start" | "head";
	color: string;
	/** Dash length, in PATH_LENGTH units. */
	len: number;
	/** How far this layer has fallen behind the head by the moment of arrival. */
	lag: number;
	opacity: number;
	/** Stroke width as a multiple of `pathWidth`. */
	width: number;
	/** The white-hot core: on light surfaces it keeps more of its colour so it never vanishes. */
	core?: boolean;
}

/**
 * The packet: a white-hot head followed by three chromatic sub-pulses,
 * each longer, dimmer and further behind than the one before, so the tail
 * spreads out as it travels — light dispersing through glass. Listed bottom
 * to top (the order they are painted).
 *
 * Each chromatic band is drawn as three stacked dashes sharing one leading
 * edge (full, two thirds, one third of its length), so its brightness ramps
 * up toward the head instead of ending in a hard block.
 */
export function packetLayers(tail: number, start: string, stop: string): PacketLayer[] {
	const t = Math.min(0.9, Math.max(0.05, Number.isFinite(tail) ? tail : 0.35)) * PATH_LENGTH;
	const spread = t * 0.07;
	const mid = `color-mix(in oklab, ${start} 50%, ${stop})`;
	const hot = `color-mix(in oklab, ${start} 45%, white)`;
	const head = Math.max(12, t * 0.1);
	const bands: Array<[PacketLayer["key"], string, number, number, number]> = [
		["stop", stop, t, spread * 3, 0.26],
		["mid", mid, t * 0.66, spread * 2, 0.34],
		["start", start, t * 0.38, spread, 0.46],
	];
	const layers: PacketLayer[] = [];
	for (const [key, color, len, lag, opacity] of bands) {
		for (const share of [1, 2 / 3, 1 / 3]) {
			layers.push({ key, color, len: len * share, lag, opacity, width: 1 });
		}
	}
	layers.push({ key: "head", color: start, len: head * 1.7, lag: 0, opacity: 1, width: 1.6 });
	layers.push({ key: "head", color: hot, len: head, lag: 0, opacity: 1, width: 0.7, core: true });
	return layers;
}

/** The blurred copies under the packet: one per band plus a wide head. */
export function glowLayers(tail: number, start: string, stop: string): PacketLayer[] {
	const all = packetLayers(tail, start, stop);
	const bands = all.filter((l, i) => l.key !== "head" && i % 3 === 0);
	// Always present: packetLayers ends with the head sheath and the head core.
	const head = all[all.length - 2] as PacketLayer;
	return [
		...bands.map((l, i) => ({
			...l,
			opacity: Math.min(1, l.opacity * (1.5 + i * 0.4)),
			width: 2.5,
		})),
		{ ...head, len: head.len * 1.6, opacity: 1, width: 3.5 },
	];
}

/** Dash offsets for the three keyframes: hidden before the start, arrival, fully drained. */
function dashVars(layer: PacketLayer): Record<string, string> {
	const o0 = layer.len + 4;
	const o1 = layer.len - (PATH_LENGTH - layer.lag);
	const o2 = -(PATH_LENGTH + 4);
	return {
		"--_len": layer.len.toFixed(1),
		"--_o0": o0.toFixed(1),
		"--_o1": o1.toFixed(1),
		"--_o2": o2.toFixed(1),
	};
}

function resolveTarget(target: AnimatedBeamTarget | null | undefined): HTMLElement | null {
	if (!target) return null;
	return target instanceof HTMLElement ? target : target.current;
}

interface BeamGeometry {
	pathD: string;
	flowD: string;
	ends: { x1: number; y1: number; x2: number; y2: number };
	landingRadius: number;
	width: number;
	height: number;
}

const EMPTY_GEOMETRY: BeamGeometry = {
	pathD: "",
	flowD: "",
	ends: { x1: 0, y1: 0, x2: 0, y2: 0 },
	landingRadius: 24,
	width: 0,
	height: 0,
};

export function AnimatedBeam({
	className = "",
	containerRef,
	fromRef,
	toRef,
	curvature = 0,
	reverse = false,
	pathColor,
	pathWidth = 2,
	pathOpacity,
	gradientStartColor = "#FFAA40",
	gradientStopColor = "#9C40FF",
	delay = 0,
	duration,
	startXOffset = 0,
	startYOffset = 0,
	endXOffset = 0,
	endYOffset = 0,
	pulses = 1,
	tail = 0.35,
	glow = 0.6,
	seed = 1,
}: AnimatedBeamProps) {
	// Stable across server render and hydration — the counterpart of `$props.id()`.
	const uid = useFancyId("beam");
	const id = uid; // the gradient keeps the bare id
	const glowId = `${uid}-glow`;
	const bloomId = `${uid}-bloom`;

	const reduced = useReducedMotion();

	const cycle =
		Number.isFinite(duration) && (duration as number) > 0
			? (duration as number)
			: beamDuration(seed);
	const packetCount = Math.max(1, Math.min(12, Math.floor(Number.isFinite(pulses) ? pulses : 1)));
	const packets = Array.from(
		{ length: packetCount },
		(_, i) => +(delay + (i * cycle) / packetCount).toFixed(3)
	);
	const layers = packetLayers(tail, gradientStartColor, gradientStopColor);
	const glows = glowLayers(tail, gradientStartColor, gradientStopColor);
	const glowAmount = Math.min(1, Math.max(0, Number.isFinite(glow) ? glow : 0.6));
	const midColor = `color-mix(in oklab, ${gradientStartColor} 50%, ${gradientStopColor})`;
	const hotColor = `color-mix(in oklab, ${gradientStartColor} 45%, white)`;

	// Fibre: theme-aware glass by default; an explicit pathColor keeps the old faint-line behaviour.
	const fibreOpacity = pathOpacity ?? (pathColor ? 0.2 : 1);
	const fibreStyle: CSSProperties | undefined = pathColor ? { stroke: pathColor } : undefined;

	const [geo, setGeo] = useState<BeamGeometry>(EMPTY_GEOMETRY);
	const { pathD, flowD, ends, landingRadius } = geo;

	/** Where the light lands — the far end of the flow. */
	const landing = reverse ? { x: ends.x1, y: ends.y1 } : { x: ends.x2, y: ends.y2 };
	const launch = reverse ? { x: ends.x2, y: ends.y2 } : { x: ends.x1, y: ends.y1 };

	// The path calculation reads the current render's props, exactly like the
	// Svelte closure. `useEventCallback` keeps the identity stable for the life
	// of the component while publishing the closure from an insertion effect, so
	// the long-lived ResizeObserver callback never goes stale and a render React
	// throws away never installs itself.
	const updatePath = useEventCallback(() => {
		const container = resolveTarget(containerRef);
		const from = resolveTarget(fromRef);
		const to = resolveTarget(toRef);
		if (!(container && from && to)) return;
		const containerRect = container.getBoundingClientRect();
		const rectA = from.getBoundingClientRect();
		const rectB = to.getBoundingClientRect();

		const startX = rectA.left - containerRect.left + rectA.width / 2 + startXOffset;
		const startY = rectA.top - containerRect.top + rectA.height / 2 + startYOffset;
		const endX = rectB.left - containerRect.left + rectB.width / 2 + endXOffset;
		const endY = rectB.top - containerRect.top + rectB.height / 2 + endYOffset;

		// The dash-driven packet follows the path itself, so horizontal,
		// vertical and diagonal fibres all travel the same way.
		const cx = (startX + endX) / 2;
		const cy = startY - curvature;
		const d = `M ${startX},${startY} Q ${cx},${cy} ${endX},${endY}`;
		const target = reverse ? rectA : rectB;

		const next: BeamGeometry = {
			pathD: d,
			flowD: reverse ? `M ${endX},${endY} Q ${cx},${cy} ${startX},${startY}` : d,
			ends: { x1: startX, y1: startY, x2: endX, y2: endY },
			landingRadius: Math.max(8, Math.max(target.width, target.height) / 2),
			width: containerRect.width,
			height: containerRect.height,
		};
		// Both effects below may measure in the same commit; an unchanged
		// geometry keeps the previous object, so it does not re-render.
		setGeo((prev) =>
			prev.pathD === next.pathD &&
			prev.flowD === next.flowD &&
			prev.landingRadius === next.landingRadius &&
			prev.width === next.width &&
			prev.height === next.height
				? prev
				: next
		);
	});

	// Setup ResizeObserver — the counterpart of the Svelte container effect,
	// re-run only when the container target itself changes. Passive, not
	// layout: when the beam sits inside the container and receives ref
	// objects, React attaches the container's ref AFTER this child's layout
	// effects, so `containerRef.current` is still null in the layout phase and
	// a layout-only arm would never draw. Every ref is attached by the time
	// passive effects run. `updatePath` is identity-stable, so it never re-runs
	// this on its own.
	useEffect(() => {
		const container = resolveTarget(containerRef);
		if (!container) return;

		const resizeObserver = new ResizeObserver(() => {
			updatePath();
		});
		resizeObserver.observe(container);

		// Catch-up measure for the ref-object case above (otherwise a no-op:
		// an unchanged geometry keeps the previous state object).
		updatePath();

		return () => {
			resizeObserver.disconnect();
		};
	}, [containerRef, updatePath]);

	// First trace, and a re-trace when the endpoints or the geometry props
	// change (the source's `$effect` tracks the three targets through
	// `updatePath`). Layout phase, not passive: until the measurement lands the
	// svg is 0x0 with an empty `d`, so a post-paint first measure shows one
	// frame with no beam.
	useIsomorphicLayoutEffect(() => {
		updatePath();
	}, [
		containerRef,
		fromRef,
		toRef,
		curvature,
		reverse,
		startXOffset,
		startYOffset,
		endXOffset,
		endYOffset,
		updatePath,
	]);

	return (
		<svg
			fill="none"
			aria-hidden="true"
			width={geo.width}
			height={geo.height}
			xmlns="http://www.w3.org/2000/svg"
			className={cn(
				"animated-beam pointer-events-none absolute top-0 left-0 transform-gpu stroke-2",
				className
			)}
			viewBox={`0 0 ${geo.width} ${geo.height}`}
			data-duration={cycle.toFixed(3)}
			style={{ "--_dur": `${cycle.toFixed(3)}s` } as CSSProperties}
		>
			<defs>
				<linearGradient
					id={id}
					gradientUnits="userSpaceOnUse"
					x1={launch.x}
					y1={launch.y}
					x2={landing.x}
					y2={landing.y}
				>
					<stop offset="0%" style={{ stopColor: hotColor }} stopOpacity="0.9" />
					<stop offset="30%" style={{ stopColor: gradientStartColor }} />
					<stop offset="65%" style={{ stopColor: midColor }} />
					<stop offset="100%" style={{ stopColor: gradientStopColor }} />
				</linearGradient>
				<filter
					id={glowId}
					filterUnits="userSpaceOnUse"
					x={-40}
					y={-40}
					width={geo.width + 80}
					height={geo.height + 80}
				>
					<feGaussianBlur stdDeviation={1.5 + 4 * glowAmount} />
				</filter>
				<filter
					id={bloomId}
					filterUnits="userSpaceOnUse"
					x={-40}
					y={-40}
					width={geo.width + 80}
					height={geo.height + 80}
				>
					<feGaussianBlur stdDeviation={5 + 6 * glowAmount} />
				</filter>
			</defs>

			{/* The fibre: a sheath, a darker core, and a hair of glint down the middle. */}
			<g className="fibre" opacity={fibreOpacity}>
				<path
					className="fibre-sheath"
					d={pathD}
					strokeWidth={pathWidth + 2}
					strokeLinecap="round"
					style={fibreStyle}
					strokeOpacity={pathColor ? 0.5 : 1}
				/>
				<path
					className="fibre-core"
					d={pathD}
					strokeWidth={pathWidth}
					strokeLinecap="round"
					style={fibreStyle}
				/>
				{!pathColor && (
					<path
						className="fibre-glint"
						d={pathD}
						strokeWidth={Math.max(0.5, pathWidth * 0.3)}
						strokeLinecap="round"
					/>
				)}
			</g>

			{reduced ? (
				/* Still frame: the fibre holds a soft gradient along its length. */
				<g className="still" data-still="">
					<path
						d={pathD}
						stroke={`url(#${id})`}
						strokeWidth={pathWidth * 2.5 + 3}
						strokeLinecap="round"
						opacity={0.35 * glowAmount}
						filter={`url(#${glowId})`}
					/>
					<path
						d={pathD}
						stroke={`url(#${id})`}
						strokeWidth={pathWidth}
						strokeLinecap="round"
						opacity="0.55"
					/>
				</g>
			) : (
				packets.map((packetDelay, i) => (
					<g
						key={i}
						className="packet"
						data-packet={i}
						style={{ "--_delay": `${packetDelay}s` } as CSSProperties}
					>
						{/* Arrival bloom behind the destination node. */}
						<g className="bloom" opacity={0.3 + 0.7 * glowAmount}>
							<circle
								className="bloom-disc"
								cx={landing.x}
								cy={landing.y}
								r={landingRadius + 6}
								style={{ fill: `color-mix(in oklab, ${gradientStopColor} 75%, white)` }}
								filter={`url(#${bloomId})`}
							/>
							<circle
								className="bloom-ring"
								cx={landing.x}
								cy={landing.y}
								r={landingRadius + 4}
								strokeWidth="1"
								style={{ stroke: `color-mix(in oklab, ${gradientStopColor} 55%, white)` }}
							/>
						</g>
						{/* Soft glow, blurred, under the crisp packet. */}
						<g filter={`url(#${glowId})`} opacity={glowAmount}>
							{glows.map((layer, j) => (
								<path
									key={j}
									className="packet-layer"
									d={flowD}
									pathLength={1000}
									strokeWidth={pathWidth * layer.width + 2}
									strokeLinecap="round"
									style={{ ...dashVars(layer), stroke: layer.color } as CSSProperties}
									opacity={layer.opacity}
								/>
							))}
						</g>
						{layers.map((layer, j) => (
							<path
								key={j}
								className={layer.core ? "packet-layer packet-core" : "packet-layer"}
								data-layer={layer.key}
								d={flowD}
								pathLength={1000}
								strokeWidth={pathWidth * layer.width}
								strokeLinecap="round"
								style={
									(layer.core
										? { ...dashVars(layer), "--_core": gradientStartColor }
										: { ...dashVars(layer), stroke: layer.color }) as CSSProperties
								}
								opacity={layer.opacity}
							/>
						))}
					</g>
				))
			)}
		</svg>
	);
}

// ---- upstream stylesheet (animated-beam.css), mounted once per document ----
const FANCY_UI_STYLES = `/* animated-beam.css */
/*
 * \`.animated-beam\` is a port-added anchor: the source has no root class and
 * relied on compiler scoping, while plain CSS is global. Every rule below is
 * anchored on it; class names, custom properties and keyframe names are
 * identical to the source.
 */

/* Theme-aware glass. Public vars first, house defaults as fallbacks. */
.animated-beam .fibre-sheath {
	stroke: var(--beam-fibre-rim, rgba(0, 0, 0, 0.07));
}
.animated-beam .fibre-core {
	stroke: var(--beam-fibre, rgba(0, 0, 0, 0.18));
}
.animated-beam .fibre-glint {
	stroke: var(--beam-fibre-glint, rgba(255, 255, 255, 0.75));
}
.dark .animated-beam .fibre-sheath {
	stroke: var(--beam-fibre-rim, rgba(255, 255, 255, 0.06));
}
.dark .animated-beam .fibre-core {
	stroke: var(--beam-fibre, rgba(255, 255, 255, 0.14));
}
.dark .animated-beam .fibre-glint {
	stroke: var(--beam-fibre-glint, rgba(255, 255, 255, 0.16));
}

/* On a light surface a white core disappears; keep more colour there. */
.animated-beam .packet-core {
	stroke: color-mix(in oklab, var(--_core) 72%, white);
}
.dark .animated-beam .packet-core {
	stroke: color-mix(in oklab, var(--_core) 45%, white);
}

.animated-beam .packet-layer {
	stroke-dasharray: var(--_len) 3000;
	stroke-dashoffset: var(--_o0);
	animation: beam-packet var(--_dur, 5s) linear var(--_delay, 0s) infinite backwards;
}

/* Glide out, settle into the node at ARRIVAL (78%), then drain the tail. */
@keyframes beam-packet {
	0% {
		stroke-dashoffset: var(--_o0);
		animation-timing-function: cubic-bezier(0.45, 0, 0.2, 1);
	}
	78% {
		stroke-dashoffset: var(--_o1);
		animation-timing-function: cubic-bezier(0.5, 0, 1, 1);
	}
	100% {
		stroke-dashoffset: var(--_o2);
	}
}

.animated-beam .bloom-disc,
.animated-beam .bloom-ring {
	transform-box: fill-box;
	transform-origin: center;
	opacity: 0;
	animation: beam-bloom var(--_dur, 5s) linear var(--_delay, 0s) infinite backwards;
}
.animated-beam .bloom-ring {
	animation-name: beam-ring;
}

/* The head lands at 78%: the halo swells behind the node, then lets go. */
@keyframes beam-bloom {
	0%,
	74% {
		opacity: 0;
		transform: scale(0.6);
		animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
	}
	84% {
		opacity: 0.85;
		transform: scale(1);
		animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
	}
	100% {
		opacity: 0;
		transform: scale(1.15);
	}
}

/* A single ripple leaves the node on arrival. */
@keyframes beam-ring {
	0%,
	77% {
		opacity: 0;
		transform: scale(0.96);
		animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
	}
	81% {
		opacity: 0.7;
		animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
	}
	100% {
		opacity: 0;
		transform: scale(1.5);
	}
}

/* Before hydration can ask the browser, keep reduced-motion users still. */
@media (prefers-reduced-motion: reduce) {
	.animated-beam .packet {
		display: none;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-animated-beam-styles")) {
	const style = document.createElement("style");
	style.id = "ft-animated-beam-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default AnimatedBeam
