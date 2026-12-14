"use client"

// BentoGrid — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { type HTMLAttributes, type ReactNode, useCallback, useState, type RefCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore, useInsertionEffect, type CSSProperties, type FocusEvent } from "react"
import { cn } from "@/lib/utils"

/**
 * Internal: the nested double frame both BentoGridItem and BentoGridCard are
 * drawn in. Not exported from index.ts — the two public tiles own their
 * content, this owns the chrome (outer hairline frame, inner lit panel, the
 * accent glow that rises from the bottom on hover, and the bottom-edge light
 * line).
 */
export interface BentoFrameProps extends HTMLAttributes<HTMLDivElement> {
	/** Classes for the outer frame (the grid item itself). */
	className?: string;
	/** Classes for the inner panel. */
	panelClass?: string;
	children?: ReactNode;
}

export function BentoFrame({
	className = "",
	panelClass = "",
	children,
	...rest
}: BentoFrameProps) {
	return (
		<div className={cn("bento-tile relative flex rounded-2xl p-1.5", className)} {...rest}>
			<div
				className={cn(
					"bento-panel relative isolate flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[10px]",
					panelClass
				)}
			>
				<span aria-hidden="true" className="bento-glow"></span>
				<span aria-hidden="true" className="bento-edge"></span>
				{children}
			</div>
		</div>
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
 * Per-item delay arithmetic for a staggered entrance — the one formula
 * Reveal's per-child stagger and TextRoll's per-grapheme roll both build on,
 * so "stagger from the center" or "stagger from the last item" means the
 * same thing everywhere in this family.
 *
 * Deliberately pure: no DOM, no timers, no side effects. A caller is expected
 * to call this once per item and write the result into a CSS custom property
 * or a transition `delay` param — this file never schedules anything itself.
 */

export type StaggerFrom = "first" | "last" | "center" | number;

/** How far item `index` sits from the stagger's origin, in item-steps
 * (not ms yet — `staggerDelay` multiplies this by the step). A numeric
 * `from` is honoured exactly as given, even outside `[0, count - 1]`:
 * clamping it would silently change what a caller asked for, and an
 * origin outside the list is a legitimate way to make one edge stagger in
 * later than the other. */
function distanceFromOrigin(index: number, count: number, from: StaggerFrom): number {
	if (from === "first") return index;
	if (from === "last") return count - 1 - index;
	if (from === "center") return Math.abs(index - (count - 1) / 2);
	return Math.abs(index - from);
}

/**
 * The delay (ms) item `index` of `count` should wait before starting its
 * own entrance, staggered by `step` ms per item away from `from`.
 *
 * `cap`, when given, is a TOTAL-delay ceiling reached by COMPRESSING the
 * step, never by clipping individual delays: `effStep = min(step, cap /
 * max(1, count - 1))`. A 40-item list at the usual 50ms/item step would
 * otherwise finish its LAST item's entrance 1950ms after the first one —
 * long enough to read as "the list is still loading", not "staggered".
 * Compressing the step instead keeps every item's delay proportional to
 * its distance from the origin (the ordering and relative spacing survive
 * intact), just packed into a shorter total window. The cap is computed
 * against `count - 1` regardless of `from` — exact for `"first"`/`"last"`
 * (whose maximum distance IS `count - 1`), and a safe (non-tight) bound
 * for `"center"` or a numeric origin inside the list, whose maximum
 * distance is smaller. An origin far outside the list can still exceed
 * the cap in absolute ms — a deliberate consequence of not clamping
 * `from` above, not a bug in the cap.
 */
export function staggerDelay(
	index: number,
	count: number,
	step: number,
	from: StaggerFrom = "first",
	cap?: number
): number {
	if (count <= 1) return 0;
	const effStep = cap === undefined ? step : Math.min(step, cap / Math.max(1, count - 1));
	return distanceFromOrigin(index, count, from) * effStep;
}

export interface BentoGridCardProps extends HTMLAttributes<HTMLDivElement> {
	name: string;
	description: string;
	href: string;
	cta: string;
	className?: string;
	icon?: ReactNode;
	background?: ReactNode;
}

export function BentoGridCard({
	name,
	description: desc,
	href,
	cta,
	className = "",
	icon,
	background,
	...rest
}: BentoGridCardProps) {
	return (
		<BentoFrame
			className={["group col-span-3", className].join(" ")}
			panelClass="justify-end"
			{...rest}
		>
			{/* Not aria-hidden and not inert: the slot can hold real, interactive content, as it always could. */}
			{background && <div className="absolute inset-0 -z-10 overflow-hidden">{background}</div>}

			<div className="bento-lift pointer-events-none relative z-10 flex flex-col gap-1 p-6">
				{icon && <div className="bento-icon mb-3 size-11 [&_svg]:size-5">{icon}</div>}
				<h3 className="text-lg font-medium tracking-tight text-neutral-900 dark:text-neutral-100">
					{name}
				</h3>
				<p className="max-w-lg text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
					{desc}
				</p>
				<a
					href={href}
					className="bento-cta pointer-events-auto mt-3 inline-flex w-fit items-center gap-1.5 rounded-md text-sm font-medium text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[var(--bento-accent,#8e9cff)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent dark:text-neutral-100"
				>
					{cta}
					<svg
						aria-hidden="true"
						viewBox="0 0 16 16"
						className="size-3.5 text-[var(--bento-accent,#8e9cff)]"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.6"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M3 8h9.5M8.5 4l4 4-4 4" />
					</svg>
				</a>
			</div>
		</BentoFrame>
	);
}

export interface BentoGridItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
	className?: string;
	header?: ReactNode;
	icon?: ReactNode;
	title?: ReactNode;
	description?: ReactNode;
}

export function BentoGridItem({
	className = "",
	header,
	icon,
	title,
	description,
	...rest
}: BentoGridItemProps) {
	return (
		<BentoFrame
			className={["group/bento row-span-1", className].join(" ")}
			panelClass="justify-between gap-4 p-4"
			{...rest}
		>
			{header}
			<div className="bento-lift relative">
				{(icon || title) && (
					<div className="mb-1.5 flex items-center gap-2.5">
						{icon && <div className="bento-icon size-8 [&_svg]:size-4">{icon}</div>}
						{title && (
							<div className="min-w-0 font-sans text-[15px] font-medium tracking-tight text-neutral-900 dark:text-neutral-100">
								{title}
							</div>
						)}
					</div>
				)}
				{description && (
					<div className="font-sans text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
						{description}
					</div>
				)}
			</div>
		</BentoFrame>
	);
}

export interface BentoGridProps extends HTMLAttributes<HTMLDivElement> {
	className?: string;
	/** Tiles fade up in a stagger the first time the grid scrolls into view. */
	reveal?: boolean;
	/** Colour of the hover glow, the lit bottom edge, the icon ring and the CTA arrow. Any CSS colour; writes `--bento-accent`. */
	accent?: string;
	children?: ReactNode;
}

/** ms per tile, and the total ceiling the stagger is compressed into. */
const STEP = 70;
const CAP = 420;

export function BentoGrid({
	className = "",
	reveal = true,
	accent,
	children,
	style,
	onFocus,
	...rest
}: BentoGridProps) {
	const [node, nodeRef] = useElementRef<HTMLDivElement>();
	const [shown, setShown] = useState(false);

	const reduced = useReducedMotion();
	const revealing = reveal && !reduced;

	// Index every direct element child: `--bento-i` (its position) and
	// `--bento-delay` (its capped stagger delay). Re-indexed when the child
	// list changes, so a list that grows stays in order.
	useEffect(() => {
		if (!node) return;
		const root = node;
		function apply() {
			const kids = Array.from(root.children).filter(
				(el): el is HTMLElement => el instanceof HTMLElement
			);
			kids.forEach((el, i) => {
				el.style.setProperty("--bento-i", String(i));
				el.style.setProperty(
					"--bento-delay",
					`${staggerDelay(i, kids.length, STEP, "first", CAP)}ms`
				);
			});
		}
		apply();
		const mo = new MutationObserver(apply);
		mo.observe(root, { childList: true });
		return () => {
			mo.disconnect();
			for (const el of Array.from(root.children)) {
				if (el instanceof HTMLElement) {
					el.style.removeProperty("--bento-i");
					el.style.removeProperty("--bento-delay");
				}
			}
		};
	}, [node]);

	useInView(node, {
		enabled: revealing && !shown,
		once: true,
		// Any pixel, not a fraction: a grid taller than ~12 viewports could never
		// show 8% of itself at once, and would stay hidden for good.
		threshold: 0,
		rootMargin: "0px 0px -6% 0px",
		onChange: (v) => {
			if (v) setShown(true);
		},
	});

	// Focus arriving inside a still-hidden grid reveals it at once, so a
	// keyboard user never tabs into invisible tiles. React's onFocus is the
	// bubbling focusin.
	function handleFocus(event: FocusEvent<HTMLDivElement>) {
		setShown(true);
		onFocus?.(event);
	}

	const mergedStyle =
		accent === undefined ? style : ({ ...style, "--bento-accent": accent } as CSSProperties);

	return (
		<div
			{...rest}
			ref={nodeRef}
			className={cn(
				"fancy-bento mx-auto grid max-w-7xl grid-cols-1 gap-4 md:auto-rows-[18rem] md:grid-cols-3",
				revealing && "bento-reveal",
				className
			)}
			data-state={
				revealing
					? shown
						? "shown"
						: "armed"
					: (rest as Record<string, string | undefined>)["data-state"]
			}
			style={mergedStyle}
			onFocus={handleFocus}
		>
			{children}
		</div>
	);
}

// ---- upstream stylesheet (bento-frame.css, bento-grid.css), mounted once per document ----
const FANCY_UI_STYLES = `/* bento-frame.css */
/*
 * Ported from BentoFrame.svelte's <style> block. Every rule is anchored on
 * the tile's own root class (.bento-tile). The source's compiler-scoped
 * \`.bento-panel\`, \`.bento-glow\` and \`.bento-edge\` selectors are written here
 * as descendants of \`.bento-tile\` (port-added anchor); \`:global(...)\` parts
 * become plain selectors, since this file is global CSS to begin with.
 */

/*
 * Colour plumbing. \`--_accent\` reads the public \`--bento-accent\` (written by
 * BentoGrid's \`accent\` prop, or set by a consumer on any ancestor via class)
 * with a soft periwinkle fallback. \`--_core\` is the white-hot centre of the
 * glow, mixed from the accent.
 */
.bento-tile {
	--_accent: var(--bento-accent, #8e9cff);
	--_core: color-mix(in oklab, var(--_accent) 45%, white);
	--_frame-bg: var(--bento-frame-bg, #f6f6f7);
	--_frame-line: var(--bento-frame-line, rgba(0, 0, 0, 0.08));
	--_panel-bg: var(--bento-panel-bg, #fdfdfd);
	--_panel-line: var(--bento-panel-line, rgba(0, 0, 0, 0.07));
	--_panel-top: rgba(255, 255, 255, 0.95);
	--_panel-top-edge: rgba(255, 255, 255, 1);
	--_glow-peak: 0.3;

	background: var(--_frame-bg);
	border: 1px solid var(--_frame-line);
	box-shadow:
		0 1px 2px rgba(15, 15, 20, 0.04),
		0 12px 32px -18px rgba(15, 15, 20, 0.14);
	transition: border-color 300ms cubic-bezier(0.4, 0, 0.2, 1); /* EASINGS.inout */
}

.dark .bento-tile {
	--_frame-bg: var(--bento-frame-bg, #0f0f10);
	--_frame-line: var(--bento-frame-line, rgba(255, 255, 255, 0.08));
	--_panel-bg: var(--bento-panel-bg, #141416);
	--_panel-line: var(--bento-panel-line, rgba(255, 255, 255, 0.06));
	--_panel-top: rgba(255, 255, 255, 0.06);
	--_panel-top-edge: rgba(255, 255, 255, 0.08);
	--_glow-peak: 0.35;
	box-shadow:
		0 1px 2px rgba(0, 0, 0, 0.4),
		0 18px 40px -22px rgba(0, 0, 0, 0.7);
}

/* Inner panel: its own hairline plus a soft top light. */
.bento-tile .bento-panel {
	background: linear-gradient(180deg, var(--_panel-top), transparent 40%), var(--_panel-bg);
	border: 1px solid var(--_panel-line);
	box-shadow: inset 0 1px 0 var(--_panel-top-edge);
}

/* The glow: a blurred accent radial parked below the panel's bottom edge,
   white-hot at its centre. Hover raises it 40% → 0 and fades it in. */
.bento-tile .bento-glow {
	position: absolute;
	z-index: -1;
	left: -10%;
	right: -10%;
	bottom: -22%;
	height: 78%;
	pointer-events: none;
	background: radial-gradient(
		65% 85% at 50% 100%,
		var(--_core) 0%,
		var(--_accent) 30%,
		color-mix(in oklab, var(--_accent) 40%, transparent) 55%,
		transparent 80%
	);
	filter: blur(24px);
	opacity: 0;
	transform: translate3d(0, 40%, 0);
	transition:
		opacity 500ms cubic-bezier(0.4, 0, 0.2, 1),
		transform 700ms cubic-bezier(0.16, 1, 0.3, 1); /* EASINGS.out */
}

/* The bottom edge catches the light as the glow arrives. */
.bento-tile .bento-edge {
	position: absolute;
	left: 14%;
	right: 14%;
	bottom: 0;
	height: 1px;
	pointer-events: none;
	background: linear-gradient(
		90deg,
		transparent,
		var(--_accent) 25%,
		var(--_core) 50%,
		var(--_accent) 75%,
		transparent
	);
	opacity: 0;
	transition: opacity 500ms cubic-bezier(0.4, 0, 0.2, 1);
}

.bento-tile:hover,
.bento-tile:focus-within {
	--_frame-line: var(--bento-frame-line-hover, rgba(0, 0, 0, 0.12));
}
.dark .bento-tile:hover,
.dark .bento-tile:focus-within {
	--_frame-line: var(--bento-frame-line-hover, rgba(255, 255, 255, 0.13));
}

.bento-tile:hover .bento-glow,
.bento-tile:focus-within .bento-glow {
	opacity: var(--_glow-peak);
	transform: translate3d(0, 0, 0);
}
.bento-tile:hover .bento-edge,
.bento-tile:focus-within .bento-edge {
	opacity: 0.85;
}

/*
 * Shared content parts, styled here so Item and Card stay identical.
 * They live in the tiles' own markup.
 */

/* Content lift. */
.bento-tile .bento-lift {
	transition: transform 500ms cubic-bezier(0.16, 1, 0.3, 1);
}

/* The icon sits in a small inset tile: darker well, inset hairline. */
.bento-tile .bento-icon {
	display: grid;
	place-items: center;
	flex: none;
	border-radius: 10px;
	color: #71717a;
	background: #f0f0f2;
	border: 1px solid rgba(0, 0, 0, 0.07);
	box-shadow:
		inset 0 1px 2px rgba(0, 0, 0, 0.06),
		0 1px 0 rgba(255, 255, 255, 0.9);
	transition:
		color 300ms cubic-bezier(0.4, 0, 0.2, 1),
		border-color 300ms cubic-bezier(0.4, 0, 0.2, 1),
		background-color 300ms cubic-bezier(0.4, 0, 0.2, 1),
		box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
.dark .bento-tile .bento-icon {
	color: #8a8a93;
	background: #0b0b0c;
	border-color: rgba(255, 255, 255, 0.07);
	box-shadow:
		inset 0 1px 3px rgba(0, 0, 0, 0.6),
		0 1px 0 rgba(255, 255, 255, 0.04);
}
.bento-tile:is(:hover, :focus-within) .bento-icon {
	color: #18181b;
	background: #fff;
	border-color: color-mix(in oklab, var(--_accent) 45%, rgba(0, 0, 0, 0.08));
	box-shadow:
		inset 0 1px 2px rgba(0, 0, 0, 0.04),
		0 0 0 3px color-mix(in oklab, var(--_accent) 14%, transparent);
}
.dark .bento-tile:is(:hover, :focus-within) .bento-icon {
	color: #fafafa;
	background: #19191c;
	border-color: color-mix(in oklab, var(--_accent) 40%, rgba(255, 255, 255, 0.1));
	box-shadow:
		inset 0 1px 0 rgba(255, 255, 255, 0.06),
		0 0 14px -4px color-mix(in oklab, var(--_accent) 55%, transparent);
}

/* The CTA slides in from the left and fades up. */
.bento-tile .bento-cta {
	opacity: 0;
	transform: translate3d(-8px, 0, 0);
	transition:
		opacity 400ms cubic-bezier(0.4, 0, 0.2, 1),
		transform 500ms cubic-bezier(0.16, 1, 0.3, 1),
		color 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
.bento-tile:is(:hover, :focus-within) .bento-cta {
	opacity: 1;
	transform: translate3d(0, 0, 0);
}
/* No hover on touch screens: keep the CTA visible. */
@media (hover: none) {
	.bento-tile .bento-cta {
		opacity: 1;
		transform: none;
	}
}

@media (prefers-reduced-motion: no-preference) {
	.bento-tile:is(:hover, :focus-within) .bento-lift {
		transform: translate3d(0, -6px, 0);
	}
}

/* Reduced motion: the glow still arrives, but only as a fade — it sits in
   its final place from the start. */
@media (prefers-reduced-motion: reduce) {
	.bento-tile .bento-glow {
		transform: none;
		transition: opacity 300ms linear;
	}
	.bento-tile .bento-cta {
		transform: none;
		transition: opacity 300ms linear;
	}
	.bento-tile .bento-lift {
		transition: none;
	}
}

/* bento-grid.css */
/*
 * Ported from BentoGrid.svelte's <style> block. The rules were already
 * anchored on the grid's own root class (.fancy-bento) there; Svelte's
 * \`:global(*)\` child selector becomes a plain \`*\`.
 *
 * The hidden state exists only for viewers who allow motion and whose
 * browser runs scripts — everyone else gets the resting, visible grid
 * without waiting on JS. Transforms and opacity only.
 */
@media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
	.fancy-bento.bento-reveal[data-state="armed"] > * {
		opacity: 0;
		transform: translate3d(0, 18px, 0) scale(0.985);
	}
	.fancy-bento.bento-reveal[data-state="shown"] > * {
		transition:
			opacity 600ms cubic-bezier(0.4, 0, 0.2, 1),
			transform 800ms cubic-bezier(0.16, 1, 0.3, 1),
			border-color 300ms cubic-bezier(0.4, 0, 0.2, 1); /* DURATIONS.entrance, EASINGS.out */
		transition-delay: var(--bento-delay, 0ms), var(--bento-delay, 0ms), 0ms;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-bento-grid-styles")) {
	const style = document.createElement("style");
	style.id = "ft-bento-grid-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default BentoGrid
