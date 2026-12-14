"use client";

import * as React from "react";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// hooks/use-global-styles.ts
/**
 * Hook to inject global CSS into document.head
 * Uses useInsertionEffect for proper CSS-in-JS timing
 * Styles are only injected once per unique id (singleton)
 */
function useGlobalStyles(css: string, id: string) {
    React.useInsertionEffect(() => {
        if (!css || typeof document === "undefined")
            return;
        // Check if style already exists (singleton)
        if (document.getElementById(id))
            return;
        const styleEl = document.createElement("style");
        styleEl.id = id;
        styleEl.textContent = css;
        document.head.appendChild(styleEl);
        // Don't remove on unmount - styles are global and shared
    }, [css, id]);
}


// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// reveal-on-scroll.tsx
const REVEAL_ON_SCROLL_STYLES = `
@keyframes reveal-up {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes reveal-down {
  from {
    opacity: 0;
    transform: translateY(-40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes reveal-left {
  from {
    opacity: 0;
    transform: translateX(40px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes reveal-right {
  from {
    opacity: 0;
    transform: translateX(-40px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes reveal-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
`;
interface RevealOnScrollProps {
    children: React.ReactNode;
    className?: string;
    /** Animation direction */
    direction?: "up" | "down" | "left" | "right" | "fade";
    /** Animation delay in ms */
    delay?: number;
    /** Animation duration in ms */
    duration?: number;
}
/**
 * Reveal on Scroll
 *
 * Uses CSS scroll-driven animations with view() timeline
 * to reveal elements as they enter the viewport.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline
 */
export function RevealOnScroll({ children, className, direction = "up", delay = 0, duration = 600, }: RevealOnScrollProps) {
    const animationName = `reveal-${direction}`;
    return (<div className={cn("reveal-on-scroll", className)} style={{
            animation: `${animationName} linear both`,
            animationTimeline: "view()",
            animationRange: "entry 0% cover 40%",
            animationDelay: `${delay}ms`,
            animationDuration: `${duration}ms`,
        }}>
      {children}
    </div>);
}
/**
 * Reveal on Scroll Styles
 *
 * Include this component once in your app to enable reveal animations.
 */
export function RevealOnScrollStyles() {
    useGlobalStyles(REVEAL_ON_SCROLL_STYLES, "reveal-on-scroll-styles");
    return null;
}

