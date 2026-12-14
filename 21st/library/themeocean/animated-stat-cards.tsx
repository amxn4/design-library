// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

/**
 * Animated Stat Cards
 *
 * Dependencies: framer-motion, lucide-react
 * A responsive row of KPI cards. Each card counts up to its value, shows a
 * change badge and draws a small trend line. When a value changes, the number
 * counts from where it was to the new one. With no props it shows four example
 * business stats.
 */

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, CreditCard, ShoppingBag, Target, Users } from "lucide-react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types and defaults                                                  */
/* ------------------------------------------------------------------ */

export interface StatItem {
  /** Unique id for the card. */
  id: string;
  /** Short name of the metric, for example "Revenue". */
  label: string;
  /** The number to show. */
  value: number;
  /** Text before the number, for example "$". */
  prefix?: string;
  /** Text after the number, for example "%". */
  suffix?: string;
  /** How many decimals to show. Defaults to 0. */
  decimals?: number;
  /** Change since the last period, in percent. Positive means up. */
  change?: number;
  /** Set to false when a falling number is good news, for example churn. Defaults to true. */
  positiveIsGood?: boolean;
  /** Recent values for the small trend line. Needs at least two numbers. */
  trend?: number[];
  /** Icon shown in the top corner. */
  icon?: React.ReactNode;
  /** Small note under the number, for example "vs last 30 days". */
  caption?: string;
}

export interface ComponentProps {
  /** The cards to show. Four examples are used when left out. */
  stats?: StatItem[];
  /** How long the count-up takes, in seconds. Defaults to 1.2. */
  duration?: number;
  className?: string;
}

const DEFAULT_STATS: StatItem[] = [
  { id: "revenue", label: "Revenue", value: 48250, prefix: "$", change: 12.4, trend: [18, 22, 20, 28, 26, 34, 38, 45], icon: <CreditCard className="size-4" aria-hidden="true" />, caption: "vs last 30 days" },
  { id: "users", label: "Active users", value: 8421, change: 6.1, trend: [30, 32, 31, 36, 40, 39, 44, 47], icon: <Users className="size-4" aria-hidden="true" />, caption: "vs last 30 days" },
  { id: "orders", label: "Orders", value: 1294, change: -3.2, trend: [40, 44, 41, 39, 42, 37, 36, 35], icon: <ShoppingBag className="size-4" aria-hidden="true" />, caption: "vs last 30 days" },
  { id: "conversion", label: "Conversion", value: 3.84, suffix: "%", decimals: 2, change: 0.6, trend: [2, 2.4, 2.2, 2.9, 3.1, 3.0, 3.5, 3.8], icon: <Target className="size-4" aria-hidden="true" />, caption: "vs last 30 days" },
];



/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function format(n: number, decimals: number) {
  return n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// The number that counts up. Screen readers get the final value straight away.
function CountUp({ stat, duration, reduced }: { stat: StatItem; duration: number; reduced: boolean }) {
  const decimals = stat.decimals ?? 0;
  const motionValue = useMotionValue(reduced ? stat.value : 0);
  const text = useTransform(motionValue, (v) => (stat.prefix ?? "") + format(v, decimals) + (stat.suffix ?? ""));

  React.useEffect(() => {
    if (reduced) {
      motionValue.set(stat.value);
      return;
    }
    // Counts from wherever it is now, so a new value never jumps back to zero
    const controls = animate(motionValue, stat.value, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [stat.value, duration, reduced, motionValue]);

  return (
    <>
      <span className="sr-only">{(stat.prefix ?? "") + format(stat.value, decimals) + (stat.suffix ?? "")}</span>
      <motion.span aria-hidden="true">{text}</motion.span>
    </>
  );
}

// A small line chart that draws itself
function Sparkline({ data, tone, reduced }: { data: number[]; tone: "good" | "bad"; reduced: boolean }) {
  const w = 240;
  const h = 40;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const points = data.map((v, i) => [(i / (data.length - 1)) * w, h - 4 - ((v - min) / span) * (h - 8)] as const);
  const line = points.map(([x, y], i) => (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1)).join(" ");
  const area = line + " L" + w + " " + h + " L0 " + h + " Z";

  return (
    <svg viewBox={"0 0 " + w + " " + h} aria-hidden="true" className={cn("block h-auto w-full overflow-visible", tone === "good" ? "text-primary" : "text-destructive")}>
      <motion.path d={area} fill="currentColor" fillOpacity={0.1} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }} />
      <motion.path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0 : 1.1, ease: "easeOut" }}
      />
    </svg>
  );
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function Component({ stats = DEFAULT_STATS, duration = 1.2, className }: ComponentProps) {
  const reduced = !!useReducedMotion();

  return (
    <ul className={cn("grid w-full max-w-5xl grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-4", className)}>
      {stats.map((stat, index) => {
        const hasChange = typeof stat.change === "number";
        const up = (stat.change ?? 0) >= 0;
        const good = up === (stat.positiveIsGood ?? true);
        const tone = good ? "good" : "bad";

        return (
          <motion.li
            key={stat.id}
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: reduced ? 0 : index * 0.08, ease: "easeOut" }}
            whileHover={reduced ? undefined : { y: -3 }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-colors hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              {stat.icon && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">{stat.icon}</span>}
            </div>

            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              <CountUp stat={stat} duration={duration} reduced={reduced} />
            </p>

            <div className="mt-2 flex items-center gap-2 text-xs">
              {hasChange && (
                <span className={cn("inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium", good ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive")}>
                  {up ? <ArrowUpRight className="size-3.5" aria-hidden="true" /> : <ArrowDownRight className="size-3.5" aria-hidden="true" />}
                  <span className="sr-only">{up ? "Up " : "Down "}</span>
                  {Math.abs(stat.change as number).toFixed(1)}%
                </span>
              )}
              {stat.caption && <span className="truncate text-muted-foreground">{stat.caption}</span>}
            </div>

            {stat.trend && stat.trend.length > 1 && (
              <div className="mt-4">
                <Sparkline data={stat.trend} tone={tone} reduced={reduced} />
              </div>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}

export default Component;
