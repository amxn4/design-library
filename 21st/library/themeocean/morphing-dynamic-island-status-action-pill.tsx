// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type IslandState = "idle" | "processing" | "complete" | "expanded";

export interface ComponentProps {
  /** Which of the four shapes the island is in. */
  state: IslandState;
  /** Main label. */
  title: string;
  /** Second line, shown in every state except idle. */
  subtitle?: string;
  /** 0 to 100. Leave it out for an endless "working" bar. */
  progress?: number;
  /** Anything you want to show inside the open card. */
  expandedContent?: React.ReactNode;
  /** Called when the arrow on the pill is pressed. */
  onToggleExpand?: () => void;
  /** Text of the button on the finished pill. */
  actionLabel?: string;
  /** Called when that button is pressed. */
  onAction?: () => void;
  className?: string;
}



/* ------------------------------------------------------------------ */
/* Shape of each state                                                 */
/* ------------------------------------------------------------------ */

const SHAPES: Record<IslandState, { width: number; height: number | "auto"; radius: number }> = {
  idle: { width: 216, height: 44, radius: 22 },
  processing: { width: 340, height: 68, radius: 34 },
  complete: { width: 360, height: 68, radius: 34 },
  expanded: { width: 400, height: "auto", radius: 28 },
};

// Soft inner highlight on the top edge plus deep ambient shadows
const SURFACE =
  "shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.7),inset_0_0_0_1px_hsl(0_0%_100%/0.25),0_28px_56px_-18px_hsl(240_10%_4%/0.35),0_4px_10px_-2px_hsl(240_10%_4%/0.1)] " +
  "dark:shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.12),inset_0_0_0_1px_hsl(0_0%_100%/0.03),0_32px_64px_-16px_rgb(0_0_0/0.85),0_4px_12px_rgb(0_0_0/0.5)]";



/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function ProgressBar({ progress, reduced }: { progress?: number; reduced: boolean }) {
  const known = typeof progress === "number";
  const value = known ? Math.min(100, Math.max(0, progress)) : 0;

  return (
    <div
      role="progressbar"
      aria-label="Progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={known ? Math.round(value) : undefined}
      className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      {known ? (
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={false}
          animate={{ width: value + "%" }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 24 }}
        />
      ) : (
        <motion.div
          className="absolute inset-y-0 w-2/5 rounded-full bg-primary"
          initial={{ left: "-40%" }}
          animate={reduced ? { left: "30%" } : { left: ["-40%", "100%"] }}
          transition={reduced ? { duration: 0 } : { duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

// The AI badge: a ring that spins, with a sparkle that breathes in the middle
function AiOrb({ reduced }: { reduced: boolean }) {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
      <motion.span
        aria-hidden="true"
        className="absolute inset-0"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      >
        <Loader2 className="size-10 stroke-[1.5] opacity-70" />
      </motion.span>
      <motion.span
        aria-hidden="true"
        animate={reduced ? undefined : { scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="size-4" />
      </motion.span>
    </span>
  );
}

// A checkmark that draws itself
function DoneBadge({ reduced }: { reduced: boolean }) {
  return (
    <motion.span
      initial={reduced ? false : { scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-500/30"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.12, ease: "easeOut" }}
        />
      </svg>
    </motion.span>
  );
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function Component({
  state,
  title,
  subtitle,
  progress,
  expandedContent,
  onToggleExpand,
  actionLabel = "View",
  onAction,
  className,
}: ComponentProps) {
  const reduced = !!useReducedMotion();
  const shape = SHAPES[state];

  // One spring drives width, height and corner radius together
  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 28, mass: 0.9 };

  // Content swaps with a quick fade and a little blur
  const swap = {
    initial: reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: "blur(4px)" },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: "blur(4px)" },
    transition: { duration: reduced ? 0 : 0.22, ease: "easeOut" as const },
  };

  const canToggle = !!onToggleExpand && state !== "idle";
  const percent = typeof progress === "number" ? Math.round(Math.min(100, Math.max(0, progress))) : null;

  const toggle = canToggle && (
    <button
      type="button"
      onClick={onToggleExpand}
      aria-expanded={state === "expanded"}
      aria-label={state === "expanded" ? "Collapse details" : "Expand details"}
      className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <motion.span animate={{ rotate: state === "expanded" ? 180 : 0 }} transition={spring} className="grid place-items-center">
        <ChevronDown className="size-4" aria-hidden="true" />
      </motion.span>
    </button>
  );

  return (
    <div className={cn("flex w-full justify-center px-3", className)}>
      {/* Screen readers hear every state change */}
      <p className="sr-only" role="status" aria-live="polite">
        {title}
        {subtitle ? ". " + subtitle : ""}
      </p>

      <motion.div
        initial={false}
        animate={{ width: shape.width, height: shape.height, borderRadius: shape.radius }}
        transition={spring}
        style={{ maxWidth: "100%" }}
        className={cn("relative overflow-hidden border border-border bg-card text-foreground", SURFACE)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {/* ---------- idle ---------- */}
          {state === "idle" && (
            <motion.div key="idle" {...swap} className="flex h-11 items-center gap-2.5 px-4">
              <span className="relative flex size-2.5 shrink-0">
                {!reduced && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60" />}
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="truncate text-sm font-medium">{title}</span>
            </motion.div>
          )}

          {/* ---------- processing ---------- */}
          {state === "processing" && (
            <motion.div key="processing" {...swap} className="flex h-[66px] items-center gap-3 pl-3 pr-2">
              <AiOrb reduced={reduced} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold leading-5">{title}</p>
                  {percent !== null && <span className="text-xs font-medium tabular-nums text-muted-foreground">{percent}%</span>}
                </div>
                {subtitle && <p className="truncate text-xs leading-4 text-muted-foreground">{subtitle}</p>}
                <div className="mt-1.5">
                  <ProgressBar progress={progress} reduced={reduced} />
                </div>
              </div>
              {toggle}
            </motion.div>
          )}

          {/* ---------- complete ---------- */}
          {state === "complete" && (
            <motion.div key="complete" {...swap} className="flex h-[66px] items-center gap-3 pl-3 pr-2">
              <DoneBadge reduced={reduced} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-5">{title}</p>
                {subtitle && <p className="truncate text-xs leading-4 text-muted-foreground">{subtitle}</p>}
              </div>
              {onAction && (
                <button
                  type="button"
                  onClick={onAction}
                  className="h-8 shrink-0 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/30 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {actionLabel}
                </button>
              )}
              {toggle}
            </motion.div>
          )}

          {/* ---------- expanded ---------- */}
          {state === "expanded" && (
            <motion.div key="expanded" {...swap} className="p-3">
              <div className="flex items-center gap-3 pr-1">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/30">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold leading-5">{title}</p>
                  {subtitle && <p className="truncate text-xs leading-4 text-muted-foreground">{subtitle}</p>}
                </div>
                {toggle}
              </div>

              {percent !== null && (
                <div className="mt-3 flex items-center gap-3">
                  <ProgressBar progress={progress} reduced={reduced} />
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">{percent}%</span>
                </div>
              )}

              {expandedContent && (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.28, delay: reduced ? 0 : 0.08 }}
                  className="mt-3"
                >
                  {expandedContent}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default Component;
