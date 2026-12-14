"use client"

// Focus — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useEffect, useLayoutEffect, useSyncExternalStore, useState, type CSSProperties } from "react"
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
 * Focus - Sentence with a roving focus frame
 *
 * Splits a sentence into words, blurs all but the current one, and moves a
 * cornered frame over the word in focus. Cycles automatically on an interval,
 * or follows the hovered word in manual mode.
 */
export interface FocusProps {
	/** Sentence to split into words */
	sentence?: string;
	/** Follow the hovered word instead of auto-cycling */
	manualMode?: boolean;
	/** Blur applied to out-of-focus words, in px */
	blurAmount?: number;
	/** Color of the focus frame corners */
	borderColor?: string;
	/** Focus transition duration in seconds */
	animationDuration?: number;
	/** Pause between auto-cycle steps in seconds */
	pauseBetweenAnimations?: number;
	/** Additional CSS classes */
	className?: string;
}

export function Focus({
	sentence = "Fancy Focus",
	manualMode = false,
	blurAmount = 5,
	borderColor = "green",
	animationDuration = 0.5,
	pauseBetweenAnimations = 1,
	className = "",
}: FocusProps) {
	const words = sentence.split(" ");
	const containerRef = useRef<HTMLDivElement | null>(null);
	const wordElements = useRef<(HTMLSpanElement | null)[]>([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [focusRect, setFocusRect] = useState({ x: 0, y: 0, width: 0, height: 0 });

	// The interval callback reads the live word count, as the Svelte closure
	// does over its derived value, without restarting the interval.
	const wordCount = useLiveRef(words.length);

	function handleMouseEnter(index: number) {
		if (manualMode) {
			setCurrentIndex(index);
		}
	}

	function handleMouseLeave() {
		if (manualMode) {
			setCurrentIndex(0);
		}
	}

	// Pre-paint, the counterpart of `$effect` + `tick()`: measures the current word
	// once the DOM reflects `currentIndex`, before the browser paints. Covers mount
	// too. A passive effect would paint the zero-size frame at the container origin
	// first, then transition it into place — a visible slide-and-grow from (0,0).
	useIsomorphicLayoutEffect(() => {
		const wordEl = wordElements.current[currentIndex];
		const container = containerRef.current;
		if (!wordEl || !container) return;
		const parentRect = container.getBoundingClientRect();
		const wordRect = wordEl.getBoundingClientRect();
		setFocusRect({
			x: wordRect.left - parentRect.left,
			y: wordRect.top - parentRect.top,
			width: wordRect.width,
			height: wordRect.height,
		});
	}, [currentIndex]);

	// Mount-only, as the Svelte side starts its interval in onMount: the timing
	// props are captured once and a later change does not restart the cycle. A
	// plain ref holds them — it is never written after the first render, so the
	// mount effect reads the same values a Svelte `onMount` closure would.
	const startupRef = useRef({ manualMode, animationDuration, pauseBetweenAnimations });
	useEffect(() => {
		const { manualMode, animationDuration, pauseBetweenAnimations } = startupRef.current;
		if (manualMode) return;
		const intervalMs = animationDuration * 1000 + pauseBetweenAnimations * 1000;
		const id = setInterval(() => {
			setCurrentIndex((index) => (index + 1) % wordCount.current);
		}, intervalMs);
		return () => clearInterval(id);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div ref={containerRef} className={cn("focus-container", className)}>
			{words.map((word, index) => (
				<span
					key={index}
					ref={(node) => {
						wordElements.current[index] = node;
					}}
					className={cn(
						"focus-word",
						manualMode && "manual",
						index === currentIndex && !manualMode && "active"
					)}
					style={
						{
							filter: index === currentIndex ? "blur(0px)" : `blur(${blurAmount}px)`,
							"--focus-duration": `${animationDuration}s`,
							"--border-color": borderColor,
						} as CSSProperties
					}
					onMouseEnter={() => handleMouseEnter(index)}
					onMouseLeave={handleMouseLeave}
				>
					{word}
				</span>
			))}

			<div
				className="focus-frame"
				style={
					{
						transform: `translate(${focusRect.x}px, ${focusRect.y}px)`,
						width: `${focusRect.width}px`,
						height: `${focusRect.height}px`,
						opacity: currentIndex >= 0 ? 1 : 0,
						"--focus-duration": `${animationDuration}s`,
						"--border-color": borderColor,
					} as CSSProperties
				}
			>
				<span className="corner top-left"></span>
				<span className="corner top-right"></span>
				<span className="corner bottom-left"></span>
				<span className="corner bottom-right"></span>
			</div>
		</div>
	);
}

// ---- upstream stylesheet (focus.css), mounted once per document ----
const FANCY_UI_STYLES = `/* focus.css */
/* Rules below .focus-container are anchored on the root class (port-added
   anchoring — the Svelte compiler scoped them; as plain CSS they would leak
   into any consumer element named .focus-word or .corner). See PORTING.md,
   styling rule 2. */
.focus-container {
	position: relative;
	display: flex;
	gap: 1em;
	justify-content: center;
	align-items: center;
	flex-wrap: wrap;
}

.focus-container .focus-word {
	position: relative;
	font-size: 3rem;
	font-weight: 900;
	cursor: pointer;
	transition: color 0.3s ease;
}

.focus-container .focus-word.active {
	filter: blur(0);
}

@media (prefers-reduced-motion: no-preference) {
	.focus-container .focus-word {
		transition:
			filter var(--focus-duration, 0.3s) ease,
			color 0.3s ease;
	}

	.focus-container .focus-frame {
		transition: all var(--focus-duration, 0.5s) ease;
	}
}

.focus-container .focus-frame {
	position: absolute;
	top: 0;
	left: 0;
	pointer-events: none;
	box-sizing: content-box;
	border: none;
}

.focus-container .corner {
	position: absolute;
	width: 1rem;
	height: 1rem;
	border: 3px solid var(--border-color, #fff);
	filter: drop-shadow(0px 0px 4px var(--border-color, #fff));
	border-radius: 3px;
	transition: none;
}

.focus-container .top-left {
	top: -10px;
	left: -10px;
	border-right: none;
	border-bottom: none;
}

.focus-container .top-right {
	top: -10px;
	right: -10px;
	border-left: none;
	border-bottom: none;
}

.focus-container .bottom-left {
	bottom: -10px;
	left: -10px;
	border-right: none;
	border-top: none;
}

.focus-container .bottom-right {
	bottom: -10px;
	right: -10px;
	border-left: none;
	border-top: none;
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-focus-styles")) {
	const style = document.createElement("style");
	style.id = "ft-focus-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default Focus
