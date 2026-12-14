"use client"

// ContextRing — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useRef, type Ref, type RefCallback, useState, useEffect, useLayoutEffect, useSyncExternalStore, useId, useInsertionEffect, useMemo, forwardRef } from "react"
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
 * Floating element positioning — geometry only.
 *
 * A pure geometry helper that pins a floating box (menu, popover, completion
 * list) to an anchor. The anchor can be a real element's rect or a virtual
 * rect, which is how a caret-following menu is placed.
 *
 * `attachFloat` / `useFloat` (the DOM-observing half) are a separate,
 * hook-carrying unit and are not ported here.
 */

// =============================================================================
// Types
// =============================================================================

export type FloatPlacement =
	| "top"
	| "bottom"
	| "top-start"
	| "bottom-start"
	| "top-end"
	| "bottom-end";

export interface FloatRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface FloatSize {
	width: number;
	height: number;
}

export interface FloatOptions {
	/** Real element, a fixed rect, or a getter returning the current rect (caret anchoring). */
	anchor: HTMLElement | FloatRect | (() => FloatRect | null);
	placement?: FloatPlacement;
	offset?: number;
	padding?: number;
	/** Force the float to the anchor's width before measuring. */
	matchWidth?: boolean;
	enabled?: boolean;
}

type Side = "top" | "bottom";
type Align = "start" | "end" | "center";

// =============================================================================
// Pure compute
// =============================================================================

function floatClamp(value: number, min: number, max: number): number {
	// When max < min (float larger than the viewport) the min bound wins, so an
	// oversized float overflows off the far edge rather than the near one.
	return Math.max(min, Math.min(value, max));
}

function splitPlacement(placement: FloatPlacement): { side: Side; align: Align } {
	const [side, align] = placement.split("-") as [Side, Exclude<Align, "center"> | undefined];
	return { side, align: align ?? "center" };
}

function joinPlacement(side: Side, align: Align): FloatPlacement {
	return (align === "center" ? side : `${side}-${align}`) as FloatPlacement;
}

/**
 * Resolve the viewport-space position of a floating box against its anchor.
 *
 * Flips to the opposite side only when the requested side cannot hold the float
 * *and* the opposite side has strictly more room. If neither side fits, the
 * larger one is kept — overflowing where the least content is hidden.
 */
export function computeFloatPosition(
	anchor: FloatRect,
	float: FloatSize,
	viewport: FloatSize,
	opts: { placement: FloatPlacement; offset: number; padding: number }
): { top: number; left: number; placement: FloatPlacement } {
	const { offset, padding } = opts;
	const { side, align } = splitPlacement(opts.placement);

	const roomBelow = viewport.height - (anchor.y + anchor.height) - offset - padding;
	const roomAbove = anchor.y - offset - padding;
	const wanted = side === "bottom" ? roomBelow : roomAbove;
	const opposite = side === "bottom" ? roomAbove : roomBelow;
	const flipped = float.height > wanted && opposite > wanted;
	const finalSide: Side = flipped ? (side === "bottom" ? "top" : "bottom") : side;

	const top =
		finalSide === "bottom" ? anchor.y + anchor.height + offset : anchor.y - float.height - offset;
	const left =
		align === "start"
			? anchor.x
			: align === "end"
				? anchor.x + anchor.width - float.width
				: anchor.x + anchor.width / 2 - float.width / 2;

	return {
		top: floatClamp(top, padding, viewport.height - float.height - padding),
		left: floatClamp(left, padding, viewport.width - float.width - padding),
		placement: joinPlacement(finalSide, align),
	};
}

/**
 * Floating element positioning — the DOM-observing half of `float.ts`.
 *
 * `attachFloat` is the framework-free core (the Svelte `float` action's exact
 * body, ported as-is: same rAF coalescing, same ResizeObserver watch on the
 * float and its anchor, same visibility hiding while a getter anchor has
 * nothing to point at). `useFloat` is a thin React binding on top, shaped
 * like `use-anchor-position.ts`: a node-first hook that mounts and destroys
 * the core in a layout effect (a post-paint position is a visible jump from
 * the origin) and returns the placement as actually resolved.
 */


const DEFAULT_PLACEMENT: FloatPlacement = "bottom-start";

// =============================================================================
// Core (verbatim body of the Svelte `float` action)
// =============================================================================

/**
 * Internal-only extension of `FloatOptions`: a hook can't observe the
 * placement `attachFloat` writes onto `node.dataset.placement` without a
 * callback, so the hook layer threads one through here. Not part of the
 * public `FloatOptions` shape — the ported action test never passes it, and
 * omitting it reproduces the exact original behaviour.
 */
interface AttachFloatOptions extends FloatOptions {
	onPlacement?: (placement: FloatPlacement) => void;
}

export interface FloatHandle {
	/** Swaps the options and re-syncs — the action's `update` under a new name. */
	update(next: AttachFloatOptions): void;
	/** Detaches every listener/observer and strips the node's own styles. */
	destroy(): void;
}

function readAnchor(anchor: FloatOptions["anchor"]): FloatRect | null {
	if (typeof anchor === "function") return anchor();
	if (typeof (anchor as HTMLElement).getBoundingClientRect === "function") {
		const { x, y, width, height } = (anchor as HTMLElement).getBoundingClientRect();
		return { x, y, width, height };
	}
	return anchor as FloatRect;
}

function anchorElement(anchor: FloatOptions["anchor"]): HTMLElement | null {
	if (typeof anchor !== "object" || anchor === null) return null;
	return typeof (anchor as HTMLElement).getBoundingClientRect === "function"
		? (anchor as HTMLElement)
		: null;
}

/**
 * Positions `node` with `position: fixed` against a live anchor, using
 * `computeFloatPosition`. Recomputes on scroll/resize (coalesced into one
 * rAF) and on a ResizeObserver watching both the float and its anchor
 * element. SSR-safe: does nothing when `window` is unavailable.
 */
export function attachFloat(node: HTMLElement, opts: AttachFloatOptions): FloatHandle {
	if (typeof window === "undefined") {
		return { update() {}, destroy() {} };
	}

	let options = opts;
	let frame: number | null = null;
	let listening = false;
	let sizes: ResizeObserver | null = null;
	let reportedPlacement: FloatPlacement | null = null;

	const position = () => {
		// Out of flow *before* the anchor is measured. A float rendered as a
		// sibling of its anchor still occupies a slot in the layout until this
		// line runs, and that slot pushes the anchor somewhere it will not be
		// once the float is fixed — so a rect read first describes a position
		// that no longer exists, and the float lands beside it for good.
		node.style.position = "fixed";
		node.style.visibility = "";

		const anchor = readAnchor(options.anchor);
		if (!anchor) {
			node.style.visibility = "hidden";
			return;
		}
		// Still ahead of the node's own measurement: a forced width changes how
		// the content wraps, and therefore the height the placement is computed
		// from.
		node.style.width = options.matchWidth ? `${anchor.width}px` : "";

		const box = node.getBoundingClientRect();
		const { top, left, placement } = computeFloatPosition(
			anchor,
			{ width: box.width, height: box.height },
			{ width: window.innerWidth, height: window.innerHeight },
			{
				placement: options.placement ?? "bottom-start",
				offset: options.offset ?? 6,
				padding: options.padding ?? 8,
			}
		);
		node.style.top = `${top}px`;
		node.style.left = `${left}px`;
		node.dataset.placement = placement;

		if (placement !== reportedPlacement) {
			reportedPlacement = placement;
			options.onPlacement?.(placement);
		}
	};

	const schedule = () => {
		if (frame !== null) return;
		frame = requestAnimationFrame(() => {
			frame = null;
			position();
		});
	};

	/*
	 * Scroll and resize only cover the viewport moving under the pair. A menu
	 * whose results arrive asynchronously, a font swap, or an anchor that grows
	 * changes the geometry with no global event to hear, leaving the float
	 * stale against its anchor or overflowing the edge it was flipped away
	 * from. Re-observed on every sync because `update` may hand over another
	 * anchor.
	 */
	const observeSizes = () => {
		if (typeof ResizeObserver === "undefined") return;
		sizes ??= new ResizeObserver(schedule);
		sizes.disconnect();
		sizes.observe(node);
		const anchor = anchorElement(options.anchor);
		if (anchor) sizes.observe(anchor);
	};

	const listen = (on: boolean) => {
		if (on === listening) return;
		listening = on;
		if (on) {
			window.addEventListener("scroll", schedule, { capture: true, passive: true });
			window.addEventListener("resize", schedule, { passive: true });
		} else {
			window.removeEventListener("scroll", schedule, { capture: true });
			window.removeEventListener("resize", schedule);
			sizes?.disconnect();
			sizes = null;
		}
	};

	const reset = () => {
		if (frame !== null) cancelAnimationFrame(frame);
		frame = null;
		node.style.position = "";
		node.style.top = "";
		node.style.left = "";
		node.style.width = "";
		node.style.visibility = "";
		delete node.dataset.placement;
	};

	const sync = () => {
		if (options.enabled === false) {
			listen(false);
			reset();
			return;
		}
		listen(true);
		observeSizes();
		position();
	};

	sync();

	return {
		update(next: AttachFloatOptions) {
			options = next;
			sync();
		},
		destroy() {
			listen(false);
			sizes?.disconnect();
			sizes = null;
			// `reset()` rather than an inline frame cancel: it cancels the same
			// pending frame AND strips `position`/`top`/`left`/`width`/
			// `visibility` and `data-placement`, which is what this handle's
			// own documentation promises and what the `enabled: false` path
			// already does through `sync()`. A destroy that only unhooks
			// leaves a node the caller keeps mounted fixed at its last
			// coordinates, sized to an anchor it no longer tracks.
			//
			// DIVERGENCE from the Svelte action, deliberate: there, destroy
			// coincides with the node's removal, so the leftovers are
			// unobservable.
			reset();
		},
	};
}

// =============================================================================
// Hook
// =============================================================================

export interface UseFloatResult {
	/** The placement as actually resolved — flipped when the requested side ran out of room. */
	readonly placement: FloatPlacement;
}

/**
 * Positions `node` with `position: fixed` against `options.anchor`. Mirrors
 * `useAnchorPosition`'s shape: one layout effect keyed `[node]` mounts and
 * destroys the core, a second re-syncs whenever an option that affects
 * geometry changes, and the resolved placement is returned rather than
 * discarded — the same collapse `useAnchorPosition`'s `onPlacement` return
 * value buys its own callers.
 */
export function useFloat(node: HTMLElement | null, options: FloatOptions): UseFloatResult {
	const handleRef = useRef<FloatHandle | null>(null);
	const [placement, setPlacement] = useState<FloatPlacement>(options.placement ?? DEFAULT_PLACEMENT);
	const onPlacement = useEventCallback((next: FloatPlacement) => setPlacement(next));

	// Mount/destroy the core once per node. The update effect below runs on
	// the same commit and re-syncs against the current options immediately,
	// so this only ever positions with a momentarily stale option set when
	// both effects fire together at mount — exactly the anchor-position
	// pattern this hook mirrors.
	useIsomorphicLayoutEffect(() => {
		if (!node) return;
		const handle = attachFloat(node, { ...options, onPlacement });
		handleRef.current = handle;
		return () => {
			handle.destroy();
			handleRef.current = null;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [node]);

	useIsomorphicLayoutEffect(() => {
		handleRef.current?.update({ ...options, onPlacement });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		node,
		options.anchor,
		options.placement,
		options.offset,
		options.padding,
		options.matchWidth,
		options.enabled,
		onPlacement,
	]);

	return { placement };
}

// Re-exported so a consumer of the hook module never needs a second import
// from "./float.js" for the option/placement types it already has to name.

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
 * Shared data model for the AI component family.
 *
 * Every conversational and agent-activity component reads from these shapes, so
 * one message object can flow from a thread list into a transcript, a tool
 * timeline, or a citation card without translation at each boundary. Types only:
 * nothing here runs, imports, or touches the DOM.
 */

/** Who produced a turn in a conversation. */
export type ChatRole = "user" | "assistant" | "system";

/** Lifecycle of a token stream, from the first chunk to its terminal state. */
export type StreamStatus = "idle" | "streaming" | "done" | "error";

/** Lifecycle of anything the model kicks off and can finish, fail, or abandon. */
export type RunStatus = "pending" | "running" | "done" | "error" | "cancelled";

/** One conversation turn — consumed by message bubbles, transcripts, and branch switchers. */
export interface ChatMessageData {
	id: string;
	role: ChatRole;
	content: string;
	status?: StreamStatus;
	createdAt?: Date | number;
	branchIndex?: number;
	branchCount?: number;
}

/** A single tool invocation — consumed by tool-call cards and their input/output panels. */
export interface ToolCallData {
	id: string;
	name: string;
	status: RunStatus;
	input?: unknown;
	output?: unknown;
	error?: string;
	durationMs?: number;
}

/** A document backing an answer — consumed by source lists and inline citations. */
export interface SourceData {
	id: string;
	title: string;
	url: string;
	snippet?: string;
	domain?: string;
}

/** One hit from a web lookup — consumed by search-result surfaces. */
export interface SearchResultData {
	id: string;
	title: string;
	url: string;
	snippet?: string;
}

/** A file riding along with a turn — consumed by composer attachment chips and previews. */
export interface AttachmentData {
	id: string;
	name: string;
	size?: number;
	type?: string;
	previewUrl?: string;
	progress?: number;
	status?: "uploading" | "done" | "error";
}

/** A node in an agent's plan — consumed by plan trees and task checklists, nests via `substeps`. */
export interface PlanStepData {
	id: string;
	label: string;
	status: RunStatus;
	detail?: string;
	substeps?: PlanStepData[];
}

/** A delegated worker — consumed by subagent cards and fan-out activity views. */
export interface SubagentData {
	id: string;
	name: string;
	task: string;
	status: RunStatus;
	progress?: number;
	model?: string;
}

/** A conversation in the sidebar — consumed by thread lists and history pickers. */
export interface ThreadData {
	id: string;
	title: string;
	preview?: string;
	updatedAt: Date | number;
	unread?: boolean;
}

/** A selectable action — consumed by slash-command menus and command palettes. */
export interface CommandItemData {
	id: string;
	label: string;
	description?: string;
	hint?: string;
}

/** A model the user can switch to — consumed by model pickers in the composer. */
export interface ModelOptionData {
	id: string;
	label: string;
	badge?: string;
	description?: string;
}

/** Context-window consumption — consumed by token meters and context rings. */
export interface TokenUsageData {
	used: number;
	max: number;
	breakdown?: Array<{ label: string; tokens: number }>;
}

/** One line of agent activity — consumed by tool timelines that read as an action log. */
export interface ToolTimelineItemData {
	id: string;
	verb: string;
	target: string;
	detail?: string;
	additions?: number;
	deletions?: number;
	timestamp?: Date | number;
}

/**
 * Props for ContextRing
 */
export interface ContextRingProps {
	/** Context-window consumption: how many tokens are used, out of how many, and of what. */
	usage: TokenUsageData;
	/** Outer diameter of the ring, in pixels. */
	size?: number;
	/** Thickness of both the track and the arc, in pixels. */
	strokeWidth?: number;
	/** Whether the compact "12.4k / 200k" figure is shown beside the ring. */
	showLabel?: boolean;
	/** Fraction at which the ring leaves the quiet band, 0–1. */
	warnAt?: number;
	/** Fraction at which the ring turns to the error colour, 0–1. */
	criticalAt?: number;
	/** Accessible name for the meter — what this ring is measuring. */
	label?: string;
	/** Whether clicking the ring opens a popover listing `usage.breakdown`. */
	expandable?: boolean;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Plays the matching interface cue through the sound controller. Off by
	 * default; only audible once the user has enabled sound.
	 */
	sound?: boolean;
}

/** Shown in the popover when a caller asked for one but sent no rows. */
const NO_BREAKDOWN = "No breakdown reported.";

// -----------------------------------------------------------------------------
// Numbers
// -----------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(value, max));
}

/** A fraction prop that arrived as nonsense falls back rather than poisoning the bands. */
function fractionProp(value: number, fallback: number): number {
	return Number.isFinite(value) ? clamp(value, 0, 1) : fallback;
}

/**
 * The ring's own tiny formatter, deliberately not `Intl.NumberFormat`'s compact
 * notation: that rounds 12,400 to "12K" and drops the digit the reader is
 * actually watching. Below a thousand the count is exact, below a hundred
 * thousand it keeps one decimal, and above that the decimal is noise on a
 * figure nobody reads that precisely. A whole number never carries a hanging
 * ".0" — "1k", not "1.0k".
 */
function compact(value: number): string {
	if (!Number.isFinite(value)) return "0";
	const n = Math.max(0, Math.round(value));
	if (n < 1000) return String(n);
	if (n < 100_000) {
		const fixed = (n / 1000).toFixed(1);
		return `${fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed}k`;
	}
	return `${Math.round(n / 1000)}k`;
}

/** The spoken figure is grouped in full, because "12.4k" is a glance, not a reading. */
function grouped(value: number): string {
	return Math.max(0, Math.round(Number.isFinite(value) ? value : 0)).toLocaleString("en-US");
}

/**
 * ContextRing
 */
export const ContextRing = forwardRef<HTMLDivElement, ContextRingProps>(function ContextRing(
	{
		usage,
		size = 28,
		strokeWidth = 3,
		showLabel = true,
		warnAt = 0.75,
		criticalAt = 0.9,
		label = "Context usage",
		expandable = false,
		className,
		sound = false,
	},
	forwardedRef
) {
	const uid = useFancyId();
	const panelId = `${uid}-breakdown`;

	// Plain refs, not `useElementRef` (the exception convention C-1 carves out):
	// both elements are rendered unconditionally for the configuration that uses
	// them and the nodes are only ever read inside an event handler or the float
	// anchor getter, never by a hook keyed on their arrival.
	const rootRef = useRef<HTMLDivElement | null>(null);
	const composedRootRef = useComposedRefs(forwardedRef, rootRef);

	const playCue = useSoundCue(sound);

	// -------------------------------------------------------------------------
	// Numbers
	// -------------------------------------------------------------------------

	const used = Number.isFinite(usage.used) ? Math.max(0, usage.used) : 0;
	// A budget of zero — or of nothing at all — is an empty ring, not a division.
	const max = Number.isFinite(usage.max) && usage.max > 0 ? usage.max : 0;
	const fraction = max > 0 ? Math.min(1, used / max) : 0;

	// `criticalAt` is floored at `warnAt` so a caller who swaps the two gets a ring
	// that still escalates in one direction instead of one band that can never win.
	const warn = fractionProp(warnAt, 0.75);
	const critical = Math.max(warn, fractionProp(criticalAt, 0.9));
	const band = fraction >= critical ? "critical" : fraction >= warn ? "warn" : "ok";

	const labelText = `${compact(used)} / ${compact(max)}`;
	// Over budget pins the meter at its maximum, which is what `aria-valuenow` is
	// allowed to say; the text beside it still reports the real figure.
	const valueNow = Math.round(Math.min(used, max));
	const valueMax = Math.round(max);
	const valueText = `${grouped(used)} of ${grouped(max)} tokens`;

	const rows = usage.breakdown ?? [];

	// -------------------------------------------------------------------------
	// Geometry
	// -------------------------------------------------------------------------

	const px = Number.isFinite(size) ? Math.max(8, size) : 28;
	// The stroke is centred on the radius, so it cannot be wider than the ring has
	// room for — past that the arc eats its own centre and the shape stops reading.
	const stroke = clamp(
		Number.isFinite(strokeWidth) ? strokeWidth : 3,
		0.5,
		Math.max(0.5, px / 2 - 0.5)
	);
	const centre = px / 2;
	const radius = Math.max(0.5, (px - stroke) / 2);
	const circumference = 2 * Math.PI * radius;

	// The ring is painted empty and its target written a frame later, so the sweep
	// runs from a value the browser has already put on screen. Everything the meter
	// *means* — its value, its text, its band — is derived above and needs no mount,
	// so a server render is exact and only the entrance waits for the client.
	const [filled, setFilled] = useState(false);
	const sweep = filled ? fraction : 0;
	const dashOffset = circumference * (1 - sweep);

	useIsomorphicLayoutEffect(() => {
		// Reduced motion wants the settled arc, not a fast one: write it in the same
		// breath so there is never a frame of empty ring to notice.
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setFilled(true);
			return;
		}

		// The mount effect still runs inside the frame that mounted the ring, so
		// setting the target here would land in the same paint as the empty arc and
		// the browser would have nothing to transition between. Two frames out is the
		// guarantee: the first callback can still belong to the mounting frame, the
		// second cannot, so the empty ring is on screen before the target is written.
		let second = 0;
		const first = requestAnimationFrame(() => {
			second = requestAnimationFrame(() => {
				setFilled(true);
			});
		});

		return () => {
			cancelAnimationFrame(first);
			cancelAnimationFrame(second);
		};
	}, []);

	// -------------------------------------------------------------------------
	// Breakdown popover
	// -------------------------------------------------------------------------

	const [open, setOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	// The open flag as the handlers read it, written in the same breath as the
	// state so a second dismissal in the same tick is already guarded — the
	// state itself is a render behind until React flushes.
	const openRef = useRef(false);

	// One place every dismissal funnels through, so the toggle, Escape and an
	// outside pointerdown all give exactly one `close` cue rather than each
	// wiring its own.
	const close = useCallback(() => {
		if (!openRef.current) return;
		openRef.current = false;
		setOpen(false);
		playCue("close");
	}, [playCue]);

	const toggle = useCallback(() => {
		if (!openRef.current) {
			openRef.current = true;
			setOpen(true);
			playCue("open");
			return;
		}
		close();
	}, [close, playCue]);

	// Taking expandability away takes the panel with it. Left open, it would keep
	// its window listeners with no trigger on screen, and turning expandability
	// back on would reopen a panel nobody asked to see again. Bookkeeping rather
	// than a dismissal, so it writes the flag directly and stays silent.
	useEffect(() => {
		if (!expandable) {
			openRef.current = false;
			setOpen(false);
		}
	}, [expandable]);

	// Escape and a click elsewhere both dismiss. Bound to the window rather than to
	// the panel so they work whether or not anything inside it holds focus; the
	// listeners exist only while the panel does.
	useEffect(() => {
		if (!open) return;

		const onKeydown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			close();
			// Focus goes back to what opened the panel, not to the top of the page.
			triggerRef.current?.focus();
		};
		const onPointerDown = (event: Event) => {
			const target = event.target as Node | null;
			if (target && rootRef.current?.contains(target)) return;
			close();
		};

		window.addEventListener("keydown", onKeydown);
		window.addEventListener("pointerdown", onPointerDown, true);
		return () => {
			window.removeEventListener("keydown", onKeydown);
			window.removeEventListener("pointerdown", onPointerDown, true);
		};
	}, [open, close]);

	// The anchor is read through a getter so the float re-measures the trigger on
	// every scroll and resize tick rather than holding a stale rect.
	// Identity-stable, so the float is never re-synced for the getter alone.
	const anchor = useCallback(
		(): FloatRect | null => triggerRef.current?.getBoundingClientRect() ?? null,
		[]
	);
	// In the DOM only while it is on screen, so the hook is handed `null` — and
	// does nothing at all — for as long as the panel is closed.
	const [panelEl, panelRef] = useElementRef<HTMLDivElement>();
	useFloat(panelEl, { anchor, placement: "bottom-end", offset: 8 });

	/*
	 * One `meter` for the pair: the arc says nothing out loud and the compact figure
	 * is a glance rather than a reading, so assistive tech is given the full count
	 * once through `aria-valuetext` and both halves are hidden behind it.
	 */
	const face = (
		<>
			<span
				className="ft-ctxring-meter inline-flex flex-none"
				role="meter"
				aria-label={label}
				aria-valuenow={valueNow}
				aria-valuemin={0}
				aria-valuemax={valueMax}
				aria-valuetext={valueText}
			>
				<svg
					className="ft-ctxring-ring"
					viewBox={`0 0 ${px} ${px}`}
					style={{ width: `${px}px`, height: `${px}px` }}
					aria-hidden="true"
				>
					<circle
						className="ft-ctxring-track"
						cx={centre}
						cy={centre}
						r={radius}
						fill="none"
						strokeWidth={stroke}
					/>
					<circle
						className={cn(
							"ft-ctxring-value",
							band === "ok" && "ft-status-pending",
							band === "warn" && "ft-status-running",
							band === "critical" && "ft-status-error"
						)}
						cx={centre}
						cy={centre}
						r={radius}
						fill="none"
						strokeWidth={stroke}
						strokeLinecap="round"
						strokeDasharray={circumference}
						strokeDashoffset={dashOffset}
						transform={`rotate(-90 ${centre} ${centre})`}
					/>
				</svg>
			</span>

			{showLabel && (
				<span className="ft-ctxring-label text-foreground/70 text-xs tabular-nums" aria-hidden="true">
					{labelText}
				</span>
			)}
		</>
	);

	return (
		<div
			ref={composedRootRef}
			className={cn("ft-ctxring inline-flex items-center gap-2", className)}
			data-band={band}
		>
			{expandable ? (
				/*
				 * An explicit `aria-label`, because a button flattens everything inside it
				 * to presentational: the `role="meter"` and its value below never reach
				 * assistive tech once they are nested here. The button's own name carries
				 * both the meter's name and its current reading instead.
				 */
				<button
					ref={triggerRef}
					type="button"
					className="ft-ctxring-trigger hover:bg-foreground/5 focus-visible:ring-ring -mx-1 -my-0.5 inline-flex items-center gap-2 rounded-md px-1 py-0.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
					aria-expanded={open}
					aria-controls={panelId}
					aria-label={`${label}, ${valueText}`}
					onClick={toggle}
				>
					{face}
				</button>
			) : (
				face
			)}

			{expandable && open && (
				/*
				 * Rendered only while it is on screen: a breakdown that lives in the DOM
				 * permanently is a hidden list every screen-reader element list has to
				 * step over. The anchor is read through a getter so the float re-measures
				 * the trigger on every scroll and resize tick rather than holding a stale
				 * rect.
				 */
				<div
					ref={panelRef}
					id={panelId}
					role="group"
					aria-label={`${label} breakdown`}
					className="ft-ctxring-panel z-50 rounded-lg border p-2 text-left text-xs shadow-lg"
				>
					{rows.length > 0 ? (
						<ul className="flex flex-col gap-1">
							{/*
								Keyed on the label *and* the index: a model happily reports two
								rows called "System prompt", and a key that is only the label
								would make the second one replace the first.
							*/}
							{rows.map((row, i) => (
								<li
									key={`${row.label}#${i}`}
									className="ft-ctxring-row flex items-baseline justify-between gap-4"
								>
									<span className="min-w-0 truncate">{row.label}</span>
									{/* Kept explicitly: the source markup leaves whitespace between
									    the two spans, and the row's spoken/copied text depends on it. */}{" "}
									<span className="ft-ctxring-row-value flex-none tabular-nums">
										{compact(row.tokens)}
									</span>
								</li>
							))}
						</ul>
					) : (
						<p className="ft-ctxring-empty italic">{NO_BREAKDOWN}</p>
					)}
				</div>
			)}
		</div>
	);
});

// ---- upstream stylesheet (context-ring.css), mounted once per document ----
const FANCY_UI_STYLES = `/* context-ring.css */
/*
 * Every colour is read at the point of use through two hooks: this ring's own
 * \`--ft-ctxring-*\`, then the \`--ft-status-*\` vocabulary the whole AI family
 * shares, then the literal. Setting either anywhere up the tree retints the
 * ring without having to win a specificity fight against these scoped rules,
 * and the shared one recolours every sibling component at once.
 */
.ft-ctxring-track {
	stroke: var(--ft-ctxring-track, color-mix(in oklab, currentColor 15%, transparent));
}

/*
 * The band is carried by the arc's length as much as by its hue — a quarter
 * ring and a nearly closed one are told apart without seeing colour at all,
 * and the figure beside it says the count in words either way.
 */
.ft-ctxring-value.ft-status-pending {
	stroke: var(
		--ft-ctxring-ok,
		var(--ft-status-pending, light-dark(oklch(0.5 0.02 260), oklch(0.72 0.02 260)))
	);
}

.ft-ctxring-value.ft-status-running {
	stroke: var(
		--ft-ctxring-warn,
		var(--ft-status-running, light-dark(oklch(0.5 0.18 265), oklch(0.72 0.15 265)))
	);
}

.ft-ctxring-value.ft-status-error {
	stroke: var(
		--ft-ctxring-critical,
		var(--ft-status-error, light-dark(oklch(0.5 0.19 25), oklch(0.7 0.18 25)))
	);
}

.ft-ctxring-panel {
	width: var(--ft-ctxring-panel-width, 14rem);
	max-width: calc(100vw - 1rem);
	background: var(--ft-ctxring-panel-bg, var(--color-popover, canvas));
	border-color: var(--ft-ctxring-panel-border, var(--color-border, currentColor));
	color: var(--ft-ctxring-panel-fg, var(--color-popover-foreground, canvastext));
}

.ft-ctxring-row-value {
	color: var(--ft-ctxring-row-value, color-mix(in oklab, currentColor 70%, transparent));
}

.ft-ctxring-empty {
	color: var(--ft-ctxring-row-value, color-mix(in oklab, currentColor 70%, transparent));
}

/*
 * Everything that moves lives behind the query, so reduced motion is not a
 * degraded variant to keep in sync: the arc is drawn at its final length, the
 * band change is instant, and the panel simply appears, already placed.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-ctxring-value {
		transition:
			stroke-dashoffset 600ms cubic-bezier(0.4, 0, 0.2, 1),
			stroke 300ms linear;
	}

	.ft-ctxring-panel {
		animation: ft-ctxring-in 140ms cubic-bezier(0.4, 0, 0.2, 1);
	}
}

@keyframes ft-ctxring-in {
	from {
		opacity: 0;
		transform: translateY(-3px);
	}
	to {
		opacity: 1;
		transform: none;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-context-ring-styles")) {
	const style = document.createElement("style");
	style.id = "ft-context-ring-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default ContextRing
