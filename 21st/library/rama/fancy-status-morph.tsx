"use client"

// StatusMorph — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, useState, type ReactElement, type ReactNode, forwardRef, type HTMLAttributes } from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"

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

// Renders children into a different place in the document (defaults to
// <body>) and takes them out again on unmount.
//
// The Svelte counterpart is an action that MOVES an already-rendered node;
// `createPortal` RENDERS INTO the target instead. Same resulting DOM, a
// different route — and two consequences worth stating out loud:
//
//   * There is no "portal before focus-trap" ordering hazard here. React
//     commits portalled children into the container before any effect runs
//     and populates refs before layout effects, so a node is always connected
//     by the time anything focuses it. The Svelte action had to be applied
//     first or `.focus()` was a silent no-op on a detached node.
//   * SYNTHETIC events still bubble through the React tree even though the
//     DOM node lives elsewhere, where a moved node's native events stop at
//     <body>. Inert in practice: `useDismissable` listens natively on
//     `document`, and no compound root that owns a portalled surface renders
//     handlers of its own.
//
// Usage:
//   <Portal><div>…</div></Portal>
//   <Portal target="#modal-root">…</Portal>
//   <Portal target={someElement}>…</Portal>


export interface PortalProps {
	/**
	 * Element, CSS selector, or undefined for `document.body`. A selector
	 * matching nothing falls back to `document.body`.
	 */
	target?: HTMLElement | string;
	/** Render children in place instead of portalling. */
	disabled?: boolean;
	children?: ReactNode;
}

/**
 * Resolves a portal target argument to an actual element.
 * Falls back to `document.body` when a string selector matches nothing.
 */
export function resolvePortalTarget(target?: HTMLElement | string): HTMLElement {
	if (target instanceof HTMLElement) {
		return target;
	}

	if (typeof target === "string") {
		const match = document.querySelector<HTMLElement>(target);
		if (match) {
			return match;
		}
	}

	return document.body;
}

/**
 * The mounted target, or `null` on the server and during the hydration
 * render.
 *
 * The gate is what makes a hydration mismatch structurally impossible: the
 * server emits nothing, the hydration render emits nothing, and the target is
 * only resolved once from a layout effect. It costs one extra client render
 * for a surface that is open during SSR — a case that does not occur, since
 * every portalled surface is gated on an `open` that starts false.
 *
 * Never a lazy `useState` initializer reading `document` (convention C-7).
 */
export function usePortalTarget(target?: HTMLElement | string): HTMLElement | null {
	const hydrated = useIsHydrated();
	const [container, setContainer] = useState<HTMLElement | null>(null);

	useIsomorphicLayoutEffect(() => {
		if (!hydrated) return;
		setContainer(resolvePortalTarget(target));
	}, [hydrated, target]);

	return hydrated ? container : null;
}

/**
 * Renders `children` into `target` for as long as it is mounted.
 *
 * SSR-safe: renders `null` on the server and during hydration, then portals.
 */
export function Portal({ target, disabled, children }: PortalProps): ReactElement | null {
	// Above the early returns, always — a conditional hook throws the first
	// time `disabled` flips (convention C-2).
	const container = usePortalTarget(target);

	if (disabled) return <>{children}</>;
	if (!container) return null;

	return createPortal(children, container);
}

/**
 * Optional tactile feedback via `navigator.vibrate` — a touch-only, opt-in
 * add-on (Pressable's `haptic` prop, StatusMorph's `haptic` prop). Nothing
 * here ever throws: the Vibration API is unsupported on most desktop
 * browsers and can be silently refused by a browser policy even where it
 * exists (Safari on iOS has never implemented it, for instance), and a
 * missing rumble is a non-event a user never notices — a thrown error
 * breaking the surrounding click handler very much would be.
 */

export const HAPTIC_PATTERNS = {
	light: 10,
	medium: 25,
	heavy: 50,
	success: [15, 60, 15],
	error: [60, 60, 60, 60, 60],
} as const;
export type HapticPattern = keyof typeof HAPTIC_PATTERNS;

/** Whether this environment can even attempt a vibration. Checked before
 * `vibrate()` calls into the API, and exported separately so a component
 * can skip attaching pointer-tracking work entirely when it never could
 * fire (e.g. gating a touch-only listener without needing to wait for a
 * failed call to find that out). */
export function canVibrate(): boolean {
	return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/** A named pattern resolves to its numeric/array value; a raw number or
 * array passes straight through. Array patterns are copied out of the
 * frozen `HAPTIC_PATTERNS` tuple so the caller (and `navigator.vibrate`,
 * which mutates nothing but shouldn't be handed a `readonly` array either)
 * never holds a reference into shared, `as const` state. */
function resolvePattern(pattern: HapticPattern | number | number[]): number | number[] {
	if (typeof pattern !== "string") return pattern;
	const value = HAPTIC_PATTERNS[pattern];
	return typeof value === "number" ? value : [...value];
}

/**
 * Fire a vibration pattern. Returns whether the browser accepted the
 * request (`navigator.vibrate`'s own return value) — `false` for
 * "unsupported", "not called from a user gesture", "the tab is
 * backgrounded", or any other reason the platform declines. Never throws:
 * some browsers throw rather than return `false` for a policy refusal, so
 * the whole thing is wrapped rather than trusting the spec's "just returns
 * a boolean" description. The `!== false` coerces `navigator.vibrate`'s
 * result rather than returning it verbatim: lib.dom types the method as
 * always returning `boolean`, but that is a type-level promise the DOM spec
 * does not actually keep — a user agent is free to return `undefined`, and
 * without the coercion this function's own `boolean` return type would be a
 * runtime lie for a caller that checks `=== false`.
 */
export function vibrate(pattern: HapticPattern | number | number[]): boolean {
	try {
		if (!canVibrate()) return false;
		return navigator.vibrate(resolvePattern(pattern)) !== false;
	} catch {
		return false;
	}
}

/** The four states StatusMorph can be in. */
export type StatusMorphState = "idle" | "loading" | "success" | "error";

const DEFAULT_LABELS = { loading: "Loading", success: "Done", error: "Failed" } as const;

interface BaseProps {
	/** Current state. The component only ever writes it back to `"idle"`
	 * itself, when `resetAfter` fires — every other write is the caller's,
	 * and is always honoured: StatusMorph never fights its owner. */
	state?: StatusMorphState;
	/** Called whenever StatusMorph itself writes `state` back to `"idle"`
	 * (the `resetAfter` timer). React has no two-way binding, so a caller
	 * that wants to observe/control the reset wires this into its own
	 * `state`. */
	onStateChange?: (state: StatusMorphState) => void;
	/** Milliseconds until an automatic reset to `"idle"` after `"success"` or
	 * `"error"`. `0` disables the timer entirely (manual reset only). Cleared
	 * whenever `state` changes again — internally or externally — or on
	 * unmount. */
	resetAfter?: number;
	/** Live-region text per state. Unset keys fall back to the defaults. */
	labels?: { loading?: string; success?: string; error?: string };
	/** `"current"` paints every glyph in `currentColor` (matches the
	 * surrounding text/button colour). `"semantic"` reads the AI-family
	 * `--ft-status-running/-done/-error` vocabulary instead — the ring track
	 * stays neutral in both. */
	tone?: "current" | "semantic";
	/** Best-effort tactile feedback (the `success`/`error` haptic patterns)
	 * on entering those states. Opt-in; silently a no-op wherever the
	 * Vibration API is unsupported or refused. */
	haptic?: boolean;
	/** Custom idle content, rendered in the same `calc(1em + 1px)` footprint
	 * instead of the default transparent scaffold — so swapping to it never
	 * shifts layout. */
	idle?: ReactNode;
	/** Additional CSS classes. */
	className?: string;
}

/**
 * Props for StatusMorph.
 */
export interface StatusMorphProps
	extends BaseProps,
		Omit<HTMLAttributes<HTMLSpanElement>, keyof BaseProps | "className"> {}

export const StatusMorph = forwardRef<HTMLSpanElement, StatusMorphProps>(function StatusMorph(
	{
		state = "idle",
		onStateChange,
		resetAfter = 1800,
		labels = {},
		tone = "current",
		haptic = false,
		idle,
		className,
		...restProps
	},
	ref
) {
	const resolvedLabels = { ...DEFAULT_LABELS, ...labels };

	const liveText =
		state === "loading"
			? resolvedLabels.loading
			: state === "success"
				? resolvedLabels.success
				: state === "error"
					? resolvedLabels.error
					: "";

	// The auto-reset timer for success/error → idle. Keyed on `state` (and
	// `resetAfter`), an effect already gives the exact "clear on any state
	// change" guarantee for free: React tears down the PREVIOUS run's cleanup
	// (which owns the pending `setTimeout`) before the effect body reruns for
	// a new value, so a caller flipping success → error mid-countdown cancels
	// the stale success→idle timer and starts a fresh error→idle one.
	const onStateChangeRef = useRef(onStateChange);
	onStateChangeRef.current = onStateChange;
	useEffect(() => {
		if ((state === "success" || state === "error") && resetAfter > 0) {
			const timer = setTimeout(() => {
				onStateChangeRef.current?.("idle");
			}, resetAfter);
			return () => clearTimeout(timer);
		}
	}, [state, resetAfter]);

	// Best-effort tactile feedback on entering success/error. `vibrate()` is
	// itself a no-op — returns false, never throws — on any environment
	// without a Vibration API or outside a user gesture, so this needs no
	// touch/pointer check of its own; see haptics.ts.
	//
	// `lastHapticState` (a ref, non-reactive) is what makes this fire on
	// TRANSITION into success/error rather than on every run where `haptic`
	// is true: without it, flipping `haptic` false→true while already
	// sitting in `state === "success"` would buzz again with nothing having
	// changed. Mounting straight into success/error is intentionally still a
	// "transition" here, from the effect's own first-run perspective.
	const lastHapticState = useRef<StatusMorphState | undefined>(undefined);
	useEffect(() => {
		const current = state;
		const changed = current !== lastHapticState.current;
		lastHapticState.current = current;
		if (!haptic || !changed) return;
		if (current === "success") vibrate("success");
		else if (current === "error") vibrate("error");
	}, [state, haptic]);

	return (
		<span
			ref={ref}
			className={cn("ft-statusmorph", className)}
			{...restProps}
			data-state={state}
			data-tone={tone}
		>
			{idle ? (
				<span className="ft-statusmorph-idle" aria-hidden="true">
					{idle}
				</span>
			) : null}
			<svg className="ft-statusmorph-svg" viewBox="0 0 24 24" aria-hidden="true" data-state={state}>
				<circle
					className="ft-statusmorph-track"
					cx="12"
					cy="12"
					r="10"
					pathLength="1"
					vectorEffect="non-scaling-stroke"
				/>
				<circle
					className="ft-statusmorph-arc"
					cx="12"
					cy="12"
					r="10"
					pathLength="1"
					vectorEffect="non-scaling-stroke"
				/>
				<path
					className="ft-statusmorph-check"
					d="M7 12.5l3.5 3.5L17 9"
					pathLength="1"
					vectorEffect="non-scaling-stroke"
				/>
				<path
					className="ft-statusmorph-cross-a"
					d="M8 8l8 8"
					pathLength="1"
					vectorEffect="non-scaling-stroke"
				/>
				<path
					className="ft-statusmorph-cross-b"
					d="M16 8l-8 8"
					pathLength="1"
					vectorEffect="non-scaling-stroke"
				/>
			</svg>
			{/*
				Mounted unconditionally from first render, not conditionally per
				state — a live region has to already exist before its content
				changes for assistive tech to reliably announce the change.
				Portalled to document.body so this text never joins a host
				element's accessible-name computation: rendered as a Button's
				iconStart, an un-portalled span here would make a <button>
				announce "Loading Save changes" instead of "Save changes",
				re-announced on every focus. role="status" stays static; only
				aria-live toggles polite↔assertive for the error case — a live
				aria-live swap is a more consistently supported AT pattern than
				a live role swap.
			*/}
			<Portal>
				<div role="status" aria-live={state === "error" ? "assertive" : "polite"} className="sr-only">
					{liveText}
				</div>
			</Portal>
		</span>
	);
});

StatusMorph.displayName = "StatusMorph";

// ---- upstream stylesheet (status-morph.css), mounted once per document ----
const FANCY_UI_STYLES = `/* status-morph.css */
.ft-statusmorph {
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: calc(1em + 1px);
	height: calc(1em + 1px);
	vertical-align: -0.125em;
}

.ft-statusmorph-idle,
.ft-statusmorph-svg {
	position: absolute;
	inset: 0;
	display: inline-flex;
	align-items: center;
	justify-content: center;
}

/*
 * \`calc(1em + 1px)\`, \`stroke-width: 2\`, and the \`color-mix(in oklab,
 * currentColor 30%, transparent)\` track tint all match \`.ft-btn-spinner\`'s
 * own values exactly (Button.svelte, read-only) — StatusMorph's loading
 * ring is meant to read as the same visual weight, just built from SVG
 * \`<circle>\`s instead of a CSS border so the ring can later morph into a
 * drawn check/cross via the same \`stroke-dasharray\`/\`stroke-dashoffset\`
 * coordinate system. Not pixel-identical, though: Button's border sits
 * flush with the box edge, while this ring is \`r="10"\` inside a 24-unit
 * viewBox — its outer diameter reads roughly 8% smaller.
 */
.ft-statusmorph-svg {
	width: calc(1em + 1px);
	height: calc(1em + 1px);
	fill: none;
	stroke: currentColor;
	stroke-width: 2;
	stroke-linecap: round;
	stroke-linejoin: round;
	vector-effect: non-scaling-stroke;
}

/*
 * All five shapes always exist in the DOM — this IS the CLS-free idle
 * answer: idle is simply every shape at opacity 0 (the default below,
 * unless a state-specific rule turns one on), the exact same 24×24
 * footprint as every other state, no special-casing needed for "don't
 * shift layout".
 */
.ft-statusmorph-track,
.ft-statusmorph-arc,
.ft-statusmorph-check,
.ft-statusmorph-cross-a,
.ft-statusmorph-cross-b {
	opacity: 0;
}
.ft-statusmorph-arc,
.ft-statusmorph-check {
	transform-box: fill-box;
	transform-origin: center;
}
.ft-statusmorph-check {
	transform: scale(1);
}

.ft-statusmorph-track {
	stroke-dasharray: 1;
	/* Neutral in both tones — matches \`.ft-btn-spinner\`'s own track
	   treatment, which never re-tints regardless of the spin state. */
	stroke: var(--ft-statusmorph-track, color-mix(in oklab, currentColor 30%, transparent));
}
.ft-statusmorph-arc {
	/* A quarter arc (dash 0.25, gap 0.75) for the loading spinner; closes to
	   a full solid ring (dasharray 1, same as the track) once success/error
	   is reached — the "ring close" the timing table below animates. */
	stroke-dasharray: 0.25 0.75;
}
svg[data-state="success"] .ft-statusmorph-track,
svg[data-state="success"] .ft-statusmorph-arc,
svg[data-state="error"] .ft-statusmorph-track,
svg[data-state="error"] .ft-statusmorph-arc,
svg[data-state="loading"] .ft-statusmorph-track,
svg[data-state="loading"] .ft-statusmorph-arc {
	opacity: 1;
}
svg[data-state="success"] .ft-statusmorph-arc,
svg[data-state="error"] .ft-statusmorph-arc {
	/* \`1 1\`, not the bare \`1\` the track uses statically: transitioning a
	   two-item dasharray (\`0.25 0.75\`, the loading state) to a one-item
	   list needs the UA to repeat the shorter list to match lengths before
	   interpolating, which not every engine does consistently. \`1 1\`
	   repeats to exactly what \`1\` already means, so nothing here changes
	   visually while every engine now has a same-length list to animate. */
	stroke-dasharray: 1 1;
}

/*
 * Check/cross draw via the classic pathLength-normalised dash trick: a
 * single dash exactly as long as the path (dasharray: 1) with dashoffset
 * toggling between 1 (shifted a full period — invisible) and 0 (fully
 * drawn). Opacity flips straight to 1 the instant a shape becomes relevant
 * (no transition declared for it) because the dash trick itself already
 * hides an undrawn path at any opacity — the reveal comes from dashoffset
 * animating, not from a separate fade.
 */
.ft-statusmorph-check,
.ft-statusmorph-cross-a,
.ft-statusmorph-cross-b {
	stroke-dasharray: 1;
	stroke-dashoffset: 1;
}
svg[data-state="success"] .ft-statusmorph-check {
	opacity: 1;
	stroke-dashoffset: 0;
}
svg[data-state="error"] .ft-statusmorph-cross-a,
svg[data-state="error"] .ft-statusmorph-cross-b {
	opacity: 1;
	stroke-dashoffset: 0;
}

/* tone="semantic" swaps the arc/check/cross colour resolution per state;
   the literal fallbacks are the exact AI-family --ft-status-* values
   (ToolCall, CopyButton, and 15 other sites read the same three). tone
   defaults to "current" (currentColor everywhere), so these rules only
   ever apply under [data-tone="semantic"]. */
.ft-statusmorph[data-tone="semantic"] svg[data-state="loading"] .ft-statusmorph-arc {
	stroke: var(
		--ft-statusmorph-loading,
		var(--ft-status-running, light-dark(oklch(0.5 0.18 265), oklch(0.72 0.15 265)))
	);
}
.ft-statusmorph[data-tone="semantic"] svg[data-state="success"] .ft-statusmorph-arc,
.ft-statusmorph[data-tone="semantic"] svg[data-state="success"] .ft-statusmorph-check {
	stroke: var(
		--ft-statusmorph-success,
		var(--ft-status-done, light-dark(oklch(0.5 0.14 145), oklch(0.72 0.15 145)))
	);
}
.ft-statusmorph[data-tone="semantic"] svg[data-state="error"] .ft-statusmorph-arc,
.ft-statusmorph[data-tone="semantic"] svg[data-state="error"] .ft-statusmorph-cross-a,
.ft-statusmorph[data-tone="semantic"] svg[data-state="error"] .ft-statusmorph-cross-b {
	stroke: var(
		--ft-statusmorph-error,
		var(--ft-status-error, light-dark(oklch(0.5 0.19 25), oklch(0.7 0.18 25)))
	);
}

/*
 * Idle content (when supplied) only shows in the idle state; the default
 * transparent SVG scaffold occupies the exact same footprint the rest of
 * the time, so swapping between the two never shifts layout.
 */
.ft-statusmorph-idle {
	opacity: 0;
}
.ft-statusmorph[data-state="idle"] .ft-statusmorph-idle {
	opacity: 1;
}

/*
 * Every transition/keyframe below lives inside no-preference — outside it,
 * the rules above already ARE the correct final glyph for the current
 * state (opacity, stroke-dasharray, stroke-dashoffset, colour), so reduced
 * motion shows it instantly with nothing further to override.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-statusmorph-track {
		/* An arrival (the ring becoming visible), so --ft-ease-out — the
		   arc below shares this same duration/easing for its own opacity so
		   track and arc fade in/out together instead of in two visible
		   pieces (the arc previously used --ft-ease-in, a departure curve,
		   for what is on the opacity axis an arrival either way). */
		transition: opacity var(--ft-duration-exit, 200ms)
			var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
	}
	.ft-statusmorph-arc {
		transition:
			stroke-dasharray var(--ft-duration-exit, 200ms)
				var(--ft-ease-in, cubic-bezier(0.7, 0, 0.84, 0)),
			opacity var(--ft-duration-exit, 200ms) var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
	}
	/* Kept spinning through success/error, not scoped to \`loading\` alone —
	   a closed ring rotating is visually identical to a static one, and
	   stopping the animation the instant \`data-state\` changes would make
	   \`transform\` snap back to \`none\` in the same frame the dasharray
	   starts closing, reading as a visible teleport-then-grow instead of a
	   continuous close. */
	svg[data-state="loading"] .ft-statusmorph-arc,
	svg[data-state="success"] .ft-statusmorph-arc,
	svg[data-state="error"] .ft-statusmorph-arc {
		animation: ft-statusmorph-spin 0.8s linear infinite;
	}

	/* The lead-in before the check starts drawing is --ft-duration-micro
	   (tokens.ts DURATIONS.micro), the rung that exists for exactly this:
	   a glyph-scale beat long enough to read as a beat and no longer. */
	.ft-statusmorph-check {
		transition: stroke-dashoffset var(--ft-duration-base, 300ms)
			var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1)) var(--ft-duration-micro, 80ms);
	}
	/* The one --ft-ease-overshoot consumer in the family: the check pops
	   past scale(1) and settles, layered on top of (not instead of) the
	   dashoffset draw above — both keyed to the same --ft-duration-micro
	   delay so the pop and the draw read as one gesture. */
	svg[data-state="success"] .ft-statusmorph-check {
		animation: ft-statusmorph-check-pop var(--ft-duration-base, 300ms)
			var(--ft-ease-overshoot, cubic-bezier(0.34, 1.56, 0.64, 1)) var(--ft-duration-micro, 80ms)
			both;
	}

	/* Same draw technique and easing as the check (an arrival, not a
	   departure), staggered one --ft-duration-micro apart so the X reads
	   as two strokes rather than one simultaneous flash. The second
	   stroke's delay is CALCULATED from the same token rather than
	   hardcoded at its default's 160ms: a theme that retunes the token
	   would otherwise start both strokes together at 160ms, or — past
	   that — draw the nominally second stroke first. No second token,
	   deliberately: R11 adds one rung, not two. The 160ms DURATIONS on
	   both lines stay off-scale (a stroke that takes --ft-duration-fast
	   reads slower than the beat between the two), as is the 0.8s spin
	   above: left as literals rather than forced onto a token that would
	   change their value. */
	.ft-statusmorph-cross-a {
		transition: stroke-dashoffset 160ms var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1))
			var(--ft-duration-micro, 80ms);
	}
	.ft-statusmorph-cross-b {
		transition: stroke-dashoffset 160ms var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1))
			calc(var(--ft-duration-micro, 80ms) * 2);
	}
	/* \`.ft-statusmorph\` here is a PORT-ADDED anchor (PORTING.md §Styling
	   rule 2). Every other selector in this file already carries an owned
	   \`.ft-statusmorph-*\` token; this one targets the bare \`<svg>\`, which
	   the Svelte compiler's scoping hash confined to this component but
	   plain global CSS would not — it would shake ANY consumer element
	   matching \`svg[data-state="error"]\`. The root class the component
	   already sets anchors it back. Specificity is inert here: nothing
	   else animates this element. */
	.ft-statusmorph svg[data-state="error"] {
		animation: ft-statusmorph-shake var(--ft-duration-base, 300ms)
			var(--ft-ease-inout, cubic-bezier(0.4, 0, 0.2, 1));
	}
}

@keyframes ft-statusmorph-spin {
	to {
		transform: rotate(360deg);
	}
}
@keyframes ft-statusmorph-check-pop {
	from {
		transform: scale(0.6);
	}
	to {
		transform: scale(1);
	}
}
@keyframes ft-statusmorph-shake {
	0%,
	100% {
		transform: translateX(0);
	}
	25% {
		transform: translateX(-2px);
	}
	75% {
		transform: translateX(2px);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-status-morph-styles")) {
	const style = document.createElement("style");
	style.id = "ft-status-morph-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default StatusMorph
