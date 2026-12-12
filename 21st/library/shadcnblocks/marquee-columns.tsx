"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { type ReactNode, useRef } from "react";

import { cn } from "cn";

export interface MarqueeTrackProps {
  children: ReactNode;
  /** Scroll up and down (`vertical`) or sideways (`horizontal`). */
  orientation?: "vertical" | "horizontal";
  /** Run the other way: down instead of up, or right instead of left. */
  reverse?: boolean;
  /** Seconds for one full loop of the content at normal speed. */
  duration?: number;
  /**
   * Speed while the pointer or focus is on the track, as a share of normal
   * speed. `1` keeps the speed, `0.25` slows to a crawl, `0` pauses.
   */
  hoverSpeed?: number;
  /** Classes for each copy of the content, e.g. the gap between items. */
  contentClassName?: string;
  className?: string;
}

/**
 * One looping strip. The content is rendered twice and moved by half its
 * length each loop, so any number of items scrolls seamlessly. Speed eases
 * toward `hoverSpeed` on hover or focus instead of stopping dead. Stays still
 * under reduced motion.
 */
export const MarqueeTrack = ({
  children,
  orientation = "vertical",
  reverse = false,
  duration = 30,
  hoverSpeed = 0.25,
  contentClassName,
  className,
}: MarqueeTrackProps) => {
  const reduce = useReducedMotion() ?? false;
  const vertical = orientation === "vertical";
  const direction = reverse ? -1 : 1;
  const progress = useMotionValue(reverse ? -50 : 0);
  const offset = useTransform(progress, (v) => `${v}%`);
  const engaged = useRef(false);
  const rate = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const target = engaged.current ? hoverSpeed : 1;
    rate.current += (target - rate.current) * 0.06;
    let next =
      progress.get() - direction * (50 / duration) * rate.current * (delta / 1000);
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    progress.set(next);
  });

  const engage = () => (engaged.current = true);
  const release = () => (engaged.current = false);

  return (
    <div
      className={cn("overflow-hidden", vertical ? "h-full" : "w-full", className)}
      onPointerEnter={engage}
      onPointerLeave={release}
      onFocus={engage}
      onBlur={release}
    >
      <motion.div
        style={vertical ? { y: offset } : { x: offset }}
        className={cn("flex", vertical ? "flex-col" : "w-max flex-row")}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 || undefined}
            inert={copy === 1 || undefined}
            className={cn(
              "flex shrink-0",
              vertical ? "flex-col gap-4 pb-4" : "flex-row gap-4 pr-4",
              contentClassName,
            )}
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export interface MarqueeColumnsProps {
  /** One array of items per column. */
  columns: ReactNode[][];
  /** Seconds per loop. Columns alternate a little around it so they never line up. */
  duration?: number;
  /** Speed on hover as a share of normal speed. */
  hoverSpeed?: number;
  /** Alternate the direction of neighbouring columns. */
  alternate?: boolean;
  /** Fade the top and bottom edges into the background. */
  fade?: boolean;
  className?: string;
  columnClassName?: string;
  contentClassName?: string;
}

/**
 * Side-by-side vertical marquees. Neighbouring columns run in opposite
 * directions at slightly different speeds. Give it a height with `className`.
 */
export const MarqueeColumns = ({
  columns,
  duration = 30,
  hoverSpeed = 0.25,
  alternate = true,
  fade = true,
  className,
  columnClassName,
  contentClassName,
}: MarqueeColumnsProps) => (
  <div
    className={cn(
      "grid h-96 gap-4 overflow-hidden",
      fade &&
        "[mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]",
      className,
    )}
    style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
  >
    {columns.map((items, i) => (
      <MarqueeTrack
        key={i}
        orientation="vertical"
        reverse={alternate && i % 2 === 1}
        duration={duration * (i % 2 === 0 ? 1 : 1.15)}
        hoverSpeed={hoverSpeed}
        className={columnClassName}
        contentClassName={contentClassName}
      >
        {items}
      </MarqueeTrack>
    ))}
  </div>
);
