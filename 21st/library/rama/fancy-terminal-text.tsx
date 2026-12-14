"use client"

// TerminalText — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useCallback, useSyncExternalStore, useEffect, useMemo, useState } from "react"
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

export interface TerminalTextProps {
	lines: string[];
	speed?: number;
	delay?: number;
	cursor?: boolean;
	cursorChar?: string;
	glitch?: boolean;
	className?: string;
	onComplete?: () => void;
}

const GLITCH_GLYPHS = "アイウエオ@#$%&!?░▒▓█▄▀■□▪▫";

export function TerminalText({
	lines,
	speed = 40,
	delay = 0,
	cursor = true,
	cursorChar = "█",
	glitch = false,
	className,
	onComplete,
}: TerminalTextProps) {
	const [displayedLines, setDisplayedLines] = useState<string[]>([]);
	const [done, setDone] = useState(false);

	// Live preference. A flip to reduce while streaming snaps to all lines; a
	// flip once the stream is done changes nothing, so it never restarts or
	// completes twice.
	const reducedMotion = useReducedMotion();
	// The stream reads the preference when it starts, not as a dependency.
	const reducedMotionRef = useLiveRef(reducedMotion);
	// Mirrors `done` for the preference effect, and records the preference the
	// running stream was started under.
	const doneRef = useRef(false);
	const streamedReducedRef = useRef(false);

	// Latest-value refs so timeout callbacks read current values, matching the
	// Svelte closures over reactive props/state.
	const displayedLinesRef = useRef(displayedLines);
	displayedLinesRef.current = displayedLines;
	const glitchRef = useRef(glitch);
	glitchRef.current = glitch;
	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;

	// The stream reads the CURRENT list when it schedules, the way the source's
	// `streamLines()` closure reads the reactive `lines` prop.
	const linesRef = useLiveRef(lines);

	// The stream is keyed on the CONTENT, never on the `lines` array itself. The
	// array is an identity that a call site like `lines={["a", "b"]}` re-allocates
	// on every parent render; keying the effect on it would clear the pending
	// timeouts, wipe the typed-out text and restart the whole animation each time
	// the parent re-renders. The source restarts only when a tracked value really
	// changes, and an inline literal in a Svelte template is not one.
	// Serialised rather than joined, so `["ab"]` and `["a", "b"]` — which stream
	// differently — never collide on the same key.
	//
	// Keyed on `lines` REFERENCE identity via useMemo, not recomputed on every
	// call: the component body re-runs once per streamed character (each is
	// its own state update), and JSON.stringify over a long transcript on
	// every one of those internal renders is O(n²) in the stream length. A
	// fresh array from the parent (different identity) still re-serialises —
	// so equal-content-but-new-reference arrays keep comparing by content,
	// same as before — only re-renders that reuse the same array skip it.
	const linesKey = useMemo(() => JSON.stringify(lines), [lines]);

	// Glitch bookkeeping never drives markup, so it lives in a ref, not state.
	const glitchStateRef = useRef<{ lineIdx: number; charIdx: number; original: string } | null>(
		null
	);

	// Timeout pool owned by the stream: the character schedule, the done tick and
	// the 100ms glitch restores. Cleared whenever the stream restarts
	// (lines/speed/delay change) and on unmount. The self-rescheduling glitch
	// chain is NOT in here — see the glitch effect below.
	const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

	function scheduleTimeout(fn: () => void, ms: number) {
		const id = setTimeout(fn, ms);
		timeoutsRef.current.push(id);
		return id;
	}

	function clearAllTimeouts() {
		timeoutsRef.current.forEach(clearTimeout);
		timeoutsRef.current = [];
	}

	function glitchOnce() {
		const displayed = displayedLinesRef.current;
		if (displayed.length === 0) return;

		// Pick a random line with content
		const linesWithContent = displayed.map((l, i) => ({ l, i })).filter(({ l }) => l.length > 0);
		if (linesWithContent.length === 0) return;

		const { l, i } = linesWithContent[Math.floor(Math.random() * linesWithContent.length)]!;
		const charIdx = Math.floor(Math.random() * l.length);
		const original = l[charIdx]!;
		const fakeGlyph = GLITCH_GLYPHS[Math.floor(Math.random() * GLITCH_GLYPHS.length)];

		glitchStateRef.current = { lineIdx: i, charIdx, original };

		// Temporarily replace char in display, restore after 100ms
		setDisplayedLines((prev) =>
			prev.map((line, idx) => {
				if (idx !== i) return line;
				return line.slice(0, charIdx) + fakeGlyph + line.slice(charIdx + 1);
			})
		);

		scheduleTimeout(() => {
			const glitchState = glitchStateRef.current;
			if (glitchState && glitchState.lineIdx === i && glitchState.charIdx === charIdx) {
				setDisplayedLines((prev) =>
					prev.map((line, idx) => {
						if (idx !== i) return line;
						return line.slice(0, charIdx) + original + line.slice(charIdx + 1);
					})
				);
				glitchStateRef.current = null;
			}
		}, 100);
	}

	// Puts the original character back when a glitch is live. The loop is
	// stopped by a `glitch` or preference flip; the pending 100 ms restore then
	// finds no matching state and would leave the swapped glyph in place.
	function restoreGlitch() {
		const live = glitchStateRef.current;
		if (!live) return;
		glitchStateRef.current = null;
		const { lineIdx, charIdx, original } = live;
		setDisplayedLines((prev) =>
			prev.map((line, idx) =>
				idx === lineIdx ? line.slice(0, charIdx) + original + line.slice(charIdx + 1) : line
			)
		);
	}

	// The chain owns its own pending id and a cancelled flag, so its teardown
	// stops exactly the chain it started. Keeping it out of the stream's pool
	// means a lines/speed/delay restart no longer kills the loop, and a glitch
	// flip no longer leaves an orphaned chain running alongside the new one.
	function startGlitchLoop(chain: {
		cancelled: boolean;
		id: ReturnType<typeof setTimeout> | null;
	}) {
		const scheduleGlitch = () => {
			// Random interval between 2s and 4s
			const interval = 2000 + Math.random() * 2000;
			chain.id = setTimeout(() => {
				if (chain.cancelled) return;
				if (glitchRef.current) glitchOnce();
				scheduleGlitch();
			}, interval);
		};

		scheduleGlitch();
	}

	function showAllLines() {
		clearAllTimeouts();
		const all = [...linesRef.current];
		displayedLinesRef.current = all;
		setDisplayedLines(all);
		setDone(true);
		doneRef.current = true;
		onCompleteRef.current?.();
	}

	// React only to lines/speed/delay — changing glitch or the preference won't
	// restart the stream
	useEffect(() => {
		clearAllTimeouts();
		setDisplayedLines([]);
		displayedLinesRef.current = [];
		setDone(false);
		doneRef.current = false;
		glitchStateRef.current = null;
		streamedReducedRef.current = reducedMotionRef.current;

		// Reduced motion: no typing. One timeout at `delay` shows every line and
		// completes, so `onComplete` still fires and the text is all there.
		if (streamedReducedRef.current) {
			scheduleTimeout(showAllLines, delay);
			return () => {
				clearAllTimeouts();
			};
		}

		let totalDelay = delay;

		const streamed = linesRef.current;
		for (let lineIdx = 0; lineIdx < streamed.length; lineIdx++) {
			const line = streamed[lineIdx]!;

			// Push empty line placeholder
			const capturedIdx = lineIdx;
			scheduleTimeout(() => {
				setDisplayedLines((prev) => [...prev, ""]);
			}, totalDelay);

			// Stream characters one by one
			for (let charIdx = 0; charIdx < line.length; charIdx++) {
				const capturedChar = charIdx;
				const capturedLine = line;
				totalDelay += speed;
				scheduleTimeout(() => {
					setDisplayedLines((prev) =>
						prev.map((l, i) => (i === capturedIdx ? capturedLine.slice(0, capturedChar + 1) : l))
					);
				}, totalDelay);
			}

			// Small pause between lines
			totalDelay += speed * 3;
		}

		// Mark done
		scheduleTimeout(() => {
			setDone(true);
			doneRef.current = true;
			onCompleteRef.current?.();
		}, totalDelay);

		return () => {
			clearAllTimeouts();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [linesKey, speed, delay]);

	// A flip to reduce while the stream is still running shows every line now.
	useEffect(() => {
		if (!reducedMotion || doneRef.current || streamedReducedRef.current) return;
		streamedReducedRef.current = true;
		showAllLines();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [reducedMotion]);

	// React to glitch changes without restarting the stream
	useEffect(() => {
		// No glitch loop while reduced: it only adds movement.
		if (!glitch || reducedMotion) {
			restoreGlitch();
			return;
		}

		const chain: { cancelled: boolean; id: ReturnType<typeof setTimeout> | null } = {
			cancelled: false,
			id: null,
		};
		startGlitchLoop(chain);

		return () => {
			chain.cancelled = true;
			if (chain.id !== null) clearTimeout(chain.id);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [glitch, reducedMotion]);

	return (
		<div className={cn("terminal-text font-mono text-sm leading-relaxed", className)}>
			{displayedLines.map((line, i) => (
				<div key={i} className="min-h-[1.4em]">
					<span>{line}</span>
					{cursor && i === displayedLines.length - 1 && !done ? (
						<span className="cursor-blink">{cursorChar}</span>
					) : null}
				</div>
			))}
			{cursor && done ? (
				<div className="min-h-[1.4em]">
					<span className="cursor-blink">{cursorChar}</span>
				</div>
			) : null}
		</div>
	);
}

// ---- upstream stylesheet (terminal-text.css), mounted once per document ----
const FANCY_UI_STYLES = `/* terminal-text.css */
/* .terminal-text anchor is port-added: the source's compiler-scoped <style>
   had no root class, so the rules are anchored on the component slug to keep
   the generic .cursor-blink name from leaking globally. The keyframe name
   \`blink\` is kept identical to the source (part of the visual contract). */
/* The caret is a steady block first and a blinking one second. */
@media (prefers-reduced-motion: no-preference) {
	.terminal-text .cursor-blink {
		animation: blink 1s step-end infinite;
	}
}

@keyframes blink {
	0%,
	100% {
		opacity: 1;
	}
	50% {
		opacity: 0;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-terminal-text-styles")) {
	const style = document.createElement("style");
	style.id = "ft-terminal-text-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default TerminalText
