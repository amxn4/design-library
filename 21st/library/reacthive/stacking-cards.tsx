"use client";

import { Children, useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

export type StackingCardsProps = {
  /** The cards, in order. Each child is one card. */
  children: ReactNode;
  /** Where the first card pins, in pixels from the top of the screen. */
  top?: number;
  /** How much of each earlier card stays visible above the next, in pixels. */
  peek?: number;
  /** How much smaller each earlier card gets for every card that lands on it. */
  shrink?: number;
  /** How much each earlier card darkens for every card that lands on it, 0 to 1. */
  dim?: number;
  className?: string;
};

function Card({
  children,
  index,
  count,
  progress,
  top,
  peek,
  shrink,
  dim,
}: {
  children: ReactNode;
  index: number;
  count: number;
  progress: MotionValue<number>;
  top: number;
  peek: number;
  shrink: number;
  dim: number;
}) {
  const later = count - 1 - index;
  const scale = useTransform(progress, [index / count, 1], [1, 1 - later * shrink]);
  // Darkening is a brightness filter on the card itself, so it follows the card's own shape and corners.
  const shade = useTransform(progress, [index / count, 1], [0, Math.min(0.9, later * dim)]);
  const brightness = useTransform(shade, (v) =>
    v > 0.001 ? `brightness(${(1 - v).toFixed(3)})` : "none",
  );
  return (
    <div style={{ top: top + index * peek }} className="sticky motion-reduce:static">
      <motion.div
        style={{ scale, filter: brightness }}
        className="relative origin-top motion-reduce:!transform-none motion-reduce:!filter-none"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cards that pile up as you scroll: each one pins near the top of the screen while the next slides up
 * over it, leaving a sliver of the one below showing, and every card shrinks back and darkens a
 * little as later ones land on it. Pure CSS sticky positioning, with the shrinking tied to the
 * scroll, so it plays both ways. With reduced motion the cards simply follow one another.
 */
export function StackingCards({
  children,
  top = 96,
  peek = 18,
  shrink = 0.04,
  dim = 0.12,
  className = "",
}: StackingCardsProps) {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const cards = Children.toArray(children);
  return (
    <div ref={track} className={`relative grid gap-[18vh] pb-[10vh] ${className}`}>
      {cards.map((card, i) => (
        <Card
          key={i}
          index={i}
          count={cards.length}
          progress={scrollYProgress}
          top={top}
          peek={peek}
          shrink={shrink}
          dim={dim}
        >
          {card}
        </Card>
      ))}
    </div>
  );
}
