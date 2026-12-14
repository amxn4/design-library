"use client"

// InlineCitation — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useRef, type Ref, type RefCallback, useState, useInsertionEffect, useId, useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode, forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type FocusEvent, type MouseEvent } from "react"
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

function clamp(value: number, min: number, max: number): number {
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
		top: clamp(top, padding, viewport.height - float.height - padding),
		left: clamp(left, padding, viewport.width - float.width - padding),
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
 * A deliberately small markdown reader for chat / assistant message surfaces.
 *
 * It produces a token tree, never a string of HTML: the renderer walks the
 * tokens with plain Svelte markup, so anything that is not an explicitly
 * supported construct ends up as escaped text instead of live markup.
 *
 * Supported: paragraphs, ATX headings, fenced code, flat lists, blockquotes,
 * thematic breaks, pipe tables, and inline strong / em / del / code / link.
 * Everything else (nested lists, setext headings, images, raw HTML, autolinks,
 * footnotes) degrades to text rather than being parsed.
 *
 * Every entry point is total: it returns a value for any input, including
 * half-written markdown from a stream.
 *
 * The non-null assertions below are all of one kind: an index read inside a
 * loop already bounded by `i < lines.length` / `i < src.length`, or a capture
 * group of a regex whose match was checked truthy on the line above. Every
 * invariant is visible next to the assertion that relies on it.
 */

export type InlineToken =
	| { type: "text"; text: string }
	| { type: "code"; text: string }
	| { type: "strong" | "em" | "del"; children: InlineToken[] }
	| { type: "link"; href: string | null; children: InlineToken[] };

export type TableAlign = "left" | "center" | "right" | null;

export type BlockToken =
	| { type: "paragraph"; children: InlineToken[] }
	| { type: "heading"; depth: 1 | 2 | 3 | 4 | 5 | 6; children: InlineToken[] }
	| { type: "code"; lang: string; text: string }
	| { type: "list"; ordered: boolean; start: number; items: InlineToken[][] }
	| { type: "blockquote"; children: BlockToken[] }
	| { type: "table"; align: TableAlign[]; header: InlineToken[][]; rows: InlineToken[][][] }
	| { type: "hr" };

const ALLOWED_SCHEMES = new Set(["http", "https", "mailto"]);
const ESCAPABLE = "\\`*_{}[]()#+-.!>~|";
const MAX_INLINE_DEPTH = 12;
const MAX_BLOCK_DEPTH = 8;
// Scan bounds. Without them a crafted run of openers ("[[[[…]", "[a](" repeated)
// makes every bracket re-scan to end-of-input — quadratic on a parser that chat
// surfaces re-run on every streamed token. 999 is CommonMark's own label limit.
const MAX_LINK_LABEL = 999;
const MAX_LINK_DEST = 2048;
const MAX_INPUT = 100_000;

const RE_HR = /^ {0,3}-{3,}[ \t]*$/;
const RE_HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const RE_QUOTE = /^ {0,3}>/;
const RE_QUOTE_STRIP = /^ {0,3}> ?/;
const RE_BULLET = /^ {0,3}([-*])(?:[ \t]+(.*))?$/;
const RE_ORDERED = /^ {0,3}(\d{1,9})[.)](?:[ \t]+(.*))?$/;
const RE_ALIGN_CELL = /^:?-+:?$/;

/**
 * Strips an ATX closing hash sequence ("## title ##" → "title") in linear time.
 * A regex here backtracks quadratically on crafted space/hash runs, which
 * matters because chat surfaces re-parse on every streamed token.
 */
function stripClosingHashes(raw: string): string {
	const content = raw.trimEnd();
	let end = content.length;
	while (end > 0 && content[end - 1] === "#") end--;
	if (end === content.length) return content;
	if (end === 0) return "";
	const before = content[end - 1];
	if (before === " " || before === "\t") return content.slice(0, end).trimEnd();
	return content;
}

/**
 * Returns a URL safe to put in an `href`, or `null` when the scheme is not one
 * we are willing to link to. Entities are never decoded first — a browser
 * decodes them after the attribute is set, so decoding here would let
 * `&#106;avascript:` through a check that the raw string fails.
 */
export function sanitizeHref(raw: string): string | null {
	if (typeof raw !== "string") return null;
	// A scheme can hide behind characters the URL parser ignores
	// ("java\nscript:"), so they go before the scheme is read.
	const cleaned = raw.replace(/^[\u0000-\u0020]+/, "").replace(/[\u0000-\u001F\u007F]/g, "");
	if (cleaned === "") return null;
	const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(cleaned);
	if (scheme && !ALLOWED_SCHEMES.has(scheme[1]!.toLowerCase())) return null;
	return cleaned;
}

/* -------------------------------------------------------------------------- */
/* Inline                                                                     */
/* -------------------------------------------------------------------------- */

export function parseInline(src: string): InlineToken[] {
	return parseInlineAt(typeof src === "string" ? src : "", 0, false);
}

/**
 * `inLink` is true while parsing a link's own label. CommonMark forbids a link
 * inside a link, and so does the DOM: nested `<a>` elements are repaired by the
 * HTML parser, so SSR markup and the client's hydration tree would disagree.
 */
function parseInlineAt(src: string, depth: number, inLink: boolean): InlineToken[] {
	if (src === "") return [];
	if (depth > MAX_INLINE_DEPTH) return [{ type: "text", text: src }];

	const out: InlineToken[] = [];
	let buf = "";
	let i = 0;

	// Monotonic caches of the next "]" / ")" at/after the cursor (-1 = none
	// ahead, -2 = not looked yet). A link can only succeed past a "]" AND a ")",
	// so floods of bare "[" or "[a](" cost one forward scan total instead of one
	// full label/destination scan per opener.
	let nextClose = -2;
	let nextParen = -2;
	function hasCloseAhead(from: number): boolean {
		if (nextClose === -1) return false;
		if (nextClose < from) nextClose = src.indexOf("]", from);
		return nextClose !== -1;
	}
	function hasParenAhead(from: number): boolean {
		if (nextParen === -1) return false;
		if (nextParen < from) nextParen = src.indexOf(")", from);
		return nextParen !== -1;
	}
	// Backtick run lengths that already failed to find a closer (see "`" branch).
	let failedSpanRuns: Set<number> | null = null;
	// End of the "*" run the cursor is currently inside. A run that opens no
	// emphasis is walked one character at a time, and counting the rest of the run
	// again at each step is quadratic — an 80k run of asterisks would stall the
	// thread. The cursor only moves forward, so one forward scan per run is enough.
	let starRunEnd = -1;
	function starRun(from: number): number {
		if (from >= starRunEnd) {
			let end = from;
			while (src[end] === "*") end++;
			starRunEnd = end;
		}
		return starRunEnd - from;
	}

	function flush() {
		if (buf !== "") {
			out.push({ type: "text", text: buf });
			buf = "";
		}
	}

	while (i < src.length) {
		const c = src[i];

		if (c === "\\" && i + 1 < src.length && ESCAPABLE.includes(src[i + 1]!)) {
			buf += src[i + 1];
			i += 2;
			continue;
		}

		if (c === "`") {
			let runEnd = i + 1;
			while (runEnd < src.length && src[runEnd] === "`") runEnd++;
			const runLen = runEnd - i;
			// A span can only open on a full backtick run, and a run length that
			// found no closer once will never find one later — so a failed run is
			// consumed whole and its length remembered, keeping bare-run floods
			// linear instead of one full rescan per backtick.
			if (!failedSpanRuns?.has(runLen)) {
				const span = matchCodeSpan(src, i);
				if (span) {
					flush();
					out.push({ type: "code", text: span.text });
					i = span.end;
					continue;
				}
				(failedSpanRuns ??= new Set()).add(runLen);
			}
			buf += src.slice(i, runEnd);
			i = runEnd;
			continue;
		}

		// Images are out of scope: keep the alt text, drop the reference.
		if (c === "!" && src[i + 1] === "[" && hasCloseAhead(i + 1) && hasParenAhead(i + 1)) {
			const image = matchLink(src, i + 1);
			if (image) {
				flush();
				out.push(...parseInlineAt(image.label, depth + 1, inLink));
				i = image.end;
				continue;
			}
		}

		// Inside a label the "[" falls through to text, which degrades the inner
		// link to its literal source rather than nesting an anchor.
		if (c === "[" && !inLink && hasCloseAhead(i) && hasParenAhead(i)) {
			const link = matchLink(src, i);
			if (link) {
				flush();
				out.push({
					type: "link",
					href: sanitizeHref(link.dest),
					children: parseInlineAt(link.label, depth + 1, true),
				});
				i = link.end;
				continue;
			}
		}

		if (c === "*") {
			const emphasis = matchEmphasis(src, i, starRun(i));
			if (emphasis) {
				flush();
				out.push({
					type: emphasis.strong ? "strong" : "em",
					children: parseInlineAt(emphasis.inner, depth + 1, inLink),
				});
				i = emphasis.end;
				continue;
			}
		}

		if (c === "~" && src[i + 1] === "~") {
			const close = findCloser(src, i + 2, "~~");
			if (close > i + 2) {
				flush();
				out.push({
					type: "del",
					children: parseInlineAt(src.slice(i + 2, close), depth + 1, inLink),
				});
				i = close + 2;
				continue;
			}
		}

		buf += c;
		i++;
	}

	flush();
	return out;
}

/** Length of the run of `ch` starting at `i`. */
function countRun(src: string, i: number, ch: string): number {
	let run = 0;
	while (src[i + run] === ch) run++;
	return run;
}

/** Index of the next `delim` at this nesting level, or -1. */
function findCloser(src: string, from: number, delim: string): number {
	let i = from;
	while (i < src.length) {
		const c = src[i];
		if (c === "\\") {
			i += 2;
			continue;
		}
		if (c === "`") {
			const span = matchCodeSpan(src, i);
			if (span) {
				i = span.end;
				continue;
			}
		}
		if (src.startsWith(delim, i)) return i;
		i++;
	}
	return -1;
}

function matchCodeSpan(src: string, i: number): { text: string; end: number } | null {
	let run = 0;
	while (src[i + run] === "`") run++;
	const open = i + run;
	let j = open;
	while (j < src.length) {
		if (src[j] !== "`") {
			j++;
			continue;
		}
		let close = 0;
		while (src[j + close] === "`") close++;
		if (close === run) return { text: normalizeCodeSpan(src.slice(open, j)), end: j + close };
		j += close;
	}
	return null;
}

function normalizeCodeSpan(raw: string): string {
	const text = raw.replace(/\r?\n/g, " ");
	if (text.length > 2 && text.startsWith(" ") && text.endsWith(" ") && text.trim() !== "") {
		return text.slice(1, -1);
	}
	return text;
}

function matchEmphasis(
	src: string,
	i: number,
	// Length of the "*" run starting at `i`. The caller already knows it while
	// walking a run, and recounting it here is what makes a long run quadratic.
	run = countRun(src, i, "*")
): { strong: boolean; inner: string; end: number } | null {
	if (run >= 3) {
		const close = findCloser(src, i + 3, "***");
		// Re-wrapping in single markers lets the recursive pass build em-in-strong.
		if (close > i + 3) {
			return { strong: true, inner: `*${src.slice(i + 3, close)}*`, end: close + 3 };
		}
	}
	if (run >= 2) {
		const close = findCloser(src, i + 2, "**");
		if (close > i + 2) return { strong: true, inner: src.slice(i + 2, close), end: close + 2 };
	}
	const close = findCloser(src, i + 1, "*");
	if (close > i + 1) return { strong: false, inner: src.slice(i + 1, close), end: close + 1 };
	return null;
}

function matchLink(src: string, i: number): { label: string; dest: string; end: number } | null {
	if (src[i] !== "[") return null;

	let bracket = 0;
	let j = i;
	let labelEnd = -1;
	while (j < src.length) {
		if (j - i > MAX_LINK_LABEL) return null;
		const c = src[j];
		if (c === "\\") {
			j += 2;
			continue;
		}
		if (c === "`") {
			const span = matchCodeSpan(src, j);
			if (span) {
				j = span.end;
				continue;
			}
		}
		if (c === "[") bracket++;
		else if (c === "]") {
			bracket--;
			if (bracket === 0) {
				labelEnd = j;
				break;
			}
		}
		j++;
	}
	if (labelEnd < 0 || src[labelEnd + 1] !== "(") return null;

	let k = labelEnd + 2;
	let paren = 1;
	let dest = "";
	while (k < src.length) {
		if (dest.length > MAX_LINK_DEST) return null;
		const c = src[k];
		if (c === "\n") return null;
		if (c === "\\" && k + 1 < src.length) {
			dest += src[k + 1];
			k += 2;
			continue;
		}
		if (c === "(") paren++;
		else if (c === ")") {
			paren--;
			if (paren === 0) break;
		}
		dest += c;
		k++;
	}
	if (paren !== 0) return null;

	return { label: src.slice(i + 1, labelEnd), dest: stripDestination(dest), end: k + 1 };
}

/** `url "title"` and `<url>` both reduce to the bare destination. */
function stripDestination(dest: string): string {
	const trimmed = dest.trim();
	const space = trimmed.search(/\s/);
	const url = space === -1 ? trimmed : trimmed.slice(0, space);
	if (url.length > 1 && url.startsWith("<") && url.endsWith(">")) return url.slice(1, -1);
	return url;
}

/* -------------------------------------------------------------------------- */
/* Blocks                                                                     */
/* -------------------------------------------------------------------------- */

export function parseMarkdown(src: string): BlockToken[] {
	if (typeof src !== "string" || src === "") return [];
	// Belt-and-braces bound for adversarial vectors nobody has found yet: a chat
	// message beyond this size is truncated rather than allowed to own the main
	// thread. Consumers with genuinely huge documents should chunk upstream.
	const bounded = src.length > MAX_INPUT ? src.slice(0, MAX_INPUT) : src;
	return parseBlocks(bounded.split(/\r\n|\r|\n/), 0);
}

function parseBlocks(lines: string[], depth: number): BlockToken[] {
	const out: BlockToken[] = [];
	if (depth > MAX_BLOCK_DEPTH) {
		const text = lines.join("\n").trim();
		if (text !== "") out.push({ type: "paragraph", children: parseInline(text) });
		return out;
	}

	let i = 0;
	while (i < lines.length) {
		const line = lines[i]!;

		if (line.trim() === "") {
			i++;
			continue;
		}

		const fence = matchFence(line);
		if (fence) {
			const body: string[] = [];
			i++;
			// An unterminated fence stays open — the common case mid-stream.
			while (i < lines.length && !isFenceClose(lines[i]!, fence.width)) {
				body.push(lines[i]!);
				i++;
			}
			if (i < lines.length) i++;
			out.push({ type: "code", lang: fence.lang, text: body.join("\n") });
			continue;
		}

		if (RE_HR.test(line)) {
			out.push({ type: "hr" });
			i++;
			continue;
		}

		const heading = RE_HEADING.exec(line);
		if (heading) {
			const content = stripClosingHashes(heading[2] ?? "");
			out.push({
				type: "heading",
				depth: heading[1]!.length as 1 | 2 | 3 | 4 | 5 | 6,
				children: parseInline(content),
			});
			i++;
			continue;
		}

		if (RE_QUOTE.test(line)) {
			const inner: string[] = [];
			while (i < lines.length && RE_QUOTE.test(lines[i]!)) {
				inner.push(lines[i]!.replace(RE_QUOTE_STRIP, ""));
				i++;
			}
			out.push({ type: "blockquote", children: parseBlocks(inner, depth + 1) });
			continue;
		}

		const table = matchTable(lines, i);
		if (table) {
			out.push(table.token);
			i = table.end;
			continue;
		}

		const list = matchList(lines, i);
		if (list) {
			out.push(list.token);
			i = list.end;
			continue;
		}

		const parts = [line.trim()];
		i++;
		while (i < lines.length && lines[i]!.trim() !== "" && !startsBlock(lines, i)) {
			parts.push(lines[i]!.trim());
			i++;
		}
		out.push({ type: "paragraph", children: parseInline(parts.join("\n")) });
	}

	return out;
}

function startsBlock(lines: string[], i: number): boolean {
	const line = lines[i]!;
	return (
		matchFence(line) !== null ||
		RE_HR.test(line) ||
		RE_HEADING.test(line) ||
		RE_QUOTE.test(line) ||
		matchListItem(line) !== null ||
		isTableStart(lines, i)
	);
}

function matchFence(line: string): { width: number; lang: string } | null {
	const m = /^ {0,3}(`{3,})(.*)$/.exec(line);
	// A backtick in the info string means this is not a fence at all.
	if (!m || m[2]!.includes("`")) return null;
	const lang = (m[2]!.trim().split(/\s+/)[0] ?? "").replace(/[^a-zA-Z0-9_+#.-]/g, "").slice(0, 32);
	return { width: m[1]!.length, lang };
}

function isFenceClose(line: string, width: number): boolean {
	const m = /^ {0,3}(`{3,})[ \t]*$/.exec(line);
	return m !== null && m[1]!.length >= width;
}

function matchListItem(line: string): { ordered: boolean; start: number; content: string } | null {
	if (RE_HR.test(line)) return null;
	const bullet = RE_BULLET.exec(line);
	if (bullet) return { ordered: false, start: 1, content: bullet[2] ?? "" };
	const ordered = RE_ORDERED.exec(line);
	if (ordered) {
		return { ordered: true, start: Number.parseInt(ordered[1]!, 10), content: ordered[2] ?? "" };
	}
	return null;
}

function matchList(lines: string[], from: number): { token: BlockToken; end: number } | null {
	const first = matchListItem(lines[from]!);
	if (!first) return null;

	const ordered = first.ordered;
	const items: InlineToken[][] = [];
	let raw = [first.content];
	let i = from + 1;

	while (i < lines.length) {
		const line = lines[i]!;

		if (line.trim() === "") {
			const next = i + 1 < lines.length ? matchListItem(lines[i + 1]!) : null;
			if (next && next.ordered === ordered) {
				i++;
				continue;
			}
			break;
		}

		// Deeper indentation is not a level of its own here: an item is an item.
		const item = matchListItem(line);
		if (item) {
			if (item.ordered !== ordered) break;
			items.push(parseInline(raw.join("\n")));
			raw = [item.content];
			i++;
			continue;
		}

		if (startsBlock(lines, i)) break;
		raw.push(line.trim());
		i++;
	}

	items.push(parseInline(raw.join("\n")));
	return { token: { type: "list", ordered, start: first.start, items }, end: i };
}

function parseAlignRow(line: string | undefined): TableAlign[] | null {
	if (line === undefined || !line.includes("|") || !line.includes("-")) return null;
	const cells = splitTableRow(line);
	const align: TableAlign[] = [];
	for (const cell of cells) {
		if (!RE_ALIGN_CELL.test(cell)) return null;
		const left = cell.startsWith(":");
		const right = cell.endsWith(":");
		align.push(left && right ? "center" : right ? "right" : left ? "left" : null);
	}
	return align.length > 0 ? align : null;
}

function isTableStart(lines: string[], i: number): boolean {
	const line = lines[i]!;
	if (!line.includes("|")) return false;
	const align = parseAlignRow(lines[i + 1]);
	return align !== null && splitTableRow(line).length === align.length;
}

function matchTable(lines: string[], from: number): { token: BlockToken; end: number } | null {
	if (!isTableStart(lines, from)) return null;

	const align = parseAlignRow(lines[from + 1]) as TableAlign[];
	const header = splitTableRow(lines[from]!).map((cell) => parseInline(cell));
	const rows: InlineToken[][][] = [];
	let i = from + 2;

	while (i < lines.length) {
		const line = lines[i]!;
		if (line.trim() === "" || !line.includes("|")) break;
		if (matchFence(line) || RE_HEADING.test(line) || RE_QUOTE.test(line)) break;
		const cells = splitTableRow(line);
		rows.push(align.map((_, c) => parseInline(cells[c] ?? "")));
		i++;
	}

	return { token: { type: "table", align, header, rows }, end: i };
}

function splitTableRow(line: string): string[] {
	let s = line.trim();
	if (s.startsWith("|")) s = s.slice(1);
	if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);

	const cells: string[] = [];
	let cell = "";
	for (let i = 0; i < s.length; i++) {
		const c = s[i];
		if (c === "\\" && s[i + 1] === "|") {
			cell += "|";
			i++;
			continue;
		}
		if (c === "|") {
			cells.push(cell.trim());
			cell = "";
			continue;
		}
		cell += c;
	}
	cells.push(cell.trim());
	return cells;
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
 * The two scraps of text that identify a cited document on screen: the host it
 * came from, and the single character that stands in for a favicon.
 *
 * Loading a real favicon would mean a request to the cited site from every
 * reader's browser, which is a tracking beacon nobody asked for and a broken
 * image the moment the site is gone. A letter drawn from the host says the same
 * thing, costs nothing, and cannot fail.
 *
 * Every citation surface — source cards, the collapsed sources pill, search
 * result rows — reads hosts through here, so a `www.` is stripped and a
 * scheme-less fixture is parsed the same way everywhere. Internal: not exported
 * from the package.
 */

/**
 * The host of a URL with any `www.` prefix removed, or an empty string when
 * there is no host to show.
 *
 * `new URL` is the parser of record; the regex behind it only exists for the
 * protocol-relative and scheme-less strings it rejects (`//docs.example.dev/x`,
 * `docs.example.dev/x`), which turn up constantly in hand-written fixtures and
 * in model output.
 *
 * `undefined` is accepted rather than merely typed away: the data reaching these
 * components comes off the wire, where an optional field is a real possibility
 * whatever the interface says.
 */
export function hostOf(url: string | undefined): string {
	if (typeof url !== "string" || url === "") return "";

	try {
		return stripWww(new URL(url).hostname);
	} catch {
		const match = /^(?:[a-z][a-z0-9+.-]*:)?(?:\/\/)?([^/?#\s]+)/i.exec(url);
		if (!match) return "";
		// Whatever is left has to look like a host, or we are just echoing the
		// path of a relative link back at the reader. Group 1 exists: `match`
		// was checked truthy on the line above and the pattern has one group.
		const host = match[1]!.split("@").pop() as string;
		return host.includes(".") ? stripWww(host) : "";
	}
}

/**
 * The character in a monogram circle: the first letter or digit of the text,
 * upper-cased, falling back to a question mark so the circle is never empty.
 *
 * First letter or digit rather than first character, because a title that opens
 * with a quote or a bullet would otherwise put punctuation in the circle. The
 * `u` flag is what keeps a character outside the BMP whole instead of matching
 * half a surrogate pair.
 */
export function monogram(text: string | undefined): string {
	const match = /[\p{L}\p{N}]/u.exec(text ?? "");
	const upper = (match?.[0] ?? "?").toUpperCase();
	// A few letters upper-case into more than one character — "ß" becomes "SS" —
	// and this has one glyph's worth of room. The original stands in those cases:
	// a lone "ß" reads better than half of "SS".
	return [...upper].length > 1 ? (match?.[0] ?? "?") : upper;
}

function stripWww(host: string): string {
	return host.replace(/^www\./i, "");
}

/**
 * Props for SourceCard
 */
export interface SourceCardProps {
	/** The document being cited. Only `title` is ever guaranteed to render. */
	source: SourceData;
	/** Replaces the monogram: a favicon you host, a logo, an icon. */
	icon?: ReactNode;
	/**
	 * Renders the plain, non-anchor shape even when the source has a url. For a
	 * card embedded in a surface — a tooltip preview — that cannot host a link
	 * reachable by keyboard.
	 */
	interactive?: boolean;
	/** Additional CSS classes */
	className?: string;
}

/**
 * A model-provided url made safe for an anchor's `href`, or `null` when it
 * must not render as a link at all: a disallowed scheme is rejected outright
 * by the shared markdown-link sanitizer, and a scheme-less host is promoted
 * to `https://` first. A genuine relative path ("/local/guide") has nowhere
 * else to resolve against and is left alone.
 */
function SourceCardResolveHref(raw: string): string | null {
	if (raw === "") return null;
	const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//");
	const host = raw.split(/[/?#]/, 1)[0] as string;
	const looksHostLike = !hasScheme && !raw.startsWith("/") && host.includes(".");
	return sanitizeHref(looksHostLike ? `https://${raw}` : raw);
}

/** One citation: monogram, title, host, and the line worth reading. */
export function SourceCard({ source, icon, interactive = true, className }: SourceCardProps) {
	// An explicit `domain` always wins — a caller who says "the standards body"
	// means that, not `www.w3.org`.
	const domain = source.domain || hostOf(source.url);
	// The host names the place, so it is what the circle stands for; a source
	// with no parsable host falls back to its own title.
	const mark = monogram(domain || source.title);
	// A citation with nowhere to go is still worth showing — it just must not
	// pretend to be a link. A model-provided url also has to clear the same
	// scheme check every link in this family runs through, and a bare host
	// ("docs.example.dev/guide") has to become absolute before it goes in an
	// `href`, or the browser resolves it against this app's own origin instead
	// of the cited site.
	const href = interactive && typeof source.url === "string" ? (SourceCardResolveHref(source.url) ?? "") : "";

	const body = (
		<>
			<span className="ft-source-mark flex-none" aria-hidden="true">
				{/*
					Truthiness, not nullishness: the Svelte source branches on
					`{#if icon}`, so a caller writing `icon={cond && <Logo />}`
					with a false `cond` gets the monogram back rather than an
					empty circle.
				*/}
				{icon || mark}
			</span>

			<span className="flex min-w-0 flex-col gap-0.5">
				<span className="ft-source-title text-foreground text-xs leading-snug font-medium">
					{source.title}
				</span>
				{domain && (
					<span className="ft-source-domain text-muted-foreground text-[0.6875rem] leading-none">
						{domain}
					</span>
				)}
				{source.snippet && (
					<span className="ft-source-snippet text-muted-foreground mt-0.5 text-[0.6875rem] leading-snug">
						{source.snippet}
					</span>
				)}
			</span>
		</>
	);

	if (href) {
		return (
			// `nofollow ugc` because a model chose this link, not the author of the
			// page it sits on; `noopener noreferrer` because the tab it opens has no
			// business reaching back into the app or announcing where the reader
			// came from.
			<a
				href={href}
				target="_blank"
				rel="noopener noreferrer nofollow ugc"
				className={cn("ft-source-card ft-source-linked", className)}
			>
				{body}
			</a>
		);
	}

	return <div className={cn("ft-source-card", className)}>{body}</div>;
}

/**
 * Props for InlineCitation
 */
export interface InlineCitationProps extends Omit<
	AnchorHTMLAttributes<HTMLElement>,
	"className" | "href" | "children"
> {
	/** The document being cited. Its title, domain and snippet fill the preview. */
	source: SourceData;
	/** The reference number shown in the marker, e.g. `3` renders `[3]` */
	index: number;
	/** Link target. Defaults to `source.url`; pass `""` to render an unlinked marker. */
	href?: string;
	/** Replaces the default preview card body. Receives the source. */
	preview?: (source: SourceData) => ReactNode;
	/** Called each time the preview is shown, once per appearance */
	onOpen?: () => void;
	/** Additional CSS classes */
	className?: string;
}

/**
 * A model-provided url made safe for an anchor's `href`, or `""` when the
 * marker must not render as a link at all. The same normalisation the other
 * source surfaces in this package run (`SourceCard`, `WebSearch`): a
 * disallowed scheme is rejected outright by the shared markdown-link
 * sanitizer, and a scheme-less host is promoted to `https://` first — left
 * alone, an `href` of "docs.example.dev/guide" resolves against the app's own
 * origin and lands on a page that was never there. A genuine relative path
 * ("/local/guide") has nowhere else to resolve against and is left alone.
 */
function resolveHref(raw: string): string {
	if (raw === "") return "";
	const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//");
	const host = raw.split(/[/?#]/, 1)[0] ?? "";
	const looksHostLike = !hasScheme && !raw.startsWith("/") && host.includes(".");
	return sanitizeHref(looksHostLike ? `https://${raw}` : raw) ?? "";
}

/** How long the pointer must rest on the marker before the card appears. */
const OPEN_DELAY_MS = 150;
/** How long the card survives after the pointer leaves, so it can be walked into. */
const CLOSE_GRACE_MS = 250;

/**
 * InlineCitation
 */
export const InlineCitation = forwardRef<HTMLElement, InlineCitationProps>(function InlineCitation(
	{
		source,
		index,
		href,
		preview,
		onOpen,
		className,
		onMouseEnter,
		onMouseLeave,
		onFocus,
		onBlur,
		onClick,
		...rest
	},
	forwardedRef
) {
	const uid = useFancyId();
	const previewId = `${uid}-preview`;

	// An explicit `""` is the opt-out, which is why this is `??` and not `||`:
	// only an omitted prop falls through to the source's own URL. Whatever it
	// ends up being clears the same scheme check every link in this family runs
	// through, since a url on a source is as model-supplied as the prose around it.
	const resolvedHref = resolveHref(href ?? source.url ?? "");
	const isLink = resolvedHref !== "";

	const [open, setOpen] = useState(false);
	// The synchronous mirror of `open`. The Svelte source reads and writes its
	// `$state` in the same breath as the timer bookkeeping; a React handler
	// closes over its render's `open` instead, and a stale read there is a second
	// `onOpen` for a card that never left the screen.
	const openRef = useRef(false);
	// Plain refs: the timers must not wake anything that writes them.
	const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	const emitOpen = useEventCallback(onOpen);

	const cancelOpen = useCallback(() => {
		if (openTimer.current === undefined) return;
		clearTimeout(openTimer.current);
		openTimer.current = undefined;
	}, []);

	const cancelClose = useCallback(() => {
		if (closeTimer.current === undefined) return;
		clearTimeout(closeTimer.current);
		closeTimer.current = undefined;
	}, []);

	const show = useCallback(() => {
		cancelOpen();
		cancelClose();
		// `onOpen` reports appearances, not intentions: a card already on screen
		// has nothing new to announce.
		if (openRef.current) return;
		openRef.current = true;
		setOpen(true);
		emitOpen();
	}, [cancelOpen, cancelClose, emitOpen]);

	const hide = useCallback(() => {
		cancelOpen();
		cancelClose();
		openRef.current = false;
		setOpen(false);
	}, [cancelOpen, cancelClose]);

	const scheduleShow = useCallback(() => {
		// A pointer that comes back during the grace window keeps the card it
		// already has rather than starting the open delay over.
		cancelClose();
		if (openRef.current || openTimer.current !== undefined) return;
		openTimer.current = setTimeout(() => {
			openTimer.current = undefined;
			show();
		}, OPEN_DELAY_MS);
	}, [cancelClose, show]);

	const scheduleHide = useCallback(() => {
		cancelOpen();
		if (!openRef.current || closeTimer.current !== undefined) return;
		closeTimer.current = setTimeout(() => {
			closeTimer.current = undefined;
			hide();
		}, CLOSE_GRACE_MS);
	}, [cancelOpen, hide]);

	// Escape is bound to the window rather than the marker so it also dismisses a
	// card that was opened by hover, when nothing on the page holds focus.
	useEffect(() => {
		if (!open) return;
		const onKeydown = (event: KeyboardEvent) => {
			if (event.key === "Escape") hide();
		};
		window.addEventListener("keydown", onKeydown);
		return () => window.removeEventListener("keydown", onKeydown);
	}, [open, hide]);

	// Reads nothing, so it runs once and its teardown is the unmount cleanup.
	useEffect(
		() => () => {
			cancelOpen();
			cancelClose();
		},
		[cancelOpen, cancelClose]
	);

	// The marker element, both for the caller's ref and for the float's anchor.
	const [markerEl, markerRef] = useElementRef<HTMLElement>();
	const composedMarkerRef = useComposedRefs<HTMLElement>(forwardedRef, markerRef);
	const markerLive = useLiveRef(markerEl);

	// The anchor is read through a getter so the float re-measures the marker on
	// every scroll and resize tick instead of holding a stale element rect.
	const anchor = useCallback(
		(): FloatRect | null => markerLive.current?.getBoundingClientRect() ?? null,
		[markerLive]
	);
	// In the DOM only while it is on screen, so the hook is handed `null` — and
	// does nothing at all — for as long as the card is closed.
	const [previewEl, previewRef] = useElementRef<HTMLSpanElement>();
	useFloat(previewEl, { anchor, placement: "top", offset: 8 });

	// The superscript is done in the colocated stylesheet rather than with
	// utilities: its font size, line height and lift are one setting, and
	// splitting them across two files is how a marker ends up taller than the
	// line it sits on.
	const markerClass = cn(
		"ft-citation-marker inline-flex cursor-pointer items-center rounded px-[0.2em] font-medium tabular-nums no-underline transition-colors focus-visible:ring-1 focus-visible:outline-none",
		className
	);

	// The card is a SourceCard, which already carries a border, a surface and its
	// own padding. Wrapping that in a second bordered, padded box would draw a card
	// inside a card, so the chrome here is only put back for a body we do not
	// control.
	const previewClass = cn(
		"ft-citation-preview text-popover-foreground z-50 block rounded-lg text-left text-sm shadow-lg",
		preview ? "border p-3" : undefined
	);

	// The marker's text is a bare number; on its own it names nothing, so the
	// title rides along as the accessible name and the card stays supplementary.
	const markerLabel = `Source ${index}: ${source.title}`;
	// A consumer's own description is kept next to the card's id, never replaced by it.
	const describedBy =
		[rest["aria-describedby"], open ? previewId : undefined].filter(Boolean).join(" ") || undefined;

	// The component's own logic runs first, then the consumer's listener, once,
	// with the same event.
	const handleMouseEnter = (event: MouseEvent<HTMLElement>) => {
		scheduleShow();
		onMouseEnter?.(event);
	};
	const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
		scheduleHide();
		onMouseLeave?.(event);
	};
	const handleFocus = (event: FocusEvent<HTMLElement>) => {
		show();
		onFocus?.(event);
	};
	const handleBlur = (event: FocusEvent<HTMLElement>) => {
		hide();
		onBlur?.(event);
	};
	const handleButtonClick = (event: MouseEvent<HTMLElement>) => {
		show();
		onClick?.(event);
	};

	/*
	 * The marker and the card sit in one fragment with nothing between them. JSX
	 * drops a newline between two elements, but it keeps a literal space or a
	 * `{" "}` — and such a text node lands between the marker and whatever the
	 * sentence does next, which is how `read[3].` becomes `read[3] .` in every
	 * sentence ending on a citation. The test named for it is the guard.
	 */
	return (
		<>
			{isLink ? (
				<a
					{...rest}
					ref={composedMarkerRef}
					href={resolvedHref}
					target="_blank"
					rel="noopener noreferrer nofollow ugc"
					className={markerClass}
					aria-label={markerLabel}
					aria-describedby={describedBy}
					onMouseEnter={handleMouseEnter}
					onMouseLeave={handleMouseLeave}
					onFocus={handleFocus}
					onBlur={handleBlur}
					onClick={onClick}
				>
					[{index}]
				</a>
			) : (
				<button
					{...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
					ref={composedMarkerRef}
					type="button"
					className={markerClass}
					aria-label={markerLabel}
					aria-describedby={describedBy}
					onMouseEnter={handleMouseEnter}
					onMouseLeave={handleMouseLeave}
					onFocus={handleFocus}
					onBlur={handleBlur}
					onClick={handleButtonClick}
				>
					[{index}]
				</button>
			)}
			{open && (
				/*
				 * Rendered only while it is on screen: a tooltip that lives in the DOM
				 * permanently is a hidden paragraph every crawler and every screen-reader
				 * element list has to step over, mid-sentence, once per citation.
				 */
				<span
					ref={previewRef}
					id={previewId}
					role="tooltip"
					className={previewClass}
					onMouseEnter={cancelClose}
					onMouseLeave={scheduleHide}
				>
					{preview ? (
						preview(source)
					) : (
						/*
						 * The same card the sources list shows, so a document a reader met in
						 * one place is recognisable in the other and there is one set of rules
						 * for deriving its host and its monogram — but in its plain, non-anchor
						 * shape: this preview is dismissed on blur, so a link inside it is one
						 * no keyboard can ever reach. The marker itself is already that link.
						 * A consumer's own `preview` body is theirs to compose and is left alone.
						 */
						<SourceCard source={source} interactive={false} />
					)}
				</span>
			)}
		</>
	);
});

// ---- upstream stylesheet (source-card.css, inline-citation.css), mounted once per document ----
const FANCY_UI_STYLES = `/* source-card.css */
.ft-source-card {
	display: flex;
	gap: 0.5rem;
	border-radius: 0.5rem;
	border: 1px solid
		var(
			--ft-sources-card-border,
			var(--color-border, color-mix(in oklab, currentColor 15%, transparent))
		);
	background: var(--ft-sources-card-bg, color-mix(in oklab, currentColor 3%, transparent));
	padding: 0.5rem 0.625rem;
	text-decoration: none;
	color: inherit;
}

.ft-source-linked:hover,
.ft-source-linked:focus-visible {
	background: var(--ft-sources-card-hover-bg, color-mix(in oklab, currentColor 7%, transparent));
}

/*
 * The monogram stands in for a favicon: no request leaves the reader's browser
 * to the cited site, and there is no broken image to fall back from.
 */
.ft-source-mark {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 1.25rem;
	height: 1.25rem;
	border-radius: 9999px;
	background: var(--ft-sources-chip-bg, color-mix(in oklab, currentColor 10%, transparent));
	color: var(--ft-sources-chip-fg, inherit);
	font-size: 0.625rem;
	font-weight: 600;
	line-height: 1;
}

/*
 * Two lines for a title, two for the snippet: enough to tell two results
 * apart, few enough that a row of cards stays a row.
 */
.ft-source-title,
.ft-source-snippet {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	overflow: hidden;
}

/* A host is an identifier, so it is set like one — and never wrapped. */
.ft-source-domain {
	overflow: hidden;
	font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
	text-overflow: ellipsis;
	white-space: nowrap;
}

@media (prefers-reduced-motion: no-preference) {
	.ft-source-linked {
		transition: background-color 150ms ease;
	}
}

/* inline-citation.css */
/*
 * Both surfaces read their variables at the point of use with a fallback
 * rather than declaring them on a root, so a value set anywhere up the tree —
 * a wrapper's \`style\`, a theme class, \`:root\` — wins without having to
 * out-specify these rules.
 */
/*
 * A hand-made superscript, because \`vertical-align: super\` is not one: it lifts
 * the box without shrinking the line it belongs to, so a marker inheriting the
 * prose line-height stretches the line box it sits in and leaves the paragraph
 * with uneven leading — wider gaps under exactly the lines that carry a
 * citation. Here the box is \`0.75em × 1\`, comfortably shorter than any line
 * height it lands in, and the lift is a relative offset, which moves the paint
 * without touching layout at all.
 */
.ft-citation-marker {
	position: relative;
	top: -0.35em;
	vertical-align: baseline;
	font-size: 0.75em;
	line-height: 1;
	color: var(--ft-citation-fg, var(--color-primary, currentColor));
}

/*
 * The pill is mixed from \`currentColor\`, so retinting the marker retints its
 * hover state with it and the two can never drift apart.
 */
.ft-citation-marker:hover,
.ft-citation-marker:focus-visible {
	background: var(--ft-citation-bg, color-mix(in oklab, currentColor 14%, transparent));
}

.ft-citation-preview {
	width: var(--ft-citation-preview-width, 16rem);
	max-width: calc(100vw - 1rem);
	background: var(--ft-citation-preview-bg, var(--color-popover, canvas));
	border-color: var(--ft-citation-preview-border, var(--color-border, currentColor));
}

/*
 * The entrance lives entirely inside \`no-preference\`, so reduced motion is not
 * a degraded variant to keep in sync: the card simply appears, already placed.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-citation-preview {
		animation: ft-citation-in 140ms cubic-bezier(0.4, 0, 0.2, 1);
	}
}

@keyframes ft-citation-in {
	from {
		opacity: 0;
		transform: translateY(3px);
	}
	to {
		opacity: 1;
		transform: none;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-inline-citation-styles")) {
	const style = document.createElement("style");
	style.id = "ft-inline-citation-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default InlineCitation
