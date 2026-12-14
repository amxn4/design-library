"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover } from "@base-ui/react/popover"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-accent-fg:var(--chatcn-bg);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-press{transition: transform 150ms var(--chatcn-ease-out);}.chatcn-press:active{transform: scale(var(--chatcn-press-scale)); transition-duration: 100ms;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-message-feedback")) {
  const style = document.createElement("style")
  style.id = "chatcn-message-feedback"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

const DEFAULT_REASONS = [
  "Not factually correct",
  "Didn’t follow instructions",
  "Code doesn’t work",
  "Too long",
  "Something else",
]

export type FeedbackValue = "up" | "down"

export interface MessageFeedbackProps extends Omit<React.ComponentProps<"div">, "defaultValue"> {
  /** Controlled rating. `null` means not rated. */
  value?: FeedbackValue | null
  defaultValue?: FeedbackValue | null
  onValueChange?: (value: FeedbackValue | null) => void
  /** Reasons offered after a thumbs down. Pass an empty array to skip the question. */
  reasons?: string[]
  /** `chips` asks inline under the toolbar, `popover` asks in a popover with a note field. */
  reasonMode?: "chips" | "popover"
  /** Called when the user picks reasons (and, in the popover, writes a note). */
  onReason?: (reasons: string[], note?: string) => void
  /** Confirmation shown after a rating. Defaults to "Thanks for the feedback". */
  thanks?: string
}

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
}

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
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
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"M9.5 19.5v-9.06a1 1 0 0 1 .07-.37l1.85-4.71a1.75 1.75 0 0 1 2.66-.78l.14.1a1.5 1.5 0 0 1 .59 1.51l-.57 2.86a1 1 0 0 0 .98 1.2h2.12a2 2 0 0 1 1.97 2.37l-1.26 6.75A2 2 0 0 1 16.09 21H11a1.5 1.5 0 0 1-1.5-1.5"}],
  ["path", {"d":"M4.25 10.25H5a1.5 1.5 0 0 1 1.5 1.5v7.75A1.5 1.5 0 0 1 5 21h-.75a1.5 1.5 0 0 1-1.5-1.5v-7.75a1.5 1.5 0 0 1 1.5-1.5"}],
]

const ThumbsUpIcon: Icon = /* @__PURE__ */ createIcon("thumbs-up", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M9.5 4.5v9.06a1 1 0 0 0 .07.37l1.85 4.71a1.75 1.75 0 0 0 2.66.78l.14-.1a1.5 1.5 0 0 0 .59-1.51l-.57-2.86a1 1 0 0 1 .98-1.2h2.12a2 2 0 0 0 1.97-2.37l-1.26-6.75A2 2 0 0 0 16.09 3H11a1.5 1.5 0 0 0-1.5 1.5"}],
  ["path", {"d":"M4.25 13.75H5a1.5 1.5 0 0 0 1.5-1.5V4.5A1.5 1.5 0 0 0 5 3h-.75a1.5 1.5 0 0 0-1.5 1.5v7.75a1.5 1.5 0 0 0 1.5 1.5"}],
]

const ThumbsDownIcon: Icon = /* @__PURE__ */ createIcon("thumbs-down", iconNode2)

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

export function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fg) text-[0.75rem]/[1rem] text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md) flex max-w-xs origin-(--transform-origin) items-center gap-2 px-2 py-1 font-medium text-pretty",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-125",
              "data-[ending-style]:scale-97 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-97 data-[starting-style]:opacity-0",
              // Once one tooltip is open, the next appears without animation. Reduced motion keeps
              // only the fade.
              "data-[instant]:transition-none motion-reduce:transition-opacity motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100",
            )}
          >
            {content}
            {shortcut ? <span className="font-normal opacity-60">{shortcut}</span> : null}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

export interface ButtonProps extends React.ComponentProps<"button"> {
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

export function Button({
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

/* -------------------------------------------------------------------------------------------------
 * Thumb
 * -----------------------------------------------------------------------------------------------*/

/** A thumb that swaps outline for filled with a 150 ms blur crossfade, only when clicked. */
const Thumb = React.forwardRef<
  HTMLButtonElement,
  { kind: FeedbackValue; active: boolean; animate: boolean } & React.ComponentProps<"button">
>(function Thumb({ kind, active, animate, className, ...props }, ref) {
  const Icon = kind === "up" ? ThumbsUpIcon : ThumbsDownIcon
  const label = kind === "up" ? "Good response" : "Bad response"
  return (
    <Tooltip content={label}>
      <Button
        ref={ref}
        size="icon-sm"
        aria-label={label}
        aria-pressed={active}
        data-slot="message-feedback-button"
        className={cn(
          "relative",
          active ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
          "pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:content-['']",
          className,
        )}
        {...props}
      >
        <span
          key={active ? "on" : "off"}
          className={cn(
            "grid place-items-center",
            animate && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
          )}
        >
          <Icon fill={active ? "currentColor" : "none"} />
        </span>
      </Button>
    </Tooltip>
  )
})

/* -------------------------------------------------------------------------------------------------
 * Reasons
 * -----------------------------------------------------------------------------------------------*/

function ReasonChip({
  pressed,
  className,
  ...props
}: React.ComponentProps<"button"> & { pressed?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "chatcn-focus chatcn-press text-[0.75rem]/[1rem] inline-flex h-7 items-center rounded-full px-2.5 font-medium whitespace-nowrap select-none",
        "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
        pressed
          ? "bg-(color:--chatcn-accent) text-(color:--chatcn-accent-fg)"
          : "bg-(color:--chatcn-card) text-(color:--chatcn-fg-muted) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
        "pointer-coarse:h-9",
        className,
      )}
      {...props}
    />
  )
}

const iconNode3: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * MessageFeedback
 * -----------------------------------------------------------------------------------------------*/

/**
 * Thumbs up and down. Up says thanks. Down asks what went wrong, inline or in a popover, and
 * then says thanks. Place it inside `MessageActions`; its parts join the toolbar row.
 */
export function MessageFeedback({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  reasons = DEFAULT_REASONS,
  reasonMode = "chips",
  onReason,
  thanks = "Thanks for the feedback",
  className,
  ...props
}: MessageFeedbackProps) {
  const [valueState, setValueState] = React.useState<FeedbackValue | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : valueState
  const [asking, setAsking] = React.useState(false)
  const [picked, setPicked] = React.useState<string[]>([])
  const [note, setNote] = React.useState("")
  const [thanksPhase, setThanksPhase] = React.useState<"hidden" | "in" | "out">("hidden")
  // Animate the icon swap only for pointer clicks. Keyboard-triggered changes are instant.
  const [animate, setAnimate] = React.useState(false)
  const pointer = React.useRef(false)
  const titleId = React.useId()

  React.useEffect(() => {
    if (thanksPhase === "hidden") return
    const id = window.setTimeout(
      () => setThanksPhase(thanksPhase === "in" ? "out" : "hidden"),
      thanksPhase === "in" ? 2400 : 150,
    )
    return () => window.clearTimeout(id)
  }, [thanksPhase])

  const set = (next: FeedbackValue | null) => {
    setAnimate(pointer.current)
    pointer.current = false
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  const choose = (kind: FeedbackValue) => {
    const next = value === kind ? null : kind
    set(next)
    setPicked([])
    setNote("")
    if (next === "down" && reasons.length > 0) {
      setAsking(true)
      setThanksPhase("hidden")
    } else {
      setAsking(false)
      setThanksPhase(next ? "in" : "hidden")
    }
  }

  const submit = (list: string[], text?: string) => {
    onReason?.(list, text?.trim() || undefined)
    setAsking(false)
    setThanksPhase("in")
  }

  const markPointer = () => {
    pointer.current = true
  }

  const group = (
    // biome-ignore lint/a11y/useSemanticElements: a pair of toggles, not a form fieldset
    <div
      role="group"
      aria-label="Rate this response"
      data-slot="message-feedback"
      data-feedback={value ?? undefined}
      // `contents` lets the thumbs and the reason row join the toolbar's flex row.
      className={cn("contents", className)}
      {...props}
    >
      <Thumb
        kind="up"
        active={value === "up"}
        animate={animate}
        onPointerDown={markPointer}
        onClick={() => choose("up")}
      />
      {reasonMode === "popover" ? (
        <Popover.Trigger
          render={
            <Thumb
              kind="down"
              active={value === "down"}
              animate={animate}
              onPointerDown={markPointer}
              onClick={() => choose("down")}
            />
          }
        />
      ) : (
        <Thumb
          kind="down"
          active={value === "down"}
          animate={animate}
          onPointerDown={markPointer}
          onClick={() => choose("down")}
        />
      )}

      {/* After every other action in the row, so saying thanks never pushes a button aside. */}
      <span
        aria-live="polite"
        data-slot="message-feedback-thanks"
        className={cn(
          "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) order-last ms-1.5",
          "ease-(--chatcn-ease-out) transition-opacity duration-150 starting:opacity-0",
          thanksPhase === "out" && "opacity-0 duration-110",
          thanksPhase === "hidden" && "sr-only",
        )}
      >
        {thanksPhase === "hidden" ? "" : thanks}
      </span>

      {asking && reasonMode === "chips" ? (
        <div
          data-slot="message-feedback-reasons"
          className={cn(
            "order-last ms-1.5 mt-1.5 flex basis-full flex-wrap items-center gap-1.5",
            "motion-safe:animate-[chatcn-enter_180ms_var(--chatcn-ease-out)]",
          )}
        >
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-0.5">What went wrong?</span>
          {reasons.map((reason) => (
            <ReasonChip key={reason} onClick={() => submit([reason])}>
              {reason}
            </ReasonChip>
          ))}
          <Button
            size="icon-xs"
            aria-label="Skip"
            onClick={() => setAsking(false)}
            className="text-(color:--chatcn-fg-subtle)"
          >
            <XIcon />
          </Button>
        </div>
      ) : null}

      {reasonMode === "popover" ? (
        <Popover.Portal>
          <Popover.Positioner
            side="bottom"
            align="start"
            sideOffset={6}
            className="z-50 outline-none"
          >
            <Popover.Popup
              aria-labelledby={`${titleId}`}
              data-slot="message-feedback-popover"
              className={cn(
                "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) w-80 max-w-[calc(100vw-2rem)] origin-(--transform-origin) p-3 outline-none",
                "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-180",
                "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
                "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
                "data-[instant]:transition-none motion-reduce:transition-none",
              )}
            >
              <form
                className="flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  submit(picked, note)
                }}
              >
                <h2 id={titleId} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
                  What went wrong?
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {reasons.map((reason) => (
                    <ReasonChip
                      key={reason}
                      pressed={picked.includes(reason)}
                      onClick={() =>
                        setPicked((list) =>
                          list.includes(reason)
                            ? list.filter((r) => r !== reason)
                            : [...list, reason],
                        )
                      }
                    >
                      {reason}
                    </ReasonChip>
                  ))}
                </div>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.shiftKey) return
                    if (event.nativeEvent.isComposing || event.keyCode === 229) return
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }}
                  rows={2}
                  aria-label="Details"
                  placeholder="What should the answer have said…"
                  className={cn(
                    "rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) w-full resize-none px-2.5 py-2",
                    "placeholder:text-(color:--chatcn-fg-subtle) shadow-(--chatcn-shadow-border) outline-none",
                    "focus-visible:shadow-[0_0_0_1px_var(--chatcn-border-strong)]",
                  )}
                />
                <div className="flex items-center justify-end gap-1.5">
                  <Popover.Close render={<Button size="sm">Cancel</Button>} />
                  <Button
                    type="submit"
                    size="sm"
                    variant="solid"
                    disabled={picked.length === 0 && note.trim() === ""}
                  >
                    Send feedback
                  </Button>
                </div>
              </form>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      ) : null}
    </div>
  )

  if (reasonMode !== "popover") return group
  return (
    // Opening is driven by `choose`; the popover only reports dismissals (outside press, Esc).
    <Popover.Root open={asking} onOpenChange={(open) => (open ? undefined : setAsking(false))}>
      {group}
    </Popover.Root>
  )
}

export default MessageFeedback
