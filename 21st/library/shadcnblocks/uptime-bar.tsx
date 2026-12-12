"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useId, useRef, useState } from "react";

import { cn } from "cn";

export type UptimeStatus = "up" | "degraded" | "outage" | "none";

export interface UptimeDay {
  /** Label shown in the tooltip, e.g. "12 Nov 2026". */
  date: string;
  status: UptimeStatus;
  /** Uptime percentage for the day, e.g. 99.98. */
  uptime?: number;
  /** One line about what happened. */
  note?: string;
}

export interface UptimeBarProps {
  /** One entry per day, oldest first. */
  days: UptimeDay[];
  /** Service name shown above the bars. */
  label?: string;
  /** Show the overall uptime figure beside the label. */
  showSummary?: boolean;
  /** Show the "90 days ago" / "Today" captions under the bars. */
  showRange?: boolean;
  /** Show the status colour key under the bars. */
  showLegend?: boolean;
  /** Bars grow in from left to right when scrolled into view. */
  animated?: boolean;
  /** Bar height class. */
  barClassName?: string;
  className?: string;
}

const STATUS = {
  up: { bar: "bg-emerald-500", name: "Operational" },
  degraded: { bar: "bg-amber-400", name: "Degraded" },
  outage: { bar: "bg-red-500", name: "Outage" },
  none: { bar: "bg-muted", name: "No data" },
} as const;

/**
 * A row of daily status bars for a status page. Hover or arrow-key through the
 * days to read each one in a tooltip. Under reduced motion the bars appear
 * without the grow-in.
 */
export const UptimeBar = ({
  days,
  label,
  showSummary = true,
  showRange = true,
  showLegend = false,
  animated = true,
  barClassName = "h-8",
  className,
}: UptimeBarProps) => {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const tipId = useId();
  const [active, setActive] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const play = animated && !reduce;

  const measured = days.filter((d) => d.uptime !== undefined);
  const overall = measured.length
    ? measured.reduce((sum, d) => sum + (d.uptime ?? 0), 0) / measured.length
    : undefined;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = days.length - 1;
    const now = active ?? last;
    const next =
      e.key === "ArrowLeft"
        ? Math.max(0, now - 1)
        : e.key === "ArrowRight"
          ? Math.min(last, now + 1)
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (e.key === "Escape") setActive(null);
    if (next === null) return;
    e.preventDefault();
    setActive(next);
  };

  const day = active !== null ? days[active] : null;
  const tipLeft = active !== null ? ((active + 0.5) / days.length) * 100 : 0;

  return (
    <div className={cn("w-full max-w-xl", className)}>
      {(label || (showSummary && overall !== undefined)) && (
        <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
          {label && <span className="font-medium text-foreground">{label}</span>}
          {showSummary && overall !== undefined && (
            <span className="text-muted-foreground tabular-nums">
              {overall.toFixed(2)}% uptime
            </span>
          )}
        </div>
      )}
      <div className="relative">
        <div
          ref={ref}
          role="group"
          tabIndex={0}
          aria-label={`${label ? `${label}, ` : ""}daily status for the last ${days.length} days. Use the arrow keys to read each day.`}
          aria-describedby={day ? tipId : undefined}
          onKeyDown={onKeyDown}
          onFocus={() => {
            setFocused(true);
            setActive((a) => a ?? days.length - 1);
          }}
          onBlur={() => {
            setFocused(false);
            setActive(null);
          }}
          onPointerLeave={() => !focused && setActive(null)}
          className="flex gap-[2px] rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {days.map((d, i) => (
            <motion.span
              key={i}
              onPointerEnter={() => setActive(i)}
              initial={play ? { scaleY: 0, opacity: 0 } : false}
              animate={
                !play || inView
                  ? {
                      scaleY: 1,
                      opacity: active !== null && active !== i ? 0.6 : 1,
                    }
                  : { scaleY: 0, opacity: 0 }
              }
              transition={{
                duration: 0.35,
                delay: play ? (i / days.length) * 0.9 : 0,
                ease: [0.22, 1, 0.36, 1],
                opacity: { duration: 0.2 },
              }}
              className={cn(
                "min-w-0 flex-1 origin-bottom rounded-[2px]",
                STATUS[d.status].bar,
                barClassName,
              )}
            />
          ))}
        </div>
        {day && (
          <div
            id={tipId}
            role="status"
            className="pointer-events-none absolute bottom-full z-10 mb-2 w-max max-w-56 -translate-x-1/2 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
            style={{
              left: `clamp(7rem, ${tipLeft}%, calc(100% - 7rem))`,
            }}
          >
            <div className="font-medium">{day.date}</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-muted-foreground">
              <span className={cn("size-2 rounded-full", STATUS[day.status].bar)} />
              {STATUS[day.status].name}
              {day.uptime !== undefined && (
                <span className="tabular-nums">· {day.uptime.toFixed(2)}%</span>
              )}
            </div>
            {day.note && <div className="mt-1 text-foreground">{day.note}</div>}
          </div>
        )}
      </div>
      {showRange && (
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{days.length} days ago</span>
          <span>Today</span>
        </div>
      )}
      {showLegend && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {(["up", "degraded", "outage"] as const).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", STATUS[s].bar)} />
              {STATUS[s].name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
