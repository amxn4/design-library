"use client"

// LiquidGlass — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useId, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { cn } from "@/lib/utils"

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
 * LiquidGlass - glass-like refraction built on an SVG displacement filter
 *
 * The element measures itself with a ResizeObserver, paints a displacement map
 * as an inline SVG data URI at that exact size, and points `backdrop-filter` at
 * a filter that displaces the red, green and blue channels by slightly
 * different amounts, which is what produces the chromatic edge.
 */
export interface LiquidGlassProps {
	/** Border radius in px */
	radius?: number;
	/** Border thickness factor */
	border?: number;
	/** HSL lightness of fill */
	lightness?: number;
	/** Gaussian blur std deviation */
	displace?: number;
	/** SVG blend mode */
	blend?: string;
	/** X displacement channel */
	xChannel?: "R" | "G" | "B";
	/** Y displacement channel */
	yChannel?: "R" | "G" | "B";
	/** Fill opacity */
	alpha?: number;
	/** Inner blur */
	blur?: number;
	/** Red channel offset */
	rOffset?: number;
	/** Green channel offset */
	gOffset?: number;
	/** Blue channel offset */
	bOffset?: number;
	/** Displacement scale */
	scale?: number;
	/** Frosted overlay opacity */
	frost?: number;
	/** Backdrop blur in pixels for the Safari fallback */
	fallbackBlur?: number;
	/** Backdrop saturation percentage for the Safari fallback */
	fallbackSaturation?: number;
	/** CSS classes for the inner container */
	className?: string;
	/** CSS classes for the outer container */
	containerClass?: string;
	children?: ReactNode;
}

export function LiquidGlass({
	radius = 16,
	border: borderProp = 0.07,
	lightness = 50,
	displace,
	blend = "difference",
	xChannel = "R",
	yChannel = "B",
	alpha = 0.93,
	blur = 11,
	rOffset = 0,
	gOffset = 10,
	bOffset = 20,
	scale = -180,
	frost = 0.05,
	fallbackBlur = 20,
	fallbackSaturation = 180,
	className = "",
	containerClass = "",
	children,
}: LiquidGlassProps) {
	const liquidGlassRoot = useRef<HTMLDivElement>(null);
	const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
	const [filterId, setFilterId] = useState("");

	// Built once per input change, and not at all while the filter is absent —
	// the same caching and laziness the Svelte source gets from `$derived.by`
	// read only inside its `{#if filterId}` block. Every input is a primitive,
	// so the comparison is cheap and the kilobyte string plus its URI encoding
	// no longer run on renders that a parent alone caused.
	const displacementDataUri = useMemo(() => {
		if (!filterId) return "";

		const brd = Math.min(dimensions.width, dimensions.height) * (borderProp * 0.5);

		const displacementImage = `<svg viewBox="0 0 ${dimensions.width} ${dimensions.height}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="red-${filterId}" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient><linearGradient id="blue-${filterId}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="blue"/></linearGradient></defs><rect x="0" y="0" width="${dimensions.width}" height="${dimensions.height}" fill="black"/><rect x="0" y="0" width="${dimensions.width}" height="${dimensions.height}" rx="${radius}" fill="url(#red-${filterId})"/><rect x="0" y="0" width="${dimensions.width}" height="${dimensions.height}" rx="${radius}" fill="url(#blue-${filterId})" style="mix-blend-mode:${blend}"/><rect x="${brd}" y="${brd}" width="${dimensions.width - brd * 2}" height="${dimensions.height - brd * 2}" rx="${radius}" fill="hsl(0 0% ${lightness}% / ${alpha})" style="filter:blur(${blur}px)"/></svg>`;

		return `data:image/svg+xml,${encodeURIComponent(displacementImage)}`;
	}, [
		dimensions.width,
		dimensions.height,
		borderProp,
		radius,
		blend,
		lightness,
		alpha,
		blur,
		filterId,
	]);

	// Same declaration order as the Svelte source's style string, and the same
	// two shapes: `backdrop-filter` only appears once the filter it points at does.
	const backdropStyle = {
		"--frost": frost,
		borderRadius: `${radius}px`,
		...(filterId ? { backdropFilter: `url(#displacementFilter-${filterId})` } : null),
		"--lg-fallback-blur": `${fallbackBlur}px`,
		"--lg-fallback-saturation": `${fallbackSaturation}%`,
	} as CSSProperties;

	useEffect(() => {
		// The filter id is minted here, after mount, exactly where the Svelte
		// source mints it in `onMount`. It is what keeps two instances on one page
		// from sharing a filter, and it must never reach the server HTML — an id
		// the client alone ever sees cannot disagree with a server render. `uid()`
		// is the counter kept for exactly that case (it throws when called on the
		// server), so no seed prop is needed and no two instances can collide.
		setFilterId(uid("lg"));

		const node = liquidGlassRoot.current;
		if (!node) return;

		const observer = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (!entry) return;

			let width = 0;
			let height = 0;

			if (entry.borderBoxSize && entry.borderBoxSize.length) {
				width = entry.borderBoxSize[0]!.inlineSize;
				height = entry.borderBoxSize[0]!.blockSize;
			} else if (entry.contentRect) {
				width = entry.contentRect.width;
				height = entry.contentRect.height;
			}

			setDimensions({ width, height });
		});

		observer.observe(node);

		return () => observer.disconnect();
		// Mount-only, mirroring `onMount`: the root element is unconditional, so
		// it is already attached by the time this runs and never changes identity.
	}, []);

	return (
		<div
			ref={liquidGlassRoot}
			className={cn("liquid-glass-effect", containerClass)}
			style={backdropStyle}
		>
			<div className={cn("liquid-glass-slot", className)}>{children}</div>

			{filterId ? (
				<svg className="liquid-glass-filter" xmlns="http://www.w3.org/2000/svg">
					<defs>
						<filter id={`displacementFilter-${filterId}`} colorInterpolationFilters="sRGB">
							<feImage
								x="0"
								y="0"
								width="100%"
								height="100%"
								href={displacementDataUri}
								result="map"
							/>
							<feDisplacementMap
								in="SourceGraphic"
								in2="map"
								xChannelSelector={xChannel}
								yChannelSelector={yChannel}
								scale={scale + rOffset}
								result="dispRed"
							/>
							<feColorMatrix
								in="dispRed"
								type="matrix"
								values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"
								result="red"
							/>
							<feDisplacementMap
								in="SourceGraphic"
								in2="map"
								xChannelSelector={xChannel}
								yChannelSelector={yChannel}
								scale={scale + gOffset}
								result="dispGreen"
							/>
							<feColorMatrix
								in="dispGreen"
								type="matrix"
								values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"
								result="green"
							/>
							<feDisplacementMap
								in="SourceGraphic"
								in2="map"
								xChannelSelector={xChannel}
								yChannelSelector={yChannel}
								scale={scale + bOffset}
								result="dispBlue"
							/>
							<feColorMatrix
								in="dispBlue"
								type="matrix"
								values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"
								result="blue"
							/>
							<feBlend in="red" in2="green" mode="screen" result="rg" />
							<feBlend in="rg" in2="blue" mode="screen" result="output" />
							{displace !== undefined ? <feGaussianBlur stdDeviation={displace} /> : null}
						</filter>
					</defs>
				</svg>
			) : null}
		</div>
	);
}

// ---- upstream stylesheet (liquid-glass.css), mounted once per document ----
const FANCY_UI_STYLES = `/* liquid-glass.css */
.liquid-glass-effect {
	position: relative;
	display: block;
	opacity: 1;
	border-radius: inherit;
	background: light-dark(hsl(0 0% 100% / var(--frost, 0)), hsl(0 0% 0% / var(--frost, 0)));
	box-shadow:
		0 0 2px 1px
			light-dark(
				color-mix(in oklch, canvasText, #0000 85%),
				color-mix(in oklch, canvasText, #0000 90%)
			)
			inset,
		0 0 10px 4px
			light-dark(
				color-mix(in oklch, canvasText, #0000 90%),
				color-mix(in oklch, canvasText, #0000 95%)
			)
			inset,
		0px 4px 16px rgba(17, 17, 26, 0.05),
		0px 8px 24px rgba(17, 17, 26, 0.05),
		0px 16px 56px rgba(17, 17, 26, 0.05),
		0px 4px 16px rgba(17, 17, 26, 0.05) inset,
		0px 8px 24px rgba(17, 17, 26, 0.05) inset,
		0px 16px 56px rgba(17, 17, 26, 0.05) inset;
}

/* Safari cannot resolve SVG url() references inside backdrop-filter, so it needs a
   plain-blur fallback. -webkit-named-image is a WebKit-only feature query (Chromium
   and Firefox return false), so this never overrides Chromium's working SVG filter.
   Ship the -webkit- prefixed backdrop-filter too for Safari and iOS 17 and older. */
@supports (background: -webkit-named-image(i)) {
	.liquid-glass-effect {
		-webkit-backdrop-filter: blur(var(--lg-fallback-blur)) saturate(var(--lg-fallback-saturation)) !important;
		backdrop-filter: blur(var(--lg-fallback-blur)) saturate(var(--lg-fallback-saturation)) !important;
	}
}

.liquid-glass-slot {
	width: 100%;
	height: 100%;
	overflow: hidden;
	border-radius: inherit;
}

.liquid-glass-filter {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	pointer-events: none;
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-liquid-glass-styles")) {
	const style = document.createElement("style");
	style.id = "ft-liquid-glass-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default LiquidGlass
