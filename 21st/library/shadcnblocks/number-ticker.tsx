"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import * as React from "react";

import { cn } from "cn";

export interface NumberTickerProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Target value. Changing it animates from the current value. */
  value: number;
  /** Value shown before the first animation. Defaults to `value` (no entrance count-up). */
  from?: number;
  /** Seconds for each change. */
  duration?: number;
  /** Intl.NumberFormat options, e.g. `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Only start the first animation once the number scrolls into view. */
  startOnView?: boolean;
}

const formatterCache = new Map<string, Intl.NumberFormat>();

const getFormatter = (locale: string, format?: Intl.NumberFormatOptions) => {
  const key = `${locale}:${JSON.stringify(format ?? {})}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, format);
    formatterCache.set(key, formatter);
  }
  return formatter;
};

/**
 * Rolls a number to a new value whenever `value` changes. Writes straight to
 * the DOM so it never re-renders per frame, keeps tabular figures so the width
 * doesn't jitter, and jumps instantly under prefers-reduced-motion.
 */
export const NumberTicker = ({
  value,
  from,
  duration = 0.6,
  format,
  locale = "en-US",
  startOnView = false,
  className,
  ...props
}: NumberTickerProps) => {
  const ref = React.useRef<HTMLSpanElement>(null);
  const current = React.useRef(from ?? value);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const formatter = getFormatter(locale, format);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (startOnView && !inView) return;

    if (reduceMotion || current.current === value) {
      current.current = value;
      node.textContent = formatter.format(value);
      return;
    }

    const controls = animate(current.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        current.current = latest;
        node.textContent = formatter.format(latest);
      },
    });
    return () => controls.stop();
  }, [value, duration, formatter, inView, reduceMotion, startOnView]);

  return (
    <span
      ref={ref}
      className={cn("tabular-nums", className)}
      aria-live="polite"
      {...props}
    >
      {formatter.format(from ?? value)}
    </span>
  );
};
