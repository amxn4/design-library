"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "cn";

export interface CursorTagPoint {
  /** Offset from the left of the positioned parent, in px. */
  x: number;
  /** Offset from the top of the positioned parent, in px. */
  y: number;
}

export interface CursorTagProps {
  /** Collaborator name shown in the pill. */
  name: string;
  /** Cursor and pill colour, any CSS colour. Default a blue. */
  color?: string;
  /** Text colour inside the pill. Default white. */
  textColor?: string;
  /** Optional comment shown in a bubble under the name. Change it to animate a new message in. */
  message?: ReactNode;
  /** Size of the arrow and pill. Default `md`. */
  size?: "sm" | "md";
  /**
   * Place the cursor absolutely inside a positioned parent. A single point
   * pins it; two or more points animate it from point to point in a loop.
   */
  path?: CursorTagPoint[];
  /** Seconds to travel between two points. Default 1.1. */
  duration?: number;
  /** Seconds to rest on each point. Default 1.1. */
  pause?: number;
  /** Delay before the first move, in seconds. Default 0. */
  delay?: number;
  /** Called with the index of the point the cursor has reached. */
  onArrive?: (index: number) => void;
  className?: string;
}

/**
 * A collaborator cursor: arrow pointer plus a coloured name pill, with an
 * optional message bubble and an optional animated path between points.
 */
export const CursorTag = ({
  name,
  color = "#2563eb",
  textColor = "#fff",
  message,
  size = "md",
  path,
  duration = 1.1,
  pause = 1.1,
  delay = 0,
  onArrive,
  className,
}: CursorTagProps) => {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const moving = !reduce && !!path && path.length > 1;
  const pathKey = path ? path.map((p) => `${p.x},${p.y}`).join(" ") : "";

  useEffect(() => {
    if (!moving) return;
    let timer = 0;
    const advance = () => {
      setStep((s) => s + 1);
      timer = window.setTimeout(advance, (duration + pause) * 1000);
    };
    timer = window.setTimeout(advance, (delay + pause) * 1000);
    return () => window.clearTimeout(timer);
  }, [moving, pathKey, duration, pause, delay]);

  const index = path && path.length > 0 ? step % path.length : 0;
  const point = path?.[index];

  // The first point is reached without animating, so report it on mount.
  useEffect(() => {
    if (path && path.length > 0) onArrive?.(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathKey]);

  const mark = (
    <span
      className={cn(
        "flex items-start",
        size === "sm" ? "text-[11px]" : "text-xs",
      )}
    >
      <svg
        viewBox="0 0 20 22"
        aria-hidden="true"
        className={cn(
          "shrink-0 drop-shadow-sm",
          size === "sm" ? "size-4" : "size-5",
        )}
        style={{ color }}
      >
        <path
          d="M2 1.5 18 9.6l-7.2 1.8L7.6 19.5Z"
          fill="currentColor"
          stroke="white"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <motion.span
        layout={!reduce}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className={cn(
          "-ml-1 flex max-w-60 flex-col overflow-hidden font-semibold shadow-sm",
          size === "sm" ? "mt-3" : "mt-4",
          message
            ? "rounded-2xl rounded-tl-md px-3 py-1.5"
            : cn("rounded-full", size === "sm" ? "px-2 py-0.5" : "px-2.5 py-1"),
        )}
        style={{ backgroundColor: color, color: textColor }}
      >
        <motion.span layout="position" className="whitespace-nowrap">
          {name}
        </motion.span>
        <AnimatePresence mode="popLayout" initial={false}>
          {message && (
            <motion.span
              key={typeof message === "string" ? message : "message"}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="block text-[1.05em] leading-snug font-normal"
            >
              {message}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </span>
  );

  const label = message ? undefined : `${name}'s cursor`;

  if (!point) {
    return (
      <span
        role={label ? "img" : undefined}
        aria-label={label}
        className={cn("inline-flex", className)}
      >
        {mark}
      </span>
    );
  }

  return (
    <motion.span
      role={label ? "img" : undefined}
      aria-label={label}
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 flex",
        className,
      )}
      initial={false}
      animate={{ x: point.x, y: point.y }}
      transition={
        reduce
          ? { duration: 0 }
          : { duration, ease: [0.65, 0, 0.35, 1] as const }
      }
      onAnimationComplete={() => onArrive?.(index)}
    >
      {mark}
    </motion.span>
  );
};
