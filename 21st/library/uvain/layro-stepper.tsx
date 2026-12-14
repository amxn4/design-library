"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, Check } from "lucide-react";

/* Layro System · Stepper. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/* =========================================================== stepper == */

/* ==========================================================================
   Stepper

   Where someone is in a multi-step flow — onboarding, checkout, a signing
   sequence — and how much is left. Steps before the current one are done
   (a check), the current one is marked, the rest are upcoming. A step can
   be flagged `error` to send someone back to it.

     <Stepper current={1} steps={[
       { title: "Workspace", description: "Name and URL" },
       { title: "Invite team" },
       { title: "Billing" },
     ]} />

   It is an ordered list; the current step carries `aria-current="step"` and
   every step says its state in words to a screen reader, not only in colour.
   With `onStepClick`, completed steps become buttons, so people can go back
   and fix something — never forward past a step they have not done.
   ========================================================================== */

export interface Step {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Flag a step as needing attention, whatever its position. */
  error?: boolean;
  /** Can be skipped; shown as "Optional". */
  optional?: boolean;
}

export interface StepperProps extends React.HTMLAttributes<HTMLOListElement> {
  steps: Step[];
  /** 0-based index of the step in progress. `steps.length` means all done. */
  current: number;
  orientation?: "horizontal" | "vertical";
  /** Makes completed steps clickable. */
  onStepClick?: (index: number) => void;
}

export function Stepper({ steps, current, orientation = "horizontal", onStepClick, className, ...rest }: StepperProps) {
  const vertical = orientation === "vertical";
  return (
    <ol
      className={cn(vertical ? "grid gap-0" : "flex w-full items-start gap-2", className)}
      {...rest}
    >
      {steps.map((s, i) => {
        const state: "done" | "current" | "upcoming" | "error" = s.error
          ? "error"
          : i < current
            ? "done"
            : i === current
              ? "current"
              : "upcoming";
        const clickable = !!onStepClick && (state === "done" || state === "error") && i !== current;
        const stateText = { done: "completed", current: "current step", upcoming: "not started", error: "needs attention" }[state];

        const marker = (
          <span
            aria-hidden
            className={cn(
              "relative z-[1] grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular-nums transition-colors",
              state === "done" && "bg-primary text-primary-foreground",
              state === "current" && "bg-card text-foreground ring-2 ring-primary",
              state === "upcoming" && "bg-card text-muted-foreground ring-1 ring-inset ring-input",
              state === "error" && "bg-destructive/10 text-red-700 dark:text-red-400 ring-1 ring-inset ring-destructive/40",
            )}
          >
            {state === "done" ? <Check className="size-3.5" strokeWidth={3} /> : state === "error" ? <AlertTriangle className="size-3.5" /> : i + 1}
          </span>
        );

        const text = (
          <span className="grid min-w-0 gap-0.5 pt-1">
            <span
              className={cn(
                "text-[13px] leading-tight font-medium",
                state === "upcoming" ? "text-muted-foreground" : state === "error" ? "text-red-700 dark:text-red-400" : "text-foreground",
              )}
            >
              {s.title}
              <span className="sr-only">, {stateText}</span>
            </span>
            {(s.description || s.optional) && (
              <span className="text-[12px] leading-snug text-muted-foreground">
                {s.description}
                {s.optional && (s.description ? " · Optional" : "Optional")}
              </span>
            )}
          </span>
        );

        const connector = i < steps.length - 1 && (
          <span
            aria-hidden
            className={cn(
              "bg-border",
              i < current && "bg-primary",
              vertical ? "absolute top-8 bottom-1 left-[13px] w-0.5 rounded-full" : "mt-3.5 h-0.5 min-w-4 flex-1 rounded-full",
            )}
          />
        );

        const inner = (
          <>
            {marker}
            {text}
          </>
        );

        return (
          <li
            key={i}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(vertical ? "relative pb-6 last:pb-0" : "flex min-w-0 flex-1 items-start gap-2 last:flex-none")}
          >
            {clickable ? (
              <button
                type="button"
                onClick={() => onStepClick!(i)}
                className={cn("-m-1 flex cursor-pointer items-start gap-2.5 rounded-[10px] p-1 text-left hover:bg-accent", FOCUS)}
              >
                {inner}
              </button>
            ) : (
              <div className="flex items-start gap-2.5">{inner}</div>
            )}
            {connector}
          </li>
        );
      })}
    </ol>
  );
}

export { Stepper as Component };
