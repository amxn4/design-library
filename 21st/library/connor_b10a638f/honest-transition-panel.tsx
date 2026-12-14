"use client";

import { Children, useCallback, useState, type ReactNode } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
  type Variants,
} from "motion/react";

import { cn } from "@/lib/utils";

// --- ease (Honest UI, ease.ts) ---
// Shared motion tokens. Easing curves mirror the CSS custom properties in
// globals.css; springs are the canonical physics used across components.
// Strong custom variants — defaults like `ease-in`/`ease-out` feel weak.

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** CSS string form of EASE_OUT for inline style transitions. */
export const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Press feedback on buttons and other tappable surfaces. */
export const SPRING_PRESS = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.6,
} as const;

/** Content swaps — label/icon slots trading places inside a control. */
export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;

/** Overlay panel entrances — modals and sheets summoned by pointer. */
export const SPRING_PANEL = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
} as const;

/** Shared-layout glides — pills, indicators and panels morphing between positions. */
export const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const;

/** Cursor-follow physics for decorative mouse tracking (magnetic, tilt, dock). */
export const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;

// --- transition-panel (Honest UI, transition-panel.tsx) ---
/** +1 when moving to a later panel, -1 when moving back. Passed to variants as `custom`. */
export type TransitionPanelDirection = 1 | -1;

export interface TransitionPanelProps {
  /** One child per panel. Only the child at `activeIndex` is rendered. */
  children: ReactNode;
  /** Index of the visible panel. */
  activeIndex: number;
  /**
   * Variants with `enter`, `center`, and `exit` keys. Each may be a function of
   * the direction (+1 forward, -1 back). Defaults to a short directional slide
   * with a blur.
   */
  variants?: Variants;
  /** Transition for panel enter and exit. */
  transition?: Transition;
  /** Animate the container height when panels differ in height. Default true. */
  animateHeight?: boolean;
  className?: string;
  /** Classes for the wrapper around each panel. */
  panelClassName?: string;
}

const defaultVariants: Variants = {
  enter: (direction: TransitionPanelDirection) => ({
    opacity: 0,
    x: direction * 24,
    filter: "blur(4px)",
  }),
  center: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (direction: TransitionPanelDirection) => ({
    opacity: 0,
    x: direction * -24,
    filter: "blur(4px)",
  }),
};

const reducedVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

const DEFAULT_TRANSITION: Transition = {
  x: SPRING_LAYOUT,
  opacity: { duration: 0.2, ease: EASE_OUT },
  filter: { duration: 0.2, ease: EASE_OUT },
};

export function TransitionPanel({
  children,
  activeIndex,
  variants,
  transition,
  animateHeight = true,
  className,
  panelClassName,
}: TransitionPanelProps) {
  const reduce = useReducedMotion() ?? false;
  const panels = Children.toArray(children);
  const [previousIndex, setPreviousIndex] = useState(activeIndex);
  const [direction, setDirection] = useState<TransitionPanelDirection>(1);
  const [height, setHeight] = useState<number | "auto">("auto");

  // Derive the direction during render when the index changes, so the
  // entering and exiting panels both read the new value.
  if (previousIndex !== activeIndex) {
    setPreviousIndex(activeIndex);
    setDirection(activeIndex > previousIndex ? 1 : -1);
  }

  // Track the active panel's height so the container can spring between
  // panels of different sizes.
  const measureRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !animateHeight) return;
      const observer = new ResizeObserver(([entry]) => {
        // An exiting panel is popped out of flow and tagged by Motion; its
        // size no longer decides the container height.
        if (node.parentElement?.hasAttribute("data-motion-pop-id")) return;
        setHeight(entry.borderBoxSize?.[0]?.blockSize ?? node.offsetHeight);
      });
      observer.observe(node);
      return () => observer.disconnect();
    },
    [animateHeight],
  );

  const active = panels[activeIndex];

  return (
    <motion.div
      initial={false}
      animate={animateHeight ? { height } : undefined}
      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
      className={cn("relative overflow-hidden", className)}
    >
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.div
          key={activeIndex}
          custom={direction}
          variants={reduce ? reducedVariants : (variants ?? defaultVariants)}
          initial="enter"
          animate="center"
          exit="exit"
          transition={reduce ? { duration: 0.15 } : (transition ?? DEFAULT_TRANSITION)}
          className={panelClassName}
        >
          {/* popLayout attaches its own ref to the animated element, so the
              height is measured on an inner wrapper. */}
          <div ref={measureRef}>{active}</div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

export default TransitionPanel;
