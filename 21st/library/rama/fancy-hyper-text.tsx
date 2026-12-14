"use client"

// HyperText — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useSyncExternalStore, useEffect, useRef, useState, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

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
	/** Viewport bounds used for flip/clamp. Defaults to `window` when available, otherwise unbounded (SSR). */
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

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(value, max));
}

function getDefaultViewport(): { width: number; height: number } {
	if (typeof window !== "undefined") {
		return { width: window.innerWidth, height: window.innerHeight };
	}
	// SSR fallback: no viewport to overflow against, so flip/clamp become no-ops.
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

/** Computes the raw (unclamped) x/y for `side` + `align`, before flip/clamp are applied. */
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

	const clampedX = clamp(x, 0, maxX);
	const clampedY = clamp(y, 0, maxY);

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
	 * discarded here, and a consumer has no way to learn a flip or a clamp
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
		// and clamp to the left edge. Parked at the origin, a fixed box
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
 * HyperText - Character scramble effect
 *
 * Displays text that scrambles through random characters on hover (or on load),
 * then resolves back to the original text. Each character is individually animated
 * with a staggered reveal.
 */
export interface HyperTextProps {
	/** Text to display and scramble */
	text: string;
	/** Total animation duration in ms */
	duration?: number;
	/** Whether to animate on initial load */
	animateOnLoad?: boolean;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Seed for the scramble-character stream. The same seed always produces the
	 * same scramble sequence, which makes the effect reproducible in a test and
	 * identical across mounts. The default is shared, so two `<HyperText />`
	 * with no seed scramble alike.
	 */
	seed?: number;
}

const ALPHABETS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * mulberry32 — a tiny deterministic PRNG, standing in for the source's bare
 * `Math.random()`. Seeding costs nothing visually (the same uniform
 * distribution) and buys a scramble that can be asserted on in a test.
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

export function HyperText({
	text,
	duration = 800,
	animateOnLoad = false,
	className,
	seed = 1,
}: HyperTextProps) {
	const [displayText, setDisplayText] = useState<string[]>(() => text.split(""));
	// Mirror of `displayText`, so a tick builds the next array before handing it to
	// the setter. React may call a state updater twice (StrictMode, in dev); an
	// updater that scrambled in place would draw twice from the seeded stream and
	// map the array twice per tick.
	const displayTextRef = useRef(displayText);
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const iterationsRef = useRef(0);

	// The Svelte interval handler reads `text` live; mirror that with a ref so a
	// running animation resolves toward the current prop, not a stale closure.
	const textRef = useRef(text);
	const seedRef = useRef(seed);
	useEffect(() => {
		textRef.current = text;
		seedRef.current = seed;
	});

	/** The single write path: keeps the ref mirror and the state in step. */
	function writeDisplayText(next: string[]) {
		displayTextRef.current = next;
		setDisplayText(next);
	}

	// Sync displayText when text prop changes (the source's `$effect`).
	useEffect(() => {
		writeDisplayText(text.split(""));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [text]);

	function stopAnimation() {
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
	}

	function startAnimation() {
		stopAnimation();
		iterationsRef.current = 0;
		const currentText = textRef.current;
		const intervalMs = duration / (currentText.length * 10);
		const random = mulberry32(seedRef.current);
		const getRandomLetter = () => ALPHABETS.charAt(Math.floor(random() * ALPHABETS.length));

		intervalRef.current = setInterval(() => {
			const target = textRef.current;
			if (iterationsRef.current < target.length) {
				const next = displayTextRef.current.map((l, i) =>
					l === " " ? l : i <= iterationsRef.current ? (target[i] ?? l) : getRandomLetter()
				);
				writeDisplayText(next);
				iterationsRef.current += 0.1;
			} else {
				stopAnimation();
				writeDisplayText(target.split(""));
			}
		}, intervalMs);
	}

	function triggerAnimation() {
		iterationsRef.current = 0;
		// One-shot read at the interaction (or at mount): under reduced motion the
		// text is shown whole and never scrambled.
		if (prefersReducedMotion()) {
			stopAnimation();
			writeDisplayText(textRef.current.split(""));
			return;
		}
		startAnimation();
	}

	// onMount: optionally start, always clear the interval on unmount.
	useEffect(() => {
		if (animateOnLoad) {
			triggerAnimation();
		}
		return stopAnimation;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div
			className={cn("hyper-text flex scale-100 cursor-default overflow-hidden py-2", className)}
			onMouseEnter={triggerAnimation}
			role="presentation"
		>
			<div className="flex">
				{displayText.map((letter, i) => (
					<span
						key={i}
						className={cn("hyper-text-char inline-block font-mono", letter === " " ? "w-3" : "")}
						style={
							{
								"--hyper-text-delay": `${i * (duration / (text.length * 10))}ms`,
							} as CSSProperties
						}
					>
						{letter.toUpperCase()}
					</span>
				))}
			</div>
		</div>
	);
}

// ---- upstream stylesheet (hyper-text.css), mounted once per document ----
const FANCY_UI_STYLES = `/* hyper-text.css */
/* Keyframes referenced by the gated \`animation\` rule on each
   \`.hyper-text-char\`. The name is part of the visual contract — the Svelte
   source declares it as a global keyframes block — so it is kept identical. */
@keyframes hyperFadeIn {
	0% {
		opacity: 0;
		transform: translateY(-10px);
	}
	100% {
		opacity: 1;
		transform: translateY(0);
	}
}

/* Resting state is the ungated default: every character visible, in place. */
@media (prefers-reduced-motion: no-preference) {
	.hyper-text .hyper-text-char {
		opacity: 0;
		animation: hyperFadeIn 0.3s ease forwards;
		animation-delay: var(--hyper-text-delay, 0s);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-hyper-text-styles")) {
	const style = document.createElement("style");
	style.id = "ft-hyper-text-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default HyperText
