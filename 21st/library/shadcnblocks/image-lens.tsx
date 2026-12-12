"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "cn";

export interface ImageLensPoint {
  /** Horizontal position as a fraction of the frame, 0 to 1. */
  x: number;
  /** Vertical position as a fraction of the frame, 0 to 1. */
  y: number;
}

export interface ImageLensProps {
  /** What the lens magnifies: an image, a product photo or plain text. */
  children: ReactNode;
  /**
   * What the lens shows. Defaults to a copy of `children`. Pass a larger image
   * here so the magnified view stays sharp.
   */
  zoomContent?: ReactNode;
  /** Lens radius in pixels. */
  radius?: number;
  /** Magnification inside the lens. */
  zoom?: number;
  /** Move the lens with the pointer. When false it only moves from the keyboard or the tour. */
  follow?: boolean;
  /** Keep the lens visible when the pointer is not over the frame. */
  alwaysVisible?: boolean;
  /** Points the lens drifts between while nobody is using it. */
  autoTour?: ImageLensPoint[];
  /** Seconds the lens rests on each tour point. */
  tourInterval?: number;
  /** Where the lens sits before anyone moves it. */
  initial?: ImageLensPoint;
  /** Keyboard step as a fraction of the frame. */
  step?: number;
  /** Accessible label for the focusable frame. */
  label?: string;
  className?: string;
  /** Classes for the round glass rim. */
  lensClassName?: string;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A round magnifier that sits over any content. It follows the pointer, moves
 * with the arrow keys when the frame has focus, hides on Escape, and can tour
 * a list of points while idle. Under reduced motion it jumps instead of
 * gliding and the tour is off.
 */
export const ImageLens = ({
  children,
  zoomContent,
  radius = 80,
  zoom = 2,
  follow = true,
  alwaysVisible = false,
  autoTour,
  tourInterval = 2.4,
  initial = { x: 0.5, y: 0.5 },
  step = 0.05,
  label = "Magnifier. Move the pointer or use the arrow keys to inspect, Escape to hide.",
  className,
  lensClassName,
}: ImageLensProps) => {
  const reduce = useReducedMotion() ?? false;
  const frameRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ ...initial });
  const userActive = useRef(false);
  const touring = Boolean(autoTour?.length) && !reduce;
  const [visible, setVisible] = useState(alwaysVisible || touring);

  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const springX = useSpring(tx, { stiffness: 160, damping: 24, mass: 0.6 });
  const springY = useSpring(ty, { stiffness: 160, damping: 24, mass: 0.6 });
  const x = reduce ? tx : springX;
  const y = reduce ? ty : springY;

  const clipPath = useMotionTemplate`circle(${radius}px at ${x}px ${y}px)`;
  const origin = useMotionTemplate`${x}px ${y}px`;
  const lensLeft = useMotionTemplate`calc(${x}px - ${radius}px)`;
  const lensTop = useMotionTemplate`calc(${y}px - ${radius}px)`;

  const place = (point: ImageLensPoint, jump = false) => {
    const el = frameRef.current;
    if (!el) return;
    pos.current = { x: clamp01(point.x), y: clamp01(point.y) };
    const px = pos.current.x * el.clientWidth;
    const py = pos.current.y * el.clientHeight;
    if (jump) {
      tx.jump(px);
      ty.jump(py);
      springX.jump(px);
      springY.jump(py);
    } else {
      tx.set(px);
      ty.set(py);
    }
  };

  // Initial placement and resize handling.
  useEffect(() => {
    place(pos.current, true);
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => place(pos.current, true));
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Idle tour.
  useEffect(() => {
    if (!touring || !autoTour) return;
    let i = 0;
    const id = window.setInterval(() => {
      if (userActive.current) return;
      i = (i + 1) % autoTour.length;
      place(autoTour[i]);
      setVisible(true);
    }, tourInterval * 1000);
    place(autoTour[0]);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring, tourInterval, autoTour]);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!follow) return;
    const rect = e.currentTarget.getBoundingClientRect();
    userActive.current = true;
    place({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
    setVisible(true);
  };

  const onPointerLeave = () => {
    userActive.current = false;
    if (!alwaysVisible && !touring) setVisible(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setVisible(false);
      return;
    }
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    userActive.current = true;
    place({ x: pos.current.x + move[0], y: pos.current.y + move[1] });
    setVisible(true);
  };

  return (
    <div
      ref={frameRef}
      tabIndex={0}
      role="group"
      aria-label={label}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onFocus={() => setVisible(true)}
      onBlur={() => {
        userActive.current = false;
        if (!alwaysVisible && !touring) setVisible(false);
      }}
      onKeyDown={onKeyDown}
      className={cn(
        "relative isolate overflow-hidden outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      {children}

      <motion.div
        aria-hidden="true"
        inert
        style={{ clipPath }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.2 }}
        className="pointer-events-none absolute inset-0 bg-background"
      >
        <motion.div
          style={{ scale: zoom, transformOrigin: origin }}
          className="absolute inset-0"
        >
          {zoomContent ?? children}
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={{
          left: lensLeft,
          top: lensTop,
          width: radius * 2,
          height: radius * 2,
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.2 }}
        className={cn(
          "pointer-events-none absolute rounded-full shadow-[inset_0_0_0_1px_var(--border),inset_0_0_0_5px_color-mix(in_oklab,var(--background)_55%,transparent),0_10px_30px_-18px_color-mix(in_oklab,var(--foreground)_45%,transparent)]",
          lensClassName,
        )}
      />
    </div>
  );
};
