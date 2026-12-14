"use client"

// Dock — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useCallback, useSyncExternalStore, createContext, useContext, useState, type RefCallback, type ReactNode, useEffect, useMemo, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"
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

export type DataOrientation = "vertical" | "horizontal";
export type Direction = "top" | "middle" | "bottom";

export interface DockContext {
	/**
	 * The pointer's VIEWPORT X (`clientX`), `Infinity` when the pointer is
	 * outside the dock. Viewport, not page, because `DockIcon` measures itself
	 * with `getBoundingClientRect()`, which is viewport-relative. In a box
	 * rather than as a bare number — the shape the source publishes, kept
	 * verbatim so the exported type is unchanged.
	 *
	 * There the box exists so children can read a reactive update through a
	 * stable object; here the box is REBUILT by `Dock` on every pointer frame,
	 * because a mutated object is invisible to React and the new identity is
	 * exactly what re-renders the icons. Only `Dock` ever writes it.
	 */
	mouseX: { current: number };
	/** The pointer's viewport Y (`clientY`). Same box treatment as `mouseX`. */
	mouseY: { current: number };
	magnification: number;
	distance: number;
	orientation: DataOrientation;
	/**
	 * False when the visitor asked for reduced motion, or when the device has no
	 * real pointer to track. `Dock` owns the two media queries behind it and
	 * `DockIcon` reads it before sizing itself. Read-only: only `Dock` may
	 * write it.
	 */
	readonly magnify: boolean;
	/**
	 * Whether each icon casts its soft floor reflection (the contact shadow /
	 * glow ellipse under it). Mirrors the `reflection` prop on `Dock`.
	 */
	readonly reflection: boolean;
}

/**
 * The context `DockIcon` and `DockSeparator` read to find their dock. The
 * source publishes it under a `Symbol` context key; React's own context object
 * plays that role here, so the name is kept and the value is a `React.Context`
 * rather than a symbol.
 *
 * Not re-exported from `index.ts`, because the source's barrel does not export
 * its key either.
 */
export const DOCK_CONTEXT_KEY = createContext<DockContext | undefined>(undefined);
DOCK_CONTEXT_KEY.displayName = "DockContext";

/**
 * Required, not optional: both children read `context.orientation` with no
 * guard, so one rendered outside a `Dock` throws either way. A named error says
 * what went wrong instead of leaving a bare property-of-undefined TypeError.
 */
export function useDockContext(): DockContext {
	const context = useContext(DOCK_CONTEXT_KEY);
	if (context === undefined) {
		throw new Error("DockContext is missing: this component must be rendered inside a <Dock>.");
	}
	return context;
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

/** Resting edge length of every icon, in pixels. */
export const DOCK_BASE_SIZE = 40;

/**
 * The magnification curve: a cosine bell rather than a straight line.
 * Full `magnification` under the pointer, easing smoothly to nothing at
 * `distance`, with a flat top and flat shoulders — so neighbours swell and
 * settle instead of forming a tent. Pure, so every framework shares the exact
 * numbers.
 */
export function dockIconSize(offset: number, magnification: number, distance: number): number {
	if (!distance || !magnification || !Number.isFinite(offset)) return DOCK_BASE_SIZE;
	const t = Math.min(Math.max(Math.abs(offset) / distance, 0), 1);
	return DOCK_BASE_SIZE + magnification * 0.5 * (1 + Math.cos(Math.PI * t));
}

export interface DockIconProps {
	/** Additional CSS classes */
	className?: string;
	/** The icon's content. */
	children?: ReactNode;
}

/**
 * One item in a `Dock`, sized from its distance to the pointer, with a floor
 * reflection and an indicator dot when it is the icon under the pointer.
 *
 * The node arrives through `useElementRef` rather than a plain `useRef`: the
 * size is computed while rendering, so the component has to re-render once the
 * element actually exists. Before it does, the offset is `Infinity` and the
 * icon renders at its resting 40px — which is also the size it has at mount,
 * with the pointer still at `Infinity`, so nothing moves on that extra render.
 */
export function DockIcon({ className = "", children }: DockIconProps) {
	const context = useDockContext();

	const [node, iconRef] = useElementRef<HTMLDivElement>();

	// Signed offset from the icon's centre to the pointer along the dock's
	// main axis, plus the icon's own half-extent on that axis. Both in viewport
	// coordinates, the same frame `Dock` records the pointer in.
	function measure(): { offset: number; half: number } {
		const vertical = context.orientation === "vertical";
		const pointer = vertical ? context.mouseY.current : context.mouseX.current;
		// Pointer outside the dock (or never tracked, as on a device that
		// cannot hover): skip the `getBoundingClientRect()` entirely.
		if (!node || !Number.isFinite(pointer)) return { offset: Infinity, half: 0 };

		const bounds = node.getBoundingClientRect();
		return vertical
			? { offset: pointer - bounds.y - bounds.height / 2, half: bounds.height / 2 }
			: { offset: pointer - bounds.x - bounds.width / 2, half: bounds.width / 2 };
	}

	const probe = measure();

	const iconSize = context.magnify
		? dockIconSize(probe.offset, context.magnification, context.distance)
		: DOCK_BASE_SIZE;

	// The icon the pointer is over (within its own half-extent) gets the
	// indicator dot. Works under reduced motion too — only the size is frozen.
	const active = Math.abs(probe.offset) <= probe.half && probe.half > 0;

	return (
		<div
			ref={iconRef}
			className={`dock-icon relative z-[1] flex aspect-square cursor-pointer items-center justify-center rounded-full ${className}`}
			style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
			data-orientation={context.orientation}
			data-reflection={context.reflection || undefined}
			data-dock-active={active || undefined}
		>
			{children}
		</div>
	);
}

export interface DockSeparatorProps {
	/** Additional CSS classes */
	className?: string;
}

/**
 * A hairline that fades out at both ends, so it reads as a seam in the glass
 * rather than a bar laid on top of it. Laid across the dock's own axis.
 */
export function DockSeparator({ className = "" }: DockSeparatorProps) {
	const context = useDockContext();

	return (
		<div
			role="separator"
			aria-orientation={context.orientation === "vertical" ? "horizontal" : "vertical"}
			className={cn(
				"relative z-[1] block shrink-0 self-center",
				context.orientation === "vertical"
					? "h-px w-4/5 bg-gradient-to-r"
					: "h-4/5 w-px bg-gradient-to-b",
				"from-transparent via-black/15 to-transparent dark:via-white/15",
				className
			)}
		/>
	);
}

export interface DockProps {
	/** Additional CSS classes */
	className?: string;
	/** Maximum size increase in pixels. */
	magnification?: number;
	/** Pointer distance over which the magnification falls off. */
	distance?: number;
	/** Cross-axis alignment of the icons. */
	direction?: Direction;
	/** Dock orientation. */
	orientation?: DataOrientation;
	/** A soft pool of accent light inside the shelf that follows the pointer. */
	spotlight?: boolean;
	/** A soft contact shadow / glow ellipse under each icon that grows with it. */
	reflection?: boolean;
	/** Accessible name for the toolbar. */
	ariaLabel?: string;
	/** The `DockIcon`s and `DockSeparator`s. */
	children?: ReactNode;
}

/**
 * Everything one frame writes, in one piece of state so a frame is one update
 * rather than three. The source keeps the pointer in two `{ current }` boxes
 * and the shelf-local spot in two plain runes; here the boxes are rebuilt from
 * this state on the context below.
 */
interface Tracked {
	/** Pointer, viewport coordinates; `Infinity` outside the dock. */
	x: number;
	y: number;
	/** Pointer inside the shelf, shelf-local pixels. Written to `--dock-x`/`--dock-y`. */
	spotX: number;
	spotY: number;
	hovering: boolean;
}

/**
 * An icon dock on a lit glass shelf: icons swell on a cosine curve as the
 * pointer approaches, a pool of light follows it across the shelf, and the
 * shelf edge brightens near it.
 *
 * No `ref` prop: the source exposes no bindable ref, and no rest props either —
 * it reads only these props and spreads nothing.
 */
export function Dock({
	className = "",
	magnification = 60,
	distance = 140,
	direction = "middle",
	orientation = "horizontal",
	spotlight = true,
	reflection = true,
	ariaLabel,
	children,
}: DockProps) {
	const [tracked, setTracked] = useState<Tracked>({
		x: Infinity,
		y: Infinity,
		spotX: 0,
		spotY: 0,
		hovering: false,
	});

	const shelf = useRef<HTMLDivElement>(null);

	// The magnification is a JS-written inline `width`/`height` on each icon, so
	// a CSS media query cannot stop it — the driver has to. Neither query is
	// read during render or in a lazy initializer: `useMediaQuery` answers
	// `false` for the server render and the hydration render and only then goes
	// live, which is what keeps this SSR-safe as a one-liner.
	const reduced = useReducedMotion();
	// `any-hover`, not `hover`: the unprefixed feature describes only the
	// PRIMARY pointing device, so a hybrid laptop-tablet whose primary input is
	// touch answers `(hover: none)` even with a mouse plugged in — and the dock
	// would then ignore every real mouse move. `any-hover: none` is true only
	// when NO attached device can hover, which is the actual question here.
	// Touch on such a hybrid is suppressed by `pointerType` below instead.
	const coarse = useMediaQuery("(any-hover: none)");

	// One flag, two reasons: a visitor who asked for less motion, and a device
	// where nothing can hover at all (where the icons under a finger would
	// magnify around wherever the last tap happened to land). Either way the
	// icons keep their resting 40px.
	const magnify = !reduced && !coarse;

	// Tracking is wider than magnifying: under reduced motion the pointer is
	// still followed so the indicator dot can mark the icon under it — only the
	// size change is withheld. With nothing that can hover, nothing is tracked.
	const track = !coarse;

	// One frame in flight at most: every pointer event overwrites the pending
	// coordinates and the frame applies the latest pair. A leave is just a
	// pending `Infinity`, so a move and a leave in the same frame can never
	// land in the wrong order.
	const frame = useRef(0);
	const pending = useRef({ x: Infinity, y: Infinity });

	useEffect(
		() => () => {
			if (frame.current && typeof cancelAnimationFrame === "function") {
				cancelAnimationFrame(frame.current);
			}
			frame.current = 0;
		},
		[]
	);

	function flush() {
		frame.current = 0;
		const { x, y } = pending.current;
		if (Number.isFinite(x) && Number.isFinite(y)) {
			// Measured here, in the frame, not in the state updater: an updater
			// must stay pure, and the rect is read once per frame either way.
			const rect = shelf.current?.getBoundingClientRect();
			setTracked((prev) => ({
				x,
				y,
				spotX: rect ? x - rect.left : prev.spotX,
				spotY: rect ? y - rect.top : prev.spotY,
				hovering: true,
			}));
		} else {
			setTracked((prev) => ({ ...prev, x, y, hovering: false }));
		}
	}

	function queue(x: number, y: number) {
		pending.current = { x, y };
		if (!frame.current) frame.current = requestAnimationFrame(flush);
	}

	const context = useMemo<DockContext>(
		() => ({
			mouseX: { current: tracked.x },
			mouseY: { current: tracked.y },
			magnification,
			distance,
			orientation,
			magnify,
			reflection,
		}),
		[tracked.x, tracked.y, magnification, distance, orientation, magnify, reflection]
	);

	// Pointer events, not mouse events, for one reason: `pointerType`. A tap
	// synthesises a `mousemove` indistinguishable from a real one, so on a
	// device that CAN hover but is currently being touched, the mouse-event
	// version magnified around the last tap. Non-primary pointers are dropped
	// too — a second finger has no business moving the magnifier.
	//
	// clientX/clientY, not pageX/pageY: `DockIcon` measures itself with
	// `getBoundingClientRect()`, which is relative to the VIEWPORT. Page
	// coordinates add the scroll offset, so on a scrolled page every distance
	// was off by exactly that offset and the magnifier swelled somewhere the
	// pointer was not.
	function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
		if (!track) return;
		if (e.pointerType === "touch" || !e.isPrimary) return;
		queue(e.clientX, e.clientY);
	}

	// Deliberately ungated, unlike `onPointerMove`: if the preference or the
	// pointer type flips while a pointer is already inside the dock, the last
	// tracked position would otherwise stay stuck in `mouseX`/`mouseY` forever.
	// Resetting to Infinity is what returns every icon to its resting size.
	function onPointerLeave() {
		queue(Infinity, Infinity);
	}

	const directionClass =
		direction === "top" ? "items-start" : direction === "bottom" ? "items-end" : "items-center";

	const style = {
		"--dock-x": `${tracked.spotX}px`,
		"--dock-y": `${tracked.spotY}px`,
	} as CSSProperties;

	return (
		<DOCK_CONTEXT_KEY.Provider value={context}>
			<div
				ref={shelf}
				className={cn(
					"dock-shelf relative isolate mx-auto flex h-[58px] w-max gap-3 rounded-2xl border p-2 backdrop-blur-md backdrop-saturate-150",
					"border-black/[0.08] bg-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.05),0_14px_32px_-14px_rgba(0,0,0,0.22)]",
					"dark:border-white/[0.08] dark:bg-[rgba(20,20,22,0.7)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_0_rgba(0,0,0,0.5),0_18px_40px_-14px_rgba(0,0,0,0.8)]",
					orientation === "vertical" && "h-max w-[58px] flex-col",
					directionClass,
					className
				)}
				style={style}
				data-orientation={orientation}
				data-spotlight={spotlight || undefined}
				data-reflection={reflection || undefined}
				data-hover={tracked.hovering || undefined}
				onPointerMove={onPointerMove}
				onPointerLeave={onPointerLeave}
				role="toolbar"
				aria-label={ariaLabel}
				aria-orientation={orientation}
				tabIndex={0}
			>
				<span className="dock-deco" aria-hidden="true">
					{spotlight && (
						<>
							<span className="dock-spot" />
							<span className="dock-rim">
								<span className="dock-rim-light" />
							</span>
						</>
					)}
					<span className="dock-frame" />
				</span>
				{children}
			</div>
		</DOCK_CONTEXT_KEY.Provider>
	);
}

// ---- upstream stylesheet (dock.css, dock-icon.css), mounted once per document ----
const FANCY_UI_STYLES = `/* dock.css */
/*
 * Dock shelf. Mirrors the Svelte <style> block of Dock.svelte rule for rule.
 * The Svelte compiler scoped every selector; here each one is anchored on the
 * source's own root class \`.dock-shelf\`, so no generic name leaks into the page.
 */

/* Theme hooks. Every private var reads a public one first, so a consumer
   can recolour the light from a class without touching this file. */
.dock-shelf {
	--_dock-accent: var(--dock-accent, var(--primary, #71717a));
	--_dock-spot-size: var(--dock-spotlight-size, 140px);
	--_dock-frame: var(--dock-frame-color, rgba(0, 0, 0, 0.05));
	--_dock-core: color-mix(in oklab, var(--_dock-accent) 45%, white);
	--_dock-ease: var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
	outline: none;
}
.dark .dock-shelf {
	--_dock-frame: var(--dock-frame-color, rgba(255, 255, 255, 0.045));
}

.dock-shelf:focus-visible {
	outline: 2px solid color-mix(in oklab, var(--_dock-accent) 55%, transparent);
	outline-offset: 3px;
}

/* Decorative stack: clipped to the shelf, painted under the icons. The
   icons are not clipped — they are siblings, above this layer. */
.dock-shelf .dock-deco {
	position: absolute;
	inset: -1px;
	z-index: 0;
	overflow: hidden;
	border-radius: inherit;
	pointer-events: none;
}

/* The nested inner frame: a second hairline just inside the shelf edge,
   with a faint top-lit fill. */
.dock-shelf .dock-frame {
	position: absolute;
	inset: 4px;
	border: 1px solid var(--_dock-frame);
	border-radius: calc(1rem - 4px);
	background: linear-gradient(to bottom, rgba(255, 255, 255, 0.5), transparent 60%);
}
.dark .dock-shelf .dock-frame {
	background: linear-gradient(to bottom, rgba(255, 255, 255, 0.025), transparent 60%);
}

/* The spotlight: a blurred pool of accent light with a white-hot core,
   moved by transform only. Light theme lays a thin tint of the accent
   into the glass; dark theme screens light onto it. */
.dock-shelf .dock-spot {
	position: absolute;
	left: 0;
	top: 0;
	width: var(--_dock-spot-size);
	height: var(--_dock-spot-size);
	border-radius: 50%;
	background: radial-gradient(
		closest-side,
		color-mix(in oklab, var(--_dock-accent) 20%, transparent) 0%,
		color-mix(in oklab, var(--_dock-accent) 8%, transparent) 45%,
		transparent 100%
	);
	filter: blur(10px);
	opacity: 0;
	transform: translate(calc(var(--dock-x) - 50%), calc(var(--dock-y) - 50%));
	will-change: transform, opacity;
}
.dark .dock-shelf .dock-spot {
	background: radial-gradient(
		closest-side,
		color-mix(in oklab, var(--_dock-core) 50%, transparent) 0%,
		color-mix(in oklab, var(--_dock-accent) 20%, transparent) 45%,
		transparent 100%
	);
	mix-blend-mode: screen;
}

/* The lit rim: a 1px ring (padding + mask) holding one blurred blob that
   rides the same transform, so the shelf edge brightens only near the
   pointer. */
.dock-shelf .dock-rim {
	position: absolute;
	inset: 0;
	padding: 1px;
	border-radius: inherit;
	-webkit-mask:
		linear-gradient(#000 0 0) content-box,
		linear-gradient(#000 0 0);
	-webkit-mask-composite: xor;
	mask:
		linear-gradient(#000 0 0) content-box exclude,
		linear-gradient(#000 0 0);
	opacity: 0;
}
.dock-shelf .dock-rim-light {
	position: absolute;
	left: 0;
	top: 0;
	width: 220px;
	height: 96px;
	border-radius: 50%;
	background: radial-gradient(
		closest-side,
		color-mix(in oklab, var(--_dock-accent) 70%, transparent),
		transparent
	);
	transform: translate(calc(var(--dock-x) - 50%), calc(var(--dock-y) - 50%));
}
.dark .dock-shelf .dock-rim-light {
	background: radial-gradient(closest-side, var(--_dock-core), transparent);
}

.dock-shelf[data-hover] .dock-spot {
	opacity: 1;
}
.dock-shelf[data-hover] .dock-rim {
	opacity: 0.9;
}

@media (prefers-reduced-motion: no-preference) {
	.dock-shelf .dock-spot {
		transition:
			transform 140ms var(--_dock-ease),
			opacity 300ms var(--_dock-ease);
	}
	.dock-shelf .dock-rim-light {
		transition: transform 140ms var(--_dock-ease);
	}
	.dock-shelf .dock-rim {
		transition: opacity 300ms var(--_dock-ease);
	}
}

/* Reduced motion: the light holds still, dim and centred, whether or not a
   pointer is over the dock — the same composition as a resting frame. */
@media (prefers-reduced-motion: reduce) {
	.dock-shelf .dock-spot,
	.dock-shelf[data-hover] .dock-spot {
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		opacity: 0.55;
	}
	.dock-shelf .dock-rim,
	.dock-shelf[data-hover] .dock-rim {
		opacity: 0;
	}
}

/* Nothing can hover: no light to follow. */
@media (any-hover: none) {
	.dock-shelf .dock-spot,
	.dock-shelf .dock-rim {
		display: none;
	}
}

/* dock-icon.css */
/*
 * Dock icon. Mirrors the Svelte <style> block of DockIcon.svelte rule for
 * rule, anchored on the source's own root class \`.dock-icon\`.
 */
.dock-icon {
	--_dock-accent: var(--dock-accent, var(--primary, #71717a));
	--_dock-ease: var(--ft-ease-out, cubic-bezier(0.16, 1, 0.3, 1));
}

/* Indicator dot: below the icon on a horizontal dock, beside it on a
   vertical one. Hidden until the icon is the one under the pointer. */
.dock-icon::before {
	content: "";
	position: absolute;
	left: 50%;
	top: calc(100% + 4px);
	width: 4px;
	height: 4px;
	margin-left: -2px;
	border-radius: 9999px;
	background: var(--_dock-accent);
	opacity: 0;
	pointer-events: none;
}
.dark .dock-icon::before {
	background: color-mix(in oklab, var(--_dock-accent) 45%, white);
	box-shadow: 0 0 6px 1px color-mix(in oklab, var(--_dock-accent) 55%, transparent);
}
.dock-icon[data-orientation="vertical"]::before {
	left: auto;
	right: calc(100% + 4px);
	top: 50%;
	margin-left: 0;
	margin-top: -2px;
}
.dock-icon[data-dock-active]::before {
	opacity: 1;
}

/* Floor reflection: a soft ellipse under the icon — a contact shadow on
   the light shelf, a faint glow on the dark one. Sized in percent, so it
   grows with the magnified icon for free. */
.dock-icon[data-reflection]::after {
	content: "";
	position: absolute;
	left: 14%;
	right: 14%;
	top: calc(100% - 4px);
	height: 22%;
	border-radius: 50%;
	background: radial-gradient(closest-side, rgba(0, 0, 0, 0.22), transparent);
	filter: blur(3px);
	opacity: 0.7;
	z-index: -1;
	pointer-events: none;
}
.dark .dock-icon[data-reflection]::after {
	background: radial-gradient(
		closest-side,
		color-mix(in oklab, var(--_dock-accent) 26%, transparent),
		transparent
	);
}
.dock-icon[data-reflection][data-dock-active]::after {
	opacity: 1;
}

@media (prefers-reduced-motion: no-preference) {
	.dock-icon {
		transition:
			width 180ms var(--_dock-ease),
			height 180ms var(--_dock-ease);
	}
	.dock-icon::before,
	.dock-icon[data-reflection]::after {
		transition: opacity 180ms var(--_dock-ease);
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-dock-styles")) {
	const style = document.createElement("style");
	style.id = "ft-dock-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default Dock
