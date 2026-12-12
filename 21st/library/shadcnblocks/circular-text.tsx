"use client";

import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useId } from "react";

import { cn } from "cn";

export interface CircularTextProps {
  /** The words set around the ring. A trailing separator such as " · " keeps the join even. */
  text: string;
  /** Spin the ring slowly. Ignored when the visitor prefers reduced motion. */
  rotate?: boolean;
  /** Seconds for one full turn. */
  duration?: number;
  /** Spin clockwise (default) or counter-clockwise. */
  direction?: "clockwise" | "counterclockwise";
  /** Ring radius as a share of the badge, from 0 to 50. */
  radius?: number;
  /** Font size in the 200 × 200 viewBox units. */
  fontSize?: number;
  /** Stretch the text so it fills the whole ring evenly. */
  fill?: boolean;
  /** Content placed in the centre, such as an icon, a logo or a short label. */
  children?: ReactNode;
  /** Accessible label. Defaults to the ring text. */
  label?: string;
  className?: string;
  /** Classes for the `<text>` element, e.g. `fill-primary font-bold`. */
  textClassName?: string;
}

/**
 * Text set on a circle with an SVG `textPath`, with an optional slow spin and
 * a centre slot. Use it for seals, crests and "scroll down" stamps. The ring
 * stays still when the visitor prefers reduced motion.
 */
export const CircularText = ({
  text,
  rotate = true,
  duration = 24,
  direction = "clockwise",
  radius = 37,
  fontSize = 15,
  fill = true,
  children,
  label,
  className,
  textClassName,
}: CircularTextProps) => {
  const reduce = useReducedMotion() ?? false;
  const pathId = `circular-text-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const r = Math.max(5, Math.min(50, radius)) * 2;
  const circumference = 2 * Math.PI * r;
  const spin = rotate && !reduce;

  return (
    <div
      role="img"
      aria-label={label ?? text}
      className={cn(
        "relative inline-flex size-32 shrink-0 items-center justify-center",
        className,
      )}
    >
      <motion.svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
        animate={
          spin ? { rotate: direction === "clockwise" ? 360 : -360 } : undefined
        }
        transition={
          spin ? { duration, repeat: Infinity, ease: "linear" } : undefined
        }
      >
        <defs>
          <path
            id={pathId}
            d={`M 100,100 m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`}
          />
        </defs>
        <text
          className={cn(
            "fill-current font-medium tracking-wide uppercase",
            textClassName,
          )}
          style={{ fontSize }}
        >
          <textPath
            href={`#${pathId}`}
            textLength={fill ? circumference - fontSize * 0.2 : undefined}
            lengthAdjust={fill ? "spacing" : undefined}
          >
            {text}
          </textPath>
        </text>
      </motion.svg>
      {children ? (
        <div aria-hidden="true" className="relative flex items-center justify-center">
          {children}
        </div>
      ) : null}
    </div>
  );
};
