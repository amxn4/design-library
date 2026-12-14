"use client"

// ContainerScroll — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, useCallback, useState, type CSSProperties, type ReactNode } from "react"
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
 * Trailing-edge rAF throttle, generalized from the hand-rolled
 * `if (id) cancelAnimationFrame(id); id = requestAnimationFrame(...)` pattern
 * already duplicated in this repo (GlowingEffect's pointer sampling). Magnetic
 * (pointermove) and ScrollProgress (scroll/resize) both need "run at most
 * once per frame, with the freshest data" — this is that primitive, pulled
 * out once instead of re-hand-rolled a third and fourth time.
 */

export interface RafThrottled<A extends unknown[]> {
	(...args: A): void;
	/** Cancel a pending (not-yet-run) frame. A safe no-op if none is pending. */
	cancel(): void;
}

/**
 * Wraps `fn` so a burst of synchronous calls collapses into ONE
 * `requestAnimationFrame` callback, called with the LATEST call's
 * arguments — never the first.
 *
 * Deliberately does NOT cancel-and-reschedule on every call (the
 * `cancelAnimationFrame(frame); frame = requestAnimationFrame(...)` shape
 * some throttles use). That pattern resets the wait on every single call,
 * so a continuous stream faster than one call per frame — the ENTIRE
 * reason to throttle in the first place — would push the scheduled frame
 * back forever and `fn` would never run until the stream paused. Storing
 * the latest args and letting the frame ALREADY in flight pick them up
 * guarantees `fn` runs at most once per frame no matter the input rate,
 * and the one frame that does run always reflects where things ended up.
 *
 * Falls back to a synchronous call when `requestAnimationFrame` itself is
 * unavailable (checked per call, not once at creation, since every real
 * call site is browser-only by construction and this only matters for a
 * pathological/non-browser caller) — failing to run at all would be worse
 * than running un-throttled.
 */
export function rafThrottle<A extends unknown[]>(fn: (...args: A) => void): RafThrottled<A> {
	let frame: number | undefined;
	let lastArgs: A;

	function throttled(...args: A): void {
		lastArgs = args;

		if (typeof requestAnimationFrame !== "function") {
			fn(...args);
			return;
		}

		if (frame !== undefined) return;
		frame = requestAnimationFrame(() => {
			frame = undefined;
			fn(...lastArgs);
		});
	}

	throttled.cancel = () => {
		if (frame !== undefined) {
			if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
			frame = undefined;
		}
	};

	return throttled as RafThrottled<A>;
}

/**
 * ContainerScroll - a scroll-driven aperture
 *
 * The card starts shut: a slim horizontal slit with a bright seam of light
 * across its middle. As the section scrolls into view the slit opens
 * vertically to the full card, the seam splits into two lips that ride the
 * opening edges and fade, the content settles from a slight zoom into
 * focus, and the title above blurs away to hand the stage to the card.
 * No 3D tilt, no perspective.
 */
export interface ContainerScrollProps {
	/** Additional CSS classes on the section */
	className?: string;
	/** Title shown above the card (blurs and fades as the card opens) */
	titleContent?: ReactNode;
	/** Content revealed inside the card */
	cardContent?: ReactNode;
	/** Seam colour (any CSS colour). Defaults to a soft blue. */
	accent?: string;
	/** Second seam tint, blended towards the seam ends. Defaults to a soft lilac. */
	accentSecondary?: string;
}

/**
 * Raw scroll progress of the card track, measured at its centre (where the
 * slit is): 0 while the slit is still in the bottom 8% of the viewport,
 * 1 once it has risen to just above the middle of the viewport.
 */
export function apertureProgress(top: number, height: number, viewport: number): number {
	if (viewport <= 0) return 1;
	const centre = top + height / 2;
	const p = (viewport * 0.92 - centre) / (viewport * 0.4);
	return p < 0 ? 0 : p > 1 ? 1 : p;
}

/** Smoothstep: a gentle start and a slow settle, so the opening reads as a lens, not a shutter. */
export function apertureEase(p: number): number {
	const t = p < 0 ? 0 : p > 1 ? 1 : p;
	return t * t * (3 - 2 * t);
}

export function ContainerScroll({
	className = "",
	titleContent,
	cardContent,
	accent,
	accentSecondary,
}: ContainerScrollProps) {
	const reduced = useReducedMotion();
	const trackRef = useRef<HTMLDivElement>(null);
	const [raw, setRaw] = useState(0);

	const progress = reduced ? 1 : raw;
	const open = apertureEase(progress);

	const styleVars: Record<string, string> = {
		"--cs-progress": progress.toFixed(4),
		"--cs-open": open.toFixed(4),
	};
	if (accent) styleVars["--cs-accent"] = accent;
	if (accentSecondary) styleVars["--cs-accent-2"] = accentSecondary;

	// A layout effect, not a passive one: the Svelte effect measures before the
	// browser paints, so a card already in view never flashes one shut frame.
	useIsomorphicLayoutEffect(() => {
		const track = trackRef.current;
		if (!track || reduced) return;

		function measure() {
			if (!track) return;
			const rect = track.getBoundingClientRect();
			setRaw(apertureProgress(rect.top, rect.height, window.innerHeight));
		}

		const update = rafThrottle(measure);
		measure();
		// Capture phase so the card also tracks scrolling inside a nested
		// scroll container, not only the window.
		const opts = { capture: true, passive: true } as const;
		window.addEventListener("scroll", update, opts);
		window.addEventListener("resize", update, { passive: true });
		return () => {
			update.cancel();
			window.removeEventListener("scroll", update, opts);
			window.removeEventListener("resize", update);
		};
	}, [reduced]);

	return (
		<div
			className={cn(
				"cs-root relative flex h-[48rem] w-full items-start justify-center p-2 md:h-[64rem] md:p-10",
				className
			)}
			style={styleVars as CSSProperties}
			data-reduced-motion={reduced ? "" : undefined}
		>
			<div className="relative w-full py-10 md:py-16">
				{/* Title */}
				<div className="cs-title mx-auto max-w-5xl text-center">{titleContent}</div>

				{/* Card track (measured; never transformed) */}
				<div ref={trackRef} className="cs-track relative mx-auto mt-10 w-full max-w-5xl md:mt-12">
					<div className="cs-stage relative aspect-[4/3] w-full sm:aspect-[16/10]">
						{/* Ambient shadow: lives outside the clip so the aperture cannot cut it */}
						<div
							className="cs-shadow pointer-events-none absolute inset-0"
							aria-hidden="true"
						></div>

						{/* Outer frame, clipped by the aperture */}
						<div className="cs-card absolute inset-0 p-1.5 md:p-2">
							<div className="cs-surface relative size-full overflow-hidden">
								<div className="cs-content size-full">{cardContent}</div>
								{/* Veil: the content emerges from shadow as light gets in */}
								<div
									className="cs-veil pointer-events-none absolute inset-0"
									aria-hidden="true"
								></div>
							</div>
						</div>

						{/* Light: two lips riding the opening edges, and the seam at the centre */}
						<div
							className="cs-lip cs-lip-top pointer-events-none absolute"
							aria-hidden="true"
						></div>
						<div
							className="cs-lip cs-lip-bottom pointer-events-none absolute"
							aria-hidden="true"
						></div>
						<div className="cs-seam pointer-events-none absolute" aria-hidden="true">
							<span className="cs-seam-haze"></span>
							<span className="cs-seam-glow"></span>
							<span className="cs-seam-line"></span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

// ---- upstream stylesheet (container-scroll.css), mounted once per document ----
const FANCY_UI_STYLES = `/* container-scroll.css */
/*
 * ContainerScroll — a scroll-driven aperture.
 * Every rule is anchored on \`.cs-root\` (the Svelte source's own root class):
 * the Svelte compiler scoped these selectors, plain CSS is global.
 */

.cs-root {
	--_accent: var(--cs-accent, #8fb2ff);
	--_accent-2: var(--cs-accent-2, #c3b1ff);
	--_core: color-mix(in oklab, var(--_accent) 45%, white);
	--_radius: 22px;
	--_glow: 75%;
	--_frame: #f4f4f5;
	--_frame-line: rgba(0, 0, 0, 0.08);
	--_surface: #fafafa;
	--_surface-line: rgba(0, 0, 0, 0.07);
	--_shadow:
		0 1px 2px rgba(0, 0, 0, 0.04), 0 12px 28px -12px rgba(0, 0, 0, 0.12),
		0 40px 80px -40px rgba(0, 0, 0, 0.22);
	/* 1 → closed slit (48% top + 48% bottom), 0 → fully open */
	--_shut: calc(1 - var(--cs-open, 0));
}

.dark .cs-root {
	--_glow: 60%;
	--_frame: #0f0f10;
	--_frame-line: rgba(255, 255, 255, 0.08);
	--_surface: #0b0b0c;
	--_surface-line: rgba(255, 255, 255, 0.07);
	--_shadow:
		0 1px 0 rgba(255, 255, 255, 0.03) inset, 0 20px 50px -24px rgba(0, 0, 0, 0.9),
		0 60px 120px -60px rgba(0, 0, 0, 0.8);
}

/* Title: hands the stage over by going out of focus */
.cs-root .cs-title {
	/* starts only once the aperture is a quarter open */
	--_fade: clamp(0, (var(--cs-progress, 0) - 0.25) / 0.75, 1);
	opacity: calc(1 - var(--_fade) * 0.85);
	filter: blur(calc(var(--_fade) * 6px));
	transform: scale(calc(1 - var(--_fade) * 0.02));
	transform-origin: 50% 100%;
}

.cs-root .cs-stage {
	transform: translateY(calc(var(--_shut) * 24px));
}

.cs-root .cs-shadow {
	border-radius: var(--_radius);
	box-shadow: var(--_shadow);
	/* follows the opening so it never outlines the still-hidden card */
	transform: scaleY(calc(1 - var(--_shut) * 0.96));
	opacity: calc(var(--cs-open, 0) * var(--cs-open, 0));
}

.cs-root .cs-card {
	border-radius: var(--_radius);
	background: var(--_frame);
	border: 1px solid var(--_frame-line);
	clip-path: inset(calc(var(--_shut) * 48%) 0 calc(var(--_shut) * 48%) 0 round var(--_radius));
}

.cs-root .cs-surface {
	border-radius: calc(var(--_radius) - 7px);
	background: var(--_surface);
	box-shadow: 0 0 0 1px var(--_surface-line);
}

.cs-root .cs-content {
	transform: scale(calc(1 + var(--_shut) * 0.08));
	transform-origin: 50% 50%;
}

/* ---- Light ---------------------------------------------------------- */

.cs-root .cs-seam {
	left: 4%;
	right: 4%;
	top: 50%;
	height: 0;
	opacity: calc(1 - var(--cs-progress, 0) * 3);
}

.cs-root .cs-seam-line,
.cs-root .cs-seam-glow,
.cs-root .cs-seam-haze {
	position: absolute;
	left: 0;
	right: 0;
	top: 0;
	border-radius: 999px;
}

.cs-root .cs-seam-line {
	height: 1px;
	transform: translateY(-50%);
	background: linear-gradient(
		90deg,
		transparent,
		color-mix(in oklab, var(--_accent-2) 70%, transparent) 14%,
		var(--_accent) 34%,
		var(--_core) 50%,
		var(--_accent) 66%,
		color-mix(in oklab, var(--_accent-2) 70%, transparent) 86%,
		transparent
	);
	box-shadow: 0 0 6px 0 color-mix(in oklab, var(--_accent) 60%, transparent);
}

.cs-root .cs-seam-glow {
	height: 28px;
	transform: translateY(-50%);
	background: radial-gradient(
		50% 50% at 50% 50%,
		color-mix(in oklab, var(--_accent) var(--_glow), transparent),
		color-mix(in oklab, var(--_accent-2) 25%, transparent) 60%,
		transparent 100%
	);
	filter: blur(10px);
}

/* a wide, faint horizon of light spilling past the slit */
.cs-root .cs-seam-haze {
	left: -6%;
	right: -6%;
	height: 90px;
	transform: translateY(-50%);
	background: radial-gradient(
		50% 50% at 50% 50%,
		color-mix(in oklab, var(--_accent) calc(var(--_glow) * 0.45), transparent),
		transparent 70%
	);
	filter: blur(18px);
}

.cs-root .cs-veil {
	background: var(--_surface);
	opacity: calc(var(--_shut) * var(--_shut) * 0.75);
}

.cs-root .cs-lip {
	left: 3%;
	right: 3%;
	height: 1px;
	background: linear-gradient(
		90deg,
		transparent,
		color-mix(in oklab, var(--_accent-2) 55%, transparent) 20%,
		color-mix(in oklab, var(--_accent) 80%, white) 50%,
		color-mix(in oklab, var(--_accent-2) 55%, transparent) 80%,
		transparent
	);
	box-shadow: 0 0 10px 0 color-mix(in oklab, var(--_accent) 45%, transparent);
	opacity: var(--_shut);
}

.cs-root .cs-lip-top {
	top: calc(var(--_shut) * 48%);
}

.cs-root .cs-lip-bottom {
	bottom: calc(var(--_shut) * 48%);
}

/* Light theme: a white core vanishes on a pale page, so deepen the seam */
html:not(.dark) .cs-root {
	--_core: color-mix(in oklab, var(--_accent) 75%, white);
}

/* Reduced motion: a still frame — card open, title sharp, no light */
.cs-root[data-reduced-motion] {
	--_shut: 0;
}
.cs-root[data-reduced-motion] .cs-title {
	opacity: 1;
	filter: none;
	transform: none;
}
.cs-root[data-reduced-motion] .cs-seam,
.cs-root[data-reduced-motion] .cs-lip {
	display: none;
}

@media (prefers-reduced-motion: reduce) {
	.cs-root {
		--_shut: 0;
	}
	.cs-root .cs-title {
		opacity: 1;
		filter: none;
		transform: none;
	}
	.cs-root .cs-seam,
	.cs-root .cs-lip {
		display: none;
	}
	.cs-root .cs-shadow {
		opacity: 1;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-container-scroll-styles")) {
	const style = document.createElement("style");
	style.id = "ft-container-scroll-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default ContainerScroll
