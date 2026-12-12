"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type BadgeVariant = "default" | "secondary" | "outline" | "destructive"
export type BadgeColor =
  | "neutral"
  | "green"
  | "blue"
  | "violet"
  | "pink"
  | "red"
  | "amber"
export type BadgeSize = "sm" | "md"

const TINT =
  "bg-[color-mix(in_oklab,oklch(0.46_0.1_var(--badge-hue))_12%,transparent)] text-[oklch(0.46_0.1_var(--badge-hue))] dark:bg-[color-mix(in_oklab,oklch(0.8_0.1_var(--badge-hue))_12%,transparent)] dark:text-[oklch(0.8_0.1_var(--badge-hue))]"

const SURFACE: Record<BadgeVariant, string> = {
  default:
    "bg-primary bg-[linear-gradient(to_bottom,rgb(255_255_255/0.13),rgb(255_255_255/0)_62%)] text-primary-foreground shadow-[var(--edge-control,inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.1))]",
  secondary: "bg-foreground/[0.06] text-foreground",
  outline:
    "bg-background text-foreground shadow-[var(--edge-field,inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_13%,transparent))]",
  destructive: `${TINT} [--badge-hue:25]`,
}

const COLOR: Record<BadgeColor, string> = {
  neutral: "bg-foreground/[0.06] text-foreground/70",
  green: `${TINT} [--badge-hue:160]`,
  blue: `${TINT} [--badge-hue:250]`,
  violet: `${TINT} [--badge-hue:295]`,
  pink: `${TINT} [--badge-hue:350]`,
  red: `${TINT} [--badge-hue:25]`,
  amber: `${TINT} [--badge-hue:75]`,
}

const SIZE: Record<BadgeSize, string> = {
  sm: "h-5 min-w-5 gap-1 px-2 text-[12px] [&_svg]:size-3",
  md: "h-6 min-w-6 gap-1.5 px-2.5 text-[13px] [&_svg]:size-3.5",
}

export type BadgeProps = React.ComponentProps<"span"> & {
  variant?: BadgeVariant
  color?: BadgeColor
  size?: BadgeSize
  dot?: boolean
}

export function Badge({
  variant = "default",
  color,
  size = "md",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full leading-none font-medium tracking-[-0.006em] whitespace-nowrap tabular-nums select-none [&_svg]:shrink-0",
        color ? COLOR[color] : SURFACE[variant],
        SIZE[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden
          className="size-1.5 shrink-0 rounded-full bg-current"
        />
      )}
      {children}
    </span>
  )
}

const CHIP_SIZE: Record<BadgeSize, string> = {
  sm: "h-6 px-2 text-[12px]",
  md: "h-7 px-2.5 text-[13px]",
}

const CHIP_CHECK: Record<BadgeSize, { reveal: string; icon: string }> = {
  sm: { reveal: "group-has-checked/chip:w-4", icon: "size-3" },
  md: { reveal: "group-has-checked/chip:w-[18px]", icon: "size-3.5" },
}

export type SelectableBadgeProps = Omit<
  React.ComponentProps<"input">,
  "type" | "size" | "className" | "onChange" | "children"
> & {
  size?: BadgeSize
  className?: string
  children?: React.ReactNode
  onCheckedChange?: (
    checked: boolean,
    event: React.ChangeEvent<HTMLInputElement>
  ) => void
}

export function SelectableBadge({
  size = "md",
  className,
  children,
  onCheckedChange,
  ...props
}: SelectableBadgeProps) {
  return (
    <label
      className={cn(
        "group/chip relative inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full leading-none font-medium tracking-[-0.006em] whitespace-nowrap select-none [-webkit-tap-highlight-color:transparent]",
        "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.09]",
        "has-checked:bg-primary has-checked:bg-[linear-gradient(to_bottom,rgb(255_255_255/0.13),rgb(255_255_255/0)_62%)] has-checked:text-primary-foreground has-checked:shadow-[var(--edge-control,inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.1))] has-checked:hover:bg-primary/92",
        "[transition:scale_400ms_cubic-bezier(0.22,1,0.36,1),background-color_150ms_ease-out,color_150ms_ease-out,box-shadow_150ms_ease-out,outline-offset_150ms_ease-out]",
        "active:scale-[0.97] active:[transition:scale_100ms_ease-out,background-color_100ms_ease-out,box-shadow_100ms_ease-out]",
        "outline-2 outline-offset-0 outline-transparent has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        "has-disabled:pointer-events-none has-disabled:opacity-45",
        "motion-reduce:transition-none motion-reduce:active:scale-100",
        CHIP_SIZE[size],
        className
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        onChange={(event) =>
          onCheckedChange?.(event.currentTarget.checked, event)
        }
        {...props}
      />
      <span
        aria-hidden
        className={cn(
          "grid w-0 shrink-0 overflow-hidden [transition:width_250ms_cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
          CHIP_CHECK[size].reveal
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={CHIP_CHECK[size].icon}
        >
          <path
            d="M3.5 8.5l3 3 6-7"
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:1] [transition:stroke-dashoffset_150ms_cubic-bezier(0.4,0,1,1)] group-has-checked/chip:[stroke-dashoffset:0] group-has-checked/chip:[transition:stroke-dashoffset_250ms_cubic-bezier(0.22,1,0.36,1)_50ms] motion-reduce:transition-none"
          />
        </svg>
      </span>
      {children}
    </label>
  )
}
