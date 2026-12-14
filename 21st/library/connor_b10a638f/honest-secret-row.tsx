"use client";

import * as React from "react";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import {
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Copy as CopyIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  KeyRound as KeyIcon,
  LoaderCircle as LoaderCircleIcon,
  RefreshCw as RotateIcon,
  Trash2 as RevokeIcon,
} from "honestui/icons";

import { cn } from "@/lib/utils";

// --- secret-row-types (Honest UI, secret-row-types.ts) ---
export type SecretRowStatus = "active" | "revoked" | "expired"

export type SecretRowSecret = {
  id: string
  /** What the person called the key, such as "Production server". */
  name: string
  /** The visible start of the key, such as `hk_live_`. Shown even while masked. */
  prefix?: string | undefined
  /** The last characters of the key. Shown even while masked. */
  last4?: string | undefined
  /**
   * The full value, when the page already has it. Leave it out and pass
   * `onReveal` to fetch it only when someone asks to see it.
   */
  value?: string | undefined
  createdAt: Date | string | number
  /** `null` means the key has never been used. */
  lastUsedAt?: Date | string | number | null | undefined
  expiresAt?: Date | string | number | null | undefined
  scopes?: readonly string[] | undefined
  status?: SecretRowStatus | undefined
}

/** What a rotation returns: the new value, shown once, and its new visible parts. */
export type SecretRotation = {
  value: string
  prefix?: string | undefined
  last4?: string | undefined
}

/**
 * Where the row is in its life: browsing, asking to confirm a rotation or a
 * revocation, waiting on one, or showing the new value once.
 */
export type SecretRowPhase =
  | { kind: "idle" }
  | { kind: "confirmRotate" }
  | { kind: "rotating" }
  | { kind: "rotated"; value: string }
  | { kind: "confirmRevoke" }
  | { kind: "revoking" }

export type SecretRowLabels = {
  reveal: (name: string) => string
  hide: (name: string) => string
  copy: (name: string) => string
  copied: string
  copyFailed: string
  revealFailed: string
  rotate: (name: string) => string
  revoke: (name: string) => string
  created: (date: string) => string
  lastUsed: (relative: string) => string
  neverUsed: string
  expires: (date: string) => string
  expired: string
  revoked: string
  scopes: string
  rotateTitle: string
  rotateDescription: string
  rotateConfirm: string
  rotating: string
  rotated: string
  rotateFailed: string
  newValueTitle: string
  newValueDescription: string
  copyNewValue: string
  done: string
  revokeTitle: string
  revokeDescription: string
  revokeConfirm: string
  revoking: string
  revokeFailed: string
  cancel: string
  /** Read in place of the bullets while the value is hidden. */
  masked: (prefix: string, last4: string) => string
  /** Short names shown in the tooltips over the row's icon buttons. */
  tooltips: { show: string; hide: string; copy: string; rotate: string; revoke: string }
}

// --- secret-row-utils (Honest UI, secret-row-utils.ts) ---
export const defaultSecretRowLabels: SecretRowLabels = {
  reveal: (name) => `Show ${name}`,
  hide: (name) => `Hide ${name}`,
  copy: (name) => `Copy ${name}`,
  copied: "Copied to clipboard.",
  copyFailed: "Could not copy. Select the key and copy it by hand.",
  revealFailed: "The key could not be loaded. Try again.",
  rotate: (name) => `Rotate ${name}`,
  revoke: (name) => `Revoke ${name}`,
  created: (date) => `Created ${date}`,
  lastUsed: (relative) => `Last used ${relative}`,
  neverUsed: "Never used",
  expires: (date) => `Expires ${date}`,
  expired: "Expired",
  revoked: "Revoked",
  scopes: "Scopes",
  rotateTitle: "Rotate this key?",
  rotateDescription: "A new key replaces it, and the current one stops working right away.",
  rotateConfirm: "Rotate key",
  rotating: "Rotating…",
  rotated: "Key rotated. Copy the new key now.",
  rotateFailed: "The key was not rotated. It still works.",
  newValueTitle: "Copy your new key",
  newValueDescription: "This is the only time it is shown in full.",
  copyNewValue: "Copy new key",
  done: "Done",
  revokeTitle: "Revoke this key?",
  revokeDescription: "Anything using it stops working right away. This cannot be undone.",
  revokeConfirm: "Revoke key",
  revoking: "Revoking…",
  revokeFailed: "The key was not revoked. It still works.",
  cancel: "Cancel",
  masked: (prefix, last4) =>
    [prefix && `${prefix}, hidden`, last4 && `ending in ${last4}`].filter(Boolean).join(", ") || "Hidden",
  tooltips: { show: "Show", hide: "Hide", copy: "Copy", rotate: "Rotate", revoke: "Revoke" },
}

/** The mask character. A bullet reads as hidden text and keeps its width in monospace. */
export const SECRET_MASK = "•"

/**
 * The masked form of a key: its prefix, a fixed run of bullets, and its last
 * characters. The run does not follow the real length, so the mask does not
 * leak it.
 */
export function maskSecret(
  secret: Pick<SecretRowSecret, "prefix" | "last4" | "value">,
  maskLength = 12
): string {
  const prefix = secret.prefix ?? ""
  const last4 = secret.last4 ?? (secret.value ? secret.value.slice(-4) : "")
  return `${prefix}${SECRET_MASK.repeat(Math.max(0, maskLength))}${last4}`
}

export function toDate(value: Date | string | number): Date {
  return value instanceof Date ? value : new Date(value)
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60 * 1000],
  ["month", 30 * 24 * 60 * 60 * 1000],
  ["week", 7 * 24 * 60 * 60 * 1000],
  ["day", 24 * 60 * 60 * 1000],
  ["hour", 60 * 60 * 1000],
  ["minute", 60 * 1000],
]

/** "just now", "5 minutes ago", "yesterday", "in 3 days", in the given locale. */
export function formatRelativeTime(
  date: Date | string | number,
  now: Date | number = Date.now(),
  locale?: string
): string {
  const difference = toDate(date).getTime() - (now instanceof Date ? now.getTime() : now)
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })

  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(difference) >= size) {
      return format.format(Math.round(difference / size), unit)
    }
  }
  return format.format(0, "second")
}

/** A calendar date without the time, such as "Mar 4, 2026". */
export function formatSecretDate(date: Date | string | number, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" }).format(
    toDate(date)
  )
}

/** A key past its expiry counts as expired even when the server still says active. */
export function getSecretStatus(
  secret: Pick<SecretRowSecret, "status" | "expiresAt">,
  now: Date | number = Date.now()
): NonNullable<SecretRowSecret["status"]> {
  if (secret.status === "revoked") return "revoked"
  if (secret.status === "expired") return "expired"
  if (secret.expiresAt != null) {
    const nowTime = now instanceof Date ? now.getTime() : now
    if (toDate(secret.expiresAt).getTime() <= nowTime) return "expired"
  }
  return "active"
}

/** Writes text to the clipboard, falling back to a hidden textarea where the API is missing. */
export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  if (typeof document === "undefined") throw new Error("No clipboard is available.")
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.append(area)
  area.select()
  const ok = document.execCommand("copy")
  area.remove()
  if (!ok) throw new Error("The copy command was refused.")
}

// --- badge (Honest UI, badge.tsx) ---
const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-[var(--hui-space-2)] whitespace-nowrap rounded-[var(--hui-radius-1)] border-0 px-1.5 py-[var(--hui-space-1)] [font-style:normal] [font-weight:var(--hui-font-weight-medium)] outline-none focus-visible:[outline:var(--hui-focus-ring)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [a&,button&]:cursor-pointer [a&,button&]:pointer-coarse:after:absolute [a&,button&]:pointer-coarse:after:size-full [a&,button&]:pointer-coarse:after:min-h-11 [a&,button&]:pointer-coarse:after:min-w-11",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary-hover)]",
        destructive:
          "bg-[var(--hui-danger-3)] text-[var(--hui-color-foreground-danger-primary)]",
        outline:
          "border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-transparent text-[var(--hui-color-foreground-base-primary)]",
        secondary:
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
        info: "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary-hover)]",
        success:
          "bg-[var(--hui-color-background-success-primary)] text-[var(--hui-color-foreground-success-primary-hover)]",
        warning:
          "bg-[var(--hui-color-background-attention-primary)] text-[color-mix(in_oklch,var(--hui-attention-11)_70%,var(--hui-attention-12))]",
        error:
          "bg-[var(--hui-danger-3)] text-[var(--hui-color-foreground-danger-primary)]",
      },
      size: {
        default:
          "h-[22px] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [&_svg:not([class*='size-'])]:size-[var(--hui-space-4)]",
        sm: "h-[18px] [font-size:var(--hui-font-size-micro)] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-micro)] [&_svg:not([class*='size-'])]:size-[10px]",
        lg: "h-[var(--hui-space-8)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-[14px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"]
  size?: VariantProps<typeof badgeVariants>["size"]
}

function Badge({ className, variant, size, render, ...props }: BadgeProps) {
  const defaultProps = {
    "data-slot": "badge",
    className: cn(badgeVariants({ variant, size, className })),
  }

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  })
}

export { Badge, badgeVariants }

// --- button (Honest UI, button.tsx) ---
// Buttons are flat. A filled variant sets --button-fill and --button-hover;
// the shared classes paint the fill, add the short contact shadow every
// raised control has, and flatten the button when it is disabled.
const FILLED = [
  "bg-[var(--button-fill)] shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))]",
  "not-disabled:hover:bg-[var(--button-hover)] not-disabled:active:bg-[var(--button-hover)] data-popup-open:bg-[var(--button-hover)]",
  // Lighter than the secondary fill, so a disabled filled button does not
  // read as a secondary button.
  "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
]

const buttonVariants = cva(
  [
    // Layout
    "relative inline-flex w-fit shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border-0 bg-transparent outline-none select-none",
    // Label
    "[font-weight:var(--hui-font-weight-medium)]",
    // Motion: colors ease over 200ms, the press acknowledges within 100ms.
    "motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:active:[transition:var(--hui-transition-pressed)] motion-safe:not-disabled:active:scale-[var(--hui-scale-pressed)] data-disabled:not-disabled:active:scale-100",
    // Focus: an accent ring, offset so it clears a filled button.
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    // Disabled: stays focusable for tooltips, drops its elevation. Base UI parts
    // such as ToolbarButton mark it with data-disabled, not `disabled`.
    "disabled:pointer-events-auto data-disabled:pointer-events-auto disabled:cursor-not-allowed data-disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] disabled:shadow-none data-disabled:shadow-none",
    // Forced colors replace fills, so the shape needs a real border.
    "forced-colors:border forced-colors:border-[ButtonText] forced-colors:disabled:border-[GrayText] forced-colors:data-disabled:border-[GrayText]",
    // Touch: an invisible layer brings every size up to a 44px target.
    "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
    // Icons
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // The primary action is neutral ink: near-black on the light page and
        // near-white on the dark one. It leads a dense screen without adding a
        // color. The hover tone moves 14% toward the page background, which is
        // lighter in light mode and darker in dark mode.
        default: [
          "[--button-fill:var(--hui-color-background-neutral-emphasis)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-neutral-emphasis)_86%,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-emphasis)]",
          ...FILLED,
        ],
        // The theme accent. Use it for the one action on a screen that should
        // stand out in color, such as a marketing call to action.
        accent: [
          "[--button-fill:var(--hui-color-background-accent-emphasis)] [--button-hover:var(--hui-color-background-accent-emphasis-hover)] text-[var(--hui-color-foreground-accent-emphasis)]",
          ...FILLED,
        ],
        // The danger fill is darkened 10% so the white label reaches 4.5:1
        // (it is 3.9:1 on the raw token).
        destructive: [
          "[--button-fill:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_90%,black)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_80%,black)] text-[var(--hui-color-foreground-danger-emphasis)]",
          ...FILLED,
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
        ],
        // A flat tint with no elevation: one step below the outline button in
        // a row of actions.
        secondary: [
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-neutral-secondary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary-hover)] data-popup-open:bg-[var(--hui-color-background-neutral-secondary-hover)]",
          "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
        ],
        // The everyday button: a hairline edge on the page surface, with the
        // same edge and shadow as an input so the two line up in a toolbar.
        outline: [
          "border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-base-focus))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-base-primary-hover)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        // A soft red edge at rest; the strong edge and the tint arrive on
        // hover, so the button warns without shouting in a quiet toolbar.
        "destructive-outline": [
          "border-[0.5px] border-[var(--hui-color-border-danger-primary)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-danger-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-danger-emphasis)] not-disabled:hover:bg-[var(--hui-danger-3)] not-disabled:active:border-[var(--hui-color-border-danger-emphasis)] not-disabled:active:bg-[var(--hui-danger-3)] data-popup-open:bg-[var(--hui-danger-3)]",
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        ghost: [
          "border-[0.5px] border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:border-[var(--hui-color-border-ghost-hover,var(--hui-color-border-base-secondary))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
        link: [
          "text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
      },
      // Each size sets its own height, inline padding, corner radius, label
      // size, and icon size. The radius grows with the height so the corner
      // keeps the same proportion from 24px to 48px.
      size: {
        xs: "min-h-6 gap-[var(--hui-space-2)] rounded-[var(--hui-radius-1)] px-[var(--hui-space-3)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-xs,var(--hui-font-size-micro))] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-control-xs,var(--hui-line-height-micro))] [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] gap-[var(--hui-space-2)] rounded-[calc(var(--hui-radius-2)-2px)] px-2.5 py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-mini))] [letter-spacing:var(--hui-letter-spacing-mini)] [line-height:var(--hui-line-height-control-sm,var(--hui-line-height-mini))] [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "min-h-[var(--hui-density-control-height,36px)] gap-1.5 rounded-[var(--hui-radius-2)] px-[var(--hui-density-control-padding-inline,var(--hui-space-4))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [&_svg:not([class*='size-'])]:size-4",
        lg: "min-h-[var(--hui-control-height-lg,44px)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-6)] py-[calc(var(--hui-space-3)-1px)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-4",
        xl: "min-h-[var(--hui-space-11)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-7)] py-[var(--hui-space-4)] [font-size:var(--hui-font-size-large)] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:var(--hui-line-height-large)] [&_svg:not([class*='size-'])]:size-4.5",
        icon: "size-[var(--hui-density-control-height,36px)] rounded-[var(--hui-radius-2)] p-0 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[calc(var(--hui-radius-2)-2px)] p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg":
          "size-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-3)] p-0 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  asChild?: boolean
}

function Button({
  className,
  variant,
  size,
  render,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const renderValue = asChild
    ? (React.Children.only(children) as React.ReactElement<
        Record<string, unknown>
      >)
    : render

  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    renderValue ? undefined : "button"

  const defaultProps = {
    "data-slot": "button",
    className: cn(buttonVariants({ variant, size, className })),
    type: typeValue,
  }

  return useRender({
    defaultTagName: "button",
    render: renderValue,
    props: mergeProps<"button">(defaultProps, asChild ? props : { ...props, children }),
  })
}

export { Button, buttonVariants }

// --- tooltip (Honest UI, tooltip.tsx) ---
const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipPopup({
  className,
  arrowClassName,
  align = "center",
  sideOffset,
  side = "top",
  showArrow = true,
  children,
  ...props
}: TooltipPrimitive.Popup.Props & {
  align?: TooltipPrimitive.Positioner.Props["align"]
  side?: TooltipPrimitive.Positioner.Props["side"]
  sideOffset?: TooltipPrimitive.Positioner.Props["sideOffset"]
  arrowClassName?: string
  showArrow?: boolean
}) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        data-slot="tooltip-positioner"
        className="z-[var(--hui-z-index-portal)]"
        // The arrow needs room between the trigger and the popup.
        sideOffset={sideOffset ?? (showArrow ? 14 : 4)}
        align={align}
        side={side}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "relative box-border w-fit max-w-[min(400px,var(--available-width))] rounded-[var(--hui-radius-1)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-3)] py-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-instant:[transition-duration:0ms] data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),transform_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:[&[data-side=top][data-starting-style]]:[transform:translateY(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-ending-style]]:[transform:translateY(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=right][data-starting-style]]:[transform:translateX(var(--hui-space-1))] motion-safe:[&[data-side=right][data-ending-style]]:[transform:translateX(var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-starting-style]]:[transform:translateY(var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-ending-style]]:[transform:translateY(var(--hui-space-1))] motion-safe:[&[data-side=left][data-starting-style]]:[transform:translateX(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=left][data-ending-style]]:[transform:translateX(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=start][data-starting-style]]:[transform:translate(calc(-1*var(--hui-space-1)),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=start][data-ending-style]]:[transform:translate(calc(-1*var(--hui-space-1)),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=end][data-starting-style]]:[transform:translate(var(--hui-space-1),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=end][data-ending-style]]:[transform:translate(var(--hui-space-1),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=bottom][data-align=start][data-starting-style]]:[transform:translate(calc(-1*var(--hui-space-1)),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=start][data-ending-style]]:[transform:translate(calc(-1*var(--hui-space-1)),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=end][data-starting-style]]:[transform:translate(var(--hui-space-1),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=end][data-ending-style]]:[transform:translate(var(--hui-space-1),var(--hui-space-1))]",
            className
          )}
          {...props}
        >
          {children}
          {/* Inside the popup so the arrow fades and moves with it. */}
          {showArrow && <TooltipArrow className={arrowClassName} />}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

function TooltipArrow({
  className,
  children,
  ...props
}: TooltipPrimitive.Arrow.Props) {
  return (
    <TooltipPrimitive.Arrow
      data-slot="tooltip-arrow"
      className={cn(
        "z-[var(--hui-z-index-portal)] flex data-[side=top]:bottom-[-10.5px] data-[side=bottom]:top-[-10.5px] data-[side=bottom]:rotate-180 data-[side=left]:right-[-15px] data-[side=left]:-rotate-90 data-[side=inline-start]:right-[-15px] data-[side=inline-start]:-rotate-90 data-[side=right]:left-[-15px] data-[side=right]:rotate-90 data-[side=inline-end]:left-[-15px] data-[side=inline-end]:rotate-90 [&_svg]:text-[var(--hui-color-background-overlay)]",
        className
      )}
      {...props}
    >
      {children ?? (
        // The top strip covers the popup's border under the arrow's base, so the
        // two slanted edges continue the border without a seam.
        <svg width="20" height="11" viewBox="0 -1 20 11" fill="none" aria-hidden="true">
          <path d="M0 -1H20V0L10 10L0 0Z" fill="currentColor" />
          <path
            d="M0 0L10 10L20 0"
            stroke="var(--hui-color-border-overlay)"
            strokeWidth="0.5"
          />
        </svg>
      )}
    </TooltipPrimitive.Arrow>
  )
}

export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipArrow,
  TooltipPopup,
  TooltipPopup as TooltipContent,
}

// --- secret-row (Honest UI, secret-row.tsx) ---
const titleText =
  "[font-size:var(--hui-font-size-regular)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:20px]"
const metaText =
  "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"
const monoText =
  "font-mono [font-size:var(--hui-font-size-small)] [line-height:20px] tracking-normal"

/** Square icon buttons in the row: quiet until hovered, with a tooltip naming them. */
const iconButton =
  "size-7 min-h-7 rounded-[var(--hui-radius-1)] text-[var(--hui-color-foreground-base-secondary)] shadow-none not-disabled:hover:text-[var(--hui-color-foreground-base-primary)] [&_svg]:size-3.5"

const panelButton =
  "min-h-7 gap-[6px] px-[var(--hui-space-3)] shadow-none [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] [&_svg]:size-3.5"

/** Filled buttons lose their fill in forced colors, so they get an edge instead. */
const forcedColorsBorder = "forced-colors:border forced-colors:border-[ButtonText]"

/* -------------------------------------------------------------------------- */
/* List                                                                       */
/* -------------------------------------------------------------------------- */

const SecretListContext = React.createContext(false)

export type SecretListProps = React.ComponentProps<"ul">

/** Stacks rows into one bordered list. Give it an `aria-label`, such as "API keys". */
function SecretList({ className, ...props }: SecretListProps) {
  return (
    <SecretListContext.Provider value={true}>
      <ul
        data-slot="secret-list"
        className={cn(
          "m-0 w-full min-w-0 list-none overflow-hidden rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] p-0 shadow-[var(--hui-shadow-feather)]",
          "[&>*+*]:border-t-[0.5px] [&>*+*]:border-t-[var(--hui-color-border-base-primary)]",
          className
        )}
        {...props}
      />
    </SecretListContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/* Row                                                                        */
/* -------------------------------------------------------------------------- */

export type SecretRowProps = Omit<React.ComponentProps<"div">, "children"> & {
  secret: SecretRowSecret
  /**
   * Loads the full value when it is not in `secret.value`. Without either,
   * the row offers no Show or Copy.
   */
  onReveal?: ((secret: SecretRowSecret) => Promise<string> | string) | undefined
  /** Called after a successful copy, for an audit trail. */
  onCopy?: ((secret: SecretRowSecret) => void) | undefined
  /** Creates a replacement key. Passing it offers Rotate. */
  onRotate?: ((secret: SecretRowSecret) => Promise<SecretRotation>) | undefined
  /** Revokes the key. Passing it offers Revoke. */
  onRevoke?: ((secret: SecretRowSecret) => Promise<unknown>) | undefined
  /** The moment relative times are measured from. Pass it to render the same text on server and client. */
  now?: Date | number | undefined
  locale?: string | undefined
  labels?: Partial<SecretRowLabels> | undefined
}

/**
 * One API key or secret: its name, a masked value with its start and end
 * visible, when it was made and last used, and its scopes. Show, Copy, Rotate,
 * and Revoke appear only when the page can do them.
 */
function SecretRow({
  secret,
  onReveal,
  onCopy,
  onRotate,
  onRevoke,
  now: nowProp,
  locale,
  labels: labelsProp,
  className,
  ...props
}: SecretRowProps) {
  const inList = React.useContext(SecretListContext)
  const labels = React.useMemo(() => ({ ...defaultSecretRowLabels, ...labelsProp }), [labelsProp])
  const baseId = React.useId()
  const valueId = `${baseId}-value`
  const panelTitleId = `${baseId}-panel-title`
  const panelDescriptionId = `${baseId}-panel-description`

  const [loadedValue, setLoadedValue] = React.useState<string | null>(null)
  const [isRevealed, setIsRevealed] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [copied, setCopied] = React.useState<"value" | "new" | null>(null)
  const [phase, setPhase] = React.useState<SecretRowPhase>({ kind: "idle" })
  const [message, setMessage] = React.useState<{ text: string; tone: "neutral" | "danger" } | null>(
    null
  )
  const [rotation, setRotation] = React.useState<SecretRotation | null>(null)
  const [isRevoked, setIsRevoked] = React.useState(false)

  const rotateTrigger = React.useRef<HTMLButtonElement>(null)
  const revokeTrigger = React.useRef<HTMLButtonElement>(null)
  const panelFocus = React.useRef<HTMLButtonElement>(null)
  const copiedTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(copiedTimer.current), [])

  // A newer secret (a refetch after rotation, say) replaces what was loaded for the old one.
  const valueKey = `${secret.id}:${secret.value ?? ""}:${secret.last4 ?? ""}`
  const [seenKey, setSeenKey] = React.useState(valueKey)
  if (seenKey !== valueKey) {
    setSeenKey(valueKey)
    setLoadedValue(null)
    setRotation(null)
    setIsRevealed(false)
  }

  const visible = { ...secret, ...rotation }
  // `secret` can still hold the replaced value until the page updates it.
  const fullValue = rotation?.value ?? secret.value ?? loadedValue
  const canReadValue = fullValue != null || onReveal !== undefined
  // Read once on mount: relative times do not tick, and render stays pure.
  const [mountedAt] = React.useState(() => Date.now())
  const now = nowProp ?? mountedAt
  const status = isRevoked ? "revoked" : getSecretStatus(secret, now)
  const isActive = status === "active"
  const isBusy = phase.kind === "rotating" || phase.kind === "revoking"

  const fetchValue = React.useCallback(async (): Promise<string | null> => {
    if (fullValue != null) return fullValue
    if (!onReveal) return null
    setIsLoading(true)
    try {
      const value = await onReveal(secret)
      setLoadedValue(value)
      return value
    } catch {
      setMessage({ text: labels.revealFailed, tone: "danger" })
      return null
    } finally {
      setIsLoading(false)
    }
  }, [fullValue, onReveal, secret, labels.revealFailed])

  const toggleReveal = async () => {
    if (isRevealed) {
      setIsRevealed(false)
      return
    }
    setMessage(null)
    const value = await fetchValue()
    if (value != null) setIsRevealed(true)
  }

  const copy = async (which: "value" | "new", text?: string) => {
    setMessage(null)
    const value = text ?? (await fetchValue())
    if (value == null) return
    try {
      await copyText(value)
      setCopied(which)
      setMessage({ text: labels.copied, tone: "neutral" })
      onCopy?.(secret)
      window.clearTimeout(copiedTimer.current)
      copiedTimer.current = window.setTimeout(() => {
        setCopied(null)
        setMessage((current) => (current?.text === labels.copied ? null : current))
      }, 2000)
    } catch {
      setMessage({ text: labels.copyFailed, tone: "danger" })
    }
  }

  const openPanel = (next: SecretRowPhase) => {
    setMessage(null)
    setPhase(next)
  }

  const closePanel = (returnTo: React.RefObject<HTMLButtonElement | null>) => {
    setPhase({ kind: "idle" })
    // The trigger is back once the panel is gone; give it focus after the render.
    window.requestAnimationFrame(() => returnTo.current?.focus())
  }

  const rotate = async () => {
    if (!onRotate) return
    setPhase({ kind: "rotating" })
    try {
      const next = await onRotate(secret)
      setRotation({
        value: next.value,
        prefix: next.prefix ?? secret.prefix,
        last4: next.last4 ?? next.value.slice(-4),
      })
      setIsRevealed(false)
      setPhase({ kind: "rotated", value: next.value })
      setMessage({ text: labels.rotated, tone: "neutral" })
    } catch {
      setPhase({ kind: "confirmRotate" })
      setMessage({ text: labels.rotateFailed, tone: "danger" })
    }
  }

  const revoke = async () => {
    if (!onRevoke) return
    setPhase({ kind: "revoking" })
    try {
      await onRevoke(secret)
      setIsRevoked(true)
      setIsRevealed(false)
      setPhase({ kind: "idle" })
    } catch {
      setPhase({ kind: "confirmRevoke" })
      setMessage({ text: labels.revokeFailed, tone: "danger" })
    }
  }

  // Move focus into a panel when it opens, so Escape and Tab start there.
  React.useEffect(() => {
    if (phase.kind === "confirmRotate" || phase.kind === "confirmRevoke" || phase.kind === "rotated") {
      panelFocus.current?.focus()
    }
  }, [phase.kind])

  const shownValue = isRevealed && fullValue != null ? fullValue : maskSecret(visible)
  const created = formatSecretDate(secret.createdAt, locale)
  const lastUsed =
    secret.lastUsedAt == null
      ? labels.neverUsed
      : labels.lastUsed(formatRelativeTime(secret.lastUsedAt, now, locale))

  // Inside a list the row is a list item; its props are typed as a div either way.
  const Root = (inList ? "li" : "div") as "div"
  const panelOpen = phase.kind !== "idle"

  return (
    <Root
      data-slot="secret-row"
      data-status={status}
      aria-labelledby={`${baseId}-name`}
      className={cn(
        "flex w-full min-w-0 flex-col text-[var(--hui-color-foreground-base-primary)]",
        !inList &&
          "rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] shadow-[var(--hui-shadow-feather)]",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-start gap-[var(--hui-space-4)] px-[var(--hui-space-5)] py-[var(--hui-space-4)]">
        <span
          aria-hidden="true"
          className="mt-[2px] flex size-8 shrink-0 items-center justify-center rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
        >
          <KeyIcon />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-[var(--hui-space-1)]">
          <div className="flex min-w-0 flex-wrap items-center gap-x-[var(--hui-space-3)] gap-y-[var(--hui-space-1)]">
            <span id={`${baseId}-name`} className={cn("min-w-0 truncate", titleText)}>
              {secret.name}
            </span>
            {status !== "active" && (
              <Badge
                variant={status === "revoked" ? "error" : "secondary"}
                size="sm"
                data-slot="secret-row-status"
              >
                {status === "revoked" ? labels.revoked : labels.expired}
              </Badge>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-[var(--hui-space-2)]">
            <code
              id={valueId}
              data-slot="secret-row-value"
              data-revealed={isRevealed ? "" : undefined}
              className={cn(
                "min-w-0 select-all break-all rounded-[var(--hui-radius-1)] bg-transparent p-0",
                monoText,
                isRevealed
                  ? "text-[var(--hui-color-foreground-base-primary)]"
                  : "text-[var(--hui-color-foreground-base-secondary)]",
                !isActive && "line-through decoration-[var(--hui-color-border-base-primary)]"
              )}
            >
              {isRevealed ? (
                shownValue
              ) : (
                <>
                  {/* Bullets mean nothing read aloud; the visible parts are read instead. */}
                  <span aria-hidden="true">{shownValue}</span>
                  <span className="sr-only">{labels.masked(visible.prefix ?? "", visible.last4 ?? "")}</span>
                </>
              )}
            </code>
          </div>

          <p
            data-slot="secret-row-meta"
            className={cn(
              "m-0 flex min-w-0 flex-wrap items-center gap-x-[var(--hui-space-3)] gap-y-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] tabular-nums",
              metaText
            )}
          >
            <time dateTime={toDate(secret.createdAt).toISOString()} suppressHydrationWarning>
              {labels.created(created)}
            </time>
            <span aria-hidden="true">·</span>
            {secret.lastUsedAt == null ? (
              <span>{lastUsed}</span>
            ) : (
              <time dateTime={toDate(secret.lastUsedAt).toISOString()} suppressHydrationWarning>
                {lastUsed}
              </time>
            )}
            {secret.expiresAt != null && status === "active" && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={toDate(secret.expiresAt).toISOString()} suppressHydrationWarning>
                  {labels.expires(formatSecretDate(secret.expiresAt, locale))}
                </time>
              </>
            )}
          </p>

          {secret.scopes && secret.scopes.length > 0 && (
            <ul
              aria-label={labels.scopes}
              data-slot="secret-row-scopes"
              className="m-0 mt-[var(--hui-space-2)] flex list-none flex-wrap gap-[var(--hui-space-2)] p-0"
            >
              {secret.scopes.map((scope) => (
                <li key={scope}>
                  <Badge variant="outline" size="sm" className="font-mono tracking-normal">
                    {scope}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        {isActive && !panelOpen && (
          <div
            data-slot="secret-row-actions"
            className="-me-[var(--hui-space-2)] flex shrink-0 items-center gap-[var(--hui-space-1)]"
          >
            {canReadValue && (
              <>
                <RowIconButton
                  label={isRevealed ? labels.hide(secret.name) : labels.reveal(secret.name)}
                  tooltip={isRevealed ? labels.tooltips.hide : labels.tooltips.show}
                  aria-pressed={isRevealed}
                  aria-controls={valueId}
                  aria-busy={isLoading || undefined}
                  onClick={() => void toggleReveal()}
                >
                  {isLoading ? (
                    <LoaderCircleIcon aria-hidden="true" className="motion-safe:animate-spin" />
                  ) : isRevealed ? (
                    <EyeOffIcon aria-hidden="true" />
                  ) : (
                    <EyeIcon aria-hidden="true" />
                  )}
                </RowIconButton>
                <RowIconButton
                  label={labels.copy(secret.name)}
                  tooltip={labels.tooltips.copy}
                  data-copied={copied === "value" ? "" : undefined}
                  onClick={() => void copy("value")}
                >
                  {copied === "value" ? (
                    <CheckIcon aria-hidden="true" className="text-[var(--hui-color-foreground-base-primary)]" />
                  ) : (
                    <CopyIcon aria-hidden="true" />
                  )}
                </RowIconButton>
              </>
            )}
            {onRotate && (
              <RowIconButton
                ref={rotateTrigger}
                label={labels.rotate(secret.name)}
                tooltip={labels.tooltips.rotate}
                onClick={() => openPanel({ kind: "confirmRotate" })}
              >
                <RotateIcon aria-hidden="true" />
              </RowIconButton>
            )}
            {onRevoke && (
              <RowIconButton
                ref={revokeTrigger}
                label={labels.revoke(secret.name)}
                tooltip={labels.tooltips.revoke}
                className="not-disabled:hover:text-[var(--hui-color-foreground-danger-primary)]"
                onClick={() => openPanel({ kind: "confirmRevoke" })}
              >
                <RevokeIcon aria-hidden="true" />
              </RowIconButton>
            )}
          </div>
        )}
      </div>

      {panelOpen && (
        <div
          role="group"
          aria-labelledby={panelTitleId}
          aria-describedby={panelDescriptionId}
          aria-busy={isBusy || undefined}
          data-slot="secret-row-panel"
          data-kind={phase.kind}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || isBusy) return
            event.preventDefault()
            closePanel(phase.kind === "confirmRevoke" ? revokeTrigger : rotateTrigger)
          }}
          className="mx-[var(--hui-space-3)] mb-[var(--hui-space-3)] flex min-w-0 flex-col gap-[var(--hui-space-3)] rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] p-[var(--hui-space-4)]"
        >
          {phase.kind === "rotated" ? (
            <>
              <div className="flex min-w-0 flex-col gap-[2px]">
                <p id={panelTitleId} className={cn("m-0", titleText)}>
                  {labels.newValueTitle}
                </p>
                <p
                  id={panelDescriptionId}
                  className={cn("m-0 text-[var(--hui-color-foreground-base-secondary)]", metaText)}
                >
                  {labels.newValueDescription}
                </p>
              </div>
              <code
                data-slot="secret-row-new-value"
                className={cn(
                  "block min-w-0 select-all break-all rounded-[var(--hui-radius-1)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] px-[var(--hui-space-3)] py-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)]",
                  monoText
                )}
              >
                {phase.value}
              </code>
              <div className="flex flex-wrap items-center justify-end gap-[var(--hui-space-2)]">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(panelButton, forcedColorsBorder)}
                  onClick={() => {
                    setMessage(null)
                    closePanel(rotateTrigger)
                  }}
                >
                  {labels.done}
                </Button>
                <Button
                  ref={panelFocus}
                  size="sm"
                  className={cn(panelButton, forcedColorsBorder)}
                  onClick={() => void copy("new", phase.value)}
                >
                  {copied === "new" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
                  {labels.copyNewValue}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex min-w-0 flex-col gap-[2px]">
                <p id={panelTitleId} className={cn("m-0", titleText)}>
                  {phase.kind === "confirmRevoke" || phase.kind === "revoking"
                    ? labels.revokeTitle
                    : labels.rotateTitle}
                </p>
                <p
                  id={panelDescriptionId}
                  className={cn("m-0 text-[var(--hui-color-foreground-base-secondary)]", metaText)}
                >
                  {phase.kind === "confirmRevoke" || phase.kind === "revoking"
                    ? labels.revokeDescription
                    : labels.rotateDescription}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-[var(--hui-space-2)]">
                <Button
                  ref={panelFocus}
                  variant="ghost"
                  size="sm"
                  aria-disabled={isBusy || undefined}
                  className={cn(panelButton, forcedColorsBorder, "aria-disabled:opacity-50")}
                  onClick={() => {
                    if (isBusy) return
                    setMessage(null)
                    closePanel(
                      phase.kind === "confirmRevoke" ? revokeTrigger : rotateTrigger
                    )
                  }}
                >
                  {labels.cancel}
                </Button>
                {phase.kind === "confirmRevoke" || phase.kind === "revoking" ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    aria-disabled={isBusy || undefined}
                    className={cn(panelButton, forcedColorsBorder)}
                    onClick={() => {
                      if (!isBusy) void revoke()
                    }}
                  >
                    {phase.kind === "revoking" && (
                      <LoaderCircleIcon aria-hidden="true" className="motion-safe:animate-spin" />
                    )}
                    {phase.kind === "revoking" ? labels.revoking : labels.revokeConfirm}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    aria-disabled={isBusy || undefined}
                    className={cn(panelButton, forcedColorsBorder)}
                    onClick={() => {
                      if (!isBusy) void rotate()
                    }}
                  >
                    {phase.kind === "rotating" && (
                      <LoaderCircleIcon aria-hidden="true" className="motion-safe:animate-spin" />
                    )}
                    {phase.kind === "rotating" ? labels.rotating : labels.rotateConfirm}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Always mounted, so the first message is announced. */}
      <p
        role="status"
        data-slot="secret-row-message"
        className={cn(
          "m-0 flex items-center gap-[var(--hui-space-2)] px-[var(--hui-space-5)] empty:hidden",
          metaText,
          message?.tone === "danger"
            ? "text-[var(--hui-color-foreground-danger-primary)]"
            : "text-[var(--hui-color-foreground-base-secondary)]",
          message && "-mt-[var(--hui-space-2)] pb-[var(--hui-space-4)] ps-[calc(var(--hui-space-5)+32px+var(--hui-space-4))]",
          // The panel already says it on screen; keep the words for screen readers only,
          // unless it is a failure the panel does not show.
          message && panelOpen && (message.tone === "danger" ? "mt-0 ps-[var(--hui-space-5)]" : "sr-only")
        )}
      >
        {message && (
          <>
            {message.tone === "danger" && <CircleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />}
            {message.text}
          </>
        )}
      </p>
    </Root>
  )
}

type RowIconButtonProps = Omit<React.ComponentProps<typeof Button>, "aria-label"> & {
  label: string
  tooltip: string
}

function RowIconButton({ label, tooltip, className, ...props }: RowIconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            className={cn(iconButton, className)}
            {...props}
          />
        }
      />
      <TooltipPopup showArrow={false} sideOffset={6}>
        {tooltip}
      </TooltipPopup>
    </Tooltip>
  )
}

export { SecretList, SecretRow }

export default SecretRow;
