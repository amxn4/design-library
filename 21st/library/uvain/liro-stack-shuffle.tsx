"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, type MotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/* Liro System · StackShuffle. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

/* ===================================================== stack-shuffle == */

/* ==========================================================================
   Stack Shuffle

   A deck of cards that deals itself as you scroll: the section holds still,
   the top card is thrown aside, and the next one rises into its place.

     <StackShuffle cards={features.map(f => <FeatureCard {...f} />)} />

   The decisions inside it:

     The last card stays. The deck deals down to its final card and stops
     there, so the section ends on content — never on an empty table the
     reader has to scroll past.

     Scroll distance matches the deck. The section is exactly as tall as it
     needs to be for each card to get the same stretch of scrolling, so a
     five-card deck and a three-card deck feel the same speed per card.

     It follows the scroller it lives in — the page, or its own box with
     `contained`. Reduced motion lays the cards out as a plain list, which
     is what the deck is underneath.
   ========================================================================== */

export interface StackShuffleProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** The cards, top first. */
  cards: React.ReactNode[];
  /** Scroll per card, in px. Default 320. */
  stride?: number;
  /** Scroll inside its own box rather than with the page. */
  contained?: boolean;
  /** Height of the visible stage, in px. Default 440. */
  height?: number;
}

export const StackShuffle = React.forwardRef<HTMLDivElement, StackShuffleProps>(
  function StackShuffle(
    {
      cards,
      stride = 320,
      contained = false,
      height = 440,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const box = React.useRef<HTMLDivElement | null>(null);
    const track = React.useRef<HTMLDivElement | null>(null);
    const n = cards.length;
    const { scrollYProgress } = useScroll({
      container: contained ? box : undefined,
      target: track,
      offset: ["start start", "end end"],
    });
    const p = useSpring(scrollYProgress, {
      stiffness: 160,
      damping: 28,
      mass: 0.5,
    });
    /* Position in cards: 0 is the first on top, n-1 the last. */
    const at = useTransform(p, (v) => v * (n - 1));

    const setRef = (el: HTMLDivElement | null) => {
      box.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };

    if (reduced) {
      return (
        <div
          ref={setRef}
          data-stack-shuffle=""
          className={cn("grid gap-4", className)}
          style={style}
          {...rest}
        >
          {cards.map((c, i) => (
            <div key={i}>{c}</div>
          ))}
        </div>
      );
    }

    return (
      <div
        ref={setRef}
        data-stack-shuffle=""
        className={cn(
          /* relative: the box must be the offset parent, or scroll progress is measured from the page instead of the box. */
          contained && "relative overflow-y-auto",
          className,
        )}
        style={contained ? { height, ...style } : style}
        {...rest}
      >
        <div
          ref={track}
          className="relative"
          style={{ height: height + stride * (n - 1) }}
        >
          <div
            className="sticky top-0 flex items-center justify-center overflow-hidden"
            style={{ height }}
          >
            <div
              className="relative w-full max-w-[400px]"
              style={{ height: height * 0.72 }}
            >
              {cards.map((c, i) => (
                <Card key={i} i={i} n={n} at={at}>
                  {c}
                </Card>
              ))}
            </div>
            <Dots n={n} at={at} />
          </div>
        </div>
      </div>
    );
  },
);

function Card({
  i,
  n,
  at,
  children,
}: {
  i: number;
  n: number;
  at: MotionValue<number>;
  children: React.ReactNode;
}) {
  /* gone: 0 while waiting, 1 once thrown. depth: how many cards are above. */
  const gone = useTransform(at, (a) =>
    i === n - 1 ? 0 : Math.min(1, Math.max(0, a - i)),
  );
  const depth = useTransform(at, (a) => Math.max(0, i - a));
  /* The throw finishes in the first two thirds of the card's stretch, so the
     card is clear of the one beneath before it fades out. */
  const thrown = useTransform(gone, (g) => Math.min(1, g * 1.5));
  const y = useTransform(
    [thrown, depth],
    ([g, d]: number[]) => -g * 320 + Math.min(d, 3) * 16,
  );
  const x = useTransform(thrown, (g) => g * (i % 2 ? 90 : -90));
  const rotate = useTransform(
    [thrown, depth],
    ([g, d]: number[]) =>
      g * (i % 2 ? 9 : -9) + Math.min(d, 3) * (i % 2 ? 1.2 : -1.2),
  );
  const scale = useTransform(depth, (d) => 1 - Math.min(d, 3) * 0.05);
  /* A thrown card stays opaque while it clears the one beneath, then fades.
     Fading from the first pixel left it half-transparent on top of the next
     card, and the two quotes read through each other mid-throw. */
  const opacity = useTransform(
    [gone, depth],
    ([g, d]: number[]) =>
      Math.min(1, Math.max(0, (0.67 - g) / 0.27)) *
      (d > 3 ? 0 : 1 - Math.max(0, d - 2) * 0.6),
  );
  /* Once it is mostly gone it stops catching the pointer and drops out of
     the accessibility tree, so an invisible card never covers the live one. */
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const pointerEvents = useTransform(gone, (g) => (g > 0.3 ? "none" : "auto"));
  const z = useTransform(depth, (d) => 100 - Math.round(d * 10));

  return (
    <motion.div
      className={cn(
        "absolute inset-0 rounded-[18px] will-change-transform",
        SQUIRCLE,
      )}
      style={{ x, y, rotate, scale, opacity, zIndex: z, visibility, pointerEvents }}
    >
      {children}
    </motion.div>
  );
}

function Dots({ n, at }: { n: number; at: MotionValue<number> }) {
  return (
    <div
      className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5"
      aria-hidden
    >
      {Array.from({ length: n }, (_, i) => (
        <Dot key={i} i={i} at={at} />
      ))}
    </div>
  );
}

function Dot({ i, at }: { i: number; at: MotionValue<number> }) {
  const w = useTransform(at, (a) => 6 + Math.max(0, 1 - Math.abs(a - i)) * 14);
  const o = useTransform(
    at,
    (a) => 0.3 + Math.max(0, 1 - Math.abs(a - i)) * 0.7,
  );
  return (
    <motion.span
      className="h-1.5 rounded-full bg-foreground"
      style={{ width: w, opacity: o }}
    />
  );
}

export { StackShuffle as Component };
export default StackShuffle;
