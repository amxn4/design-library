"use client"

import { useRef, type RefObject } from "react"
import { motion, useReducedMotion, useScroll, useTransform, type UseScrollOptions } from "motion/react"
import { cn } from "@/lib/utils"

// ---- inlined from registry/default/motion/scroll-image-reveal.tsx ----
export type ScrollImageRevealProps = {
  src: string;
  alt: string;
  /** Edge the image is wiped in from (`inset` only). */
  direction?: "up" | "down" | "left" | "right";
  shape?: "inset" | "circle";
  /** Scroll range the reveal runs over. */
  offset?: UseScrollOptions["offset"];
  /** Scrollable ancestor to track instead of the window. */
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
  imageClassName?: string;
};

const HIDDEN_INSET = {
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 0% 0% 100%)",
  right: "inset(0% 100% 0% 0%)",
  up: "inset(100% 0% 0% 0%)",
};

export function ScrollImageReveal({
  src,
  alt,
  direction = "up",
  shape = "inset",
  offset = ["start end", "center center"],
  containerRef,
  className,
  imageClassName,
}: ScrollImageRevealProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    container: containerRef,
    offset,
    target: ref,
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    shape === "circle"
      ? ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"]
      : [HIDDEN_INSET[direction], "inset(0% 0% 0% 0%)"],
  );
  const scale = useTransform(scrollYProgress, [0, 1], [1.2, 1]);

  return (
    <div className={cn("relative overflow-hidden", className)} ref={ref}>
      <motion.div
        className="size-full"
        style={reduceMotion ? undefined : { clipPath }}
      >
        <motion.img
          alt={alt}
          className={cn("size-full object-cover", imageClassName)}
          loading="lazy"
          src={src}
          style={reduceMotion ? undefined : { scale }}
        />
      </motion.div>
    </div>
  );
}

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=600&h=800&fit=crop&dpr=2&q=80`;

const tiles = [
  { alt: "Forest path", direction: "left", id: "1441974231531-c6227db76b6e" },
  { alt: "Ocean waves", direction: "up", id: "1505142468610-359e7d316be0" },
  {
    alt: "Desert valley",
    direction: "right",
    id: "1509316785289-025f5b846b35",
  },
] as const;

export default function ScrollImageRevealGrid() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="relative h-96 w-full overflow-y-auto px-6"
      ref={containerRef}
    >
      <div className="mx-auto max-w-2xl py-16">
        <h3 className="font-bold text-2xl text-foreground tracking-tight">
          Three ways to spend a weekend
        </h3>
        <div className="h-48" />
        <div className="grid grid-cols-3 gap-3">
          {tiles.map((tile) => (
            <ScrollImageReveal
              alt={tile.alt}
              className="aspect-3/4 rounded-xl"
              containerRef={containerRef}
              direction={tile.direction}
              key={tile.id}
              src={photo(tile.id)}
            />
          ))}
        </div>
        <div className="h-48" />
      </div>
    </div>
  );
}
