"use client"

// Magnetic — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useRef, type Ref, type RefCallback, useState, useInsertionEffect, useEffect, useLayoutEffect, useSyncExternalStore, forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react"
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
 * Props for Magnetic — a generic single-child wrapper that translates its
 * child toward the pointer while the pointer sits inside an activation
 * field larger than the child's own box, and springs back to rest once
 * the pointer leaves. The field is the child's bounding rect inflated by
 * `radius` on every side (not a circular distance-from-center test) so a
 * wide button and a small icon feel equally "magnetic" at their edges.
 *
 * There is deliberately no keyboard/focus equivalent: unlike Reveal
 * (which reveals on `focusin`), Magnetic never *reacts* to focus —
 * `focusin` triggers nothing, and Tab never starts, stops, or changes a
 * pull. That is not the same claim as "focus always finds it at rest":
 * if a fine pointer happens to be resting inside the field when focus
 * arrives, the child is already displaced by that pointer, and Tab lands
 * on it there — the resting position is the pointer's, not the layout's.
 * Pointer attraction is a fine-pointer affordance, not a state to
 * replicate for every input method. See `README.md` for the full
 * reasoning.
 */
export interface MagneticProps extends HTMLAttributes<HTMLDivElement> {
	/** Additional CSS classes, merged onto the static outer wrapper. */
	className?: string;
	/** Pull multiplier applied to the pointer's offset from the child's center. Higher = a more aggressive follow. */
	strength?: number;
	/** Pixels the activation field extends beyond the outer element's own box, on every side. Also sizes the (transparent by default) `::before` halo. */
	radius?: number;
	/** Per-axis clamp (px) on the translated offset — a hard travel cap independent of element geometry, `radius`, or `strength`. */
	max?: number;
	/** Disables the pull: no listeners are attached at all, and both translation vars are pinned at `0px`. Never touches the wrapped child's own `disabled` state. */
	disabled?: boolean;
	/** The single wrapped element — a button, icon link, or card. */
	children: ReactNode;
}

// Literal defaults, also the "has this prop actually been customized"
// baseline for the inline `--ft-magnetic-radius` var below (see the
// common contract's "per-component var written inline only when the
// prop is provided" rule) — an instance left at the default must not
// shadow a page-level `--ft-magnetic-radius` override with its own
// hardcoded copy of the same number.
const DEFAULT_STRENGTH = 0.35;
const DEFAULT_RADIUS = 40;
const DEFAULT_MAX = 24;

function clamp(value: number, bound: number): number {
	return Math.min(bound, Math.max(-bound, value));
}

export const Magnetic = forwardRef<HTMLDivElement, MagneticProps>(function Magnetic(
	{
		className,
		strength = DEFAULT_STRENGTH,
		radius = DEFAULT_RADIUS,
		max = DEFAULT_MAX,
		disabled = false,
		children,
		style,
		...restProps
	},
	forwardedRef
) {
	// The outer node is the stable reference frame every frame's
	// `getBoundingClientRect()` reads against; the inner node is the ONLY
	// node that ever receives `transform` — if the halo or the activation
	// math lived on a node that itself moved, the field would desync from
	// the pull and visually "chase" the pointer.
	const [outer, outerRefCallback] = useElementRef<HTMLDivElement>();
	const [inner, innerRefCallback] = useElementRef<HTMLDivElement>();
	const composedOuterRef = useComposedRefs(forwardedRef, outerRefCallback);

	const [magnetState, setMagnetState] = useState<"idle" | "active">("idle");
	// Tracks whether the field is actually holding a non-rest pull that a
	// future `release()` would need to zero out. Deliberately NOT the same
	// thing as `magnetState === "active"`: right after mount the state is
	// already "idle" but the vars have never been written at all (still the
	// empty string, not the literal "0px"), so the very first out-of-field
	// frame must still be allowed through once. Starts `true` for exactly
	// that reason; `release()` clears it, the active branch below re-arms it.
	const needsRelease = useRef(true);

	const reduced = useReducedMotion();
	// Read live by the frame handler so a mid-interaction prop change is
	// honored on the very next frame without rebuilding the listener stack —
	// the counterpart of the source component's live prop reads.
	const strengthRef = useLiveRef(strength);
	const maxRef = useLiveRef(max);

	// The entire pointer-tracking stack — IntersectionObserver, the window
	// `pointermove` listener, the document `pointerleave` safety net — exists
	// only while Magnetic is actually capable of moving anything. Disabled
	// and reduced-motion both gate at this single point (rather than being
	// threaded through each listener separately) so "no listeners attached"
	// is one branch to verify, not three, and so flipping either prop
	// mid-interaction tears everything down through the same cleanup path
	// an unmount would use.
	useEffect(() => {
		if (!outer || !inner) return;

		/**
		 * Zeroes the translation and flips back to idle. One function for every
		 * release path — pointer left the inflated rect, the pointer left the
		 * whole document, a listener teardown, `disabled`/reduced-motion turning
		 * on mid-interaction — so none of them can disagree about what
		 * "released" actually means. Vars are written as the literal `0px`
		 * (never removed), matching the CSS's own `0px` fallback exactly.
		 */
		function release() {
			setMagnetState("idle");
			inner?.style.setProperty("--ft-magnetic-x", "0px");
			inner?.style.setProperty("--ft-magnetic-y", "0px");
			needsRelease.current = false;
		}

		if (disabled || reduced) {
			release();
			return;
		}

		const handlePointerMove = rafThrottle((event: PointerEvent) => {
			// A touch pointer resting on the field (or a second/third simultaneous
			// touch point) is not "hovering near" anything — it is either about to
			// tap or already part of a multi-touch gesture neither of which this
			// affordance should react to.
			if (event.pointerType === "touch" || !event.isPrimary) return;

			// Re-measured every frame rather than cached at listener-attach time:
			// a layout shift under the pointer (reflow, a sibling resizing) must
			// never leave the field testing a stale rect.
			const rect = outer.getBoundingClientRect();
			const { clientX: px, clientY: py } = event;
			const inField =
				px >= rect.left - radius &&
				px <= rect.right + radius &&
				py >= rect.top - radius &&
				py <= rect.bottom + radius;

			if (!inField) {
				// Only pay for the write path (a forced `getBoundingClientRect()` is
				// already unavoidable above, but `release()` also does two CSSOM
				// `style.setProperty()` calls) when there is actually something to
				// release — otherwise every `pointermove` anywhere on the page, for
				// the entire time an instance is on screen, dirties this element's
				// style every frame for no reason.
				if (needsRelease.current) release();
				return;
			}

			const centerX = rect.left + rect.width / 2;
			const centerY = rect.top + rect.height / 2;
			const pullX = clamp((px - centerX) * strengthRef.current, maxRef.current);
			const pullY = clamp((py - centerY) * strengthRef.current, maxRef.current);

			setMagnetState("active");
			needsRelease.current = true;
			inner.style.setProperty("--ft-magnetic-x", `${pullX}px`);
			inner.style.setProperty("--ft-magnetic-y", `${pullY}px`);
		});

		let windowListenerAttached = false;

		function attach() {
			if (windowListenerAttached) return;
			windowListenerAttached = true;
			window.addEventListener("pointermove", handlePointerMove, { passive: true });
		}
		function detach() {
			if (!windowListenerAttached) return;
			windowListenerAttached = false;
			window.removeEventListener("pointermove", handlePointerMove);
			release();
		}

		// The framework-free core is called directly (not through `useInView`):
		// the observer must not exist AT ALL while disabled or reduced-motion
		// (this effect's own guard above), and the hook has no way to skip
		// construction without also giving up the attach/detach pairing below.
		//
		// `rootMargin` is inflated by `radius` (not left at the foundation's
		// own default) so a Magnetic instance sitting just outside the
		// viewport — but whose activation field already pokes into it — still
		// gets its window listener attached; a plain "is the raw box on
		// screen" test would otherwise miss that edge case entirely.
		const ioHandle = observeInView(outer, {
			once: false,
			threshold: 0,
			rootMargin: `${radius}px`,
			onChange: (intersecting) => {
				if (intersecting) attach();
				else detach();
			},
		});

		// A pointer dragged off to OS chrome or another window never fires
		// another `pointermove` inside this page — without this, the last
		// computed pull would freeze on screen instead of releasing.
		// `pointerleave` (not `mouseleave`) is the event that actually fires
		// when the pointer leaves the whole document, not just one element.
		document.addEventListener("pointerleave", release, { passive: true });

		// `pointerleave` alone misses a keyboard tab switch (Cmd/Alt+Tab,
		// Ctrl+Tab): no pointer crosses any boundary, so nothing above fires,
		// and the pull would otherwise freeze mid-travel until the pointer
		// moves again on return. `window`'s `blur` fires whenever the page
		// loses focus for any reason — including, but not limited to, a tab
		// switch — so it releases that case too.
		window.addEventListener("blur", release, { passive: true });

		return () => {
			ioHandle.destroy();
			detach();
			document.removeEventListener("pointerleave", release);
			window.removeEventListener("blur", release);
			handlePointerMove.cancel();
		};
		// `strength`/`max` are read live through refs on every frame and must
		// not tear the listener stack down; `radius` changes the observer's
		// own rootMargin, so it rebuilds — matching the source's reactivity.
	}, [outer, inner, disabled, reduced, radius, strengthRef, maxRef]);

	const mergedStyle =
		radius === DEFAULT_RADIUS
			? style
			: ({ ...style, "--ft-magnetic-radius": `${radius}px` } as CSSProperties);

	return (
		<div
			ref={composedOuterRef}
			className={cn("ft-magnetic", className)}
			{...restProps}
			style={mergedStyle}
			data-state={magnetState}
			data-disabled={disabled ? "true" : undefined}
		>
			<div ref={innerRefCallback} className="ft-magnetic-inner">
				{children}
			</div>
		</div>
	);
});

// ---- upstream stylesheet (magnetic.css), mounted once per document ----
const FANCY_UI_STYLES = `/* magnetic.css */
/*
 * \`inline-block\` on both nodes: a block-level wrapper would force a line
 * break around an inline child (an icon link sitting mid-sentence), but
 * the inner node still needs a real box for \`transform\` to apply to at
 * all — \`display: contents\` (no box) would make the translation a no-op.
 */
.ft-magnetic {
	position: relative;
	display: inline-block;
}

/*
 * The activation field's visual footprint, sized to match the geometry
 * \`radius\` actually drives. Fully inert by construction: \`pointer-events:
 * none\` means no real hit-testable box is ever enlarged, so a generous
 * \`radius\` can never start stealing clicks or hovers from a neighbour —
 * only the halo's own (default: invisible) paint grows. Lives on the
 * OUTER (never-transformed) node so it never drifts out of sync with the
 * activation math, which is always measured against the outer's own
 * untransformed rect.
 */
.ft-magnetic::before {
	content: "";
	position: absolute;
	inset: calc(
		-1 * var(--ft-magnetic-radius, 40px)
	); /* tokens: Magnetic's own default radius (40) — no tokens.ts entry, geometry is per-component */
	pointer-events: none;
	/* No \`background\` declared here (not even \`transparent\`, which is the
	   property's own initial value and so changes nothing by omitting it):
	   leaving the property undeclared means a consumer's own
	   \`.ft-magnetic::before\` rule is the ONLY one setting it, which is what
	   makes README's halo recipe (and the contract's promise of it)
	   actually work without a specificity fight. */
	border-radius: inherit;
}

.ft-magnetic-inner {
	/* \`position: relative\` unconditionally (not just under the transform
	   media queries below): \`::before\` is \`position: absolute\`, so per
	   CSS 2.1 §"painting order" it is ALWAYS painted in the positioned
	   layer. Without this, \`.ft-magnetic-inner\` is only in that same layer
	   while its \`transform\` creates a stacking context — true under
	   \`no-preference\` + \`hover: hover\`, false under reduced motion and
	   under \`(hover: none)\` (\`transform: none\`) — so the halo would paint
	   OVER the child in exactly those two states. Making the inner node
	   positioned too keeps both boxes in the positioned layer, painted in
	   tree order (halo, an earlier sibling, first) in all four
	   combinations, regardless of whether a transform happens to be live. */
	position: relative;
	display: inline-block;
}

@media (prefers-reduced-motion: no-preference) {
	.ft-magnetic-inner {
		transform: translate(var(--ft-magnetic-x, 0px), var(--ft-magnetic-y, 0px));
	}

	/* An eased curve, not \`transition: none\`: the target is rewritten every
	   frame, so this smoothing reads as slight inertia (a hand-held jitter
	   does not become a control jitter) rather than a delay — replaying
	   raw rAF-sampled pointer motion one-to-one would twitch, not follow. */
	.ft-magnetic[data-state="active"] .ft-magnetic-inner {
		transition: transform var(--ft-duration-fast, 150ms)
			var(--ft-ease-inout, cubic-bezier(0.4, 0, 0.2, 1)); /* tokens.DURATIONS.fast / tokens.EASINGS.inout */
		will-change: transform;
	}

	/* Slower on release: the element settles back to rest rather than
	   snapping off, and reads as "let go" instead of "cut short". */
	.ft-magnetic[data-state="idle"] .ft-magnetic-inner {
		transition: transform var(--ft-duration-base, 300ms)
			var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1)); /* tokens.DURATIONS.base / tokens.EASINGS.out */
	}
}

/* Coarse pointers (touchscreens without a mouse) never see a pull at
   all, in addition to the \`pointerType === "touch"\` guard in JS above —
   defense in depth, not redundant: a stylus/pen pointer type is not
   ignored by the JS guard, but a touch-only device still has no hover
   capability to drive a meaningful follow. */
@media (hover: none) {
	.ft-magnetic-inner {
		transform: none;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-magnetic-styles")) {
	const style = document.createElement("style");
	style.id = "ft-magnetic-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default Magnetic
