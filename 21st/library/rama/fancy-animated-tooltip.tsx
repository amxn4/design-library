"use client"

// AnimatedTooltip — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useCallback, useSyncExternalStore, useEffect, useLayoutEffect, useState, type RefCallback, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react"
import { cn } from "@/lib/utils"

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
 * The transition sampler — the one mechanism every `transition:`-driven
 * component in this library runs through, reproduced from the framework's own
 * `animate()` so the React port animates the SAME curve rather than a
 * hand-matched approximation of it.
 *
 * The decisive fact behind the whole design: a css-only transition is already
 * WAAPI. The framework samples `css(t, 1 - t)` at
 * `n = Math.ceil(duration / (1000 / 60))` points, converts each string to a
 * keyframe object and hands the array to `element.animate()`. Running that same
 * algorithm against the same `css()` produces a byte-identical keyframe array
 * and therefore a pixel-identical animation — fidelity is structural here, not
 * aspirational. It also inherits, free: the `duration: 0` fast path reduced
 * motion relies on, reversal from an in-flight position rather than a full
 * restart, and testability through an `Element.prototype.animate` stub.
 *
 * The curve lives entirely in the SAMPLE POSITIONS (`t = t1 + delta *
 * easing(i / n)`), never in a WAAPI `easing` option — which is exactly why
 * every `css(t, u)` in `transitions.ts` and `anchored.ts` interpolates
 * linearly in `t`: by the time `css` is called, `t` has already been eased.
 *
 * Two things the source has and this does not, both deliberate:
 *
 * - `tick`. `TransitionSpec` has no `tick` field (nothing in this library uses
 *   one), so the per-frame JS loop and the `reset()` handle it exists for are
 *   both gone with it.
 * - The `overflow: hidden` inline-style workaround for a Safari < 18 bug. It
 *   triggers only when a sampled keyframe declares `overflow: hidden`, and no
 *   `css()` in this package emits `overflow` at all — porting it would ship a
 *   branch no test can reach.
 *
 * There is deliberately NO "the host cannot animate" `setTimeout` fallback:
 * the source has none, and inventing one would put an untested code path into
 * production. jsdom is handled by the `Element.prototype.animate` stub in
 * `test-setup.ts`, which is a hard requirement of this module's suite.
 *
 * SSR: nothing here touches a browser global at module scope. `runTransition`
 * itself is only ever called from a layout effect.
 */


function noop(): void {}

/** `float` and `offset` are special-cased in compliance with the spec, and a
 * custom property (`--x`) is never renamed — a `--`-prefixed key reaches
 * `element.animate()` exactly as written. Everything else is `kebab-case` →
 * `camelCase`. */
function cssPropertyToCamelcase(style: string): string {
	// in compliance with spec
	if (style === "float") return "cssFloat";
	if (style === "offset") return "cssOffset";

	// do not rename custom @properties
	if (style.startsWith("--")) return style;

	const parts = style.split("-");
	if (parts.length === 1) return parts[0] ?? style;
	return (
		(parts[0] ?? "") +
		parts
			.slice(1)
			.map((word) => (word[0] ?? "").toUpperCase() + word.slice(1))
			.join("")
	);
}

/**
 * One `css(t, u)` declaration string → one WAAPI keyframe object.
 *
 * Split on `;`, split each part at the FIRST `:`, and **break** — not
 * `continue` — on a malformed part: a declaration missing its value ends the
 * parse rather than being skipped, which is the source's behaviour and is what
 * keeps a trailing `;` harmless.
 */
export function cssToKeyframe(css: string): Keyframe {
	const keyframe: Keyframe = {};
	const parts = css.split(";");
	for (const part of parts) {
		const [property, value] = part.split(":");
		if (!property || value === undefined) break;

		const formattedProperty = cssPropertyToCamelcase(property.trim());
		keyframe[formattedProperty] = value.trim();
	}
	return keyframe;
}

/** The handle one transition leg hands back. The counterpart of a running leg
 * is read (`t()`) and then torn down (`abort()`) by the leg that replaces it. */
export interface TransitionRun {
	/** Current eased position in `css()`'s own `t` space: `1 - to` before the
	 * delay elapses, the interpolated position while the main animation runs,
	 * and `to` once it has finished. Read by a reversing counterpart so a
	 * reopen mid-close starts from where the close actually got to. */
	t(): number;
	/** Cancel without finishing. Also nulls the animation's `effect` (a
	 * Chromium leak) and replaces `onfinish` with a no-op, because a cancelled
	 * animation can still fire `onfinish` in rare cases. */
	abort(): void;
	/** Silence this run's `onFinish` without stopping it. Called on the
	 * counterpart the instant a new leg starts, so a superseded leg cannot
	 * unmount the node the new leg is animating back in. */
	deactivate(): void;
}

/**
 * Runs one transition leg on `element`, from its current position to `to`
 * (`1` = visible, `0` = hidden), and calls `onFinish` when it lands.
 *
 * Order matters in five places, and every one of them is visible if broken:
 *
 * 1. `counterpart?.deactivate()` runs FIRST, before anything else.
 * 2. A falsy `spec.duration` finishes SYNCHRONOUSLY and never calls
 *    `element.animate()` — the reduced-motion fast path, and the reason a
 *    reduced-motion close completes inside the same layout effect, before
 *    paint.
 * 3. A leading dummy animation is ALWAYS created, even at `delay: 0`. Its
 *    keyframes pin the hidden state (`css(0, 1)`, twice) only for a fresh
 *    intro, and are empty otherwise. Pinning is what stops a DELAYED entrance
 *    painting one frame at rest first; keeping the dummy at `delay: 0` is what
 *    defers the real keyframes until the DOM has updated. The consequence for
 *    every caller: the main animation always starts ASYNCHRONOUSLY, in the
 *    dummy's `onfinish`.
 * 4. Inside that `onfinish`: cancel the dummy, then READ `counterpart.t()`,
 *    then abort the counterpart — the read strictly before the abort, or a
 *    reversal restarts from the far end instead of from the in-flight
 *    position.
 * 5. The sample loop runs `i = 0` to `i <= n` INCLUSIVE (n + 1 keyframes);
 *    `n` must be an integer or the `to` value is missed entirely.
 */
export function runTransition(
	element: Element,
	spec: TransitionSpec,
	to: 0 | 1,
	counterpart: TransitionRun | undefined,
	onFinish: () => void
): TransitionRun {
	const isIntro = to === 1;

	counterpart?.deactivate();

	if (!spec.duration) {
		onFinish();

		return {
			abort: noop,
			deactivate: noop,
			t: () => to,
		};
	}

	const { delay = 0, css, easing = linear } = spec;

	const dummyKeyframes: Keyframe[] = [];

	if (isIntro && counterpart === undefined) {
		const styles = cssToKeyframe(css(0, 1));
		dummyKeyframes.push(styles, styles);
	}

	let getT = () => 1 - to;
	// Reassigned by `deactivate()`, exactly as the source reassigns its own
	// `on_finish` parameter.
	let finish = onFinish;

	// A dummy animation that lasts as long as the delay. In the common case
	// that it is `0` we keep it anyway, so the real CSS keyframes are not
	// created until the DOM has updated. `fill: "forwards"` prevents the
	// element rendering without styles applied.
	let animation = element.animate(dummyKeyframes, { duration: delay, fill: "forwards" });

	animation.onfinish = () => {
		// Remove the dummy from the stack so it cannot conflict with the main
		// animation.
		animation.cancel();

		// For bidirectional transitions we start from the CURRENT position
		// rather than doing a full intro/outro — hence the read before the abort.
		const t1 = counterpart?.t() ?? 1 - to;
		counterpart?.abort();

		const delta = to - t1;
		const duration = spec.duration * Math.abs(delta);
		const keyframes: Keyframe[] = [];

		if (duration > 0) {
			// `n` must be an integer, or we risk missing the `to` value.
			const n = Math.ceil(duration / (1000 / 60));

			for (let i = 0; i <= n; i += 1) {
				const t = t1 + delta * easing(i / n);
				keyframes.push(cssToKeyframe(css(t, 1 - t)));
			}

			getT = () => {
				// `currentTime` is `CSSNumberish | null`, not `number`: it is
				// `null` on an idle or cancelled animation, and a
				// `CSSNumericValue` on a timeline that reports progress rather
				// than milliseconds. Either one divided by `duration` is a
				// value `easing()` cannot use — `null` silently coerces to `0`
				// and a `CSSNumericValue` gives `NaN`, which `css(t, 1 - t)`
				// would then bake into every sampled keyframe as the literal
				// string "NaN" and the reversing leg would jump. A leg whose
				// clock cannot be read has made no progress worth honouring,
				// so it reports the position it started from.
				const time = animation.currentTime;
				if (typeof time !== "number" || !Number.isFinite(time)) return t1;
				return t1 + delta * easing(time / duration);
			};
		}

		// No `easing` option and no `delay` option: the curve is already baked
		// into the sample positions above, and the delay was the dummy's job.
		animation = element.animate(keyframes, { duration, fill: "forwards" });

		animation.onfinish = () => {
			getT = () => to;
			finish();
		};
	};

	return {
		abort: () => {
			animation.cancel();
			// Prevents a memory leak in Chromium.
			(animation as unknown as { effect: AnimationEffect | null }).effect = null;
			// Prevents `onfinish` firing after `cancel()`, which happens in
			// some rare cases.
			animation.onfinish = noop;
		},
		deactivate: () => {
			finish = noop;
		},
		t: () => getT(),
	};
}

/**
 * Shared core: the framework-free state machine behind `usePresence`
 * (`./presence.ts`), split into its own module so a Vue package can drive
 * the identical mount/unmount clock. Tracked in `shared-cores.json` at the
 * repo root as a byte-identical file across every framework package this
 * library ships — see that manifest and `scripts/check-shared-cores.mjs`
 * for the identity/purity gate this file must keep passing.
 *
 * Framework-free means exactly that: no `import ... from "react"` (or
 * "svelte"/"vue"), no bundler env reads, no `window`/`document`/`navigator`
 * read at module scope. DOM types (`HTMLElement`, `Element`) are fine — they
 * come from `lib.dom.d.ts`, not from a framework — and so is calling into a
 * DOM API from inside a function, which only ever happens once a real node
 * is handed in through `register`.
 *
 * `presence.ts` carries the design rationale for the clock itself (why one
 * hook owns both directions, why grouping matters, the SSR story); this file
 * is the mechanism, with the framework-specific ref type swapped for
 * `PresenceRefCallback` so the same bytes work in every package.
 */


/** The three values `Presence` renders into `data-state`, because its source
 *  renders three. An anchored surface renders `surfaceState`'s two instead —
 *  the two vocabularies are not interchangeable (convention C-5). */
export type PresenceState = "opening" | "open" | "closing";

/**
 * A framework-free callback ref: called with the live node on attach, `null`
 * on detach, returning nothing. This is the shape every framework's own ref
 * callback type is compatible with — React's `RefCallback<HTMLElement>`
 * resolves to `(instance: HTMLElement | null) => void | (() => void)`, and a
 * function that always returns `void` satisfies that trivially — so each
 * package's wrapper can hand a slot's `ref` straight through with no cast.
 */
export type PresenceRefCallback = (node: HTMLElement | null) => void;

/** Internal spelling of `register`'s second/third argument: a params value, or a
 *  factory called with the direction at the instant the leg starts. */
export type ParamsOrFactory<P> = P | ((entering: boolean) => P);

export interface PresenceCoreDeps {
	setMounted: (mounted: boolean) => void;
	setState: (state: PresenceState) => void;
	onEnterStart: () => void;
	onEnterEnd: () => void;
	onExitStart: () => void;
	onExitEnd: () => void;
	/** Read live at the moment an exit starts, never captured per render. */
	inertRef: { readonly current: boolean };
}

/** The key a single-element `register(transition, params)` call lands on. */
const DEFAULT_KEY = "default";

/** One animated element's seat on the shared clock. */
interface PresenceSlot {
	/** The live node, or `null` while detached. */
	node: HTMLElement | null;
	/** Rewritten on EVERY render by `register`; called at the instant a leg
	 *  starts, which is the only moment `params` is ever read. */
	buildSpec: ((node: Element, entering: boolean) => TransitionSpec) | null;
	/** The leg attached to this slot, kept as the counterpart a reversing leg
	 *  reads its start position from. Cleared when an ENTER finishes, kept when
	 *  an exit does — see `startSlot`. */
	run: TransitionRun | undefined;
	/** Direction of the leg this slot last started; `null` before its first. */
	legTo: 0 | 1 | null;
	/** Whether that leg has settled. */
	finished: boolean;
	/**
	 * A leg this slot was carrying when its node was detached, owed back to it
	 * the moment a node reattaches. `null` whenever nothing is owed.
	 *
	 * React 19's StrictMode detaches and reattaches every ref on a host node's
	 * mount (`attach` → `detach` → `attach`), and the detach lands AFTER the
	 * layout effect that started the leg. Without this the aborted leg is lost
	 * for good: the driver effect is keyed on `[open, mounted]`, neither of
	 * which moves across a double-invoke, so nothing would ever start it again
	 * and the entrance would stall at `"opening"` forever.
	 */
	pendingLeg: 0 | 1 | null;
	/** Cached for the life of the slot, so a caller never detaches and
	 *  reattaches the node just because its owning component re-rendered. */
	ref: PresenceRefCallback;
}

/**
 * The framework-free state machine behind `usePresence`. Allocation-only, so
 * it is safe to build eagerly on first use: it installs no listener and
 * starts no timer until `sync()` is called from a layout effect.
 */
export function createPresenceCore(deps: PresenceCoreDeps) {
	const slots = new Map<string, PresenceSlot>();

	/** Direction of the leg currently in flight across the whole group, or
	 *  `null` once it has settled. One clock, shared by every slot. */
	let leg: 0 | 1 | null = null;
	/** Suppresses `settle()` while `startLegs` is still handing legs out, so a
	 *  synchronous (duration 0) finish on the first slot cannot settle the group
	 *  before the rest have started. */
	let starting = false;
	/** Whether the closing `inert` is currently applied, so a reversal clears
	 *  exactly what was set and a caller that opted out is never touched. */
	let inertApplied = false;
	/** Reset by `teardown()`, so a remount is a fresh mount again — which is
	 *  what keeps the `appear` rule honest under StrictMode's double-invoke. */
	let firstRun = true;

	function ensureSlot(key: string): PresenceSlot {
		const existing = slots.get(key);
		if (existing) return existing;

		const slot: PresenceSlot = {
			node: null,
			buildSpec: null,
			run: undefined,
			legTo: null,
			finished: false,
			pendingLeg: null,
			// Block body, never a concise arrow: a returned value would be read
			// as a cleanup function by a framework's ref-callback contract
			// (React 19's included — convention C-3), and this ref never means to
			// return one.
			ref: (node) => {
				if (node) {
					slot.node = node;
					// A leg was in flight when the previous node detached, so hand
					// it back — this is the only thing that restarts it. The common
					// case is StrictMode's mount-time detach/reattach, where the
					// detach lands after the layout effect that started the leg;
					// the resume is a no-op on a first attach, which is what keeps
					// the ordinary path (legs started by the driver effect) intact.
					const pending = slot.pendingLeg;
					slot.pendingLeg = null;
					if (pending !== null && leg === pending) startSlot(slot, pending);
					return;
				}
				// The node is leaving the DOM in this very commit; the animation
				// goes with it, so drop it rather than leaving a Chromium effect
				// leak behind, and forget the leg so a remount starts clean —
				// but remember an UNSETTLED leg, which a reattach owes back.
				slot.pendingLeg = leg !== null && !slot.finished ? leg : null;
				slot.run?.abort();
				slot.run = undefined;
				slot.node = null;
				slot.legTo = null;
				slot.finished = false;
			},
		};
		slots.set(key, slot);
		return slot;
	}

	function register<P>(
		a: string | TransitionFn<P>,
		b?: TransitionFn<P> | ParamsOrFactory<P>,
		c?: ParamsOrFactory<P>
	): PresenceRefCallback {
		const keyed = typeof a === "string";
		const slot = ensureSlot(keyed ? a : DEFAULT_KEY);
		const transition = (keyed ? b : a) as TransitionFn<P>;
		const params = (keyed ? c : b) as ParamsOrFactory<P> | undefined;

		// Stored, not called: `params` is read at leg start, never at render
		// time. A `params` that IS a function is therefore always the factory
		// form — no transition in this package takes a callable params value.
		slot.buildSpec = (node, entering) => {
			const resolved =
				typeof params === "function" ? (params as (entering: boolean) => P)(entering) : params;
			// A real "in"/"out", never the "both" a single bidirectional
			// directive reports, so a preset's own direction-dependent easing
			// default resolves correctly.
			return transition(node, resolved, { direction: entering ? "in" : "out" });
		};

		return slot.ref;
	}

	function startSlot(slot: PresenceSlot, to: 0 | 1): void {
		const node = slot.node;
		const buildSpec = slot.buildSpec;
		if (!node || !buildSpec) return;

		// Read BEFORE the bookkeeping below overwrites it: the in-flight leg is
		// this one's counterpart, and `runTransition` reads its position before
		// aborting it.
		const counterpart = slot.run;
		slot.legTo = to;
		slot.finished = false;
		slot.run = undefined;

		const handle: { current: TransitionRun | undefined } = { current: undefined };

		const run = runTransition(node, buildSpec(node, to === 1), to, counterpart, () => {
			slot.finished = true;
			if (to === 1) {
				// On ENTER finish, abort: that removes `fill: forwards` so the
				// element falls back to its resting style, which is the visible
				// end state by construction. On EXIT finish, deliberately do NOT
				// — the node stays in the DOM until the owner processes
				// `mounted = false` one render later, and dropping fill-forwards
				// would flash it back to visible for a frame.
				handle.current?.abort();
				slot.run = undefined;
			}
			settle(to);
		});

		handle.current = run;
		// A duration-0 leg already finished synchronously inside the call above;
		// keeping its handle would hand a settled leg to the next one as a
		// counterpart.
		if (!slot.finished) slot.run = run;
	}

	function startLegs(to: 0 | 1): void {
		starting = true;
		try {
			for (const slot of slots.values()) {
				if (!slot.node) continue;
				if (slot.legTo === to) continue;
				startSlot(slot, to);
			}
		} finally {
			starting = false;
		}
		settle(to);
	}

	/**
	 * The group settles only once EVERY attached node's leg has landed — the
	 * source's own rule that a block is destroyed when its LAST transition
	 * finishes, which is what makes a scrim/panel pair leave together instead of
	 * one straggling.
	 */
	function settle(to: 0 | 1): void {
		if (starting) return;
		// A leg that has been superseded by a reversal must not settle the group.
		if (leg !== to) return;

		for (const slot of slots.values()) {
			if (!slot.node) continue;
			if (slot.legTo !== to || !slot.finished) return;
		}

		leg = null;

		if (to === 1) {
			deps.setState("open");
			deps.onEnterEnd();
			return;
		}

		deps.setMounted(false);
		// Reset to the same honest default `state` starts at: without this a
		// completed close would leave `state` sitting at "closing", so the next
		// open would create the node already carrying a stale value for one
		// render before the entrance corrected it.
		deps.setState("open");
		deps.onExitEnd();
	}

	function beginEnter(): void {
		leg = 1;
		if (inertApplied) {
			inertApplied = false;
			for (const slot of slots.values()) {
				slot.node?.toggleAttribute("inert", false);
			}
		}
		deps.setState("opening");
		deps.onEnterStart();
	}

	function beginExit(): void {
		leg = 0;
		// Fires at the dismiss instant, before the exit paints: a keyboard user
		// does not wait out the fade with focus stranded on `<body>`.
		deps.onExitStart();
		deps.setState("closing");
		if (deps.inertRef.current) {
			inertApplied = true;
			for (const slot of slots.values()) {
				slot.node?.toggleAttribute("inert", true);
			}
		}
	}

	/**
	 * The whole state machine, driven from one layout effect keyed on
	 * `[open, mounted]`. Every registered node has already attached by the time
	 * this runs: a child host node's ref attaches before an ancestor's layout
	 * effect runs, children first.
	 */
	function sync(open: boolean, mounted: boolean, appear: boolean): void {
		const first = firstRun;
		firstRun = false;

		if (open) {
			if (!mounted) {
				// Fully closed. Announce the entrance and mount; the legs start on
				// the next pass, once the subtree has rendered and every
				// registered node has attached. Both passes land before paint.
				beginEnter();
				deps.setMounted(true);
				return;
			}
			if (first && !appear) {
				// A local transition never plays on the initial render of the
				// block that owns it: an already-open mount paints at rest, with
				// `state` left at its "open" default and no callback fired.
				return;
			}
			if (leg !== 1) beginEnter();
			startLegs(1);
			return;
		}

		if (!mounted) return;
		if (leg !== 0) beginExit();
		startLegs(0);
	}

	/** Unmount. Aborts every in-flight leg and rewinds the machine, so a
	 *  StrictMode remount is indistinguishable from a fresh mount. */
	function teardown(): void {
		for (const slot of slots.values()) {
			slot.run?.abort();
			slot.run = undefined;
			slot.legTo = null;
			slot.finished = false;
			slot.pendingLeg = null;
		}
		leg = null;
		inertApplied = false;
		firstRun = true;
	}

	return { register, sync, teardown };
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
 * `usePresence` — the mount/unmount clock every transition-driven surface in
 * this package runs on.
 *
 * The framework this library ports from hands a conditional block's exit
 * animation to its own scheduler: the block stays alive until its LAST
 * transition finishes, and only then is it destroyed. React has no such thing
 * — a component that stops rendering a subtree removes it in the same commit —
 * so the clock has to be owned explicitly. This hook is that owner, and owning
 * it in one place rather than per component buys three things:
 *
 * - **Cleanup timing, for free.** Every effect cleanup inside the subtree — a
 *   scroll lock's release, a dismissable layer's splice, a focus trap's destroy
 *   path — lands at the instant the exit settles, exactly where the source's
 *   outro-delayed `destroy()` put it. No other module needs a "delay my
 *   teardown" mechanism.
 * - **Reversal.** ONE bidirectional leg per node, never a split in/out pair, so
 *   a reopen mid-close resumes from the position the close actually reached
 *   instead of snapping back to the far end. Reversal smoothing only exists for
 *   a unified leg; having one hook own both directions makes that structural
 *   rather than a convention a port could break. The node is never unmounted
 *   during such a reversal — which is why `onEnterStart` is the hook a focus
 *   trap re-arms from.
 * - **Grouping.** Several nodes can share one clock (a dialog's scrim and its
 *   panel), so they leave together and the unmount is a tie rather than a
 *   straggler.
 *
 * `register()` is called during render and returns a CACHED, identity-stable
 * ref callback, so React never detaches and reattaches an animated node. The
 * transition and its params are rewritten on every render into a per-key slot
 * and read at the instant a leg starts, never at render time. That is what lets
 * `params` take a `(entering: boolean) => P` factory, and the factory form is
 * the documented default: a single bidirectional transition cannot tell
 * entering from leaving on its own (its `direction` reports `"both"` on both
 * invocations, computed once for the life of the node), but `open` can — so the
 * factory is called with the answer, and `usePresence` passes a real
 * `"in"`/`"out"` down so a preset's own direction-dependent easing default
 * resolves correctly.
 *
 * Phase: layout effect throughout (contract §4). The source starts an intro
 * before paint; a passive effect would paint one frame at rest first, and a
 * reduced-motion close would cost an extra frame instead of settling inside the
 * same effect that started it.
 *
 * SSR: `mounted` starts at `open`, no leg ever runs, and nothing here reads a
 * browser global in a render path. A surface that is open on the server paints
 * at rest — which is also the client's behaviour on a first render, because
 * `appear` defaults to false.
 */



export type { PresenceState };

export interface UsePresenceOptions {
	/**
	 * Animate an entrance when `open` is ALREADY true on the very first render.
	 * Default FALSE, reproducing two source rules that happen to agree: a LOCAL
	 * transition never plays on the initial render of the block that owns it,
	 * and hydration defaults intros off. A surface mounting for the first time
	 * already open therefore paints visible with no intro.
	 */
	appear?: boolean;
	/**
	 * Set `inert` on every attached node while closing, clear it on enter.
	 * Default true — the source sets it itself, synchronously, immediately
	 * before the exit starts, which is what keeps a closing panel from
	 * answering a click. `false` is the explicit opt-out, and it means this
	 * hook never touches `inert` at all.
	 *
	 * Written as the ATTRIBUTE, through `toggleAttribute`, never as the
	 * `inert` IDL property — the one mechanism this package uses everywhere
	 * (`useInertAttribute` is the same write behind a ref). The attribute is
	 * what `:not([inert])` selectors and assistive technology key on, a real
	 * browser reflects it to the IDL property for anything reading that
	 * instead, and it is the only one of the two that exists under jsdom, so
	 * the behaviour a test pins is the behaviour that ships.
	 */
	inert?: boolean;
	onEnterStart?: () => void;
	onEnterEnd?: () => void;
	/** Fires at the dismiss instant, before the exit paints. */
	onExitStart?: () => void;
	onExitEnd?: () => void;
}

export interface PresenceHandle {
	/** Render the subtree while true. Stays true through the WHOLE exit. */
	readonly mounted: boolean;
	/** Three values. For anything whose source renders three. */
	readonly state: PresenceState;
	/** Two values — `state === "closing" ? "closing" : "open"`. THE value every
	 *  anchored surface renders into `data-state` (convention C-5). */
	readonly surfaceState: SurfaceState;
	/** `=== open`. Pass to `active:` options and to params factories. */
	readonly entering: boolean;

	/** Attach the single animated element. */
	register<P>(
		transition: TransitionFn<P>,
		params?: P | ((entering: boolean) => P)
	): RefCallback<HTMLElement>;
	/** Attach one of several elements sharing this clock (a dialog's scrim +
	 *  panel). The subtree unmounts only when EVERY keyed exit has finished. */
	register<P>(
		key: string,
		transition: TransitionFn<P>,
		params?: P | ((entering: boolean) => P)
	): RefCallback<HTMLElement>;
}

/**
 * Owns one surface's mount/unmount clock. `mounted` stays true through the
 * whole exit and goes false only once every registered node's leg has settled.
 */
export function usePresence(open: boolean, options: UsePresenceOptions = {}): PresenceHandle {
	const { appear = false, inert = true } = options;

	const [mounted, setMounted] = useState(open);
	const [state, setState] = useState<PresenceState>("open");

	const onEnterStart = useEventCallback(options.onEnterStart);
	const onEnterEnd = useEventCallback(options.onEnterEnd);
	const onExitStart = useEventCallback(options.onExitStart);
	const onExitEnd = useEventCallback(options.onExitEnd);

	const inertRef = useLiveRef(inert);
	const appearRef = useLiveRef(appear);

	// Every dependency below is identity-stable for the life of the component:
	// React's own setters, and the permanently-stable wrappers `useEventCallback`
	// and `useLiveRef` hand back. The factory allocates and nothing else.
	const core = useConstant(() =>
		createPresenceCore({
			setMounted,
			setState,
			onEnterStart,
			onEnterEnd,
			onExitStart,
			onExitEnd,
			inertRef,
		})
	);

	// `appear` is deliberately not a dependency: it only ever decides whether the
	// FIRST run animates, and it is read live so it cannot go stale either.
	useIsomorphicLayoutEffect(() => {
		core.sync(open, mounted, appearRef.current);
	}, [core, appearRef, open, mounted]);

	// Separate from the driver above precisely BECAUSE it has a cleanup: giving
	// the driver one would abort every leg on each reversal, which is the one
	// thing this hook exists to avoid.
	useIsomorphicLayoutEffect(() => core.teardown, [core]);

	return {
		mounted,
		state,
		surfaceState: state === "closing" ? "closing" : "open",
		entering: open,
		register: core.register,
	};
}

export interface TooltipItem {
	id: number | string;
	name: string;
	designation: string;
	image: string;
}

export interface AnimatedTooltipProps {
	/** Array of items to display */
	items: TooltipItem[];
	/** Additional CSS classes for the container */
	className?: string;
	/**
	 * Tint of the presence ring and the light sweep under the name. Any CSS
	 * colour (`"#f5a97f"`, `"oklch(0.7 0.14 160)"`, `"var(--primary)"`).
	 * Leave unset for the default soft iridescent pair, which adapts to the
	 * light and dark themes.
	 */
	accent?: string;
	/** Avatar diameter in pixels. */
	size?: number;
}

type ItemId = number | string;

/** The id the tooltip is published under, so the wrapper can point
 *  `aria-describedby` at it while it is shown. */
function tooltipId(itemId: ItemId): string {
	return `animated-tooltip-${itemId}`;
}

/**
 * The inline transform the tooltip positioner is drawn at. `mouseX` is the
 * pointer's offset from the hovered avatar's centre, normalised by half the
 * avatar size to [-1, 1]: the card leans up to 7deg and slides up to 14px
 * toward the pointer; reduced motion keeps it upright.
 */
function transformFor(mouseX: number, size: number, reduced: boolean): string {
	const lean = reduced ? 0 : Math.max(-1, Math.min(1, mouseX / (size / 2)));
	const rotation = lean * 7;
	const translation = lean * 14;
	return `translateX(calc(-50% + ${translation}px)) rotate(${rotation}deg)`;
}

/** How far item `i` steps aside to make room for the active one. */
function partOffset(i: number, activeIndex: number, reduced: boolean): number {
	if (activeIndex < 0 || reduced) return 0;
	const d = i - activeIndex;
	const distance = Math.abs(d);
	if (distance === 1) return Math.sign(d) * 6;
	if (distance === 2) return Math.sign(d) * 2;
	return 0;
}

interface SinkParams {
	entering: boolean;
	still: boolean;
}

/**
 * Exit: a short settle downward (opacity only under reduced motion). The
 * source carries this as an exit-only transition, so the ENTER leg runs at
 * duration 0 — the card appears at rest and its entrance is the CSS
 * `at-rise` / `at-fade` keyframe, exactly as in the source. A reversal
 * mid-exit therefore snaps back to rest rather than replaying anything, which
 * is what an exit-only transition does when its block resumes.
 */
function sink(_node: Element, params?: SinkParams): TransitionSpec {
	if (!params || params.entering) {
		return { delay: 0, duration: 0, easing: linear, css: () => "" };
	}
	const still = params.still;
	return {
		delay: 0,
		duration: still ? 120 : 160,
		easing: (t: number) => t * t,
		css: (t: number) =>
			still
				? `opacity: ${t};`
				: `opacity: ${t}; transform: translateY(${(1 - t) * 4}px) scale(${0.97 + 0.03 * t});`,
	};
}

interface AvatarItemProps {
	item: TooltipItem;
	active: boolean;
	shift: number;
	reduced: boolean;
	onEnter: (itemId: ItemId, event: ReactMouseEvent<HTMLDivElement>) => void;
	onMove: (event: ReactMouseEvent<HTMLDivElement>) => void;
	onLeave: () => void;
	onFocusIn: (itemId: ItemId) => void;
	onTip: (itemId: ItemId, node: HTMLElement | null, previous: HTMLElement | null) => void;
}

/** One avatar and its conditional tooltip. A separate component because each
 *  item owns a presence clock (the mount/unmount timing the source's
 *  transition-aware conditional block owned natively). */
function AvatarItem({
	item,
	active,
	shift,
	reduced,
	onEnter,
	onMove,
	onLeave,
	onFocusIn,
	onTip,
}: AvatarItemProps) {
	const presence = usePresence(active);
	// Rewritten every render, read at the instant a leg starts: the source's
	// exit reads the reduced-motion flag when the outro begins.
	const cardRef = presence.register(sink, (entering) => ({ entering, still: reduced }));

	// The positioner is handed to the row, which alone writes its transform.
	// Block body, never a concise arrow: React 19 reads a returned value as a
	// cleanup function.
	const tipNode = useRef<HTMLElement | null>(null);
	const itemId = item.id;
	const attachTip = useCallback(
		(node: HTMLElement | null) => {
			if (node) {
				tipNode.current = node;
				onTip(itemId, node, null);
				return;
			}
			onTip(itemId, null, tipNode.current);
			tipNode.current = null;
		},
		[itemId, onTip]
	);

	return (
		<div
			className={cn("at-item group relative", active && "at-active", shift !== 0 && "at-parted")}
			style={{ "--_at-shift": `${shift}px` } as CSSProperties}
			data-active={active ? "" : undefined}
			data-part={shift < 0 ? "before" : shift > 0 ? "after" : undefined}
			onMouseEnter={(event) => onEnter(item.id, event)}
			onMouseLeave={onLeave}
			onMouseMove={onMove}
			onFocus={() => onFocusIn(item.id)}
			onBlur={onLeave}
			tabIndex={0}
			aria-describedby={active ? tooltipId(item.id) : undefined}
		>
			{/* Tooltip */}
			{presence.mounted && (
				<div
					ref={attachTip}
					id={tooltipId(item.id)}
					role="tooltip"
					className="at-tip pointer-events-none absolute left-1/2 z-50"
				>
					<div ref={cardRef} className="at-card">
						<span className="at-pointer" aria-hidden="true"></span>
						<div className="at-name">{item.name}</div>
						<span className="at-rule" aria-hidden="true">
							<span className="at-glint"></span>
						</span>
						<div className="at-role">{item.designation}</div>
					</div>
				</div>
			)}

			{/* Avatar: presence ring + photo */}
			<div className={cn("at-avatar", active && !reduced && "at-lifted")}>
				<span className="at-glow" aria-hidden="true"></span>
				<span className="at-disc" aria-hidden="true"></span>
				<span className="at-ring" aria-hidden="true"></span>
				<img
					src={item.image}
					alt={item.name}
					className="at-img relative !m-0 rounded-full object-cover object-top !p-0"
				/>
			</div>
		</div>
	);
}

export function AnimatedTooltip({ items, className, accent, size = 56 }: AnimatedTooltipProps) {
	const reduced = useReducedMotion();

	const [hoveredId, setHoveredId] = useState<ItemId | null>(null);

	/**
	 * The pointer offset, the hovered id as the handlers see it, and every
	 * mounted tooltip positioner. Refs, never state: the source reads the
	 * shared `mouseX` only INSIDE the active item's conditional block, so one
	 * pointer sample rewrites one style attribute on one node. Holding it in
	 * React state would re-render every avatar in the row on every mousemove.
	 *
	 * Writing only to the ACTIVE item's positioner is also what reproduces the
	 * source's freeze: a leaving block is paused, so its tooltip keeps the
	 * transform it was last drawn at while the pointer moves on — onto the
	 * overlapping neighbour or off the row, where `mouseX` resets to 0.
	 */
	const mouseX = useRef(0);
	const hovered = useRef<ItemId | null>(null);
	const tips = useRef(new Map<ItemId, HTMLElement>());
	const reducedRef = useLiveRef(reduced);
	const sizeRef = useLiveRef(size);

	const draw = useCallback(
		(itemId: ItemId): void => {
			const node = tips.current.get(itemId);
			if (node)
				node.style.transform = transformFor(mouseX.current, sizeRef.current, reducedRef.current);
		},
		[reducedRef, sizeRef]
	);

	const onTip = useCallback(
		(itemId: ItemId, node: HTMLElement | null, previous: HTMLElement | null): void => {
			if (node) {
				tips.current.set(itemId, node);
				// A freshly mounted positioner carries no transform yet.
				draw(itemId);
				return;
			}
			if (tips.current.get(itemId) === previous) tips.current.delete(itemId);
		},
		[draw]
	);

	const activate = useCallback(
		(itemId: ItemId): void => {
			hovered.current = itemId;
			setHoveredId(itemId);
			// A re-entry during the exit finds the positioner still mounted and
			// redraws it; a first entry finds none and `onTip` draws on mount.
			draw(itemId);
		},
		[draw]
	);

	const handleMouseEnter = useCallback(
		(itemId: ItemId, event: ReactMouseEvent<HTMLDivElement>): void => {
			// Reset mouseX first to prevent offset from previous item
			const rect = event.currentTarget.getBoundingClientRect();
			mouseX.current = event.clientX - rect.left - rect.width / 2;
			activate(itemId);
		},
		[activate]
	);

	const handleMouseMove = useCallback(
		(event: ReactMouseEvent<HTMLDivElement>): void => {
			if (hovered.current === null) return;
			const rect = event.currentTarget.getBoundingClientRect();
			mouseX.current = event.clientX - rect.left - rect.width / 2;
			draw(hovered.current);
		},
		[draw]
	);

	const handleLeave = useCallback((): void => {
		hovered.current = null;
		mouseX.current = 0;
		setHoveredId(null);
	}, []);

	const handleFocusIn = useCallback(
		(itemId: ItemId): void => {
			mouseX.current = 0;
			activate(itemId);
		},
		[activate]
	);

	// The source derives the lean from `size` and the reduced-motion flag, so
	// either changing redraws the active card.
	useEffect(() => {
		if (hovered.current !== null) draw(hovered.current);
	}, [draw, reduced, size]);

	/** Index of the active item, or -1 when nothing is hovered/focused. */
	const activeIndex = hoveredId === null ? -1 : items.findIndex((item) => item.id === hoveredId);

	const rootStyle = {
		"--_at-size": `${size}px`,
		...(accent
			? {
					"--at-accent": accent,
					"--at-accent-2": `color-mix(in oklab, ${accent} 62%, white)`,
				}
			: {}),
	} as CSSProperties;

	return (
		<div className={cn("at-root flex flex-row items-center", className)} style={rootStyle}>
			{items.map((item, i) => (
				<AvatarItem
					key={item.id}
					item={item}
					active={hoveredId === item.id}
					shift={partOffset(i, activeIndex, reduced)}
					reduced={reduced}
					onEnter={handleMouseEnter}
					onMove={handleMouseMove}
					onLeave={handleLeave}
					onFocusIn={handleFocusIn}
					onTip={onTip}
				/>
			))}
		</div>
	);
}

// ---- upstream stylesheet (animated-tooltip.css), mounted once per document ----
const FANCY_UI_STYLES = `/* animated-tooltip.css */
/*
 * Every rule below is anchored on \`.at-root\`, the class the source's own root
 * element carries: the source's compiler scoped these selectors, plain CSS does
 * not, so the anchor keeps the \`at-*\` hooks from leaking into a consumer page.
 * Class names, custom properties, \`@property\` and keyframe names are identical
 * to the source's; they are the visual contract.
 */

@property --at-angle {
	syntax: "<angle>";
	inherits: false;
	initial-value: 0deg;
}

.at-root {
	/* Public, class-themeable knobs with private fallbacks. */
	--_at-a: var(--at-accent, oklch(0.62 0.13 295));
	--_at-b: var(--at-accent-2, oklch(0.7 0.1 220));
	--_at-core: color-mix(in oklab, var(--_at-a) 45%, white);
	--_at-sep: var(--at-separator, var(--background, #ffffff));
	--_at-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
	--_at-ease-rise: cubic-bezier(0.34, 1.32, 0.64, 1);
	--_at-ease-inout: cubic-bezier(0.4, 0, 0.2, 1);
	--_at-card-bg: rgba(255, 255, 255, 0.85);
	--_at-card-line: rgba(0, 0, 0, 0.08);
	--_at-card-hi: rgba(255, 255, 255, 0.9);
	--_at-card-shadow: 0 10px 28px -12px rgba(0, 0, 0, 0.28), 0 2px 6px -2px rgba(0, 0, 0, 0.1);
	--_at-name: #111113;
	--_at-role: rgba(0, 0, 0, 0.55);
}

.dark .at-root {
	--_at-a: var(--at-accent, oklch(0.78 0.1 295));
	--_at-b: var(--at-accent-2, oklch(0.83 0.08 210));
	--_at-card-bg: rgba(20, 20, 22, 0.85);
	--_at-card-line: rgba(255, 255, 255, 0.1);
	--_at-card-hi: rgba(255, 255, 255, 0.06);
	--_at-card-shadow: 0 14px 32px -12px rgba(0, 0, 0, 0.8), 0 2px 6px -2px rgba(0, 0, 0, 0.5);
	--_at-name: #f4f4f5;
	--_at-role: rgba(255, 255, 255, 0.55);
}

/* ---------- stack ---------- */

.at-root .at-item {
	outline: none;
	transform: translateX(var(--_at-shift, 0px));
}

.at-root .at-item:not(:last-child) {
	margin-inline-end: calc(var(--_at-size) * -0.285);
}

.at-root .at-item.at-active {
	z-index: 30;
}

.at-root .at-avatar {
	position: relative;
	width: var(--_at-size);
	height: var(--_at-size);
	border-radius: 9999px;
	isolation: isolate;
	transform-origin: 50% 60%;
}

/* The hairline that separates stacked avatars, in the page colour. */
.at-root .at-disc {
	position: absolute;
	inset: 0;
	z-index: 1;
	border-radius: 9999px;
	background: var(--_at-sep);
	box-shadow: 0 0 0 2px var(--_at-sep);
}

.at-root .at-avatar.at-lifted {
	transform: translateY(-4px) scale(1.08);
}

.at-root .at-img {
	position: absolute;
	inset: 3px;
	width: calc(100% - 6px);
	height: calc(100% - 6px);
	z-index: 3;
}

/* The lit ring is the focus indicator; forced-colors mode strips it, so
   fall back to a system-coloured outline there. */
@media (forced-colors: active) {
	.at-root .at-item:focus-visible .at-avatar {
		outline: 2px solid Highlight;
		outline-offset: 2px;
	}
}

/* ---------- presence ring ---------- */

.at-root .at-ring,
.at-root .at-glow {
	position: absolute;
	border-radius: 9999px;
	background: conic-gradient(
		from var(--at-angle),
		var(--_at-a) 0deg,
		var(--_at-b) 150deg,
		var(--_at-core) 205deg,
		var(--_at-a) 260deg,
		var(--_at-a) 360deg
	);
}

.at-root .at-ring {
	inset: 0;
	z-index: 2;
	padding: 2px;
	-webkit-mask:
		linear-gradient(#000 0 0) content-box,
		linear-gradient(#000 0 0);
	-webkit-mask-composite: xor;
	mask:
		linear-gradient(#000 0 0) content-box exclude,
		linear-gradient(#000 0 0);
	opacity: 0.35;
	transition: opacity 300ms var(--_at-ease-inout);
}

.at-root .at-glow {
	inset: -3px;
	z-index: 0;
	filter: blur(7px);
	opacity: 0;
	transition: opacity 300ms var(--_at-ease-inout);
}

.at-root .at-active .at-ring {
	opacity: 1;
}

.at-root .at-active .at-glow {
	opacity: 0.55;
}

/* ---------- glass card ---------- */

.at-root .at-tip {
	bottom: calc(100% + 12px);
	transform-origin: 50% 100%;
}

.at-root .at-card {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 5px;
	padding: 8px 14px 9px;
	border-radius: 10px;
	white-space: nowrap;
	background: var(--_at-card-bg);
	border: 1px solid var(--_at-card-line);
	box-shadow:
		inset 0 1px 0 var(--_at-card-hi),
		var(--_at-card-shadow);
	-webkit-backdrop-filter: blur(12px) saturate(1.4);
	backdrop-filter: blur(12px) saturate(1.4);
	transform-origin: 50% 100%;
	animation: at-fade 160ms var(--_at-ease-out) both;
}

.at-root .at-pointer {
	position: absolute;
	left: 50%;
	bottom: -5px;
	width: 9px;
	height: 9px;
	margin-left: -4.5px;
	background: var(--_at-card-bg);
	border-right: 1px solid var(--_at-card-line);
	border-bottom: 1px solid var(--_at-card-line);
	border-bottom-right-radius: 2px;
	transform: rotate(45deg);
	clip-path: polygon(100% 0, 100% 100%, 0 100%);
	-webkit-backdrop-filter: blur(12px);
	backdrop-filter: blur(12px);
}

.at-root .at-name {
	font-size: 0.8125rem;
	line-height: 1.1rem;
	font-weight: 600;
	letter-spacing: -0.005em;
	color: var(--_at-name);
}

.at-root .at-role {
	font-size: 0.6875rem;
	line-height: 0.9rem;
	color: var(--_at-role);
}

/* One thin line of light under the name: a faint resting hairline plus a
   glint that sweeps across it once when the card opens. */
.at-root .at-rule {
	position: relative;
	display: block;
	width: 100%;
	min-width: 64px;
	height: 7px;
	margin: -3px 0;
	overflow: clip;
	background: linear-gradient(
			90deg,
			transparent,
			color-mix(in oklab, var(--_at-a) 50%, transparent) 30%,
			color-mix(in oklab, var(--_at-b) 50%, transparent) 70%,
			transparent
		)
		center / 100% 1px no-repeat;
}

.at-root .at-glint {
	display: none;
}

@media (prefers-reduced-motion: no-preference) {
	.at-root .at-item {
		transition: transform 380ms var(--_at-ease-out);
	}

	.at-root .at-avatar {
		transition: transform 420ms var(--_at-ease-out);
	}

	.at-root .at-ring,
	.at-root .at-glow {
		transition:
			opacity 300ms var(--_at-ease-inout),
			--at-angle 900ms var(--_at-ease-out);
	}

	.at-root .at-active .at-ring,
	.at-root .at-active .at-glow {
		--at-angle: 140deg;
	}

	.at-root .at-tip {
		transition: transform 240ms var(--_at-ease-out);
	}

	.at-root .at-card {
		animation: at-rise 260ms var(--_at-ease-rise) both;
	}

	.at-root .at-glint {
		display: block;
		position: absolute;
		top: 3px;
		left: 0;
		width: 60%;
		height: 1px;
		border-radius: 1px;
		background: linear-gradient(
			90deg,
			transparent,
			var(--_at-a) 25%,
			var(--_at-core) 50%,
			var(--_at-b) 75%,
			transparent
		);
		/* Soft halo so a 1px line still reads as light. */
		filter: drop-shadow(0 0 2px var(--_at-a)) drop-shadow(0 0 4px var(--_at-b));
		transform: translateX(-110%);
		animation: at-sweep 760ms var(--_at-ease-inout) 90ms both;
	}
}

@keyframes at-rise {
	from {
		opacity: 0;
		transform: translateY(6px) scale(0.94);
	}
	to {
		opacity: 1;
		transform: none;
	}
}

@keyframes at-fade {
	from {
		opacity: 0;
	}
	to {
		opacity: 1;
	}
}

@keyframes at-sweep {
	from {
		transform: translateX(-110%);
	}
	to {
		transform: translateX(180%);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-animated-tooltip-styles")) {
	const style = document.createElement("style");
	style.id = "ft-animated-tooltip-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default AnimatedTooltip
