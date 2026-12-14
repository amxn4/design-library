import { useCallback, useEffect, useInsertionEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefCallback } from "react"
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

// ---- inlined from src/internals/dom/ssr.ts ----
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

// ---- inlined from src/internals/dom/use-event-callback.ts ----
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

// ---- inlined from src/internals/motion/in-view.ts ----
/**
 * The primitive every "reveal on scroll" / "notice when visible" component in
 * this family uses instead of hand-rolling its own IntersectionObserver.
 * Four components elsewhere in this library (blur-reveal, box-reveal,
 * line-reveal, number-ticker) each carry a near-identical
 * `new IntersectionObserver(...)` block, differing only in whether they
 * honour `once: false` and whether `root`/`rootMargin` are exposed at all —
 * this is the single, parameterized version those four independently
 * reinvented, written once for the ten components that need it here.
 *
 * Two layers, as everywhere in `internals/`: `observeInView(node, options)` is
 * the framework-free core (its own suite drives it directly against a
 * hand-built node, no React), and `useInView(node, options)` is the hook the
 * components use.
 */

export interface InViewOptions {
	/** Disconnect after the first time the node becomes visible. Default true. */
	once?: boolean;
	/** IntersectionObserver threshold(s). Default 0.1. */
	threshold?: number | number[];
	/** IntersectionObserver rootMargin. Default "0px". */
	rootMargin?: string;
	/** IntersectionObserver root. Default null (the viewport). */
	root?: Element | Document | null;
	/** Called with the current intersecting state on every observer callback. */
	onChange: (inView: boolean, entry?: IntersectionObserverEntry) => void;
}

/** What `observeInView` hands back. `update()` swaps the live options in
 * place; `destroy()` disconnects for good. */
export interface InViewHandle {
	update(options: InViewOptions): void;
	destroy(): void;
}

const DEFAULT_THRESHOLD = 0.1;
const DEFAULT_ROOT_MARGIN = "0px";

function observerInit(options: InViewOptions): IntersectionObserverInit {
	return {
		threshold: options.threshold ?? DEFAULT_THRESHOLD,
		rootMargin: options.rootMargin ?? DEFAULT_ROOT_MARGIN,
		root: options.root ?? null,
	};
}

/** Whether two option sets would produce the SAME IntersectionObserver
 * constructor arguments — the only thing that actually requires tearing
 * down and rebuilding the observer (see `update()` below). */
function sameObserverInit(a: InViewOptions, b: InViewOptions): boolean {
	const ia = observerInit(a);
	const ib = observerInit(b);
	return (
		JSON.stringify(ia.threshold) === JSON.stringify(ib.threshold) &&
		ia.rootMargin === ib.rootMargin &&
		ia.root === ib.root
	);
}

function noop(): void {}

export function observeInView(node: Element, opts: InViewOptions): InViewHandle {
	if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
		// SSR, or a browser old enough to lack IntersectionObserver entirely:
		// report visible immediately rather than leaving the caller's content
		// stuck in whatever "not yet revealed" state it renders by default —
		// failing visible beats failing invisible for a real reader on a real
		// page. There is nothing to tear down, so `update`/`destroy` are inert.
		opts.onChange(true);
		return { update: noop, destroy: noop };
	}

	// The observer callback reads through `current`, not the `opts` closed
	// over above — so swapping in a new `onChange` (or flipping `once`) via
	// update() takes effect on the observer's NEXT fire without needing to
	// disconnect and recreate it.
	let current = opts;
	let observer: IntersectionObserver | undefined;
	// A real IntersectionObserver keeps no "have I already fired" state a
	// caller can inspect — disconnecting it just stops callbacks. So when
	// `once: true` has already delivered its one `onChange(true)` and
	// disconnected, that fact lives ONLY in this flag, not in the (now gone)
	// observer instance. Without it, a later `update()` that changes
	// threshold/rootMargin/root — a reactive prop on the consuming
	// component, not a static one — rebuilds a brand-new observer that knows
	// nothing about the earlier fire, re-observes the (already revealed)
	// node, and delivers a SECOND `onChange(true)` the moment it next
	// intersects. `firedOnce` survives every rebuild and makes `build()` a
	// no-op once set, so "once" really does mean once for the lifetime of
	// this handle.
	let firedOnce = false;

	function build(o: InViewOptions) {
		observer?.disconnect();
		observer = undefined;
		if (firedOnce) return;
		observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				current.onChange(entry.isIntersecting, entry);
				if (entry.isIntersecting && (current.once ?? true)) {
					firedOnce = true;
					observer?.disconnect();
					observer = undefined;
				}
			}
		}, observerInit(o));
		observer.observe(node);
	}

	build(current);

	return {
		update(newOpts: InViewOptions) {
			// threshold/rootMargin/root are the IntersectionObserver's own
			// constructor arguments — only changing one of those needs a real
			// new observer. `once`/`onChange` are read fresh off `current`
			// every fire, so they never trigger a rebuild: a component that
			// passes an inline `onChange` closure creates a new function
			// identity on every render, and re-observing for that alone would
			// throw away more than intended. When a rebuild IS needed after
			// `once: true` has already fired, `build()`'s own `firedOnce`
			// check (above) keeps it a no-op rather than re-observing and
			// risking a second `onChange(true)`.
			const needsRebuild = !sameObserverInit(current, newOpts);
			current = newOpts;
			if (needsRebuild) build(newOpts);
		},
		destroy() {
			observer?.disconnect();
		},
	};
}

export interface UseInViewOptions extends Omit<InViewOptions, "onChange"> {
	/** Optional here (it is required on the core): the hook already returns the
	 * state, so a consumer only supplies this when it needs the entry itself. */
	onChange?: InViewOptions["onChange"];
	/** `false` observes nothing at all. Default true. */
	enabled?: boolean;
}

/**
 * Returns whether `node` is currently intersecting, and forwards every
 * observer fire to `onChange`.
 *
 * Takes the NODE, not a ref (convention C-1): a node created by a conditional
 * or by a presence-gated subtree is still `null` when a `[]`-deps effect
 * fires, and that effect never re-runs.
 *
 * A LAYOUT effect, not a passive one: the no-IntersectionObserver branch calls
 * `onChange(true)` synchronously, and a passive effect would paint one frame
 * of hidden content before the fail-visible answer landed. Constructing the
 * observer costs nothing measurable.
 *
 * The dependency array is exactly the core's own rebuild rule: `threshold`,
 * `rootMargin` and `root` are the observer's constructor arguments and force a
 * new one; `once` and `onChange` are read live on every fire and must NOT —
 * an inline `onChange` closure changes identity every render, and re-observing
 * for that alone would throw away more than intended. `firedOnce` lives in a
 * ref so it survives a rebuild but not an unmount, matching the core handle's
 * per-instance lifetime.
 *
 * SSR: `false`, matching an un-run observer. A consumer that needs the
 * revealed state in the server HTML uses the `initial="visible"` pattern
 * `Reveal` already has.
 */
export function useInView(node: Element | null, options: UseInViewOptions = {}): boolean {
	const { once, threshold, rootMargin, root, enabled = true, onChange } = options;

	const [inView, setInView] = useState(false);
	const onceRef = useLiveRef(once);
	const handleChange = useEventCallback(onChange);
	const firedOnce = useRef(false);

	// `threshold` is legitimately an array, so its identity is not a usable
	// dependency; the core compares the same way, through JSON.
	const thresholdKey = JSON.stringify(threshold ?? DEFAULT_THRESHOLD);

	useIsomorphicLayoutEffect(() => {
		if (!node || !enabled) return;
		// The core's own post-fire rule, hoisted to hook scope so a rebuild
		// (a changed threshold/rootMargin/root) cannot re-observe an element
		// whose single `once` fire has already been delivered.
		if (firedOnce.current) return;

		const handle = observeInView(node, {
			// A getter, not a captured value: `once` is read off this object on
			// every fire, so flipping it takes effect without a rebuild.
			get once() {
				return onceRef.current;
			},
			threshold,
			rootMargin,
			root,
			// Rest args, forwarded as received: the fail-visible branch calls
			// `onChange(true)` with ONE argument, and re-expanding it to
			// `(visible, entry)` would hand the consumer an explicit
			// `undefined` second argument the core never sent.
			onChange: (...args) => {
				const [visible] = args;
				setInView(visible);
				if (visible && (onceRef.current ?? true)) firedOnce.current = true;
				handleChange(...args);
			},
		});

		return () => {
			handle.destroy();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps -- `threshold` is
		// covered by `thresholdKey`; `once`/`onChange` are live by design.
	}, [node, enabled, thresholdKey, rootMargin, root]);

	return inView;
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
 * MatrixRain - Canvas2D "digital rain" background
 *
 * Columns of falling glyphs with a bright leading character and a dimmer
 * trailing one. The trail comes from repeatedly painting a low-opacity black
 * rectangle over the previous frame instead of clearing it, so `fadeOpacity`
 * controls trail length. The canvas fills its parent (`h-full w-full`) and
 * paints its own black background, so size it via a wrapping element.
 *
 * The frame loop pauses while the canvas is scrolled out of view and resumes
 * from the column state it left off at.
 */
export interface MatrixRainProps {
	/** Glyph color */
	color?: string;
	/** Fall speed multiplier (`< 1` slower, `> 1` faster) */
	speed?: number;
	/** Column density multiplier (higher = more, narrower columns) */
	density?: number;
	/** Font size of each glyph in pixels */
	glyphSize?: number;
	/** Opacity of the black overlay painted each frame — controls trail length */
	fadeOpacity?: number;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Seed for the glyph and column-position stream. The same seed always
	 * produces the same rain, which is what makes the effect reproducible in a
	 * test and identical across two mounts of the same instance. Change it to
	 * give two rains on one page different streams — the default is shared, so
	 * two `<MatrixRain />` with no seed start out alike.
	 */
	seed?: number;
}

const GLYPHS =
	"アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";

/**
 * mulberry32 — a tiny deterministic PRNG, standing in for the source's bare
 * `Math.random()`. Seeding costs nothing visually (the same uniform
 * distribution) and buys a rain that can be asserted on frame by frame, which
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

// Steps simulated (no rAF) before the single reduced-motion paint. One step
// advances every column by a row, so ~80 steps is a few screen heights of drops:
// every column has fallen, left its fade trail and (2.5% per step once below the
// bottom) restarted, which is the dense wall the live loop settles into. The
// stream is seeded, so the still stays deterministic.
const STILL_PRE_ROLL_STEPS = 80;

export function MatrixRain({
	color = "#00ff41",
	speed = 1.0,
	density = 1.0,
	glyphSize = 16,
	fadeOpacity = 0.05,
	className,
	seed = 1,
}: MatrixRainProps) {
	const [canvas, canvasRef] = useElementRef<HTMLCanvasElement>();

	// Read inside the running loop only. The Svelte `$effect` reads these three
	// exclusively from `draw()`, which runs from a rAF callback and is therefore
	// outside its tracking context — so they must NOT tear the loop down and
	// restart it when they change. `glyphSize` and `density` are read
	// synchronously by `init()` in the effect body, which is why they ARE effect
	// dependencies below: changing either genuinely re-columns the rain.
	const colorRef = useLiveRef(color);
	const speedRef = useLiveRef(speed);
	const fadeOpacityRef = useLiveRef(fadeOpacity);

	// Component-scoped in the source (`let frameCount = 0`), so it survives a
	// re-init rather than restarting the `speed < 1` frame-skip phase.
	const frameCountRef = useRef(0);

	// Reduced motion: one still frame instead of the rAF loop. A flip restarts the
	// effect below; the same `seed` re-seeds the same columns.
	const reducedMotion = useReducedMotion();

	// Set by the effect below while it holds an idle still frame, so a colour or
	// fade change can lay that still out again without tearing the effect down.
	const repaintStillRef = useRef<(() => void) | null>(null);
	const stillStyleRef = useRef({ color, fadeOpacity });

	useEffect(() => {
		if (!canvas) return;

		const context = canvas.getContext("2d");
		if (!context) return;
		// Re-bound with an explicit non-null type: `draw()` is a hoisted function
		// declaration, and TypeScript does not carry the null check above into one.
		const ctx: CanvasRenderingContext2D = context;

		const random = mulberry32(seed);

		const safeGlyphSize = Math.max(1, glyphSize);
		const safeDensity = Math.max(0.1, density);
		// Horizontal distance between two columns. `density` is documented as
		// "higher = more, narrower columns", so it DIVIDES the glyph width here:
		// doubling it halves the pitch, which both doubles the column count and
		// packs the streams tighter. The Svelte source multiplies instead, which
		// makes a higher density produce fewer, wider columns — the opposite of
		// what its own README describes. Deliberate divergence: the contract wins.
		const columnPitch = safeGlyphSize / safeDensity;

		let columns: number[] = [];
		let canvasW = 0;
		let canvasH = 0;
		let rafId = 0;

		// `charAt` rather than `GLYPHS[i]`: index-identical for every character
		// in the set, and typed `string` under `noUncheckedIndexedAccess`.
		function randomGlyph(): string {
			return GLYPHS.charAt(Math.floor(random() * GLYPHS.length));
		}

		function init(w: number, h: number) {
			const colCount = Math.max(1, Math.floor(w / columnPitch));
			columns = Array.from({ length: colCount }, () => Math.floor(random() * (h / safeGlyphSize)));
		}

		function step(advanceNow = false) {
			const w = canvasW;
			const h = canvasH;

			const currentColor = colorRef.current;
			const currentSpeed = speedRef.current;
			const currentFadeOpacity = fadeOpacityRef.current;

			// Fade trail
			ctx.fillStyle = `rgba(0, 0, 0, ${currentFadeOpacity})`;
			ctx.fillRect(0, 0, w, h);

			ctx.font = `${glyphSize}px monospace`;
			ctx.shadowBlur = 8;
			ctx.shadowColor = currentColor;

			const rowsPerFrame = Math.max(1, currentSpeed);
			frameCountRef.current++;

			// Only advance every N frames to control speed below 1x
			const shouldAdvance =
				advanceNow ||
				currentSpeed >= 1 ||
				frameCountRef.current % Math.round(1 / currentSpeed) === 0;

			if (shouldAdvance) {
				for (let i = 0; i < columns.length; i++) {
					const row = columns[i] as number;
					const x = i * columnPitch;
					const y = row * glyphSize;

					// Head character (bright white)
					ctx.fillStyle = "#ffffff";
					ctx.fillText(randomGlyph(), x, y);

					// Body glyph one step behind (dimmer)
					if (row > 1) {
						ctx.fillStyle = currentColor;
						ctx.fillText(randomGlyph(), x, y - glyphSize);
					}

					// Reset column when it exits bottom, with random delay
					if (y > h && random() > 0.975) {
						columns[i] = 0;
					} else {
						columns[i] = row + rowsPerFrame;
					}
				}
			}

			ctx.shadowBlur = 0;
		}

		function draw() {
			step();
			// One frame under reduced motion only if the preference flipped while a
			// frame was queued: paint it, then idle.
			if (reducedMotion) {
				rafId = 0;
				return;
			}
			rafId = requestAnimationFrame(draw);
		}

		// Pre-rolls the simulation, then leaves the canvas holding one still frame.
		// Every pre-roll step advances the rain: the live frame-skip cadence that
		// slows sub-1x speeds would otherwise skip all of them (speed 0.01 advances
		// once per 100 frames) and leave the still black.
		function paintStill() {
			for (let i = 0; i < STILL_PRE_ROLL_STEPS; i++) step(true);
		}

		// A queued frame is the loop's only "is it running" state, so `0` is the
		// idle sentinel — a real frame id is never 0. `start()` is therefore
		// safe to call again while the loop is already running.
		function start() {
			if (rafId !== 0) return;
			rafId = requestAnimationFrame(draw);
		}

		function stop() {
			if (rafId === 0) return;
			cancelAnimationFrame(rafId);
			rafId = 0;
		}

		// Set canvas size to container size with HiDPI scaling
		const resize = () => {
			const dpr = window.devicePixelRatio || 1;
			canvasW = canvas.clientWidth;
			canvasH = canvas.clientHeight;
			canvas.width = Math.floor(canvasW * dpr);
			canvas.height = Math.floor(canvasH * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.fillStyle = "black";
			ctx.fillRect(0, 0, canvasW, canvasH);
			init(canvasW, canvasH);
			// The repaint above wiped the canvas; an idle (reduced-motion) loop has
			// no queued frame to refill it, so paint the still frame now.
			if (reducedMotion) paintStill();
		};

		// Under reduced motion `resize()` paints the one still frame itself.
		resize();

		if (reducedMotion) {
			repaintStillRef.current = () => {
				ctx.fillStyle = "black";
				ctx.fillRect(0, 0, canvasW, canvasH);
				init(canvasW, canvasH);
				paintStill();
			};
		}

		const observer = new ResizeObserver(resize);
		observer.observe(canvas);

		if (!reducedMotion) start();

		// A rain used as a page background is off screen most of the time, and
		// every frame it paints there costs a full-canvas `fillRect` plus two
		// shadow-blurred `fillText` per column for nothing. Pause the loop while
		// the canvas is out of view and resume it on the way back: the trail is
		// an accumulation of fades over whatever is already on the canvas, so
		// resuming from the current column state needs no re-init and shows no
		// seam. `threshold: 0` — any sliver on screen counts as visible — and
		// `once: false`, because this has to keep reporting both ways.
		//
		// The loop still starts immediately rather than waiting for the first
		// observer callback: that callback lands a task later, and a background
		// that is already on screen should not hold a blank canvas until then.
		const inViewHandle = observeInView(canvas, {
			once: false,
			threshold: 0,
			onChange: (intersecting) => {
				if (intersecting) {
					if (!reducedMotion) start();
				} else stop();
			},
		});

		return () => {
			repaintStillRef.current = null;
			stop();
			inViewHandle.destroy();
			observer.disconnect();
		};
	}, [canvas, glyphSize, density, seed, reducedMotion, colorRef, speedRef, fadeOpacityRef]);

	// A colour or fade change is state, not motion: under reduce there is no loop
	// to pick it up, so repaint the idle still frame with the new values.
	useEffect(() => {
		const prev = stillStyleRef.current;
		if (prev.color === color && prev.fadeOpacity === fadeOpacity) return;
		stillStyleRef.current = { color, fadeOpacity };
		repaintStillRef.current?.();
	}, [color, fadeOpacity]);

	return <canvas ref={canvasRef} className={cn("block h-full w-full bg-black", className)} />;
}

export default MatrixRain
