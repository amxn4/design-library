"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-follow-ups")) {
  const style = document.createElement("style")
  style.id = "chatcn-follow-ups"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface FollowUpItem {
  id?: string
  /** The question. Sent as is when chosen. */
  text: string
}

export type FollowUpInput = string | FollowUpItem

export interface FollowUpsProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Questions in order. Strings or `{ id, text }`. */
  items: FollowUpInput[]
  /** Called with the chosen question. Send it straight away: that is what the row promises. */
  onSelect?: (text: string, item: FollowUpItem) => void
  /** `list` is full-width rows under an answer; `chips` is a compact wrap of pills. */
  variant?: "list" | "chips"
  /** Glyph at the end of each row. `plus` (default) reads as "add to the thread". */
  icon?: "plus" | "arrow" | "none"
  /** Heading above the list. Also names the list for screen readers. Default "Related". */
  label?: React.ReactNode
  /** Hide the visible heading but keep it as the accessible name. */
  hideLabel?: boolean
  /** Questions are still arriving: the last one may be partial and gets the caret. */
  streaming?: boolean
  /**
   * While streaming, how many questions to expect. Rows not yet written hold their place as
   * static bars, so the list never grows under the reader's pointer.
   */
  expected?: number
  /** Disable every row, for example while another reply is generating. */
  disabled?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const normalize = (item: FollowUpInput, i: number): FollowUpItem =>
  typeof item === "string" ? { id: `${i}`, text: item } : { id: item.id ?? `${i}`, ...item }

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
  ["path", {"d":"m12.5 18.5 4.73-4.73a2.5 2.5 0 0 0 0-3.54L12.5 5.5"}],
  ["path", {"d":"M5 12h9"}],
]

const ArrowRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-right", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode2)

/** Roving focus over the row buttons: one tab stop, arrows move, Home and End jump. */
function onListKeyDown(event: React.KeyboardEvent<HTMLElement>, horizontal: boolean) {
  const keys = horizontal
    ? ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"]
    : ["ArrowDown", "ArrowUp", "Home", "End"]
  if (!keys.includes(event.key)) return
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[data-slot="follow-up"]:not([disabled])',
    ),
  )
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (index === -1 || buttons.length === 0) return
  const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
  let next = index
  if (event.key === "Home") next = 0
  else if (event.key === "End") next = buttons.length - 1
  else {
    const forward = event.key === "ArrowDown" || event.key === (rtl ? "ArrowLeft" : "ArrowRight")
    next = (index + (forward ? 1 : -1) + buttons.length) % buttons.length
  }
  event.preventDefault()
  for (const [i, b] of buttons.entries()) b.tabIndex = i === next ? 0 : -1
  buttons[next]?.focus()
}

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

const iconNode3: IconNode = [
  ["path", {"d":"M20 4v7a4 4 0 0 1-4 4H8.75"}],
  ["path", {"d":"m9 10-3.59 3.59a2 2 0 0 0 0 2.82L9 20"}],
]

const CornerDownLeftIcon: Icon = /* @__PURE__ */ createIcon("corner-down-left", iconNode3)

const PLACEHOLDER_WIDTHS = [62, 48, 70, 54, 66]

/* -------------------------------------------------------------------------------------------------
 * FollowUps
 * -----------------------------------------------------------------------------------------------*/

/**
 * Related questions after an answer. Rows are separated by hairlines and change only color on
 * hover, the way a reading surface should. Choosing one sends it. While questions stream in, they
 * append in place with no fade or rise; rows still to come hold their height as static bars.
 * One tab stop: arrow keys move between questions, Enter sends.
 */
export function FollowUps({
  items: input,
  onSelect,
  variant = "list",
  icon = "plus",
  label = "Related",
  hideLabel = false,
  streaming = false,
  expected,
  disabled = false,
  className,
  ...props
}: FollowUpsProps) {
  const labelId = React.useId()
  const items = input.map(normalize)
  const [active, setActive] = React.useState(0)
  const chips = variant === "chips"
  const pending = streaming ? Math.max(0, (expected ?? 0) - items.length) : 0
  const focusIndex = Math.min(active, Math.max(0, items.length - 1))

  if (items.length === 0 && pending === 0 && !streaming) return null

  const Glyph = icon === "arrow" ? ArrowRightIcon : icon === "plus" ? PlusIcon : null

  return (
    <div
      data-slot="follow-ups"
      data-variant={variant}
      data-streaming={streaming ? "" : undefined}
      aria-busy={streaming || undefined}
      className={cn("flex w-full min-w-0 flex-col", chips ? "gap-2" : "gap-1", className)}
      {...props}
    >
      {label ? (
        <h3
          id={labelId}
          className={cn("text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) font-medium", hideLabel && "sr-only")}
        >
          {label}
        </h3>
      ) : null}
      <ul
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : "Related questions"}
        onKeyDown={(event) => onListKeyDown(event, chips)}
        className={cn(chips ? "flex flex-wrap gap-2" : "flex flex-col")}
      >
        {items.map((item, i) => {
          const partial = streaming && i === items.length - 1
          return (
            <li
              key={item.id}
              className={cn(
                !chips && "border-(color:--chatcn-border) border-b last:border-b-0",
                // A list under an answer starts with a rule, so the first row reads as a row.
                !chips && "first:border-t",
                chips && "max-w-full min-w-0",
              )}
            >
              <button
                type="button"
                data-slot="follow-up"
                data-partial={partial ? "" : undefined}
                tabIndex={i === focusIndex ? 0 : -1}
                disabled={disabled || partial}
                onFocus={() => setActive(i)}
                onClick={() => onSelect?.(item.text, item)}
                className={cn(
                  "group/follow-up chatcn-focus relative flex w-full min-w-0 items-center text-start select-none",
                  "ease-(--chatcn-ease-standard) transition-colors duration-150",
                  "disabled:cursor-default",
                  chips
                    ? cn(
                        "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) text-[0.8125rem]/[1.25rem] h-8 gap-1.5 rounded-full ps-3 pe-3",
                        "hover:bg-(color:--chatcn-fill-hover) transition-[background-color,color,scale] active:scale-(--chatcn-press-scale) active:duration-100",
                        "pointer-coarse:h-11 pointer-coarse:ps-4 pointer-coarse:pe-4",
                        "disabled:hover:bg-(color:--chatcn-fill) disabled:opacity-50",
                        Glyph && "ps-2.5",
                      )
                    : cn(
                        "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg-muted) min-h-11 gap-3 py-2.5",
                        "hover:text-(color:--chatcn-fg) focus-visible:text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs)",
                        "data-[partial]:text-(color:--chatcn-fg-muted) disabled:hover:text-(color:--chatcn-fg-muted)",
                        disabled && "opacity-50",
                      ),
                )}
              >
                {chips && Glyph ? (
                  <Glyph
                    aria-hidden="true"
                    className="text-(color:--chatcn-fg-subtle) group-hover/follow-up:text-(color:--chatcn-fg) size-3.5 shrink-0 transition-colors duration-150 rtl:-scale-x-100"
                  />
                ) : null}
                <span className={cn("min-w-0 flex-1 text-pretty", chips && "truncate")}>
                  {item.text}
                  {partial ? <StreamingCaret activity={item.text} className="ms-0.5" /> : null}
                </span>
                {!chips && Glyph && !partial ? (
                  <Glyph
                    aria-hidden="true"
                    className={cn(
                      "text-(color:--chatcn-fg-subtle) group-hover/follow-up:text-(color:--chatcn-fg) size-4 shrink-0 transition-colors duration-150 group-focus-visible/follow-up:hidden",
                      icon === "arrow" && "rtl:-scale-x-100",
                    )}
                  />
                ) : null}
                {/* Enter hint for keyboard users, shown only on the focused row. */}
                {!chips ? (
                  <CornerDownLeftIcon
                    aria-hidden="true"
                    className="text-(color:--chatcn-fg-subtle) hidden size-4 shrink-0 group-focus-visible/follow-up:block rtl:-scale-x-100"
                  />
                ) : null}
              </button>
            </li>
          )
        })}
        {Array.from({ length: pending }, (_, i) => (
          <li
            key={`pending-${i}`}
            aria-hidden="true"
            data-slot="follow-up-placeholder"
            className={cn(
              chips
                ? "bg-(color:--chatcn-fill) h-8 rounded-full"
                : "border-(color:--chatcn-border) flex min-h-11 items-center border-b py-2.5 first:border-t last:border-b-0",
            )}
            style={chips ? { width: `${7 + ((i * 3) % 4)}rem` } : undefined}
          >
            {chips ? null : (
              <span
                className="bg-(color:--chatcn-fill) block h-2.5 rounded-full"
                style={{ width: `${PLACEHOLDER_WIDTHS[(items.length + i) % 5]}%` }}
              />
            )}
          </li>
        ))}
      </ul>
      {/* Screen readers hear the list once, when it is complete. */}
      <span aria-live="polite" className="sr-only">
        {!streaming && items.length > 0
          ? `${items.length} related ${items.length === 1 ? "question" : "questions"}`
          : ""}
      </span>
    </div>
  )
}

export default FollowUps
