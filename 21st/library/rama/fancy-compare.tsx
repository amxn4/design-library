"use client"

// Compare — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, useInsertionEffect, useCallback, memo, useMemo, type CSSProperties, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type TouchEvent } from "react"
import { cn } from "@/lib/utils"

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

export interface StarFieldProps {
	/** Number of stars to render */
	starsCount?: number;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Seed for the star layout. The same seed always produces the same sky,
	 * which is what keeps a server render and its hydration identical. Change
	 * it to give two star fields on one page different layouts — the default
	 * is shared, so two `<StarField />` with no seed twinkle the same way.
	 */
	seed?: number;
}

interface Star {
	id: number;
	top: string;
	left: string;
	size: number;
	twinkleDuration: number;
	driftDuration: number;
	driftDirection: number;
	opacityStart: number;
	opacityEnd: number;
}

/**
 * mulberry32 — a tiny deterministic PRNG. `Math.random()` cannot be used
 * here: the star list is built in the render path, so it would run once on
 * the server and again during client hydration, and the two would disagree
 * on every value — a hydration mismatch React may resolve by keeping the
 * SERVER attributes. A seed keeps both renders identical AND keeps the sky
 * in the markup.
 */
function mulberry32(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function createStars(starsCount: number, seed: number): Star[] {
	const rng = mulberry32(seed);

	function random(min: number, max: number): number {
		return rng() * (max - min) + min;
	}

	function randomSize(): number {
		return rng() < 0.5 ? 1 : 2;
	}

	return Array.from(
		{ length: starsCount },
		(_, i): Star => ({
			id: i,
			top: `${random(0, 100)}%`,
			left: `${random(0, 100)}%`,
			size: randomSize(),
			twinkleDuration: random(2, 4),
			driftDuration: random(5, 10),
			driftDirection: random(-50, 50),
			opacityStart: random(0.1, 0.3),
			opacityEnd: random(0.7, 1),
		})
	);
}

/**
 * Memoised, because the sky is a constant and its host is not: Compare
 * re-renders on every autoplay frame and every pointer move while it passes
 * this component nothing but static literals. Without the boundary each of
 * those frames would rebuild every star element and diff its inline style to
 * write nothing — work the Svelte source never does, where the `{#each}` block
 * is built once and only the divider's own two style properties change.
 */
export const StarField = memo(function StarField({
	starsCount = 130,
	className,
	seed = 1,
}: StarFieldProps) {
	// Generated once per (starsCount, seed) — the Svelte source builds the
	// list once at component creation; recomputing on unrelated re-renders
	// would reshuffle the sky.
	const stars = useMemo(() => createStars(starsCount, seed), [starsCount, seed]);

	return (
		<div className={cn("fancy-star-field absolute inset-0 overflow-hidden", className)}>
			{stars.map((star) => (
				<div
					key={star.id}
					className="star absolute rounded-full bg-white"
					style={
						{
							top: star.top,
							left: star.left,
							width: `${star.size}px`,
							height: `${star.size}px`,
							"--fancy-ui-twinkle-duration": `${star.twinkleDuration}s`,
							"--fancy-ui-drift-duration": `${star.driftDuration}s`,
							"--fancy-ui-drift-direction": `${star.driftDirection}px`,
							"--fancy-ui-opacity-start": star.opacityStart,
							"--fancy-ui-opacity-end": star.opacityEnd,
						} as CSSProperties
					}
				/>
			))}
		</div>
	);
});

/**
 * Compare - a before/after slider split by a blade of light
 *
 * The seam is a beam: a white-hot core with a chromatic fringe, a glow
 * that spills onto both sides, and pulses of light running along it. Moving
 * the seam leaves a trail behind it that stretches with the speed of the
 * gesture and settles when it stops.
 */

export const COMPARE_BEAM_COLORS = ["#22d3ee", "#818cf8", "#f472b6"];

/** Three colours for the beam (left fringe, centre, right fringe), from one to many given. */
export function beamPalette(colors: string[] | undefined): [string, string, string] {
	const list = (colors ?? []).filter(Boolean);
	if (list.length === 0) return COMPARE_BEAM_COLORS as [string, string, string];
	if (list.length === 1) return [list[0]!, list[0]!, list[0]!];
	if (list.length === 2) return [list[0]!, `color-mix(in srgb, ${list[0]}, ${list[1]})`, list[1]!];
	return [list[0]!, list[Math.floor((list.length - 1) / 2)]!, list[list.length - 1]!];
}

/**
 * One frame of the beam's motion: the trail follows the seam's velocity
 * (px per frame, signed) and decays; the energy eases toward its target
 * and is kicked up by speed.
 */
export function beamStep(
	trail: number,
	energy: number,
	deltaPx: number,
	target: number
): { trail: number; energy: number } {
	const nextTrail = Math.max(-140, Math.min(140, trail * 0.86 + deltaPx * 1.6));
	const kick = Math.min(1, Math.abs(deltaPx) / 12);
	const nextEnergy = Math.min(1, energy + (Math.max(target, kick) - energy) * 0.12);
	return { trail: Math.abs(nextTrail) < 0.25 ? 0 : nextTrail, energy: nextEnergy };
}

/** Keyboard step for the slider, in %: arrows move 2, Shift+arrows 10, Home/End jump to the ends. */
export function keyStep(key: string, shift: boolean, current: number): number | null {
	const step = shift ? 10 : 2;
	switch (key) {
		case "ArrowLeft":
		case "ArrowDown":
			return Math.max(0, current - step);
		case "ArrowRight":
		case "ArrowUp":
			return Math.min(100, current + step);
		case "PageDown":
			return Math.max(0, current - 10);
		case "PageUp":
			return Math.min(100, current + 10);
		case "Home":
			return 0;
		case "End":
			return 100;
		default:
			return null;
	}
}

export interface CompareProps {
	firstImage?: string;
	secondImage?: string;
	firstImageAlt?: string;
	secondImageAlt?: string;
	className?: string;
	firstContentClass?: string;
	secondContentClass?: string;
	initialSliderPercentage?: number;
	slideMode?: "hover" | "drag";
	showHandlebar?: boolean;
	autoplay?: boolean;
	autoplayDuration?: number;
	/** Beam colours: left fringe, centre, right fringe (one or more colours) */
	beamColors?: string[];
	/** Accessible name of the slider */
	label?: string;
	/**
	 * @deprecated Use `label`. Kept so code written against the earlier port
	 * keeps its accessible name; `label` wins when both are given.
	 */
	ariaLabel?: string;
	onpercentagechange?: (percentage: number) => void;
	ondragstart?: () => void;
	ondragend?: () => void;
	onhoverenter?: () => void;
	onhoverleave?: () => void;
	firstContent?: ReactNode;
	secondContent?: ReactNode;
	handle?: ReactNode;
}

export function Compare({
	firstImage = "",
	secondImage = "",
	firstImageAlt = "First image",
	secondImageAlt = "Second image",
	className = "",
	firstContentClass = "",
	secondContentClass = "",
	initialSliderPercentage = 50,
	slideMode = "hover",
	showHandlebar = true,
	autoplay = false,
	autoplayDuration = 5000,
	beamColors,
	label,
	ariaLabel,
	onpercentagechange,
	ondragstart,
	ondragend,
	onhoverenter,
	onhoverleave,
	firstContent,
	secondContent,
	handle,
}: CompareProps) {
	const accessibleName = label ?? ariaLabel ?? "Comparison slider";
	const reducedMotion = useReducedMotion();
	const reducedMotionRef = useLiveRef(reducedMotion);

	const sliderRef = useRef<HTMLDivElement>(null);
	// Each piece of state the markup reads is mirrored in a ref: the rAF loops
	// (autoplay, glide, beam) are long-lived closures and must see live values,
	// as the reference's closures read its $state live.
	const [sliderXPercent, setSliderXPercentState] = useState(initialSliderPercentage);
	const percentRef = useRef(initialSliderPercentage);
	const [isDragging, setIsDraggingState] = useState(false);
	const isDraggingRef = useRef(false);
	const [isMouseOver, setIsMouseOverState] = useState(false);
	const isMouseOverRef = useRef(false);
	const [isInteracting, setIsInteractingState] = useState(false);
	const isInteractingRef = useRef(false);

	const autoplayRAF = useRef<number | null>(null);
	const returnRAF = useRef<number | null>(null);
	// A pointer move commits on the next frame. Keeping the handle lets a burst
	// of moves collapse into one commit and lets teardown drop a frame that no
	// longer has a component to commit into.
	const moveRAF = useRef<number | null>(null);

	// the beam's motion: trail (px, signed) and energy (0 idle … 1 lit)
	const [trail, setTrail] = useState(0);
	const [energy, setEnergy] = useState(0);
	const trailRef = useRef(0);
	const energyRef = useRef(0);
	const beamRAF = useRef<number | null>(null);
	const lastPx = useRef<number | null>(null);

	// Long-lived loops announce through the latest render's callback.
	const onPercentageChangeRef = useLiveRef(onpercentagechange);

	const palette = beamPalette(beamColors);

	function setSliderX(p: number): void {
		percentRef.current = p;
		setSliderXPercentState(p);
	}
	function setIsDragging(v: boolean): void {
		isDraggingRef.current = v;
		setIsDraggingState(v);
	}
	function setIsMouseOver(v: boolean): void {
		isMouseOverRef.current = v;
		setIsMouseOverState(v);
	}
	function setIsInteracting(v: boolean): void {
		isInteractingRef.current = v;
		setIsInteractingState(v);
	}

	function setPercent(p: number): void {
		const next = Math.max(0, Math.min(100, p));
		setSliderX(next);
		onPercentageChangeRef.current?.(next);
	}

	function startAutoplay(): void {
		if (!autoplay || isMouseOverRef.current || isDraggingRef.current) return;

		const startTime = Date.now();
		function animate(): void {
			if (isMouseOverRef.current || isDraggingRef.current) {
				if (autoplayRAF.current) cancelAnimationFrame(autoplayRAF.current);
				return;
			}

			const elapsedTime = Date.now() - startTime;
			const progress = (elapsedTime % (autoplayDuration * 2)) / autoplayDuration;
			// eased back-and-forth: slow at the ends, quick through the middle
			const linear = progress <= 1 ? progress : 2 - progress;
			const eased = linear < 0.5 ? 4 * linear ** 3 : 1 - (-2 * linear + 2) ** 3 / 2;

			setPercent(eased * 100);
			autoplayRAF.current = requestAnimationFrame(animate);
		}

		animate();
	}

	function stopAutoplay(): void {
		if (autoplayRAF.current) {
			cancelAnimationFrame(autoplayRAF.current);
			autoplayRAF.current = null;
		}
	}

	function stopReturn(): void {
		if (returnRAF.current) {
			cancelAnimationFrame(returnRAF.current);
			returnRAF.current = null;
		}
	}

	function stopMoveFrame(): void {
		if (moveRAF.current) {
			cancelAnimationFrame(moveRAF.current);
			moveRAF.current = null;
		}
	}

	/** Glide the seam back to its resting place instead of snapping. */
	function glideTo(target: number): void {
		stopReturn();
		if (reducedMotionRef.current) {
			setPercent(target);
			return;
		}
		const from = percentRef.current;
		const start = performance.now();
		const duration = 520;
		const step = (now: number) => {
			const k = Math.min(1, (now - start) / duration);
			const e = 1 - (1 - k) ** 3;
			setPercent(from + (target - from) * e);
			returnRAF.current = k < 1 ? requestAnimationFrame(step) : null;
		};
		returnRAF.current = requestAnimationFrame(step);
	}

	function mouseEnterHandler(): void {
		setIsMouseOver(true);
		stopReturn();
		onhoverenter?.();
		if (autoplay) {
			stopAutoplay();
		}
	}

	function mouseLeaveHandler(): void {
		setIsMouseOver(false);
		setIsInteracting(false);
		onhoverleave?.();

		if (slideMode === "hover") {
			glideTo(initialSliderPercentage);
		}
		if (slideMode === "drag") {
			setIsDragging(false);
		}

		if (autoplay) {
			stopReturn();
			startAutoplay();
		}
	}

	function handleStart(): void {
		if (slideMode === "drag") {
			setIsDragging(true);
			setIsInteracting(true);
			ondragstart?.();
			stopAutoplay();
		}
	}

	function handleEnd(): void {
		if (slideMode === "drag") {
			setIsDragging(false);
			setIsInteracting(false);
			ondragend?.();
			if (autoplay && !isMouseOverRef.current) {
				startAutoplay();
			}
		}
	}

	function handleMove(clientX: number): void {
		if (!sliderRef.current) return;

		if (slideMode === "hover" || (slideMode === "drag" && isDraggingRef.current)) {
			setIsInteracting(true);
			stopAutoplay();
			stopReturn();

			const rect = sliderRef.current.getBoundingClientRect();
			const x = clientX - rect.left;
			const percent = (x / rect.width) * 100;

			stopMoveFrame();
			moveRAF.current = requestAnimationFrame(() => {
				moveRAF.current = null;
				setPercent(percent);
			});
		}
	}

	function handleMouseDown(): void {
		handleStart();
	}

	function handleMouseMove(e: MouseEvent<HTMLDivElement>): void {
		handleMove(e.clientX);
	}

	function handleTouchStart(): void {
		if (!autoplay) handleStart();
	}

	function handleTouchEnd(): void {
		if (!autoplay) handleEnd();
	}

	function handleTouchMove(e: TouchEvent<HTMLDivElement>): void {
		const touch = e.touches[0];
		if (!autoplay && touch) handleMove(touch.clientX);
	}

	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>): void {
		const next = keyStep(e.key, e.shiftKey, percentRef.current);
		if (next === null) return;
		e.preventDefault();
		stopAutoplay();
		stopReturn();
		setPercent(next);
	}

	/** Run the beam's motion until it has settled. */
	function wakeBeam(): void {
		if (beamRAF.current !== null || reducedMotionRef.current) return;
		const tick = () => {
			const width = sliderRef.current?.clientWidth ?? 0;
			const px = (percentRef.current / 100) * width;
			const delta = lastPx.current === null ? 0 : px - lastPx.current;
			lastPx.current = px;
			const target =
				isInteractingRef.current || isDraggingRef.current ? 1 : isMouseOverRef.current ? 0.7 : 0;
			const next = beamStep(trailRef.current, energyRef.current, delta, target);
			trailRef.current = next.trail;
			energyRef.current = next.energy;
			setTrail(next.trail);
			setEnergy(next.energy);
			const settled = next.trail === 0 && delta === 0 && Math.abs(next.energy - target) < 0.01;
			beamRAF.current = settled ? null : requestAnimationFrame(tick);
		};
		beamRAF.current = requestAnimationFrame(tick);
	}

	// Watch for initialSliderPercentage changes. Layout, not passive, so it keeps
	// running AHEAD of the autoplay start below in the same pre-paint commit —
	// the order the two reference effects run in.
	useIsomorphicLayoutEffect(() => {
		setSliderX(initialSliderPercentage);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [initialSliderPercentage]);

	// any movement of the seam (pointer, keys, autoplay, glide) wakes the beam
	useEffect(() => {
		wakeBeam();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sliderXPercent, isInteracting, isMouseOver]);

	// Watch for autoplay changes. This effect also covers the reference's
	// onMount start: it runs at mount, before the browser paints, so the first
	// frame already shows the autoplay start position.
	useIsomorphicLayoutEffect(() => {
		if (autoplay && !isMouseOverRef.current && !isDraggingRef.current) {
			startAutoplay();
		} else {
			stopAutoplay();
		}
		return stopAutoplay;
		// The loop reads autoplayDuration from its closure — restart it when
		// the duration changes so the closure stays current.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [autoplay, autoplayDuration]);

	// Teardown: every frame still pending belongs to a component that is gone.
	useEffect(
		() => () => {
			stopAutoplay();
			stopReturn();
			stopMoveFrame();
			if (beamRAF.current !== null) cancelAnimationFrame(beamRAF.current);
			beamRAF.current = null;
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[]
	);

	const rootStyle = {
		position: "relative",
		cursor: slideMode === "drag" ? (isDragging ? "grabbing" : "grab") : "col-resize",
		"--cmp-c1": palette[0],
		"--cmp-c2": palette[1],
		"--cmp-c3": palette[2],
		"--cmp-energy": energy.toFixed(3),
		"--cmp-trail": trail.toFixed(1),
	} as CSSProperties;

	return (
		<div
			ref={sliderRef}
			className={cn(
				"compare h-[400px] w-[400px] touch-pan-y touch-pinch-zoom overflow-hidden",
				className
			)}
			style={rootStyle}
			data-active={isInteracting || isDragging ? "" : undefined}
			onMouseMove={handleMouseMove}
			onMouseLeave={mouseLeaveHandler}
			onMouseEnter={mouseEnterHandler}
			onMouseDown={handleMouseDown}
			onMouseUp={handleEnd}
			onTouchStart={handleTouchStart}
			onTouchEnd={handleTouchEnd}
			onTouchMove={handleTouchMove}
			onKeyDown={handleKeyDown}
			role="slider"
			aria-label={accessibleName}
			aria-valuenow={Math.round(sliderXPercent)}
			aria-valuetext={`${Math.round(sliderXPercent)}% ${firstImageAlt}`}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-orientation="horizontal"
			tabIndex={0}
		>
			{/* The seam: a blade of light, screened onto both sides */}
			<div
				className="compare-beam pointer-events-none absolute top-0 z-40 h-full w-px"
				style={{ left: `${sliderXPercent}%` }}
				aria-hidden="true"
			>
				<span className="compare-beam__glow"></span>
				<span className="compare-beam__trail"></span>
				<span className="compare-beam__fringe"></span>
				<span className="compare-beam__core"></span>
				<span className="compare-beam__pulse"></span>
				<span className="compare-beam__pulse compare-beam__pulse--late"></span>
			</div>

			{/* Handle, above the beam and not blended with it */}
			<div
				className="compare-seam pointer-events-none absolute top-0 z-[41] h-full w-px"
				style={{ left: `${sliderXPercent}%` }}
			>
				{handle ? (
					handle
				) : showHandlebar ? (
					<div className="compare-handle pointer-events-auto" aria-hidden="true">
						<span className="compare-handle__ring"></span>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							className="size-4"
						>
							<path strokeLinecap="round" strokeLinejoin="round" d="M9 7 4 12l5 5M15 7l5 5-5 5" />
						</svg>
					</div>
				) : null}
			</div>

			{/* First Content */}
			<div
				className="relative z-20 size-full overflow-hidden"
				style={{ pointerEvents: isInteracting ? "none" : "auto" }}
			>
				<div
					className={cn(
						"absolute inset-0 z-20 h-full w-full flex-shrink-0 overflow-hidden rounded-2xl select-none",
						firstContentClass
					)}
					style={{ clipPath: `inset(0 ${100 - sliderXPercent}% 0 0)` }}
				>
					{firstContent ? (
						firstContent
					) : firstImage ? (
						<img
							alt={firstImageAlt}
							src={firstImage}
							className={cn(
								"absolute inset-0 z-20 h-full w-full flex-shrink-0 rounded-2xl object-cover select-none",
								firstContentClass
							)}
							draggable={false}
						/>
					) : null}
				</div>
			</div>

			{/* Second Content */}
			<div
				className={cn(
					"absolute top-0 left-0 z-[19] h-full w-full overflow-hidden rounded-2xl select-none",
					secondContentClass
				)}
				style={{ pointerEvents: isInteracting ? "none" : "auto" }}
			>
				{secondContent ? (
					secondContent
				) : secondImage ? (
					<img
						alt={secondImageAlt}
						src={secondImage}
						className={cn("h-full w-full object-cover", secondContentClass)}
						draggable={false}
					/>
				) : null}
			</div>
		</div>
	);
}

// ---- upstream stylesheet (compare.css, star-field.css), mounted once per document ----
const FANCY_UI_STYLES = `/* compare.css */
/*
 * Compare: the seam as a blade of light.
 *
 * Mirrors the <style> block of the reference component. Every rule is
 * anchored on the root \`.compare\` class (the reference's own root class),
 * because plain CSS is global where the reference's rules were compiler-scoped.
 * Keyframe names, class names and custom properties are kept identical.
 */

@property --cmp-angle {
	syntax: "<angle>";
	inherits: false;
	initial-value: 0deg;
}

.compare:focus-visible {
	outline: 2px solid var(--cmp-c2);
	outline-offset: 3px;
}

/* the whole beam screens onto the pictures: light adds, never darkens */
.compare .compare-beam {
	mix-blend-mode: screen;
}

.compare .compare-beam > span {
	position: absolute;
	pointer-events: none;
}

/* The light the beam spills on both sides: chromatic, brighter when active. */
.compare .compare-beam__glow {
	top: 0;
	bottom: 0;
	left: -70px;
	width: 140px;
	background: linear-gradient(
		to right,
		transparent,
		color-mix(in srgb, var(--cmp-c1) 55%, transparent) 38%,
		var(--cmp-c2) 50%,
		color-mix(in srgb, var(--cmp-c3) 55%, transparent) 62%,
		transparent
	);
	-webkit-mask: linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent);
	mask: linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent);
	filter: blur(18px);
	opacity: calc(0.35 + var(--cmp-energy) * 0.55);
}

/* The trail: stretched out behind the seam by its speed (the sign picks the side). */
.compare .compare-beam__trail {
	top: 12%;
	bottom: 12%;
	left: 0;
	width: 100px;
	transform-origin: left center;
	transform: scaleX(calc(var(--cmp-trail) / -100));
	background: linear-gradient(
		to right,
		#fff,
		var(--cmp-c2) 18%,
		color-mix(in srgb, var(--cmp-c3) 50%, transparent) 55%,
		transparent
	);
	-webkit-mask: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent);
	mask: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent);
	filter: blur(6px);
	opacity: 0.75;
}

/* A chromatic fringe either side of the core. */
.compare .compare-beam__fringe {
	top: 0;
	bottom: 0;
	left: -4px;
	width: 9px;
	background: linear-gradient(
		to right,
		var(--cmp-c1),
		transparent 45%,
		transparent 55%,
		var(--cmp-c3)
	);
	-webkit-mask: linear-gradient(to bottom, transparent, #000 8%, #000 92%, transparent);
	mask: linear-gradient(to bottom, transparent, #000 8%, #000 92%, transparent);
	filter: blur(1.5px);
	opacity: calc(0.55 + var(--cmp-energy) * 0.45);
}

/* The white-hot core. */
.compare .compare-beam__core {
	top: 0;
	bottom: 0;
	left: -0.75px;
	width: 1.5px;
	background: linear-gradient(
		to bottom,
		transparent,
		color-mix(in srgb, var(--cmp-c2) 40%, #fff) 6%,
		#fff 30%,
		#fff 70%,
		color-mix(in srgb, var(--cmp-c2) 40%, #fff) 94%,
		transparent
	);
	box-shadow: 0 0 6px 0.5px color-mix(in srgb, var(--cmp-c2) 80%, transparent);
}

/* Pulses of light running down the seam. */
.compare .compare-beam__pulse {
	top: 0;
	left: -1.5px;
	width: 3px;
	height: 26%;
	border-radius: 999px;
	background: linear-gradient(to bottom, transparent, #fff 50%, transparent);
	filter: drop-shadow(0 0 4px var(--cmp-c2)) drop-shadow(0 0 10px var(--cmp-c1));
	opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
	.compare .compare-beam__pulse {
		animation: cmp-pulse 3.2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
	}
	.compare .compare-beam__pulse--late {
		animation-delay: -1.6s;
		animation-duration: 3.2s;
	}
	.compare[data-active] .compare-beam__pulse {
		animation-duration: 1.6s;
	}
	.compare[data-active] .compare-beam__pulse--late {
		animation-delay: -0.8s;
	}
	.compare .compare-handle__ring {
		animation: cmp-spin 4s linear infinite;
	}
	.compare[data-active] .compare-handle__ring {
		animation-duration: 1.4s;
	}
}

@keyframes cmp-pulse {
	0% {
		transform: translateY(-100%);
		opacity: 0;
	}
	15% {
		opacity: 1;
	}
	85% {
		opacity: 1;
	}
	100% {
		transform: translateY(385%);
		opacity: 0;
	}
}

/* The handle: a glass bead on the beam with a ring of light round it. */
.compare .compare-handle {
	position: absolute;
	top: 50%;
	left: 0;
	z-index: 30;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 34px;
	height: 34px;
	border-radius: 999px;
	transform: translate(-50%, -50%) scale(calc(1 + var(--cmp-energy) * 0.08));
	color: #fff;
	background: rgb(255 255 255 / 0.12);
	backdrop-filter: blur(10px) saturate(1.4);
	-webkit-backdrop-filter: blur(10px) saturate(1.4);
	box-shadow:
		inset 0 1px 0 rgb(255 255 255 / 0.35),
		inset 0 0 0 1px rgb(255 255 255 / 0.18),
		0 4px 16px rgb(0 0 0 / 0.35),
		0 0 calc(8px + var(--cmp-energy) * 18px) color-mix(in srgb, var(--cmp-c2) 70%, transparent);
	cursor: inherit;
}

.compare .compare-handle svg {
	filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.45));
}

.compare .compare-handle__ring {
	position: absolute;
	inset: -1.5px;
	border-radius: inherit;
	padding: 1.5px;
	background: conic-gradient(
		from var(--cmp-angle),
		transparent 0%,
		var(--cmp-c1) 18%,
		#fff 30%,
		var(--cmp-c3) 42%,
		transparent 58%,
		transparent 100%
	);
	-webkit-mask:
		linear-gradient(#000 0 0) content-box,
		linear-gradient(#000 0 0);
	-webkit-mask-composite: xor;
	mask:
		linear-gradient(#000 0 0) content-box,
		linear-gradient(#000 0 0);
	mask-composite: exclude;
	opacity: calc(0.45 + var(--cmp-energy) * 0.55);
}

@keyframes cmp-spin {
	to {
		--cmp-angle: 360deg;
	}
}

/* star-field.css */
/*
 * \`.fancy-star-field\` is a PORT-ADDED anchor (PORTING.md, styling rule 2).
 * The Svelte source has no root class of its own: its compiler scoped \`.star\`,
 * which would leak into any consumer element named .star once the rules ship
 * as plain global CSS. The anchor is the first token of the root \`cn()\` call
 * in StarField.tsx.
 */
/* Resting state: a faint fixed star; twinkle and drift only run without a reduce preference. */
.fancy-star-field .star {
	opacity: var(--fancy-ui-opacity-start);
}

@media (prefers-reduced-motion: no-preference) {
	.fancy-star-field .star {
		animation:
			twinkle var(--fancy-ui-twinkle-duration) ease-in-out infinite alternate,
			drift var(--fancy-ui-drift-duration) linear infinite;
	}
}

@keyframes twinkle {
	0% {
		opacity: var(--fancy-ui-opacity-start);
	}
	100% {
		opacity: var(--fancy-ui-opacity-end);
	}
}

@keyframes drift {
	0% {
		transform: translate(0, 0);
	}
	25% {
		transform: translate(
			var(--fancy-ui-drift-direction),
			calc(var(--fancy-ui-drift-direction) / 2)
		);
	}
	50% {
		transform: translate(
			calc(var(--fancy-ui-drift-direction) / 2),
			var(--fancy-ui-drift-direction)
		);
	}
	75% {
		transform: translate(
			calc(var(--fancy-ui-drift-direction) * -1),
			calc(var(--fancy-ui-drift-direction) / 2)
		);
	}
	100% {
		transform: translate(0, 0);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-compare-styles")) {
	const style = document.createElement("style");
	style.id = "ft-compare-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default Compare
