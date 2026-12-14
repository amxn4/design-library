"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const DEFAULT_GRADIENT =
  "linear-gradient(90deg, #38bdf8 0%, #818cf8 22%, #f472b6 48%, #fbbf24 72%, #38bdf8 100%)";

export type GradientTextProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Text to render. */
  text: string;
  /** Any valid CSS background-image value. @default a blue → violet → pink → amber loop */
  gradient?: string;
  /** Seconds for one full loop. @default 18 */
  duration?: number;
  /** Add a blurred duplicate behind the text. @default false */
  neon?: boolean;
  /** Pause the sweep. @default false */
  paused?: boolean;
};

/**
 * Text filled with a smoothly travelling gradient. The gradient is clipped to
 * the glyphs, so the text keeps its normal selection and inline behaviour.
 *
 * @requires react, motion/react
 */
export function GradientText({
  text,
  gradient = DEFAULT_GRADIENT,
  duration = 18,
  neon = false,
  paused = false,
  className,
  style,
  ...props
}: GradientTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduce = useHydratedReducedMotion();
  const playing = inView && !reduce && !paused;

  const layer: React.CSSProperties = {
    backgroundImage: gradient,
    backgroundSize: "220% 100%",
    backgroundPosition: "0% 50%",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    display: "inline-block",
  };

  return (
    <span
      ref={ref}
      data-slot="gradient-text"
      className={cn("relative inline-block", className)}
      style={style}
      {...props}
    >
      <motion.span
        style={layer}
        animate={
          playing
            ? { backgroundPosition: ["0% 50%", "220% 50%"] }
            : undefined
        }
        transition={
          playing
            ? {
                duration: Math.max(1, duration),
                repeat: Infinity,
                ease: "linear",
              }
            : undefined
        }
      >
        {text}
      </motion.span>
      {neon ? (
        <motion.span
          aria-hidden="true"
          style={{
            ...layer,
            position: "absolute",
            inset: 0,
            filter: "blur(14px)",
            opacity: 0.7,
            mixBlendMode: "screen",
          }}
          animate={
            playing
              ? { backgroundPosition: ["0% 50%", "220% 50%"] }
              : undefined
          }
          transition={
            playing
              ? {
                  duration: Math.max(1, duration),
                  repeat: Infinity,
                  ease: "linear",
                }
              : undefined
          }
        >
          {text}
        </motion.span>
      ) : null}
    </span>
  );
}

export default GradientText;
