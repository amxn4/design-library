"use client"

import { useRef, useRef as useRefScrollImageReveal, type RefObject } from "react"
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
  const ref = useRefScrollImageReveal<HTMLDivElement>(null);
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

export default function ScrollImageRevealCaseStudy() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="relative h-96 w-full overflow-y-auto px-6"
      ref={containerRef}
    >
      <div className="mx-auto max-w-2xl py-16">
        <p className="font-medium text-muted-foreground text-sm">Case study</p>
        <h3 className="mt-1 font-bold text-3xl text-foreground tracking-tight">
          Rebuilding booking for Alpine Huts
        </h3>
        <p className="mt-3 text-muted-foreground">
          Scroll to reveal the cover. Bookings went up 38% in the first season
          after the redesign.
        </p>
        <div className="h-40" />
        <ScrollImageReveal
          alt="Mountain range at sunset"
          className="aspect-video rounded-2xl"
          containerRef={containerRef}
          src="https://cdn.21st.dev/assets/mirror/c9/c9230fef4108414b22d3f13d59a3c5cd295111d21a040a45ae8a7ed7e56f1fe3.jpg"
        />
        <div className="h-48" />
      </div>
    </div>
  );
}
