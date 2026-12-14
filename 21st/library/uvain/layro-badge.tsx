"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";

/* Layro System · Badge. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

/* ============================================================= badge == */

/* ==========================================================================
   Badge

   A short label attached to something: a count, a plan, a state. Tones carry
   meaning, not decoration — `success`, `warning`, `destructive` and `info` are
   the four status colours from the theme, and `neutral` is the default for
   everything that is merely a fact.

   `dot` adds a leading status dot, for states that change ("Live", "Syncing").
   For billing and access states with a fixed vocabulary, StatusChip already
   knows the words; Badge is the open-ended version.
   ========================================================================== */

const TONE = {
  neutral: "bg-muted text-foreground/80",
  primary: "bg-primary text-primary-foreground",
  outline: "text-foreground/80 ring-1 ring-inset ring-border",
  success: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  warning: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  destructive: "bg-destructive/10 text-red-700 dark:text-red-400",
  info: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
} as const;

const DOT: Record<keyof typeof TONE, string> = {
  neutral: "bg-muted-foreground",
  primary: "bg-primary-foreground",
  outline: "bg-muted-foreground",
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  destructive: "bg-red-600",
  info: "bg-sky-600",
};

export type BadgeTone = keyof typeof TONE;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: "sm" | "md";
  /** A leading dot in the tone's colour. */
  dot?: boolean;
  /** Render the child (a link, say) with badge styling. */
  asChild?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = "neutral", size = "md", dot = false, asChild = false, className, children, ...props },
  ref,
) {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      ref={ref}
      data-tone={tone}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 font-medium whitespace-nowrap",
        size === "sm" ? "h-[18px] rounded-[6px] px-1.5 text-[10.5px]" : "h-[21px] rounded-[7px] px-2 text-[11.5px]",
        "[&_svg]:size-3 [&_svg]:shrink-0",
        TONE[tone],
        SQUIRCLE,
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {dot && <span aria-hidden className={cn("size-1.5 rounded-full", DOT[tone])} />}
          {children}
        </>
      )}
    </Comp>
  );
});

export { Badge as Component };
