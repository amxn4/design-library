"use client"

// FrostedGlass — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useId, useEffect, useState, type CSSProperties, type ReactNode } from "react"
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
 * FrostedGlass - frosted glass surface with an organic, wavy refraction of
 * whatever sits behind it.
 *
 * Four layers stack inside a rounded container:
 *
 * 1. Filter layer - `backdrop-filter: blur(0)` pulls the backdrop into this
 *    element's own rendering, then `filter: url(#...)` pointing at the inline
 *    SVG filter distorts it (`feTurbulence` -> `feGaussianBlur` ->
 *    `feDisplacementMap`).
 * 2. Overlay - translucent tint (`tint`).
 * 3. Specular - inset highlights simulating a lit glass rim (`highlight`).
 * 4. Content - the children.
 *
 * An optional conic-gradient border (`border`) frames the container.
 */
export interface FrostedGlassProps {
	/** Border radius in pixels */
	radius?: number;
	/** Turbulence noise frequency (lower = wider waves) */
	baseFrequency?: number;
	/** Turbulence octaves (detail of the noise) */
	numOctaves?: number;
	/** Turbulence random seed */
	seed?: number;
	/** Gaussian blur softening the noise before displacement */
	noiseBlur?: number;
	/** Displacement intensity */
	scale?: number;
	/** Overlay tint color */
	tint?: string;
	/** Specular rim highlight color */
	highlight?: string;
	/** Show the conic-gradient glass border */
	border?: boolean;
	/** Backdrop blur (px) for the WebKit fallback */
	fallbackBlur?: number;
	/** Backdrop saturation (%) for the WebKit fallback */
	fallbackSaturation?: number;
	/** CSS classes for the content layer */
	className?: string;
	/** CSS classes for the outer container */
	containerClass?: string;
	/** Content rendered on top of the glass */
	children?: ReactNode;
}

export function FrostedGlass({
	radius = 24,
	baseFrequency = 0.008,
	numOctaves = 2,
	seed = 92,
	noiseBlur = 2,
	scale = 70,
	tint = "hsla(0, 0%, 100%, 0.25)",
	highlight = "hsla(0, 0%, 100%, 0.75)",
	border = true,
	fallbackBlur = 20,
	fallbackSaturation = 180,
	className = "",
	containerClass = "",
	children,
}: FrostedGlassProps) {
	// The filter id is minted after mount, exactly as the Svelte source does:
	// the SVG filter and the layer referencing it are absent from the server
	// HTML and appear on the first client effect. `uid()` replaces the source's
	// `Math.random()` suffix - a monotonic counter cannot collide, and it keeps
	// the id ASCII-clean for the `url(#...)` reference below.
	const [filterId, setFilterId] = useState("");

	useEffect(() => {
		setFilterId(uid("fg-dist"));
	}, []);

	const containerStyle = {
		borderRadius: `${radius}px`,
		"--fg-tint": tint,
		"--fg-highlight": highlight,
		"--fg-fallback-blur": `${fallbackBlur}px`,
		"--fg-fallback-saturation": `${fallbackSaturation}%`,
	} as CSSProperties;

	return (
		<div
			className={cn("frosted-glass", border && "frosted-glass-border", containerClass)}
			style={containerStyle}
		>
			{filterId ? (
				<>
					<div className="frosted-glass-filter" style={{ filter: `url(#${filterId})` }} />

					<svg className="frosted-glass-defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
						<defs>
							<filter
								id={filterId}
								x="-50%"
								y="-50%"
								width="200%"
								height="200%"
								filterUnits="objectBoundingBox"
								primitiveUnits="userSpaceOnUse"
								colorInterpolationFilters="linearRGB"
							>
								<feTurbulence
									type="fractalNoise"
									baseFrequency={`${baseFrequency} ${baseFrequency}`}
									numOctaves={numOctaves}
									seed={seed}
									stitchTiles="stitch"
									result="noise"
								/>
								<feGaussianBlur in="noise" stdDeviation={noiseBlur} result="blurred" />
								<feDisplacementMap
									in="SourceGraphic"
									in2="blurred"
									scale={scale}
									xChannelSelector="R"
									yChannelSelector="G"
								/>
							</filter>
						</defs>
					</svg>
				</>
			) : null}

			<div className="frosted-glass-overlay" />
			<div className="frosted-glass-specular" />

			<div className={cn("frosted-glass-content", className)}>{children}</div>
		</div>
	);
}

// ---- upstream stylesheet (frosted-glass.css), mounted once per document ----
const FANCY_UI_STYLES = `/* frosted-glass.css */
/* Anchored on the root class: the Svelte compiler scoped these rules, plain CSS
   would leak them into every consumer element sharing the class name. The rule
   ORDER below is the source order - the fallback block's overlay override is
   deliberately left where the source puts it (see the note on it). */
.frosted-glass {
	position: relative;
	display: flex;
	background: transparent;
	overflow: hidden;
	contain: layout paint;
	box-shadow:
		0 2px 4px rgba(0, 0, 0, 0.1),
		0 0 8px rgba(0, 0, 0, 0.05);
}

.frosted-glass.frosted-glass-border::before {
	content: "";
	position: absolute;
	inset: 0;
	z-index: 4;
	border-radius: inherit;
	padding: 1px;
	background:
		conic-gradient(
			from -75deg at 50% 50%,
			rgba(20, 60, 120, 0.5),
			rgba(150, 200, 255, 0.1) 5% 40%,
			rgba(20, 60, 120, 0.5) 50%,
			rgba(150, 200, 255, 0.1) 60% 95%,
			rgba(20, 60, 120, 0.5)
		),
		linear-gradient(180deg, rgba(220, 240, 255, 0.5), rgba(240, 250, 255, 0.5));
	box-shadow: inset 0 0 0 0.5px rgba(220, 240, 255, 0.5);
	pointer-events: none;
	mask:
		linear-gradient(#fff 0 0) content-box,
		linear-gradient(#fff 0 0);
	mask-composite: exclude;
}

/* backdrop-filter: blur(0) pulls the backdrop into this layer so the SVG
   displacement filter can distort it */
.frosted-glass .frosted-glass-filter {
	position: absolute;
	inset: 0;
	z-index: 0;
	backdrop-filter: blur(0);
	isolation: isolate;
	transform: translateZ(0);
	will-change: filter;
}

@media (prefers-reduced-motion: no-preference) {
	.frosted-glass-filter {
		animation: frosted-glass-settle 0.22s ease-out;
	}
}

@keyframes frosted-glass-settle {
	0% {
		opacity: 0;
	}
}

/* Safari can't combine filter:url() with backdrop-filter, so it needs a plain-blur
   fallback. -webkit-named-image is a WebKit-only feature query (Chromium and Firefox
   return false). Ship the -webkit- prefixed backdrop-filter too for Safari and iOS 17 and older. */
@supports (background: -webkit-named-image(i)) {
	.frosted-glass .frosted-glass-filter {
		filter: none !important;
		-webkit-backdrop-filter: blur(var(--fg-fallback-blur)) saturate(var(--fg-fallback-saturation));
		backdrop-filter: blur(var(--fg-fallback-blur)) saturate(var(--fg-fallback-saturation));
	}

	/* Same specificity as the unconditional \`.frosted-glass-overlay\` rule further
	   down, which therefore wins on source order and leaves this one inert. Kept
	   verbatim, in place: the Svelte source has the same dead override and the port
	   copies behaviour, bugs included. */
	.frosted-glass .frosted-glass-overlay {
		background: hsla(0, 0%, 100%, 0.5);
	}
}

.frosted-glass .frosted-glass-defs {
	position: absolute;
	width: 0;
	height: 0;
}

.frosted-glass .frosted-glass-overlay {
	position: absolute;
	inset: 0;
	z-index: 1;
	background: var(--fg-tint);
}

.frosted-glass .frosted-glass-specular {
	position: absolute;
	inset: 0;
	z-index: 2;
	border-radius: inherit;
	overflow: hidden;
	box-shadow:
		inset 1px 1px 0 var(--fg-highlight),
		inset 0 0 5px var(--fg-highlight);
}

.frosted-glass .frosted-glass-content {
	position: relative;
	z-index: 3;
	display: flex;
	align-items: center;
	width: 100%;
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-frosted-glass-styles")) {
	const style = document.createElement("style");
	style.id = "ft-frosted-glass-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default FrostedGlass
