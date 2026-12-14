"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-chat-header")) {
  const style = document.createElement("style")
  style.id = "chatcn-chat-header"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Temporary chat badge
 * -----------------------------------------------------------------------------------------------*/

export interface ChatHeaderTemporaryBadgeProps {
  /** Tooltip copy. Say what happens to the chat. */
  description?: string
  className?: string
}

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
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
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode)

/** Marks a chat that is not saved to history. A dashed ring: the same chat, without a trace. */
export function ChatHeaderTemporaryBadge({
  description = "Not saved to history or used to update memory. Deleted after 30 days.",
  className,
}: ChatHeaderTemporaryBadgeProps) {
  return (
    <Tooltip content={description}>
      <span
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the tooltip holds the explanation, so keyboard users need to reach it
        tabIndex={0}
        data-slot="chat-header-temporary"
        className={cn(
          "chatcn-focus text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) shadow-(--chatcn-shadow-border) inline-flex h-6 shrink-0 items-center gap-1 rounded-full ps-1.5 pe-2 font-medium outline-none",
          className,
        )}
      >
        <CircleDashedIcon aria-hidden="true" className="size-3.5" />
        Temporary
      </span>
    </Tooltip>
  )
}

/* -------------------------------------------------------------------------------------------------
 * ChatHeader
 * -----------------------------------------------------------------------------------------------*/

export interface ChatHeaderProps extends Omit<React.ComponentProps<"header">, "title"> {
  title?: string
  /** Shown while `title` is empty. Default "New chat". */
  placeholder?: string
  /** Click the title to rename. Default true when `onTitleChange` is set. */
  editable?: boolean
  onTitleChange?: (title: string) => void
  /** A model control, usually a `ModelPicker` with `size="sm"`. Sits after the title. */
  model?: React.ReactNode
  /** Shows the Temporary badge. */
  temporary?: boolean
  temporaryDescription?: string
  /** Shows Share. */
  onShare?: () => void
  /** `MenuItem`s for the More menu. No menu without them. */
  menu?: React.ReactNode
  /** Extra controls before Share, for example a panel toggle. */
  actions?: React.ReactNode
  /**
   * Show the sidebar toggle (and New chat, when `onNewChat` is set) at the start. `auto`
   * (default) shows them inside a `ChatLayout` on mobile, where the sidebar is a drawer.
   */
  sidebarToggle?: "auto" | boolean
  /** Toggle handler outside a `ChatLayout`. Inside one, the layout handles it. */
  onSidebarToggle?: () => void
  /** New chat button at the start, next to the sidebar toggle. */
  onNewChat?: () => void
  newChatHotkey?: string
  sidebarHotkey?: string
  /**
   * The bottom hairline. `auto` (default) draws it only while the thread below is scrolled, so the
   * header stays quiet at the top. `true` always, `false` never.
   */
  bordered?: boolean | "auto"
}

/**
 * Watches the scroll containers next to the header (the thread, a page) and reports whether the
 * main one is scrolled away from the top. Small scrollers, such as a code block, are ignored.
 */
function useScrolledBelow(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [scrolled, setScrolled] = React.useState(false)
  React.useEffect(() => {
    const header = ref.current
    const scope = header?.parentElement
    if (!enabled || !header || !scope) return
    const isMain = (node: Element): node is HTMLElement =>
      node instanceof HTMLElement &&
      !header.contains(node) &&
      node.scrollHeight > node.clientHeight + 1 &&
      node.clientHeight >= scope.clientHeight / 2
    const onScroll = (event: Event) => {
      const target = event.target
      if (target instanceof Element && isMain(target)) setScrolled(target.scrollTop > 0)
    }
    // A thread that opens already scrolled (pinned to the newest message) starts with the line.
    // Only the first few levels: a thread's scroller sits right beside the header.
    const walk = (node: Element, depth: number): boolean =>
      (isMain(node) && node.scrollTop > 0) ||
      (depth < 3 && Array.from(node.children).some((child) => walk(child, depth + 1)))
    if (Array.from(scope.children).some((child) => walk(child, 0))) setScrolled(true)
    // Scroll events do not bubble, but they do pass through ancestors on the way down.
    scope.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => scope.removeEventListener("scroll", onScroll, { capture: true })
  }, [ref, enabled])
  return scrolled
}

/**
 * How a sidebar toggle was triggered. Keyboard toggles never animate, pointer toggles do.
 */
type ChatcnShellToggleSource = "keyboard" | "pointer"

interface ChatcnShellLayoutValue {
  /** Below the mobile breakpoint, or forced with `layout="mobile"`. */
  mobile: boolean
  /** Desktop: the sidebar is a 52 px icon rail. */
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean, source?: ChatcnShellToggleSource) => void
  /** Mobile: the drawer is open. */
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean, source?: ChatcnShellToggleSource) => void
  /** Collapses or expands on desktop, opens or closes the drawer on mobile. */
  toggleSidebar: (source?: ChatcnShellToggleSource) => void
  /** The last toggle came from the keyboard, so the next transition is skipped. */
  instant: boolean
  /** Id of the sidebar element, for `aria-controls` on toggles. */
  sidebarId: string
  /** Id of the main region, for skip links. */
  mainId: string
}

const ChatcnShellLayoutContext = React.createContext<ChatcnShellLayoutValue | null>(null)

/**
 * The surrounding `ChatLayout`, or null when a sidebar or header is used on its own. Shell parts
 * read it to place the sidebar toggle, close the mobile drawer after navigation and skip
 * animations after keyboard toggles.
 */
function useChatcnShellLayout() {
  return React.useContext(ChatcnShellLayoutContext)
}

/** True on macOS, iOS and iPadOS, where `mod` means Cmd. */
function isApplePlatform() {
  if (typeof navigator === "undefined") return false
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    ""
  return /mac|iphone|ipad|ipod/i.test(platform)
}

interface ParsedHotkey {
  key: string
  mod: boolean
  meta: boolean
  ctrl: boolean
  shift: boolean
  alt: boolean
}

const KEY_ALIASES: Record<string, string> = {
  esc: "escape",
  return: "enter",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  del: "delete",
  plus: "+",
  // "," separates alternative combos, so the comma key is spelled out: `mod+comma`.
  comma: ",",
}

function parseHotkey(combo: string): ParsedHotkey {
  // A trailing "+" is the plus key itself, so `mod++` is Cmd and plus.
  const parts = combo.trim().toLowerCase().replace(/\+\+$/, "+plus").split("+")
  const parsed: ParsedHotkey = {
    key: "",
    mod: false,
    meta: false,
    ctrl: false,
    shift: false,
    alt: false,
  }
  for (const raw of parts) {
    const part = raw.trim()
    if (part === "mod") parsed.mod = true
    else if (part === "meta" || part === "cmd" || part === "command") parsed.meta = true
    else if (part === "ctrl" || part === "control") parsed.ctrl = true
    else if (part === "shift") parsed.shift = true
    else if (part === "alt" || part === "option") parsed.alt = true
    else parsed.key = KEY_ALIASES[part] ?? part
  }
  return parsed
}

const SYMBOLS_APPLE: Record<string, string> = {
  mod: "⌘",
  ctrl: "⌃",
  shift: "⇧",
  alt: "⌥",
}

const NAMES_OTHER: Record<string, string> = {
  meta: "Win",
  ctrl: "Ctrl",
  shift: "Shift",
  alt: "Alt",
}

const KEY_LABELS: Record<string, string> = {
  enter: "↵",
  escape: "Esc",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  backspace: "⌫",
  delete: "Del",
  tab: "Tab",
  " ": "Space",
  space: "Space",
  pageup: "Page Up",
  pagedown: "Page Down",
  home: "Home",
  end: "End",
  insert: "Ins",
  capslock: "Caps Lock",
}

/**
 * The keys of a combo as display labels, one per `Kbd`: `["⌘", "K"]` on a Mac and
 * `["Ctrl", "K"]` elsewhere. Pass `apple` to render one platform on the server.
 */
function hotkeyKeys(combo: string, apple = isApplePlatform()): string[] {
  const parsed = parseHotkey(combo.split(",")[0] ?? combo)
  const out: string[] = []
  if (apple) {
    // Apple order: Control, Option, Shift, Command.
    if (parsed.ctrl) out.push(SYMBOLS_APPLE.ctrl as string)
    if (parsed.alt) out.push(SYMBOLS_APPLE.alt as string)
    if (parsed.shift) out.push(SYMBOLS_APPLE.shift as string)
    if (parsed.mod || parsed.meta) out.push(SYMBOLS_APPLE.mod as string)
  } else {
    // Everywhere else: Ctrl, Win, Alt, Shift.
    if (parsed.ctrl || parsed.mod) out.push(NAMES_OTHER.ctrl as string)
    if (parsed.meta) out.push(NAMES_OTHER.meta as string)
    if (parsed.alt) out.push(NAMES_OTHER.alt as string)
    if (parsed.shift) out.push(NAMES_OTHER.shift as string)
  }
  const key = parsed.key
  out.push(
    KEY_LABELS[key] ??
      (key.length === 1 ? key.toUpperCase() : key[0]?.toUpperCase() + key.slice(1)),
  )
  return out
}

/** One string for tooltips and menus: `⌘⇧O` on a Mac, `Ctrl+Shift+O` elsewhere. */
function formatHotkey(combo: string, apple = isApplePlatform()) {
  return hotkeyKeys(combo, apple).join(apple ? "" : "+")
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

/** The `aria-keyshortcuts` value for a combo, covering both platforms for `mod`. */
function hotkeyAria(combo: string) {
  return combo
    .split(",")
    .flatMap((single) => {
      const p = parseHotkey(single)
      const tail = [
        p.alt ? "Alt" : "",
        p.shift ? "Shift" : "",
        p.key.length === 1 ? p.key.toUpperCase() : p.key[0]?.toUpperCase() + p.key.slice(1),
      ].filter(Boolean)
      if (p.mod) return [["Meta", ...tail].join("+"), ["Control", ...tail].join("+")]
      return [[p.meta ? "Meta" : "", p.ctrl ? "Control" : "", ...tail].filter(Boolean).join("+")]
    })
    .join(" ")
}

/** A keyboard Enter or Space on a button arrives as a click with `detail === 0`. */
function toggleSourceOf(
  event: { detail?: number; type?: string } | undefined,
): ChatcnShellToggleSource {
  if (!event) return "keyboard"
  if (event.type === "keydown" || event.type === "keyup") return "keyboard"
  return event.detail === 0 ? "keyboard" : "pointer"
}

const iconNode2: IconNode = [
  ["path", {"d":"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"}],
  ["path", {"d":"M9 6.25v11.5"}],
]

const PanelLeftIcon: Icon = /* @__PURE__ */ createIcon("panel-left", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Editable title
 * -----------------------------------------------------------------------------------------------*/

interface TitleProps {
  title: string
  placeholder: string
  editable: boolean
  onTitleChange?: (title: string) => void
}

/**
 * The title as a quiet button. Click (or Enter) turns it into a field of the same size: Enter
 * saves, Escape cancels, blur saves. A new title, such as the generated one replacing "New chat",
 * fades in once.
 */
function ChatHeaderTitle({ title, placeholder, editable, onTitleChange }: TitleProps) {
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(title)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const composing = React.useRef(false)
  const [titleKey, setTitleKey] = React.useState(0)
  const previous = React.useRef(title)

  React.useEffect(() => {
    if (previous.current !== title) setTitleKey((k) => k + 1)
    previous.current = title
  }, [title])

  React.useLayoutEffect(() => {
    if (!editing) return
    inputRef.current?.focus({ preventScroll: true })
    inputRef.current?.select()
  }, [editing])

  const shown = title || placeholder
  const textClass = "text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium tracking-[-0.003em]"

  if (editing) {
    const finish = (save: boolean) => {
      setEditing(false)
      const next = draft.trim()
      if (save && next && next !== title) onTitleChange?.(next)
      requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }))
    }
    return (
      <input
        ref={inputRef}
        data-slot="chat-header-title-input"
        aria-label="Chat title"
        value={draft}
        maxLength={200}
        onChange={(event) => setDraft(event.target.value)}
        onCompositionStart={() => {
          composing.current = true
        }}
        onCompositionEnd={() => {
          window.setTimeout(() => {
            composing.current = false
          }, 0)
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || composing.current || event.keyCode === 229) return
          if (event.key === "Enter") {
            event.preventDefault()
            finish(true)
          } else if (event.key === "Escape") {
            event.preventDefault()
            finish(false)
          }
        }}
        onBlur={() => finish(true)}
        className={cn(
          textClass,
          "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) text-(color:--chatcn-fg) h-8 w-[min(28rem,100%)] min-w-0 px-2 outline-none",
          "shadow-[0_0_0_1px_var(--chatcn-gray-900),0_0_0_4px_var(--chatcn-alpha-300)]",
          "pointer-coarse:text-[1rem]/[1.5rem] pointer-coarse:tracking-[-0.01em]",
        )}
      />
    )
  }

  const text = (
    <span
      key={titleKey}
      className={cn(
        "min-w-0 truncate",
        !title && "text-(color:--chatcn-fg-subtle)",
        titleKey > 0 && "ease-(--chatcn-ease-out) transition-opacity duration-200 starting:opacity-0",
      )}
    >
      {shown}
    </span>
  )

  if (!editable) {
    return (
      <h1
        data-slot="chat-header-title"
        className={cn(textClass, "text-(color:--chatcn-fg) flex min-w-0 px-2")}
      >
        {text}
      </h1>
    )
  }

  return (
    <h1 data-slot="chat-header-title" className="flex min-w-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Rename chat: ${shown}`}
        onClick={() => {
          setDraft(title)
          setEditing(true)
        }}
        className={cn(
          textClass,
          "chatcn-focus rounded-(--chatcn-radius-md) text-(color:--chatcn-fg) flex h-8 min-w-0 items-center px-2 outline-none",
          "ease-(--chatcn-ease-standard) hover:bg-(color:--chatcn-fill) transition-[background-color] duration-150",
          "pointer-coarse:h-11",
        )}
      >
        {text}
      </button>
    </h1>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"M4.5 11v6.75a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3V11"}],
  ["path", {"d":"m16 7.25-2.59-2.59a2 2 0 0 0-2.82 0L8 7.25"}],
  ["path", {"d":"M12 15.25v-7.5"}],
]

const ShareIcon: Icon = /* @__PURE__ */ createIcon("share", iconNode4)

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

const iconNode5: IconNode = [
  ["path", {"d":"M4.9 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M11.4 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M17.9 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
]

const EllipsisIcon: Icon = /* @__PURE__ */ createIcon("ellipsis", iconNode5)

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
export const popupSurface = cn(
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

export const popupMotion = cn(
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

/**
 * The bar above a thread: an editable title, the model, a Temporary badge, Share and a More
 * menu. Inside `ChatLayout` it also carries the sidebar toggle on mobile. 48 px tall, 44 px
 * touch targets on coarse pointers, safe-area aware through the layout.
 */
export function ChatHeader({
  title = "",
  placeholder = "New chat",
  editable,
  onTitleChange,
  model,
  temporary = false,
  temporaryDescription,
  onShare,
  menu,
  actions,
  sidebarToggle = "auto",
  onSidebarToggle,
  onNewChat,
  newChatHotkey = "mod+shift+o",
  sidebarHotkey = "mod+b",
  bordered = "auto",
  className,
  ref,
  ...props
}: ChatHeaderProps) {
  const headerRef = React.useRef<HTMLElement>(null)
  const scrolled = useScrolledBelow(headerRef, bordered === "auto")
  const showBorder = bordered === "auto" ? scrolled : bordered
  const layout = useChatcnShellLayout()
  const showToggle =
    (sidebarToggle === true && Boolean(layout || onSidebarToggle)) ||
    (sidebarToggle === "auto" && Boolean(layout?.mobile))
  const canEdit = editable ?? Boolean(onTitleChange)
  const touchIcon = "pointer-coarse:size-11"

  return (
    <header
      ref={(node) => {
        headerRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      data-slot="chat-header"
      data-bordered={showBorder ? "" : undefined}
      className={cn(
        "bg-(color:--chatcn-bg) relative z-10 flex h-12 shrink-0 items-center gap-1 px-2",
        "after:bg-(color:--chatcn-border) after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:opacity-0",
        "after:transition-opacity after:duration-150",
        showBorder && "after:opacity-100",
        "pointer-coarse:h-14",
        className,
      )}
      {...props}
    >
      {showToggle ? (
        <>
          <Tooltip content="Open sidebar" shortcut={formatHotkey(sidebarHotkey)}>
            <Button
              size="icon-md"
              variant="ghost"
              aria-label="Open sidebar"
              aria-controls={layout?.sidebarId}
              aria-expanded={
                layout ? (layout.mobile ? layout.sidebarOpen : !layout.sidebarCollapsed) : undefined
              }
              aria-keyshortcuts={hotkeyAria(sidebarHotkey)}
              className={touchIcon}
              onClick={(event) =>
                layout ? layout.toggleSidebar(toggleSourceOf(event)) : onSidebarToggle?.()
              }
            >
              <PanelLeftIcon className="rtl:-scale-x-100" />
            </Button>
          </Tooltip>
          {onNewChat ? (
            <Tooltip content="New chat" shortcut={formatHotkey(newChatHotkey)}>
              <Button
                size="icon-md"
                variant="ghost"
                aria-label="New chat"
                aria-keyshortcuts={hotkeyAria(newChatHotkey)}
                className={touchIcon}
                onClick={onNewChat}
              >
                <PlusIcon />
              </Button>
            </Tooltip>
          ) : null}
        </>
      ) : null}

      <div className="flex min-w-0 flex-1 items-center gap-1">
        <ChatHeaderTitle
          title={title}
          placeholder={placeholder}
          editable={canEdit}
          onTitleChange={onTitleChange}
        />
        {temporary ? (
          <ChatHeaderTemporaryBadge description={temporaryDescription} className="ms-1" />
        ) : null}
        {model ? (
          <div className="ms-1 flex min-w-0 shrink-0 items-center max-sm:hidden">{model}</div>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {actions}
        {onShare ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={onShare}
            className="max-sm:hidden pointer-coarse:h-11"
          >
            <ShareIcon />
            Share
          </Button>
        ) : null}
        {onShare ? (
          <Tooltip content="Share">
            <Button
              size="icon-md"
              variant="ghost"
              aria-label="Share"
              onClick={onShare}
              className={cn(touchIcon, "sm:hidden")}
            >
              <ShareIcon />
            </Button>
          </Tooltip>
        ) : null}
        {menu ? (
          <Menu>
            <Tooltip content="More">
              <MenuTrigger
                render={
                  <Button
                    size="icon-md"
                    variant="ghost"
                    aria-label="More"
                    className={cn(
                      touchIcon,
                      "data-[popup-open]:bg-(color:--chatcn-fill-hover) data-[popup-open]:text-(color:--chatcn-fg)",
                    )}
                  />
                }
              >
                <EllipsisIcon />
              </MenuTrigger>
            </Tooltip>
            <MenuContent align="end" className="w-56">
              {menu}
            </MenuContent>
          </Menu>
        ) : null}
      </div>
    </header>
  )
}

export default ChatHeader
