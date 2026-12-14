"use client"

// Marquee — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useSyncExternalStore, useEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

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

export interface ReviewCardProps {
	img: string;
	name: string;
	username: string;
	body: string;
}

/** A ready-made card for testimonial-style marquees: a nested double frame,
 * a hairline shell holding a hairline inner panel. */
export function ReviewCard({ img, name, username, body }: ReviewCardProps) {
	return (
		<figure className="review-card relative flex w-72 shrink-0 flex-col rounded-2xl border p-1">
			<div className="review-card-inner relative flex-1 overflow-hidden rounded-[12px] border px-4 pt-3.5 pb-4">
				<span className="review-card-sheen" aria-hidden="true"></span>
				<div className="relative flex items-center gap-3">
					<img
						src={img}
						className="review-card-avatar size-8 rounded-full"
						width="32"
						height="32"
						alt=""
					/>
					<div className="flex min-w-0 flex-col leading-tight">
						<span className="review-card-name truncate text-[13px] font-medium tracking-[-0.01em]">
							{name}
						</span>
						<span className="review-card-handle truncate text-[12px]">{username}</span>
					</div>
				</div>
				<blockquote className="review-card-body relative mt-3 text-[13px] leading-relaxed">
					{body}
				</blockquote>
			</div>
		</figure>
	);
}

export interface MarqueeProps {
	/** Additional CSS classes */
	className?: string;
	/** Reverse the scroll direction */
	reverse?: boolean;
	/** Ease the conveyor to a stop while the pointer (or focus) is inside */
	pauseOnHover?: boolean;
	/** Scroll vertically instead of horizontally */
	vertical?: boolean;
	/** Number of copies of the children rendered on the track */
	repeat?: number;
	/** Dissolve items at both edges with a gradient mask */
	fade?: boolean;
	/** Speed multiplier applied on top of `--duration` (2 = twice as fast) */
	speed?: number;
	/** Content to repeat and scroll */
	children?: ReactNode;
}

/** Time constant (ms) of the exponential ease on playbackRate. The rate
 * covers ~97% of the distance to its target in 3.5τ ≈ 500 ms, which reads
 * as a conveyor braking and pulling away rather than a hard freeze. */
const EASE_TAU = 140;
const SETTLE_EPSILON = 0.002;
const DEFAULT_DURATION_MS = 40_000;

function parseDuration(raw: string): number {
	const match = /^\s*([\d.]+)\s*(ms|s)\s*$/i.exec(raw);
	if (!match) return DEFAULT_DURATION_MS;
	const value = Number.parseFloat(match[1] ?? "");
	if (!Number.isFinite(value) || value <= 0) return DEFAULT_DURATION_MS;
	return (match[2] ?? "s").toLowerCase() === "ms" ? value : value * 1000;
}

/**
 * The per-instance conveyor state. Hover state and the eased factor live
 * outside React's render cycle: they change every frame and nothing in the
 * markup depends on them.
 */
interface Conveyor {
	speed: number;
	pauseOnHover: boolean;
	engaged: boolean;
	factor: number;
	animations: Animation[];
	rafId: number;
	lastTs: number;
	/** Where the previous set of animations stood when it was torn down, as a
	 * position along the loop (0–1, independent of direction and duration), so
	 * a rebuild (reverse / vertical / repeat / class toggled) neither snaps to
	 * zero nor mirrors when the direction flips. */
	resumeAt: number | null;
	applyRate(): void;
	wake(): void;
	setEngaged(next: boolean): void;
}

function createConveyor(): Conveyor {
	const c: Conveyor = {
		speed: 1,
		pauseOnHover: false,
		engaged: false,
		factor: 1,
		animations: [],
		rafId: 0,
		lastTs: 0,
		resumeAt: null,
		applyRate() {
			const rate = c.speed * c.factor;
			for (const animation of c.animations) animation.playbackRate = rate;
		},
		wake() {
			if (!c.animations.length || c.rafId) return;
			c.lastTs = 0;
			c.rafId = requestAnimationFrame(tick);
		},
		setEngaged(next: boolean) {
			c.engaged = next && c.pauseOnHover;
			c.wake();
		},
	};

	function tick(ts: number) {
		const dt = c.lastTs ? Math.min(ts - c.lastTs, 64) : 16;
		c.lastTs = ts;
		const target = c.engaged ? 0 : 1;
		c.factor += (target - c.factor) * (1 - Math.exp(-dt / EASE_TAU));
		if (Math.abs(target - c.factor) < SETTLE_EPSILON) c.factor = target;
		c.applyRate();
		if (c.factor === target) {
			// Settled: the loop sleeps until the next enter/leave.
			c.rafId = 0;
			c.lastTs = 0;
			return;
		}
		c.rafId = requestAnimationFrame(tick);
	}

	return c;
}

export function Marquee({
	className,
	reverse = false,
	pauseOnHover = false,
	vertical = false,
	repeat = 4,
	fade = true,
	speed = 1,
	children,
}: MarqueeProps) {
	const reduced = useReducedMotion();
	const rootRef = useRef<HTMLDivElement>(null);
	/** True once the tracks are driven by script-owned animations; the CSS
	 * keyframe is switched off at that point so the two never stack. */
	const [upgraded, setUpgraded] = useState(false);

	const safeSpeed = Number.isFinite(speed) && speed > 0 ? speed : 1;

	const conveyorRef = useRef<Conveyor | null>(null);
	if (!conveyorRef.current) conveyorRef.current = createConveyor();
	const conveyor = conveyorRef.current;

	// A live `speed` change only needs the rate re-applied, not a rebuild.
	// Declared before the upgrade effect so a fresh build reads the current speed.
	useEffect(() => {
		conveyor.speed = safeSpeed;
		conveyor.applyRate();
	}, [conveyor, safeSpeed]);

	// Turning pauseOnHover off while hovered releases the brake.
	useEffect(() => {
		conveyor.pauseOnHover = pauseOnHover;
		if (!pauseOnHover && conveyor.engaged) conveyor.setEngaged(false);
	}, [conveyor, pauseOnHover]);

	// Upgrade the CSS conveyor to Web Animations so the speed can be eased.
	// Re-runs when direction, axis, copy count, class (a class swap may carry a
	// new --duration / --gap) or reduced-motion change.
	useEffect(() => {
		const el = rootRef.current;
		if (!el || reduced) return;
		if (typeof Element === "undefined" || typeof Element.prototype.animate !== "function") return;

		const styles = getComputedStyle(el);
		const duration = parseDuration(styles.getPropertyValue("--duration"));
		const gapPx = Number.parseFloat(vertical ? styles.rowGap : styles.columnGap) || 0;
		const axis = vertical ? "translateY" : "translateX";
		const keyframes: Keyframe[] = [
			{ transform: `${axis}(0)` },
			{ transform: `${axis}(calc(-100% - ${gapPx}px))` },
		];

		const tracks = Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-marquee-track]"));
		// Pick up where the motion already is, so the hand-off is seamless: the
		// previous script animation if this is a rebuild, otherwise the CSS
		// keyframe (whose clock runs `speed` times faster than ours).
		let startTime = 0;
		if (conveyor.resumeAt !== null) {
			startTime = (reverse ? 1 - conveyor.resumeAt : conveyor.resumeAt) * duration;
		} else {
			const running = tracks[0]?.getAnimations?.()[0];
			if (running && typeof running.currentTime === "number") {
				startTime = running.currentTime * conveyor.speed;
			}
		}

		conveyor.animations = tracks
			.map((track) =>
				track.animate(keyframes, {
					duration,
					iterations: Infinity,
					easing: "linear",
					direction: reverse ? "reverse" : "normal",
				})
			)
			.filter(Boolean);
		for (const animation of conveyor.animations) animation.currentTime = startTime % duration;
		conveyor.applyRate();
		setUpgraded(true);
		if (conveyor.factor !== (conveyor.engaged ? 0 : 1)) conveyor.wake();

		return () => {
			if (conveyor.rafId) cancelAnimationFrame(conveyor.rafId);
			conveyor.rafId = 0;
			const t = conveyor.animations[0]?.currentTime;
			if (typeof t === "number") {
				const progress = (t % duration) / duration;
				conveyor.resumeAt = reverse ? 1 - progress : progress;
			} else {
				conveyor.resumeAt = null;
			}
			for (const animation of conveyor.animations) animation.cancel?.();
			conveyor.animations = [];
			setUpgraded(false);
		};
	}, [conveyor, vertical, reverse, repeat, className, reduced]);

	function onFocusOut(event: FocusEvent<HTMLDivElement>) {
		if (!rootRef.current?.contains(event.relatedTarget as Node | null)) conveyor.setEngaged(false);
	}

	return (
		<div
			ref={rootRef}
			className={cn(
				"marquee group flex [gap:var(--gap)] overflow-hidden p-2 [--duration:40s] [--gap:1rem]",
				vertical ? "marquee-vertical flex-col" : "flex-row",
				fade && "marquee-fade",
				upgraded && "marquee-upgraded",
				className
			)}
			style={{ "--marquee-speed": safeSpeed } as CSSProperties}
			data-paused-on-hover={pauseOnHover ? "" : undefined}
			onPointerEnter={() => conveyor.setEngaged(true)}
			onPointerLeave={() => conveyor.setEngaged(false)}
			onFocus={() => conveyor.setEngaged(true)}
			onBlur={onFocusOut}
		>
			{Array.from({ length: repeat }, (_, index) => (
				<div
					key={index}
					data-marquee-track=""
					aria-hidden={index > 0 ? "true" : undefined}
					className={cn(
						"flex shrink-0 justify-around [gap:var(--gap)]",
						vertical ? "animate-marquee-vertical flex-col" : "animate-marquee flex-row",
						pauseOnHover ? "group-hover:[animation-play-state:paused]" : ""
					)}
					style={{ animationDirection: reverse ? "reverse" : "normal" } as CSSProperties}
				>
					{children}
				</div>
			))}
		</div>
	);
}

// ---- upstream stylesheet (marquee.css, review-card.css), mounted once per document ----
const FANCY_UI_STYLES = `/* marquee.css */
/* Anchored on the source's root class \`.marquee\` (the Svelte compiler scoped
   these rules; as plain CSS they would leak into any consumer element named
   .animate-marquee). See PORTING.md, styling rule 2. */
.marquee > .animate-marquee {
	animation: marquee calc(var(--duration) / var(--marquee-speed, 1)) linear infinite;
	will-change: transform;
}

.marquee > .animate-marquee-vertical {
	animation: marquee-vertical calc(var(--duration) / var(--marquee-speed, 1)) linear infinite;
	will-change: transform;
}

/* Script-owned animations have taken over: silence the CSS keyframe so the
   track is not moved twice. */
.marquee.marquee-upgraded > .animate-marquee,
.marquee.marquee-upgraded > .animate-marquee-vertical {
	animation: none;
}

/* Edge fades: an eased (not linear) alpha ramp, so items dissolve into the
   edge instead of hitting a visible line. Width via --marquee-fade. */
.marquee.marquee-fade {
	--_fade: var(--marquee-fade, 12%);
	--_mask: linear-gradient(
		to right,
		transparent,
		rgb(0 0 0 / 0.1) calc(var(--_fade) * 0.25),
		rgb(0 0 0 / 0.4) calc(var(--_fade) * 0.5),
		rgb(0 0 0 / 0.8) calc(var(--_fade) * 0.75),
		#000 var(--_fade),
		#000 calc(100% - var(--_fade)),
		rgb(0 0 0 / 0.8) calc(100% - var(--_fade) * 0.75),
		rgb(0 0 0 / 0.4) calc(100% - var(--_fade) * 0.5),
		rgb(0 0 0 / 0.1) calc(100% - var(--_fade) * 0.25),
		transparent
	);
	-webkit-mask-image: var(--_mask);
	mask-image: var(--_mask);
}

.marquee.marquee-fade.marquee-vertical {
	--_mask: linear-gradient(
		to bottom,
		transparent,
		rgb(0 0 0 / 0.1) calc(var(--_fade) * 0.25),
		rgb(0 0 0 / 0.4) calc(var(--_fade) * 0.5),
		rgb(0 0 0 / 0.8) calc(var(--_fade) * 0.75),
		#000 var(--_fade),
		#000 calc(100% - var(--_fade)),
		rgb(0 0 0 / 0.8) calc(100% - var(--_fade) * 0.75),
		rgb(0 0 0 / 0.4) calc(100% - var(--_fade) * 0.5),
		rgb(0 0 0 / 0.1) calc(100% - var(--_fade) * 0.25),
		transparent
	);
}

@keyframes marquee {
	from {
		transform: translateX(0);
	}
	to {
		transform: translateX(calc(-100% - var(--gap)));
	}
}

@keyframes marquee-vertical {
	from {
		transform: translateY(0);
	}
	to {
		transform: translateY(calc(-100% - var(--gap)));
	}
}

/* Reduced motion: a still row with the same composition — edge fades stay. */
@media (prefers-reduced-motion: reduce) {
	.marquee > .animate-marquee,
	.marquee > .animate-marquee-vertical {
		animation: none;
		will-change: auto;
	}
}

/* review-card.css */
/* Anchored on the source's root class \`.review-card\`. The Svelte compiler
   scoped these rules; here every selector starts from that class. */
.review-card {
	--_shell: var(--review-card-shell, #f4f4f5);
	--_panel: var(--review-card-panel, #fafafa);
	--_panel-hover: var(--review-card-panel-hover, #ffffff);
	--_line: var(--review-card-line, rgba(0, 0, 0, 0.08));
	--_ink: var(--review-card-ink, #18181b);
	--_muted: var(--review-card-muted, #71717a);
	--_body: var(--review-card-body, #52525b);
	--_lift: rgba(255, 255, 255, 1);
	background: var(--_shell);
	border-color: var(--_line);
	transition:
		border-color 300ms cubic-bezier(0.4, 0, 0.2, 1),
		background-color 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.dark .review-card {
	--_shell: var(--review-card-shell, #0e0e10);
	--_panel: var(--review-card-panel, #141416);
	--_panel-hover: var(--review-card-panel-hover, #17171a);
	--_line: var(--review-card-line, rgba(255, 255, 255, 0.08));
	--_ink: var(--review-card-ink, #f4f4f5);
	--_muted: var(--review-card-muted, #71717a);
	--_body: var(--review-card-body, #a1a1aa);
	--_lift: rgba(255, 255, 255, 0.1);
}

.review-card .review-card-inner {
	background: var(--_panel);
	border-color: color-mix(in oklab, var(--_line) 75%, transparent);
	box-shadow: inset 0 1px 0 transparent;
	transition:
		box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1),
		background-color 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* Hover: a quiet top-edge highlight, as if the card caught light from above. */
.review-card:hover .review-card-inner {
	background: var(--_panel-hover);
	box-shadow:
		inset 0 1px 0 var(--_lift),
		0 1px 2px rgba(0, 0, 0, 0.04),
		0 6px 16px -8px rgba(0, 0, 0, 0.1);
}

.review-card .review-card-sheen {
	position: absolute;
	inset: 0 0 auto 0;
	height: 60%;
	pointer-events: none;
	background: radial-gradient(
		120% 90% at 50% 0%,
		color-mix(in oklab, var(--_lift) 60%, transparent),
		transparent 70%
	);
	opacity: 0;
	transition: opacity 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.review-card:hover .review-card-sheen {
	opacity: 1;
}

.review-card .review-card-avatar {
	background: var(--_shell);
	box-shadow:
		0 0 0 2px var(--_panel),
		0 0 0 3px var(--_line);
}

@media (prefers-reduced-motion: reduce) {
	.review-card,
	.review-card .review-card-inner,
	.review-card .review-card-sheen {
		transition: none;
	}
}

.review-card .review-card-name {
	color: var(--_ink);
}

.review-card .review-card-handle {
	color: var(--_muted);
}

.review-card .review-card-body {
	color: var(--_body);
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-marquee-styles")) {
	const style = document.createElement("style");
	style.id = "ft-marquee-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default Marquee
