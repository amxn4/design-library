"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-order-summary")) {
  const style = document.createElement("style")
  style.id = "chatcn-order-summary"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface OrderLineItem {
  id: string
  title: string
  /** "EU 42, Ember red". */
  detail?: string
  image?: string
  quantity: number
  /** Price of one unit in major units. */
  unitPrice: number
}

export interface OrderPayment {
  /** Card brand as text: "Visa", "Mastercard", "Amex". */
  brand: string
  last4: string
  /** "08/28". */
  expiry?: string
}

export interface OrderAddress {
  name: string
  lines: string[]
}

export type OrderStatus = "review" | "processing" | "success" | "failed"

/** Every word the summary shows or announces. Pass any of them through `labels` to translate. */
export interface OrderSummaryLabels {
  review: string
  placed: string
  failed: string
  withMerchant: (merchant: string) => string
  fromMerchant: (merchant: string) => string
  processing: string
  preparing: string
  itemCount: (count: number) => string
  showItems: (count: number) => string
  hideItems: string
  items: string
  quantity: (count: number) => string
  subtotal: string
  shipping: string
  free: string
  tax: string
  total: string
  payment: string
  expires: (expiry: string) => string
  shipTo: string
  change: string
  changeField: (field: string) => string
  order: string
  copyOrderNumber: string
  processingPayment: string
  holdToPay: (total: string) => string
  holdToRetry: (total: string) => string
  back: string
  confirmAndPay: (total: string) => string
  placeOrder: string
  retry: string
  keepOpen: string
  waitingForOrder: string
  holdHint: string
  chargeHint: (total: string) => string
  confirmHint: string
  cancelOrder: string
  confirmAnnouncement: (total: string) => string
  paymentError: string
}

export interface OrderSummaryProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  title?: React.ReactNode
  /** "Fieldhouse Running". Who the order is placed with. */
  merchant?: string
  items?: OrderLineItem[]
  /** Defaults to the sum of the line items. */
  subtotal?: number
  /** 0 shows "Free". */
  shipping?: number
  /** "Standard, arrives Thu, Oct 29". */
  shippingLabel?: string
  tax?: number
  discount?: { label: string; amount: number }
  /** Defaults to subtotal + shipping + tax - discount. */
  total?: number
  currency?: string
  locale?: string
  payment?: OrderPayment
  shippingAddress?: OrderAddress
  /** Show a Change link next to payment. */
  onChangePayment?: () => void
  onChangeAddress?: () => void
  /**
   * `hold`: press and hold the button for `holdMs`. `step`: press once to arm, then confirm.
   * Both make a purchase a deliberate act, never one stray click.
   */
  confirmMode?: "hold" | "step"
  holdMs?: number
  /** Resolve with the order number. Reject (with a message) to show the failed state. */
  onConfirm?: () => Promise<{ orderNumber?: string } | undefined> | unknown
  onCancel?: () => void
  /** Controlled status. */
  status?: OrderStatus
  orderNumber?: string
  /** "Receipt sent to rosa@hey.com". Shown after success. */
  receiptNote?: React.ReactNode
  error?: React.ReactNode
  /** Line items collapse behind a count. */
  layout?: "full" | "compact"
  loading?: boolean
  /** The order is still being assembled. Confirm stays blocked. */
  streaming?: boolean
  /** Translate or reword any text the summary shows or announces. */
  labels?: Partial<OrderSummaryLabels>
}

const DEFAULT_LABELS: OrderSummaryLabels = {
  review: "Review your order",
  placed: "Order placed",
  failed: "Payment failed",
  withMerchant: (merchant) => `With ${merchant}`,
  fromMerchant: (merchant) => `From ${merchant}`,
  processing: "Processing",
  preparing: "Preparing",
  itemCount: (count) => `${count} ${count === 1 ? "item" : "items"}`,
  showItems: (count) => `Show ${count} ${count === 1 ? "item" : "items"}`,
  hideItems: "Hide items",
  items: "Items",
  quantity: (count) => `Qty ${count}`,
  subtotal: "Subtotal",
  shipping: "Shipping",
  free: "Free",
  tax: "Tax",
  total: "Total",
  payment: "Payment",
  expires: (expiry) => `Expires ${expiry}`,
  shipTo: "Ship to",
  change: "Change",
  changeField: (field) => `Change ${field.toLowerCase()}`,
  order: "Order",
  copyOrderNumber: "Copy order number",
  processingPayment: "Processing payment",
  holdToPay: (total) => `Hold to pay ${total}`,
  holdToRetry: (total) => `Hold to try again, ${total}`,
  back: "Back",
  confirmAndPay: (total) => `Confirm and pay ${total}`,
  placeOrder: "Place order",
  retry: "Try again",
  keepOpen: "Keep this chat open while the payment goes through.",
  waitingForOrder: "Waiting for the full order before you can pay.",
  holdHint: "Nothing is charged until the bar fills.",
  chargeHint: (total) => `You will be charged ${total}.`,
  confirmHint: "You confirm the charge on the next step.",
  cancelOrder: "Cancel order",
  confirmAnnouncement: (total) => `Confirm to pay ${total}`,
  paymentError:
    "The payment did not go through and nothing was charged. Try again or use another card.",
}

/* -------------------------------------------------------------------------------------------------
 * OrderSummary
 * -----------------------------------------------------------------------------------------------*/

const surface =
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) @container flex min-w-0 flex-col"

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
  ["path", {"d":"M7.04 7.5h9.92a2 2 0 0 1 1.99 1.78l.99 8.94A2.5 2.5 0 0 1 17.46 21H6.54a2.5 2.5 0 0 1-2.48-2.78l.99-8.94A2 2 0 0 1 7.04 7.5"}],
  ["path", {"d":"M15.5 10.5a3.5 3.5 0 0 1-7 0"}],
]

const ShoppingBagIcon: Icon = /* @__PURE__ */ createIcon("shopping-bag", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"m3.5 3.5 17 17"}],
  ["path", {"d":"M6.64 3H18a3 3 0 0 1 3 3v11.36"}],
  ["path", {"d":"M17.36 21H6a3 3 0 0 1-3-3V6.64"}],
  ["path", {"d":"M13.75 8.5a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0"}],
  ["path", {"d":"m6.25 18 1.94-1.94a1.5 1.5 0 0 1 2.12 0L12.25 18"}],
]

const ImageOffIcon: Icon = /* @__PURE__ */ createIcon("image-off", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * Pieces
 * -----------------------------------------------------------------------------------------------*/

function Thumb({ src }: { src?: string }) {
  const [failed, setFailed] = React.useState(!src)
  return (
    <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) relative grid size-10 shrink-0 place-items-center overflow-hidden">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <ImageOffIcon aria-hidden="true" className="text-(color:--chatcn-fg-faint) size-4" />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--chatcn-alpha-200)]"
      />
    </span>
  )
}

function Line({
  label,
  value,
  strong,
  muted,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  strong?: boolean
  muted?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", className)}>
      <dt
        className={cn(
          strong ? "text-(color:--chatcn-fg) font-medium" : "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)",
          "min-w-0",
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          "shrink-0 tabular-nums",
          strong
            ? "text-[1.125rem]/[1.625rem] tracking-[-0.015em] text-(color:--chatcn-fg) font-semibold tracking-tight"
            : cn("text-[0.8125rem]/[1.25rem]", muted ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)"),
        )}
      >
        {value}
      </dd>
    </div>
  )
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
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

function Detail({
  icon,
  label,
  onChange,
  disabled,
  children,
  changeLabel,
  changeAria,
}: {
  icon: React.ReactNode
  label: string
  onChange?: () => void
  disabled?: boolean
  children: React.ReactNode
  changeLabel: string
  changeAria: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mt-0.5 shrink-0 [&_svg]:size-4">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{label}</span>
        <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0">{children}</div>
      </div>
      {onChange ? (
        <Button
          size="xs"
          variant="ghost"
          disabled={disabled}
          onClick={onChange}
          aria-label={changeAria}
          className="-me-1.5 pointer-coarse:h-11"
        >
          {changeLabel}
        </Button>
      ) : null}
    </div>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M5.75 5h12.5a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3"}],
  ["path", {"d":"M5.75 10h12.5"}],
  ["path", {"d":"M6.5 15h3"}],
]

const CreditCardIcon: Icon = /* @__PURE__ */ createIcon("credit-card", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M6.23 14.54a7.5 7.5 0 1 1 11.54 0l-3.85 4.64a2.5 2.5 0 0 1-3.84 0z"}],
  ["path", {"d":"M9.25 9.75a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
]

const MapPinIcon: Icon = /* @__PURE__ */ createIcon("map-pin", iconNode7)

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode8: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode8)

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

const iconNode9: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode9)

/* -------------------------------------------------------------------------------------------------
 * Hold to confirm
 * -----------------------------------------------------------------------------------------------*/

/**
 * Press and hold. A filled layer wipes across the button with `clip-path` over `holdMs`, linear,
 * so progress is honest. Letting go early snaps it back in 200 ms. Works with Space and Enter held
 * down too. Under reduced motion the fill still runs: it is the progress, not decoration.
 */
function HoldButton({
  label,
  holdMs,
  disabled,
  onComplete,
}: {
  label: React.ReactNode
  holdMs: number
  disabled?: boolean
  onComplete: () => void
}) {
  const [holding, setHolding] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  const done = React.useRef(onComplete)
  done.current = onComplete

  const start = () => {
    if (disabled || timer.current !== undefined) return
    setHolding(true)
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setHolding(false)
      done.current()
    }, holdMs)
  }
  const stop = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current)
    timer.current = undefined
    setHolding(false)
  }
  React.useEffect(() => stop, [])

  const content = (
    <span className="inline-flex items-center justify-center gap-1.5">
      <LockIcon aria-hidden="true" className="size-3.5" />
      {label}
    </span>
  )

  return (
    <button
      type="button"
      data-slot="order-summary-hold"
      data-holding={holding || undefined}
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        start()
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault()
          start()
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop()
      }}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-md) text-[0.875rem]/[1.25rem] tracking-[-0.003em] relative isolate h-9 w-full [touch-action:none] overflow-hidden font-medium select-none pointer-coarse:h-11",
        "bg-(color:--chatcn-fill) text-(color:--chatcn-fg)",
        "ease-(--chatcn-ease-out) transition-[scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
        "disabled:pointer-events-none disabled:opacity-50",
      )}
    >
      {content}
      <span
        aria-hidden="true"
        className={cn(
          "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) absolute inset-0 grid place-items-center",
          holding
            ? "[clip-path:inset(0_0_0_0)]"
            : "[clip-path:inset(0_100%_0_0)] rtl:[clip-path:inset(0_0_0_100%)]",
        )}
        style={{
          transitionProperty: "clip-path",
          transitionTimingFunction: holding ? "linear" : "var(--chatcn-ease-out)",
          transitionDuration: holding ? `${holdMs}ms` : "200ms",
        }}
      >
        {content}
      </span>
      <span className="sr-only">, press and hold for {Math.round(holdMs / 100) / 10} seconds</span>
    </button>
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode10)

/**
 * Agentic checkout's last step. Every line, every charge and where it ships, in tabular figures,
 * then a confirm that cannot happen by accident: hold the button, or press once to arm and once to
 * pay. While it processes nothing can change; afterwards the card is the receipt with the order
 * number, or a failure that says what to do.
 */
export function OrderSummary({
  title,
  merchant,
  items,
  subtotal: subtotalProp,
  shipping,
  shippingLabel,
  tax,
  discount,
  total: totalProp,
  currency = "USD",
  locale = "en-US",
  payment,
  shippingAddress,
  onChangePayment,
  onChangeAddress,
  confirmMode = "hold",
  holdMs = 1200,
  onConfirm,
  onCancel,
  status: statusProp,
  orderNumber: orderNumberProp,
  receiptNote,
  error: errorProp,
  layout = "full",
  loading = false,
  streaming = false,
  labels: labelsProp,
  className,
  ...props
}: OrderSummaryProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [statusState, setStatusState] = React.useState<OrderStatus>("review")
  const [orderNumberState, setOrderNumberState] = React.useState<string>()
  const [errorState, setErrorState] = React.useState<React.ReactNode>(null)
  const [armed, setArmed] = React.useState(false)
  const [itemsOpen, setItemsOpen] = React.useState(layout === "full")
  const armedAt = React.useRef(0)
  const status = statusProp ?? statusState
  const orderNumber = orderNumberProp ?? orderNumberState
  const shownError = errorProp ?? errorState

  const money = React.useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency })
    } catch {
      return new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }
  }, [locale, currency])

  const lines = (items ?? []).filter((it) => it?.title && Number.isFinite(it.unitPrice))
  const count = lines.reduce((n, it) => n + Math.max(0, it.quantity || 0), 0)
  const subtotal = subtotalProp ?? lines.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0)
  const total = totalProp ?? subtotal + (shipping ?? 0) + (tax ?? 0) - (discount?.amount ?? 0)
  const busy = status === "processing"
  const done = status === "success"
  const locked = busy || done || streaming

  React.useEffect(() => {
    if (!armed) return
    const id = window.setTimeout(() => setArmed(false), 8000)
    return () => window.clearTimeout(id)
  }, [armed])

  const confirm = async () => {
    if (locked) return
    setArmed(false)
    setErrorState(null)
    setStatusState("processing")
    try {
      const result = (await onConfirm?.()) as { orderNumber?: unknown } | undefined
      if (result && typeof result.orderNumber === "string") setOrderNumberState(result.orderNumber)
      setStatusState("success")
    } catch (err) {
      setErrorState(err instanceof Error && err.message ? err.message : labels.paymentError)
      setStatusState("failed")
    }
  }

  if (loading) {
    return (
      <div
        data-slot="order-summary"
        data-order-state="loading"
        aria-busy="true"
        className={cn(surface, className)}
        {...props}
      >
        <span className="sr-only">Loading order</span>
        <div aria-hidden="true" className="flex flex-col gap-4 p-4">
          <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3.5 w-36" />
          {[0, 1].map((i) => (
            <span key={i} className="flex items-center gap-3">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) size-10" />
              <span className="flex flex-1 flex-col gap-2">
                <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-1/2" />
                <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-1/4" />
              </span>
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-14" />
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="border-(color:--chatcn-border) flex flex-col gap-2.5 border-t p-4">
          {["w-20", "w-16", "w-12"].map((w) => (
            <span key={w} className="flex justify-between">
              <span className={cn("bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3", w)} />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-14" />
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="border-(color:--chatcn-border) border-t p-4">
          <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) block h-9 w-full" />
        </div>
      </div>
    )
  }

  if (!lines.length && !streaming) {
    return (
      <div
        data-slot="order-summary"
        data-order-state="empty"
        className={cn(surface, "flex-row items-start gap-3 p-4", className)}
        {...props}
      >
        <ShoppingBagIcon
          aria-hidden="true"
          className="text-(color:--chatcn-fg-subtle) mt-0.5 size-4 shrink-0"
        />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Your cart is empty</span>
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
            Ask the agent to add something first. Nothing will be charged.
          </span>
        </div>
      </div>
    )
  }

  const totalText = money.format(total)
  const headline = done
    ? labels.placed
    : status === "failed"
      ? labels.failed
      : (title ?? labels.review)

  return (
    <div
      data-slot="order-summary"
      data-order-state={status}
      data-layout={layout}
      aria-busy={busy || streaming || undefined}
      className={cn(surface, className)}
      {...props}
    >
      {/* Header */}
      <div className="flex items-start gap-3 px-4 pt-4">
        {done || status === "failed" ? (
          <span
            key={status}
            className={cn(
              "mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4",
              "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
              done ? "text-(color:--chatcn-green)" : "text-(color:--chatcn-red)",
            )}
          >
            {done ? <CheckIcon aria-hidden="true" /> : <CircleAlertIcon aria-hidden="true" />}
          </span>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="font-medium text-balance">{headline}</h3>
          {merchant ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">
              {done ? labels.fromMerchant(merchant) : labels.withMerchant(merchant)}
            </p>
          ) : null}
        </div>
        <span role="status" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
          {busy ? labels.processing : streaming ? labels.preparing : labels.itemCount(count)}
        </span>
      </div>

      {/* Items */}
      <Collapsible.Root open={itemsOpen} onOpenChange={setItemsOpen} className="flex flex-col">
        {layout === "compact" ? (
          <Collapsible.Trigger
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) ms-2.5 mt-2 inline-flex h-7 items-center gap-1 self-start px-1.5",
              "hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150 pointer-coarse:h-11",
            )}
          >
            {itemsOpen ? labels.hideItems : labels.showItems(count)}
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "ease-(--chatcn-ease-out) size-3.5 transition-transform duration-200 motion-reduce:transition-none",
                itemsOpen && "rotate-180",
              )}
            />
          </Collapsible.Trigger>
        ) : null}
        <Collapsible.Panel
          className={cn(
            "h-(--collapsible-panel-height) overflow-hidden",
            "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
            "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
          )}
        >
          <ul aria-label={labels.items} className="flex flex-col gap-3 px-4 pt-3">
            {lines.map((it) => (
              <li key={it.id} className="flex items-center gap-3">
                <Thumb src={it.image} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) truncate">{it.title}</span>
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate tabular-nums">
                    {it.detail ? `${it.detail} · ` : ""}
                    {it.quantity > 1
                      ? `${it.quantity} × ${money.format(it.unitPrice)}`
                      : labels.quantity(it.quantity)}
                  </span>
                </div>
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) shrink-0 tabular-nums">
                  {money.format(it.unitPrice * it.quantity)}
                </span>
              </li>
            ))}
            {streaming
              ? [0].map((i) => (
                  <li key={`s${i}`} aria-hidden="true" className="flex items-center gap-3">
                    <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) size-10" />
                    <span className="flex flex-1 flex-col gap-2">
                      <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3 w-1/2" />
                      <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-1/4" />
                    </span>
                  </li>
                ))
              : null}
          </ul>
        </Collapsible.Panel>
      </Collapsible.Root>

      {/* Totals */}
      <dl className="border-(color:--chatcn-border) mx-4 mt-4 flex flex-col gap-1.5 border-t pt-3">
        <Line label={labels.subtotal} value={money.format(subtotal)} />
        {shipping !== undefined ? (
          <Line
            label={
              <>
                {labels.shipping}
                {shippingLabel ? (
                  <span className="text-(color:--chatcn-fg-subtle)"> · {shippingLabel}</span>
                ) : null}
              </>
            }
            value={shipping === 0 ? labels.free : money.format(shipping)}
          />
        ) : null}
        {discount ? (
          <Line label={discount.label} value={`-${money.format(discount.amount)}`} />
        ) : null}
        {tax !== undefined ? <Line label={labels.tax} value={money.format(tax)} /> : null}
        <Line strong className="pt-1.5" label={labels.total} value={totalText} />
      </dl>

      {/* Where and how: side by side only when the card itself is wide, so in a chat column the address keeps its lines. */}
      {payment || shippingAddress ? (
        <div className="border-(color:--chatcn-border) mx-4 mt-4 grid gap-3 border-t pt-3 @[36rem]:grid-cols-2 @[36rem]:gap-x-6">
          {payment ? (
            <Detail
              icon={<CreditCardIcon />}
              label={labels.payment}
              onChange={onChangePayment}
              disabled={locked}
              changeLabel={labels.change}
              changeAria={labels.changeField(labels.payment)}
            >
              <span>
                {payment.brand} <span className="tabular-nums">•••• {payment.last4}</span>
              </span>
              {payment.expiry ? (
                <span className="text-(color:--chatcn-fg-subtle) block tabular-nums">
                  {labels.expires(payment.expiry)}
                </span>
              ) : null}
            </Detail>
          ) : null}
          {shippingAddress ? (
            <Detail
              icon={<MapPinIcon />}
              label={labels.shipTo}
              onChange={onChangeAddress}
              disabled={locked}
              changeLabel={labels.change}
              changeAria={labels.changeField(labels.shipTo)}
            >
              <span className="block">{shippingAddress.name}</span>
              {shippingAddress.lines.map((l) => (
                <span key={l} className="text-(color:--chatcn-fg-subtle) block">
                  {l}
                </span>
              ))}
            </Detail>
          ) : null}
        </div>
      ) : null}

      {/* Error */}
      {status === "failed" && shownError ? (
        <p
          role="alert"
          className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) mx-4 mt-4 flex items-start gap-1.5 text-pretty"
        >
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>{shownError}</span>
        </p>
      ) : null}

      {/* Action */}
      {done ? (
        <div className="border-(color:--chatcn-border) mt-4 flex flex-col gap-1 border-t px-4 py-3">
          {orderNumber ? (
            <div className="flex items-center gap-2">
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">{labels.order}</span>
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-mono">{orderNumber}</span>
              <CopyButton
                size="icon-xs"
                value={orderNumber}
                label={labels.copyOrderNumber}
                className="ms-auto"
              />
            </div>
          ) : null}
          {receiptNote ? (
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">{receiptNote}</p>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-2 px-4 pb-4">
          {busy ? (
            <div
              className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) flex h-9 items-center justify-center gap-2 font-medium pointer-coarse:h-11"
              aria-hidden="true"
            >
              <Spinner />
              {labels.processingPayment}
            </div>
          ) : confirmMode === "hold" ? (
            <HoldButton
              holdMs={holdMs}
              disabled={streaming}
              onComplete={confirm}
              label={
                status === "failed" ? labels.holdToRetry(totalText) : labels.holdToPay(totalText)
              }
            />
          ) : armed ? (
            <div className="flex gap-2">
              <Button
                size="lg"
                variant="outline"
                onClick={() => setArmed(false)}
                className="pointer-coarse:h-11"
              >
                {labels.back}
              </Button>
              <Button
                size="lg"
                variant="solid"
                autoFocus
                onClick={() => {
                  // A double click on Place order must not also confirm.
                  if (performance.now() - armedAt.current < 400) return
                  void confirm()
                }}
                className="flex-1 pointer-coarse:h-11"
              >
                <LockIcon />
                {labels.confirmAndPay(totalText)}
              </Button>
            </div>
          ) : (
            <Button
              size="lg"
              variant="solid"
              disabled={streaming}
              onClick={() => {
                armedAt.current = performance.now()
                setArmed(true)
              }}
              className="w-full pointer-coarse:h-11"
            >
              {status === "failed" ? <RotateCcwIcon /> : null}
              {status === "failed" ? labels.retry : labels.placeOrder}
            </Button>
          )}
          <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex items-center justify-between gap-3">
            <span className="text-pretty">
              {busy
                ? labels.keepOpen
                : streaming
                  ? labels.waitingForOrder
                  : confirmMode === "hold"
                    ? labels.holdHint
                    : armed
                      ? labels.chargeHint(totalText)
                      : labels.confirmHint}
            </span>
            {onCancel && !busy ? (
              <button
                type="button"
                onClick={onCancel}
                className="chatcn-focus rounded-(--chatcn-radius-xs) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) shrink-0 transition-colors duration-150"
              >
                {labels.cancelOrder}
              </button>
            ) : null}
          </div>
          <span role="status" className="sr-only">
            {busy ? labels.processingPayment : armed ? labels.confirmAnnouncement(totalText) : ""}
          </span>
        </div>
      )}
    </div>
  )
}

export default OrderSummary
