"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/* A workflow told as a row of pills. The pills pop in one after another,
   then a loop plays: the current pill glows while a comet of light laps its
   border, and a dot rides the connector to the next step, arriving as it
   lights up. Stacks vertically on phones, where the pills share the width
   of the widest one and the dot rides down. Reduced motion: everything still. */

export interface WorkflowStep {
  /** the step's name, the pill's main line (e.g. "Discover") */
  title: string;
  /** a short line under it (e.g. "Talk to users") */
  sub?: string;
}

export interface WorkflowPillsProps extends React.HTMLAttributes<HTMLOListElement> {
  /** the steps, in order; rendered as an ordered list */
  steps: WorkflowStep[];
  /** Any CSS colour. Defaults to the theme's primary. */
  accent?: string;
  /** "horizontal": a row from 640px up, stacked below. "vertical": always stacked. */
  orientation?: "horizontal" | "vertical";
}

/* One step every STEP seconds: the pill is lit for LIT, then the dot takes
   CROSS to reach the next pill. */
const STEP = 2;
const LIT = 1.4;
const CROSS = 0.6;
const COMET = 28;

const pct = (s: number, cycle: number) => `${((s / cycle) * 100).toFixed(2)}%`;

function keyframes(n: number) {
  const c = n * STEP;
  return `
@keyframes wp-glow-${n}{0%,${pct(LIT, c)}{opacity:1}${pct(LIT + 0.44, c)},100%{opacity:0}}
@keyframes wp-dot-${n}{0%{left:0%;opacity:0}${pct(0.04, c)}{opacity:1}${pct(CROSS, c)}{left:100%;opacity:1}${pct(CROSS + 0.12, c)},100%{left:100%;opacity:0}}
@keyframes wp-dotv-${n}{0%{top:0%;opacity:0}${pct(0.04, c)}{opacity:1}${pct(CROSS, c)}{top:100%;opacity:1}${pct(CROSS + 0.12, c)},100%{top:100%;opacity:0}}
@keyframes wp-beam-${n}{0%{offset-distance:var(--wp-from,92%);opacity:0}${pct(0.08, c)}{opacity:1}${pct(LIT, c)}{offset-distance:var(--wp-to,242%);opacity:1}${pct(LIT + 0.16, c)},100%{offset-distance:var(--wp-to,242%);opacity:0}}`;
}

export function WorkflowPills({
  steps,
  accent = "var(--color-primary)",
  orientation = "horizontal",
  className,
  ...props
}: WorkflowPillsProps) {
  const reduce = useReducedMotion();
  const n = steps.length;
  const cycle = n * STEP;
  const rowRef = React.useRef<HTMLOListElement>(null);
  // the loop waits until the row is on screen, so it always starts at step one
  const seen = useInView(rowRef, { once: true, margin: "-60px" });
  const play = seen && !reduce ? "running" : "paused";

  /* The comet enters where the dot arrives and leaves where it departs, one
     and a half laps later: middle-left to middle-right in the row, top-centre
     to bottom-centre when stacked. The path starts at the top edge and runs
     clockwise; those points are fractions of each pill's perimeter, so they
     are measured per pill. */
  const [row, setRow] = React.useState(true);
  const masks = React.useRef<(HTMLSpanElement | null)[]>([]);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const measure = () => {
      const isRow = orientation === "horizontal" && mq.matches;
      setRow(isRow);
      for (const el of masks.current) {
        if (!el) continue;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const straight = Math.max(0, w - h);
        const perimeter = 2 * straight + Math.PI * h;
        const rightMid = ((straight + (Math.PI * h) / 4) / perimeter) * 100;
        const leftMid = ((2 * straight + (3 * Math.PI * h) / 4) / perimeter) * 100;
        const topMid = (straight / 2 / perimeter) * 100;
        const [from, to] = isRow ? [leftMid, 200 + rightMid] : [topMid, 150 + topMid];
        el.style.setProperty("--wp-from", `${from.toFixed(2)}%`);
        el.style.setProperty("--wp-to", `${to.toFixed(2)}%`);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [n, orientation]);

  const loop = (name: string, i: number, delay = 0) =>
    reduce
      ? undefined
      : `${name}-${n} ${cycle}s ${name === "wp-beam" ? "linear" : "ease-in-out"} ${i * STEP + delay}s infinite ${play}`;

  return (
    /* A real ordered list, so a screen reader hears "list, 4 items" and
       each step's position. Each item after the first carries the
       connector that leads into it. */
    <ol
      ref={rowRef}
      className={cn(
        "mx-auto flex w-fit flex-col items-stretch gap-y-3",
        orientation === "horizontal" && "sm:w-full sm:flex-row sm:items-center sm:gap-x-3 sm:gap-y-0",
        className,
      )}
      {...props}
    >
      <style>{keyframes(n)}</style>
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={cn(
            "flex flex-col items-stretch gap-y-3",
            orientation === "horizontal" && "sm:flex-row sm:items-center sm:gap-x-3 sm:gap-y-0",
            orientation === "horizontal" && i > 0 && "sm:flex-1",
          )}
        >
          {i > 0 && (
            <motion.span
              aria-hidden
              className={cn(
                "relative flex flex-col items-center self-center text-foreground/30",
                orientation === "horizontal" && "sm:flex-1 sm:flex-row",
              )}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: 0.16 * i }}
            >
              <span
                className={cn(
                  "h-12 w-px bg-current",
                  orientation === "horizontal" && "sm:h-px sm:w-full sm:min-w-6",
                )}
              />
              <span
                className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
                style={{ backgroundColor: accent, animation: loop(row ? "wp-dot" : "wp-dotv", i - 1, LIT) }}
              />
            </motion.span>
          )}
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.16 * i + 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative shrink-0 rounded-full border border-foreground/20 px-5 py-3 text-center"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-full border opacity-0"
              style={{
                borderColor: `color-mix(in srgb, ${accent} 60%, transparent)`,
                backgroundColor: `color-mix(in srgb, ${accent} 9%, transparent)`,
                animation: loop("wp-glow", i),
              }}
            />
            <span
              aria-hidden
              ref={(el) => {
                masks.current[i] = el;
              }}
              className="pointer-events-none absolute -inset-px rounded-full border-2 border-transparent"
              style={{
                maskImage: "linear-gradient(transparent, transparent), linear-gradient(#000, #000)",
                maskClip: "padding-box, border-box",
                maskComposite: "intersect",
                WebkitMaskComposite: "source-in",
              }}
            >
              <span
                className="absolute aspect-square opacity-0"
                style={{
                  width: COMET,
                  background: `linear-gradient(90deg, transparent, ${accent} 60%, ${accent})`,
                  offsetPath: "rect(0 auto auto 0 round 9999px)",
                  animation: loop("wp-beam", i),
                }}
              />
            </span>
            <div className="text-sm font-medium text-foreground">{s.title}</div>
            {s.sub && (
              <div className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                {s.sub}
              </div>
            )}
          </motion.div>
        </li>
      ))}
    </ol>
  );
}

export default WorkflowPills;
