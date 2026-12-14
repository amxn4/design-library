"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-system-prompt-editor")) {
  const style = document.createElement("style")
  style.id = "chatcn-system-prompt-editor"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface PromptVersion {
  id: string
  content: string
  savedAt: Date | number | string
  author?: string
  /** A short name, for example "Shorter refund policy". Defaults to "Version n". */
  label?: string
}

export interface SystemPromptEditorProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "title" | "children"> {
  /** The saved prompt. The editor keeps its own draft until Save. */
  value?: string
  defaultValue?: string
  /** Every edit to the draft. */
  onDraftChange?: (draft: string) => void
  /** Save the draft. Cmd/Ctrl+S also saves. Return a promise to show Saving; throw to show the error. */
  onSave?: (content: string) => void | Promise<void>
  /** Saved versions, newest first. Restoring one loads it as an unsaved draft. */
  versions?: PromptVersion[]
  onRestore?: (version: PromptVersion) => void
  /** Token counter. Defaults to a four-characters-per-token estimate, shown with `≈`. */
  countTokens?: (text: string) => number
  /** Shows a meter: quiet below 80%, amber up to the budget, red past it. */
  tokenBudget?: number
  /** Show line numbers in a gutter. */
  lineNumbers?: boolean
  /**
   * Variables the prompt is rendered with. `{{name}}` placeholders not in the list get an amber
   * wavy underline. Leave unset to treat every placeholder as known.
   */
  variables?: string[]
  /** Default "System prompt". */
  title?: React.ReactNode
  placeholder?: string
  /** Height before the prompt scrolls inside. Default 360. */
  maxHeight?: number | string
  /** Default 160. */
  minHeight?: number | string
  readOnly?: boolean
  disabled?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * SystemPromptEditor
 * -----------------------------------------------------------------------------------------------*/

/**
 * An editor for system prompts. A plain textarea sits over a highlighted copy of its text, so the
 * caret, selection, undo, spellcheck and IME composition are all native. `{{variables}}` are
 * tinted, unknown ones get a wavy underline, XML tags recede. Tokens are counted live against a
 * budget, saved versions can be restored, and Cmd/Ctrl+S saves.
 */
/** The clock once mounted; null while rendering, which must not read it (Next.js prerender). */
function useMountedNow() {
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => setNow(Date.now()), [])
  return now
}

export type PromptSaveStatus = "idle" | "saving" | "saved" | "error"

/** Platform-aware shortcut label. */
function useModKey() {
  const [mac, setMac] = React.useState(true)
  React.useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent))
  }, [])
  return mac ? "⌘" : "Ctrl"
}

/** Rough token count: about four characters per token for English prose and code. */
function estimateTokens(text: string): number {
  if (!text) return 0
  return Math.ceil(text.length / 4)
}

/**
 * Prompt template parsing for `{{variable}}` placeholders, shared by the system prompt editor and
 * the prompt template form. Dependency free and safe to run on every keystroke.
 *
 * Syntax:
 *   {{name}}            a variable
 *   {{ name }}          spaces inside the braces are ignored
 *   {{name:default}}    a variable with a default value (everything after the first colon)
 *
 * Names start with a letter or underscore and may contain letters, digits, `_`, `-` and `.`.
 * Anything else inside double braces is left as plain text.
 */

/** One `{{...}}` occurrence or a run of plain text. Offsets are into the source string. */
type TemplateSegment =
  | { type: "text"; text: string; start: number; end: number }
  | {
      type: "variable"
      /** The raw source, for example `{{tone:friendly}}`. */
      text: string
      name: string
      /** The text after the colon, when there is one. An empty default (`{{x:}}`) is `""`. */
      defaultValue?: string
      start: number
      end: number
    }

const VARIABLE = /\{\{\s*([A-Za-z_][\w.-]*)\s*(?::([^}]*))?\}\}/g

/** Split a template into text and variable segments, in order. */
function parseTemplate(source: string): TemplateSegment[] {
  const segments: TemplateSegment[] = []
  let last = 0
  for (const match of source.matchAll(VARIABLE)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    if (start > last) {
      segments.push({ type: "text", text: source.slice(last, start), start: last, end: start })
    }
    segments.push({
      type: "variable",
      text: match[0],
      name: match[1] ?? "",
      ...(match[2] !== undefined ? { defaultValue: match[2].trim() } : {}),
      start,
      end,
    })
    last = end
  }
  if (last < source.length) {
    segments.push({ type: "text", text: source.slice(last), start: last, end: source.length })
  }
  return segments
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
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
  ["path", {"d":"M12 8v3.14a1.5 1.5 0 0 0 .74 1.29L15 13.75"}],
]

const HistoryIcon: Icon = /* @__PURE__ */ createIcon("history", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode2)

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
 * Structure
 * -----------------------------------------------------------------------------------------------*/

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

/** Names the group it sits in. Must be inside a `MenuGroup` or `MenuRadioGroup`. Sentence case. */
function MenuLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-7 items-center gap-1.5 px-2 font-medium select-none",
        "[&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  )
}

function toDate(value: Date | number | string) {
  return value instanceof Date ? value : new Date(value)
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

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

function relativeTime(date: Date, now: number) {
  const s = Math.round((now - date.getTime()) / 1000)
  if (s < 45) return "Just now"
  const m = Math.round(s / 60)
  if (m < 60) return `${m}${NBSP}min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}${NBSP}h ago`
  const d = Math.round(h / 24)
  if (d === 1) return "Yesterday"
  if (d < 7) return `${d}${NBSP}days ago`
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode4: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode4)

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

const TAG = /(<\/?[A-Za-z][\w-]*(?:\s[^<>]*)?\/?>)/g

/** Text runs inside a line: XML-style tags recede to gray, everything else is plain. */
function PlainRun({ text }: { text: string }) {
  if (!text.includes("<")) return <>{text}</>
  const parts = text.split(TAG)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-(color:--chatcn-fg-subtle)">
            {part}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  )
}

/**
 * The highlighted copy of one line. It must lay out exactly like the textarea: same font, size,
 * line height, padding and wrapping, and no change in weight or letter spacing on any run.
 */
function MirrorLine({ line, known }: { line: string; known: Set<string> | null }) {
  if (line === "") return <>{"​"}</>
  return (
    <>
      {parseTemplate(line).map((segment) => {
        if (segment.type === "text") return <PlainRun key={segment.start} text={segment.text} />
        const unknown = known !== null && !known.has(segment.name)
        return (
          <span
            key={segment.start}
            data-variable={segment.name}
            data-unknown={unknown ? "" : undefined}
            className={cn(
              "rounded-[3px]",
              unknown
                ? "bg-(color:--chatcn-amber-bg) text-(color:--chatcn-amber) decoration-(color:--chatcn-amber) underline decoration-wavy decoration-1 underline-offset-[3px]"
                : "bg-(color:--chatcn-blue-bg) text-(color:--chatcn-blue) shadow-[0_0_0_1px_var(--chatcn-blue-bg)]",
            )}
          >
            <span className="opacity-60">{"{{"}</span>
            {segment.text.slice(2, -2)}
            <span className="opacity-60">{"}}"}</span>
          </span>
        )
      })}
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Token meter
 * -----------------------------------------------------------------------------------------------*/

function TokenMeter({
  count,
  budget,
  estimated,
}: {
  count: number
  budget?: number
  estimated: boolean
}) {
  const ratio = budget ? count / budget : 0
  const level = !budget ? "none" : ratio > 1 ? "over" : ratio >= 0.8 ? "near" : "ok"
  const label = `${estimated ? "About " : ""}${count.toLocaleString()} tokens${budget ? ` of ${budget.toLocaleString()}` : ""}`
  return (
    <span
      data-slot="system-prompt-tokens"
      data-token-level={level}
      className={cn(
        "text-[0.75rem]/[1rem] flex min-w-0 items-center gap-2 tabular-nums",
        level === "over"
          ? "text-(color:--chatcn-red)"
          : level === "near"
            ? "text-(color:--chatcn-amber)"
            : "text-(color:--chatcn-fg-subtle)",
      )}
    >
      {budget ? (
        // biome-ignore lint/a11y/useSemanticElements: a native meter cannot be styled consistently
        <span
          role="meter"
          aria-label="Token budget"
          aria-valuemin={0}
          aria-valuemax={budget}
          aria-valuenow={Math.min(count, budget)}
          aria-valuetext={label}
          className="bg-(color:--chatcn-fill-active) relative h-1 w-12 shrink-0 overflow-hidden rounded-full"
        >
          <span
            className={cn(
              "absolute inset-y-0 start-0 w-full origin-left rounded-full rtl:origin-right",
              level === "over"
                ? "bg-(color:--chatcn-red)"
                : level === "near"
                  ? "bg-(color:--chatcn-amber)"
                  : "bg-(color:--chatcn-accent)",
            )}
            style={{ transform: `scaleX(${Math.min(1, ratio)})` }}
          />
        </span>
      ) : null}
      <span aria-hidden={budget ? true : undefined} dir="ltr" className="truncate">
        {estimated ? "≈ " : ""}
        {count.toLocaleString()}
        {budget ? ` / ${budget.toLocaleString()}` : ""} tokens
        {level === "over" ? `, ${(count - (budget ?? 0)).toLocaleString()} over` : ""}
      </span>
    </span>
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

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) inline-flex h-5 min-w-5 items-center justify-center px-1 font-sans tabular-nums shadow-[inset_0_-1px_0_var(--chatcn-alpha-300)]",
        className,
      )}
      {...props}
    />
  )
}

export function SystemPromptEditor({
  value,
  defaultValue = "",
  onDraftChange,
  onSave,
  versions,
  onRestore,
  countTokens,
  tokenBudget,
  lineNumbers = false,
  variables,
  title = "System prompt",
  placeholder = "You are a support agent for a payments API. Answer in two short paragraphs…",
  maxHeight = 360,
  minHeight = 160,
  readOnly = false,
  disabled = false,
  className,
  id: idProp,
  ...props
}: SystemPromptEditorProps) {
  const now = useMountedNow()
  const autoId = React.useId()
  const id = idProp ?? autoId
  const [savedState, setSavedState] = React.useState(value ?? defaultValue)
  const saved = value ?? savedState
  const [draft, setDraftState] = React.useState(saved)
  const [status, setStatus] = React.useState<PromptSaveStatus>("idle")
  const [restored, setRestored] = React.useState<PromptVersion | null>(null)
  const savedTimer = React.useRef(0)
  const mod = useModKey()

  // A new saved value from outside replaces the draft only when there are no unsaved edits.
  const prevSaved = React.useRef(saved)
  React.useEffect(() => {
    if (prevSaved.current === saved) return
    const wasDirty = draft !== prevSaved.current
    prevSaved.current = saved
    if (!wasDirty) setDraftState(saved)
  }, [saved, draft])
  React.useEffect(() => () => window.clearTimeout(savedTimer.current), [])

  const setDraft = (next: string) => {
    setDraftState(next)
    onDraftChange?.(next)
    if (status === "saved" || status === "error") setStatus("idle")
  }

  const dirty = draft !== saved
  const editable = !readOnly && !disabled
  const canSave = dirty && editable && status !== "saving" && onSave !== undefined

  const save = async () => {
    if (!canSave) return
    setStatus("saving")
    try {
      await onSave?.(draft)
      if (value === undefined) setSavedState(draft)
      prevSaved.current = draft
      setRestored(null)
      setStatus("saved")
      window.clearTimeout(savedTimer.current)
      savedTimer.current = window.setTimeout(() => setStatus("idle"), 2000)
    } catch {
      setStatus("error")
    }
  }

  const tokens = React.useMemo(() => (countTokens ?? estimateTokens)(draft), [countTokens, draft])
  const lines = React.useMemo(() => draft.split("\n"), [draft])
  const known = React.useMemo(() => (variables ? new Set(variables) : null), [variables])
  const placeholders = React.useMemo(() => {
    const names = new Set<string>()
    for (const s of parseTemplate(draft)) if (s.type === "variable") names.add(s.name)
    return [...names]
  }, [draft])
  const unknownCount = known ? placeholders.filter((n) => !known.has(n)).length : 0
  const digits = String(lines.length).length
  const currentVersion = versions?.find((v) => v.content === saved)

  const size = (v: number | string) => (typeof v === "number" ? `${v}px` : v)

  const statusText =
    status === "saving"
      ? "Saving"
      : status === "saved"
        ? "Saved"
        : status === "error"
          ? "Couldn't save. Check your connection and press Save again."
          : restored && dirty
            ? `Restored ${restored.label ?? "an older version"}. Save to keep it.`
            : dirty
              ? "Unsaved changes"
              : null

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Cmd/Ctrl+S bubbles up from the controls inside
    <div
      data-slot="system-prompt-editor"
      data-dirty={dirty ? "" : undefined}
      data-save-status={status}
      onKeyDown={(event) => {
        if (
          (event.metaKey || event.ctrlKey) &&
          !event.altKey &&
          event.key.toLowerCase() === "s" &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault()
          void save()
        }
      }}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-(color:--chatcn-fg) flex min-w-0 flex-col overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        // Disabled sinks the card and steps the prompt down the gray ramp. No fade: every line
        // of text keeps its contrast.
        disabled && "bg-(color:--chatcn-bg-subtle) shadow-(--chatcn-shadow-border)",
        className,
      )}
      {...props}
    >
      {/* Header */}
      <div className="border-(color:--chatcn-border)/70 flex h-11 shrink-0 items-center gap-2 border-b ps-4 pe-2">
        <label htmlFor={id} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 truncate font-medium">
          {title}
        </label>
        {readOnly ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0">Read only</span>
        ) : null}
        {placeholders.length > 0 ? (
          <span
            dir="ltr"
            className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hidden shrink-0 tabular-nums sm:inline"
          >
            {placeholders.length} {placeholders.length === 1 ? "variable" : "variables"}
            {unknownCount > 0 ? (
              <span className="text-(color:--chatcn-amber)">, {unknownCount} unknown</span>
            ) : null}
          </span>
        ) : null}
        <span className="flex-1" />
        {versions && versions.length > 0 ? (
          <Menu>
            <MenuTrigger
              render={<Button size="sm" />}
              disabled={disabled}
              className="pointer-coarse:h-11"
            >
              <HistoryIcon />
              History
              <ChevronDownIcon className="text-(color:--chatcn-fg-subtle) -me-0.5" />
            </MenuTrigger>
            <MenuContent align="end" className="w-72">
              <MenuGroup>
                <MenuLabel>
                  {versions.length} saved {versions.length === 1 ? "version" : "versions"}
                </MenuLabel>
                {versions.map((version, index) => {
                  const current = version === currentVersion
                  const name = version.label ?? `Version ${versions.length - index}`
                  const date = toDate(version.savedAt)
                  return (
                    <MenuItem
                      key={version.id}
                      disabled={readOnly}
                      onClick={() => {
                        if (current && !dirty) return
                        setDraft(version.content)
                        setRestored({ ...version, label: name })
                        onRestore?.(version)
                      }}
                      className="items-start py-2"
                    >
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate">{name}</span>
                        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate tabular-nums">
                          <time dateTime={date.toISOString()}>
                            {relativeTime(date, now ?? date.getTime())}
                          </time>
                          {version.author ? ` · ${version.author}` : ""}
                        </span>
                      </span>
                      {current ? (
                        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-1 pt-0.5">
                          <CheckIcon aria-hidden="true" className="size-3.5!" />
                          Current
                        </span>
                      ) : null}
                    </MenuItem>
                  )
                })}
              </MenuGroup>
            </MenuContent>
          </Menu>
        ) : null}
        <CopyButton
          size="icon-sm"
          label="Copy prompt"
          value={() => draft}
          disabled={draft === ""}
          className="pointer-coarse:size-11"
        />
      </div>

      {/* Editor: the textarea and its highlighted mirror share one scroll container. */}
      <div
        data-slot="system-prompt-scroll"
        className="chatcn-scroll relative overflow-y-auto overscroll-contain"
        style={{ maxHeight: size(maxHeight) }}
      >
        <div
          className="relative"
          style={
            {
              minHeight: size(minHeight),
              "--gutter": lineNumbers ? `calc(${Math.max(2, digits)}ch + 1.75rem)` : "0px",
            } as React.CSSProperties
          }
        >
          <div
            aria-hidden="true"
            data-slot="system-prompt-mirror"
            className={cn(
              "text-[0.8125rem]/[1.25rem] py-3 font-mono leading-5 select-none rtl:font-sans",
              disabled && "text-(color:--chatcn-fg-muted)",
            )}
          >
            {lines.map((line, index) => (
              <div key={index} className="flex">
                {lineNumbers ? (
                  <span className="text-(color:--chatcn-fg-subtle) w-(--gutter) shrink-0 ps-3 pe-3 text-end tabular-nums">
                    {index + 1}
                  </span>
                ) : null}
                <span
                  className={cn(
                    "min-w-0 flex-1 break-words whitespace-pre-wrap",
                    lineNumbers ? "ps-3 pe-4" : "px-4",
                  )}
                >
                  {draft === "" ? "​" : <MirrorLine line={line} known={known} />}
                </span>
              </div>
            ))}
          </div>
          {lineNumbers ? (
            <span
              aria-hidden="true"
              className="bg-(color:--chatcn-border)/60 pointer-events-none absolute inset-y-0 start-(--gutter) w-px"
            />
          ) : null}
          <textarea
            id={id}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            readOnly={readOnly}
            disabled={disabled}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            aria-describedby={`${id}-status`}
            className={cn(
              "text-[0.8125rem]/[1.25rem] absolute inset-y-0 start-(--gutter) end-0 block h-full resize-none overflow-hidden bg-transparent py-3 font-mono leading-5 break-words whitespace-pre-wrap outline-none rtl:font-sans",
              lineNumbers ? "ps-3 pe-4" : "px-4",
              "caret-(color:--chatcn-fg) text-transparent",
              "placeholder:text-(color:--chatcn-fg-subtle)",
              "selection:bg-(color:--chatcn-accent)/20",
              "disabled:cursor-not-allowed",
            )}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="border-(color:--chatcn-border)/70 flex min-h-11 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t py-1.5 ps-4 pe-2">
        <TokenMeter count={tokens} budget={tokenBudget} estimated={countTokens === undefined} />
        <span className="flex-1" />
        <p
          id={`${id}-status`}
          aria-live="polite"
          className={cn(
            "text-[0.75rem]/[1rem] flex min-w-0 items-center gap-1.5",
            status === "error"
              ? "text-(color:--chatcn-red)"
              : dirty
                ? "text-(color:--chatcn-fg-muted)"
                : "text-(color:--chatcn-fg-subtle)",
          )}
        >
          {status === "saved" ? (
            <CheckIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
            />
          ) : dirty && status === "idle" ? (
            <span aria-hidden="true" className="bg-(color:--chatcn-fg) size-1.5 shrink-0 rounded-full" />
          ) : null}
          {statusText ? <span className="min-w-0 text-pretty">{statusText}</span> : null}
        </p>
        {onSave && !readOnly ? (
          <span className="flex shrink-0 items-center gap-1">
            {dirty && status !== "saving" ? (
              <Button
                size="sm"
                disabled={disabled}
                onClick={() => {
                  setDraft(saved)
                  setRestored(null)
                }}
                className="pointer-coarse:h-11"
              >
                Discard
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="solid"
              disabled={!canSave}
              onClick={() => void save()}
              aria-keyshortcuts="Meta+S Control+S"
              className="min-w-[4.5rem] pe-1.5 pointer-coarse:h-11"
            >
              {status === "saving" ? <Spinner /> : null}
              Save
              <Kbd
                dir="ltr"
                className="bg-(color:--chatcn-primary-fg)/15 text-(color:--chatcn-primary-fg)/70 h-4 min-w-4 shadow-none"
              >
                {mod === "Ctrl" ? "Ctrl S" : "⌘S"}
              </Kbd>
            </Button>
          </span>
        ) : null}
      </div>
    </div>
  )
}

export default SystemPromptEditor
