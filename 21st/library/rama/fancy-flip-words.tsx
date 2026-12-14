"use client"

// FlipWords — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useCallback, useSyncExternalStore, useEffect, useState, type CSSProperties } from "react"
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

/**
 * FlipWords - Cycling word animation
 *
 * Cycles through an array of words with per-letter fade-in animation.
 * Each word fades in letter-by-letter, stays visible for `duration` ms,
 * then scales/blurs out before the next word appears.
 */
export interface FlipWordsProps {
	/** Array of words to cycle through */
	words: string[];
	/** Time each word stays visible (ms) */
	duration?: number;
	/** Additional CSS classes */
	className?: string;
}

const EXIT_MS = 600;

export function FlipWords({ words, duration = 3000, className }: FlipWordsProps) {
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isExiting, setIsExiting] = useState(false);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const exitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const currentWord = words[currentIndex] ?? "";
	const splitWords = currentWord.split(" ").map((word) => ({
		word,
		letters: word.split(""),
	}));

	// The pending timeouts read the CURRENT list, the way the source's closures
	// read the reactive `words` prop at fire time.
	const wordsRef = useLiveRef(words);

	// `words.length`, never `words` itself. The array is an identity that a call
	// site like `words={["Hello", "World"]}` re-allocates on every parent render;
	// keying the schedule on it would clear the pending timeout and re-arm a fresh
	// `duration` wait each time, so a parent re-rendering faster than `duration`
	// would stop the words flipping altogether. The source re-schedules only when
	// a tracked value actually changes, and `wordCount` is what its `< 2` guard
	// reads.
	const wordCount = words.length;

	// Reduced motion keeps the current word: nothing is scheduled, and a flip
	// back re-arms the cycle because the effect depends on the preference.
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		if (reducedMotion) {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
			timeoutRef.current = null;
			return;
		}
		// Re-schedule whenever a new word becomes active (not during exit).
		if (isExiting) return;
		if (wordCount < 2) return;
		if (timeoutRef.current) clearTimeout(timeoutRef.current);
		timeoutRef.current = setTimeout(() => {
			if (wordsRef.current.length < 2) return;
			setIsExiting(true);
			if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
			exitTimeoutRef.current = setTimeout(() => {
				setIsExiting(false);
				// `words` can shrink to empty while this exit animation is in
				// flight (a parent clearing/reloading the list). Re-check the
				// CURRENT length here rather than trusting the length captured
				// when the timeout was armed: `% 0` is NaN, and once NaN lands
				// in state every future `(index + 1) % length` is NaN too — the
				// component would stay blank forever, even after `words` is
				// repopulated. Deferring to index 0 lets it resume normally.
				const length = wordsRef.current.length;
				setCurrentIndex((index) => (length === 0 ? 0 : (index + 1) % length));
			}, EXIT_MS);
		}, duration);
	}, [currentIndex, duration, isExiting, reducedMotion, wordCount, wordsRef]);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
			if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
		};
	}, []);

	return (
		<div className="flip-words relative inline-block px-2">
			<div
				key={currentIndex}
				className={cn(
					"relative z-10 inline-block text-left text-neutral-900 dark:text-neutral-100",
					isExiting ? "flip-words-exit" : "flip-words-enter",
					className
				)}
			>
				{splitWords.map((wordObj, wordIndex) => (
					<span
						key={wordObj.word + wordIndex}
						className="flip-words-word inline-block whitespace-nowrap"
						style={{ "--flip-words-word-delay": `${wordIndex * 0.3}s` } as CSSProperties}
					>
						{wordObj.letters.map((letter, letterIndex) => (
							<span
								key={wordObj.word + letterIndex}
								className="flip-words-letter inline-block"
								style={
									{
										"--flip-words-letter-delay": `${wordIndex * 0.3 + letterIndex * 0.05}s`,
									} as CSSProperties
								}
							>
								{letter}
							</span>
						))}
						{/* Explicit space: the source markup carries a collapsible space between
						    the letters and the trailing non-breaking space, and JSX drops the
						    newline-bearing whitespace that would otherwise stand in for it. */}{" "}
						<span className="inline-block">&nbsp;</span>
					</span>
				))}
			</div>
		</div>
	);
}

// ---- upstream stylesheet (flip-words.css), mounted once per document ----
const FANCY_UI_STYLES = `/* flip-words.css */
/* Keyframe names are part of the visual contract (referenced by the
   gated rules below) — keep them identical to the source. */
@keyframes flipFadeInWord {
	0% {
		opacity: 0;
		transform: translateY(10px);
		filter: blur(8px);
	}
	100% {
		opacity: 1;
		transform: translateY(0);
		filter: blur(0);
	}
}

@keyframes flipFadeInLetter {
	0% {
		opacity: 0;
		transform: translateY(10px);
		filter: blur(8px);
	}
	100% {
		opacity: 1;
		transform: translateY(0);
		filter: blur(0);
	}
}

@keyframes flipEnterWord {
	0% {
		opacity: 0;
		transform: translateY(10px);
	}
	100% {
		opacity: 1;
		transform: translateY(0);
	}
}

@keyframes flipExitWord {
	0% {
		opacity: 1;
		transform: translateY(0);
		filter: blur(0);
	}
	100% {
		opacity: 0;
		transform: translateY(-10px);
		filter: blur(8px);
	}
}

.flip-words {
	--flip-words-ms: 0.6s;
}

/* Rules anchored on the .flip-words root class (compiler scoping in the
   source; plain CSS is global). */
/* Resting state is the ungated default: the current word is visible and in
   place. The hidden start and every fade/flip belong to this gate. */
@media (prefers-reduced-motion: no-preference) {
	.flip-words .flip-words-word {
		opacity: 0;
		animation: flipFadeInWord 0.3s ease forwards;
		animation-delay: var(--flip-words-word-delay, 0s);
	}

	.flip-words .flip-words-letter {
		opacity: 0;
		animation: flipFadeInLetter 0.2s ease forwards;
		animation-delay: var(--flip-words-letter-delay, 0s);
	}

	.flip-words .flip-words-enter {
		animation: flipEnterWord var(--flip-words-ms) ease-in-out forwards;
	}

	.flip-words .flip-words-exit {
		animation: flipExitWord var(--flip-words-ms) ease-in-out forwards;
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-flip-words-styles")) {
	const style = document.createElement("style");
	style.id = "ft-flip-words-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default FlipWords
