"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";

import { cn } from "cn";

export type ClipWipeDirection =
  | "left"
  | "right"
  | "up"
  | "down"
  | "circle"
  | "diagonal"
  | "inset"
  | "diagonal-band";

export interface ClipWipeImageProps {
  src: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  /** How the incoming image is revealed over the outgoing one. */
  direction?: ClipWipeDirection;
  /**
   * Origin of the circle wipe as percentages of the frame, e.g. `{ x: 10, y: 90 }`
   * to grow from a swatch in the bottom-left corner.
   */
  origin?: { x: number; y: number };
  /** Seconds. Keep it subtle (0.4 to 0.6). */
  duration?: number;
  className?: string;
  imageClassName?: string;
}

const hidden = (
  direction: ClipWipeDirection,
  origin: { x: number; y: number },
) => {
  switch (direction) {
    case "left":
      return "inset(0% 0% 0% 100%)";
    case "right":
      return "inset(0% 100% 0% 0%)";
    case "up":
      return "inset(100% 0% 0% 0%)";
    case "down":
      return "inset(0% 0% 100% 0%)";
    case "diagonal":
      return "polygon(100% 0%, 100% 0%, 100% 0%, 100% 0%)";
    case "circle":
      return `circle(0% at ${origin.x}% ${origin.y}%)`;
    case "inset":
      return "inset(50% 50% 50% 50% round 24px)";
    case "diagonal-band":
      return "polygon(0% 0%, 0% 0%, -40% 100%, 0% 100%)";
  }
};

const shown = (
  direction: ClipWipeDirection,
  origin: { x: number; y: number },
) => {
  switch (direction) {
    case "diagonal":
      return "polygon(-100% 0%, 100% 0%, 100% 200%, -100% 200%)";
    case "circle":
      return `circle(150% at ${origin.x}% ${origin.y}%)`;
    case "inset":
      return "inset(0% 0% 0% 0% round 0px)";
    case "diagonal-band":
      return "polygon(0% 0%, 140% 0%, 100% 100%, 0% 100%)";
    default:
      return "inset(0% 0% 0% 0%)";
  }
};

/**
 * An image frame that reveals each new `src` over the previous one with a
 * clip-path wipe. The outgoing image stays underneath until the wipe ends, so
 * there's never a blank frame. Falls back to a crossfade under reduced motion.
 */
export const ClipWipeImage = ({
  src,
  alt,
  srcSet,
  sizes,
  direction = "left",
  origin = { x: 50, y: 50 },
  duration = 0.5,
  className,
  imageClassName,
}: ClipWipeImageProps) => {
  const reduceMotion = useReducedMotion();
  // The last fully revealed image stays underneath as a base layer, so the
  // frame is never blank while the next one wipes in.
  const [base, setBase] = React.useState({ src, srcSet });
  const settled = base.src === src;

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img
        src={base.src}
        srcSet={base.srcSet}
        sizes={sizes}
        alt={settled ? alt : ""}
        aria-hidden={settled ? undefined : true}
        className={cn("absolute inset-0 size-full object-cover", imageClassName)}
      />
      <AnimatePresence initial={false}>
        {!settled && (
          <motion.img
            key={src}
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            className={cn(
              "absolute inset-0 size-full object-cover",
              imageClassName,
            )}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { clipPath: hidden(direction, origin) }
            }
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { clipPath: shown(direction, origin) }
            }
            transition={{ duration, ease: [0.65, 0, 0.35, 1] }}
            onAnimationComplete={() => setBase({ src, srcSet })}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
