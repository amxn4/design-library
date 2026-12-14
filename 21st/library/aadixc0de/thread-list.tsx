"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-thread-list")) {
  const style = document.createElement("style")
  style.id = "chatcn-thread-list"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/**
 * What a thread is doing right now.
 * - `streaming`: a response or an agent run is in progress.
 * - `needs-input`: the agent is waiting on an approval or a question.
 * - `failed`: the last run ended with an error.
 * - `unread`: a background run finished since the thread was last opened.
 */
export type ThreadStatus = "idle" | "streaming" | "needs-input" | "failed" | "unread"

/* -------------------------------------------------------------------------------------------------
 * Status indicator
 * -----------------------------------------------------------------------------------------------*/

const STATUS_LABEL: Record<Exclude<ThreadStatus, "idle">, string> = {
  streaming: "Generating",
  "needs-input": "Needs your input",
  failed: "Failed",
  unread: "Unread",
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
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode2)

/**
 * The small mark at the end of a row. Never color alone: each has a shape and a spoken label.
 * Nothing pulses; a spinner is the only motion, and only while something is running.
 */
export function ThreadStatusIndicator({
  status = "idle",
  className,
}: {
  status?: ThreadStatus
  className?: string
}) {
  if (status === "idle") return null
  const label = STATUS_LABEL[status]
  return (
    <span
      data-slot="thread-status"
      data-thread-status={status}
      className={cn("grid size-4 shrink-0 place-items-center", className)}
    >
      {status === "streaming" ? (
        <Spinner className="text-(color:--chatcn-fg-subtle) size-3.5" />
      ) : status === "needs-input" ? (
        <HandIcon aria-hidden="true" className="text-(color:--chatcn-fg) size-3.5" />
      ) : status === "failed" ? (
        <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-red) size-3.5" />
      ) : (
        <span aria-hidden="true" className="bg-(color:--chatcn-accent) size-1.5 rounded-full" />
      )}
      <span className="sr-only">{label}</span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Skeleton
 * -----------------------------------------------------------------------------------------------*/

const SKELETON_WIDTHS = ["72%", "54%", "86%", "61%", "78%", "45%", "68%", "83%"]

/** Placeholder rows that match the real layout. Static: no shimmer and no pulse. */
export function ThreadListSkeleton({ rows = 8, className }: { rows?: number; className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading chats"
      data-slot="thread-list-skeleton"
      className={cn("flex flex-col", className)}
    >
      <div className="flex h-7 items-center px-2">
        <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5 w-14" />
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-8 items-center px-2 pointer-coarse:h-11">
          <span
            className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-3"
            style={{ width: SKELETON_WIDTHS[i % SKELETON_WIDTHS.length] }}
          />
        </div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Matching
 *
 * Two matchers share one result shape, a score and the ranges to emphasize:
 * - `fuzzyMatch` for short labels (command palette, thread titles): the query letters in order,
 *   rewarded for word starts and runs, so "nwc" finds "New chat" and "rspg" finds "Runs page".
 * - `findTerms` for full text (chat search): every word of the query as a substring, so the
 *   snippet shows exactly what matched.
 * -----------------------------------------------------------------------------------------------*/

/** Half-open `[start, end)` character ranges into the searched text. */
type MatchRange = readonly [start: number, end: number]

/* -------------------------------------------------------------------------------------------------
 * ThreadListItem
 * -----------------------------------------------------------------------------------------------*/

export interface ThreadListItemProps extends Omit<React.ComponentProps<"li">, "title" | "onSelect"> {
  /** Used for keyboard focus tracking. */
  threadId: string
  title: string
  status?: ThreadStatus
  /** The open thread. Sets `aria-current="page"`. */
  active?: boolean
  pinned?: boolean
  /** Render the row as a link. Otherwise it is a button that calls `onSelect`. */
  href?: string
  onSelect?: () => void
  /** Ranges of `title` to emphasize, from a filter. */
  highlight?: readonly MatchRange[]
  /** Shows Rename in the menu and enables double-click and F2. */
  onRename?: (title: string) => void
  /** Shows Delete in the menu and enables the Delete key. */
  onDelete?: () => void
  /** Shows Pin or Unpin in the menu. */
  onPinChange?: (pinned: boolean) => void
  /** Shows Share in the menu. */
  onShare?: () => void
  /** Extra `MenuItem`s, placed before Delete. */
  menuItems?: React.ReactNode
  /** Controlled inline rename. */
  renaming?: boolean
  onRenamingChange?: (renaming: boolean) => void
  /** Text shown while the title is empty. Default "New chat". */
  placeholder?: string
}

/** Splits text into plain and matched segments, for rendering `<mark>` around the matches. */
function splitByRanges(text: string, ranges: readonly MatchRange[]) {
  const out: { text: string; match: boolean }[] = []
  let at = 0
  for (const [s, e] of ranges) {
    if (s > at) out.push({ text: text.slice(at, s), match: false })
    if (e > s) out.push({ text: text.slice(s, e), match: true })
    at = Math.max(at, e)
  }
  if (at < text.length) out.push({ text: text.slice(at), match: false })
  return out
}

/* -------------------------------------------------------------------------------------------------
 * Title with match emphasis
 * -----------------------------------------------------------------------------------------------*/

function HighlightedTitle({ text, ranges }: { text: string; ranges?: readonly MatchRange[] }) {
  if (!ranges?.length) return <>{text}</>
  return (
    <>
      {splitByRanges(text, ranges).map((segment, i) =>
        segment.match ? (
          <mark key={`${i}-${segment.text}`} className="text-(color:--chatcn-fg) bg-transparent font-medium">
            {segment.text}
          </mark>
        ) : (
          <span key={`${i}-${segment.text}`} className="text-(color:--chatcn-fg-muted)">
            {segment.text}
          </span>
        ),
      )}
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Rename field
 * -----------------------------------------------------------------------------------------------*/

function RenameField({
  initial,
  onCommit,
  onCancel,
}: {
  initial: string
  onCommit: (title: string) => void
  onCancel: () => void
}) {
  const [value, setValue] = React.useState(initial)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const composing = React.useRef(false)
  const done = React.useRef(false)

  React.useLayoutEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
    inputRef.current?.select()
  }, [])

  const commit = () => {
    if (done.current) return
    done.current = true
    const next = value.trim()
    if (next && next !== initial) onCommit(next)
    else onCancel()
  }

  return (
    <input
      ref={inputRef}
      data-slot="thread-rename"
      aria-label="Chat title"
      value={value}
      maxLength={200}
      onChange={(event) => setValue(event.target.value)}
      onCompositionStart={() => {
        composing.current = true
      }}
      onCompositionEnd={() => {
        window.setTimeout(() => {
          composing.current = false
        }, 0)
      }}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.nativeEvent.isComposing || composing.current || event.keyCode === 229) return
        if (event.key === "Enter") {
          event.preventDefault()
          commit()
        } else if (event.key === "Escape") {
          event.preventDefault()
          done.current = true
          onCancel()
        }
      }}
      onBlur={commit}
      className={cn(
        // The row itself becomes editable: same height, radius and text position, with one inset
        // accent hairline instead of a separate input box.
        "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) text-(color:--chatcn-fg) text-[0.875rem]/[1.25rem] tracking-[-0.003em] h-8 w-full min-w-0 px-2 outline-none",
        "caret-(color:--chatcn-accent) selection:bg-(color:--chatcn-accent)/20 shadow-[inset_0_0_0_1px_var(--chatcn-accent)]",
        "pointer-coarse:text-[1rem]/[1.5rem] pointer-coarse:tracking-[-0.01em] pointer-coarse:h-11",
      )}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

const iconNode3: IconNode = [
  ["path", {"d":"M4.9 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M11.4 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M17.9 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
]

const EllipsisIcon: Icon = /* @__PURE__ */ createIcon("ellipsis", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

interface MenuContentProps extends MenuPrimitive.Popup.Props {
  /** Default `bottom`. Flips when there is no room. */
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Default `start`, so the menu lines up with the trigger's leading edge. */
  align?: MenuPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  container?: MenuPrimitive.Portal.Props["container"]
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

/** The floating list. Portalled, positioned and at least as wide as its trigger. */
function MenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  container,
  className,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            popupSurface,
            popupMotion,
            "chatcn-scroll min-w-[max(11rem,var(--anchor-width))] overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Items
 * -----------------------------------------------------------------------------------------------*/

interface MenuItemProps extends MenuPrimitive.Item.Props {
  /** Indent the label to line up with items that have an icon. */
  inset?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Geometry: a 12 px container with 4 px padding holds 8 px items, so the radii stay concentric.
 * Highlight is instant: menus are used too often for an animated hover.
 * -----------------------------------------------------------------------------------------------*/

const item = cn(
  "group/menu-item rounded-(--chatcn-radius-md) relative flex min-h-8 w-full cursor-default items-center gap-2 px-2 py-1.5",
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill)",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&>svg]:text-(color:--chatcn-fg-subtle) data-[highlighted]:[&>svg]:text-(color:--chatcn-fg) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "pointer-coarse:min-h-11",
)

/** An action. Put an icon first and a `MenuShortcut` last; both are styled for you. */
function MenuItem({ className, inset, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      className={cn(item, inset && "ps-8", className)}
      {...props}
    />
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode4)

/** Shortcut hint at the end of an item, for example `⌘K`. Decorative: the item stays the name. */
function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      aria-hidden="true"
      className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-auto ps-3 tabular-nums", className)}
      {...props}
    />
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M9 2.75h6a1.5 1.5 0 0 1 1.5 1.5v.5a1 1 0 0 1-1 1h.25a1 1 0 0 0-1 1v2.8a1.5 1.5 0 0 0 .24.82l2 3.06a1.5 1.5 0 0 1-1.26 2.32H8.27a1.5 1.5 0 0 1-1.26-2.32l2-3.06a1.5 1.5 0 0 0 .24-.82v-2.8a1 1 0 0 0-1-1h.25a1 1 0 0 1-1-1v-.5A1.5 1.5 0 0 1 9 2.75"}],
  ["path", {"d":"M12 15.75v5.5"}],
]

const PinIcon: Icon = /* @__PURE__ */ createIcon("pin", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M4.5 11v6.75a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3V11"}],
  ["path", {"d":"m16 7.25-2.59-2.59a2 2 0 0 0-2.82 0L8 7.25"}],
  ["path", {"d":"M12 15.25v-7.5"}],
]

const ShareIcon: Icon = /* @__PURE__ */ createIcon("share", iconNode6)

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn("bg-(color:--chatcn-border) -mx-1 my-1 h-px", className)}
      {...props}
    />
  )
}

const iconNode7: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M10 3h4"}],
  ["path", {"d":"m5.75 9.25.6 9.41A2.5 2.5 0 0 0 8.85 21h6.3a2.5 2.5 0 0 0 2.5-2.34l.6-9.41"}],
  ["path", {"d":"M10 11.5V17"}],
  ["path", {"d":"M14 11.5V17"}],
]

const Trash2Icon: Icon = /* @__PURE__ */ createIcon("trash-2", iconNode7)

/**
 * One thread. The title fades out at the end instead of an ellipsis. Hover or focus reveals the
 * actions button in the same slot as the status mark, instantly, since rows are hovered all day.
 * Double-click or F2 renames in place: Enter saves, Escape cancels.
 */
export function ThreadListItem({
  threadId,
  title,
  status = "idle",
  active = false,
  pinned = false,
  href,
  onSelect,
  highlight,
  onRename,
  onDelete,
  onPinChange,
  onShare,
  menuItems,
  renaming: renamingProp,
  onRenamingChange,
  placeholder = "New chat",
  className,
  ...props
}: ThreadListItemProps) {
  const [renamingState, setRenamingState] = React.useState(false)
  const renaming = renamingProp ?? renamingState
  const [menuOpen, setMenuOpen] = React.useState(false)
  const rowRef = React.useRef<HTMLElement>(null)
  const setRenaming = (next: boolean) => {
    if (renamingProp === undefined) setRenamingState(next)
    onRenamingChange?.(next)
  }
  const finishRename = () => {
    setRenaming(false)
    // Give focus back to the row so the keyboard user keeps their place.
    requestAnimationFrame(() => rowRef.current?.focus({ preventScroll: true }))
  }

  const hasMenu = Boolean(onRename || onDelete || onPinChange || onShare || menuItems)
  const shown = title || placeholder

  // A new title (for example the generated one replacing "New chat") fades in once.
  const [titleKey, setTitleKey] = React.useState(0)
  const prevTitle = React.useRef(title)
  React.useEffect(() => {
    if (prevTitle.current !== title && !renaming) setTitleKey((k) => k + 1)
    prevTitle.current = title
  }, [title, renaming])

  const rowClass = cn(
    "chatcn-focus rounded-(--chatcn-radius-md) flex h-8 w-full min-w-0 items-center gap-2 ps-2 pe-8 text-start outline-none select-none",
    "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-[background-color] duration-150",
    "hover:bg-(color:--chatcn-fill) focus-visible:-outline-offset-2",
    "aria-[current=page]:bg-(color:--chatcn-fill-hover)",
    "pointer-coarse:h-11 pointer-coarse:pe-11",
    hasMenu && status !== "idle" && "pointer-coarse:pe-16",
  )

  const content = (
    <>
      <span
        key={titleKey}
        data-slot="thread-title"
        className={cn(
          "min-w-0 flex-1 overflow-hidden whitespace-nowrap",
          // A fade at the end reads better than an ellipsis in a narrow column.
          "[mask-image:linear-gradient(to_left,transparent,black_20px)] rtl:[mask-image:linear-gradient(to_right,transparent,black_20px)]",
          !title && "text-(color:--chatcn-fg-subtle)",
          titleKey > 0 && "ease-(--chatcn-ease-out) transition-opacity duration-200 starting:opacity-0",
        )}
      >
        <HighlightedTitle text={shown} ranges={title ? highlight : undefined} />
      </span>
    </>
  )

  const onRowKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "F2" && onRename) {
      event.preventDefault()
      setRenaming(true)
    } else if (
      (event.key === "Delete" || (event.key === "Backspace" && (event.metaKey || event.ctrlKey))) &&
      onDelete
    ) {
      event.preventDefault()
      onDelete()
    } else if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      if (!hasMenu) return
      event.preventDefault()
      setMenuOpen(true)
    }
  }

  const rowProps = {
    "data-thread-row": "",
    "data-thread-id": threadId,
    "aria-current": active ? ("page" as const) : undefined,
    tabIndex: -1,
    className: rowClass,
    onKeyDown: onRowKeyDown,
    onDoubleClick: onRename
      ? (event: React.MouseEvent) => {
          event.preventDefault()
          setRenaming(true)
        }
      : undefined,
  }

  return (
    <li
      data-slot="thread-list-item"
      data-active={active ? "" : undefined}
      data-renaming={renaming ? "" : undefined}
      data-thread-item-state={status}
      className={cn("group/thread relative min-w-0", className)}
      {...props}
    >
      {renaming ? (
        <RenameField
          initial={title}
          onCommit={(next) => {
            onRename?.(next)
            finishRename()
          }}
          onCancel={finishRename}
        />
      ) : href ? (
        <a
          ref={rowRef as React.Ref<HTMLAnchorElement>}
          href={href}
          onClick={onSelect}
          {...rowProps}
        >
          {content}
        </a>
      ) : (
        <button
          ref={rowRef as React.Ref<HTMLButtonElement>}
          type="button"
          onClick={onSelect}
          {...rowProps}
        >
          {content}
        </button>
      )}

      {renaming ? null : (
        <div
          className={cn(
            "pointer-events-none absolute inset-y-0 end-1 flex items-center",
            "pointer-coarse:end-0",
          )}
        >
          {/* Status and actions share one slot; hover, focus and an open menu show the actions. */}
          <ThreadStatusIndicator
            status={status}
            className={cn(
              "me-1",
              hasMenu &&
                "pointer-coarse:me-12 pointer-fine:group-focus-within/thread:invisible pointer-fine:group-hover/thread:invisible",
              hasMenu && menuOpen && "pointer-fine:invisible",
            )}
          />
          {hasMenu ? (
            <Menu open={menuOpen} onOpenChange={setMenuOpen}>
              <MenuTrigger
                data-thread-more=""
                tabIndex={-1}
                aria-label={`More actions for ${shown}`}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-sm) text-(color:--chatcn-fg-subtle) pointer-events-auto absolute end-0 grid size-6 place-items-center outline-none",
                  "hover:text-(color:--chatcn-fg) data-[popup-open]:text-(color:--chatcn-fg) data-[popup-open]:bg-(color:--chatcn-fill-active) hover:bg-(color:--chatcn-fill-active)",
                  "opacity-0 group-focus-within/thread:opacity-100 group-hover/thread:opacity-100 data-[popup-open]:opacity-100",
                  // On touch there is no hover: the button stays visible and the status sits beside it.
                  "pointer-coarse:size-11 pointer-coarse:bg-transparent pointer-coarse:opacity-100",
                )}
              >
                <EllipsisIcon aria-hidden="true" className="size-4" />
              </MenuTrigger>
              <MenuContent align="start" className="w-48">
                {onRename ? (
                  <MenuItem onClick={() => setRenaming(true)}>
                    <PencilIcon />
                    Rename
                    <MenuShortcut>F2</MenuShortcut>
                  </MenuItem>
                ) : null}
                {onPinChange ? (
                  <MenuItem onClick={() => onPinChange(!pinned)}>
                    <PinIcon />
                    {pinned ? "Unpin" : "Pin"}
                  </MenuItem>
                ) : null}
                {onShare ? (
                  <MenuItem onClick={onShare}>
                    <ShareIcon />
                    Share…
                  </MenuItem>
                ) : null}
                {menuItems}
                {onDelete ? (
                  <>
                    {onRename || onPinChange || onShare || menuItems ? <MenuSeparator /> : null}
                    <MenuItem
                      onClick={onDelete}
                      className="text-(color:--chatcn-red) [&>svg]:text-(color:--chatcn-red) data-[highlighted]:[&>svg]:text-(color:--chatcn-red)"
                    >
                      <Trash2Icon />
                      Delete
                    </MenuItem>
                  </>
                ) : null}
              </MenuContent>
            </Menu>
          ) : null}
        </div>
      )}
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ThreadListGroup
 * -----------------------------------------------------------------------------------------------*/

export interface ThreadListGroupProps extends Omit<React.ComponentProps<"section">, "title"> {
  label: React.ReactNode
  /** Extra control at the end of the label row, for example "See all". */
  action?: React.ReactNode
}

/** A labelled run of rows: "Today", "Previous 7 days". */
export function ThreadListGroup({ label, action, className, children, ...props }: ThreadListGroupProps) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      data-slot="thread-list-group"
      className={cn("flex flex-col", className)}
      {...props}
    >
      <div className="flex h-7 items-center gap-2 px-2">
        <h3
          id={id}
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate font-medium"
        >
          {label}
        </h3>
        {action}
      </div>
      <ul className="flex flex-col gap-px">{children}</ul>
    </section>
  )
}

export interface ThreadListProps extends React.ComponentProps<"div"> {
  /** Accessible name. Default "Chats". */
  label?: string
}

/* -------------------------------------------------------------------------------------------------
 * ThreadList: a roving-focus list. One row is in the tab order; arrows move between rows.
 * -----------------------------------------------------------------------------------------------*/

const ROW = "[data-thread-row]"

/**
 * The scrolling list of threads. Arrow keys move between rows, Home and End jump, F2 renames,
 * Delete deletes. Only one row sits in the tab order, so Tab leaves the list in one step.
 */
export function ThreadList({
  label = "Chats",
  className,
  onKeyDown,
  onFocus,
  ref,
  ...props
}: ThreadListProps) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const lastFocused = React.useRef<string | null>(null)

  const rows = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>(ROW) ?? [])

  // Keep exactly one row (and its menu button) tabbable: the last focused, else the current
  // thread, else the first. Imperative, so rows never re-render for a focus move.
  const syncTabStops = React.useCallback(() => {
    const all = rows()
    if (!all.length) return
    const stop =
      all.find((r) => r.dataset.threadId === lastFocused.current) ??
      all.find((r) => r.getAttribute("aria-current") === "page") ??
      all[0]
    for (const row of all) {
      const on = row === stop
      row.tabIndex = on ? 0 : -1
      const more = row.parentElement?.querySelector<HTMLElement>("[data-thread-more]")
      if (more) more.tabIndex = on ? 0 : -1
    }
  }, [])

  React.useLayoutEffect(() => {
    syncTabStops()
    const node = listRef.current
    if (!node) return
    const observer = new MutationObserver(syncTabStops)
    observer.observe(node, { childList: true, subtree: true, attributeFilter: ["aria-current"] })
    return () => observer.disconnect()
  }, [syncTabStops])

  const setRefs = (node: HTMLDivElement | null) => {
    listRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; this is a labelled group of links
    <div
      ref={setRefs}
      role="group"
      aria-label={label}
      data-slot="thread-list"
      className={cn("flex flex-col gap-4", className)}
      onFocus={(event) => {
        onFocus?.(event)
        const row = (event.target as HTMLElement).closest<HTMLElement>(ROW)
        if (row?.dataset.threadId) {
          lastFocused.current = row.dataset.threadId
          syncTabStops()
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const target = event.target as HTMLElement
        if (!target.matches(ROW)) return
        const all = rows()
        const index = all.indexOf(target)
        let next: HTMLElement | undefined
        if (event.key === "ArrowDown") next = all[index + 1]
        else if (event.key === "ArrowUp") next = all[index - 1]
        else if (event.key === "Home") next = all[0]
        else if (event.key === "End") next = all[all.length - 1]
        else return
        event.preventDefault()
        // Keyboard moves are instant, and the row scrolls into view without smooth scrolling.
        next?.focus()
        next?.scrollIntoView({ block: "nearest" })
      }}
      {...props}
    />
  )
}

export interface ChatThread {
  id: string
  title: string
  /** Last activity. Sorts and groups the list. */
  updatedAt: Date | number | string
  pinned?: boolean
  status?: ThreadStatus
  /** Project the thread belongs to, if any. */
  projectId?: string
}

export interface GroupThreadsOptions {
  /** Reference time for Today and Yesterday. Pass a fixed date for stable demos and tests. */
  now?: Date | number
  /** Put pinned threads in their own group at the top. Default true. */
  pinnedFirst?: boolean
  /** BCP 47 locale for month names. Defaults to the browser's. */
  locale?: string
  labels?: Partial<Record<"pinned" | "today" | "yesterday" | "week" | "month", string>>
}

export interface ThreadGroup<T extends ChatThread = ChatThread> {
  id: string
  label: string
  threads: T[]
}

function startOfDay(time: number) {
  const d = new Date(time)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function toTime(value: ChatThread["updatedAt"]) {
  return value instanceof Date ? value.getTime() : new Date(value).getTime()
}

/* -------------------------------------------------------------------------------------------------
 * Grouping
 * -----------------------------------------------------------------------------------------------*/

const DAY = 86_400_000

/**
 * Sorts threads by last activity and groups them the way chat apps do: Pinned, Today, Yesterday,
 * Previous 7 days, Previous 30 days, then one group per month ("September", or "September 2025"
 * outside the current year). Empty groups are left out.
 */
export function groupThreadsByDate<T extends ChatThread>(
  threads: readonly T[],
  { now = Date.now(), pinnedFirst = true, locale, labels = {} }: GroupThreadsOptions = {},
): ThreadGroup<T>[] {
  const today = startOfDay(typeof now === "number" ? now : now.getTime())
  const year = new Date(today).getFullYear()
  const sorted = [...threads].sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt))
  const groups = new Map<string, ThreadGroup<T>>()
  const add = (id: string, label: string, thread: T) => {
    let group = groups.get(id)
    if (!group) {
      group = { id, label, threads: [] }
      groups.set(id, group)
    }
    group.threads.push(thread)
  }
  if (pinnedFirst)
    groups.set("pinned", { id: "pinned", label: labels.pinned ?? "Pinned", threads: [] })
  for (const thread of sorted) {
    if (pinnedFirst && thread.pinned) {
      add("pinned", labels.pinned ?? "Pinned", thread)
      continue
    }
    const time = toTime(thread.updatedAt)
    if (time >= today) add("today", labels.today ?? "Today", thread)
    else if (time >= today - DAY) add("yesterday", labels.yesterday ?? "Yesterday", thread)
    else if (time >= today - 7 * DAY) add("week", labels.week ?? "Previous 7 days", thread)
    else if (time >= today - 30 * DAY) add("month", labels.month ?? "Previous 30 days", thread)
    else {
      const date = new Date(time)
      const sameYear = date.getFullYear() === year
      const label = new Intl.DateTimeFormat(locale, {
        month: "long",
        year: sameYear ? undefined : "numeric",
      }).format(date)
      add(`${date.getFullYear()}-${date.getMonth()}`, label, thread)
    }
  }
  return [...groups.values()].filter((g) => g.threads.length > 0)
}

export default ThreadList
