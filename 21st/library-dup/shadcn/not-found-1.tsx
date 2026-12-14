"use client";

import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { notFoundCode, notFoundHome, type NotFoundLink } from "./not-found-data";

const spring = { type: "spring" as const, duration: 0.3, bounce: 0 };

/** Flattened from @nusaiba/foundation lib/motion-tokens.ts (leaf constants, no deps) */
const motionStagger = {
	item: 0.06,
	group: 0.08,
} as const;

const motionViewport = {
	once: true,
	margin: "-10%",
} as const;

/** Flattened from @nusaiba/foundation components/layout-contract.tsx (leaf helper, no deps besides cn) */
type BlockSpacingMode = "section" | "compact" | "none";
type BlockDividerMode = "none" | "top" | "bottom" | "both";

const shellSpacingClass: Record<BlockSpacingMode, string> = {
	section: "px-4 py-12 md:px-6 md:py-16",
	compact: "px-4 py-8 md:px-6 md:py-12",
	none: "",
};

const sectionDividerClass: Record<BlockDividerMode, string> = {
	none: "",
	top: "border-border border-t",
	bottom: "border-border border-b",
	both: "border-border border-y",
};

function getSectionShellClass({
	spacingMode = "section",
	dividerMode = "none",
	className,
}: {
	spacingMode?: BlockSpacingMode;
	dividerMode?: BlockDividerMode;
	className?: string;
}) {
	return cn(shellSpacingClass[spacingMode], sectionDividerClass[dividerMode], className);
}

function SectionShell({
	children,
	className,
	spacingMode = "section",
	dividerMode = "none",
	...props
}: {
	children: ReactNode;
	className?: string;
	spacingMode?: BlockSpacingMode;
	dividerMode?: BlockDividerMode;
} & React.ComponentProps<"section">) {
	return (
		<section className={getSectionShellClass({ spacingMode, dividerMode, className })} {...props}>
			{children}
		</section>
	);
}

export function useNotFoundItemVariants() {
	const reduceMotion = useReducedMotion();

	return reduceMotion
		? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
		: {
				hidden: { opacity: 0, filter: "blur(4px)", y: 8 },
				visible: { opacity: 1, filter: "blur(0px)", y: 0, transition: spring },
			};
}

export function NotFoundStagger({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const inView = useInView(ref, motionViewport);

	return (
		<motion.div
			animate={inView ? "visible" : "hidden"}
			className={className}
			initial="hidden"
			ref={ref}
			variants={{
				hidden: {},
				visible: { transition: { staggerChildren: motionStagger.item, delayChildren: 0.04 } },
			}}
		>
			{children}
		</motion.div>
	);
}

export function NotFoundStaggerItem({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	const itemVariants = useNotFoundItemVariants();

	return (
		<motion.div className={className} variants={itemVariants}>
			{children}
		</motion.div>
	);
}

export function NotFoundCode({
	className,
	size = "lg",
}: {
	className?: string;
	size?: "lg" | "xl";
}) {
	return (
		<p
			className={cn(
				"font-mono font-medium tracking-tighter tabular-nums",
				size === "xl" ? "text-7xl md:text-8xl" : "text-6xl md:text-7xl",
				className,
			)}
		>
			{notFoundCode}
		</p>
	);
}

export function NotFoundHomeLink({ className }: { className?: string }) {
	return (
		<Link className={cn(buttonVariants(), "active:scale-[0.96] transition-transform", className)} href={notFoundHome.href}>
			<ArrowLeftIcon data-icon="inline-start" />
			{notFoundHome.label}
		</Link>
	);
}

export function NotFoundOutlineLink({
	href,
	children,
	className,
}: {
	href: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<Link
			className={cn(
				buttonVariants({ variant: "outline", size: "sm" }),
				"active:scale-[0.96] transition-transform",
				className,
			)}
			href={href}
		>
			{children}
		</Link>
	);
}

export function NotFoundLinkCard({ link }: { link: NotFoundLink }) {
	return (
		<Link
			className="group flex flex-col gap-1 rounded-xl border border-border bg-background p-4 transition-colors hover:bg-muted/30 active:scale-[0.98]"
			href={link.href}
		>
			<span className="flex items-center justify-between gap-2 font-medium text-sm">
				{link.label}
				<ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
			</span>
			{link.description ? (
				<span className="text-pretty text-muted-foreground text-xs leading-relaxed">
					{link.description}
				</span>
			) : null}
		</Link>
	);
}

export function NotFoundLinkRow({ link }: { link: NotFoundLink }) {
	return (
		<Link
			className="group flex min-h-11 items-center justify-between gap-4 border-border border-b py-3.5 last:border-b-0 transition-colors hover:bg-muted/25"
			href={link.href}
		>
			<div className="min-w-0">
				<p className="font-medium text-sm">{link.label}</p>
				{link.description ? (
					<p className="mt-0.5 truncate text-muted-foreground text-xs">{link.description}</p>
				) : null}
			</div>
			<ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
		</Link>
	);
}

export function NotFoundSectionShell({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<SectionShell spacingMode="section" className={cn("flex min-h-[70vh] items-center", className)}>
			{children}
		</SectionShell>
	);
}
