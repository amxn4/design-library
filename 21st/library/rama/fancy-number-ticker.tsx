"use client"

// NumberTicker — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useInsertionEffect, useRef, useEffect, useState } from "react"
import { cn } from "@/lib/utils"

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
 * NumberTicker - Animated number counter
 *
 * Animates a number from 0 to `value` (or vice versa) with easing.
 * Triggers when the element enters the viewport via IntersectionObserver.
 * Formatted using Intl.NumberFormat.
 */
export interface NumberTickerProps {
	/** Target number to animate to */
	value?: number;
	/** Animation direction: "up" counts 0→value, "down" counts value→0 */
	direction?: "up" | "down";
	/** Animation duration in ms */
	duration?: number;
	/** Delay before animation starts (ms) */
	delay?: number;
	/** Number of decimal places to display */
	decimalPlaces?: number;
	/** Additional CSS classes */
	className?: string;
}

// Easing: easeOutCubic
function easeOutCubic(t: number): number {
	return 1 - Math.pow(1 - t, 3);
}

export function NumberTicker({
	value = 0,
	direction = "up",
	duration = 1000,
	delay = 0,
	decimalPlaces = 0,
	className,
}: NumberTickerProps) {
	const spanRef = useRef<HTMLSpanElement | null>(null);
	const [displayValue, setDisplayValue] = useState(0);
	const displayValueRef = useRef(0);
	const hasAnimatedRef = useRef(false);
	const animationFrameIdRef = useRef<number | null>(null);

	const initialValue = direction === "down" ? value : 0;

	function setDisplay(next: number) {
		displayValueRef.current = next;
		setDisplayValue(next);
	}

	// Identity-stable, so the []-deps mount effect and the re-animate effect always
	// run the latest render's closure without being rebuilt.
	const animate = useEventCallback((target: number) => {
		// One chain per instance: a target change mid-count cancels the frame still
		// in flight, so two interpolations never write `displayValue` on alternating
		// frames and the unmount cleanup always has the only live id to cancel.
		if (animationFrameIdRef.current !== null) {
			cancelAnimationFrame(animationFrameIdRef.current);
			animationFrameIdRef.current = null;
		}

		const start = displayValueRef.current;
		const startTime = performance.now() + delay;

		function tick(now: number) {
			if (now < startTime) {
				animationFrameIdRef.current = requestAnimationFrame(tick);
				return;
			}
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const easedProgress = easeOutCubic(progress);

			setDisplay(start + (target - start) * easedProgress);

			if (progress < 1) {
				animationFrameIdRef.current = requestAnimationFrame(tick);
			} else {
				animationFrameIdRef.current = null;
			}
		}

		animationFrameIdRef.current = requestAnimationFrame(tick);
	});

	// Live prop mirrors, so the observer callback reads the latest value/direction
	// exactly as the Svelte onMount closure does.
	const valueRef = useLiveRef(value);
	const directionRef = useLiveRef(direction);

	// Set initial display value
	useEffect(() => {
		if (!hasAnimatedRef.current) {
			setDisplay(initialValue);
		}
	}, [initialValue]);

	useEffect(() => {
		const node = spanRef.current;
		if (!node) return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
					hasAnimatedRef.current = true;
					const target = directionRef.current === "down" ? 0 : valueRef.current;
					animate(target);
					observer.disconnect();
				}
			},
			{ threshold: 0 }
		);

		observer.observe(node);

		return () => {
			observer.disconnect();
			if (animationFrameIdRef.current !== null) {
				cancelAnimationFrame(animationFrameIdRef.current);
				animationFrameIdRef.current = null;
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only observer; `animate` is identity-stable
	}, []);

	// Re-animate when value prop changes after initial animation
	const animTarget = direction === "down" ? 0 : value;
	useEffect(() => {
		if (hasAnimatedRef.current) {
			animate(animTarget);
		}
	}, [animTarget, animate]);

	const formattedValue = new Intl.NumberFormat("en-US", {
		minimumFractionDigits: decimalPlaces,
		maximumFractionDigits: decimalPlaces,
	}).format(Number(displayValue.toFixed(decimalPlaces)));

	return (
		<span
			ref={spanRef}
			className={cn(
				"number-ticker inline-block text-black tabular-nums dark:text-white",
				className
			)}
		>
			{formattedValue}
		</span>
	);
}

export default NumberTicker
