import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center w-fit border border-transparent font-medium whitespace-nowrap outline-none transition-shadow",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-3",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        outline: "border-border bg-transparent dark:bg-input/32",
        secondary: "bg-secondary text-secondary-foreground",
        info: "bg-sky-500 text-white",
        success: "bg-emerald-500 text-white",
        warning: "bg-yellow-500 text-white",
        destructive: "bg-destructive text-white",
        focus: "bg-primary text-primary-foreground",
        invert: "bg-zinc-900 text-zinc-50 dark:bg-zinc-700",
        "primary-light":
          "border-primary/10 bg-primary/10 text-primary dark:border-primary/25 dark:bg-primary/15 dark:text-primary",
        "warning-light":
          "border-yellow-500/15 bg-yellow-500/10 text-yellow-700 dark:border-yellow-500/25 dark:bg-yellow-500/15 dark:text-yellow-500",
        "success-light":
          "border-emerald-500/15 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-500",
        "info-light":
          "border-sky-500/15 bg-sky-500/10 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/15 dark:text-sky-500",
        "destructive-light":
          "border-destructive/15 bg-destructive/10 text-destructive dark:border-destructive/25 dark:bg-destructive/15 dark:text-destructive",
        "invert-light":
          "border-zinc-900/15 bg-zinc-900/10 text-foreground dark:border-zinc-500/45 dark:bg-zinc-500/35 dark:text-zinc-50",
        "focus-light":
          "border-primary/15 bg-primary/10 text-primary dark:border-primary/25 dark:bg-primary/15 dark:text-primary",
        "primary-outline": "bg-background border-border text-primary dark:bg-input/30",
        "warning-outline":
          "bg-background border-border text-yellow-700 dark:bg-input/30 dark:text-yellow-500",
        "success-outline":
          "bg-background border-border text-emerald-700 dark:bg-input/30 dark:text-emerald-500",
        "info-outline": "bg-background border-border text-sky-700 dark:bg-input/30 dark:text-sky-500",
        "destructive-outline":
          "bg-background border-border text-destructive dark:bg-input/30",
        "invert-outline": "bg-background border-border text-foreground dark:bg-input/30",
        "focus-outline": "bg-background border-border text-primary dark:bg-input/30",
      },
      size: {
        xs: "px-1 py-0.25 text-[0.6rem] leading-none h-4 min-w-4 gap-1",
        sm: "px-1 py-0.25 text-[0.625rem] leading-none h-4.5 min-w-4.5 gap-1",
        default: "px-1.25 py-0.5 text-xs h-5 min-w-5 gap-1",
        lg: "px-1.5 py-0.5 text-xs h-5.5 min-w-5.5 gap-1",
        xl: "px-2 py-0.75 text-sm h-6 min-w-6 gap-1.5",
      },
      /** `default`: subtle radius. `full`: pill radius. */
      radius: {
        default: "rounded-sm",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      radius: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, radius, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size, radius, className }))}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
