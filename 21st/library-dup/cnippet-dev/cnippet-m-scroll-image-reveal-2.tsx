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

export default function ScrollImageRevealCircle() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative h-96 w-full overflow-y-auto" ref={containerRef}>
      <div className="flex h-64 items-end justify-center pb-8 text-center">
        <h3 className="font-bold text-4xl text-foreground tracking-tight">
          Chase the light
        </h3>
      </div>
      <ScrollImageReveal
        alt="Northern lights over a snowy landscape"
        className="h-96 w-full"
        containerRef={containerRef}
        offset={["start end", "end end"]}
        shape="circle"
        src="https://cdn.21st.dev/assets/mirror/fa/fa5427034f99b28c34836e52d7e0201b42f5587eeb7792b7dd6d0c6276dd1ffc.jpg"
      />
      <p className="py-16 text-center text-muted-foreground">
        Arctic photo tours · Winter 2025
      </p>
    </div>
  );
}
