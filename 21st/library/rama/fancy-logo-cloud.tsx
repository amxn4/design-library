"use client"

// LogoCloud — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { cn } from "@/lib/utils"
import { type CSSProperties } from "react"

export interface IconLogoCloudProps {
	/** Additional CSS classes for the grid container */
	className?: string;
	/** Optional title displayed above the logos */
	title?: string;
	/** Array of logos with name and image path */
	logos?: Logo[];
}

export function IconLogoCloud({ className, title, logos = [] }: IconLogoCloudProps) {
	return (
		<div className="w-full py-12">
			<div className="flex w-full flex-col items-center justify-center gap-6 px-4 md:px-8">
				{title ? <div className="text-muted-foreground font-medium">{title}</div> : null}
				<div className={cn("grid grid-cols-3 md:grid-cols-8 lg:grid-cols-8", className)}>
					{logos.map((logo, i) => (
						<img
							key={i}
							src={logo.path}
							alt={logo.name}
							className="h-7 w-12 px-2 brightness-0 dark:invert"
						/>
					))}
				</div>
			</div>
		</div>
	);
}

export interface Wordmark {
	/** The brand/wordmark text */
	name: string;
	/** Font size in pixels */
	size: number;
	/** Font weight */
	weight: 400 | 700 | 900;
	/** Letter-spacing in pixels */
	tracking?: number;
	/** Render in italic */
	italic?: boolean;
	/** Use a serif font stack instead of the default */
	serif?: boolean;
	/** CSS text-transform */
	transform?: "uppercase" | "lowercase";
}

export interface StaticLogoCloudProps {
	/** Additional CSS classes for the grid container */
	className?: string;
	/** Optional title displayed above the logos */
	title?: string;
	/** Array of logos with name and image path */
	logos?: Logo[];
	/** When provided, renders a static typographic row of wordmarks instead of image logos */
	wordmarks?: Wordmark[];
}

export function StaticLogoCloud({
	className,
	title,
	logos = [],
	wordmarks,
}: StaticLogoCloudProps) {
	return (
		<div className="w-full py-12">
			<div className="flex w-full flex-col items-center justify-center gap-4 px-4 md:px-8">
				{title ? (
					<div className="text-muted-foreground font-medium uppercase">{title}</div>
				) : null}
				{wordmarks ? (
					<div
						className={cn(
							"flex flex-wrap items-center justify-around gap-x-9 gap-y-5",
							className
						)}
					>
						{wordmarks.map((mark, i) => {
							const style: CSSProperties = {
								fontSize: `${mark.size}px`,
								fontWeight: mark.weight,
								letterSpacing: mark.tracking !== undefined ? `${mark.tracking}px` : undefined,
								fontStyle: mark.italic ? "italic" : undefined,
								fontFamily: mark.serif ? 'Georgia, "Times New Roman", serif' : undefined,
								textTransform: mark.transform,
								opacity: 0.85,
							};
							return (
								<span key={i} style={style}>
									{mark.name}
								</span>
							);
						})}
					</div>
				) : (
					<div className={cn("grid grid-cols-3 gap-x-4 md:grid-cols-5 lg:grid-cols-8", className)}>
						{logos.map((logo, i) => (
							<img
								key={i}
								src={logo.path}
								alt={logo.name}
								className="h-10 w-28 px-2 brightness-0 dark:invert"
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export interface Logo {
	name: string;
	path: string;
}

export interface AnimatedLogoCloudProps {
	/** Additional CSS classes for the scrolling container */
	className?: string;
	/** Optional title displayed above the logos */
	title?: string;
	/** Array of logos with name and image path */
	logos?: Logo[];
}

export function AnimatedLogoCloud({ className, title, logos = [] }: AnimatedLogoCloudProps) {
	return (
		<div className="w-full py-12">
			<div className="mx-auto w-full px-4 md:px-8">
				{title ? (
					<div className="text-muted-foreground text-center font-medium">{title}</div>
				) : null}
				<div
					className={cn(
						"logo-cloud-mask group relative mt-6 flex gap-6 overflow-hidden p-2",
						className
					)}
				>
					{/*
						Five identical tracks, because a seamless marquee needs the
						strip to be wider than the viewport. Only the first one is
						real content: the other four are the same logos again, so
						they are hidden from assistive tech (`aria-hidden` plus an
						empty `alt`, since an image with a non-empty alt inside an
						aria-hidden subtree can still surface). Without that, a
						screen reader reads the whole roster five times over.
					*/}
					{Array.from({ length: 5 }).map((_, i) => (
						<div
							key={i}
							className="logo-cloud-scroll flex shrink-0 flex-row justify-around gap-6"
							aria-hidden={i > 0 ? "true" : undefined}
						>
							{logos.map((logo, j) => (
								<img
									key={j}
									src={logo.path}
									alt={i === 0 ? logo.name : ""}
									className="h-10 w-28 px-2 brightness-0 dark:invert"
								/>
							))}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

// ---- upstream stylesheet (logo-cloud.css), mounted once per document ----
const FANCY_UI_STYLES = `/* logo-cloud.css */
.logo-cloud-mask {
	mask-image: linear-gradient(to left, transparent 0%, black 20%, black 80%, transparent 95%);
}

/* Resting state: the logos sit still; the scroll only runs without a reduce preference. */
@media (prefers-reduced-motion: no-preference) {
	.logo-cloud-scroll {
		animation: logo-cloud-scroll 30s linear infinite;
	}

	.logo-cloud-mask:focus-within .logo-cloud-scroll {
		animation-play-state: paused;
	}
}

/* Reduced motion removes the travel, never the logos: drop the repeated tracks and the
   edge fade, and let the one real set wrap and centre so every logo is in view. */
@media (prefers-reduced-motion: reduce) {
	.logo-cloud-mask {
		mask-image: none;
		flex-wrap: wrap;
		justify-content: center;
	}

	.logo-cloud-mask > .logo-cloud-scroll {
		flex-wrap: wrap;
		flex-shrink: 1;
		justify-content: center;
		width: 100%;
	}

	.logo-cloud-mask > .logo-cloud-scroll:not(:first-child) {
		display: none;
	}
}

@keyframes logo-cloud-scroll {
	0% {
		transform: translateX(0);
	}
	100% {
		transform: translateX(calc(-100% - 1.5rem));
	}
}`;

if (typeof document !== "undefined" && !document.getElementById("ft-logo-cloud-styles")) {
	const style = document.createElement("style");
	style.id = "ft-logo-cloud-styles";
	style.textContent = FANCY_UI_STYLES;
	document.head.appendChild(style);
}

export default AnimatedLogoCloud
