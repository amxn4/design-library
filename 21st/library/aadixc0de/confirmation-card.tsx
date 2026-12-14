"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-confirmation-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-confirmation-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface ConfirmationDetail {
  label: string
  value: string
  /** A quieter second line under the value. */
  detail?: string
}

export interface ConfirmationLineItem {
  label: string
  amount: number
  detail?: string
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type ConfirmationStatus = "pending" | "confirming" | "confirmed" | "cancelled" | "error" | "expired"

export interface ConfirmationCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Who asked: "Requested by the travel agent". Keeps agent-initiated actions attributable. */
  source?: React.ReactNode
  details?: ConfirmationDetail[]
  lineItems?: ConfirmationLineItem[]
  total?: { label?: string; amount: number }
  currency?: string
  locale?: string
  /** Terms, refund policy or a warning, shown above the actions. */
  note?: React.ReactNode
  /** Specific verb: "Book flight", "Place order", "Send invoice". */
  confirmLabel?: string
  cancelLabel?: string
  /** Called on the user's explicit confirm. Resolve with a reference to show on the receipt. */
  onConfirm?: () => unknown | Promise<{ reference?: string } | undefined>
  onCancel?: () => void
  /** Controlled status. Uncontrolled cards manage their own. */
  status?: ConfirmationStatus
  /** Booking or order reference shown once confirmed. */
  reference?: string
  /** Epoch ms when the quote expires. Shows a countdown and blocks confirming after it. */
  expiresAt?: number
  error?: React.ReactNode
  /** The summary is still streaming. Confirm stays blocked until it is complete. */
  streaming?: boolean
  /**
   * Confirm arms this many ms after it becomes available (mounted and done streaming), so a card
   * that streams in under the pointer cannot be confirmed by a click meant for something else.
   * Until then the button reports itself disabled. Default 600.
   */
  armDelayMs?: number
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function useCountdown(expiresAt: number | undefined, active: boolean) {
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  // Until then there is no countdown to show, rather than one that reads as expired.
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!active || expiresAt === undefined) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [expiresAt, active])
  if (expiresAt === undefined || now === null) return undefined
  return Math.max(0, expiresAt - now)
}

/** When an icon draws itself. */
type IconDraw = "hover" | "parent" | "mount"

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
  /**
   * Draw the icon stroke by stroke (needs `chatcn-icons/draw.css` imported once, or the chatcn
   * theme, which carries the same rules). `"hover"`: when the icon is hovered or focused.
   * `"parent"` (or `true`): when the nearest `button`, `a`, `[role=button]` or
   * `[data-icon-trigger]` is. `"mount"`: once, when it appears. Reduced motion keeps the icon
   * still. Without the prop nothing is added.
   */
  draw?: boolean | IconDraw
}

type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      draw,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    const drawMode = draw === true ? "parent" : draw || undefined
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...(drawMode ? { "data-draw": drawMode } : null),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) =>
        createElement(
          tag,
          drawMode
            ? // Path order is draw order: each path's index staggers it (draw.css caps it at 3).
              { key: i, ...attrs, pathLength: 1, style: { "--ci-i": i } as CSSProperties }
            : { key: i, ...attrs },
        ),
      ),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode4)

function formatRemaining(ms: number) {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 11.25v5.25"}],
  ["path", {"d":"M12 7.75h.01"}],
]

const InfoIcon: Icon = /* @__PURE__ */ createIcon("info", iconNode5)

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode6)

/** Copy swaps to a check with a 150 ms blur crossfade, holds for 1.5 s and announces itself. */
function CopyButton({
  value,
  label = "Copy",
  onCopy,
  onClick,
  children,
  size = "icon-sm",
  className,
  ...props
}: CopyButtonProps) {
  // A counter, not a flag: copying again while the check shows restarts the 1.5 s hold.
  const [copies, setCopies] = React.useState(0)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copies) return
    setCopied(true)
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copies])

  // Reduced motion keeps the crossfade and drops the scale and blur.
  const layer = cn(
    "ease-(--chatcn-ease-out) absolute transition-[opacity,scale,filter] duration-150",
    "motion-reduce:scale-100 motion-reduce:blur-none motion-reduce:transition-opacity",
  )
  return (
    <Button
      {...props}
      size={size}
      aria-label={children ? undefined : copied ? "Copied" : label}
      onClick={(event) => {
        // Compose with handlers injected by wrappers such as Tooltip instead of replacing them.
        onClick?.(event)
        if (event.defaultPrevented) return
        const text = typeof value === "function" ? value() : value
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopies((n) => n + 1)
            onCopy?.(text)
          })
          // Clipboard access can be denied (insecure context, permissions). Stay quiet and unchanged.
          .catch(() => {})
      }}
      className={cn("relative", className)}
    >
      {children ? (
        <>
          <span className="relative grid size-3.5 place-items-center">
            <CopyIcon
              className={cn(
                layer,
                copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
              )}
            />
            <CheckIcon
              className={cn(
                layer,
                copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
              )}
            />
          </span>
          {children}
        </>
      ) : null}
      {children ? null : (
        <>
          <CopyIcon
            className={cn(
              layer,
              copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100",
            )}
          />
          <CheckIcon
            className={cn(
              layer,
              copied ? "scale-100 opacity-100" : "scale-75 opacity-0 blur-[2px]",
            )}
          />
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode7)

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="spinner"
      className={cn("chatcn-spin size-3.5 shrink-0", className)}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ConfirmationCard
 * -----------------------------------------------------------------------------------------------*/

/**
 * The safe pattern for actions an agent wants to take on the user's behalf: everything that will
 * happen, in plain rows, and one explicit confirm. Nothing runs until the user presses it, confirm
 * is blocked while the summary streams or after the quote expires, and the card becomes the
 * receipt afterwards.
 */
export function ConfirmationCard({
  title = "Confirm this action",
  description,
  source,
  details,
  lineItems,
  total,
  currency = "USD",
  locale = "en-US",
  note,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  status: statusProp,
  reference: referenceProp,
  expiresAt,
  error: errorProp,
  streaming = false,
  armDelayMs = 600,
  className,
  ...props
}: ConfirmationCardProps) {
  const [statusState, setStatusState] = React.useState<ConfirmationStatus>("pending")
  const [reference, setReference] = React.useState<string>()
  const [error, setError] = React.useState<React.ReactNode>(null)
  const [armed, setArmed] = React.useState(armDelayMs <= 0)
  React.useEffect(() => {
    if (streaming) {
      setArmed(armDelayMs <= 0)
      return
    }
    if (armDelayMs <= 0) return setArmed(true)
    const id = window.setTimeout(() => setArmed(true), armDelayMs)
    return () => window.clearTimeout(id)
  }, [streaming, armDelayMs])

  const remaining = useCountdown(expiresAt, (statusProp ?? statusState) === "pending")
  const expired = remaining !== undefined && remaining <= 0
  let status = statusProp ?? statusState
  if (status === "pending" && expired) status = "expired"
  const ref = referenceProp ?? reference
  const shownError = errorProp ?? error

  const money = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale, currency],
  )

  const rows = (details ?? []).filter((d) => d?.label && typeof d.value === "string")
  const items = (lineItems ?? []).filter((it) => it?.label && typeof it.amount === "number")
  const done = status === "confirmed" || status === "cancelled"
  const busy = status === "confirming"
  const blocked = streaming || status === "expired" || busy || done

  const confirm = async () => {
    if (blocked || !armed) return
    setError(null)
    setStatusState("confirming")
    try {
      const result = (await onConfirm?.()) as { reference?: unknown } | undefined
      if (result && typeof result === "object" && typeof result.reference === "string")
        setReference(result.reference)
      setStatusState("confirmed")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Nothing was charged. Try again.",
      )
      setStatusState("error")
    }
  }

  const headIcon =
    status === "confirmed" ? (
      <CheckIcon />
    ) : status === "cancelled" ? (
      <BanIcon />
    ) : status === "error" ? (
      <CircleAlertIcon />
    ) : status === "expired" ? (
      <ClockIcon />
    ) : null

  const statusText =
    status === "confirmed"
      ? "Confirmed"
      : status === "cancelled"
        ? "Cancelled"
        : status === "expired"
          ? "Quote expired"
          : status === "error"
            ? "Failed"
            : streaming
              ? "Preparing"
              : remaining !== undefined
                ? `Held for ${formatRemaining(remaining)}`
                : "Needs your confirmation"

  return (
    <div
      data-slot="confirmation-card"
      data-confirmation-state={status}
      aria-busy={streaming || busy || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex min-w-0 flex-col",
        className,
      )}
      {...props}
    >
      {/* Header */}
      <div className="flex items-start gap-3 px-4 pt-4">
        {headIcon ? (
          <span
            key={status}
            className={cn(
              "mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4",
              "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
              status === "error"
                ? "text-(color:--chatcn-red)"
                : status === "confirmed"
                  ? "text-(color:--chatcn-green)"
                  : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            {headIcon}
          </span>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3
            className={cn(
              "font-medium text-balance",
              status === "cancelled" && "text-(color:--chatcn-fg-muted)",
            )}
          >
            {title}
          </h3>
          {description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">{description}</p>
          ) : null}
          {source ? <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{source}</p> : null}
        </div>
        <span
          role="status"
          className={cn(
            // 2 px down puts the 12 px label on the 14 px title's baseline.
            "text-[0.75rem]/[1rem] mt-0.5 shrink-0 tabular-nums",
            status === "error" ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          {statusText}
        </span>
      </div>

      {status === "cancelled" ? (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-4 ps-11 pt-1 pb-4">
          Nothing was booked or charged. The agent was told you declined.
        </p>
      ) : (
        <>
          {/* Summary */}
          <div
            className={cn(
              "flex flex-col gap-3 px-4 pt-3 pb-4",
              // Expired: values step down the gray ramp instead of fading, so they stay readable.
              status === "expired" && "[&_.text-chatcn-fg]:text-(color:--chatcn-fg-muted)",
            )}
          >
            {rows.length > 0 || streaming ? (
              <dl className="flex flex-col">
                {rows.map((d) => (
                  <div
                    key={d.label}
                    className="border-(color:--chatcn-border) flex items-baseline justify-between gap-4 border-b py-2 first:pt-0"
                  >
                    <dt className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) shrink-0">{d.label}</dt>
                    <dd className="flex min-w-0 flex-col items-end text-end">
                      <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg)">{d.value}</span>
                      {d.detail ? (
                        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{d.detail}</span>
                      ) : null}
                    </dd>
                  </div>
                ))}
                {streaming
                  ? [0, 1].map((i) => (
                      <div
                        key={`s${i}`}
                        aria-hidden="true"
                        className="border-(color:--chatcn-border) flex items-center justify-between border-b py-2.5 first:pt-0.5"
                      >
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-20" />
                        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-32" />
                      </div>
                    ))
                  : null}
              </dl>
            ) : null}

            {items.length > 0 || total ? (
              <div className="flex flex-col gap-1.5">
                {items.map((it) => (
                  <div
                    key={it.label}
                    className="text-[0.8125rem]/[1.25rem] flex items-baseline justify-between gap-4"
                  >
                    <span className="text-(color:--chatcn-fg-subtle) min-w-0">
                      {it.label}
                      {it.detail ? (
                        <span className="text-(color:--chatcn-fg-faint)"> · {it.detail}</span>
                      ) : null}
                    </span>
                    <span className="text-(color:--chatcn-fg) shrink-0 tabular-nums">
                      {money.format(it.amount)}
                    </span>
                  </div>
                ))}
                {total ? (
                  <div
                    className={cn(
                      "flex items-baseline justify-between gap-4",
                      items.length > 0 && "border-(color:--chatcn-border) mt-1 border-t pt-2.5",
                    )}
                  >
                    <span className="text-(color:--chatcn-fg) font-medium">{total.label ?? "Total"}</span>
                    <span className="text-[1rem]/[1.5rem] tracking-[-0.01em] text-(color:--chatcn-fg) font-semibold tabular-nums">
                      {money.format(total.amount)}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}

            {note && status !== "confirmed" ? (
              <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex items-start gap-1.5 text-pretty">
                <InfoIcon aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                <span>{note}</span>
              </p>
            ) : null}

            {shownError ? (
              <p role="alert" className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) flex items-start gap-1.5">
                <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                <span>{shownError}</span>
              </p>
            ) : null}

            {status === "expired" ? (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted)">
                This quote expired. Ask the agent for a new price before confirming.
              </p>
            ) : null}
          </div>

          {/* Footer */}
          {status === "confirmed" ? (
            ref ? (
              <div className="border-(color:--chatcn-border) flex items-center gap-2 border-t px-4 py-3">
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">Reference</span>
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-mono">{ref}</span>
                <CopyButton size="icon-xs" value={ref} label="Copy reference" className="ms-auto" />
              </div>
            ) : null
          ) : (
            <div className="border-(color:--chatcn-border) flex items-center justify-end gap-2 border-t px-4 py-3">
              {onCancel ? (
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    setStatusState("cancelled")
                    onCancel()
                  }}
                  className="pointer-coarse:h-11"
                >
                  {cancelLabel}
                </Button>
              ) : null}
              <Button
                size="sm"
                variant="solid"
                disabled={blocked}
                // Not armed yet: looks ready, but says so and ignores the click.
                aria-disabled={!armed || undefined}
                onClick={confirm}
                className="relative pointer-coarse:h-11"
              >
                <span className={cn("inline-flex items-center gap-1.5", busy && "invisible")}>
                  {status === "error" ? <RotateCcwIcon /> : null}
                  {status === "error" ? "Try again" : confirmLabel}
                </span>
                {busy ? (
                  <span className="absolute inset-0 grid place-items-center">
                    <Spinner label="Confirming" />
                  </span>
                ) : null}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ConfirmationCard
