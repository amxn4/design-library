"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

import { cn } from "cn";

export interface GaugeThreshold {
  /** The band starts at this value and runs to the next threshold or `max`. */
  from: number;
  /** Tailwind stroke class for the band, e.g. `stroke-emerald-500`. */
  className: string;
  /** Optional name read out with the value, e.g. "Good". */
  label?: string;
}

export interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  /** `arc` is a 270° dial; `semicircle` is a flat-bottomed half dial. */
  variant?: "arc" | "semicircle";
  /**
   * Coloured bands along the track. When set, the filled arc takes the colour
   * of the band the value sits in.
   */
  thresholds?: GaugeThreshold[];
  /** Show the needle. */
  needle?: boolean;
  /** Tick marks around the dial: the number of major steps, or `false`. */
  ticks?: number | false;
  /** Text under the value, e.g. "Performance". */
  label?: ReactNode;
  /** Format the number in the centre. */
  format?: (value: number) => string;
  /** Hide the centre value. */
  hideValue?: boolean;
  /** Sweep up from `min` and settle with a small overshoot when it scrolls into view. */
  animated?: boolean;
  /** Track thickness in viewBox units (the dial is 200 wide). */
  thickness?: number;
  className?: string;
  /** Class for the filled arc when no thresholds are set. */
  indicatorClassName?: string;
}

const W = 200;
const CX = 100;

/**
 * A dial gauge with an optional needle, coloured threshold bands and tick
 * marks. The needle sweeps in and settles with a spring; under reduced motion
 * it renders at its final value.
 */
export const Gauge = ({
  value,
  min = 0,
  max = 100,
  variant = "arc",
  thresholds,
  needle = true,
  ticks = 5,
  label,
  format = (v) => Math.round(v).toString(),
  hideValue = false,
  animated = true,
  thickness = 12,
  className,
  indicatorClassName = "stroke-primary",
}: GaugeProps) => {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const play = animated && !reduce;

  const semi = variant === "semicircle";
  const start = semi ? 180 : 135;
  const sweep = semi ? 180 : 270;
  const r = semi ? 84 : 80;
  const cy = semi ? 100 : 96;
  const height = semi ? 112 : 176;

  const clampV = (v: number) => Math.min(max, Math.max(min, v));
  const ratio = (v: number) => (clampV(v) - min) / (max - min || 1);
  const angleOf = (v: number) => start + ratio(v) * sweep;
  const polar = (deg: number, radius: number) => {
    const a = (deg * Math.PI) / 180;
    return [CX + Math.cos(a) * radius, cy + Math.sin(a) * radius] as const;
  };
  const arc = (from: number, to: number) => {
    const a0 = angleOf(from);
    const a1 = angleOf(to);
    const [x0, y0] = polar(a0, r);
    const [x1, y1] = polar(a1, r);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
  };

  const current = useMotionValue(play ? min : clampV(value));
  const fill = useTransform(current, (v) => Math.max(0.001, ratio(v)));
  const text = useTransform(current, (v) => format(v));
  const needlePath = useTransform(current, (v) => {
    const a = angleOf(v);
    const [tx, ty] = polar(a, r - thickness - 6);
    const [lx, ly] = polar(a - 90, 3.5);
    const [rx, ry] = polar(a + 90, 3.5);
    const [bx, by] = polar(a + 180, 12);
    return `M${lx.toFixed(2)},${ly.toFixed(2)} L${tx.toFixed(2)},${ty.toFixed(2)} L${rx.toFixed(2)},${ry.toFixed(2)} L${bx.toFixed(2)},${by.toFixed(2)} Z`;
  });

  useEffect(() => {
    const target = clampV(value);
    if (!play) {
      current.set(target);
      return;
    }
    if (!inView) return;
    const controls = animate(current, target, {
      type: "spring",
      stiffness: 90,
      damping: 11,
      mass: 0.9,
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, play, inView, min, max]);

  const sorted = thresholds ? [...thresholds].sort((a, b) => a.from - b.from) : [];
  const band = sorted.reduce<GaugeThreshold | undefined>(
    (found, t) => (value >= t.from ? t : found),
    sorted[0],
  );

  const majorTicks =
    ticks === false
      ? []
      : Array.from({ length: ticks + 1 }, (_, i) => min + ((max - min) * i) / ticks);

  const ariaValueText = [format(clampV(value)), band?.label]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      ref={ref}
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clampV(value)}
      aria-valuetext={ariaValueText}
      aria-label={typeof label === "string" ? label : undefined}
      className={cn("relative w-full max-w-60", className)}
    >
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full overflow-visible" aria-hidden="true">
        <path
          d={arc(min, max)}
          fill="none"
          className="stroke-muted"
          strokeWidth={thickness}
          strokeLinecap={sorted.length ? "butt" : "round"}
        />
        {sorted.map((t, i) => (
          <path
            key={t.from}
            d={arc(t.from, sorted[i + 1]?.from ?? max)}
            fill="none"
            className={cn(t.className, "opacity-25")}
            strokeWidth={thickness}
          />
        ))}
        <motion.path
          d={arc(min, max)}
          fill="none"
          className={cn(band ? band.className : indicatorClassName, "transition-[stroke] duration-500")}
          strokeWidth={thickness}
          strokeLinecap={sorted.length ? "butt" : "round"}
          style={{ pathLength: fill }}
        />
        {majorTicks.map((t) => {
          const a = angleOf(t);
          const [x0, y0] = polar(a, r + thickness / 2 + 4);
          const [x1, y1] = polar(a, r + thickness / 2 + 9);
          return (
            <line
              key={t}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              className="stroke-muted-foreground/60"
              strokeWidth={1.25}
              strokeLinecap="round"
            />
          );
        })}
        {needle && (
          <>
            <motion.path d={needlePath} className="fill-foreground" />
            <circle cx={CX} cy={cy} r={6} className="fill-foreground" />
            <circle cx={CX} cy={cy} r={2.25} className="fill-background" />
          </>
        )}
      </svg>
      {(!hideValue || label) && (
        <div
          className={cn(
            "pointer-events-none text-center",
            semi && needle ? "mt-3" : "absolute inset-x-0 bottom-1",
          )}
        >
          {!hideValue && (
            <motion.div className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
              {text}
            </motion.div>
          )}
          {label && <div className="mt-1 text-sm text-muted-foreground">{label}</div>}
        </div>
      )}
    </div>
  );
};
