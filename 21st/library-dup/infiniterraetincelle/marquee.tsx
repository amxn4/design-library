"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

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

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export type MarqueeProps = React.ComponentProps<"div"> & {
  /** Scroll speed in pixels per second. @default 48 */
  speed?: number;
  /** Scroll from right to left instead of left to right. @default false */
  reverse?: boolean;
  /** Pause while the pointer is over the track. @default true */
  pauseOnHover?: boolean;
  /** Fade the leading and trailing edges. @default true */
  fade?: boolean;
  /** Space between items and between copies, in pixels. @default 28 */
  gap?: number;
  /** Number of rendered copies; three is enough for most widths. @default 3 */
  repeat?: number;
  /** Extra classes applied to every copy. */
  itemClassName?: string;
};

/**
 * A seamless, GPU-friendly marquee. It measures the first copy, duplicates it
 * and wraps the offset, so the loop never jumps regardless of content width.
 *
 * @requires react, motion/react
 */
export function Marquee({
  speed = 48,
  reverse = false,
  pauseOnHover = true,
  fade = true,
  gap = 28,
  repeat = 3,
  itemClassName,
  className,
  children,
  style,
  onPointerEnter,
  onPointerLeave,
  ...props
}: MarqueeProps) {
  const reduce = useHydratedReducedMotion();
  const [paused, setPaused] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const firstRef = React.useRef<HTMLDivElement>(null);
  const spanRef = React.useRef(0);
  const x = useMotionValue(0);
  const direction = reverse ? 1 : -1;
  const copies = Math.max(2, Math.round(repeat));

  useIsomorphicLayoutEffect(() => {
    const node = firstRef.current;
    if (!node) {
      setReady(false);
      return;
    }
    let frame = 0;
    const measure = () => {
      const width = node.scrollWidth + gap;
      spanRef.current = width;
      if (width > 0) {
        if (reverse) x.set(-width);
        setReady(true);
      }
    };
    measure();
    frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [children, gap, reverse, x]);

  useAnimationFrame((_, delta) => {
    if (reduce || paused || !ready || speed <= 0) return;
    const span = spanRef.current;
    if (span <= 0) return;
    let next = x.get() + direction * (speed * Math.min(delta, 64)) / 1000;
    if (!reverse && next <= -span) next += span;
    if (reverse && next >= 0) next -= span;
    x.set(next);
  });

  return (
    <div
      data-slot="marquee"
      className={cn("relative w-full overflow-hidden", className)}
      style={{
        ...style,
        maskImage: fade
          ? "linear-gradient(to right, transparent, black 9%, black 91%, transparent)"
          : undefined,
        WebkitMaskImage: fade
          ? "linear-gradient(to right, transparent, black 9%, black 91%, transparent)"
          : undefined,
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (pauseOnHover) setPaused(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (pauseOnHover) setPaused(false);
      }}
      {...props}
    >
      <motion.div
        className="flex w-max items-center will-change-transform"
        style={{ x, gap }}
      >
        {Array.from({ length: copies }, (_, copy) => (
          <div
            key={copy}
            ref={copy === 0 ? firstRef : undefined}
            aria-hidden={copy > 0 ? "true" : undefined}
            className={cn("flex shrink-0 items-center", itemClassName)}
            style={{ gap }}
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default Marquee;
