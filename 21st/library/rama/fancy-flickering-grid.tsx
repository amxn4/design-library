import { useCallback, useEffect, useInsertionEffect, useRef, useState, useSyncExternalStore, type RefCallback } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/internals/dom/use-element-ref.ts ----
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

// ---- inlined from src/internals/dom/use-live-ref.ts ----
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

// ---- inlined from src/internals/motion/media-query.ts ----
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
 * FlickeringGrid - Canvas-based grid with flickering opacity squares
 *
 * Uses ResizeObserver, IntersectionObserver, and requestAnimationFrame
 * for performant rendering with automatic pause when off-screen.
 */
export interface FlickeringGridProps {
	/** Size of each grid square in pixels */
	squareSize?: number;
	/** Gap between squares in pixels */
	gridGap?: number;
	/** Probability of a square changing opacity each second (0-1) */
	flickerChance?: number;
	/** Color of the squares: a hex string, or `currentColor` (default) to follow the text colour */
	color?: string;
	/** Maximum opacity of squares (0-1) */
	maxOpacity?: number;
	/** Fixed width in pixels (defaults to container width) */
	width?: number;
	/** Fixed height in pixels (defaults to container height) */
	height?: number;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Seed for the flicker stream. The same seed always produces the same
	 * sequence of opacities, which is what makes the effect reproducible in a
	 * test and identical across two mounts of the same instance. Change it to
	 * give two grids on one page different flicker — the default is shared, so
	 * two `<FlickeringGrid />` with no seed light up alike.
	 */
	seed?: number;
}

/**
 * mulberry32 — a tiny deterministic PRNG, standing in for the source's bare
 * `Math.random()`. Seeding costs nothing visually (the same uniform
 * distribution) and buys a grid that can be asserted on frame by frame, which
 * an unseeded canvas loop cannot be.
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

interface Rgb {
	r: number;
	g: number;
	b: number;
}

const CURRENT_COLOR = /^\s*currentcolor\s*$/i;

function parseHex(hex: string): Rgb {
	let h = (hex || "#000").trim().replace(/^#/, "");
	if (h.length === 3) {
		h = h
			.split("")
			.map((c) => c + c)
			.join("");
	}
	const bigint = parseInt(h, 16) || 0;
	return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
}

/**
 * Turn the browser's computed `color` into 0-255 channels. The common
 * `rgb()`/`rgba()` serialisation is parsed directly; newer spaces (oklch,
 * color-mix, ...) are rasterised through a 1x1 canvas, which converts them to
 * sRGB for free. Falls back to black when neither works (no canvas backend).
 */
function computedToRgb(computed: string): Rgb {
	const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(computed);
	if (m) return { r: Math.round(+m[1]!), g: Math.round(+m[2]!), b: Math.round(+m[3]!) };
	if (!computed) return { r: 0, g: 0, b: 0 };
	try {
		const probe = document.createElement("canvas");
		probe.width = probe.height = 1;
		const pctx = probe.getContext("2d", { willReadFrequently: true });
		if (pctx) {
			pctx.fillStyle = computed;
			pctx.fillRect(0, 0, 1, 1);
			const [r = 0, g = 0, b = 0] = pctx.getImageData(0, 0, 1, 1).data;
			return { r, g, b };
		}
	} catch {
		// fall through to the black fallback
	}
	return { r: 0, g: 0, b: 0 };
}

/**
 * Colour resolver: a hex string is parsed once per value, `currentColor` is
 * re-read from `el`'s computed style on every call (so a light/dark switch
 * lands on the next frame) and re-parsed only when that string changes.
 */
function createColorResolver(el: Element) {
	let lastComputed = "";
	let lastRgb: Rgb = { r: 0, g: 0, b: 0 };
	let lastHex = "";
	let lastHexRgb: Rgb = { r: 0, g: 0, b: 0 };
	return (color: string): Rgb => {
		if (CURRENT_COLOR.test(color)) {
			const computed = getComputedStyle(el).color;
			if (computed !== lastComputed) {
				lastComputed = computed;
				lastRgb = computedToRgb(computed);
			}
			return lastRgb;
		}
		if (color !== lastHex) {
			lastHex = color;
			lastHexRgb = parseHex(color);
		}
		return lastHexRgb;
	};
}

export function FlickeringGrid({
	squareSize = 4,
	gridGap = 6,
	flickerChance = 0.3,
	color = "currentColor",
	maxOpacity = 0.3,
	width,
	height,
	className,
	seed = 1,
}: FlickeringGridProps) {
	const [container, containerRef] = useElementRef<HTMLDivElement>();
	const [canvas, canvasRef] = useElementRef<HTMLCanvasElement>();

	// Read inside the running loop only, never as effect dependencies. The
	// source runs the whole lifecycle from `onMount`, so nothing it reads is
	// tracked: a new `color` or `flickerChance` lands on the next frame, and a
	// new `squareSize` / `gridGap` / `maxOpacity` / `width` / `height` only
	// takes effect at the next `setupCanvas` — mount or resize. Making any of
	// them a dependency would tear the canvas down and re-seed every square on
	// a colour change, which the source never does.
	const squareSizeRef = useLiveRef(squareSize);
	const gridGapRef = useLiveRef(gridGap);
	const flickerChanceRef = useLiveRef(flickerChance);
	const colorRef = useLiveRef(color);
	const maxOpacityRef = useLiveRef(maxOpacity);
	const widthRef = useLiveRef(width);
	const heightRef = useLiveRef(height);

	// Reduced motion: one still frame while in view instead of the flicker loop.
	// A flip restarts the effect below; the same `seed` re-lays the same squares.
	const reducedMotion = useReducedMotion();
	// Set by the effect while the loop is idle, so a prop change can repaint it.
	const repaintRef = useRef<(() => void) | null>(null);
	useEffect(() => {
		repaintRef.current?.();
	}, [color, squareSize, gridGap, maxOpacity]);

	// `seed` IS a dependency: it defines the stream from its first value on, so
	// changing it has to restart the grid.
	useEffect(() => {
		if (!container || !canvas) return;

		const context = canvas.getContext("2d");
		if (!context) return;
		// Re-bound with explicit non-null types: the drawing helpers below are
		// hoisted function declarations, and TypeScript does not carry the null
		// checks above into one.
		const ctx: CanvasRenderingContext2D = context;
		const containerEl: HTMLDivElement = container;
		const canvasEl: HTMLCanvasElement = canvas;

		const random = mulberry32(seed);
		const resolveColor = createColorResolver(containerEl);

		let isInView = false;
		let animationFrameId: number | undefined;
		let lastTime = 0;
		let cols = 0;
		let rows = 0;
		let squares = new Float32Array(0);
		let dpr = 1;

		function setupCanvas(w: number, h: number) {
			const squareSize = squareSizeRef.current;
			const gridGap = gridGapRef.current;
			const maxOpacity = maxOpacityRef.current;

			dpr = window.devicePixelRatio || 1;
			canvasEl.width = w * dpr;
			canvasEl.height = h * dpr;
			canvasEl.style.width = `${w}px`;
			canvasEl.style.height = `${h}px`;

			cols = Math.floor(w / (squareSize + gridGap));
			rows = Math.floor(h / (squareSize + gridGap));

			squares = new Float32Array(cols * rows);
			for (let i = 0; i < squares.length; i++) {
				squares[i] = random() * maxOpacity;
			}
		}

		function updateSquares(deltaTime: number) {
			const flickerChance = flickerChanceRef.current;
			const maxOpacity = maxOpacityRef.current;

			for (let i = 0; i < squares.length; i++) {
				if (random() < flickerChance * deltaTime) {
					squares[i] = random() * maxOpacity;
				}
			}
		}

		function drawGrid() {
			const squareSize = squareSizeRef.current;
			const gridGap = gridGapRef.current;

			const { r, g, b } = resolveColor(colorRef.current);
			const colorPrefix = `rgba(${r}, ${g}, ${b},`;
			ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
			for (let i = 0; i < cols; i++) {
				for (let j = 0; j < rows; j++) {
					const opacity = squares[i * rows + j];
					ctx.fillStyle = `${colorPrefix}${opacity})`;
					ctx.fillRect(
						i * (squareSize + gridGap) * dpr,
						j * (squareSize + gridGap) * dpr,
						squareSize * dpr,
						squareSize * dpr
					);
				}
			}
		}

		function updateCanvasSize() {
			const w = widthRef.current ?? containerEl.clientWidth;
			const h = heightRef.current ?? containerEl.clientHeight;
			setupCanvas(w, h);
		}

		function animate(time: number) {
			if (!isInView) return;

			const deltaTime = (time - lastTime) / 1000;
			lastTime = time;

			// One still frame under reduced motion: the squares keep their seeded
			// opacities, paint once, then idle until the grid re-enters the viewport.
			if (reducedMotion) {
				drawGrid();
				animationFrameId = undefined;
				return;
			}

			updateSquares(deltaTime);
			drawGrid();
			animationFrameId = requestAnimationFrame(animate);
		}

		/** Repaint the still frame of an idle (reduced-motion, in-view) grid. */
		function repaintIdle() {
			if (reducedMotion && isInView && animationFrameId === undefined) drawGrid();
		}
		repaintRef.current = repaintIdle;

		updateCanvasSize();

		const resizeObserver = new ResizeObserver(() => {
			updateCanvasSize();
			repaintIdle();
		});

		const intersectionObserver = new IntersectionObserver(
			(entries) => {
				// `([entry]) =>` in the source; split in two under
				// `noUncheckedIndexedAccess`, which types the first element as
				// possibly absent. The callback never fires with an empty list.
				const entry = entries[0];
				if (!entry) return;

				isInView = entry.isIntersecting;
				if (isInView) {
					animationFrameId = requestAnimationFrame(animate);
				}
			},
			{ threshold: 0 }
		);

		resizeObserver.observe(containerEl);
		intersectionObserver.observe(canvasEl);

		// Under reduced motion no frame re-reads `currentColor`, so a theme switch
		// (a class flip on <html>, the way dark mode is usually toggled) would leave
		// the still frame in the old colour. Repaint the idle frame when that
		// happens; the live loop already picks the new colour up on its next frame.
		const themeObserver =
			typeof MutationObserver !== "undefined"
				? new MutationObserver(() => {
						if (CURRENT_COLOR.test(colorRef.current)) repaintIdle();
					})
				: null;
		themeObserver?.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});

		return () => {
			repaintRef.current = null;
			themeObserver?.disconnect();
			if (animationFrameId) cancelAnimationFrame(animationFrameId);
			resizeObserver.disconnect();
			intersectionObserver.disconnect();
		};
	}, [
		container,
		canvas,
		seed,
		reducedMotion,
		squareSizeRef,
		gridGapRef,
		flickerChanceRef,
		colorRef,
		maxOpacityRef,
		widthRef,
		heightRef,
	]);

	return (
		<div ref={containerRef} className={cn("h-full w-full", className)}>
			<canvas ref={canvasRef} className="pointer-events-none" />
		</div>
	);
}

export default FlickeringGrid
