"use client"

// GlareCard — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface GlareCardProps {
	/** Additional CSS classes for the card content wrapper. */
	className?: string;
	/** Card content. */
	children?: ReactNode;
}

interface Point {
	x: number;
	y: number;
}

/**
 * The full inline custom-property string, rebuilt wholesale on every pointer
 * move and on pointer leave — mirroring the Svelte source, where the style
 * attribute is a single derived string re-rendered whenever glare/rotate/
 * background state changes (which also clobbers the enter-timeout's
 * `--duration: 0s` override on the next move, exactly as the source does).
 */
function cssVars(glare: Point, rotate: Point, background: Point): string {
	return `--m-x:${glare.x}%;--m-y:${glare.y}%;--r-x:${rotate.x}deg;--r-y:${rotate.y}deg;--bg-x:${background.x}%;--bg-y:${background.y}%;--duration:300ms;--foil-size:100%;--opacity:0;--radius:48px;--easing:ease;--transition:var(--duration) var(--easing);`;
}

const initialStyle = {
	"--m-x": "50%",
	"--m-y": "50%",
	"--r-x": "0deg",
	"--r-y": "0deg",
	"--bg-x": "50%",
	"--bg-y": "50%",
	"--duration": "300ms",
	"--foil-size": "100%",
	"--opacity": "0",
	"--radius": "48px",
	"--easing": "ease",
	"--transition": "var(--duration) var(--easing)",
} as CSSProperties;

export function GlareCard({ className = "", children }: GlareCardProps) {
	const refElement = useRef<HTMLDivElement | null>(null);
	const isPointerInside = useRef(false);
	const timeoutId = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	// Per-frame values that only drive the style attribute — never state.
	const glare = useRef<Point>({ x: 50, y: 50 });
	const background = useRef<Point>({ x: 50, y: 50 });
	const rotate = useRef<Point>({ x: 0, y: 0 });

	useEffect(() => {
		return () => {
			if (timeoutId.current) clearTimeout(timeoutId.current);
		};
	}, []);

	function writeVars() {
		refElement.current?.setAttribute(
			"style",
			cssVars(glare.current, rotate.current, background.current)
		);
	}

	function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
		const rotateFactor = 0.4;
		const rect = refElement.current?.getBoundingClientRect();
		if (rect) {
			const position = {
				x: event.clientX - rect.left,
				y: event.clientY - rect.top,
			};
			const percentage = {
				x: (100 / rect.width) * position.x,
				y: (100 / rect.height) * position.y,
			};
			const delta = {
				x: percentage.x - 50,
				y: percentage.y - 50,
			};
			background.current.x = 50 + percentage.x / 4 - 12.5;
			background.current.y = 50 + percentage.y / 3 - 16.67;
			rotate.current.x = -(delta.x / 3.5) * rotateFactor;
			rotate.current.y = (delta.y / 2) * rotateFactor;
			glare.current.x = percentage.x;
			glare.current.y = percentage.y;
			writeVars();
		}
	}

	function handlePointerEnter() {
		isPointerInside.current = true;
		if (timeoutId.current) clearTimeout(timeoutId.current);
		timeoutId.current = setTimeout(() => {
			if (isPointerInside.current && refElement.current) {
				refElement.current.style.setProperty("--duration", "0s");
			}
		}, 300);
	}

	function handlePointerLeave() {
		isPointerInside.current = false;
		if (timeoutId.current) clearTimeout(timeoutId.current);
		if (refElement.current) {
			refElement.current.style.removeProperty("--duration");
			rotate.current = { x: 0, y: 0 };
			writeVars();
		}
	}

	return (
		<div
			ref={refElement}
			className="glare-container relative isolate [aspect-ratio:17/21] w-[320px] motion-safe:delay-[var(--delay)] motion-safe:duration-[var(--duration)] ease-[var(--easing)] will-change-transform [contain:layout_style] [perspective:600px] motion-safe:transition-transform"
			style={initialStyle}
			onPointerMove={handlePointerMove}
			onPointerEnter={handlePointerEnter}
			onPointerLeave={handlePointerLeave}
		>
			<div className="grid h-full origin-center [transform:rotateY(var(--r-x))_rotateX(var(--r-y))] overflow-hidden rounded-lg border border-slate-800 motion-safe:delay-[var(--delay)] motion-safe:duration-[var(--duration)] ease-[var(--easing)] will-change-transform hover:filter-none hover:[--duration:200ms] hover:[--easing:linear] hover:[--opacity:0.6] motion-safe:transition-transform">
				<div className="grid size-full mix-blend-soft-light [clip-path:inset(0_0_0_0_round_var(--radius))] [grid-area:1/1]">
					<div className={cn("size-full bg-slate-950", className)}>{children}</div>
				</div>
				<div className="will-change-background grid size-full opacity-[var(--opacity)] mix-blend-soft-light motion-safe:delay-[var(--delay)] motion-safe:duration-[var(--duration)] ease-[var(--easing)] [background:radial-gradient(farthest-corner_circle_at_var(--m-x)_var(--m-y),_rgba(255,255,255,0.8)_10%,_rgba(255,255,255,0.65)_20%,_rgba(255,255,255,0)_90%)] [clip-path:inset(0_0_1px_0_round_var(--radius))] [grid-area:1/1] motion-safe:transition-opacity"></div>
				<div className="glare-foil relative grid size-full opacity-[var(--opacity)] [background-blend-mode:hue_hue_hue_overlay] mix-blend-color-dodge will-change-[background] [background:var(--pattern),_var(--rainbow),_var(--diagonal),_var(--shade)] [clip-path:inset(0_0_1px_0_round_var(--radius))] [grid-area:1/1] after:bg-[inherit] after:[background-size:var(--foil-size),_200%_400%,_800%,_200%] after:[background-position:center,_0%_var(--bg-y),_calc(var(--bg-x)*_-1)_calc(var(--bg-y)*_-1),_var(--bg-x)_var(--bg-y)] after:[background-blend-mode:soft-light,_hue,_hard-light] after:mix-blend-exclusion after:content-[''] after:[grid-area:1/1] motion-safe:transition-opacity"></div>
			</div>
		</div>
	);
}

// ---- upstream stylesheet (glare-card.css), mounted once per document ----
const FANCY_UI_STYLES = `/* glare-card.css */
/*
 * Ported from the Svelte <style> block. The Svelte compiler scoped this rule;
 * plain CSS is global, so the selector is anchored under the component's root
 * class (.glare-container) — port-added anchor, .glare-foil is always inside it.
 */
.glare-container .glare-foil {
	--step: 5%;
	--foil-svg: url("data:image/svg+xml,%3Csvg width='26' height='26' viewBox='0 0 26 26' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M2.99994 3.419C2.99994 3.419 21.6142 7.43646 22.7921 12.153C23.97 16.8695 3.41838 23.0306 3.41838 23.0306' stroke='white' stroke-width='5' stroke-miterlimit='3.86874' stroke-linecap='round' style='mix-blend-mode:darken'/%3E%3C/svg%3E");
	--pattern: var(--foil-svg) center/100% no-repeat;
	--rainbow: repeating-linear-gradient(
			0deg,
			rgb(255, 119, 115) calc(var(--step) * 1),
			rgba(255, 237, 95, 1) calc(var(--step) * 2),
			rgba(168, 255, 95, 1) calc(var(--step) * 3),
			rgba(131, 255, 247, 1) calc(var(--step) * 4),
			rgba(120, 148, 255, 1) calc(var(--step) * 5),
			rgb(216, 117, 255) calc(var(--step) * 6),
			rgb(255, 119, 115) calc(var(--step) * 7)
		)
		0% var(--bg-y) / 200% 700% no-repeat;
	--diagonal: repeating-linear-gradient(
			128deg,
			#0e152e 0%,
			hsl(180, 10%, 60%) 3.8%,
			hsl(180, 10%, 60%) 4.5%,
			hsl(180, 10%, 60%) 5.2%,
			#0e152e 10%,
			#0e152e 12%
		)
		var(--bg-x) var(--bg-y) / 300% no-repeat;
	--shade: radial-gradient(
			farthest-corner circle at var(--m-x) var(--m-y),
			rgba(255, 255, 255, 0.1) 12%,
			rgba(255, 255, 255, 0.15) 20%,
			rgba(255, 255, 255, 0.25) 120%
		)
		var(--bg-x) var(--bg-y) / 300% no-repeat;
	background-blend-mode: hue, hue, hue, overlay;
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-glare-card-styles")) {
	const style = document.createElement("style");
	style.id = "ft-glare-card-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default GlareCard
