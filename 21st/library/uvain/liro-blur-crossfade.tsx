"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, type Variants, useIsPresent, useReducedMotion } from "framer-motion";

/* Liro System · BlurCrossfade. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ==================================================== blur-crossfade == */

/* ==========================================================================
   Blur Crossfade

   Swaps one piece of content for another through a soft blur: the old one
   lifts away and melts out, the new one rises in line by line and
   sharpens, and the box eases to the new height.

     <BlurCrossfade contentKey={tab} direction={tab === "yearly" ? 1 : -1}>
       {tab === "monthly" ? <MonthlyPrices /> : <YearlyPrices />}
     </BlurCrossfade>

   The decisions inside it:

   - You choose when it changes: a new `contentKey` starts the transition,
     and new children with the same key just update in place, so typing in
     a field inside never makes it flicker.
   - It has a direction. Going forward (1) the new content rises from below
     while the old drifts up; going back (-1) it is the reverse, so Next and
     Back feel like moving through a sequence, not a random swap.
   - The new content arrives one direct child at a time (`stagger`), each
     with its own blur, so a heading lands before the text under it. Each
     direct child is wrapped in a block for this; set `stagger={0}` to keep
     the children exactly as given.
   - Both versions overlap while they cross, the old one taken out of the
     layout, so nothing below jumps twice; with `animateHeight` the box
     eases from the old height to the new one.
   - The leaving content cannot be clicked or focused while it fades.
   - Reduced motion: a quick plain fade, no blur, no movement, no height
     animation.
   ========================================================================== */

export interface BlurCrossfadeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Change it to cross to the new children. */
  contentKey: string | number;
  children: React.ReactNode;
  /** 1 for forward (the new content rises in), -1 for back. Default 1. */
  direction?: 1 | -1;
  /** Seconds between each direct child arriving; 0 moves them as one. Default 0.06. */
  stagger?: number;
  /** Seconds for the crossfade. Default 0.5. */
  duration?: number;
  /** Blur at the start and end, in pixels. Default 10. */
  blur?: number;
  /** Ease the box's height to fit the new content. Default true. */
  animateHeight?: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const BlurCrossfade = React.forwardRef<HTMLDivElement, BlurCrossfadeProps>(function BlurCrossfade(
  { contentKey, children, direction = 1, stagger = 0.06, duration = 0.5, blur = 10, animateHeight = true, className, style, ...rest },
  ref,
) {
  const reduced = useReducedMotion() ?? false;
  const inner = React.useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = React.useState<number | "auto">("auto");

  React.useEffect(() => {
    const el = inner.current;
    if (!el || !animateHeight || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [animateHeight]);

  const fx: Fx = { blur, duration, stagger: reduced ? 0 : stagger, reduced };

  return (
    <motion.div
      ref={ref}
      {...(rest as React.ComponentProps<typeof motion.div>)}
      style={{ ...(style as object) }}
      animate={{ height: animateHeight && !reduced ? height : "auto" }}
      transition={reduced ? { duration: 0.15 } : { duration: duration * 0.9, ease: EASE }}
      initial={false}
      className={cn("relative overflow-hidden", className)}
    >
      <div ref={inner}>
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <Layer key={contentKey} fx={fx} direction={direction}>
            {children}
          </Layer>
        </AnimatePresence>
      </div>
    </motion.div>
  );
});

type Fx = { blur: number; duration: number; stagger: number; reduced: boolean };

/* Each piece enters from below (or above, going back) and leaves the other way. */
const piece = (fx: Fx): Variants => ({
  enter: (d: number) => (fx.reduced ? { opacity: 0 } : { opacity: 0, y: 14 * d, filter: `blur(${fx.blur}px)` }),
  center: { opacity: 1, y: 0, filter: "blur(0px)", transition: fx.reduced ? { duration: 0.15 } : { duration: fx.duration, ease: EASE } },
  exit: (d: number) =>
    fx.reduced
      ? { opacity: 0, transition: { duration: 0.12 } }
      : { opacity: 0, y: -10 * d, filter: `blur(${fx.blur}px)`, transition: { duration: fx.duration * 0.6, ease: [0.4, 0, 1, 1] } },
});

/* One version of the content; while it leaves it is inert, so it cannot be clicked or focused.
   It forwards its ref so AnimatePresence can measure it and lift it out of the layout as it leaves. */
const Layer = React.forwardRef<HTMLDivElement, { fx: Fx; direction: number; children: React.ReactNode }>(function Layer({ fx, direction, children }, ref) {
  const present = useIsPresent();
  const v = piece(fx);
  const parts = fx.stagger > 0 ? React.Children.toArray(children) : null;
  return (
    <motion.div
      ref={ref}
      inert={!present || undefined}
      custom={direction}
      initial="enter"
      animate="center"
      exit="exit"
      variants={
        parts
          ? { enter: {}, center: { transition: { staggerChildren: fx.stagger } }, exit: { transition: { staggerChildren: fx.stagger / 2 } } }
          : v
      }
    >
      {parts
        ? parts.map((c, i) => (
            <motion.div key={i} custom={direction} variants={v}>
              {c}
            </motion.div>
          ))
        : children}
    </motion.div>
  );
});

export { BlurCrossfade as Component };
export default BlurCrossfade;
