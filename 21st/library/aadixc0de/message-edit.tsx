"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-sm-hover:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.08), 0 2px 4px oklch(0 0 0 / 0.06);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-sm-hover:0 0 0 1px oklch(1 0 0 / 0.12), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-message-edit")) {
  const style = document.createElement("style")
  style.id = "chatcn-message-edit"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface MessageEditProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "defaultValue"> {
  /** The message text to start from. */
  defaultValue: string
  /** Called with the new text. Saving unchanged text cancels instead. */
  onSave: (text: string) => void
  onCancel: () => void
  /** Replies after this message that saving will replace. Shows a warning when above 0. */
  replies?: number
  /** Grow up to this height before scrolling, in px. Defaults to 40% of the viewport. */
  maxHeight?: number
  /** Accessible name of the field. Defaults to "Edit message". */
  label?: string
  /**
   * When the editor closes with focus inside it, move focus back to where editing started: the
   * element focused before it opened, else the message's Edit action. Defaults to true.
   */
  returnFocus?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Types and context
 * -----------------------------------------------------------------------------------------------*/

export type MessageRole = "user" | "assistant" | "system"

export type MessageLayout = "auto" | "bubble" | "flat" | "compact"

export type MessageState = "streaming" | "done" | "edited" | "error" | "stopped" | "queued"

export interface MessageContextValue {
  from: MessageRole
  /** Resolved layout: `auto` becomes `bubble` for users and `flat` for everyone else. */
  layout: Exclude<MessageLayout, "auto">
  state: MessageState
  /** The newest message: its actions stay visible. */
  latest: boolean
}

export const MessageContext = React.createContext<MessageContextValue | null>(null)

/** Role, layout and state of the nearest `Message`. Returns null outside one. */
export function useMessage() {
  return React.useContext(MessageContext)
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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode)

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

/**
 * Inline editor that replaces a user message. Inside a bubble it opens on the bubble's own fill
 * and radius with the first line at the same height, so the message reads as opened, not swapped.
 * Enter saves, Shift+Enter adds a line, Esc cancels, and focus returns to the Edit action.
 * Enter never saves while an IME is composing, so Japanese, Chinese and Korean input work.
 */
export function MessageEdit({
  defaultValue,
  onSave,
  onCancel,
  replies = 0,
  maxHeight,
  label = "Edit message",
  returnFocus = true,
  className,
  ...props
}: MessageEditProps) {
  const [value, setValue] = React.useState(defaultValue)
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const warningId = React.useId()
  const bubble = useMessage()?.layout === "bubble"

  // Autosize: measure, then set the height directly. Nothing animates, so typing never lags.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const cap = maxHeight ?? Math.round(window.innerHeight * 0.4)
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, cap)}px`
    el.style.overflowY = el.scrollHeight > cap ? "auto" : "hidden"
  }, [value, maxHeight])

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const message = el.closest<HTMLElement>('[data-slot="message"]')
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
    if (!returnFocus) return
    return () => {
      // Runs after the editor left the DOM. If focus went with it, it lands on the body: send it
      // back to the opener, or to the Edit action the message renders in the editor's place.
      requestAnimationFrame(() => {
        const active = document.activeElement
        if (active && active !== document.body) return
        const target =
          (opener?.isConnected && opener !== document.body ? opener : null) ??
          message?.querySelector<HTMLElement>('[data-slot="message-action"][aria-label^="Edit"]') ??
          message?.querySelector<HTMLElement>('[data-slot="message-action"]')
        target?.focus({ preventScroll: true })
      })
    }
  }, [returnFocus])

  const trimmed = value.trim()
  const save = () => {
    if (!trimmed) return
    if (trimmed === defaultValue.trim()) onCancel()
    else onSave(trimmed)
  }

  return (
    <form
      data-slot="message-edit"
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
      data-bubble={bubble ? "" : undefined}
      className={cn(
        // 10 px inset plus the 6 px button radius makes the 16 px frame concentric; text sits 16 px in.
        "rounded-(--chatcn-radius-xl) flex w-full flex-col gap-2 p-2.5",
        bubble
          ? // The bubble's own surface. A hairline appears only while the field has focus.
            "bg-(color:--chatcn-fill) transition-shadow duration-150 focus-within:shadow-[inset_0_0_0_1px_var(--chatcn-border)]"
          : "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) focus-within:shadow-(--chatcn-shadow-sm-hover) transition-shadow duration-150",
        className,
      )}
      {...props}
    >
      <textarea
        ref={ref}
        value={value}
        rows={1}
        aria-label={label}
        aria-describedby={replies > 0 ? warningId : undefined}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            onCancel()
            return
          }
          if (event.key !== "Enter" || event.shiftKey) return
          // keyCode 229 covers Safari, which ends composition before keydown.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return
          event.preventDefault()
          save()
        }}
        className={cn(
          // In a bubble the first line sits where the sent text sat: 10 px down, 16 px in.
          "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg) block w-full resize-none bg-transparent px-1.5 outline-none",
          bubble ? "pt-0" : "pt-0.5",
          "placeholder:text-(color:--chatcn-fg-subtle) [overflow-wrap:anywhere]",
        )}
      />
      <div className="flex min-h-7 flex-wrap items-center justify-end gap-1.5 ps-1.5">
        {replies > 0 ? (
          <p
            id={warningId}
            className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-auto flex items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <CircleAlertIcon aria-hidden="true" />
            Saving replaces {replies} {replies === 1 ? "reply" : "replies"}
          </p>
        ) : (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-auto hidden items-center gap-1 sm:flex">
            <Kbd>Esc</Kbd> to cancel
          </p>
        )}
        <Button size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" variant="solid" disabled={!trimmed}>
          Save
        </Button>
      </div>
    </form>
  )
}

export default MessageEdit
