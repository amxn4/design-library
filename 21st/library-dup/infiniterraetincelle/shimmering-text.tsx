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

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    return Array.from(segmenter.segment(text), (entry) => entry.segment);
  }
  return Array.from(text);
}

export type ShimmeringTextProps = Omit<
  React.ComponentProps<"span">,
  "children"
> & {
  /** Text to display as individual characters. */
  text: string;
  /** Seconds for one shimmer cycle. @default 1.4 */
  duration?: number;
  /** Add a vertical wave on top of the opacity shimmer. @default true */
  wave?: boolean;
  /** Pause the animation. @default false */
  paused?: boolean;
};

/**
 * Character-by-character shimmer: each glyph brightens, lifts and settles in a
 * staggered loop. The readable string is exposed to assistive technology while
 * the animated glyphs stay hidden from it.
 *
 * @requires react, motion/react
 */
export function ShimmeringText({
  text,
  duration = 1.4,
  wave = true,
  paused = false,
  className,
  ...props
}: ShimmeringTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduce = useHydratedReducedMotion();
  const playing = inView && !reduce && !paused;
  const chars = React.useMemo(() => splitGraphemes(text), [text]);
  const span = Math.max(0.4, duration);
  const repeatDelay = chars.length * 0.045;

  return (
    <span
      ref={ref}
      data-slot="shimmering-text"
      className={cn("relative inline-block", className)}
      {...props}
    >
      <span className="sr-only" aria-live="polite">
        {text}
      </span>
      <span aria-hidden="true" className="inline-block">
        {chars.map((char, index) => (
          <motion.span
            key={`${char}-${index}`}
            className="inline-block whitespace-pre will-change-transform"
            initial={false}
            animate={
              playing
                ? {
                    opacity: [0.32, 1, 0.32],
                    ...(wave
                      ? { y: [0, -6, 0], scale: [1, 1.08, 1] }
                      : {}),
                  }
                : { opacity: 1, ...(wave ? { y: 0, scale: 1 } : {}) }
            }
            transition={
              playing
                ? {
                    duration: span,
                    repeat: Infinity,
                    repeatDelay,
                    delay: (index * span) / Math.max(1, chars.length),
                    ease: "easeInOut",
                  }
                : { duration: 0 }
            }
          >
            {char}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

export default ShimmeringText;
