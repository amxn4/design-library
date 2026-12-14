"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AnimatePresence, MotionConfig, motion, useSpring, useTransform } from "motion/react";

// Progress in four shapes that share one look: a bar, a ring, a segmented bar
// for a breakdown (storage, budget, quota) and a list of steps. Values ease to
// where they're going on a spring, so updates that arrive faster than the
// animation never make it stutter or step, and the numbers roll rather than
// flicker. Reaching the end turns the bar or ring green and draws a check.
// In the segmented bar, pointing at a legend row lights up its segment and
// dims the rest; in the steps, a finished step draws its check while the rail
// fills down to the next one, and the running step shows its own progress.
//
// Everything moves with transforms only, and a value of null shows an
// indeterminate bar.

export type ProgressSegment = {
  label: string;
  value: number;
  /** Any CSS colour. Defaults run through a quiet palette. */
  color?: string;
};

export type ProgressStep = {
  label: string;
  /** Second line, e.g. a count or a duration. */
  detail?: string;
};

type Common = {
  /** Names the progress, shown above it and read out by screen readers. */
  label?: string;
  /** Show the number. */
  showValue?: boolean;
  className?: string;
};

export type ProgressProps =
  | (Common & {
      variant?: "bar";
      /** 0 to max. Null is indeterminate. */
      value: number | null;
      max?: number;
      /** A quieter line under the bar, e.g. "214 MB of 480 MB". */
      detail?: ReactNode;
      /** Bar height in px. */
      thickness?: number;
    })
  | (Common & {
      variant: "ring";
      value: number;
      max?: number;
      detail?: ReactNode;
      /** Diameter in px. */
      size?: number;
      thickness?: number;
    })
  | (Common & {
      variant: "segments";
      segments: readonly ProgressSegment[];
      /** Total capacity. What the segments don't use is shown as free. */
      max: number;
      /** Formats a value for the legend, e.g. (n) => `${n} GB`. */
      format?: (n: number) => string;
      freeLabel?: string;
      thickness?: number;
    })
  | (Common & {
      variant: "steps";
      steps: readonly ProgressStep[];
      /** Index of the running step. steps.length means all done. */
      current: number;
      /** How far the running step is, 0 to 1. */
      stepProgress?: number;
      /** "auto" lays the steps in a row when there's room for them, else down the side. */
      orientation?: "auto" | "vertical" | "horizontal";
    });

const SPRING = { type: "spring", duration: 0.7, bounce: 0 } as const;
const QUICK = { type: "spring", duration: 0.35, bounce: 0 } as const;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const PALETTE = ["#3b82f6", "#8b5cf6", "#f59e0b", "#10b981", "#ec4899", "#64748b"];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function Progress(props: ProgressProps) {
  return (
    <MotionConfig reducedMotion="user">
      {props.variant === "ring" ? (
        <Ring {...props} />
      ) : props.variant === "segments" ? (
        <Segments {...props} />
      ) : props.variant === "steps" ? (
        <Steps {...props} />
      ) : (
        <Bar {...props} />
      )}
    </MotionConfig>
  );
}

function Check({ size = 12, delay = 0 }: { size?: number; delay?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="M2.6 6.3 4.9 8.6 9.4 3.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay, ease: EASE_OUT }} />
    </svg>
  );
}

/** One spring per value: it drives the fill and the number together, so they never drift apart. */
function useEased(p: number) {
  const spring = useSpring(p, { duration: 0.7, bounce: 0 });
  useEffect(() => spring.set(p), [spring, p]);
  const pct = useTransform(spring, (v) => `${Math.floor(v * 100 + 0.0001)}%`);
  return { spring, pct };
}

// ─── Bar ─────────────────────────────────────────────────────────────────────

function Bar({ value, max = 100, label, detail, showValue = true, thickness = 6, className }: Extract<ProgressProps, { variant?: "bar" }>) {
  const p = value === null ? null : clamp01(value / max);
  const done = p === 1;
  const { spring, pct } = useEased(p ?? 0);
  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          {label && <span className="truncate font-medium">{label}</span>}
          {showValue && p !== null && (
            <span className={cn("flex items-center gap-1 tabular-nums transition-colors duration-300", done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
              <AnimatePresence initial={false}>{done && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={QUICK}><Check /></motion.span>}</AnimatePresence>
              <motion.span>{pct}</motion.span>
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        className="relative w-full overflow-hidden rounded-full bg-muted"
        style={{ height: thickness }}
      >
        {p === null ? (
          <div className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-foreground motion-safe:animate-[pg-slide_1.3s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:w-full motion-reduce:opacity-40" />
        ) : (
          <motion.div
            className={cn("absolute inset-0 origin-left rounded-full transition-colors duration-300", done ? "bg-emerald-500" : "bg-foreground")}
            style={{ scaleX: spring }}
          />
        )}
        <style>{`@keyframes pg-slide{from{transform:translateX(-100%)}to{transform:translateX(250%)}}`}</style>
      </div>
      {detail && <div className="mt-2 truncate text-[13px] tabular-nums text-muted-foreground">{detail}</div>}
    </div>
  );
}

// ─── Ring ────────────────────────────────────────────────────────────────────

function Ring({ value, max = 100, label, detail, showValue = true, size = 120, thickness = 10, className }: Extract<ProgressProps, { variant: "ring" }>) {
  const p = clamp01(value / max);
  const done = p === 1;
  const r = (size - thickness) / 2;
  const { spring, pct } = useEased(p);
  const arc = useTransform(spring, (v) => Math.max(0.0001, v));
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="relative grid place-items-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className="stroke-muted" />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={thickness}
            strokeLinecap="round"
            className={cn("transition-[stroke] duration-300", done ? "stroke-emerald-500" : "stroke-foreground")}
            style={{ pathLength: arc }}
          />
        </svg>
        {showValue && (
          <div className="absolute flex flex-col items-center">
            <AnimatePresence initial={false} mode="popLayout">
              {done ? (
                <motion.span
                  key="done"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={QUICK}
                  className="grid size-9 place-items-center rounded-full bg-emerald-500 text-white"
                >
                  <Check size={18} delay={0.1} />
                </motion.span>
              ) : (
                <motion.span
                  key="value"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={QUICK}
                  className="font-medium tabular-nums"
                  style={{ fontSize: Math.max(13, size * 0.2) }}
                >
                  <motion.span>{pct}</motion.span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
      {(label || detail) && (
        <div className="text-center">
          {label && <div className="text-sm font-medium">{label}</div>}
          {detail && <div className="mt-0.5 text-[13px] tabular-nums text-muted-foreground">{detail}</div>}
        </div>
      )}
    </div>
  );
}

// ─── Segments ────────────────────────────────────────────────────────────────

function Segments({
  segments,
  max,
  label,
  format = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 1 }),
  freeLabel = "Free",
  showValue = true,
  thickness = 12,
  className,
}: Extract<ProgressProps, { variant: "segments" }>) {
  const [hot, setHot] = useState<number | null>(null);
  const used = segments.reduce((s, x) => s + x.value, 0);
  const free = Math.max(0, max - used);
  const parts = segments.map((s, i) => {
    const before = segments.slice(0, i).reduce((n, x) => n + x.value, 0);
    return { ...s, from: clamp01(before / max), share: clamp01(s.value / max), color: s.color ?? PALETTE[i % PALETTE.length] };
  });

  return (
    <div className={cn("@container w-full", className)}>
      {(label || showValue) && (
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          {label && <span className="truncate font-medium">{label}</span>}
          {showValue && (
            <span className="tabular-nums text-muted-foreground">
              {format(used)} of {format(max)}
            </span>
          )}
        </div>
      )}
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={used}
        className="relative w-full overflow-hidden rounded-full bg-muted"
        style={{ height: thickness }}
        onPointerLeave={() => setHot(null)}
      >
        {parts.map((s, i) => (
          <motion.div
            key={s.label}
            aria-hidden
            onPointerEnter={() => setHot(i)}
            className="absolute inset-0 origin-left"
            style={{ backgroundColor: s.color }}
            initial={false}
            animate={{ x: `${s.from * 100}%`, scaleX: Math.max(s.share, 0.0001), opacity: hot === null || hot === i ? 1 : 0.3 }}
            transition={{ ...SPRING, opacity: { duration: 0.15 } }}
          />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1 @[440px]:grid-cols-2" onPointerLeave={() => setHot(null)}>
        {parts.map((s, i) => (
          <li
            key={s.label}
            onPointerEnter={() => setHot(i)}
            onFocus={() => setHot(i)}
            onBlur={() => setHot(null)}
            tabIndex={0}
            className={cn(
              "-mx-2 flex min-h-8 items-center gap-2.5 rounded-lg px-2 text-sm outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-neutral-400",
              hot !== null && hot !== i && "opacity-45",
            )}
          >
            <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: s.color }} />
            <span className="min-w-0 flex-1 truncate">{s.label}</span>
            <span className="tabular-nums text-muted-foreground">{format(s.value)}</span>
            <span className="w-10 text-right text-[12px] tabular-nums text-muted-foreground/70">
              {Math.round((s.value / max) * 100)}%
            </span>
          </li>
        ))}
        <li className="-mx-2 flex min-h-8 items-center gap-2.5 px-2 text-sm text-muted-foreground">
          <span aria-hidden className="size-2.5 shrink-0 rounded-[3px] bg-muted shadow-[inset_0_0_0_1px_var(--border)]" />
          <span className="min-w-0 flex-1 truncate">{freeLabel}</span>
          <span className="tabular-nums">{format(free)}</span>
          <span className="w-10 text-right text-[12px] tabular-nums text-muted-foreground/70">
            {Math.round((free / max) * 100)}%
          </span>
        </li>
      </ul>
    </div>
  );
}

// ─── Steps ───────────────────────────────────────────────────────────────────

function Steps({ steps, current, stepProgress, label, orientation = "auto", className }: Extract<ProgressProps, { variant: "steps" }>) {
  const uid = useId();
  const total = steps.length;
  const box = useRef<HTMLDivElement>(null);
  const [roomy, setRoomy] = useState(false);
  useLayoutEffect(() => {
    if (orientation !== "auto" || !box.current) return;
    // About 120px a step keeps labels whole.
    const ro = new ResizeObserver(([e]) => setRoomy(e.contentRect.width >= total * 120));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [orientation, total]);
  const vertical = orientation === "vertical" || (orientation === "auto" && !roomy);
  // The rail fills to the running step, plus its own share on the way to the next.
  const run = clamp01(stepProgress ?? 0);
  const fill = total > 1 ? clamp01((Math.min(current, total - 1) + (current < total - 1 ? run : 0)) / (total - 1)) : current >= total ? 1 : 0;

  return (
    <div ref={box} className={cn("w-full", className)}>
      {label && (
        <div className="mb-3 flex items-baseline justify-between gap-3 text-sm">
          <span className="truncate font-medium">{label}</span>
          <span className="tabular-nums text-muted-foreground">
            <Roll value={Math.min(current, total)} /> of {total}
          </span>
        </div>
      )}
      <ol
        aria-label={label}
        className={cn("relative", vertical ? "flex flex-col gap-5" : "grid")}
        style={vertical ? undefined : { gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {/* The rail runs from the first dot's centre to the last. */}
        <span
          aria-hidden
          className={cn("absolute bg-muted", vertical ? "left-[13px] top-3.5 bottom-3.5 w-0.5" : "top-[13px] h-0.5")}
          style={vertical ? undefined : { left: `${50 / total}%`, right: `${50 / total}%` }}
        >
          <motion.span
            className={cn("absolute inset-0 bg-foreground", vertical ? "origin-top" : "origin-left")}
            initial={false}
            animate={vertical ? { scaleY: fill } : { scaleX: fill }}
            transition={SPRING}
          />
        </span>
        {steps.map((s, i) => {
          const state = i < current ? "done" : i === current ? "active" : "todo";
          return (
            <li
              key={`${uid}-${i}`}
              aria-current={state === "active" ? "step" : undefined}
              className={cn("relative flex min-w-0", vertical ? "items-start gap-3" : "flex-col items-center gap-2 px-1 text-center")}
            >
              <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full bg-background">
                <motion.span
                  className={cn(
                    "absolute inset-0 rounded-full transition-[background-color,box-shadow] duration-300",
                    state === "done" ? "bg-foreground" : "bg-background shadow-[inset_0_0_0_1.5px_var(--border)]",
                  )}
                  animate={{ scale: state === "active" ? 1.08 : 1 }}
                  transition={QUICK}
                />
                {state === "active" && (
                  <svg className="absolute inset-0 -rotate-90" viewBox="0 0 28 28" aria-hidden>
                    <motion.circle
                      cx={14}
                      cy={14}
                      r={13}
                      fill="none"
                      strokeWidth={2}
                      strokeLinecap="round"
                      className="stroke-foreground"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: Math.max(0.02, run) }}
                      transition={SPRING}
                    />
                  </svg>
                )}
                <span className={cn("relative text-[12px] font-medium tabular-nums", state === "done" ? "text-background" : state === "active" ? "text-foreground" : "text-muted-foreground")}>
                  {state === "done" ? <Check size={13} /> : i + 1}
                </span>
              </span>
              <span className={cn("min-w-0", vertical && "pt-[3px]")}>
                <span className={cn("block truncate text-sm transition-colors duration-300", state === "todo" ? "text-muted-foreground" : "font-medium text-foreground")}>{s.label}</span>
                <AnimatePresence initial={false} mode="popLayout">
                  {s.detail && (
                    <motion.span
                      key={s.detail}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className={cn("block truncate text-[12px] tabular-nums text-muted-foreground", !vertical && "hidden sm:block")}
                    >
                      {s.detail}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A small count whose digits roll up when it grows and down when it shrinks. */
function Roll({ value }: { value: number }) {
  const [last, setLast] = useState(value);
  const [dir, setDir] = useState(1);
  if (last !== value) {
    setDir(value > last ? 1 : -1);
    setLast(value);
  }
  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
      <AnimatePresence initial={false} mode="popLayout" custom={dir}>
        <motion.span
          key={value}
          custom={dir}
          variants={{ in: (d: number) => ({ y: d * 10, opacity: 0 }), on: { y: 0, opacity: 1 }, out: (d: number) => ({ y: d * -10, opacity: 0 }) }}
          initial="in"
          animate="on"
          exit="out"
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
