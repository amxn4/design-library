"use client"

// StarsBackground — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useSyncExternalStore, useEffect, useMemo, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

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

export interface StarsBackgroundProps {
	/**
	 * Parallax factor for mouse movement (default: 0.05)
	 */
	factor?: number;
	/**
	 * Base animation speed in seconds (default: 50)
	 */
	speed?: number;
	/**
	 * Spring stiffness for parallax (default: 50)
	 */
	stiffness?: number;
	/**
	 * Spring damping for parallax (default: 20)
	 */
	damping?: number;
	/**
	 * Color of the stars (default: #fff)
	 */
	starColor?: string;
	/**
	 * Seed for the star layout. The same seed always produces the same sky.
	 * The Svelte side scatters stars with `Math.random()` in a client-only
	 * effect; a render-path `Math.random()` would differ between a server
	 * render and its hydration, so the port derives the layout from a
	 * deterministic PRNG instead (default: 1).
	 */
	seed?: number;
	/**
	 * Additional CSS classes
	 */
	className?: string;
	/**
	 * Child content to render over the stars
	 */
	children?: ReactNode;
}

/**
 * mulberry32 — a tiny deterministic PRNG. `Math.random()` cannot be used
 * here: the star field renders in the render path, so its output must be
 * identical between a server render and its hydration. A seed keeps both
 * renders identical AND keeps the sky stable across unrelated re-renders.
 */
function mulberry32(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function generateStars(count: number, color: string, random: () => number): string {
	const shadows: string[] = [];
	for (let i = 0; i < count; i++) {
		const x = Math.floor(random() * 4000) - 2000;
		const y = Math.floor(random() * 4000) - 2000;
		shadows.push(`${x}px ${y}px ${color}`);
	}
	return shadows.join(", ");
}

export function StarsBackground({
	factor = 0.05,
	speed = 50,
	stiffness = 50,
	damping = 20,
	starColor = "#fff",
	seed = 1,
	className,
	children,
}: StarsBackgroundProps) {
	// Star box-shadows. The Svelte source regenerates them in an effect keyed
	// on `starColor`; here they are derived on the same dependency (plus the
	// seed that replaces `Math.random()`), so an unrelated re-render never
	// reshuffles the sky.
	const [boxShadow1, boxShadow2, boxShadow3] = useMemo(() => {
		const random = mulberry32(seed);
		return [
			generateStars(1000, starColor, random),
			generateStars(400, starColor, random),
			generateStars(200, starColor, random),
		];
	}, [starColor, seed]);

	// Spring animation state. Per-frame values never round-trip through React
	// state — the loop writes `transform` straight onto the parallax element,
	// exactly where the Svelte template binds `style:transform`.
	const parallaxEl = useRef<HTMLDivElement | null>(null);
	const target = useRef({ x: 0, y: 0 });
	const velocity = useRef({ x: 0, y: 0 });
	const spring = useRef({ x: 0, y: 0 });
	// Wakes the spring loop back up. The loop parks itself once the spring has
	// settled, so a new pointer target has to restart it. Assigned by the
	// effect below; a no-op while the component is unmounted.
	const wakeSpring = useRef(() => {});

	// Reduced motion: no parallax travel. The pointer is ignored and the spring
	// parks at rest; a flip back restarts the loop through the effect below.
	const reducedMotion = useReducedMotion();

	function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
		if (reducedMotion) return;
		const centerX = window.innerWidth / 2;
		const centerY = window.innerHeight / 2;
		target.current.x = -(e.clientX - centerX) * factor;
		target.current.y = -(e.clientY - centerY) * factor;
		wakeSpring.current();
	}

	// The spring loop. Spring position and velocity live in refs, so a restart
	// on a stiffness/damping change (its only actual inputs) resumes from the
	// in-flight position instead of snapping back to rest.
	useEffect(() => {
		// Sub-pixel: under this the spring neither moves the layer nor sits
		// visibly away from its target, so the loop parks instead of writing
		// the same transform every frame for the page's whole life.
		const REST_EPSILON = 0.01;
		let animationFrame = 0;

		function updateSpring() {
			animationFrame = 0;

			// Simple spring physics
			const forceX = (target.current.x - spring.current.x) * (stiffness / 1000);
			const forceY = (target.current.y - spring.current.y) * (stiffness / 1000);

			velocity.current.x = velocity.current.x * (1 - damping / 100) + forceX;
			velocity.current.y = velocity.current.y * (1 - damping / 100) + forceY;

			spring.current.x += velocity.current.x;
			spring.current.y += velocity.current.y;

			const atRest =
				Math.abs(velocity.current.x) < REST_EPSILON &&
				Math.abs(velocity.current.y) < REST_EPSILON &&
				Math.abs(target.current.x - spring.current.x) < REST_EPSILON &&
				Math.abs(target.current.y - spring.current.y) < REST_EPSILON;

			if (atRest) {
				// Land exactly on the target so the parked transform matches
				// the one the loop would have converged to.
				velocity.current.x = 0;
				velocity.current.y = 0;
				spring.current.x = target.current.x;
				spring.current.y = target.current.y;
			}

			if (parallaxEl.current) {
				parallaxEl.current.style.transform = `translate(${spring.current.x}px, ${spring.current.y}px)`;
			}

			if (!atRest) {
				animationFrame = requestAnimationFrame(updateSpring);
			}
		}

		function start() {
			// Idempotent: a second wake while a frame is already queued, or
			// while the page is in a background tab, changes nothing. Under
			// reduced motion the spring never runs.
			if (animationFrame !== 0 || document.hidden || reducedMotion) return;
			animationFrame = requestAnimationFrame(updateSpring);
		}

		function stop() {
			if (animationFrame !== 0) {
				cancelAnimationFrame(animationFrame);
				animationFrame = 0;
			}
		}

		function handleVisibilityChange() {
			if (document.hidden) {
				stop();
			} else {
				start();
			}
		}

		wakeSpring.current = start;
		if (reducedMotion) {
			// Settle at rest once and idle: no travel, nothing scheduled.
			target.current.x = target.current.y = 0;
			velocity.current.x = velocity.current.y = 0;
			spring.current.x = spring.current.y = 0;
			if (parallaxEl.current) parallaxEl.current.style.transform = "translate(0px, 0px)";
		}
		start();
		document.addEventListener("visibilitychange", handleVisibilityChange);

		return () => {
			wakeSpring.current = () => {};
			stop();
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [stiffness, damping, reducedMotion]);

	// Derived CSS custom properties for animation durations
	const layer1Duration = `${speed}s`;
	const layer2Duration = `${speed * 2}s`;
	const layer3Duration = `${speed * 3}s`;

	return (
		<div
			className={cn(
				// `fancy-bg-stars` is a port-added anchor for the colocated CSS
				// (PORTING.md, styling rule 2). Not the bare slug: tailwind-merge
				// classifies a `bg-*` token as a background class and would drop
				// it against a consumer-supplied `bg-*` override.
				"fancy-bg-stars relative size-full overflow-hidden bg-[radial-gradient(ellipse_at_bottom,_#262626_0%,_#000_100%)]",
				className
			)}
			onMouseMove={handleMouseMove}
		>
			<div ref={parallaxEl} className="stars-parallax" style={{ transform: "translate(0px, 0px)" }}>
				{/* Star Layer 1 (smallest, fastest) */}
				<div className="star-layer" style={{ "--duration": layer1Duration } as CSSProperties}>
					<div
						className="star-field"
						style={{ width: "1px", height: "1px", boxShadow: boxShadow1 }}
					></div>
					<div
						className="star-field top-[2000px]"
						style={{ width: "1px", height: "1px", boxShadow: boxShadow1 }}
					></div>
				</div>

				{/* Star Layer 2 (medium) */}
				<div className="star-layer" style={{ "--duration": layer2Duration } as CSSProperties}>
					<div
						className="star-field"
						style={{ width: "2px", height: "2px", boxShadow: boxShadow2 }}
					></div>
					<div
						className="star-field top-[2000px]"
						style={{ width: "2px", height: "2px", boxShadow: boxShadow2 }}
					></div>
				</div>

				{/* Star Layer 3 (largest, slowest) */}
				<div className="star-layer" style={{ "--duration": layer3Duration } as CSSProperties}>
					<div
						className="star-field"
						style={{ width: "3px", height: "3px", boxShadow: boxShadow3 }}
					></div>
					<div
						className="star-field top-[2000px]"
						style={{ width: "3px", height: "3px", boxShadow: boxShadow3 }}
					></div>
				</div>
			</div>

			{/* Child content over the stars */}
			{children}
		</div>
	);
}

// ---- upstream stylesheet (bg-stars.css), mounted once per document ----
const FANCY_UI_STYLES = `/* bg-stars.css */
/*
 * \`.fancy-bg-stars\` is a PORT-ADDED anchor (PORTING.md, styling rule 2). The
 * Svelte source has no root class: its compiler scoped \`.stars-parallax\` /
 * \`.star-layer\` / \`.star-field\`, which would leak into any consumer element
 * with those names once the rules ship as plain global CSS. The anchor is the
 * first token of the root \`cn()\` call in StarsBackground.tsx. (\`bg-stars\`
 * itself is avoided because tailwind-merge treats \`bg-*\` as a background
 * utility and would drop it.)
 */
.fancy-bg-stars .stars-parallax {
	will-change: transform;
}

.fancy-bg-stars .star-layer {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 2000px;
}

/* Ungated = resting state: a still star field. Only the drift is motion. */
@media (prefers-reduced-motion: no-preference) {
	.fancy-bg-stars .star-layer {
		animation: scroll-stars var(--duration, 50s) linear infinite;
	}
}

.fancy-bg-stars .star-field {
	position: absolute;
	background: transparent;
	border-radius: 50%;
}

@keyframes scroll-stars {
	from {
		transform: translateY(0);
	}
	to {
		transform: translateY(-2000px);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-bg-stars-styles")) {
	const style = document.createElement("style");
	style.id = "ft-bg-stars-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default StarsBackground
