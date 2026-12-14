"use client"

// ChatPanel — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { forwardRef, type ReactNode, useCallback, useInsertionEffect, useRef, useEffect, useLayoutEffect, useSyncExternalStore, useState, type RefCallback, useMemo } from "react"
import { cn } from "@/lib/utils"

/**
 * Props for ChatEmptyState
 */
export interface ChatEmptyStateProps {
	/** The greeting, read as the heading of the empty conversation. */
	title?: string;
	/** A line under the greeting saying what this assistant is for. */
	description?: string;
	/** Decorative mark above the greeting, replacing the default sparkle. */
	icon?: ReactNode;
	/** Rendered under the description — where `PromptSuggestions` belongs. */
	children?: ReactNode;
	/** Additional CSS classes */
	className?: string;
}

export const ChatEmptyState = forwardRef<HTMLDivElement, ChatEmptyStateProps>(
	function ChatEmptyState(
		{ title = "How can I help?", description, icon, children, className },
		ref
	) {
		return (
			<div
				ref={ref}
				className={cn(
					"ft-empty text-muted-foreground flex h-full flex-col items-center justify-center gap-3 px-6 py-16 text-center",
					className
				)}
			>
				{/*
				 * Decorative by definition: the greeting below carries the meaning, so
				 * the mark is hidden from the accessibility tree whether it is ours or
				 * a consumer's.
				 */}
				<span className="ft-empty-icon" aria-hidden="true">
					{icon ?? (
						<svg
							className="size-8 opacity-60"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M11 5 12.6 10.9 18.5 12.5 12.6 14.1 11 20 9.4 14.1 3.5 12.5 9.4 10.9Z" />
							<path d="M18.5 3 19.1 5.4 21.5 6 19.1 6.6 18.5 9 17.9 6.6 15.5 6 17.9 5.4Z" />
						</svg>
					)}
				</span>

				<h2 className="ft-empty-title text-foreground text-lg font-semibold text-balance">
					{title}
				</h2>

				{description ? (
					<p className="ft-empty-description max-w-prose text-sm leading-relaxed text-balance">
						{description}
					</p>
				) : null}

				{children ? (
					<div className="ft-empty-extra mt-2 flex w-full flex-col items-center">{children}</div>
				) : null}
			</div>
		);
	}
);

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
 * Autoscroll (scroll anchor)
 *
 * Keeps a scrollable container pinned to its bottom edge while new content
 * streams in, and lets go the moment the reader scrolls up to look back.
 *
 * "Stuck" is a pure function of the distance from the bottom, recomputed on
 * every scroll event. There is no programmatic-scroll flag to get out of
 * sync: whatever the scrollbar says is the truth. It stays a closure
 * variable in `attachAutoscroll` — never React state — for exactly that
 * reason.
 */


export interface AutoscrollOptions {
	/** Set to false to release the container and disconnect every listener. */
	enabled?: boolean;
	/** How close to the bottom (px) still counts as pinned. */
	bottomThreshold?: number;
	/**
	 * Start pinned and jump to the bottom on connect, whatever the
	 * container's scroll position says. For a region that mounts with
	 * content already in it — a reasoning trace joined mid-stream, a
	 * replayed transcript — a fresh container sits at scrollTop 0, which
	 * reads as "the reader scrolled up" and would leave every later chunk
	 * stranded at the top.
	 */
	pinOnConnect?: boolean;
	/** Called only when the pinned state flips, never on every scroll. */
	onStickChange?: (stuck: boolean) => void;
}

const DEFAULT_BOTTOM_THRESHOLD = 40;

/** Jump a container to its bottom. Smooth by default. */
export function scrollToBottom(node: HTMLElement, behavior: ScrollBehavior = "smooth"): void {
	if (typeof node.scrollTo === "function") {
		node.scrollTo({ top: node.scrollHeight, behavior });
	} else {
		node.scrollTop = node.scrollHeight;
	}
}

export interface AutoscrollHandle {
	update(next: AutoscrollOptions): void;
	destroy(): void;
}

export function attachAutoscroll(node: HTMLElement, opts: AutoscrollOptions = {}): AutoscrollHandle {
	let options = opts;
	let frame: number | null = null;
	let mutations: MutationObserver | null = null;
	let resizes: ResizeObserver | null = null;
	let connected = false;

	function isAtBottom(): boolean {
		const threshold = options.bottomThreshold ?? DEFAULT_BOTTOM_THRESHOLD;
		return node.scrollHeight - node.scrollTop - node.clientHeight <= threshold;
	}

	// Content that fits its container counts as pinned.
	let stuck = isAtBottom();

	function handleScroll(): void {
		const next = isAtBottom();
		if (next === stuck) return;
		stuck = next;
		options.onStickChange?.(next);
	}

	function pin(): void {
		frame = null;
		// The reader may have scrolled away between the mutation and this
		// frame.
		if (!stuck) return;
		// Always instant: a smooth scroll still in flight reads as "not at
		// the bottom" on the next scroll event, which would unstick us
		// mid-animation.
		node.scrollTop = node.scrollHeight;
	}

	function schedulePin(): void {
		if (!stuck || frame !== null) return;
		frame = requestAnimationFrame(pin);
	}

	/*
	 * The container itself has a fixed height, so watching only it misses
	 * every way already-rendered content grows without touching the child
	 * list: an image finishing its download, a web font swapping in, a row
	 * expanding under CSS. Watching the rows too catches those, and tracking
	 * them through the mutation records keeps the cost proportional to what
	 * changed rather than re-walking the whole transcript on every streamed
	 * token.
	 */
	function observeRows(records: MutationRecord[]): void {
		if (!resizes) return;
		for (const record of records) {
			if (record.target !== node) continue;
			for (const added of record.addedNodes) {
				if (added instanceof Element) resizes.observe(added);
			}
			for (const removed of record.removedNodes) {
				if (removed instanceof Element) resizes.unobserve(removed);
			}
		}
	}

	/*
	 * Content can reach the bottom edge without anyone scrolling — a row
	 * removed, a collapsed block, a container that grew taller than its
	 * content. Nothing fires a scroll event for that, so without this the
	 * container stays released for good. Only ever re-sticks: growth
	 * momentarily puts new content below the viewport, and unsticking on
	 * that would cancel the very pin it is about to do.
	 */
	function restick(): void {
		if (stuck || !isAtBottom()) return;
		stuck = true;
		options.onStickChange?.(true);
	}

	function handleMutations(records: MutationRecord[]): void {
		observeRows(records);
		restick();
		schedulePin();
	}

	function handleResize(): void {
		restick();
		schedulePin();
	}

	function connect(): void {
		if (connected) return;
		connected = true;
		if (options.pinOnConnect) {
			stuck = true;
			node.scrollTop = node.scrollHeight;
		}
		node.addEventListener("scroll", handleScroll, { passive: true });
		mutations = new MutationObserver(handleMutations);
		mutations.observe(node, { childList: true, subtree: true, characterData: true });
		if (typeof ResizeObserver !== "undefined") {
			resizes = new ResizeObserver(handleResize);
			resizes.observe(node);
			for (const row of node.children) resizes.observe(row);
		}
	}

	function disconnect(): void {
		connected = false;
		node.removeEventListener("scroll", handleScroll);
		mutations?.disconnect();
		mutations = null;
		resizes?.disconnect();
		resizes = null;
		if (frame !== null) {
			cancelAnimationFrame(frame);
			frame = null;
		}
	}

	if (options.enabled !== false) connect();

	return {
		update(next: AutoscrollOptions = {}) {
			const wasConnected = connected;
			options = next;
			if (next.enabled === false) {
				disconnect();
				return;
			}
			connect();
			// A threshold handed over mid-flight changes the answer to "is
			// this pinned?" with nothing else moving, and connect() is a
			// no-op on an already-connected container, so the reading is
			// refreshed here.
			if (wasConnected) handleScroll();
		},
		destroy: disconnect,
	};
}

// =============================================================================
// Hook
// =============================================================================

/**
 * Keeps `node` pinned to its bottom edge while content streams in. Mounts
 * and destroys the core in a layout effect — `pinOnConnect`'s jump writes
 * `scrollTop`, and a post-paint write is a visible jump — and re-syncs
 * whenever an option that changes the pinning rules changes.
 */
export function useAutoscroll(node: HTMLElement | null, options: AutoscrollOptions = {}): void {
	const handleRef = useRef<AutoscrollHandle | null>(null);
	const onStickChange = useEventCallback(options.onStickChange);

	useIsomorphicLayoutEffect(() => {
		if (!node) return;
		const handle = attachAutoscroll(node, { ...options, onStickChange });
		handleRef.current = handle;
		return () => {
			handle.destroy();
			handleRef.current = null;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [node]);

	useIsomorphicLayoutEffect(() => {
		handleRef.current?.update({ ...options, onStickChange });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [node, options.enabled, options.bottomThreshold, onStickChange]);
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

// Framework-agnostic floating-element positioning: given an anchor rect and
// the size of a floating element (popover / tooltip / menu), computes the
// x/y coordinates that place it on the requested side, aligned against the
// anchor, offset away from it, flipped to the opposite side when it would
// overflow the viewport, and clamped so it never renders off-screen.
//
// `computePosition` is a pure function: it takes a DOMRect-shaped anchor and
// plain dimensions, so it is fully testable without a DOM. `attachAnchorPosition`
// is the framework-free core that wires it up to a live anchor element; the
// React binding lives in `use-anchor-position.ts`.
//
// Usage:
//   const { x, y, side } = computePosition(anchorEl.getBoundingClientRect(), { width: 200, height: 40 });
//
//   const handle = attachAnchorPosition(node, { anchor: () => anchorEl, side: "bottom" });

export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";

export interface ComputePositionOptions {
	/** Side of the anchor to place the floating element on. Defaults to "bottom". */
	side?: Side;
	/** Alignment along the cross axis of `side`. Defaults to "center". */
	align?: Align;
	/** Gap in pixels between the anchor and the floating element. Defaults to 8. */
	offset?: number;
	/** Viewport bounds used for flip/anchorPositionClamp. Defaults to `window` when available, otherwise unbounded (SSR). */
	viewport?: { width: number; height: number };
	/** Flip to the opposite side when the requested side would overflow the viewport. Defaults to true. */
	flip?: boolean;
}

export interface ComputePositionResult {
	x: number;
	y: number;
	/** The side actually used, which may differ from the requested one when flipped. */
	side: Side;
	/**
	 * The cross-axis alignment the element actually ended up with, which
	 * differs from the requested one whenever clamping slid it along that
	 * axis. Read it — not the requested `align` — for anything that has to
	 * point back at the anchor, such as a transform origin or a caret.
	 */
	align: Align;
}

const OPPOSITE_SIDE: Record<Side, Side> = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left",
};

function isHorizontalSide(side: Side): boolean {
	return side === "top" || side === "bottom";
}

function anchorPositionClamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(value, max));
}

function getDefaultViewport(): { width: number; height: number } {
	if (typeof window !== "undefined") {
		return { width: window.innerWidth, height: window.innerHeight };
	}
	// SSR fallback: no viewport to overflow against, so flip/anchorPositionClamp become no-ops.
	return { width: Number.POSITIVE_INFINITY, height: Number.POSITIVE_INFINITY };
}

/** Whether placing the floating element on `side` would overflow the viewport. */
function overflows(
	side: Side,
	anchor: DOMRect,
	floating: { width: number; height: number },
	offset: number,
	viewport: { width: number; height: number }
): boolean {
	switch (side) {
		case "top":
			return anchor.top - floating.height - offset < 0;
		case "bottom":
			return anchor.bottom + offset + floating.height > viewport.height;
		case "left":
			return anchor.left - floating.width - offset < 0;
		case "right":
			return anchor.right + offset + floating.width > viewport.width;
	}
}

/** Computes the raw (unclamped) x/y for `side` + `align`, before flip/anchorPositionClamp are applied. */
function placeAt(
	side: Side,
	anchor: DOMRect,
	floating: { width: number; height: number },
	align: Align,
	offset: number
): { x: number; y: number } {
	if (isHorizontalSide(side)) {
		const y = side === "top" ? anchor.top - floating.height - offset : anchor.bottom + offset;
		let x: number;
		switch (align) {
			case "start":
				x = anchor.left;
				break;
			case "end":
				x = anchor.right - floating.width;
				break;
			default:
				x = anchor.left + anchor.width / 2 - floating.width / 2;
		}
		return { x, y };
	}

	const x = side === "left" ? anchor.left - floating.width - offset : anchor.right + offset;
	let y: number;
	switch (align) {
		case "start":
			y = anchor.top;
			break;
		case "end":
			y = anchor.bottom - floating.height;
			break;
		default:
			y = anchor.top + anchor.height / 2 - floating.height / 2;
	}
	return { x, y };
}

/**
 * Where the anchor's cross-axis centre falls inside the element as finally
 * placed, expressed in the same vocabulary as the requested `align`.
 *
 * The requested alignment cannot answer this: clamping moves x/y without
 * touching either input, so a menu asked for `align: "start"` next to the
 * viewport's right edge is reported as `start` while the anchor now sits by
 * its right edge. Deriving from the clamped coordinates keeps that honest.
 * The thirds are the natural split of the three-value vocabulary.
 */
function resolveAlign(
	side: Side,
	anchor: DOMRect,
	floating: { width: number; height: number },
	x: number,
	y: number,
	requested: Align
): Align {
	const horizontal = isHorizontalSide(side);
	const extent = horizontal ? floating.width : floating.height;
	// A zero-size element has no inside for the anchor to fall in — an
	// unlaid-out first frame, a `display: none` ancestor, or jsdom, where
	// every element measures zero. Nothing was clamped in that state either,
	// so the requested alignment is both the honest answer and the one that
	// keeps a never-measured panel behaving exactly as it did before.
	if (extent <= 0) return requested;

	const anchorCentre = horizontal ? anchor.left + anchor.width / 2 : anchor.top + anchor.height / 2;
	const ratio = (anchorCentre - (horizontal ? x : y)) / extent;

	if (ratio < 1 / 3) return "start";
	if (ratio > 2 / 3) return "end";
	return "center";
}

/**
 * Computes where to place a floating element relative to an anchor rect.
 *
 * Pure function — no DOM access, so it is testable with plain objects that
 * satisfy the `DOMRect` shape.
 */
export function computePosition(
	anchor: DOMRect,
	floating: { width: number; height: number },
	opts: ComputePositionOptions = {}
): ComputePositionResult {
	const { side = "bottom", align = "center", offset = 8, flip = true } = opts;
	const viewport = opts.viewport ?? getDefaultViewport();

	const resolvedSide =
		flip && overflows(side, anchor, floating, offset, viewport) ? OPPOSITE_SIDE[side] : side;

	const { x, y } = placeAt(resolvedSide, anchor, floating, align, offset);

	const maxX = Math.max(0, viewport.width - floating.width);
	const maxY = Math.max(0, viewport.height - floating.height);

	const clampedX = anchorPositionClamp(x, 0, maxX);
	const clampedY = anchorPositionClamp(y, 0, maxY);

	return {
		x: clampedX,
		y: clampedY,
		side: resolvedSide,
		align: resolveAlign(resolvedSide, anchor, floating, clampedX, clampedY, align),
	};
}

export interface AnchorPositionOptions {
	/** Resolves the current anchor element. Called on every recompute so it can track a moving target. */
	anchor: () => HTMLElement | null;
	side?: Side;
	align?: Align;
	offset?: number;
	/**
	 * Called with the side the element was actually placed on, which differs
	 * from the requested `side` whenever a flip occurred, and with the
	 * cross-axis alignment it actually ended up with, which differs from the
	 * requested `align` whenever clamping slid it along that axis. Fires once
	 * on the initial placement and thereafter only when either resolved value
	 * changes, so a consumer can react (move a caret, set a transform origin,
	 * mirror a submenu's open direction) without re-rendering on every scroll
	 * frame.
	 *
	 * Without this, `computePosition`'s resolved placement is computed and
	 * discarded here, and a consumer has no way to learn a flip or a anchorPositionClamp
	 * happened.
	 */
	onPlacement?: (side: Side, align: Align) => void;
}

export interface AnchorPositionHandle {
	/** Swaps the options and recomputes — the action's `update` under a new name. */
	update(options: AnchorPositionOptions): void;
	/** Recomputes against the current options, for a caller that knows the geometry moved. */
	recompute(): void;
	/** Detaches the scroll and resize listeners, and strips the position `update()` wrote. */
	destroy(): void;
}

/**
 * Positions `node` with `position: fixed` against a live anchor element, using
 * `computePosition`. Recomputes on scroll and resize (passive, capturing
 * listeners so nested scroll containers are caught too) and cleans up its
 * listeners — and the position it wrote — on destroy.
 *
 * SSR-safe: does nothing when `window` is unavailable.
 */
export function attachAnchorPosition(
	node: HTMLElement,
	opts: AnchorPositionOptions
): AnchorPositionHandle {
	if (typeof window === "undefined") {
		return { update() {}, recompute() {}, destroy() {} };
	}

	let options = opts;
	// The last placement reported through `onPlacement`, so a scroll or resize
	// that recomputes to the same one stays silent. `null` means "nothing
	// reported yet", which is distinct from any real value and makes the first
	// placement always fire.
	let reportedSide: Side | null = null;
	let reportedAlign: Align | null = null;

	/**
	 * The floating element's size as LAID OUT, never as PAINTED.
	 *
	 * `getBoundingClientRect()` reports the box AFTER transforms, and every
	 * anchored surface in this package is mid-entrance the first time this
	 * runs. The presence clock pins `transform: scale(0.92)` on the panel in
	 * the commit its node attaches; the node reaches this module one commit
	 * later, because the transition takes it through a plain ref callback and
	 * the position takes it through state. Measuring the painted box would
	 * size the panel 8% small, place it that much off its anchor, and leave it
	 * there — the entrance settles and nothing recomputes.
	 *
	 * `offsetWidth`/`offsetHeight` are layout metrics: a transform does not
	 * touch them. They round to whole pixels, a quarter pixel of placement
	 * against the several the transform costs. Zero means there is no layout
	 * box to read — a detached node, a `display: none` ancestor, or jsdom,
	 * where every element measures zero — so the rect answers for that case,
	 * and the two agree everywhere else.
	 */
	function measureFloating(): { width: number; height: number } {
		const rect = node.getBoundingClientRect();
		return {
			width: node.offsetWidth || rect.width,
			height: node.offsetHeight || rect.height,
		};
	}

	function update(): void {
		const anchorEl = options.anchor();
		if (!anchorEl) return;

		const anchorRect = anchorEl.getBoundingClientRect();
		// Measured as the box it is about to become. Before the first update
		// a portalled node is a static block as wide as its container, so a
		// panel with no width of its own would centre on the full page width
		// and anchorPositionClamp to the left edge. Parked at the origin, a fixed box
		// shrinks to its content with the whole viewport to grow into,
		// wherever the last update left it.
		node.style.position = "fixed";
		node.style.left = "0px";
		node.style.top = "0px";
		const { x, y, side, align } = computePosition(anchorRect, measureFloating(), {
			side: options.side,
			align: options.align,
			offset: options.offset,
			viewport: { width: window.innerWidth, height: window.innerHeight },
		});

		node.style.position = "fixed";
		node.style.left = `${x}px`;
		node.style.top = `${y}px`;

		if (side !== reportedSide || align !== reportedAlign) {
			reportedSide = side;
			reportedAlign = align;
			options.onPlacement?.(side, align);
		}
	}

	// Everything `update()` wrote onto the node, cleared.
	//
	// DIVERGENCE from the Svelte action, deliberate. There, destroy runs only
	// when the element the action is attached to is itself being removed, so
	// leftover inline styles are unobservable. The React binding adds an
	// `enabled` option that tears this handle down while the node stays
	// mounted, and the same leftovers then read as a surface frozen at its
	// last computed coordinates — `position: fixed` at a stale left/top, over
	// content it no longer belongs to, until something re-enables it. Clearing
	// here also matches `FloatHandle.destroy()`, the sibling core, which
	// already promises to strip the node's own styles.
	function reset(): void {
		node.style.position = "";
		node.style.left = "";
		node.style.top = "";
	}

	update();

	window.addEventListener("scroll", update, { passive: true, capture: true });
	window.addEventListener("resize", update, { passive: true });

	return {
		update(newOpts: AnchorPositionOptions) {
			// A new `onPlacement` is a new listener that has never been told
			// anything, so it gets a report even if the side did not move.
			// Without this, the idiomatic call site — an inline arrow in the
			// options object, rebuilt on every re-render — silently never
			// fires after the first one: `reportedSide` is scoped to the node,
			// not to the callback, so the gate that exists to suppress
			// duplicate reports to the *same* listener ends up suppressing the
			// first report to a *different* one. Unreachable from the React
			// hook, whose `onPlacement` goes through `useEventCallback` and so
			// keeps one identity for the life of the component; kept because
			// the core is public to any caller that hands over a fresh arrow.
			if (newOpts.onPlacement !== options.onPlacement) {
				reportedSide = null;
				reportedAlign = null;
			}
			options = newOpts;
			update();
		},
		recompute() {
			update();
		},
		destroy() {
			window.removeEventListener("scroll", update, { capture: true });
			window.removeEventListener("resize", update);
			reset();
		},
	};
}

/**
 * The two curves `JS_EASINGS` names, inlined because the framework's easing
 * module cannot become a runtime dependency of this package (divergence D-7 in
 * the internals contract). Closed forms, copied byte-for-byte — do NOT "clean
 * up" the endpoint guards; they are the shape of the curve at exactly the
 * points `css()` is sampled at.
 *
 * Pure data-shaped functions: no side effects, no browser globals, safe to
 * import at module scope during SSR.
 */

/** Departure curve. `t === 0` is guarded so the curve starts at exactly 0
 * rather than at `2 ** -10`. */
export function expoIn(t: number): number {
	return t === 0.0 ? t : Math.pow(2.0, 10.0 * (t - 1.0));
}

/** Arrival curve. `t === 1` is guarded so the curve ends at exactly 1 rather
 * than at `1 - 2 ** -10`. */
export function expoOut(t: number): number {
	return t === 1.0 ? t : 1.0 - Math.pow(2.0, -10.0 * t);
}

/** The identity curve. Not referenced by `JS_EASINGS`; exported for a caller
 * that wants to opt a single transition out of easing entirely without
 * hand-rolling `(t) => t` at the call site. */
export const linear: (t: number) => number = (t) => t;

/**
 * The shared motion vocabulary for the micro-interaction family: durations,
 * curves, and stagger steps every one of the ten components draws from
 * instead of re-typing its own numbers.
 *
 * This file has zero side effects and touches nothing browser-specific — it
 * is pure data, safe to import at module scope from anywhere, including
 * during SSR. It is also the ONLY place these numbers live as JS values:
 * every component that wants `--ft-ease-out` (or any other `--ft-*` var)
 * still has to type the identical literal into its own colocated `.css` as
 * that CSS custom property's fallback (this package ships no shared runtime
 * stylesheet for motion — see `tailwind.css`, which carries only the semantic
 * colour vocabulary). Nothing enforces that a component's CSS fallback
 * matches the value here; this file is the source of truth a component author
 * copies FROM, not a value CSS reads at runtime. Keep the two in sync by hand.
 *
 * The four curves intentionally read as this collection's own voice, not as
 * "the house curve" borrowed from anywhere else — `out`/`in` are chosen to
 * have exact JS equivalents in `./easing.js` (`expoOut`/`expoIn`, see
 * `JS_EASINGS` below) so a component that needs the SAME curve as both a CSS
 * string (`transition-timing-function`) and a JS easing function (a
 * transition spec's `easing` field) never has two numbers to keep in sync.
 *
 * One rule about WHERE a consumer may spend these numbers, written down here
 * rather than left as tribal knowledge held by whichever component happened
 * to get it right first: colour-only transitions (`color`,
 * `background-color`, `border-color`) are exempt from
 * `prefers-reduced-motion` gating — a colour change is not motion, and gating
 * it only makes a theme flip look broken for the users who asked for less
 * movement. `transform` / `opacity` / `filter` are NOT exempt and are always
 * declared inside `@media (prefers-reduced-motion: no-preference)`, with the
 * resting state as the ungated fallback.
 */


/** Milliseconds. `micro` = a glyph-scale beat that only reads as a beat (a
 * stroke draw's lead-in, an icon cross-fade). `fast` = a reversible state
 * flip (press, dim). `base` = the default entrance. `exit` = the default
 * exit (shorter than an entrance — leaving reads faster than arriving).
 * `entrance` = a slower, deliberate reveal (Reveal's default).
 *
 * `micro` is deliberately the one rung with no JS consumer: its consumer is
 * the CSS mirror `--ft-duration-micro: 80ms`, spent by StatusMorph's check
 * and cross-stroke delays. It is listed here anyway because this file is the
 * source of truth a component author copies FROM — a rung that exists only
 * in CSS fallbacks would be exactly the drift this table is meant to stop.
 * There is one rung at this scale, not two: StatusMorph's paired `160ms` is
 * written as a literal on purpose rather than tokenised as a second rung. */
export const DURATIONS = {
	micro: 80,
	fast: 150,
	base: 300,
	exit: 200,
	entrance: 600,
} as const;
export type DurationToken = keyof typeof DURATIONS;

/** CSS `cubic-bezier()` strings — for a component's own `.css` file,
 * never injected by this file. */
export const EASINGS = {
	out: "cubic-bezier(0.16, 1, 0.3, 1)", // arrivals   ↔ expoOut
	in: "cubic-bezier(0.7, 0, 0.84, 0)", // departures ↔ expoIn
	inout: "cubic-bezier(0.4, 0, 0.2, 1)", // reversible state ↔ cubicInOut (approx)
	overshoot: "cubic-bezier(0.34, 1.56, 0.64, 1)", // StatusMorph check only ↔ backOut
} as const;
export type EasingToken = keyof typeof EASINGS;

/** The same two arrival/departure curves as real JS functions, for
 * `transitions.ts`'s `preset()` — a `TransitionSpec.easing` field wants a
 * `(t: number) => number`, not a CSS string. Only `out`/`in` exist here:
 * `inout` never drives a JS-timed transition (it is CSS-only, for
 * hover/press states that have no discrete start/end), and `overshoot` has
 * exactly one consumer (StatusMorph's success check, which computes its own
 * `scale` pop rather than going through `preset()`). */
export const JS_EASINGS = { out: expoOut, in: expoIn } as const;

/** Milliseconds per stagger step, before any compression cap is applied.
 * `char`/`charBlur` are TextRoll's per-grapheme step (plain vs. its
 * heavier blur variant); `word`/`line` are illustrative rungs for
 * pretext-driven text layout elsewhere in the library, kept here so a
 * future consumer doesn't invent a fifth number; `item` is Reveal's
 * per-child step. */
export const STAGGERS = { char: 15, charBlur: 20, word: 40, line: 150, item: 50 } as const;

/** Total-delay compression caps (ms) — see `stagger.ts`'s `staggerDelay`.
 * `text` bounds TextRoll's per-grapheme roll; `item` bounds Reveal's
 * per-child stagger. A list long enough to blow past its step × count
 * without one of these would stop reading as "staggered" and start reading
 * as "the last item is stuck". */
export const STAGGER_CAPS = { text: 200, item: 600 } as const;

/**
 * The single source of preset GEOMETRY for the motion family — what moves,
 * and how far, for each named look. Two consumers read this table for two
 * different purposes: Reveal's CSS (hand-written rules keyed on
 * `data-preset`, built to match this table by hand) and `transitions.ts`'s
 * `preset()` (which reads this table directly at runtime to build a
 * `TransitionSpec`). Keeping the numbers in exactly one place is the
 * whole point of this file existing separately from `transitions.ts` — a
 * geometry change here is the one edit that keeps both in sync in theory,
 * even though Reveal's CSS side still has to be updated by hand (this
 * package ships no shared runtime stylesheet for motion; see `tokens.ts`'s
 * header comment for the same caveat applied to durations/easings).
 */

export type PresetName =
	| "fade"
	| "fade-up"
	| "fade-down"
	| "fade-left"
	| "fade-right"
	| "scale"
	| "blur"
	| "zoom";

/** Reveal never offers `blur`/`zoom` — a per-child `filter` is expensive
 * enough (forces paint, not just compositing) that the contract keeps it
 * opt-in to a single root (Presence), not something an arbitrary-length
 * list of children can each carry. */
export type RevealPresetName = Exclude<PresetName, "blur" | "zoom">;

export const PRESET_NAMES: readonly PresetName[] = [
	"fade",
	"fade-up",
	"fade-down",
	"fade-left",
	"fade-right",
	"scale",
	"blur",
	"zoom",
];

/**
 * `x`/`y`: the SIGN of the travel axis, multiplied by a caller-supplied
 * `distance` (px) at the consuming site — `1` and `-1`, never a raw pixel
 * value, so one `distance` prop scales every directional preset the same
 * way. `scale`/`blur`: the value at the HIDDEN end of the transition (t=0);
 * the visible end (t=1) is always the resting `scale(1)` / `blur(0)`.
 */
export interface PresetGeometry {
	x?: -1 | 1;
	y?: -1 | 1;
	scale?: number;
	blur?: number;
}

export const PRESETS: Record<PresetName, PresetGeometry> = {
	fade: {},
	"fade-up": { y: 1 }, // hidden state sits BELOW rest (+y), travels up into place
	"fade-down": { y: -1 }, // hidden state sits ABOVE rest (-y), travels down into place
	"fade-left": { x: 1 },
	"fade-right": { x: -1 },
	scale: { scale: 0.92 }, // floor per the creative direction — never smaller
	blur: { blur: 8 }, // px; the one Reveal-excluded preset that is opacity+filter only
	zoom: { scale: 0.85, blur: 12 }, // Presence's deepest preset — scale floor + filter combined
};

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
 * CSS-only transition factories built from `presets.ts`'s geometry table.
 * Presence's whole "one transition handles both open and close" trick, and
 * StickyScroll's panel crossfade, are both built on this file.
 *
 * How the `easing` param actually reaches the screen is worth spelling out,
 * because it is easy to assume `css(t, u)` needs to apply the curve itself:
 * it does not. Whichever runtime plays the transition samples every keyframe
 * as `t = t1 + delta * easing(i / n)` BEFORE `css(t, 1 - t)` is ever called —
 * so the `t`/`u` a `css()` function receives are ALREADY eased, and the curve
 * lives entirely in the sample POSITIONS rather than in a WAAPI `easing`
 * option. `preset()` below does the same as the framework built-ins it
 * mirrors: `easing` is resolved once and returned as-is on the spec; `cssFor`
 * never touches it.
 */


/**
 * One transition's timing plus its per-frame CSS. Structurally identical to
 * the `TransitionConfig` a framework transition runtime consumes, declared
 * locally so this shared core takes no dependency on any one framework's
 * types. The `tick` field is omitted: nothing in this library uses it.
 */
export interface TransitionSpec {
	delay: number;
	duration: number;
	easing: (t: number) => number;
	/** `t` runs 0 (hidden) → 1 (visible); `u = 1 - t`. Receives ALREADY-EASED
	 *  `t` — the sampler applies `easing` before calling this, which is why
	 *  `cssFor` interpolates linearly in `t`. See the file header. */
	css: (t: number, u: number) => string;
}

export type TransitionDirection = "in" | "out" | "both";

/** A transition function's shape, preserved exactly — including the unused
 *  first parameter, so the colocated test files transpose 1:1. */
export type TransitionFn<P = unknown> = (
	node: Element,
	params?: P,
	options?: { direction: TransitionDirection }
) => TransitionSpec;

export interface PresetParams {
	duration?: number;
	delay?: number;
	distance?: number;
	/** A JS easing function — `(t: number) => number` — not a CSS string.
	 * Handed straight to `TransitionSpec.easing`; see the file header for
	 * why `cssFor` never has to apply it itself. */
	easing?: (t: number) => number;
}

const DEFAULT_DISTANCE = 16;

/**
 * Builds the `opacity`/`transform`(/`filter`) CSS string for one sampled
 * frame of `name`'s transition. `t` runs 0 (hidden) → 1 (visible) on intro
 * and the reverse on outro; `u = 1 - t` is "how much of the hidden offset
 * is left". Every preset animates opacity linearly in `t` (visible state IS
 * opacity 1, by construction, so there is nothing preset-specific to
 * compute there). `transform` is only emitted when this preset's geometry
 * actually has a translate or scale term — "fade" has neither, so its CSS
 * string is opacity-only at every frame (never a no-op `transform: none`)
 * — and `filter` is only ever emitted for `"blur"`/`"zoom"`, the two
 * presets whose `PresetGeometry.blur` is set, matching the frozen rule that
 * `filter` is opt-in, never a default.
 */
function cssFor(name: PresetName, t: number, u: number, distance: number): string {
	const geometry = PRESETS[name];
	const declarations = [`opacity: ${t}`];

	const transformTerms: string[] = [];
	if (geometry.x !== undefined || geometry.y !== undefined) {
		const dx = (geometry.x ?? 0) * distance * u;
		const dy = (geometry.y ?? 0) * distance * u;
		transformTerms.push(`translate(${dx}px, ${dy}px)`);
	}
	if (geometry.scale !== undefined) {
		// Interpolates from the hidden-state scale (< 1) up to the resting
		// scale(1) as t goes 0 → 1 — never the other way, so a "scale" preset
		// always grows into place regardless of intro/outro direction.
		transformTerms.push(`scale(${geometry.scale + (1 - geometry.scale) * t})`);
	}
	if (transformTerms.length > 0) {
		declarations.push(`transform: ${transformTerms.join(" ")}`);
	}

	if (geometry.blur !== undefined) {
		declarations.push(`filter: blur(${geometry.blur * u}px)`);
	}

	return declarations.join("; ");
}

/**
 * Returns a transition function for the named preset, ready to hand to
 * whichever presence/transition mechanism the host framework provides.
 * Resolution order for every param is caller-supplied `params` → this
 * function's own defaults; `duration` defaults to `DURATIONS.base` and
 * `distance` to 16px regardless of direction (a component that wants a
 * shorter/half-distance EXIT, like Presence, passes those explicitly in its
 * own `out`-side params — this factory does not guess at that asymmetry).
 *
 * `easing` is the one default that DOES read `options.direction`: with no
 * explicit `params.easing`, an `"out"`-direction instance (an exit-only
 * instance used on its own — StickyScroll's panel crossfade builds one
 * `preset("fade")` and uses it as both the enter and the exit spec, two
 * separate instances) defaults to `JS_EASINGS.in` (a departure curve);
 * anything else (`"in"`, or the unified `"both"` a single two-way
 * transition reports — Presence's case) defaults to `JS_EASINGS.out` (an
 * arrival curve, the more common perceived motion of the two when only one
 * curve is in play).
 */
export function preset(name: PresetName): TransitionFn<PresetParams> {
	return (_node, params = {}, options) => {
		const duration = params.duration ?? DURATIONS.base;
		const delay = params.delay ?? 0;
		const distance = params.distance ?? DEFAULT_DISTANCE;
		const easing = params.easing ?? (options?.direction === "out" ? JS_EASINGS.in : JS_EASINGS.out);

		return {
			delay,
			duration,
			easing,
			css: (t, u) => cssFor(name, t, u, distance),
		};
	};
}

/**
 * The shared scale+opacity transition for floating surfaces — menus, selects,
 * pickers, popovers, tooltips, hover cards. One rung, one curve, one
 * geometry, so twelve panels stop each inventing their own.
 *
 * The name is a slight misnomer for the modal rung: a centred dialog is
 * anchored to nothing, and spends this same function with its own two
 * durations (`DURATIONS.base` in, `DURATIONS.exit` out) rather than the
 * anchored defaults. One geometry in one place was worth more than a synonym,
 * so the modal surfaces call `anchored` too and spell their rung at the call
 * site where the diff can see it.
 *
 * Two pieces that are deliberately kept separate:
 *
 * 1. `anchored()` — a css-only transition (scale + opacity, nothing else). It
 *    never emits `transform-origin`.
 * 2. `originFor()` — a pure lookup the CALLER writes as a static inline
 *    `style={{ transformOrigin }}`. Keeping the origin out of `css()` means it
 *    is inspectable in DevTools, survives a future exit transition, and is
 *    available to any CSS that wants to key off it — none of which is true
 *    of a value smuggled into a per-frame transition string.
 *
 * Why scale + opacity and nothing else: a panel that also translated would
 * fight `anchor-position.ts`'s `position: fixed; left/top` writes on the same
 * element (that module owns those three properties and touches neither
 * `transform` nor `transform-origin`, so the two never collide as written).
 * The travel is not lost, it moves into the origin: growing from the panel
 * edge nearest the trigger reads as "this came out of that button" far more
 * clearly than four pixels of slide ever did.
 *
 * SSR: nothing here touches `window` at module scope. `prefersReducedMotion()`
 * does, but a transition body only ever runs in the browser.
 */


/** Params for `anchored`. Every field is optional; the defaults ARE the
 * anchored rung, so `anchored(node, { side: resolvedSide })` is the whole
 * call site for eleven of the twelve panels. */
export interface AnchoredParams {
	/** The RESOLVED side the surface was placed on — `useAnchorPosition`'s
	 * `onPlacement` value, never the requested one. Drives nothing but the
	 * caller's own `transform-origin`; kept here so one params object feeds
	 * both. Defaults to `"bottom"`, but callers always pass their own
	 * requested side as the seed. */
	side?: Side;
	/** Entrance duration (ms). Defaults to `DURATIONS.fast`. */
	duration?: number;
	/** Exit duration (ms). Defaults to `DURATIONS.fast`. */
	exitDuration?: number;
	/** Delay (ms), entrance only — an exit never waits. Defaults to 0. */
	delay?: number;
	/** `false` drops the scale term, leaving an opacity-only fade (Tooltip).
	 * Defaults to `true`. */
	scale?: boolean;
	/** Direction override, read fresh on every call, for a caller driving ONE
	 * bidirectional transition instance (which reports `direction: "both"`,
	 * and cannot distinguish enter from leave). Unset, direction comes from
	 * `options.direction`. */
	entering?: boolean;
}

/**
 * One-shot read of the user's motion preference.
 *
 * Browser-only, and safe because of where it is called from: a transition body
 * never runs during SSR. NEVER call it at module scope, in a render path, or
 * inside a memo — for a live, reactive answer use `useReducedMotion()` from
 * `media-query.ts` instead. A listener would be pointless here: the value only
 * matters at the instant a one-shot transition starts, and a preference that
 * flips mid-flight should not retro-cancel an animation already on screen.
 *
 * `window.matchMedia` is resolved FRESH on every call, never memoised, for
 * the same reason `media-query.ts` documents at length: a test that overrides
 * `window.matchMedia` wholesale must be visible to the next call.
 */
export function prefersReducedMotion(): boolean {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
	return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Resolved side + alignment → the `transform-origin` keyword pair that puts
 * the growth origin on the panel edge NEAREST the anchor.
 *
 * The rule behind the twelve entries: the MAIN-axis keyword is the panel edge
 * facing the anchor (`bottom` → `top`, `top` → `bottom`, `left` → `right`,
 * `right` → `left`); the CROSS-axis keyword comes from `align`
 * (`start` → `left`/`top`, `center` → `center`, `end` → `right`/`bottom`).
 * Written out rather than computed so the table can be read against a design
 * doc at a glance. Output is always `"<x> <y>"`.
 *
 * Physical, never logical, and that is deliberate: `computePosition` is
 * physical throughout (`align: "start"` is `anchor.left`, unconditionally),
 * so a physical origin is the CONSISTENT choice under RTL rather than a bug.
 * `transform-origin` has no interoperable logical form anyway.
 */
const ORIGINS: Record<Side, Record<Align, string>> = {
	bottom: { start: "left top", center: "center top", end: "right top" },
	top: { start: "left bottom", center: "center bottom", end: "right bottom" },
	left: { start: "right top", center: "right center", end: "right bottom" },
	right: { start: "left top", center: "left center", end: "left bottom" },
};

export function originFor(side: Side, align: Align = "center"): string {
	return ORIGINS[side][align];
}

/** The entrance floor, read from the shared geometry table rather than
 * retyped, so a change to the creative direction's scale floor lands here
 * too. The `??` is type narrowing for `PresetGeometry.scale`'s optionality —
 * `PRESETS.scale` has always had one, and `anchored.test.tsx` asserts against
 * the table entry rather than the literal so a real removal fails loudly. */
const ENTER_FLOOR = PRESETS.scale.scale ?? 0.92;

/** An exit travels HALF the delta of an entrance (0.96 against 0.92):
 * leaving is a smaller gesture than arriving, and a full-depth collapse on
 * dismiss reads as the panel being sucked away rather than simply closing. */
const EXIT_FLOOR = 1 - (1 - ENTER_FLOOR) / 2;

/**
 * A css-only, direction-aware transition for an anchored floating surface.
 * Entrance: `JS_EASINGS.out` over `DURATIONS.fast`, growing from the scale
 * floor. Exit: `JS_EASINGS.in`, half the depth, and never delayed — a
 * dismissal that waits before starting reads as an unresponsive UI.
 *
 * Reduced motion collapses `duration` (and `delay`) to 0, which makes
 * `runTransition` skip `element.animate()` entirely rather than running a
 * zero-length animation — the same fast path `animate.test.ts` pins down.
 */
export function anchored(
	_node: Element,
	params: AnchoredParams = {},
	options?: { direction: TransitionDirection }
): TransitionSpec {
	// `"both"` (one bidirectional transition instance) counts as entering:
	// it is the only direction the caller cannot resolve for us, and an
	// arrival curve is the more common perceived motion of the two when one
	// has to stand in for both. `params.entering` wins over
	// `options.direction` outright — a caller that passes it has better
	// information than the directive does.
	const entering = params.entering ?? options?.direction !== "out";
	const reduced = prefersReducedMotion();

	const duration = reduced
		? 0
		: entering
			? (params.duration ?? DURATIONS.fast)
			: (params.exitDuration ?? DURATIONS.fast);
	const delay = reduced ? 0 : entering ? (params.delay ?? 0) : 0;
	const easing = entering ? JS_EASINGS.out : JS_EASINGS.in;

	const floor = params.scale === false ? 1 : entering ? ENTER_FLOOR : EXIT_FLOOR;

	return {
		delay,
		duration,
		easing,
		// `t` arrives ALREADY eased (the sampler evaluates `easing(i / n)`
		// before calling `css`), so this interpolates linearly in `t` exactly
		// like `transitions.ts` does. A floor of 1 emits no `transform` at all
		// rather than a no-op `scale(1)`, which keeps an opacity-only panel
		// from acquiring a compositing layer and a stacking context it never
		// asked for.
		css: (t) =>
			floor === 1 ? `opacity: ${t}` : `opacity: ${t}; transform: scale(${floor + (1 - floor) * t})`,
	};
}

/** The `data-state` values a transitioning surface reports. There is no
 *  "closed": a closed surface is not in the DOM. Deliberately two values, not
 *  three — a 150–300 ms entrance has nothing that needs to key off "opening",
 *  and two values means one static attribute plus two one-line handlers
 *  instead of four.
 *
 *  The Svelte side pairs this type with a `markSurfaceState(event, state)`
 *  helper that writes `data-state` IMPERATIVELY from a transition event
 *  handler. That helper is NOT ported (divergence D-2): it exists solely
 *  because Svelte marks a closing `{#if}` branch inert and its scheduler skips
 *  inert effects, so a reactive attribute inside a closing block never reaches
 *  the DOM. React re-renders an exiting surface normally, so a port writes
 *  `data-state={presence.surfaceState}` as an ordinary attribute — same DOM,
 *  same CSS hooks, same two values. */
export type SurfaceState = "open" | "closing";

/**
 * Sound design — shared types and constants.
 *
 * Themes are DATA (a map from semantic cue to a synthesis recipe) and the
 * engine is the interpreter. Components only ever name a cue; they never
 * know how it sounds, which is what lets a future sound theme follow a visual
 * skin without coupling audio code to it.
 *
 * This module has no runtime side effects and touches no browser global.
 */

/** Semantic UI cues. Every theme defines a recipe for each one. */
export const SOUND_CUES = [
	"hover",
	"press",
	"toggle-on",
	"toggle-off",
	"open",
	"close",
	"select",
	"success",
	"error",
	"tick",
	"copy",
] as const;
export type SoundCue = (typeof SOUND_CUES)[number];

export const SOUND_THEME_NAMES = ["fancy"] as const;
export type SoundThemeName = (typeof SOUND_THEME_NAMES)[number];

export interface SoundPlayOptions {
	/** Multiplier on the cue's own gain, clamped to [0, 1]. Default 1. */
	volume?: number;
	/** Semitone offset applied to every oscillator layer, clamped to [-24, 24]. Noise layers are unaffected. Default 0. */
	pitch?: number;
	/** Time-stretch divisor on every envelope, duration and delay, clamped to [0.25, 4]. 2 = twice as fast. Default 1. */
	playbackRate?: number;
}

export interface SoundPreferences {
	/** Master switch. Default false — sound is strictly opt-in. */
	enabled: boolean;
	/** 0..1, default 0.5. The engine multiplies it again by SOUND_LIMITS.MASTER_CEILING. */
	volume: number;
	theme: SoundThemeName;
}

export const DEFAULT_SOUND_PREFERENCES: Readonly<SoundPreferences> = Object.freeze({
	enabled: false,
	volume: 0.5,
	theme: "fancy",
});

/** What `localStorage["fancy-ui-sound"]` holds: `{ v: 1, ...SoundPreferences }`. */
export interface SoundPreferencesV1 extends SoundPreferences {
	v: 1;
}
export const SOUND_STORAGE_KEY = "fancy-ui-sound";

// ---------------------------------------------------------------------------
// Synthesis description
// ---------------------------------------------------------------------------

export type SoundWave = "sine" | "triangle" | "square" | "sawtooth";

/** All times in milliseconds (before `playbackRate`). `sustain` is a level 0..1. */
export interface SoundEnvelope {
	attack: number;
	decay: number;
	sustain: number;
	release: number;
	/**
	 * Shape of the decay and release segments. `"linear"` (default) ramps
	 * straight to the target; `"exponential"` falls off like a struck object,
	 * which is what makes short percussive taps sound natural. Attack is always linear.
	 */
	curve?: "linear" | "exponential";
}

export interface SoundFilter {
	type: "lowpass" | "highpass" | "bandpass" | "notch" | "peaking";
	/** Hz at the layer's start. */
	frequency: number;
	/** Hz at the layer's end; exponential glide over the layer's `duration` when set. */
	frequencyEnd?: number;
	q?: number;
}

interface SoundLayerBase {
	/** Peak linear gain 0..1 (engine clamps to SOUND_LIMITS.LAYER_PEAK_CEILING). */
	gain: number;
	envelope: SoundEnvelope;
	filter?: SoundFilter;
	/** Ms after the cue's start before this layer begins. Default 0. */
	delay?: number;
	/** Total ms from this layer's start to the end of its release. Release begins at `duration - envelope.release`. */
	duration: number;
}

export interface SoundOscillatorLayer extends SoundLayerBase {
	kind: "oscillator";
	wave: SoundWave;
	/** Hz at start. */
	frequency: number;
	/** Hz at end; exponential glide over `glide` (default `duration`) when set. */
	frequencyEnd?: number;
	/** Ms to reach `frequencyEnd`, > 0 and <= `duration`. Default `duration`. */
	glide?: number;
	/** Cents. Default 0. */
	detune?: number;
}

export interface SoundNoiseLayer extends SoundLayerBase {
	kind: "noise";
}

export type SoundLayer = SoundOscillatorLayer | SoundNoiseLayer;

export interface CueRecipe {
	layers: SoundLayer[];
	/** Trim applied to every layer, 0..1. Default 1. */
	gain?: number;
}

export interface SoundThemeDefinition {
	name: SoundThemeName;
	cues: Record<SoundCue, CueRecipe>;
}

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

/**
 * idle         — no AudioContext yet (nothing attempted, or attempted outside a user gesture)
 * ready        — context running
 * suspended    — context exists but is suspended/interrupted; resume pending or awaiting next gesture
 * unsupported  — no AudioContext constructor, or construction threw (also SSR)
 * blocked      — resume() rejected, or the context is closed
 */
export type SoundEngineState = "idle" | "ready" | "suspended" | "unsupported" | "blocked";

/** Default same-cue minimum interval, ms. Engine-enforced, independent of the action's own guards. */
export const SOUND_MIN_INTERVAL_MS: Readonly<Record<SoundCue, number>> = Object.freeze({
	hover: 30,
	tick: 15,
	select: 40,
	press: 15,
	"toggle-on": 15,
	"toggle-off": 15,
	open: 15,
	close: 15,
	success: 15,
	error: 15,
	copy: 15,
});

/** Hard safety limits. Not configurable. */
export const SOUND_LIMITS = Object.freeze({
	/** Master gain = prefs.volume * MASTER_CEILING. */
	MASTER_CEILING: 0.8,
	/** Per-layer peak gain clamp. */
	LAYER_PEAK_CEILING: 0.9,
	/** Concurrent voices; extra `play()` calls are dropped, never steal. */
	MAX_VOICES: 8,
	/** Minimum attack / release enforced for click-free edges. */
	MIN_ATTACK_MS: 2,
	MIN_RELEASE_MS: 8,
	/** Longest any single layer may run (guards a malformed theme). */
	MAX_LAYER_MS: 400,
});

export interface SoundStatus {
	/** `true` once an AudioContext constructor was found in this environment. `false` on the server and until first probe. */
	supported: boolean;
	enabled: boolean;
	volume: number;
	theme: SoundThemeName;
	engine: SoundEngineState;
	/** Outcome of the most recent storage read/write. */
	storage: "untouched" | "ok" | "unavailable" | "error";
	lastCue: SoundCue | null;
	/** `performance.now()` of the last cue actually scheduled, or null. */
	lastPlayedAt: number | null;
	/** Last swallowed Web Audio / storage error message, for the Sound Lab status line. */
	lastError: string | null;
}

/**
 * Sound themes — pure data plus a validator.
 *
 * `FANCY_SOUND_THEME` is the FancyUI palette: short tactile taps (one
 * oscillator, a fast downward pitch sweep under an exponential decay) and a
 * quiet sine bell kept for success. No noise, no held notes. Ascending pairs
 * and sweeps read as positive/open, descending ones as negative/close.
 */


function env(attack: number, decay: number, sustain: number, release: number): SoundEnvelope {
	return { attack, decay, sustain, release };
}

function exp(attack: number, decay: number, sustain: number, release: number): SoundEnvelope {
	return { attack, decay, sustain, release, curve: "exponential" };
}

function deepFreeze<T>(value: T): T {
	if (value && typeof value === "object" && !Object.isFrozen(value)) {
		for (const key of Object.keys(value as Record<string, unknown>)) {
			deepFreeze((value as Record<string, unknown>)[key]);
		}
		Object.freeze(value);
	}
	return value;
}

/**
 * A tap: one oscillator whose pitch falls a couple of octaves over the whole
 * decay while its level falls off exponentially. That fast, the ear hears no
 * note, only a soft knock. Every gesture cue below is built from taps.
 */
function tap(
	frequency: number,
	frequencyEnd: number,
	gain: number,
	decay: number,
	extra: Partial<SoundOscillatorLayer> = {}
): SoundOscillatorLayer {
	return {
		kind: "oscillator",
		wave: "triangle",
		frequency,
		frequencyEnd,
		glide: 2 + decay,
		gain,
		envelope: exp(2, decay, 0, 8),
		duration: 2 + decay + 8,
		...extra,
	};
}

/** A quiet sine bell that rings out, reserved for outcomes (success). */
function bell(frequency: number, gain: number, decay: number, delay = 0): SoundOscillatorLayer {
	return {
		kind: "oscillator",
		wave: "sine",
		frequency,
		gain,
		envelope: exp(2, decay, 0, 10),
		duration: 2 + decay + 10,
		delay,
	};
}

const FANCY_CUES: Record<SoundCue, CueRecipe> = {
	// Bright and tiny: present under the pointer, gone before it registers as a sound.
	hover: {
		layers: [tap(1680, 420, 0.5, 10, { wave: "sine" })],
	},
	// The reference cue every other one is tuned against.
	press: {
		layers: [tap(850, 160, 0.8, 18)],
	},
	"toggle-on": {
		layers: [tap(700, 150, 0.6, 16), tap(1100, 240, 0.6, 16, { delay: 45 })],
	},
	"toggle-off": {
		layers: [tap(1100, 240, 0.55, 16), tap(700, 150, 0.55, 16, { delay: 45 })],
	},
	// Rising and falling sine sweeps: direction tells open from close.
	open: {
		layers: [
			tap(420, 1260, 0.45, 34, { wave: "sine", glide: 24 }),
			tap(850, 160, 0.35, 14, { delay: 4 }),
		],
	},
	close: {
		layers: [
			tap(1260, 380, 0.4, 34, { wave: "sine", glide: 24 }),
			tap(700, 140, 0.35, 14, { delay: 26 }),
		],
	},
	select: {
		layers: [tap(1150, 230, 0.7, 14)],
	},
	success: {
		layers: [tap(850, 160, 0.6, 18), bell(1046.5, 0.22, 110, 30), bell(1568, 0.18, 140, 90)],
	},
	error: {
		layers: [
			tap(320, 120, 0.3, 40, { filter: { type: "lowpass", frequency: 1600 } }),
			tap(240, 95, 0.3, 50, { delay: 95, filter: { type: "lowpass", frequency: 1600 } }),
		],
	},
	tick: {
		layers: [tap(2700, 675, 0.3, 8, { wave: "sine" })],
	},
	copy: {
		layers: [tap(1300, 260, 0.6, 14), tap(1800, 360, 0.55, 14, { delay: 40 })],
	},
};

export const FANCY_SOUND_THEME: SoundThemeDefinition = deepFreeze({
	name: "fancy",
	cues: FANCY_CUES,
});

export const SOUND_THEMES: Readonly<Record<SoundThemeName, SoundThemeDefinition>> = Object.freeze({
	fancy: FANCY_SOUND_THEME,
});

/** Falls back to the fancy theme for unknown names (runtime safety for stored prefs). */
export function getSoundTheme(name: SoundThemeName): SoundThemeDefinition {
	return SOUND_THEMES[name] ?? FANCY_SOUND_THEME;
}

const VALID_WAVES = new Set(["sine", "triangle", "square", "sawtooth"]);
const VALID_FILTERS = new Set(["lowpass", "highpass", "bandpass", "notch", "peaking"]);

/**
 * Returns human-readable problems; [] when valid. Checks: every cue present, ≥1
 * layer, all numbers finite/non-negative, gains ≤ 1, sustain 0..1,
 * duration ≥ attack+decay+release, layer ≤ SOUND_LIMITS.MAX_LAYER_MS, whole-cue
 * span (max(delay+duration)) ≤ 120ms except success/error ≤ 300ms.
 */
export function validateSoundTheme(theme: SoundThemeDefinition): string[] {
	const problems: string[] = [];

	for (const cue of SOUND_CUES) {
		const recipe = theme.cues[cue];
		if (!recipe || !recipe.layers || recipe.layers.length === 0) {
			problems.push(`${cue}: missing recipe or no layers`);
			continue;
		}

		if (recipe.gain != null) {
			if (!Number.isFinite(recipe.gain) || recipe.gain < 0) {
				problems.push(`${cue}: recipe gain must be a finite number >= 0`);
			} else if (recipe.gain > 1) {
				problems.push(`${cue}: recipe gain must be <= 1`);
			}
		}

		let maxSpan = 0;

		recipe.layers.forEach((layer, index) => {
			const label = `${cue}[${index}]`;
			const delay = layer.delay ?? 0;

			const numericFields: Array<[string, number]> = [
				["gain", layer.gain],
				["duration", layer.duration],
				["delay", delay],
				["envelope.attack", layer.envelope.attack],
				["envelope.decay", layer.envelope.decay],
				["envelope.sustain", layer.envelope.sustain],
				["envelope.release", layer.envelope.release],
			];
			for (const [field, value] of numericFields) {
				if (!Number.isFinite(value) || value < 0) {
					problems.push(`${label}: ${field} must be a finite number >= 0`);
				}
			}

			if (Number.isFinite(layer.gain) && layer.gain > 1) {
				problems.push(`${label}: gain must be <= 1`);
			}
			if (
				Number.isFinite(layer.envelope.sustain) &&
				(layer.envelope.sustain < 0 || layer.envelope.sustain > 1)
			) {
				problems.push(`${label}: envelope.sustain must be between 0 and 1`);
			}

			if (
				layer.envelope.curve != null &&
				layer.envelope.curve !== "linear" &&
				layer.envelope.curve !== "exponential"
			) {
				problems.push(`${label}: invalid envelope.curve "${layer.envelope.curve}"`);
			}

			const requiredSpan = layer.envelope.attack + layer.envelope.decay + layer.envelope.release;
			if (Number.isFinite(layer.duration) && layer.duration < requiredSpan) {
				problems.push(`${label}: duration must be >= attack + decay + release`);
			}
			if (Number.isFinite(layer.duration) && layer.duration > SOUND_LIMITS.MAX_LAYER_MS) {
				problems.push(`${label}: duration must be <= ${SOUND_LIMITS.MAX_LAYER_MS}ms`);
			}

			if (layer.kind === "oscillator") {
				if (!VALID_WAVES.has(layer.wave)) {
					problems.push(`${label}: invalid wave "${layer.wave}"`);
				}
				if (!Number.isFinite(layer.frequency) || layer.frequency <= 0) {
					problems.push(`${label}: frequency must be a finite number > 0`);
				}
				if (
					layer.frequencyEnd != null &&
					(!Number.isFinite(layer.frequencyEnd) || layer.frequencyEnd <= 0)
				) {
					problems.push(`${label}: frequencyEnd must be a finite number > 0`);
				}
				if (
					layer.glide != null &&
					(!Number.isFinite(layer.glide) ||
						layer.glide <= 0 ||
						(Number.isFinite(layer.duration) && layer.glide > layer.duration))
				) {
					problems.push(`${label}: glide must be a finite number > 0 and <= duration`);
				}
				if (layer.detune != null && !Number.isFinite(layer.detune)) {
					problems.push(`${label}: detune must be a finite number`);
				}
			}

			if (layer.filter) {
				if (!VALID_FILTERS.has(layer.filter.type)) {
					problems.push(`${label}: invalid filter type "${layer.filter.type}"`);
				}
				if (!Number.isFinite(layer.filter.frequency) || layer.filter.frequency <= 0) {
					problems.push(`${label}: filter frequency must be a finite number > 0`);
				}
				if (
					layer.filter.frequencyEnd != null &&
					(!Number.isFinite(layer.filter.frequencyEnd) || layer.filter.frequencyEnd <= 0)
				) {
					problems.push(`${label}: filter frequencyEnd must be a finite number > 0`);
				}
				if (layer.filter.q != null && !Number.isFinite(layer.filter.q)) {
					problems.push(`${label}: filter q must be a finite number`);
				}
			}

			if (Number.isFinite(delay) && Number.isFinite(layer.duration)) {
				maxSpan = Math.max(maxSpan, delay + layer.duration);
			}
		});

		const spanLimit = cue === "success" || cue === "error" ? 300 : 120;
		if (maxSpan > spanLimit) {
			problems.push(`${cue}: total span ${maxSpan}ms exceeds ${spanLimit}ms limit`);
		}
	}

	return problems;
}

/**
 * Sound engine — a lazy, rune-free Web Audio interpreter for cue recipes.
 *
 * Owned by Agent 03. Exported names and signatures are the contract
 * (see workflow/contracts.md §3) and must not change.
 *
 * Invariants every implementation must keep:
 * - `createSoundEngine()` allocates nothing. Only `play()` / `unlock()` may
 *   touch Web Audio, and only through `ensureContext()`.
 * - Never throws. Every failure is swallowed into `state` / `lastError`.
 * - No module-evaluation access to window/navigator/AudioContext.
 */


export interface SoundEngineOptions {
	/**
	 * Returns the context to use, or null when none can/should be created.
	 * Default: lazily `new (window.AudioContext ?? window.webkitAudioContext)()`, memoised.
	 * Tests inject a FakeAudioContext here.
	 */
	getContext?: () => AudioContext | null;
	/** Monotonic clock in ms for rate limiting. Default `performance.now`, falling back to `Date.now`. */
	now?: () => number;
	/**
	 * Whether a context may be created right now. Default:
	 * `typeof navigator === "undefined" ? false : (navigator.userActivation?.isActive ?? true)`.
	 * Keeps context creation inside a user gesture; when it returns false and no
	 * context exists yet, `play()` returns false and state stays "idle".
	 */
	canCreateContext?: () => boolean;
	/** Initial theme. Default `FANCY_SOUND_THEME`. */
	theme?: SoundThemeDefinition;
	/** Overrides for `SOUND_MIN_INTERVAL_MS`. */
	minIntervals?: Partial<Record<SoundCue, number>>;
	/** Initial master volume 0..1. Default 0.5. */
	masterVolume?: number;
	/** Mirrors every state transition (the controller lifts this into `$state`). */
	onStateChange?: (state: SoundEngineState, error: string | null) => void;
}

export interface SoundEngine {
	readonly state: SoundEngineState;
	readonly lastError: string | null;
	/** Voices currently sounding (for leak tests and the status line). */
	readonly voiceCount: number;
	/**
	 * `true` once an AudioContext constructor was found in this environment
	 * (probed without constructing). `false` on the server.
	 */
	readonly supported: boolean;
	/**
	 * Schedules `cue` now. Returns true only if a voice was actually scheduled.
	 * Returns false (never throws) when: unsupported, no context and creation not
	 * allowed, context not running (resume is kicked off, cue dropped), rate-limited,
	 * MAX_VOICES reached, unknown cue.
	 */
	play(cue: SoundCue, options?: SoundPlayOptions): boolean;
	/**
	 * Creates the context if allowed and resumes it if suspended. Resolves true
	 * when the context is running afterwards. Never rejects. Call from a gesture.
	 */
	unlock(): Promise<boolean>;
	/** 0..1; engine multiplies by SOUND_LIMITS.MASTER_CEILING. Ramped over ~20ms. */
	setMasterVolume(volume: number): void;
	setTheme(theme: SoundThemeDefinition): void;
	/** Fades live voices out, stops/disconnects all nodes, closes an owned context, state → "idle". Idempotent. */
	dispose(): void;
}

interface VoiceHandle {
	nodes: AudioNode[];
	source: OscillatorNode | AudioBufferSourceNode;
}

/** Where exponential envelope segments bottom out before the final step to 0. */
const EXP_FLOOR = 1e-4;

function engineClamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function errorMessage(err: unknown): string {
	return err instanceof Error ? err.message : String(err);
}

function defaultGetContext(): AudioContext | null {
	if (typeof window === "undefined") return null;
	const w = window as unknown as {
		AudioContext?: typeof AudioContext;
		webkitAudioContext?: typeof AudioContext;
	};
	const Ctor = w.AudioContext ?? w.webkitAudioContext;
	return Ctor ? new Ctor() : null;
}

function defaultCanCreateContext(): boolean {
	if (typeof navigator === "undefined") return false;
	const nav = navigator as Navigator & { userActivation?: { isActive: boolean } };
	return nav.userActivation?.isActive ?? true;
}

function defaultNow(): number {
	return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function probeSupported(): boolean {
	if (typeof window === "undefined") return false;
	const w = window as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown };
	return typeof w.AudioContext !== "undefined" || typeof w.webkitAudioContext !== "undefined";
}

/** Seeded xorshift32 noise, mapped to [-1, 1]. Deterministic for a given length. */
function fillNoise(data: Float32Array): void {
	let s = 0x9e3779b9;
	for (let i = 0; i < data.length; i++) {
		s ^= s << 13;
		s >>>= 0;
		s ^= s >>> 17;
		s >>>= 0;
		s ^= s << 5;
		s >>>= 0;
		data[i] = (s / 0xffffffff) * 2 - 1;
	}
}

export function createSoundEngine(options: SoundEngineOptions = {}): SoundEngine {
	const getContextFn = options.getContext ?? defaultGetContext;
	const canCreateContextFn = options.canCreateContext ?? defaultCanCreateContext;
	const nowFn = options.now ?? defaultNow;
	const minIntervals = options.minIntervals ?? {};
	let theme = options.theme ?? FANCY_SOUND_THEME;
	let masterVolume = engineClamp(
		Number.isFinite(options.masterVolume) ? (options.masterVolume as number) : 0.5,
		0,
		1
	);
	const onStateChangeCb = options.onStateChange;

	let ctx: AudioContext | null = null;
	let master: GainNode | null = null;
	let limiter: DynamicsCompressorNode | null = null;
	let statechangeListener: (() => void) | null = null;
	let noiseBuffer: AudioBuffer | null = null;
	let resumePromise: Promise<void> | null = null;
	// Bumped by dispose(). Async continuations captured before a teardown compare
	// against it and stay silent when they belong to a previous life.
	let disposeGeneration = 0;
	let state: SoundEngineState = "idle";
	let lastError: string | null = null;
	let voiceCount = 0;
	const activeVoices = new Set<VoiceHandle>();
	const lastAt: Partial<Record<SoundCue, number>> = {};

	function setState(next: SoundEngineState, error: string | null): void {
		if (next === state) {
			if (error) lastError = error;
			return;
		}
		state = next;
		lastError = error;
		onStateChangeCb?.(next, error);
	}

	function syncFromContextState(rawState: string): void {
		if (rawState === "running") setState("ready", null);
		else if (rawState === "suspended" || rawState === "interrupted") setState("suspended", null);
		else if (rawState === "closed") setState("blocked", null);
	}

	function attachContext(context: AudioContext): void {
		ctx = context;
		const listener = () => syncFromContextState(context.state);
		context.addEventListener("statechange", listener);
		statechangeListener = listener;

		master = context.createGain();
		master.gain.value = masterVolume * SOUND_LIMITS.MASTER_CEILING;

		if (typeof context.createDynamicsCompressor === "function") {
			try {
				const comp = context.createDynamicsCompressor();
				// A safety limiter, not a colour: it only engages near full scale.
				// Set lower, its ~3 ms attack shaved the first transient of every
				// short tap (the part that makes a tap sound crisp) by up to 8 dB.
				comp.threshold.value = -3;
				comp.knee.value = 0;
				comp.ratio.value = 20;
				comp.attack.value = 0.001;
				comp.release.value = 0.1;
				master.connect(comp);
				comp.connect(context.destination);
				limiter = comp;
			} catch {
				limiter = null;
				master.connect(context.destination);
			}
		} else {
			master.connect(context.destination);
		}

		syncFromContextState(context.state);
	}

	function ensureContext(): AudioContext | null {
		if (ctx) return ctx;
		if (!canCreateContextFn()) return null;
		let created: AudioContext | null;
		try {
			created = getContextFn();
			if (!created) {
				setState("unsupported", null);
				return null;
			}
			// A context whose createGain()/addEventListener throws degrades to
			// "unsupported" here instead of throwing out through a click handler.
			attachContext(created);
		} catch (err) {
			setState("unsupported", errorMessage(err));
			return null;
		}
		return created;
	}

	function kickResume(context: AudioContext): Promise<void> {
		if (resumePromise) return resumePromise;
		// dispose() can land while resume() is still pending. The continuations
		// below then hold a context this engine no longer owns, so they may only
		// touch state while that context is still the current one — otherwise a
		// disposed engine would report itself ready/blocked again and call its
		// state callback from an obsolete context.
		const generation = disposeGeneration;
		const isCurrent = () => generation === disposeGeneration && ctx === context;
		resumePromise = context
			.resume()
			.then(() => {
				if (isCurrent()) syncFromContextState(context.state);
			})
			.catch((err: unknown) => {
				if (isCurrent()) setState("blocked", errorMessage(err));
			})
			.finally(() => {
				// A dispose() already cleared this slot (and a later kickResume may
				// own it now); only the current generation may null it out.
				if (generation === disposeGeneration) resumePromise = null;
			});
		return resumePromise;
	}

	// 250 ms is longer than any noise layer a valid theme may contain
	// (SOUND_LIMITS.MAX_LAYER_MS is 400 but every transient is < 100 ms), and
	// sources loop — a full second would cost ~190 KiB and ~0.8 ms of fill on
	// the user's very first cue for nothing.
	const NOISE_BUFFER_SECONDS = 0.25;
	function getNoiseBuffer(context: AudioContext): AudioBuffer {
		if (noiseBuffer) return noiseBuffer;
		const length = Math.max(1, Math.round(context.sampleRate * NOISE_BUFFER_SECONDS));
		const buffer = context.createBuffer(1, length, context.sampleRate);
		fillNoise(buffer.getChannelData(0));
		noiseBuffer = buffer;
		return buffer;
	}
	// Each noise voice starts at a different offset into the shared buffer so
	// consecutive transients are not bit-identical; the rotation is
	// deterministic (no Math.random) so tests stay reproducible.
	let noiseOffsetStep = 0;
	function nextNoiseOffset(buffer: AudioBuffer): number {
		noiseOffsetStep = (noiseOffsetStep + 1) % 8;
		return (buffer.duration * noiseOffsetStep) / 8;
	}

	function renderLayer(
		context: AudioContext,
		masterNode: AudioNode,
		layer: SoundLayer,
		recipeGain: number,
		opts: { volume: number; pitch: number; rate: number }
	): VoiceHandle {
		const { volume, pitch, rate } = opts;
		const delayMs = layer.delay ?? 0;
		const t0 = context.currentTime + delayMs / 1000 / rate;
		// MAX_LAYER_MS is documented as a non-configurable hard guard, but only
		// validateSoundTheme() enforces it — a theme passed straight to setTheme()
		// is never validated. Clamp here too so a huge finite duration cannot keep
		// a source/voice slot alive for minutes.
		const durationMs = Math.min(layer.duration, SOUND_LIMITS.MAX_LAYER_MS);
		const durationSec = durationMs / 1000 / rate;
		const pitchMul = 2 ** (pitch / 12);

		let source: OscillatorNode | AudioBufferSourceNode;
		let noiseStartOffset = 0;
		if (layer.kind === "oscillator") {
			const osc = context.createOscillator();
			osc.type = layer.wave;
			const freqStart = layer.frequency * pitchMul;
			osc.frequency.value = freqStart;
			if (layer.detune) osc.detune.value = layer.detune;
			if (layer.frequencyEnd != null) {
				const freqEnd = layer.frequencyEnd * pitchMul;
				// A glide shorter than the layer lets a fast pitch drop ring out on
				// its landing note; unset or out-of-range falls back to the whole layer.
				const glideMs =
					layer.glide != null && Number.isFinite(layer.glide) && layer.glide > 0
						? Math.min(layer.glide, durationMs)
						: durationMs;
				osc.frequency.setValueAtTime(freqStart, t0);
				osc.frequency.exponentialRampToValueAtTime(
					Math.max(1, freqEnd),
					t0 + glideMs / 1000 / rate
				);
			}
			source = osc;
		} else {
			const buf = context.createBufferSource();
			buf.buffer = getNoiseBuffer(context);
			buf.loop = true;
			source = buf;
			noiseStartOffset = nextNoiseOffset(buf.buffer);
		}

		const nodes: AudioNode[] = [source];
		let node: AudioNode = source;

		if (layer.filter) {
			const filterNode = context.createBiquadFilter();
			filterNode.type = layer.filter.type;
			filterNode.frequency.value = layer.filter.frequency;
			if (layer.filter.q != null) filterNode.Q.value = layer.filter.q;
			if (layer.filter.frequencyEnd != null) {
				filterNode.frequency.setValueAtTime(layer.filter.frequency, t0);
				filterNode.frequency.exponentialRampToValueAtTime(
					Math.max(1, layer.filter.frequencyEnd),
					t0 + durationSec
				);
			}
			node.connect(filterNode);
			node = filterNode;
			nodes.push(filterNode);
		}

		const gainNode = context.createGain();
		node.connect(gainNode);
		gainNode.connect(masterNode);
		nodes.push(gainNode);

		const a = Math.max(layer.envelope.attack, SOUND_LIMITS.MIN_ATTACK_MS) / 1000 / rate;
		const d = layer.envelope.decay / 1000 / rate;
		const r = Math.max(layer.envelope.release, SOUND_LIMITS.MIN_RELEASE_MS) / 1000 / rate;
		const sustain = layer.envelope.sustain;
		const peak = Math.min(layer.gain * recipeGain * volume, SOUND_LIMITS.LAYER_PEAK_CEILING);
		const tDecayEnd = t0 + a + d;
		// Float drift can put `t0 + duration - r` a hair BEFORE `t0 + a + d` even
		// when the recipe makes them equal; a hold scheduled before the decay
		// ramp's end turns that whole ramp into a flat hold at the peak.
		const tRel = Math.max(t0 + durationSec - r, tDecayEnd);

		gainNode.gain.setValueAtTime(0, t0);
		gainNode.gain.linearRampToValueAtTime(peak, t0 + a);
		if (layer.envelope.curve === "exponential" && peak > EXP_FLOOR) {
			// Exponential ramps cannot reach 0, so they fall to a floor ~-80 dB
			// below full scale and the final step to 0 lands on silence.
			const held = Math.max(peak * sustain, EXP_FLOOR);
			if (d > 0) gainNode.gain.exponentialRampToValueAtTime(held, tDecayEnd);
			gainNode.gain.setValueAtTime(held, tRel);
			gainNode.gain.exponentialRampToValueAtTime(EXP_FLOOR, tRel + r);
			gainNode.gain.setValueAtTime(0, tRel + r);
		} else {
			gainNode.gain.linearRampToValueAtTime(peak * sustain, tDecayEnd);
			gainNode.gain.setValueAtTime(peak * sustain, tRel);
			gainNode.gain.linearRampToValueAtTime(0, tRel + r);
		}

		if (layer.kind === "noise") (source as AudioBufferSourceNode).start(t0, noiseStartOffset);
		else source.start(t0);
		source.stop(t0 + durationSec + 0.01);

		return { nodes, source };
	}

	return {
		get state(): SoundEngineState {
			return state;
		},
		get lastError(): string | null {
			return lastError;
		},
		get voiceCount(): number {
			return voiceCount;
		},
		get supported(): boolean {
			return probeSupported();
		},

		play(cue: SoundCue, options: SoundPlayOptions = {}): boolean {
			if (state === "unsupported") return false;

			const recipe = theme.cues[cue];
			if (!recipe) return false;

			const interval = minIntervals[cue] ?? SOUND_MIN_INTERVAL_MS[cue] ?? 15;
			const last = lastAt[cue] ?? Number.NEGATIVE_INFINITY;
			if (nowFn() - last < interval) return false;

			const context = ensureContext();
			if (!context) return false;

			if (context.state !== "running") {
				void kickResume(context);
				return false;
			}

			// Voices are counted per layer, so admit a cue only if ALL its layers fit.
			if (voiceCount + recipe.layers.length > SOUND_LIMITS.MAX_VOICES) return false;

			const volume = engineClamp(Number.isFinite(options.volume) ? (options.volume as number) : 1, 0, 1);
			const pitch = engineClamp(Number.isFinite(options.pitch) ? (options.pitch as number) : 0, -24, 24);
			const rate = engineClamp(
				Number.isFinite(options.playbackRate) ? (options.playbackRate as number) : 1,
				0.25,
				4
			);
			const recipeGain = recipe.gain ?? 1;

			const createdVoices: VoiceHandle[] = [];
			try {
				if (!master) throw new Error("master gain missing");
				for (const layer of recipe.layers) {
					createdVoices.push(
						renderLayer(context, master, layer, recipeGain, { volume, pitch, rate })
					);
				}
			} catch (err) {
				for (const voice of createdVoices) {
					for (const n of voice.nodes) {
						try {
							n.disconnect();
						} catch {
							// already disconnected
						}
					}
				}
				lastError = errorMessage(err);
				return false;
			}

			voiceCount += createdVoices.length;
			for (const voice of createdVoices) {
				activeVoices.add(voice);
				voice.source.onended = () => {
					activeVoices.delete(voice);
					for (const n of voice.nodes) {
						try {
							n.disconnect();
						} catch {
							// already disconnected
						}
					}
					voiceCount = Math.max(0, voiceCount - 1);
				};
			}

			lastAt[cue] = nowFn();
			return true;
		},

		async unlock(): Promise<boolean> {
			try {
				const context = ensureContext();
				if (!context) return false;
				if (context.state !== "running") {
					await kickResume(context);
				}
				return context.state === "running";
			} catch {
				return false;
			}
		},

		setMasterVolume(volume: number): void {
			const v = engineClamp(Number.isFinite(volume) ? volume : 0, 0, 1);
			masterVolume = v;
			if (master && ctx) {
				const now = ctx.currentTime;
				const target = v * SOUND_LIMITS.MASTER_CEILING;
				master.gain.cancelScheduledValues(now);
				master.gain.linearRampToValueAtTime(target, now + 0.02);
			}
		},

		setTheme(next: SoundThemeDefinition): void {
			theme = next;
		},

		dispose(): void {
			// Invalidates every async continuation captured before this point.
			disposeGeneration += 1;
			// A hard stop by design: dispose() tears the graph down synchronously
			// (the context is closed right after), so a fade scheduled here could
			// never render. Voices are ≤ 300 ms and dispose() is not a user path.
			for (const voice of [...activeVoices]) {
				try {
					const now = ctx ? ctx.currentTime : 0;
					const gainNode = voice.nodes[voice.nodes.length - 1] as GainNode;
					gainNode.gain.cancelScheduledValues(now);
					gainNode.gain.setValueAtTime(0, now);
					voice.source.stop(now);
				} catch {
					// best-effort; ignore
				}
				for (const n of voice.nodes) {
					try {
						n.disconnect();
					} catch {
						// already disconnected
					}
				}
			}
			activeVoices.clear();
			voiceCount = 0;

			if (master) {
				try {
					master.disconnect();
				} catch {
					// already disconnected
				}
				master = null;
			}
			if (limiter) {
				try {
					limiter.disconnect();
				} catch {
					// already disconnected
				}
				limiter = null;
			}
			if (ctx) {
				if (statechangeListener) {
					try {
						ctx.removeEventListener("statechange", statechangeListener);
					} catch {
						// ignore
					}
				}
				try {
					void ctx.close();
				} catch {
					// ignore
				}
				ctx = null;
			}
			statechangeListener = null;
			noiseBuffer = null;
			resumePromise = null;
			for (const key of Object.keys(lastAt)) delete lastAt[key as SoundCue];

			setState("idle", null);
		},
	};
}

/**
 * Sound controller — the module-level singleton that owns the user's sound
 * preference, persists it, and drives the engine. It is a singleton because
 * `sound.play()` must be callable from anywhere, including code that never
 * runs inside a React tree.
 *
 * Invariants:
 * - ZERO browser-global access at module evaluation. Preferences hydrate
 *   lazily on the first IMPERATIVE entry point — any controller getter or
 *   method, or `hydrateSound()` called from an effect — never on import and
 *   never from a render path.
 * - `play()` is a no-op unless in the browser AND enabled AND the engine can
 *   schedule. It never throws.
 * - `enable()` never plays a cue itself; the confirmation cue lives in
 *   SoundToggle (inside the user's click).
 * - A cue that arrives while the AudioContext is still idle or suspended is
 *   not lost: exactly ONE pending cue is kept, the context is unlocked inside
 *   the same gesture, and that cue is replayed once the context runs. Bursts
 *   are never queued.
 * - `sound` is a plain object literal so tests can `vi.spyOn(sound, "play")`.
 *
 * React binding: a module-scope store read through `useSyncExternalStore`
 * (`subscribeSound` / `getSoundSnapshot` / `getSoundServerSnapshot`), with no
 * provider and no context. The `sound` prop is an ordinary boolean on seven
 * components and must work with zero setup; the state is genuinely global (one
 * storage key, one cross-tab listener, one AudioContext); and a store
 * re-renders only the components that actually subscribed, where a provider
 * would re-render its whole subtree on every volume change.
 */


export interface SoundController {
	// --- current preferences (each read hydrates on first access) ---
	readonly enabled: boolean;
	readonly volume: number;
	readonly theme: SoundThemeName;
	/** Plain snapshot object (new object per read), safe to spread/JSON. */
	readonly preferences: SoundPreferences;
	/** Stable view over the live status; `getSoundStatus()` returns the same data as a fresh object. */
	readonly status: SoundStatus;

	// --- playback ---
	/** No-op (returns void, never throws) unless in browser AND enabled AND engine can schedule. */
	play(cue: SoundCue, options?: SoundPlayOptions): void;
	/** Creates/resumes the AudioContext inside the current gesture. Resolves engine-running. */
	unlock(): Promise<boolean>;

	// --- preferences (each persists, notifies subscribers, mirrors into the engine) ---
	/** Also calls unlock() fire-and-forget — the enabling click IS the gesture. Plays nothing. */
	enable(): void;
	disable(): void;
	/** Returns the new `enabled`. */
	toggle(): boolean;
	setEnabled(enabled: boolean): void;
	/** Clamped [0,1]; NaN ignored. */
	setVolume(volume: number): void;
	/** Unknown names ignored. */
	setTheme(theme: SoundThemeName): void;

	/** Store contract, unchanged: calls `run` immediately, then on every preference change. */
	subscribe(run: (prefs: SoundPreferences) => void): () => void;
}

/** What a `useSyncExternalStore` reader sees. Identity-cached — see `getSoundSnapshot`. */
export interface SoundSnapshot {
	readonly enabled: boolean;
	readonly volume: number;
	readonly theme: SoundThemeName;
	readonly status: SoundStatus;
}

function createInitialStatus(): SoundStatus {
	return {
		supported: false,
		enabled: false,
		volume: DEFAULT_SOUND_PREFERENCES.volume,
		theme: DEFAULT_SOUND_PREFERENCES.theme,
		engine: "idle",
		storage: "untouched",
		lastCue: null,
		lastPlayedAt: null,
		lastError: null,
	};
}

const prefs: SoundPreferences = { ...DEFAULT_SOUND_PREFERENCES };
const status: SoundStatus = createInitialStatus();
let hydrated = false;
let storageListenerAttached = false;
let engine: SoundEngine | null = null;
let pending: { cue: SoundCue; options?: SoundPlayOptions } | null = null;
let unlocking = false;
const subscribers = new Set<(prefs: SoundPreferences) => void>();
const reactListeners = new Set<() => void>();
/** Bumped by every mutation path; the snapshot cache is keyed on it. */
let version = 0;

/** Pure parser for the stored JSON. Never throws. Exported for tests. */
export function parseStoredPreferences(raw: string | null): SoundPreferences {
	if (raw == null) return { ...DEFAULT_SOUND_PREFERENCES };
	try {
		const data = JSON.parse(raw) as Partial<Record<string, unknown>> | null;
		if (!data || typeof data !== "object" || data.v !== 1) return { ...DEFAULT_SOUND_PREFERENCES };
		const volume =
			typeof data.volume === "number" && Number.isFinite(data.volume)
				? Math.min(1, Math.max(0, data.volume))
				: DEFAULT_SOUND_PREFERENCES.volume;
		const theme = (SOUND_THEME_NAMES as readonly string[]).includes(data.theme as string)
			? (data.theme as SoundThemeName)
			: DEFAULT_SOUND_PREFERENCES.theme;
		return { enabled: data.enabled === true, volume, theme };
	} catch {
		return { ...DEFAULT_SOUND_PREFERENCES };
	}
}

/**
 * Writes preferences field by field, never `prefs = …`. The Svelte reason (a
 * replacement `$state` proxy created inside a reader's own derived would be
 * untracked for that reader) is gone with the runes, but `ensureEngine`'s
 * options and `statusView` both read through this one object, so the rule is
 * kept: one object, mutated in place, and the two files stay diffable.
 */
function assignPrefs(next: SoundPreferences): void {
	prefs.enabled = next.enabled;
	prefs.volume = next.volume;
	prefs.theme = next.theme;
}

function snapshot(): SoundPreferences {
	return { enabled: prefs.enabled, volume: prefs.volume, theme: prefs.theme };
}

/**
 * Marks the state dirty and wakes every `useSyncExternalStore` reader.
 *
 * Deliberately split from `notify()`. `subscribe()`'s contract is a
 * PREFERENCES store: it must fire exactly where the Svelte controller fires it
 * and not one time more. A React reader additionally renders `status`, which
 * `persist()`, `markPlayed()` and the engine's `onStateChange` change without
 * touching preferences. So every mutation path bumps the version; only the
 * preference paths also fan out to `subscribers`.
 */
function bump(): void {
	version += 1;
	for (const listener of reactListeners) listener();
}

function notify(): void {
	bump();
	const next = snapshot();
	for (const run of subscribers) run(next);
}

/** Persists the current preferences. Every failure is swallowed into `status.storage`. */
function persist(): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(
			SOUND_STORAGE_KEY,
			JSON.stringify({ v: 1, enabled: prefs.enabled, volume: prefs.volume, theme: prefs.theme })
		);
		status.storage = "ok";
	} catch (err) {
		status.storage = "error";
		status.lastError = err instanceof Error ? err.message : String(err);
	}
	bump();
}

/** Cross-tab sync. Never writes back to storage — that would loop the tab that wrote it. */
function handleStorage(event: StorageEvent): void {
	if (event.key !== SOUND_STORAGE_KEY && event.key !== null) return;
	const next = parseStoredPreferences(event.newValue);
	// The Svelte source wrapped the two writes below in `untrack`, because
	// Svelte rejects a `$state` write made while a derived is the active
	// reaction. React has no such rule and the wrappers are gone; nothing else
	// about this function changed.
	assignPrefs(next);
	status.storage = "ok";
	engine?.setMasterVolume(next.volume);
	engine?.setTheme(getSoundTheme(next.theme));
	notify();
}

/** Lazy hydration: reads storage once, attaches the cross-tab listener once, probes support once. */
function ensure(): void {
	if (hydrated) return;
	hydrated = true;
	if (typeof window === "undefined") return;
	try {
		assignPrefs(parseStoredPreferences(window.localStorage.getItem(SOUND_STORAGE_KEY)));
		status.storage = "ok";
	} catch {
		status.storage = "unavailable";
	}
	// Probe without constructing: a browser with no Web Audio is known
	// before the first click, so a SoundToggle can present itself honestly.
	status.supported = typeof window.AudioContext !== "undefined" || "webkitAudioContext" in window;
	if (!status.supported) status.engine = "unsupported";
	if (!storageListenerAttached) {
		storageListenerAttached = true;
		window.addEventListener("storage", handleStorage);
	}
	// React readers start at the frozen defaults — the same values the server
	// rendered — and this is the moment they learn the stored preference.
	// `subscribers` are NOT called: `subscribe()` runs `ensure()` before it
	// registers, so a store consumer never saw the pre-hydration value.
	bump();
}

/** Creates the engine on first use. Creating it allocates nothing (no AudioContext yet). */
function ensureEngine(): SoundEngine {
	if (!engine) {
		engine = createSoundEngine({
			onStateChange: (state, error) => {
				status.engine = state;
				// A transition without an error must not erase a storage message
				// the Sound Lab still wants to show; `lastError` means "last".
				if (error) status.lastError = error;
				bump();
			},
			masterVolume: prefs.volume,
			theme: getSoundTheme(prefs.theme),
		});
	}
	return engine;
}

function markPlayed(cue: SoundCue): void {
	status.lastCue = cue;
	status.lastPlayedAt = performance.now();
	bump();
}

/**
 * Stable view over the live status. A fresh spread would hand every caller a
 * new object identity on every read; with getters, `sound.status` is one
 * object for the life of the module and still reports live values.
 */
const statusView: SoundStatus = {
	get supported() {
		return status.supported;
	},
	get enabled() {
		return prefs.enabled;
	},
	get volume() {
		return prefs.volume;
	},
	get theme() {
		return prefs.theme;
	},
	get engine() {
		return status.engine;
	},
	get storage() {
		return status.storage;
	},
	get lastCue() {
		return status.lastCue;
	},
	get lastPlayedAt() {
		return status.lastPlayedAt;
	},
	get lastError() {
		return status.lastError;
	},
};

export const sound: SoundController = {
	get enabled() {
		ensure();
		return prefs.enabled;
	},
	get volume() {
		ensure();
		return prefs.volume;
	},
	get theme() {
		ensure();
		return prefs.theme;
	},
	get preferences() {
		ensure();
		return snapshot();
	},
	get status() {
		ensure();
		return statusView;
	},
	play(cue: SoundCue, options?: SoundPlayOptions): void {
		ensure();
		if (typeof window === "undefined") return;
		if (!prefs.enabled) return;
		const eng = ensureEngine();
		if (eng.play(cue, options)) {
			markPlayed(cue);
			return;
		}
		// Not scheduled. If that is because the context is still idle (first
		// cue after a cold load), suspended (browser paused it), or blocked (an
		// earlier resume() was rejected outside a gesture — this call comes from
		// one, so it can still recover), unlock inside this same gesture and
		// replay exactly this one cue once running. Any other reason
		// (unsupported, rate-limited, voice cap) stays dropped.
		if (eng.state !== "idle" && eng.state !== "suspended" && eng.state !== "blocked") return;
		pending = { cue, options };
		if (unlocking) return;
		unlocking = true;
		void eng.unlock().then((ok) => {
			unlocking = false;
			const next = pending;
			pending = null;
			if (!ok || !next || !prefs.enabled) return;
			if (eng.play(next.cue, next.options)) markPlayed(next.cue);
		});
	},
	unlock(): Promise<boolean> {
		ensure();
		if (typeof window === "undefined") return Promise.resolve(false);
		return ensureEngine().unlock();
	},
	enable(): void {
		ensure();
		prefs.enabled = true;
		persist();
		notify();
		// Fire-and-forget: the click that enables sound IS the user gesture that
		// may unlock the AudioContext. No cue plays here — see SoundToggle.
		void sound.unlock();
	},
	disable(): void {
		ensure();
		prefs.enabled = false;
		persist();
		notify();
	},
	// toggle() and setEnabled() route through enable()/disable() so all three
	// share one unlock policy — a consumer building their own control with
	// `sound.toggle()` gets the same gesture-bound AudioContext as SoundToggle.
	toggle(): boolean {
		ensure();
		if (prefs.enabled) sound.disable();
		else sound.enable();
		return prefs.enabled;
	},
	setEnabled(enabled: boolean): void {
		ensure();
		if (enabled === true) sound.enable();
		else sound.disable();
	},
	setVolume(volume: number): void {
		ensure();
		if (!Number.isFinite(volume)) return;
		prefs.volume = Math.min(1, Math.max(0, volume));
		persist();
		engine?.setMasterVolume(prefs.volume);
		notify();
	},
	setTheme(theme: SoundThemeName): void {
		ensure();
		if (!(SOUND_THEME_NAMES as readonly string[]).includes(theme)) return;
		prefs.theme = theme;
		persist();
		engine?.setTheme(getSoundTheme(theme));
		notify();
	},
	subscribe(run: (prefs: SoundPreferences) => void): () => void {
		ensure();
		subscribers.add(run);
		run(snapshot());
		return () => {
			subscribers.delete(run);
		};
	},
};

/** Non-reactive snapshot for status lines / logging. Always a fresh plain object. */
export function getSoundStatus(): SoundStatus {
	ensure();
	return {
		supported: status.supported,
		enabled: prefs.enabled,
		volume: prefs.volume,
		theme: prefs.theme,
		engine: status.engine,
		storage: status.storage,
		lastCue: status.lastCue,
		lastPlayedAt: status.lastPlayedAt,
		lastError: status.lastError,
	};
}

// ---------------------------------------------------------------------------
// The React store contract
// ---------------------------------------------------------------------------

/**
 * What the server renders and what the client's HYDRATION render returns:
 * the frozen defaults. Never calls `ensure()`, never touches localStorage, so
 * a server/client divergence is not reachable — the stored preference only
 * arrives after `hydrateSound()` runs in an effect.
 */
const SERVER_SNAPSHOT: SoundSnapshot = Object.freeze({
	enabled: DEFAULT_SOUND_PREFERENCES.enabled,
	volume: DEFAULT_SOUND_PREFERENCES.volume,
	theme: DEFAULT_SOUND_PREFERENCES.theme,
	status: Object.freeze(createInitialStatus()),
});

let snapshotCache: SoundSnapshot = SERVER_SNAPSHOT;
let snapshotVersion = version;

export function subscribeSound(listener: () => void): () => void {
	reactListeners.add(listener);
	return () => {
		reactListeners.delete(listener);
	};
}

/**
 * IDENTITY-CACHED, and mandatory: `useSyncExternalStore` calls `getSnapshot`
 * on every render and infinite-loops if the identity changes with no real
 * change. `sound.preferences` and `getSoundStatus()` still return a fresh
 * object per call by design — this cache is additive, rebuilt only when a
 * mutation path bumped the version.
 *
 * It never calls `ensure()`: a render path must not read localStorage. Before
 * hydration it returns exactly the object `getSoundServerSnapshot()` returns.
 */
export function getSoundSnapshot(): SoundSnapshot {
	if (snapshotVersion !== version) {
		snapshotVersion = version;
		snapshotCache = {
			enabled: prefs.enabled,
			volume: prefs.volume,
			theme: prefs.theme,
			status: {
				supported: status.supported,
				enabled: prefs.enabled,
				volume: prefs.volume,
				theme: prefs.theme,
				engine: status.engine,
				storage: status.storage,
				lastCue: status.lastCue,
				lastPlayedAt: status.lastPlayedAt,
				lastError: status.lastError,
			},
		};
	}
	return snapshotCache;
}

/** The frozen defaults. NEVER calls `ensure()`, never touches localStorage. */
export function getSoundServerSnapshot(): SoundSnapshot {
	return SERVER_SNAPSHOT;
}

/**
 * Idempotent. Reads localStorage, attaches the cross-tab listener, probes
 * AudioContext support without constructing one, then wakes every store
 * reader. Called from an EFFECT (`use-sound.ts`), never from a render.
 */
export function hydrateSound(): void {
	ensure();
}

/**
 * Test-only: disposes the engine, resets prefs to defaults, clears the storage
 * listener and the preference subscribers, forgets storage state. Not exported
 * from index.ts.
 *
 * `reactListeners` is deliberately NOT cleared: those subscriptions belong to
 * `useSyncExternalStore` and are released by its own cleanup. Dropping one
 * behind React's back would strand a still-mounted component with a store it
 * can never hear from again.
 */
export function resetSoundForTests(): void {
	engine?.dispose();
	engine = null;
	if (storageListenerAttached && typeof window !== "undefined") {
		window.removeEventListener("storage", handleStorage);
	}
	storageListenerAttached = false;
	subscribers.clear();
	pending = null;
	unlocking = false;
	hydrated = false;
	assignPrefs(DEFAULT_SOUND_PREFERENCES);
	Object.assign(status, createInitialStatus());
	bump();
}

/**
 * The React bindings over the sound singleton.
 *
 * Two audiences, two hooks. A component with a `sound` PROP only ever plays a
 * cue, so it uses `useSoundCue` and never subscribes. A control that RENDERS
 * the preference — SoundToggle, the docs' Sound Lab — reads the store through
 * `useSound` / `useSoundEnabled` / `useSoundStatus`, which subscribe and which
 * trigger the one lazy `localStorage` read from an effect.
 */


/** The imperative half of `useSound()`'s return value. */
export type SoundControls = Pick<
	SoundController,
	"play" | "unlock" | "enable" | "disable" | "toggle" | "setEnabled" | "setVolume" | "setTheme"
>;

/**
 * One frozen module-scope object, so the identity is stable for every consumer
 * for the life of the page. Every method delegates to `sound` at CALL time
 * rather than capturing the function — that is what keeps `vi.spyOn(sound,
 * "play")` observable through the hook, and what lets `enable()` reach the
 * live `sound.unlock()`.
 */
const CONTROLS: SoundControls = Object.freeze({
	play(cue: SoundCue, options?: SoundPlayOptions): void {
		sound.play(cue, options);
	},
	unlock(): Promise<boolean> {
		return sound.unlock();
	},
	enable(): void {
		sound.enable();
	},
	disable(): void {
		sound.disable();
	},
	toggle(): boolean {
		return sound.toggle();
	},
	setEnabled(enabled: boolean): void {
		sound.setEnabled(enabled);
	},
	setVolume(volume: number): void {
		sound.setVolume(volume);
	},
	setTheme(theme: SoundThemeName): void {
		sound.setTheme(theme);
	},
});

const getEnabled = (): boolean => getSoundSnapshot().enabled;
const getServerEnabled = (): boolean => getSoundServerSnapshot().enabled;
const getStatus = (): SoundStatus => getSoundSnapshot().status;
const getServerStatus = (): SoundStatus => getSoundServerSnapshot().status;
const getEngineState = (): SoundEngineState => getSoundSnapshot().status.engine;
const getServerEngineState = (): SoundEngineState => getSoundServerSnapshot().status.engine;

/**
 * The one place storage is read. It runs in an effect, so the server render
 * and the hydration render both see the defaults and only the commit that
 * follows can learn the stored preference.
 */
function useHydrateSound(): void {
	useEffect(() => {
		hydrateSound();
	}, []);
}

/**
 * A cue player for a component's own `sound` prop. Permanently identity-stable;
 * a no-op while `enabled` is falsy.
 *
 * DELIBERATELY DOES NOT SUBSCRIBE — a Button must not re-render because the
 * user changed the volume in a settings panel elsewhere on the page. Whether a
 * cue is audible is decided inside `sound.play()` at call time, which is also
 * where the lazy hydration happens for this path.
 */
export function useSoundCue(
	enabled: boolean | undefined
): (cue: SoundCue, options?: SoundPlayOptions) => void {
	const enabledRef = useLiveRef(enabled);

	return useCallback(
		(cue: SoundCue, options?: SoundPlayOptions) => {
			if (!enabledRef.current) return;
			sound.play(cue, options);
		},
		[enabledRef]
	);
}

/**
 * The full store plus the imperative controls. Subscribes, and runs
 * `hydrateSound()` in an effect. For controls that RENDER the preference.
 */
export function useSound(): SoundSnapshot & SoundControls {
	const snapshot = useSyncExternalStore(
		subscribeSound,
		getSoundSnapshot,
		getSoundServerSnapshot
	);
	useHydrateSound();

	// Memoised on the snapshot alone: `CONTROLS` never changes identity, so the
	// returned object changes exactly when the state a consumer renders changed.
	return useMemo(() => ({ ...snapshot, ...CONTROLS }), [snapshot]);
}

/**
 * Just the master switch. Selecting the scalar rather than the snapshot is what
 * keeps a toggle from re-rendering on every cue: `status.lastPlayedAt` moves on
 * each `play()`, and `useSyncExternalStore` bails out when the selected value
 * is `Object.is`-equal.
 */
export function useSoundEnabled(): boolean {
	const enabled = useSyncExternalStore(subscribeSound, getEnabled, getServerEnabled);
	useHydrateSound();
	return enabled;
}

/**
 * The live status object (identity-cached by the store).
 *
 * A reader of the WHOLE object wakes for every field, `lastCue` and
 * `lastPlayedAt` included — so a component using this re-renders on every cue
 * played anywhere on the page. Read a single field through a selector hook
 * (`useSoundEnabled`, `useSoundEngineState`) unless you genuinely render more
 * than one.
 */
export function useSoundStatus(): SoundStatus {
	const status = useSyncExternalStore(subscribeSound, getStatus, getServerStatus);
	useHydrateSound();
	return status;
}

/**
 * Just the engine's state. Internal to the family — SoundToggle renders this
 * one field of `status`, and `markPlayed()` rewrites the whole status object on
 * every cue, so selecting the scalar is what keeps a toggle from re-rendering
 * because a button elsewhere on the page made a sound. Same `Object.is`
 * bail-out `useSoundEnabled` relies on.
 */
export function useSoundEngineState(): SoundEngineState {
	const engineState = useSyncExternalStore(subscribeSound, getEngineState, getServerEngineState);
	useHydrateSound();
	return engineState;
}

/**
 * Props for ChatPanel
 */
export interface ChatPanelProps {
	/** Whether a reply is still arriving. Pins the scroll region to its bottom while true. */
	streaming?: boolean;
	/** Renders `emptyState` in place of `children` — a conversation with no turns yet. */
	empty?: boolean;
	/** Label on the pill that appears once the reader scrolls away from the bottom. */
	returnLabel?: string;
	/** Accessible name for the panel as a whole. */
	label?: string;
	/** Sticky top region: a title, a model name, a close button. */
	header?: ReactNode;
	/** The message stream, filling the scroll region. */
	children?: ReactNode;
	/** Sticky bottom region — where `Composer` belongs. */
	composer?: ReactNode;
	/** Rendered instead of `children` while `empty` — where `ChatEmptyState` belongs. */
	emptyState?: ReactNode;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Plays the press cue through the sound controller when the
	 * jump-to-latest pill is activated. Off by default; only audible
	 * once the user has enabled sound.
	 */
	sound?: boolean;
}

/** How close to the bottom (px) still counts as pinned — the autoscroll hook's own default. */
const BOTTOM_THRESHOLD = 40;

export const ChatPanel = forwardRef<HTMLDivElement, ChatPanelProps>(function ChatPanel(
	{
		streaming = false,
		empty = false,
		returnLabel = "Jump to latest",
		label = "Conversation",
		header,
		children,
		composer,
		emptyState,
		className,
		sound = false,
	},
	ref
) {
	const [scrollEl, scrollRef] = useElementRef<HTMLDivElement>();
	// The transcript itself. The scroll region has a fixed height, so it never
	// resizes; its content is what grows when an image lands or a font swaps in.
	const [contentEl, contentRef] = useElementRef<HTMLDivElement>();

	// Content that fits its container counts as pinned, so the pill starts hidden
	// and the first sync corrects it if the transcript is already taller.
	const [stuck, setStuck] = useState(true);

	/**
	 * Whether the reader has taken the scrollbar over. Until they have, the panel
	 * still counts as opening, and every batch of arriving content lands it at the
	 * latest turn — a transcript that renders a frame after mount would otherwise
	 * open at the top of a conversation nobody asked to re-read.
	 */
	const touched = useRef(false);
	/** Suppresses the scroll event our own snap is about to produce. */
	const selfScroll = useRef(false);
	/** Batches a burst of mutations into one read of the geometry. */
	const frame = useRef<number | null>(null);
	/** The observer callback outlives any single render; it reads `empty` here. */
	const emptyLive = useLiveRef(empty);

	const playCue = useSoundCue(sound);

	/**
	 * The pill's visibility is tracked here rather than through the autoscroll
	 * hook's `onStickChange`, because the hook releases every listener the moment
	 * `enabled` goes false — which is most of the time, since it is only enabled
	 * while a reply streams. A reader scrolling up between replies would
	 * otherwise never be offered the way back.
	 */
	const syncStuck = useCallback((): void => {
		const el = scrollEl;
		if (!el) return;
		setStuck(el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD);
	}, [scrollEl]);

	/**
	 * Every scroll the panel performs on its own behalf goes through here, so the
	 * scroll event it produces is not mistaken for the reader reaching for the
	 * scrollbar. One frame is enough to tell the two apart: a scroll event is
	 * delivered before the next frame's callbacks run. The guard is only armed if
	 * the scrollbar actually moved — a panel that was already at its bottom edge
	 * emits no event to suppress, and suppressing nothing would swallow the
	 * reader's next real scroll instead.
	 */
	const snap = useCallback((el: HTMLElement, behavior: ScrollBehavior): void => {
		const before = el.scrollTop;
		scrollToBottom(el, behavior);
		if (el.scrollTop === before) return;
		selfScroll.current = true;
		requestAnimationFrame(() => {
			selfScroll.current = false;
		});
	}, []);

	function handleScroll(): void {
		if (!selfScroll.current) touched.current = true;
		syncStuck();
	}

	/**
	 * Content growing under a scrollbar that never moved fires no scroll event, so
	 * without this the pill would stay hidden through an entire reply arriving
	 * below a reader who had scrolled up — and a transcript rendered after mount
	 * would leave the panel at the top of the thread.
	 */
	const handleMutation = useCallback((): void => {
		if (frame.current !== null) return;
		frame.current = requestAnimationFrame(() => {
			frame.current = null;
			const el = scrollEl;
			if (!el) return;
			if (!touched.current && !emptyLive.current) snap(el, "instant");
			syncStuck();
		});
	}, [scrollEl, emptyLive, snap, syncStuck]);

	function jumpToLatest(): void {
		const el = scrollEl;
		if (!el) return;
		playCue("press");
		// The pill is about to disappear under the pointer, which would leave the
		// keyboard with nothing focused. Handing focus to the scroll region keeps
		// the reader where they were and lets them carry on with the arrow keys.
		el.focus({ preventScroll: true });
		snap(el, prefersReducedMotion() ? "instant" : "smooth");
	}

	useAutoscroll(scrollEl, { enabled: streaming });

	// A conversation opens at its latest turn, the way every conversation does.
	// Instant rather than smooth: there is no journey to show on first paint, and
	// a smooth scroll still in flight reads as "not at the bottom" to the stick
	// tracking above. Keyed on the node and nothing else, so it runs once.
	useIsomorphicLayoutEffect(() => {
		const el = scrollEl;
		if (!el) return;
		snap(el, "instant");
		syncStuck();
	}, [scrollEl, snap, syncStuck]);

	// The empty state taking the transcript's place, or a reply starting to grow
	// it, both change what the region holds without moving its scrollbar.
	// `syncStuck` writes `stuck` and never reads it, so this cannot feed itself.
	useEffect(() => {
		syncStuck();
	}, [streaming, empty, syncStuck]);

	useEffect(() => {
		const el = scrollEl;
		if (!el) return;
		const growth = new MutationObserver(handleMutation);
		growth.observe(el, { childList: true, subtree: true, characterData: true });

		// A mutation is not the only way the transcript gets taller: an image
		// finishing its download, a web font swapping in, or a block expanding
		// under CSS changes the height with the DOM untouched, and the pill would
		// go on claiming the reader is at the end.
		let resize: ResizeObserver | null = null;
		if (contentEl && typeof ResizeObserver !== "undefined") {
			resize = new ResizeObserver(handleMutation);
			resize.observe(contentEl);
		}

		return () => {
			growth.disconnect();
			resize?.disconnect();
			if (frame.current !== null) cancelAnimationFrame(frame.current);
			frame.current = null;
		};
	}, [scrollEl, contentEl, handleMutation]);

	return (
		<div
			ref={ref}
			className={cn(
				"ft-panel bg-card text-card-foreground flex h-full flex-col overflow-hidden rounded-xl border",
				className
			)}
			role="region"
			aria-label={label}
			data-streaming={streaming ? "" : undefined}
			data-empty={empty ? "" : undefined}
		>
			{header ? (
				/*
				 * Sticky without `position: sticky`: the shell is a flex column whose
				 * middle row is the only one allowed to grow, so the two ends simply
				 * never scroll.
				 */
				<div className="ft-panel-header border-border flex-none border-b">{header}</div>
			) : null}

			<div className="ft-panel-viewport relative min-h-0 flex-1">
				{/*
				 * `min-h-0` on the wrapper is what lets this row shrink below its
				 * content: without it a flex item refuses to go under its intrinsic
				 * height and the whole panel grows instead of scrolling. The region is
				 * focusable because a keyboard has no other way to scroll it, and its
				 * ring is drawn inset — the region fills the wrapper edge to edge, so a
				 * ring outside its border box would be clipped away by the shell's
				 * `overflow-hidden`. It carries no role of its own: the panel around it
				 * is already the named `Conversation` region, and a `log` here would
				 * have a screen reader read every streamed token back out loud.
				 */}
				<div
					ref={scrollRef}
					className="ft-panel-scroll focus-visible:ring-ring h-full overflow-y-auto focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
					tabIndex={0}
					onScroll={handleScroll}
				>
					{/*
					 * A stable wrapper around whichever branch renders, so there is one
					 * element to watch for height changes whether the panel is empty or
					 * not.
					 */}
					<div ref={contentRef}>{empty ? emptyState : children}</div>
				</div>

				{!stuck ? (
					<button
						type="button"
						className="ft-panel-return bg-card text-foreground border-border hover:bg-muted focus-visible:ring-ring absolute inset-x-0 z-10 mx-auto flex w-fit cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
						onClick={jumpToLatest}
					>
						<svg
							className="size-3.5"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M12 5v14" />
							<path d="m19 12-7 7-7-7" />
						</svg>
						{returnLabel}
					</button>
				) : null}
			</div>

			{composer ? (
				<div className="ft-panel-composer border-border bg-card flex-none border-t">
					{composer}
				</div>
			) : null}
		</div>
	);
});

// ---- upstream stylesheet (chat-panel.css), mounted once per document ----
const FANCY_UI_STYLES = `/* chat-panel.css */
/*
 * How far the pill floats above the composer. The only geometry worth
 * exposing: everything else about the pill is a utility a consumer can
 * out-specify through \`className\` on the panel.
 */
.ft-panel-return {
	bottom: var(--ft-panel-return-offset, 0.75rem);
}

@media (prefers-reduced-motion: no-preference) {
	.ft-panel-return {
		animation: ft-panel-return-in 180ms cubic-bezier(0.4, 0, 0.2, 1) both;
	}
}

@keyframes ft-panel-return-in {
	from {
		opacity: 0;
		transform: translateY(0.375rem);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-chat-panel-styles")) {
	const style = document.createElement("style");
	style.id = "ft-chat-panel-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default ChatPanel
