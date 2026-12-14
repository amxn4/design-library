"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Inbox, Loader2 } from "lucide-react";

/* Layro System · State. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

/* ============================================================= state == */

/* ==========================================================================
   State — empty, error, success, loading — and Skeleton

   The screens nobody designs until they ship broken. One component, four
   kinds, and one rule each:

     empty     say what goes here and give the one action that fills it
     error     say what failed in plain words, and offer Retry — never a code alone
     success   say what happened and what now; do not make them hunt for "Next"
     loading   for waits you cannot shape; prefer Skeleton when you can

     <State kind="empty" title="No invoices yet"
            description="Your first one appears after the trial ends on 14 Oct."
            action={<Button>Add payment method</Button>} />

   Errors are announced (role="alert"); loading is announced once, politely.
   ========================================================================== */

const ICON = {
  empty: Inbox,
  error: AlertTriangle,
  success: CheckCircle2,
  loading: Loader2,
} as const;

const TINT = {
  empty: "bg-muted text-muted-foreground",
  error: "bg-destructive/10 text-red-700 dark:text-red-400",
  success: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  loading: "bg-muted text-muted-foreground",
} as const;

export type StateKind = keyof typeof ICON;

export interface StateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  kind?: StateKind;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Replace the default icon. */
  icon?: React.ReactNode;
  /** The primary action — one. */
  action?: React.ReactNode;
  /** A quieter second action, a link to docs. */
  secondaryAction?: React.ReactNode;
  /** Draw a dashed frame — for an empty region inside a page. */
  framed?: boolean;
  size?: "sm" | "md";
}

export function State({
  kind = "empty",
  title,
  description,
  icon,
  action,
  secondaryAction,
  framed = false,
  size = "md",
  className,
  ...rest
}: StateProps) {
  const Icon = ICON[kind];
  const live = kind === "error" ? { role: "alert" as const } : kind === "loading" ? { role: "status" as const, "aria-live": "polite" as const } : {};
  return (
    <div
      data-state-kind={kind}
      {...live}
      className={cn(
        "flex flex-col items-center text-center",
        size === "sm" ? "gap-2 px-4 py-6" : "gap-3 px-6 py-10",
        framed && cn("rounded-[14px] border border-dashed border-input", SQUIRCLE),
        className,
      )}
      {...rest}
    >
      <span className={cn("grid place-items-center rounded-[12px]", size === "sm" ? "size-9" : "size-11", TINT[kind], SQUIRCLE)}>
        {icon ?? <Icon aria-hidden className={cn(size === "sm" ? "size-4" : "size-5", kind === "loading" && "motion-safe:animate-spin")} />}
      </span>
      <div className="grid max-w-[40ch] gap-1">
        <p className={cn("font-semibold text-foreground", size === "sm" ? "text-[13px]" : "text-[14.5px]")}>{title}</p>
        {description && <p className="text-[12.5px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {(action || secondaryAction) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- skeleton -- */

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Render lines of text-shaped bars. */
  lines?: number;
}

/**
 * A grey shape where content is about to be. Match the layout it replaces —
 * a skeleton shaped like the real thing is what makes a load feel short.
 * Hidden from screen readers; announce the loading on the region instead.
 */
export function Skeleton({ className, lines, ...rest }: SkeletonProps) {
  if (lines) {
    return (
      <div aria-hidden className={cn("grid gap-2", className)} {...rest}>
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className="h-3 rounded-full bg-foreground/[0.07] motion-safe:animate-pulse"
            style={{ width: i === lines - 1 && lines > 1 ? "62%" : "100%" }}
          />
        ))}
      </div>
    );
  }
  return <div aria-hidden className={cn("rounded-[8px] bg-foreground/[0.07] motion-safe:animate-pulse", className)} {...rest} />;
}

export { State as Component };
