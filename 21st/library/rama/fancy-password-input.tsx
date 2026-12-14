"use client"

// PasswordInput — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { createContext, createElement, useContext, type ReactNode, useId, useCallback, useRef, type Ref, type RefCallback, useEffect, useLayoutEffect, useSyncExternalStore, useInsertionEffect, useState, useMemo, forwardRef, type ChangeEvent, type ComponentPropsWithoutRef, type MouseEvent } from "react"
import { cn } from "@/lib/utils"

/**
 * The contract between a FormField and whatever control it wraps.
 *
 * `FormField` owns the id, the label/help/error wiring and the required/
 * disabled flags; every control in this wave (Input, Textarea, Checkbox, ...)
 * reads all of that through `useField()` instead of a caller threading ids
 * and aria attributes by hand. A control mounted outside a `FormField`
 * degrades to `undefined` — it must still work standalone, falling back to
 * its own props, exactly like `ToggleGroupItem` degrades outside a
 * `ToggleGroup`.
 *
 * `FieldContext` below is the frozen surface every other component in this
 * wave was built against — its shape must not change. `createFieldState` is
 * this file's own implementation detail: what `FormField` actually
 * constructs and publishes, and the only thing that changes if the wiring
 * inside `describedBy` ever needs to change.
 */


/** What a `FormField` publishes to the control (and `Label`) it wraps. */
export interface FieldContext {
	/**
	 * The id the labelled control must carry. Pair it with a native
	 * `for`/`id` association — only meaningful for a control whose *root* is
	 * one of the elements `<label for>` can target (button, input, meter,
	 * output, progress, select, textarea). A control whose root is anything
	 * else (a `<div role="radiogroup">`, say) must use `labelId` below
	 * instead — `for` cannot reach it, ARIA role or not.
	 */
	readonly controlId: string;
	/**
	 * Id of the rendered `<label>` element, for a control whose root is not
	 * one `for` can target — point that control's own `aria-labelledby` at
	 * this instead. `undefined` when `FormField` renders no label of its
	 * own (no `label` prop given). Optional for the same reason `valid` is —
	 * see its doc comment.
	 */
	readonly labelId?: string;
	/** Space-joined ids of whichever help and error text are actually rendered, or undefined. */
	readonly describedBy: string | undefined;
	readonly invalid: boolean;
	/**
	 * Whether the field is explicitly marked as passing validation. Never
	 * `true` while `invalid` is `true` — a control that reads both should
	 * still treat them as mutually exclusive, but this is the authority on
	 * that, not an assumption a control has to make itself.
	 *
	 * Optional, not required: this was added after four other builders had
	 * already coded their own controls, harnesses and hand-built
	 * `FieldContext` object literals against the original five-field shape.
	 * Making it required would have been a breaking change to a contract
	 * that was frozen out from under them — every one of those literals
	 * would fail to type-check the moment this file changed, with none of
	 * their own files touched to explain why. Optional keeps every existing
	 * literal valid as-is; `createFieldState`'s own output always populates
	 * it, so `FormField` itself never has to treat it as absent — only a
	 * hand-built context that predates this field does, and `undefined`
	 * there reads the same as `false` to a `field?.valid ?? false` consumer.
	 */
	readonly valid?: boolean;
	readonly required: boolean;
	readonly disabled: boolean;
}

/**
 * Inputs `createFieldState` builds a `FieldContext` from. Every entry is a
 * plain value, where the Svelte source takes a getter: React re-renders
 * `FormField` when any of these nine change, and the rebuilt context object
 * is what makes the controls below it re-render. A getter would buy nothing
 * here and would defeat the `useMemo` dependency array documented on
 * `createFieldState`.
 */
export interface FieldStateOptions {
	/** The id to publish as `controlId`. */
	controlId: string;
	/** The id to publish as `labelId`, or undefined while no label is rendered. */
	labelId: string | undefined;
	/** The id the help paragraph carries while it is rendered. */
	descriptionId: string;
	/** The id the error paragraph carries while it is rendered. */
	errorId: string;
	/** Whether the help paragraph is currently rendered. */
	hasDescription: boolean;
	/** Whether the error paragraph is currently rendered. */
	hasError: boolean;
	/** Whether the field is explicitly marked valid. The caller decides how this interacts with `hasError` — see `valid`'s own doc comment on `FieldContext`. */
	valid: boolean;
	required: boolean;
	disabled: boolean;
}

/**
 * Builds the object `FormField` publishes through `<FieldProvider value={...}>`.
 *
 * `describedBy` is derived, not registered: it is computed from
 * `hasDescription`/`hasError`, the same two flags `FormField`'s own
 * conditionals gate the help/error paragraphs on. That is what keeps the id
 * list honest — a described-by id only ever appears while the element it
 * points at is actually in the DOM, because both are driven by the exact
 * same read, in the exact same render pass. A separate mount/unmount
 * registration written into state would add a step between "the paragraph is
 * in the DOM" and "the id is in the list" — and that step runs inside
 * `useEffect`, which never fires during SSR, so the very first paint would
 * carry the paragraph without the attribute pointing at it. Deriving
 * directly avoids that entirely: `describedBy` is exactly as correct on the
 * server-rendered HTML as it is after hydration.
 *
 * Pure and framework-free, so `FormField` calls it from a `useMemo` keyed on
 * the nine scalars — a field-by-field dependency array, never the options
 * object, so the identity is stable across unrelated parent re-renders and
 * changes exactly when a consumer must re-render:
 *
 * ```ts
 * const field = useMemo(
 *   () => createFieldState({ controlId, labelId, descriptionId, errorId,
 *     hasDescription, hasError, valid, required, disabled }),
 *   [controlId, labelId, descriptionId, errorId, hasDescription, hasError, valid, required, disabled]
 * );
 * ```
 */
export function createFieldState(options: FieldStateOptions): FieldContext {
	const ids: string[] = [];
	if (options.hasDescription) ids.push(options.descriptionId);
	if (options.hasError) ids.push(options.errorId);

	return {
		controlId: options.controlId,
		labelId: options.labelId,
		describedBy: ids.length > 0 ? ids.join(" ") : undefined,
		invalid: options.hasError,
		// Enforced here, not trusted from the caller: `hasError` always wins,
		// so a control reading `field.valid` never has to also check
		// `field.invalid` itself to get the "error still wins" rule right.
		valid: options.valid && !options.hasError,
		required: options.required,
		disabled: options.disabled,
	};
}

/**
 * The context `FormField` publishes under. Consumers read it only via
 * `useField()`.
 *
 * Its default is `undefined`, which is the whole "no FormField above me"
 * case: a control outside a provider reads back exactly what a provider that
 * published `undefined` would have given it.
 */
export const FieldReactContext = createContext<FieldContext | undefined>(undefined);
FieldReactContext.displayName = "FieldContext";

export interface FieldProviderProps {
	/** The context object, built by `createFieldState`. */
	value: FieldContext;
	children?: ReactNode;
}

/** Publishes a `FieldContext` to every control rendered beneath it. */
export function FieldProvider({ value, children }: FieldProviderProps): ReactNode {
	return createElement(FieldReactContext.Provider, { value }, children);
}

/** Returns the surrounding FormField's context, or undefined when there is none. */
export function useField(): FieldContext | undefined {
	return useContext(FieldReactContext);
}

/**
 * Joins id lists (each possibly space-separated) into one `aria-describedby`
 * value: tokens are split on whitespace, de-duplicated in first-seen order, and
 * the result is `undefined` when nothing is left.
 */
export function mergeIds(...parts: Array<string | null | undefined | false>): string | undefined {
	const seen = new Set<string>();
	for (const part of parts) {
		if (!part) continue;
		for (const token of part.split(/\s+/)) if (token) seen.add(token);
	}
	return seen.size > 0 ? [...seen].join(" ") : undefined;
}

// Ids for components that need to wire up aria-labelledby / aria-describedby
// without colliding across instances.
//
// Two generators, and the choice between them is not a matter of taste:
//
// `useFancyId()` is THE id source a component reaches for. It wraps React's
// `useId()`, so the id is identical in the server HTML and in the hydration
// render — the counterpart of the Svelte side's `$props.id()`. Derive every
// sub-id by suffixing one seed (`${id}-description`, `${id}-error`) rather
// than calling it once per id.
//
// `uid()` is the module-scoped counter, kept for an id minted inside an event
// handler or an effect. CLIENT-ONLY, and it throws rather than letting the
// mistake through: the counter is shared by every request on a long-lived
// server while a freshly loaded client bundle always restarts at 1, so an id
// generated during SSR would never match the one the client regenerates on
// hydration.
//
// The output of `useFancyId()` is NOT transformed. React's ids contain
// delimiters (`:r0:` on 18, `«r0»` on 19) which are legal in `id`/`aria-*`
// and in `getElementById`, and illegal in an unescaped `querySelector` — so
// no id from here may ever become a CSS selector.


let n = 0;

/**
 * A unique, SSR-stable id string for the calling component instance, e.g.
 * "fui-«r0»". Stable across the server render and hydration, and stable for
 * the life of the component.
 *
 * Call it once and suffix the result for every id the component needs; a
 * second call is a second seed, not a second id off the same one.
 *
 * @param prefix - Prefix for the generated id (defaults to "fui").
 */
export function useFancyId(prefix = "fui"): string {
	const id = useId();
	return `${prefix}-${id}`;
}

/**
 * Returns a unique, stable id string, e.g. "fui-1", "fui-2", ...
 *
 * Client-only: throws when called on the server, since the id produced
 * there would not match the one the client regenerates on hydration. Call
 * this only from browser-only code paths (effects, event handlers) — use
 * `useFancyId()` for ids that must survive SSR + hydration.
 *
 * @param prefix - Prefix for the generated id (defaults to "fui").
 */
export function uid(prefix = "fui"): string {
	if (typeof window === "undefined") {
		throw new Error(
			"uid() is client-only and must not be called during SSR; use useFancyId() for SSR-stable ids."
		);
	}

	n += 1;
	return `${prefix}-${n}`;
}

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

/** Result of scoring a password's strength. */
export interface PasswordStrengthResult {
	/** 0 = very weak, 4 = strongest. The bars fill left to right by this count. */
	score: 0 | 1 | 2 | 3 | 4;
	/** Carries the actual meaning — see the component README on why colour alone never does. */
	label: string;
}

export interface PasswordInputOwnProps {
	/**
	 * Current value. Controlled when supplied: pair it with `onValueChange`,
	 * the React counterpart of the Svelte source's `bind:value`.
	 */
	value?: string;
	/** Initial value when uncontrolled (no `value` prop given). */
	defaultValue?: string;
	/** Called with the new value on every input event. */
	onValueChange?: (value: string) => void;
	/** Shown while the field is empty. */
	placeholder?: string;
	/** Blocks focus and typing; excluded from form submission. Overridden by a surrounding FormField. */
	disabled?: boolean;
	/** Blocks typing but stays focusable and is still submitted, unlike `disabled`. */
	readonly?: boolean;
	/** Native `required`. Overridden by a surrounding FormField. */
	required?: boolean;
	/** Drives the error border and `aria-invalid`. Overridden by a surrounding FormField. */
	invalid?: boolean;
	/** Element id. Overridden by a surrounding FormField's own `controlId`. */
	id?: string;
	/** Native `name`, read on form submission. */
	name?: string;
	/** Accessible name — for a control with no visible Label next to it. */
	label?: string;
	/** Native `autocomplete` hint. `"new-password"` opts a password manager into offering to generate one. */
	autocomplete?: "current-password" | "new-password" | "off";
	/** Renders the show/hide toggle button. Defaults to `true`. */
	showToggle?: boolean;
	/** Renders the strength meter and label once there's a value. Defaults to `false`. */
	showStrength?: boolean;
	/** Overrides the built-in heuristic scorer — see the README before trusting the default one. */
	strength?: (value: string) => PasswordStrengthResult;
	/** Additional CSS classes, merged onto the root field surface (not the bare `<input>`). */
	className?: string;
	/**
	 * Plays the matching interface cue through the sound controller. Off by
	 * default; only audible once the user has enabled sound.
	 */
	sound?: boolean;
}

/**
 * Own props plus every native `<input>` attribute and listener; the rest are
 * spread onto the inner `<input>` (see the component README for the rules).
 */
export interface PasswordInputProps
	extends
		Omit<ComponentPropsWithoutRef<"input">, keyof PasswordInputOwnProps | "type">,
		PasswordInputOwnProps {}

// The reveal toggle swaps one 16px glyph for another in place. A hard cut
// at that scale reads as a flicker, so the two icons cross-fade over
// `micro` (80ms) — a beat that only registers as a beat.
//
// This is the one bidirectional transition in this pass, and it earns it:
// a cross-fade needs both layers mounted at once, which an enter-only
// animation cannot give. It is safe because nothing observes the icon's
// unmount — `aria-label` and `aria-pressed` live on the <button> and flip
// synchronously, and both glyphs are `aria-hidden`, so a screen reader
// never sees the overlap. The two-layer grid stack below is what keeps the
// overlap free of layout impact.
//
// `prefersReducedMotion()` is called from the params FACTORY rather than
// stored here: `usePresence` reads a factory at the instant a leg starts,
// so the preference is read when the transition begins, never at
// construction and never during SSR. `duration: 0` makes the runner skip
// `element.animate()` outright.
const iconFade = preset("fade");
const fadeParams = () => ({
	duration: prefersReducedMotion() ? 0 : DURATIONS.micro,
});

/**
 * Length plus character-class variety — nothing more. This is a UX
 * heuristic for nudging a user toward a better password while they type,
 * not a security control: it has no notion of dictionary words, leaked
 * password lists, or keyboard-walk patterns, so a password like
 * "Password1!" scores far better here than it should. A real deployment
 * needs a proper strength estimator run server-side — pass `strength` to
 * replace this scorer entirely rather than trusting it for anything that
 * matters.
 */
function defaultStrength(password: string): PasswordStrengthResult {
	let classes = 0;
	if (/[a-z]/.test(password)) classes++;
	if (/[A-Z]/.test(password)) classes++;
	if (/[0-9]/.test(password)) classes++;
	if (/[^a-zA-Z0-9]/.test(password)) classes++;

	const lengthBonus = password.length >= 12 ? 2 : password.length >= 8 ? 1 : 0;
	const raw = classes + lengthBonus;
	const score = (raw <= 1 ? 0 : raw === 2 ? 1 : raw === 3 ? 2 : raw === 4 ? 3 : 4) as
		| 0
		| 1
		| 2
		| 3
		| 4;
	const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"] as const;
	return { score, label: labels[score] };
}

const eyeIcon: ReactNode = (
	<svg
		className="size-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
		<circle cx="12" cy="12" r="3" />
	</svg>
);

const eyeOffIcon: ReactNode = (
	<svg
		className="size-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a17.6 17.6 0 0 1-2.16 3.19m-3.22 2.62A9.2 9.2 0 0 1 12 20c-7 0-11-8-11-8a17.7 17.7 0 0 1 4.09-5.41" />
		<path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
		<line x1="1" y1="1" x2="23" y2="23" />
	</svg>
);

interface CapturedSelection {
	start: number | null;
	end: number | null;
	direction: "forward" | "backward" | "none" | undefined;
}

/**
 * A password field with a reveal toggle and an optional strength meter.
 *
 * The element reference arrives through the ref channel (the Svelte source
 * declares `ref = $bindable(null)`), pointing at the native `<input>`.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
	(
		{
			value: valueProp,
			defaultValue = "",
			onValueChange,
			placeholder,
			disabled = false,
			readonly = false,
			required = false,
			invalid = false,
			id,
			name,
			label,
			autocomplete,
			showToggle = true,
			showStrength = false,
			strength,
			className,
			sound = false,
			autoComplete: autoCompleteAttr,
			onChange,
			"aria-describedby": consumerDescribedBy,
			"aria-label": consumerAriaLabel,
			"aria-invalid": consumerAriaInvalid,
			readOnly: readOnlyAttr,
			// An `<input>` is a void element: a stray `children` must not reach it.
			children: _children,
			...rest
		},
		forwardedRef
	) => {
		// The Svelte side's `value = $bindable("")` becomes the standard
		// controlled/uncontrolled split: uncontrolled by default, controlled
		// the moment a `value` prop is passed.
		const isControlled = valueProp !== undefined;
		const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
		const value = isControlled ? valueProp : uncontrolledValue;

		// Undefined outside a FormField — every fallback below then uses this
		// component's own props instead of the context, so the control works
		// standalone exactly as it does wrapped.
		const field = useField();

		const effectiveId = field?.controlId ?? id;
		const effectiveDisabled = field?.disabled ?? disabled;
		const effectiveRequired = field?.required ?? required;
		const effectiveInvalid = field?.invalid ?? invalid;

		const [revealed, setRevealed] = useState(false);
		const type = revealed ? "text" : "password";

		const uid = useFancyId();
		const strengthId = `${uid}-strength`;

		const inputRef = useRef<HTMLInputElement | null>(null);
		const composedRef = useComposedRefs(forwardedRef, inputRef);

		const playCue = useSoundCue(sound);

		// One clock per icon layer, both fed the same bidirectional fade —
		// during a toggle both layers are mounted at once and both animate,
		// which is exactly what the Svelte `transition:` pair does.
		const revealedIcon = usePresence(revealed);
		const hiddenIcon = usePresence(!revealed);

		const scoreFn = strength ?? defaultStrength;
		// No result at all while the field is empty — an unfilled meter under an
		// empty field would be noise, not a signal, and there is nothing yet to
		// describe.
		const result = showStrength && value ? scoreFn(value) : undefined;

		// The strength label rides along on aria-describedby instead of a live
		// region. A screen reader announces a field's description once, when
		// focus lands on it — wiring the label into the description reports the
		// current strength on focus without re-announcing it on every keystroke
		// the way a polite live region would while the user is still typing. The
		// visible label span below *is* the description target, so there is no
		// separate hidden node to keep in sync with it. React also only touches
		// that span's text when the string actually changes, so a screen reader
		// that does treat aria-describedby text as live content still would not
		// hear it churn on every character.
		const describedBy = mergeIds(
			field?.describedBy,
			consumerDescribedBy,
			result ? strengthId : undefined
		);

		const tierClass = !result
			? ""
			: result.score <= 1
				? "bg-destructive"
				: result.score === 2
					? "bg-muted-foreground"
					: "ft-password-strength-bar--strong";

		const wrapperClasses = cn(
			"ft-password-input flex w-full items-center gap-2 rounded-[8px] border border-input bg-background px-[12px] py-[9px] text-[13px] transition-colors",
			effectiveDisabled && "cursor-not-allowed opacity-50",
			effectiveInvalid && "border-destructive/50",
			className
		);

		// The single place `value` changes. A native `disabled` input never fires
		// `input` from real typing, but a synthetic dispatch walks straight past
		// that guard the same way a synthetic click does on a button, so the
		// early return is repeated here rather than trusted to the attribute
		// alone. Putting the DOM's value back keeps a disabled control's visible
		// text from drifting away from the app's own model.
		function handleInput(event: ChangeEvent<HTMLInputElement>) {
			if (effectiveDisabled) {
				event.currentTarget.value = value;
				return;
			}
			const next = event.currentTarget.value;
			if (!isControlled) setUncontrolledValue(next);
			onValueChange?.(next);
			onChange?.(event);
		}

		// Swapping `type` between "password" and "text" resets selection in some
		// browsers even though it's the same element and the same characters —
		// the caret (or a real selection) is captured here and restored once the
		// new `type` has actually reached the DOM. The layout effect below is
		// what makes "actually reached the DOM" true: the `type` attribute is
		// driven by the `revealed` state, and that write is batched like any
		// other state write — reading `el.selectionStart` right after flipping
		// `revealed` would still see the old `type`.
		const pendingSelection = useRef<CapturedSelection | null>(null);

		function toggleReveal() {
			if (effectiveDisabled) return;
			const el = inputRef.current;
			pendingSelection.current = {
				start: el?.selectionStart ?? null,
				end: el?.selectionEnd ?? null,
				direction: el?.selectionDirection ?? undefined,
			};
			// The cue is named after the state the flip lands ON, not the one it
			// leaves: revealing plays `toggle-on`, hiding plays `toggle-off`. It
			// fires here, in the synchronous part of the click handler, rather
			// than from the selection-restore effect below — a cue that lands
			// after the gesture has ended is outside the user activation an
			// unlocked audio context is granted on.
			const next = !revealed;
			setRevealed(next);
			playCue(next ? "toggle-on" : "toggle-off");
		}

		useIsomorphicLayoutEffect(() => {
			const captured = pendingSelection.current;
			pendingSelection.current = null;
			const el = inputRef.current;
			if (el && captured && captured.start !== null && captured.end !== null) {
				el.setSelectionRange(captured.start, captured.end, captured.direction ?? undefined);
			}
		}, [revealed]);

		// A mouse click on the toggle would otherwise move focus onto the button
		// before `toggleReveal` runs its capture step — this keeps focus (and the
		// visible caret) on the input throughout a mouse-driven toggle. Keyboard
		// activation still moves focus to the button as normal; the selection is
		// still restored on the input either way, so it's correct the moment
		// focus returns there.
		function preventFocusSteal(event: MouseEvent<HTMLButtonElement>) {
			event.preventDefault();
		}

		return (
			<div className="ft-password-input-wrapper flex w-full flex-col gap-1.5">
				<div className={wrapperClasses}>
					<input
						{...rest}
						ref={composedRef}
						type={type}
						placeholder={placeholder}
						name={name}
						autoComplete={autocomplete ?? autoCompleteAttr ?? "current-password"}
						id={effectiveId}
						value={value}
						disabled={effectiveDisabled}
						readOnly={readonly || readOnlyAttr}
						required={effectiveRequired}
						aria-invalid={effectiveInvalid ? "true" : consumerAriaInvalid}
						aria-describedby={describedBy}
						aria-label={label ?? consumerAriaLabel}
						className="ft-password-input-field text-foreground placeholder:text-muted-foreground min-w-0 flex-1 border-0 bg-transparent p-0 outline-none disabled:cursor-not-allowed"
						onChange={handleInput}
					/>
					{showToggle && (
						<button
							type="button"
							className="ft-password-input-toggle text-muted-foreground hover:text-foreground flex shrink-0 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50"
							disabled={effectiveDisabled}
							aria-pressed={revealed}
							aria-label={revealed ? "Hide password" : "Show password"}
							onMouseDown={preventFocusSteal}
							onClick={toggleReveal}
						>
							<span className="ft-password-input-eye">
								{revealedIcon.mounted && (
									<span
										className="ft-password-input-eye-layer"
										ref={revealedIcon.register(iconFade, fadeParams)}
									>
										{eyeOffIcon}
									</span>
								)}
								{hiddenIcon.mounted && (
									<span
										className="ft-password-input-eye-layer"
										ref={hiddenIcon.register(iconFade, fadeParams)}
									>
										{eyeIcon}
									</span>
								)}
							</span>
						</button>
					)}
				</div>
				{result && (
					<div className="ft-password-strength flex flex-col gap-1">
						{/* `ft-password-strength-bar` is a styling hook, not a state class:
						    every segment carries it at every tier, so the colour transition
						    in the stylesheet has one selector to attach to instead of four. */}
						<div className="flex gap-1" aria-hidden="true">
							<span
								className={cn(
									"ft-password-strength-bar h-1 flex-1 rounded-full",
									result.score >= 1 ? tierClass : "bg-border"
								)}
							></span>
							<span
								className={cn(
									"ft-password-strength-bar h-1 flex-1 rounded-full",
									result.score >= 2 ? tierClass : "bg-border"
								)}
							></span>
							<span
								className={cn(
									"ft-password-strength-bar h-1 flex-1 rounded-full",
									result.score >= 3 ? tierClass : "bg-border"
								)}
							></span>
							<span
								className={cn(
									"ft-password-strength-bar h-1 flex-1 rounded-full",
									result.score >= 4 ? tierClass : "bg-border"
								)}
							></span>
						</div>
						<span id={strengthId} className="text-[11px]">
							{result.label}
						</span>
					</div>
				)}
			</div>
		);
	}
);

PasswordInput.displayName = "PasswordInput";

// ---- upstream stylesheet (password-input.css), mounted once per document ----
const FANCY_UI_STYLES = `/* password-input.css */
/*
 * The brand accent has no semantic token, so it is declared locally with a
 * light-dark() fallback — the same shape Input and Textarea use for their
 * own accent ring. The ring lives on the wrapper via :focus-within rather
 * than on the bare input, because the input itself has no border or
 * background of its own here — the wrapper is the visual field surface.
 */
.ft-password-input:focus-within {
	--ft-field-accent: var(
		--ft-accent,
		light-dark(oklch(0.5432 0.2528 300.22), oklch(0.604 0.2606 301.75))
	);
	border-color: var(--ft-field-accent);
	box-shadow: 0 0 0 3px color-mix(in oklab, var(--ft-field-accent) 25%, transparent);
}

/*
 * \`--ft-status-done\` is the family's "operation landed"/success
 * vocabulary — the same token FormField, CopyButton, ToolCall and others
 * read for their own success state. Reusing it here (fallback hue
 * included, not a fresh literal) means a strong-password cue sitting near
 * any of those on the same page reads as one palette.
 */
.ft-password-strength-bar--strong {
	background: var(--ft-status-done, light-dark(oklch(0.5 0.14 145), oklch(0.72 0.15 145)));
}

/*
 * Deliberately NOT inside \`@media (prefers-reduced-motion: no-preference)\`:
 * a colour change is not motion, nothing here travels or scales, and gating
 * it would make a tier change snap for exactly the users who asked for a
 * calmer interface. The meter is the one part of this component that
 * restates itself on every keystroke, so easing the colour is what keeps a
 * password crossing a tier boundary from reading as a flash.
 *
 * \`background-color\`, not \`width\` or \`scaleX\`: the bars are a four-segment
 * meter, and growing them would read as a progress bar filling rather than
 * a tier changing.
 *
 * 150ms = tokens.DURATIONS.fast, cubic-bezier(0.4, 0, 0.2, 1) =
 * tokens.EASINGS.inout — a reversible state flip, since a tier can go back
 * down as easily as up.
 */
.ft-password-strength-bar {
	transition: background-color
		var(--ft-password-strength-duration, var(--ft-duration-fast, 150ms))
		var(--ft-ease-inout, cubic-bezier(0.4, 0, 0.2, 1));
}

/*
 * The reveal toggle's two icon layers share one grid cell, so both can be
 * mounted during the cross-fade without either one moving the other or
 * changing the button's width mid-swap. \`grid-area: 1 / 1\` is what makes
 * the overlap free: the wrapper sizes to the larger of the two glyphs (they
 * are the same 16px box) and stays that size whether one layer is mounted
 * or two.
 */
.ft-password-input-eye {
	display: grid;
}

.ft-password-input-eye-layer {
	grid-area: 1 / 1;
	display: inline-flex;
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-password-input-styles")) {
	const style = document.createElement("style");
	style.id = "ft-password-input-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default PasswordInput
