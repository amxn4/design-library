"use client"

// ChatMessage — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useEffect, useLayoutEffect, useSyncExternalStore, type CSSProperties, type JSX, Fragment, type ReactNode, forwardRef, useReducer, createContext, useCallback, useMemo, useContext, useState, type MouseEvent } from "react"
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
 * Text stream
 *
 * The consumer pushes a growing string — the whole text so far, not the
 * delta — and this turns each growth step into a short-lived "fresh" segment
 * so a view can tint what just arrived. After `settleMs` the segment stops
 * being fresh and is merged back into its settled neighbours, so a long
 * stream never accumulates more than a handful of spans.
 *
 * A push that is not a continuation of the current text (a regenerated
 * answer, or chunks arriving out of order) is treated as a replacement: the
 * new text lands already settled, with nothing to animate from.
 *
 * Nothing is scheduled until the first push, so building one during a render
 * is safe.
 */


const DEFAULT_SETTLE_MS = 350;

export interface StreamSegment {
	/** Stable key for a keyed list; segments keep their id across merges. */
	id: number;
	text: string;
	/** True while the segment is still animating in. */
	fresh: boolean;
}

export interface TextStreamOptions {
	/**
	 * How long a delta stays fresh before it settles, in ms. Pass a getter
	 * when the value can change after construction: it is read once per
	 * push, so a later duration applies to later chunks instead of only to
	 * the CSS.
	 */
	settleMs?: number | (() => number);
	/** Set false to skip the animation entirely: every push settles at once. */
	animate?: boolean;
}

export interface TextStream {
	/** The current segments, oldest first. Reactive. */
	readonly segments: StreamSegment[];
	/** The full text pushed so far. Reactive. */
	readonly text: string;
	/** Hand over the whole text so far; the delta is worked out from it. */
	push(fullText: string): void;
	/** Drop everything and start again from `text`, already settled. */
	reset(text?: string): void;
	/** Settle every currently-fresh segment immediately, cancelling their timers. */
	flush(): void;
	/** Cancel pending settle timers. Call from the consumer's teardown. */
	destroy(): void;
	/**
	 * Re-arm a settle timer for every segment still marked fresh with nothing
	 * left to settle it. Not part of the Svelte source's surface: it exists
	 * because a React effect can be torn down and replayed without the
	 * component ever unmounting (StrictMode's mount rehearsal), which runs
	 * `destroy()` between a push and its settle. The replayed push is a no-op
	 * — the full text is already stored — so without this the segment would
	 * stay `fresh` for ever and `done` would never become true.
	 */
	resume(): void;
	/**
	 * Subscribe to every change of `segments`/`text`. Not part of the Svelte
	 * source's surface — the React counterpart of the `$state.raw` runes that
	 * made them reactive there; `useTextStream` is what actually reads this.
	 */
	subscribe(listener: () => void): () => void;
}

export function createTextStream(initial = "", opts: TextStreamOptions = {}): TextStream {
	const settleOption = opts.settleMs;
	const settleAt =
		typeof settleOption === "function" ? settleOption : () => settleOption ?? DEFAULT_SETTLE_MS;
	const animate = opts.animate !== false;

	// `list` and `full` are the authoritative copies and are deliberately
	// ordinary variables: push() reads them but only ever writes the
	// published view below. That keeps push() safe to call from inside a
	// React effect, which would otherwise invalidate itself by reading the
	// same state it writes.
	let list: StreamSegment[] = [];
	let full = "";
	let nextId = 0;
	const timers = new Set<ReturnType<typeof setTimeout>>();
	const listeners = new Set<() => void>();

	let view: StreamSegment[] = [];
	let textView = "";

	function notify(): void {
		for (const listener of listeners) listener();
	}

	// Fresh objects on every publish: a keyed list compares item identity, so
	// reusing them would leave a settled segment rendered as fresh.
	function publish(): void {
		view = list.map((s) => ({ ...s }));
		textView = full;
		notify();
	}

	function clearTimers(): void {
		for (const timer of timers) clearTimeout(timer);
		timers.clear();
	}

	/** Fold every run of contiguous settled segments into its first segment. */
	function merge(): void {
		const merged: StreamSegment[] = [];
		for (const seg of list) {
			const last = merged[merged.length - 1];
			if (last && !last.fresh && !seg.fresh) last.text += seg.text;
			else merged.push({ ...seg });
		}
		list = merged;
	}

	function settle(id: number): void {
		const seg = list.find((s) => s.id === id);
		if (!seg) return;
		seg.fresh = false;
		merge();
		publish();
	}

	function reset(text = ""): void {
		clearTimers();
		full = text;
		list = text ? [{ id: nextId++, text, fresh: false }] : [];
		publish();
	}

	function scheduleSettle(id: number): void {
		const timer = setTimeout(
			() => {
				timers.delete(timer);
				settle(id);
			},
			Math.max(0, settleAt())
		);
		timers.add(timer);
	}

	function push(fullText: string): void {
		if (fullText === full) return;
		if (!fullText.startsWith(full)) {
			reset(fullText);
			return;
		}

		const seg: StreamSegment = {
			id: nextId++,
			text: fullText.slice(full.length),
			fresh: animate,
		};
		full = fullText;
		list.push(seg);

		if (!animate) {
			merge();
			publish();
			return;
		}

		publish();
		scheduleSettle(seg.id);
	}

	/**
	 * Give every still-fresh segment a settle timer again. Only ever true
	 * after `destroy()` cancelled them: `settle` removes its own timer as it
	 * fires, `flush` and `reset` clear the timers AND the freshness together,
	 * so `timers.size === 0` alongside a fresh segment is exactly the
	 * "cancelled but never settled" state and nothing else. A non-empty timer
	 * set therefore means a stream mid-flight, which must be left alone.
	 */
	function resume(): void {
		if (!animate || timers.size > 0) return;
		for (const seg of list) {
			if (seg.fresh) scheduleSettle(seg.id);
		}
	}

	function flush(): void {
		if (timers.size === 0 && !list.some((s) => s.fresh)) return;
		clearTimers();
		for (const seg of list) seg.fresh = false;
		merge();
		publish();
	}

	reset(initial);

	return {
		get segments() {
			return view;
		},
		get text() {
			return textView;
		},
		push,
		reset,
		flush,
		destroy: clearTimers,
		resume,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
	};
}

// =============================================================================
// Hook
// =============================================================================

export interface UseTextStreamResult {
	readonly text: string;
	readonly segments: StreamSegment[];
	push(fullText: string): void;
	reset(text?: string): void;
	flush(): void;
	/** True once nothing in `segments` is still animating in. */
	readonly done: boolean;
}

/**
 * Built once from `initial`/`options` (matching `createTextStream`'s own
 * single construction call on the Svelte side) and subscribed through
 * `useSyncExternalStore`; the segment-list snapshot is identity-cached by
 * the store itself — unchanged between publishes — so React never loops.
 * `destroy()` is removed from the returned surface and called in the hook's
 * own cleanup instead (D-5): a pacing timer left running past unmount can no
 * longer happen.
 *
 * That cleanup can run WITHOUT an unmount, though — StrictMode rehearses
 * every effect as mount/cleanup/mount — and the typical consumer pushes from
 * a mount effect of its own. First pass: push stores the text and starts a
 * settle timer. Cleanup: the timer is cancelled. Replay: the push is a no-op,
 * because the full text is already stored, so nothing reschedules the settle
 * and the segment stays `fresh` for ever — `done` never turns true and the
 * enter animation never ends. `resume()` on the way back in is what closes
 * that, and it is a no-op on a first mount and on any stream with timers
 * still in flight.
 */
export function useTextStream(initial = "", options: TextStreamOptions = {}): UseTextStreamResult {
	const stream = useConstant(() => createTextStream(initial, options));
	const segments = useSyncExternalStore(stream.subscribe, () => stream.segments, () => stream.segments);
	const text = useSyncExternalStore(stream.subscribe, () => stream.text, () => stream.text);

	useEffect(() => {
		stream.resume();
		return stream.destroy;
	}, [stream]);

	return {
		text,
		segments,
		push: stream.push,
		reset: stream.reset,
		flush: stream.flush,
		done: !segments.some((s) => s.fresh),
	};
}

export interface StreamTextProps {
	/** The whole text so far. Hand over a longer string to stream more in. */
	text: string;
	/** How long a newly arrived chunk stays tinted, in ms. */
	settleMs?: number;
	/** Additional CSS classes */
	className?: string;
}

/**
 * Renders `text`, tinting only the delta between renders while it settles.
 *
 * Built once from the first `text`/`settleMs` it sees — the server renders
 * the whole string as a single plain span, and only later growth animates —
 * mirroring the Svelte source's `untrack(() => createTextStream(...))`. The
 * push that reconciles the stream with a new `text` runs in a layout effect,
 * before paint, so a re-render never flashes the previous content for a
 * frame.
 */
export function StreamText({ text, settleMs = 350, className }: StreamTextProps): JSX.Element {
	// A live getter, read once per pushed chunk (never during render), so a
	// later `settleMs` reaches later chunks instead of only the CSS custom
	// property.
	const settleMsRef = useLiveRef(settleMs);
	const { segments, push } = useTextStream(text, { settleMs: () => settleMsRef.current });

	useIsomorphicLayoutEffect(() => {
		// The first run pushes the text the stream was built from, which is a
		// no-op.
		push(text);
	}, [text, push]);

	return (
		<span
			className={cn("ft-stream", className)}
			style={{ whiteSpace: "pre-wrap", ["--ft-settle" as string]: `${settleMs}ms` } as CSSProperties}
		>
			{segments.map((segment) => (
				<span key={segment.id} className={segment.fresh ? "ft-fresh" : undefined}>
					{segment.text}
				</span>
			))}
		</span>
	);
}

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

export interface MarkdownInlineProps {
	tokens: InlineToken[];
}

/**
 * One inline token. Never builds an HTML string — the token tree is walked and
 * turned into elements directly, which is what keeps `sanitizeHref`
 * load-bearing and anything unrecognised a plain text node.
 */
function renderToken(token: InlineToken): ReactNode {
	switch (token.type) {
		case "text":
			return token.text;
		case "code":
			return <code className="ft-md-code">{token.text}</code>;
		case "strong":
			return (
				<strong>
					<MarkdownInline tokens={token.children} />
				</strong>
			);
		case "em":
			return (
				<em>
					<MarkdownInline tokens={token.children} />
				</em>
			);
		case "del":
			return (
				<del>
					<MarkdownInline tokens={token.children} />
				</del>
			);
		case "link":
			// A rejected destination keeps the label and loses the anchor.
			return token.href !== null ? (
				<a
					className="ft-md-link"
					href={token.href}
					rel="noopener noreferrer nofollow ugc"
					target="_blank"
				>
					<MarkdownInline tokens={token.children} />
				</a>
			) : (
				<MarkdownInline tokens={token.children} />
			);
	}
}

export function MarkdownInline({ tokens }: MarkdownInlineProps) {
	return (
		<>
			{tokens.map((token, index) => (
				// A token list has no stable identity of its own; the index is the
				// only key available, and the tree is re-rendered wholesale on every
				// streamed chunk anyway.
				<Fragment key={index}>{renderToken(token)}</Fragment>
			))}
		</>
	);
}

/*
 * The two renderer components sit one directory below the parser they consume,
 * and that nesting is load-bearing.
 *
 * `Markdown.tsx` and `markdown.ts` differ only in case. Emitted side by side
 * into one flat output directory they are the same path on a case-insensitive
 * filesystem (macOS, Windows), and the declaration build — `tsc -p
 * tsconfig.build.json`, which compiles all of `src`, not just the entry graph —
 * wrote a single `dist/internals/markdown.d.ts` holding the parser's types with
 * this module's `Markdown` / `MarkdownProps` silently gone. The bundle half
 * (`preserveModules`, `entryFileNames: "[name].js"`) would collide the same way
 * the moment a component imported this file.
 *
 * Nesting keeps the two emitted paths distinct; the file names themselves are
 * unchanged, and `../markdown.js` names the parser unambiguously from here.
 */

export interface MarkdownProps {
	/** Markdown source. Safe to update on every streamed chunk. */
	text?: string;
	className?: string;
	/**
	 * Already-parsed blocks, used when the component renders itself for a
	 * blockquote. Consumers pass `text`.
	 */
	blocks?: BlockToken[];
	/**
	 * Rendered inline at the very end of the document — a streaming caret, say.
	 * Every block here is block-level, so a caret placed after the component
	 * would sit on its own line instead of trailing the last character; this
	 * puts it inside the last paragraph, heading or list item instead. A
	 * document ending in code, a table, a rule, or nothing at all has no inline
	 * tail to hold it, and drops it.
	 */
	trailingCursor?: ReactNode;
}

/**
 * One block token. `cursor` is only ever passed for the last block of the
 * document; every other block receives `undefined` and renders no tail.
 */
function renderBlock(block: BlockToken, cursor: ReactNode): ReactNode {
	switch (block.type) {
		case "paragraph":
			return (
				<p className="ft-md-p">
					<MarkdownInline tokens={block.children} />
					{cursor}
				</p>
			);
		case "heading": {
			const Heading = `h${block.depth}` as const;
			return (
				<Heading className="ft-md-h" data-depth={block.depth}>
					<MarkdownInline tokens={block.children} />
					{cursor}
				</Heading>
			);
		}
		case "code":
			return (
				<pre className="ft-md-pre" data-lang={block.lang || undefined}>
					<code>{block.text}</code>
				</pre>
			);
		case "list": {
			const items = block.items.map((item, itemIndex) => (
				<li key={itemIndex}>
					<MarkdownInline tokens={item} />
					{itemIndex === block.items.length - 1 ? cursor : undefined}
				</li>
			));
			return block.ordered ? (
				<ol className="ft-md-ol" start={block.start}>
					{items}
				</ol>
			) : (
				<ul className="ft-md-ul">{items}</ul>
			);
		}
		case "blockquote":
			return (
				<blockquote className="ft-md-quote">
					<Markdown blocks={block.children} trailingCursor={cursor} />
				</blockquote>
			);
		case "table":
			return (
				<div className="ft-md-table-scroll">
					<table className="ft-md-table">
						<thead>
							<tr>
								{block.header.map((cell, i) => (
									<th key={i} style={{ textAlign: block.align[i] ?? undefined }}>
										<MarkdownInline tokens={cell} />
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{block.rows.map((row, rowIndex) => (
								<tr key={rowIndex}>
									{row.map((cell, i) => (
										<td key={i} style={{ textAlign: block.align[i] ?? undefined }}>
											<MarkdownInline tokens={cell} />
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			);
		case "hr":
			return <hr className="ft-md-hr" />;
	}
}

export function Markdown({ text = "", className, blocks, trailingCursor }: MarkdownProps) {
	const nodes = blocks ?? parseMarkdown(text);
	const lastIndex = nodes.length - 1;

	return (
		<div className={cn("ft-md", className)}>
			{nodes.map((block, index) => (
				// Blocks have no identity beyond their position; a streamed document
				// is re-parsed and re-rendered whole on every chunk.
				<Fragment key={index}>
					{renderBlock(block, index === lastIndex ? trailingCursor : undefined)}
				</Fragment>
			))}
		</div>
	);
}

export interface StreamingTextProps {
	/**
	 * The accumulated text so far — not the latest delta. Reassign it with a
	 * longer string as chunks arrive and the growth is what animates.
	 */
	text: string;
	/** While true, a soft block cursor trails the last character. */
	streaming?: boolean;
	/** Render the text as markdown instead of a tinted plain-text stream. */
	markdown?: boolean;
	/** How long a newly arrived chunk stays tinted, in ms. Plain mode only. */
	settleMs?: number;
	/** Colour a chunk fades from, and the cursor's fill. Any CSS colour. */
	tintColor?: string;
	/** Called once when `streaming` goes from true to false. */
	onComplete?: () => void;
	/** Additional CSS classes */
	className?: string;
}

/**
 * Markdown renders block children, so a cursor appended after the document
 * would sit on its own line below it. It goes in through `trailingCursor`
 * instead, which puts it inside the last block's own inline run. Plain text
 * is already inline, so there it is simply rendered after the stream.
 */
const cursor = <span className="ft-streaming-cursor" aria-hidden="true" />;

export const StreamingText = forwardRef<HTMLSpanElement, StreamingTextProps>(function StreamingText(
	{ text, streaming = false, markdown = false, settleMs = 350, tintColor, onComplete, className },
	ref,
) {
	// Seeded from the initial prop so a component that mounts with streaming
	// already false — a replayed transcript, say — does not report completion
	// it never witnessed. Only the true → false edge fires.
	const wasStreamingRef = useRef(streaming);
	useEffect(() => {
		const now = streaming;
		if (wasStreamingRef.current && !now) onComplete?.();
		wasStreamingRef.current = now;
	}, [streaming, onComplete]);

	const style = tintColor ? ({ ["--ft-tint-color" as string]: tintColor } as CSSProperties) : undefined;

	return (
		<span
			ref={ref}
			className={cn("ft-streaming-text", markdown && "ft-streaming-block", className)}
			style={style}
		>
			{markdown ? (
				<Markdown text={text} trailingCursor={streaming ? cursor : undefined} />
			) : (
				<>
					<StreamText text={text} settleMs={settleMs} />
					{streaming ? cursor : null}
				</>
			)}
		</span>
	);
});

/**
 * Locale-aware relative timestamps ("5 minutes ago", "in 2 hours") built on
 * `Intl.RelativeTimeFormat`. Pure and dependency-free: pass `now` to make the
 * output deterministic in tests.
 */

const SECOND = 1000;
const relativeTimeMINUTE = 60 * SECOND;
const relativeTimeHOUR = 60 * relativeTimeMINUTE;
const DAY = 24 * relativeTimeHOUR;
const WEEK = 7 * DAY;
const MONTH = 30.436875 * DAY; // Average Gregorian month.
const YEAR = 365.2425 * DAY;

/** Largest absolute delta each unit covers, in ascending order. */
const BUCKETS: ReadonlyArray<[limit: number, step: number, unit: Intl.RelativeTimeFormatUnit]> = [
	[45 * SECOND, SECOND, "second"],
	[45 * relativeTimeMINUTE, relativeTimeMINUTE, "minute"],
	[22 * relativeTimeHOUR, relativeTimeHOUR, "hour"],
	[7 * DAY, DAY, "day"],
	[4 * WEEK, WEEK, "week"],
	[11 * MONTH, MONTH, "month"],
	[Infinity, YEAR, "year"],
];

const formatters = new Map<string, Intl.RelativeTimeFormat>();

function formatter(locale: string | undefined, numeric: "auto" | "always") {
	const key = `${locale ?? ""}|${numeric}`;
	let rtf = formatters.get(key);
	if (!rtf) {
		rtf = new Intl.RelativeTimeFormat(locale, { numeric });
		formatters.set(key, rtf);
	}
	return rtf;
}

export interface RelativeTimeOptions {
	/** BCP 47 tag. Defaults to the runtime locale. */
	locale?: string;
	/**
	 * Epoch ms to measure against. Defaults to `Date.now()`. A non-finite
	 * value (a shared clock's "not started yet" sentinel) yields `""`.
	 */
	now?: number;
	/** Defaults to `"auto"`, which yields idiomatic words ("now", "yesterday"). */
	numeric?: "auto" | "always";
}

/**
 * Format `date` relative to `now`. Past dates read "5 minutes ago", future
 * dates "in 2 hours".
 *
 * Under `numeric: "auto"` anything inside the last (or next) 45 seconds is
 * reported as the locale's zero-word — "now" in English — rather than an exact
 * second count. Pass `numeric: "always"` to get "10 seconds ago" instead.
 */
export function formatRelativeTime(date: number | Date, opts: RelativeTimeOptions = {}): string {
	const target = date instanceof Date ? date.getTime() : date;
	if (!Number.isFinite(target)) return "";

	/*
	 * A non-finite `now` is a shared clock's "not started yet" sentinel: a
	 * clock that must read the same on the server and through the hydration
	 * render has no reading to give until it starts, and reports `NaN`.
	 * Reporting nothing is the only honest answer — measuring against it
	 * would print a label off by decades, and `Intl.RelativeTimeFormat`
	 * throws on a non-finite value.
	 */
	const now = opts.now ?? Date.now();
	if (!Number.isFinite(now)) return "";

	const numeric = opts.numeric ?? "auto";
	const rtf = formatter(opts.locale, numeric);
	const diff = target - now;
	const abs = Math.abs(diff);

	for (const [limit, step, unit] of BUCKETS) {
		if (abs >= limit) continue;
		const value = unit === "second" && numeric === "auto" ? 0 : Math.round(diff / step);
		return rtf.format(value, unit);
	}
	return "";
}

/**
 * Elapsed-time state.
 *
 * Every value is derived from the wall clock (`Date.now() - since`) on each
 * tick rather than accumulated tick by tick, so a throttled background tab
 * that fires one interval instead of sixty still reports the true elapsed
 * duration.
 *
 * Nothing is scheduled at construction time: timers only exist between
 * `start()` and `stop()`, which keeps `createElapsed`/`createNow` safe to
 * build during a render. Consumers start them from an effect — `useElapsed`
 * and `useNow` do this for you.
 */


const useElapsedMINUTE = 60_000;
const useElapsedHOUR = 3_600_000;

function pad(value: number): string {
	return value < 10 ? `0${value}` : String(value);
}

/**
 * Format a duration in milliseconds as a compact stopwatch string:
 * `"0s"`, `"42s"`, `"1m 05s"`, `"1h 03m"`. Negative and non-finite input
 * collapses to `"0s"`.
 */
export function formatElapsed(ms: number): string {
	if (!Number.isFinite(ms) || ms <= 0) return "0s";
	const seconds = Math.floor(ms / 1000);
	if (ms < useElapsedMINUTE) return `${seconds}s`;
	if (ms < useElapsedHOUR) return `${Math.floor(ms / useElapsedMINUTE)}m ${pad(seconds % 60)}s`;
	return `${Math.floor(ms / useElapsedHOUR)}h ${pad(Math.floor((ms % useElapsedHOUR) / useElapsedMINUTE))}m`;
}

export interface ElapsedOptions {
	/** Epoch ms the duration is measured from. Defaults to the moment `start()` runs. */
	since?: number;
	/** How often the reported value refreshes. Defaults to 1000. */
	tickMs?: number;
}

export interface ElapsedState {
	readonly ms: number;
	readonly text: string;
	readonly running: boolean;
	/** Start (or restart) ticking. Returns the matching stop function. */
	start(since?: number): () => void;
	stop(): void;
	/**
	 * Subscribe to every change of `ms`/`running`. Not part of the Svelte
	 * source's surface — the React counterpart of the `$state` runes that
	 * made `ms`/`running` reactive there; `useElapsed` is what actually reads
	 * this. Pure factory consumers never need it.
	 */
	subscribe(listener: () => void): () => void;
}

/** Reactive stopwatch: milliseconds since `since`, refreshed every `tickMs`. */
export function createElapsed(opts: ElapsedOptions = {}): ElapsedState {
	const tickMs = opts.tickMs ?? 1000;
	let since = opts.since;
	// A caller-supplied `since` is already in the past, so the first paint
	// shows the real duration instead of zero.
	let ms = since === undefined ? 0 : Math.max(0, Date.now() - since);
	let running = false;
	let timer: ReturnType<typeof setInterval> | undefined;
	const listeners = new Set<() => void>();

	function notify(): void {
		for (const listener of listeners) listener();
	}

	function sync(): void {
		ms = Math.max(0, Date.now() - (since as number));
		notify();
	}

	function stop(): void {
		if (timer !== undefined) {
			clearInterval(timer);
			timer = undefined;
		}
		if (running) {
			running = false;
			notify();
		}
	}

	function start(nextSince?: number): () => void {
		stop();
		since = nextSince ?? since ?? Date.now();
		sync();
		running = true;
		timer = setInterval(sync, tickMs);
		notify();
		return stop;
	}

	return {
		get ms() {
			return ms;
		},
		get text() {
			return formatElapsed(ms);
		},
		get running() {
			return running;
		},
		start,
		stop,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
	};
}

export interface NowState {
	readonly value: number;
	/** Start refreshing. Returns the matching stop function. */
	start(): () => void;
	stop(): void;
	/** Subscribe to every refresh. See `ElapsedState.subscribe`. */
	subscribe(listener: () => void): () => void;
}

/**
 * A single shared "now" that a whole list can read, so a thread of fifty
 * timestamps costs one interval instead of fifty.
 */
export function createNow(refreshMs = 30_000): NowState {
	let value = Date.now();
	let timer: ReturnType<typeof setInterval> | undefined;
	const listeners = new Set<() => void>();

	function notify(): void {
		for (const listener of listeners) listener();
	}

	function stop(): void {
		if (timer !== undefined) {
			clearInterval(timer);
			timer = undefined;
		}
	}

	function start(): () => void {
		stop();
		value = Date.now();
		timer = setInterval(() => {
			value = Date.now();
			notify();
		}, refreshMs);
		return stop;
	}

	return {
		get value() {
			return value;
		},
		start,
		stop,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
	};
}

// =============================================================================
// Hooks
// =============================================================================

export interface UseElapsedResult {
	readonly ms: number;
	readonly text: string;
	readonly running: boolean;
	start(since?: number): () => void;
	stop(): void;
}

/**
 * `useElapsed`'s server snapshot, and therefore also the value React reads
 * during the hydration render: a flat zero, which `formatElapsed` renders as
 * `"0s"`.
 *
 * `createElapsed` seeds itself from the wall clock when `since` is given —
 * "a caller-supplied `since` is already in the past, so the first paint shows
 * the real duration instead of zero". On the server that seed is the
 * SERVER's clock, and the hydration render on the client re-runs the same
 * factory against the CLIENT's clock some hundreds of milliseconds later, so
 * the two renders disagree by exactly the transport time and React reports a
 * hydration mismatch on every stopwatch on the page (§7: nothing may differ
 * between a server render and its hydration).
 *
 * Zero is the one value both sides are guaranteed to produce, and it is the
 * value `createElapsed` itself starts at with no `since` at all — so the
 * server HTML ships the honest "not yet counting" label rather than one
 * measured against a clock the client cannot reproduce. This is the same
 * trade `useNow` makes below, with `0` in place of `NaN` because `ms` is
 * documented as a number consumers may do arithmetic with, and because
 * `formatElapsed` collapses both to `"0s"` anyway.
 *
 * DIVERGENCE from Svelte, whose SSR pass ships the server-measured duration.
 */
function getServerElapsed(): number {
	return 0;
}

/**
 * Reactive stopwatch. Built once (`ElapsedOptions` is read only at mount,
 * matching the Svelte source's `createElapsed(opts)` call site — a changed
 * `tickMs`/`since` prop does not retarget a running timer) and subscribed
 * through `useSyncExternalStore`; `text` is derived per render from `ms`,
 * exactly as the source's getter does. Nothing is scheduled by the hook
 * itself — call the returned `start()` from your own effect or handler,
 * same as the Svelte side.
 *
 * A client-only render reads the live value straight away, exactly as
 * before; only a hydration render takes the deterministic seed, and the
 * layout effect below replaces it before the first paint.
 */
export function useElapsed(options: ElapsedOptions = {}): UseElapsedResult {
	const elapsed = useConstant(() => createElapsed(options));
	const ms = useSyncExternalStore(elapsed.subscribe, () => elapsed.ms, getServerElapsed);
	const running = useSyncExternalStore(
		elapsed.subscribe,
		() => elapsed.running,
		// Deterministic on both sides for a different reason: nothing has
		// started the stopwatch by the time the first render runs, so the
		// store's own value is `false` here too.
		() => false
	);

	// Written in an insertion effect, never in the render body: an insertion
	// effect runs before every layout effect in the same commit, so the
	// comparison below still reads the value this commit rendered, and a
	// concurrent render React throws away can no longer publish one the commit
	// never used. A stale value here either bumps for nothing or, in the
	// missed direction, skips the bump and paints the very frame it exists to
	// close.
	const rendered = useLiveRef(ms);
	const [, bump] = useReducer(bumpReducer, 0);

	useIsomorphicLayoutEffect(() => {
		// React only notices that an external store disagrees with its server
		// snapshot in the passive phase, which is a phase too late: the
		// browser would paint one frame of "0s" over a stopwatch that already
		// knows its real duration. Re-rendering here, in the layout phase,
		// closes that frame. Only a hydrated tree can ever see the gap — a
		// client-only render read the live value to begin with, so the
		// comparison is false and nothing is scheduled.
		if (elapsed.ms !== rendered.current) bump();
	}, [elapsed, bump]);

	useEffect(() => elapsed.stop, [elapsed]);

	return { ms, text: formatElapsed(ms), running, start: elapsed.start, stop: elapsed.stop };
}

/**
 * The one shared clock behind `useNow`.
 *
 * Its listener set and its published value outlive any individual `createNow`
 * instance. That separation is the whole point: a retain count that reaches
 * zero and climbs back to one — which is exactly what StrictMode's
 * mount/teardown/mount rehearsal does — swaps the underlying interval without
 * ever stranding a subscriber on a dead instance, and no consumer holds a
 * reference to an instance that can go stale.
 *
 * Nothing here is touched from a render path: `retain()` is called only from
 * a layout effect and `subscribe()` only from React's own store
 * subscription, so no `Date.now()` and no module-state write happens while
 * rendering (C-7).
 */
const sharedClock = (() => {
	const listeners = new Set<() => void>();
	let clock: NowState | null = null;
	let stopClock: (() => void) | null = null;
	let retained = 0;
	/*
	 * Seeded to `NaN` — the documented "no clock yet" sentinel — never to
	 * `Date.now()`: sampling the wall clock here would be a `Date.now()` read
	 * on a render path (C-7), and a server render could never agree with the
	 * hydration render that follows it. `NaN` is the one value both renders
	 * are guaranteed to produce, `Object.is(NaN, NaN)` is true so
	 * `useSyncExternalStore` sees a stable snapshot, and
	 * `formatRelativeTime` renders a non-finite `now` as the empty string —
	 * so a pre-clock render emits no label rather than the "in 57 years" a
	 * seed of 0 produces for every present-day timestamp. The first retain
	 * replaces it with a real timestamp in the layout phase, before the first
	 * paint.
	 */
	let value = Number.NaN;

	function publish(): void {
		if (clock) value = clock.value;
		for (const listener of listeners) listener();
	}

	return {
		getValue(): number {
			return value;
		},

		subscribe(listener: () => void): () => void {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		/**
		 * Keep the interval running for as long as the returned release is
		 * uncalled. Each release is idempotent and belongs to exactly one
		 * retain, so however React interleaves mounts, remounts and
		 * rehearsals, the count cannot drift.
		 */
		retain(refreshMs: number): () => void {
			retained += 1;
			if (retained === 1) {
				// The first consumer to arrive owns the cadence; later ones
				// share the interval already running rather than starting a
				// second.
				clock = createNow(refreshMs);
				clock.subscribe(publish);
				stopClock = clock.start();
				publish();
			}
			let released = false;
			return () => {
				if (released) return;
				released = true;
				retained -= 1;
				if (retained === 0) {
					stopClock?.();
					stopClock = null;
					clock = null;
				}
			};
		},
	};
})();

/**
 * `useNow`'s server snapshot, and therefore also the value React reads
 * during hydration: the `NaN` sentinel, so the two renders cannot disagree.
 * The real clock arrives in the first commit after hydration.
 *
 * DIVERGENCE from Svelte, registered in `migration-matrix.json` and the
 * README: `createNow` seeds itself with `Date.now()` at construction, so a
 * Svelte server render ships real relative labels. React cannot — the client
 * has no way to reproduce the server's timestamp, so any real value here is
 * a hydration mismatch. The sentinel makes the server HTML carry an empty
 * label instead of a wrong one; every consumer fills it in during the layout
 * phase of hydration, before the first paint.
 */
function getServerNow(): number {
	return Number.NaN;
}

function bumpReducer(n: number): number {
	return n + 1;
}

/**
 * A shared "now", refreshed every `refreshMs` (30s by default) and reused by
 * every `useNow` call in the tree — the React-native form of `createNow`'s
 * whole reason for existing: a thread of fifty timestamps shares one
 * interval instead of paying for fifty. The refresh cadence is set by
 * whichever consumer mounts first; a later `useNow` with a different
 * `refreshMs` shares the interval already running rather than starting a
 * second one. The interval stops once the last consumer unmounts.
 *
 * Before the first consumer anywhere on the page has mounted, the clock has
 * no value to give and the hook returns `NaN` — the sentinel a server render
 * and the hydration render that follows it are guaranteed to agree on, and
 * the one `formatRelativeTime` turns into an empty label rather than a wrong
 * one. Callers must therefore either pass the value straight to
 * `formatRelativeTime` (which guards it) or check `Number.isFinite` before
 * doing arithmetic with it. Every later consumer, including one that mounts
 * after the clock has been torn down and rebuilt, renders a real timestamp
 * immediately.
 */
export function useNow(refreshMs = 30_000): number {
	const value = useSyncExternalStore(sharedClock.subscribe, sharedClock.getValue, getServerNow);
	// An insertion effect rather than the render body, for the reason spelled
	// out on `useElapsed`'s copy above.
	const rendered = useLiveRef(value);
	const [, bump] = useReducer(bumpReducer, 0);

	useIsomorphicLayoutEffect(() => {
		const release = sharedClock.retain(refreshMs);
		// React subscribes to an external store in the passive phase, which
		// is a phase too late: the browser would paint one frame of the
		// pre-clock sentinel before the clock this effect just started is heard
		// from. Re-rendering here, in the layout phase, closes that frame.
		// Only the first consumer on a page can ever see the gap — from then
		// on the clock's last value survives its interval.
		if (sharedClock.getValue() !== rendered.current) bump();
		return release;
	}, [refreshMs, bump]);

	return value;
}

/**
 * The contract between the chat-message root and its parts.
 *
 * `ChatMessage` publishes a live, read-only view of the turn it is rendering;
 * every child reads it through context instead of having the same three values
 * threaded back down as props. The root rebuilds the object whenever one of
 * those values changes, which is what re-renders the parts below it — the React
 * counterpart of the Svelte context's live getters.
 */


/** What the root publishes. Children read it; only the root writes it. */
export interface ChatMessageContext {
	readonly role: "user" | "assistant" | "system";
	readonly streaming: boolean;
	readonly hovered: { readonly current: boolean };
	/**
	 * Whether this message plays sound cues — forwarded from the root's own
	 * `sound` prop. Optional so a part read outside a `ChatMessage` root
	 * (`message?.sound`) falls through to `undefined`, which is the correct
	 * "no sound" answer there too.
	 */
	readonly sound?: boolean;
}

/**
 * The context a part reads to find the root above it. The Svelte source
 * publishes it under a `Symbol` context key; React's own context object plays
 * that role here, so the exported name is kept and the value is a
 * `React.Context` rather than a symbol:
 *
 * ```tsx
 * const message = useContext(CHAT_MESSAGE_CONTEXT_KEY);
 * ```
 *
 * Read it as optional. Every shipped part does, so a part rendered outside a
 * root degrades instead of throwing.
 */
export const CHAT_MESSAGE_CONTEXT_KEY = createContext<ChatMessageContext | undefined>(undefined);
CHAT_MESSAGE_CONTEXT_KEY.displayName = "ChatMessageContext";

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

function clamp(value: number, min: number, max: number): number {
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
	let masterVolume = clamp(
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

			const volume = clamp(Number.isFinite(options.volume) ? (options.volume as number) : 1, 0, 1);
			const pitch = clamp(Number.isFinite(options.pitch) ? (options.pitch as number) : 0, -24, 24);
			const rate = clamp(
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
			const v = clamp(Number.isFinite(volume) ? volume : 0, 0, 1);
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
 * Props for ChatMessageAction
 */
export interface ChatMessageActionProps {
	/** Accessible name and tooltip. Required — the icon alone names nothing. */
	label: string;
	/** Called on click, before any confirmation label swaps in. */
	onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
	/** Pressed state for a toggle. Omit entirely for a plain button. */
	active?: boolean;
	/** Swapped in as the label for two seconds after a click, e.g. "Copied". */
	confirmLabel?: string;
	/** The icon. */
	children?: ReactNode;
	/** Additional CSS classes */
	className?: string;
}

/** How long the confirmation label holds before the button says what it does again. */
const CONFIRM_MS = 2000;

/** One icon button in the rail, optionally a toggle, optionally self-confirming. */
export function ChatMessageAction({
	label,
	onClick,
	active,
	confirmLabel,
	children,
	className,
}: ChatMessageActionProps) {
	// A loose action button — used outside a `ChatMessage` root — is silent:
	// there is no root `sound` prop to read, so this falls through to `false`.
	const message = useContext(CHAT_MESSAGE_CONTEXT_KEY);
	const playCue = useSoundCue(message?.sound ?? false);

	const [confirmed, setConfirmed] = useState(false);
	// A ref, not state: the timer must not wake anything that writes it.
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	function clearTimer() {
		if (timer.current !== undefined) {
			clearTimeout(timer.current);
			timer.current = undefined;
		}
	}

	// Reads nothing, so it runs once and its teardown is the unmount cleanup.
	useEffect(() => clearTimer, []);

	function handleClick(event: MouseEvent<HTMLButtonElement>) {
		// Press, never toggle-on/off: `active` is fully controlled by the caller,
		// so the post-click state is unknowable here.
		playCue("press");
		onClick?.(event);
		if (!confirmLabel) return;
		setConfirmed(true);
		// A second click restarts the window rather than inheriting the old deadline.
		clearTimer();
		timer.current = setTimeout(() => {
			setConfirmed(false);
			timer.current = undefined;
		}, CONFIRM_MS);
	}

	const currentLabel = confirmed && confirmLabel ? confirmLabel : label;

	return (
		<button
			type="button"
			className={cn(
				"text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-1 focus-visible:outline-none",
				active && "bg-muted text-foreground",
				className
			)}
			aria-label={currentLabel}
			title={currentLabel}
			aria-pressed={active}
			onClick={handleClick}
		>
			{children}
		</button>
	);
}

/**
 * Props for ChatMessageActions
 */
export interface ChatMessageActionsProps {
	/** Keep the rail on screen even when the message is neither hovered nor focused. */
	alwaysVisible?: boolean;
	/** The buttons — `ChatMessageAction` elements. */
	children?: ReactNode;
	/** Additional CSS classes */
	className?: string;
}

/** The rail of buttons under a turn, revealed on hover or focus. */
export function ChatMessageActions({
	alwaysVisible = false,
	children,
	className,
}: ChatMessageActionsProps) {
	// Undefined when the rail is used outside a ChatMessage: it then behaves as a
	// plain always-hidden-until-focused button group rather than throwing.
	const message = useContext(CHAT_MESSAGE_CONTEXT_KEY);

	const visible = alwaysVisible || (message?.hovered.current ?? false);

	return (
		<div
			className={cn(
				"ft-message-actions flex items-center gap-0.5",
				className,
				visible && "ft-visible"
			)}
			role="group"
			aria-label="Message actions"
		>
			{children}
		</div>
	);
}

/**
 * Props for ChatMessageBranches
 */
export interface ChatMessageBranchesProps {
	/** Which version is on screen, 1-based. */
	index: number;
	/** How many versions exist. */
	count: number;
	/** Asked to show another version, by 1-based index. Required — the navigator holds no state. */
	onNavigate: (index: number) => void;
	/** Additional CSS classes */
	className?: string;
}

const buttonClass =
	"text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:ring-1 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40";

/** The "2/3" version navigator that sits under a regenerated answer. */
export function ChatMessageBranches({
	index,
	count,
	onNavigate,
	className,
}: ChatMessageBranchesProps) {
	// Used to decide which edge the navigator hugs, and to read the root's
	// `sound` prop; absent context is fine for both.
	const message = useContext(CHAT_MESSAGE_CONTEXT_KEY);
	const playCue = useSoundCue(message?.sound ?? false);

	const atStart = index <= 1;
	const atEnd = index >= count;

	// One extracted step both arrows call: the edges are already disabled
	// natively, but a synthetic click bypasses that, so `next` is re-checked
	// against the real range before anything plays or fires.
	function navigate(next: number) {
		if (next < 1 || next > count) return;
		playCue("select");
		onNavigate(next);
	}

	return (
		<div
			className={cn(
				"text-muted-foreground flex items-center gap-0.5 text-xs",
				message?.role === "user" && "justify-end",
				className
			)}
			role="group"
			aria-label="Response versions"
		>
			<button
				type="button"
				className={buttonClass}
				aria-label="Previous version"
				disabled={atStart}
				onClick={() => navigate(index - 1)}
			>
				<svg
					className="size-3.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="m15 18-6-6 6-6" />
				</svg>
			</button>

			<span className="tabular-nums">
				{index}/{count}
			</span>

			<button
				type="button"
				className={buttonClass}
				aria-label="Next version"
				disabled={atEnd}
				onClick={() => navigate(index + 1)}
			>
				<svg
					className="size-3.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<path d="m9 6 6 6-6 6" />
				</svg>
			</button>
		</div>
	);
}

/**
 * Props for ChatMessage
 */
export interface ChatMessageProps {
	/** Who produced this turn. Drives alignment, chrome, and the accessible name. */
	role?: "user" | "assistant" | "system";
	/** The message body. Growing strings animate — see StreamingText's contract. */
	content?: string;
	/** Whether `content` is still arriving. Passed through to the body renderer. */
	streaming?: boolean;
	/** Render the body as markdown instead of a tinted plain-text stream. */
	markdown?: boolean;
	/** When the turn was produced. Rendered relative, with the exact time as its tooltip. */
	timestamp?: Date | number;
	/** Rendered beside the body: an image, initials, an icon. */
	avatar?: ReactNode;
	/** Replaces the default body rendering entirely. `content` is then ignored. */
	children?: ReactNode;
	/** Action buttons, in a rail that fades in on hover or focus. Put `ChatMessageActions` here. */
	actions?: ReactNode;
	/** Rendered under the body — where `ChatMessageBranches` belongs. */
	footer?: ReactNode;
	/** Additional CSS classes */
	className?: string;
	/**
	 * Plays press on a message action and select on a branch step,
	 * through the sound controller. Off by default; only audible once
	 * the user has enabled sound. Threaded to `ChatMessageAction` and
	 * `ChatMessageBranches` through context — enable it on one layer
	 * only, since a sound-enabled action nested inside another
	 * sound-enabled control would otherwise double-play.
	 */
	sound?: boolean;
}

const LABELS = {
	user: "User message",
	assistant: "Assistant message",
	system: "System message",
} as const;

/**
 * One turn in a conversation: an avatar, a body that can still be arriving, a
 * relative timestamp, an action rail and a footer.
 *
 * The root element arrives through the ref channel rather than a `ref` prop,
 * per PORTING.md — the Svelte source declares `ref = $bindable(null)`.
 */
export const ChatMessage = forwardRef<HTMLElement, ChatMessageProps>(function ChatMessage(
	{
		role = "assistant",
		content = "",
		streaming = false,
		markdown = false,
		timestamp,
		avatar,
		children,
		actions,
		footer,
		className,
		sound = false,
	},
	ref
) {
	// Pointer and focus are tracked separately and OR-ed: a pointer leaving the
	// message while a button inside it still holds focus must not yank the rail
	// out from under the keyboard.
	const [pointerInside, setPointerInside] = useState(false);
	const [focusInside, setFocusInside] = useState(false);
	const hovered = pointerInside || focusInside;

	// Rebuilt only when something a child reads actually changes — that rebuild
	// is what re-renders the rail and the branch navigator below.
	const context = useMemo<ChatMessageContext>(
		() => ({ role, streaming, hovered: { current: hovered }, sound }),
		[role, streaming, hovered, sound]
	);

	const isUser = role === "user";
	const isSystem = role === "system";

	const time =
		timestamp === undefined
			? undefined
			: timestamp instanceof Date
				? timestamp.getTime()
				: timestamp;
	const isValidTime = time !== undefined && Number.isFinite(time);

	// A message left mounted through a long-lived session must not freeze at
	// whatever age it had on first paint. `useNow` is the shared clock: a thread
	// of fifty messages costs one interval, and it stops once the last consumer
	// unmounts. `formatRelativeTime` is never called with a defaulted
	// `Date.now()` (convention C-7) — the clock's value is always passed in.
	const now = useNow();

	const relative = isValidTime ? formatRelativeTime(time as number, { now }) : "";
	const iso = isValidTime ? new Date(time as number).toISOString() : undefined;

	const body = children ?? <StreamingText text={content} streaming={streaming} markdown={markdown} />;

	return (
		<CHAT_MESSAGE_CONTEXT_KEY.Provider value={context}>
			<article
				ref={ref}
				className={cn(
					"ft-message flex w-full gap-3",
					isUser && "flex-row-reverse",
					isSystem && "justify-center",
					className
				)}
				data-role={role}
				aria-label={LABELS[role]}
				onPointerEnter={() => setPointerInside(true)}
				onPointerLeave={() => setPointerInside(false)}
				// React backs `onFocus`/`onBlur` with the native focusin/focusout
				// pair, so these are the `onfocusin`/`onfocusout` of the source:
				// they fire for a button focused anywhere inside the turn.
				onFocus={() => setFocusInside(true)}
				onBlur={() => setFocusInside(false)}
			>
				{isSystem ? (
					<div className="text-muted-foreground flex max-w-prose flex-col items-center gap-1 py-1 text-center">
						<div
							className="text-xs leading-relaxed text-balance"
							aria-live="polite"
							aria-atomic="true"
							aria-busy={streaming}
						>
							{body}
						</div>
						{relative ? (
							<time
								className="text-[0.6875rem] tabular-nums opacity-80"
								dateTime={iso}
								title={iso}
							>
								{relative}
							</time>
						) : null}
						{footer}
					</div>
				) : (
					<>
						{avatar ? <div className="ft-message-avatar mt-0.5 shrink-0">{avatar}</div> : null}

						<div
							className={cn(
								"flex min-w-0 flex-col gap-1.5",
								isUser ? "items-end" : "w-full",
								isUser && "ft-message-capped"
							)}
						>
							<div
								className={cn(
									"text-sm leading-relaxed",
									isUser && "rounded-2xl px-4 py-2.5",
									isUser && "ft-message-bubble"
								)}
								aria-live="polite"
								aria-atomic="true"
								aria-busy={streaming}
							>
								{body}
							</div>

							{relative || actions ? (
								<div className={cn("flex items-center gap-2", isUser && "flex-row-reverse")}>
									{relative ? (
										<time
											className="text-muted-foreground text-xs tabular-nums"
											dateTime={iso}
											title={iso}
										>
											{relative}
										</time>
									) : null}
									{actions}
								</div>
							) : null}

							{footer}
						</div>
					</>
				)}
			</article>
		</CHAT_MESSAGE_CONTEXT_KEY.Provider>
	);
});

// ---- upstream stylesheet (stream-text.css, markdown.css, streaming-text.css, chat-message.css, chat-message-actions.css), mounted once per document ----
const FANCY_UI_STYLES = `/* stream-text.css */
/*
 * Reduced motion gets plain text at its final colour: with the whole rule
 * behind the query there is no animation to shorten or fall back from.
 */
@media (prefers-reduced-motion: no-preference) {
	/*
	 * Anchored on the component's own root class. The source rule lived in a
	 * compiler-scoped block, so it only ever matched this component's own
	 * segments; a bare \`.ft-fresh\` in a shipped stylesheet would hand the
	 * 350ms tint to any consumer element that happens to carry the class.
	 */
	.ft-stream .ft-fresh {
		animation: ft-tint var(--ft-settle, 350ms) ease-out;
	}

	@keyframes ft-tint {
		from {
			color: var(--ft-tint-color, oklch(0.65 0.15 250));
			opacity: 0.6;
		}
		to {
			color: inherit;
			opacity: 1;
		}
	}
}

/* markdown.css */
/*
 * Typographic normalization, not a theme. Rendered markdown has to stay
 * legible in a host app whose reset has stripped list markers and heading
 * scale, so these defaults restore structure and nothing else — no palette,
 * no font stack, no spacing opinions beyond the flow rhythm. Every value the
 * host is likely to disagree with reads from a custom property first, and
 * colours are mixed from \`currentColor\` so a dark surface needs no override.
 *
 * The Svelte source scoped these rules through the compiler; as plain CSS they
 * are global, so every rule is anchored on the component's own \`.ft-md*\`
 * classes — the same names the source uses, which are already specific enough
 * to need no port-added anchor. The blockquote branch renders the component
 * recursively and a recursive instance carries the same \`.ft-md\` root class,
 * so the block rules reach quoted content exactly as they did before.
 *
 * Both halves live here: \`Markdown.tsx\` owns the block marks, \`MarkdownInline.tsx\`
 * the inline ones (code spans, links), and the contract ships one stylesheet.
 * It stays colocated with the two components that import it, which is why it
 * moved down with them into \`internals/markdown/\` — see the header of
 * \`Markdown.tsx\` for why that directory exists.
 */

.ft-md {
	line-height: 1.6;
}

/* One rhythm for every block, whatever margins the UA or reset supplies. */
.ft-md > * {
	margin: 0;
}

.ft-md > * + * {
	margin-block-start: 0.75em;
}

.ft-md > * + .ft-md-h {
	margin-block-start: 1.25em;
}

.ft-md > * + .ft-md-hr,
.ft-md > .ft-md-hr + * {
	margin-block-start: 1em;
}

.ft-md-h {
	font-weight: 600;
	line-height: 1.25;
}

.ft-md-h[data-depth="1"] {
	font-size: 1.5em;
}

.ft-md-h[data-depth="2"] {
	font-size: 1.3em;
}

.ft-md-h[data-depth="3"] {
	font-size: 1.15em;
}

.ft-md-h[data-depth="4"] {
	font-size: 1.05em;
}

.ft-md-h[data-depth="5"] {
	font-size: 1em;
}

.ft-md-h[data-depth="6"] {
	font-size: 0.95em;
}

.ft-md-ul {
	list-style: disc;
	padding-inline-start: 1.5em;
}

.ft-md-ol {
	list-style: decimal;
	padding-inline-start: 1.5em;
}

.ft-md-quote {
	border-inline-start: 3px solid
		var(--ft-md-quote-border, color-mix(in oklab, currentColor 25%, transparent));
	padding-inline-start: 0.75em;
	color: var(--ft-md-quote-color, color-mix(in oklab, currentColor 75%, transparent));
}

.ft-md-pre {
	background: var(--ft-md-code-bg, color-mix(in oklab, currentColor 8%, transparent));
	border-radius: 6px;
	padding: 0.75em 1em;
	overflow-x: auto;
	font-size: 0.9em;
	line-height: 1.5;
}

/* The wrapper scrolls so a wide table never widens the whole message. */
.ft-md-table-scroll {
	overflow-x: auto;
}

.ft-md-table {
	border-collapse: collapse;
}

.ft-md-table th,
.ft-md-table td {
	border: 1px solid var(--ft-md-border, color-mix(in oklab, currentColor 15%, transparent));
	padding: 0.35em 0.6em;
}

.ft-md-table th {
	font-weight: 600;
}

.ft-md-hr {
	border: 0;
	border-block-start: 1px solid
		var(--ft-md-border, color-mix(in oklab, currentColor 15%, transparent));
}

/*
 * The inline half of the markdown defaults. Both marks below go invisible under
 * a reset that strips link underlines and code backgrounds, which is what makes
 * them worth shipping. Colours mix from \`currentColor\` so they follow the
 * surface, and both read from a custom property first so a host can restyle them.
 */

.ft-md-code {
	background: var(--ft-md-code-bg, color-mix(in oklab, currentColor 8%, transparent));
	border-radius: 4px;
	padding: 0.1em 0.35em;
	font-size: 0.9em;
}

.ft-md-link {
	color: var(--ft-md-link, inherit);
	text-decoration: underline;
	text-underline-offset: 2px;
}

.ft-md-link:hover {
	opacity: 0.8;
}

/* streaming-text.css */
.ft-streaming-text {
	display: inline;
}

/*
 * Markdown renders block children, which need a block box to lay out in.
 */
.ft-streaming-block {
	display: block;
}

/*
 * Falls back to currentColor rather than the tint's own blue default: an
 * untinted stream should not grow a coloured cursor, but a tinted one reads
 * as a single gesture when the cursor matches what it is depositing.
 */
.ft-streaming-cursor {
	display: inline-block;
	inline-size: 0.5em;
	block-size: 1em;
	margin-inline-start: 0.12em;
	vertical-align: text-bottom;
	border-radius: 1px;
	background: var(--ft-tint-color, currentColor);
	opacity: 0.75;
}

/*
 * Reduced motion keeps the cursor as a steady block: it still marks where the
 * next character lands, it just stops flashing.
 */
@media (prefers-reduced-motion: no-preference) {
	.ft-streaming-cursor {
		animation: ft-streaming-blink 1.05s steps(1, end) infinite;
	}

	@keyframes ft-streaming-blink {
		0%,
		50% {
			opacity: 0.75;
		}
		50.01%,
		100% {
			opacity: 0;
		}
	}
}

/* chat-message.css */
/*
 * A user turn is a bubble; an assistant turn is plain flow, the way a written
 * answer reads. Only the bubble is capped, so a long answer uses the column it
 * was given instead of being squeezed into a column-and-a-bit.
 *
 * Both rules are anchored on \`.ft-message\`, the component's own root class:
 * the Svelte compiler scoped them, plain CSS is global, and the descendant
 * selector restores exactly the reach the scoped rules had.
 */
.ft-message .ft-message-capped {
	max-inline-size: var(--ft-message-max-width, 85%);
}

.ft-message .ft-message-bubble {
	background: var(--ft-message-user-bg, color-mix(in oklab, currentColor 8%, transparent));
	color: var(--ft-message-user-fg, inherit);
}

/* chat-message-actions.css */
/*
 * Hidden by opacity rather than display: the rail keeps its box, so revealing
 * it never reflows the message underneath. It stays focusable while invisible,
 * which is the point of the \`:focus-within\` rule — a keyboard user tabbing
 * into it makes it appear.
 */
.ft-message-actions {
	opacity: 0;
}

.ft-message-actions.ft-visible,
.ft-message-actions:focus-within {
	opacity: 1;
}

/*
 * There is no hover on a touch screen, so gating on it would hide the actions
 * for good. Those pointers get a permanently visible rail.
 */
@media (hover: none) {
	.ft-message-actions {
		opacity: 1;
	}
}

@media (prefers-reduced-motion: no-preference) {
	.ft-message-actions {
		transition: opacity 150ms ease;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-chat-message-styles")) {
	const style = document.createElement("style");
	style.id = "ft-chat-message-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default ChatMessage
