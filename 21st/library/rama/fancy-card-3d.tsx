"use client"

// Card3D — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { createContext, useContext, type Provider, useMemo, useRef, useState, type MouseEvent, type ReactNode, createElement, type ElementType } from "react"
import { cn } from "@/lib/utils"

export interface InternalContext<T> {
	Provider: Provider<T | undefined>;
	useRequired: () => T;
	useOptional: () => T | undefined;
}

/**
 * A typed context plus its two readers. `useRequired` throws a named error outside its
 * provider (the compound-component contract); `useOptional` returns `undefined` (the
 * degrade-gracefully contract — a field reader with no field, a group item outside its
 * group).
 *
 * A context VALUE is a plain object rebuilt when its scalar inputs change, and the
 * rebuild is what makes consumers re-render. Never wrap one in `useMemo(..., [])`.
 */
export function createInternalContext<T>(displayName: string): InternalContext<T> {
	const Context = createContext<T | undefined>(undefined);
	Context.displayName = displayName;

	function useRequired(): T {
		const value = useContext(Context);
		if (value === undefined) {
			throw new Error(`${displayName} is missing: this component must be rendered inside its provider.`);
		}
		return value;
	}

	function useOptional(): T | undefined {
		return useContext(Context);
	}

	return { Provider: Context.Provider, useRequired, useOptional };
}

/** What a `<CardItem>` reads from its enclosing `<CardContainer>`. */
export interface Card3DContextValue {
	/** Whether the pointer is currently over the container. */
	isMouseEntered: boolean;
}

const Card3DContext = createInternalContext<Card3DContextValue>("Card3DContext");

/** Provider half of the container/item link. Rendered by `<CardContainer>`. */
export const Card3DProvider = Card3DContext.Provider;

/** Reads the container's hover state. Throws outside a `<CardContainer>`. */
export const useCard3D = Card3DContext.useRequired;

export interface CardContainerProps {
	/** Additional CSS classes for the tilting 3d container. */
	className?: string;
	/** Additional CSS classes for the outer perspective wrapper. */
	containerClass?: string;
	/** The card content — typically a `<CardBody>` holding `<CardItem>`s. */
	children?: ReactNode;
}

export function CardContainer({
	className = "",
	containerClass = "",
	children,
}: CardContainerProps) {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const [isMouseEntered, setIsMouseEntered] = useState(false);

	const contextValue = useMemo<Card3DContextValue>(() => ({ isMouseEntered }), [isMouseEntered]);

	function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
		const container = containerRef.current;
		if (!container) return;
		const { left, top, width, height } = container.getBoundingClientRect();
		const x = (e.clientX - left - width / 2) / 25;
		const y = (e.clientY - top - height / 2) / 25;
		container.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;
	}

	function handleMouseEnter() {
		setIsMouseEntered(true);
	}

	function handleMouseLeave() {
		const container = containerRef.current;
		if (!container) return;
		setIsMouseEntered(false);
		container.style.transform = `rotateY(0deg) rotateX(0deg)`;
	}

	return (
		<div
			className={cn("flex items-center justify-center p-2", containerClass)}
			style={{ perspective: "1000px" }}
		>
			<div
				ref={containerRef}
				className={cn(
					"relative flex items-center justify-center ease-linear motion-safe:transition-all motion-safe:duration-200",
					className
				)}
				style={{ transformStyle: "preserve-3d" }}
				onMouseEnter={handleMouseEnter}
				onMouseMove={handleMouseMove}
				onMouseLeave={handleMouseLeave}
			>
				<Card3DProvider value={contextValue}>{children}</Card3DProvider>
			</div>
		</div>
	);
}

export interface CardItemProps {
	/** Element to render. */
	as?: ElementType;
	/** Additional CSS classes. */
	className?: string;
	/** X offset, in pixels, applied while the container is hovered. */
	translateX?: number | string;
	/** Y offset, in pixels, applied while the container is hovered. */
	translateY?: number | string;
	/** Z offset, in pixels, applied while the container is hovered. */
	translateZ?: number | string;
	/** X rotation, in degrees, applied while the container is hovered. */
	rotateX?: number | string;
	/** Y rotation, in degrees, applied while the container is hovered. */
	rotateY?: number | string;
	/** Z rotation, in degrees, applied while the container is hovered. */
	rotateZ?: number | string;
	/** The layer's content. */
	children?: ReactNode;
}

export function CardItem({
	as = "div",
	className = "",
	translateX = 0,
	translateY = 0,
	translateZ = 0,
	rotateX = 0,
	rotateY = 0,
	rotateZ = 0,
	children,
}: CardItemProps) {
	const { isMouseEntered } = useCard3D();

	const transform = isMouseEntered
		? `translateX(${translateX}px) translateY(${translateY}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`
		: `translateX(0px) translateY(0px) translateZ(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)`;

	return createElement(
		as,
		{
			className: cn("w-fit motion-safe:transition motion-safe:duration-500 ease-in-out", className),
			style: { transform },
		},
		children
	);
}

export interface CardBodyProps {
	/** Additional CSS classes. */
	className?: string;
	/** The card's layers — typically `<CardItem>`s. */
	children?: ReactNode;
}

export function CardBody({ className = "", children }: CardBodyProps) {
	return (
		<div className={cn("h-96 w-96", className)} style={{ transformStyle: "preserve-3d" }}>
			{children}
		</div>
	);
}

export default CardContainer
