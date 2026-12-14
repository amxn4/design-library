"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-quick-replies")) {
  const style = document.createElement("style")
  style.id = "chatcn-quick-replies"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface QuickReplyOption {
  value: string
  label: string
  /** Second line, shown in the list layout. */
  description?: string
  disabled?: boolean
}

export interface QuickReplyAnswer {
  values: string[]
  /** Free text from the Other option. */
  other?: string
}

/** Every word the replies show or announce. Pass any of them through `labels` to translate. */
export interface QuickRepliesLabels {
  loading: string
  answered: (label: string, answers: string) => string
  closeOther: (otherLabel: string) => string
  pickUpTo: (max: number) => string
  pickAtLeast: (min: number) => string
  pickAny: string
}

export interface QuickRepliesProps
  extends Omit<React.ComponentProps<"div">, "onSubmit" | "defaultValue" | "children"> {
  options?: QuickReplyOption[]
  /** `single` sends on the first pick. `multi` collects picks and sends with the Send button. */
  mode?: "single" | "multi"
  /** Add an Other option that opens a text field. */
  allowOther?: boolean
  otherLabel?: string
  otherPlaceholder?: string
  sendLabel?: string
  /** Fewest picks before Send is enabled in multi mode. Default 1. */
  min?: number
  /** Most picks in multi mode. */
  max?: number
  /** Called once with the answer. The replies then lock and show what was chosen. */
  onSubmit?: (answer: QuickReplyAnswer) => void
  /** Controlled answer. Set it to show replies that were answered earlier in the thread. */
  answer?: QuickReplyAnswer | null
  defaultAnswer?: QuickReplyAnswer | null
  disabled?: boolean
  /** `chips` wrap inline. `list` stacks full-width rows with descriptions. */
  layout?: "chips" | "list"
  /** Show 1 to 9 in a Kbd and accept those keys while focus is inside. Default true. */
  shortcuts?: boolean
  /** The question, for screen readers. Defaults to "Replies". */
  label?: string
  /** Options are still streaming: placeholders hold the space. */
  loading?: boolean
  /** Placeholders while loading. Default 3. */
  expectedCount?: number
  /** Translate or reword any text the replies show or announce. */
  labels?: Partial<QuickRepliesLabels>
}

const DEFAULT_LABELS: QuickRepliesLabels = {
  loading: "Loading replies",
  answered: (label, answers) => `${label}, answered: ${answers}`,
  closeOther: (otherLabel) => `Close ${otherLabel.toLowerCase()}`,
  pickUpTo: (max) => `Pick up to ${max}`,
  pickAtLeast: (min) => `Pick at least ${min}`,
  pickAny: "Pick any",
}

/* -------------------------------------------------------------------------------------------------
 * QuickReplies
 * -----------------------------------------------------------------------------------------------*/

const OTHER = "__chatcn_other__"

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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode2)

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

const iconNode3: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m18.5 11.5-4.73-4.73a2.5 2.5 0 0 0-3.54 0L5.5 11.5"}],
  ["path", {"d":"M12 19v-9"}],
]

const ArrowUpIcon: Icon = /* @__PURE__ */ createIcon("arrow-up", iconNode4)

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

/**
 * Choices the model offers inline. Single select sends on the first pick, multi select collects
 * picks for one Send, and Other opens a field for anything the options missed. Arrow keys move,
 * Enter picks, and 1 to 9 pick by number while focus is inside. Once answered, the replies lock
 * and keep only what was chosen, so the thread reads as a record.
 */
export function QuickReplies({
  options,
  mode = "single",
  allowOther = false,
  otherLabel = "Other",
  otherPlaceholder = "Type your answer…",
  sendLabel = "Send",
  min = 1,
  max,
  onSubmit,
  answer: answerProp,
  defaultAnswer = null,
  disabled = false,
  layout = "chips",
  shortcuts = true,
  label = "Replies",
  loading = false,
  expectedCount = 3,
  labels: labelsProp,
  className,
  ...props
}: QuickRepliesProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [answerState, setAnswerState] = React.useState<QuickReplyAnswer | null>(defaultAnswer)
  const answer = answerProp !== undefined ? answerProp : answerState
  const [picked, setPicked] = React.useState<string[]>([])
  const [otherOpen, setOtherOpen] = React.useState(false)
  const [otherText, setOtherText] = React.useState("")
  const [active, setActive] = React.useState(0)
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const inputRef = React.useRef<HTMLInputElement>(null)
  const otherButtonRef = React.useRef<HTMLButtonElement>(null)
  // Chips rise in once, the first time they appear. Never again on re-render.
  const [entered] = React.useState(() => answer === null && !loading)

  const list = (options ?? []).filter((o) => o?.value && o.label)
  const items = allowOther
    ? [...list, { value: OTHER, label: otherLabel } as QuickReplyOption]
    : list
  const multi = mode === "multi"
  const isList = layout === "list"
  const locked = disabled || answer !== null
  const full = max !== undefined && picked.length >= max
  const otherValue = otherText.trim()
  const canSend = picked.length >= min || (otherOpen && otherValue.length > 0)

  const submit = (next: QuickReplyAnswer) => {
    if (locked) return
    setAnswerState(next)
    setOtherOpen(false)
    onSubmit?.(next)
  }

  const activate = (index: number) => {
    const option = items[index]
    if (!option || option.disabled || locked) return
    setActive(index)
    if (option.value === OTHER) {
      setOtherOpen(true)
      requestAnimationFrame(() => inputRef.current?.focus())
      return
    }
    if (!multi) {
      submit({ values: [option.value] })
      return
    }
    setPicked((current) =>
      current.includes(option.value)
        ? current.filter((v) => v !== option.value)
        : full
          ? current
          : [...current, option.value],
    )
  }

  const send = () => {
    if (!canSend) return
    submit({
      values: picked,
      ...(otherOpen && otherValue ? { other: otherValue } : {}),
    })
  }

  /** Moves focus from an index in a direction, skipping disabled options and wrapping. */
  const move = (from: number, dir: 1 | -1) => {
    const n = items.length
    for (let step = 1; step <= n; step++) {
      const i = (((from + dir * step) % n) + n) % n
      const el = itemRefs.current[i]
      if (!items[i]?.disabled && el && !el.disabled) {
        setActive(i)
        el.focus()
        return
      }
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (locked || (event.target as HTMLElement).tagName === "INPUT") return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const next = isList ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
    const prev = isList ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
    if (event.key === next || (!isList && event.key === "ArrowDown")) {
      event.preventDefault()
      move(active, 1)
    } else if (event.key === prev || (!isList && event.key === "ArrowUp")) {
      event.preventDefault()
      move(active, -1)
    } else if (event.key === "Home") {
      event.preventDefault()
      move(-1, 1)
    } else if (event.key === "End") {
      event.preventDefault()
      move(items.length, -1)
    } else if (
      shortcuts &&
      /^[1-9]$/.test(event.key) &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      const i = Number(event.key) - 1
      if (i < items.length) {
        event.preventDefault()
        itemRefs.current[i]?.focus()
        activate(i)
      }
    } else if (multi && event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      send()
    }
  }

  /* Loading ------------------------------------------------------------------------------------ */

  if (loading) {
    return (
      <div
        data-slot="quick-replies"
        data-replies-state="loading"
        aria-busy="true"
        className={cn(isList ? "flex flex-col gap-1.5" : "flex flex-wrap gap-2", className)}
        {...props}
      >
        <span className="sr-only">{labels.loading}</span>
        {Array.from({ length: expectedCount }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn(
              "bg-(color:--chatcn-fill) block",
              isList ? "rounded-(--chatcn-radius-md) h-11 w-full" : "h-8 rounded-full",
            )}
            style={isList ? undefined : { width: `${[96, 128, 84, 112][i % 4]}px` }}
          />
        ))}
      </div>
    )
  }

  /* Answered ----------------------------------------------------------------------------------- */

  if (answer) {
    const chosen = list.filter((o) => answer.values.includes(o.value))
    const words = [...chosen.map((o) => o.label), ...(answer.other ? [answer.other] : [])]
    return (
      // biome-ignore lint/a11y/useSemanticElements: a read-only record of the answer, not a form
      <div
        data-slot="quick-replies"
        data-replies-state="answered"
        role="group"
        aria-label={labels.answered(label, words.join(", "))}
        className={cn("flex flex-wrap items-center gap-2", className)}
        {...props}
      >
        {chosen.map((o) => (
          <span
            key={o.value}
            className="text-[0.8125rem]/[1.25rem] bg-(color:--chatcn-fill) text-(color:--chatcn-fg) inline-flex h-8 max-w-full items-center gap-1.5 rounded-full px-3 font-medium"
          >
            <CheckIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
            <span className="truncate">{o.label}</span>
          </span>
        ))}
        {answer.other ? (
          <span className="text-[0.8125rem]/[1.25rem] bg-(color:--chatcn-fill) text-(color:--chatcn-fg) inline-flex h-8 max-w-full items-center gap-1.5 rounded-full px-3">
            <PencilIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
            <span className="truncate">{answer.other}</span>
          </span>
        ) : null}
      </div>
    )
  }

  /* Choosing ----------------------------------------------------------------------------------- */

  const otherField = otherOpen ? (
    <div
      className={cn(
        "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) flex h-9 min-w-0 items-center gap-1 ps-3 pe-1 pointer-coarse:h-11",
        "rounded-full has-[:focus-visible]:shadow-[0_0_0_1.5px_var(--chatcn-accent)]",
        isList ? "w-full" : "w-full sm:w-80",
      )}
    >
      <input
        ref={inputRef}
        value={otherText}
        onChange={(e) => setOtherText(e.target.value)}
        placeholder={otherPlaceholder}
        aria-label={otherLabel}
        enterKeyHint="send"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            setOtherOpen(false)
            setOtherText("")
            requestAnimationFrame(() => otherButtonRef.current?.focus())
          }
          // Never send while an IME is composing.
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            if (multi) send()
            else if (otherValue) submit({ values: [], other: otherValue })
          }
        }}
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) min-w-0 flex-1 bg-transparent outline-none"
      />
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={labels.closeOther(otherLabel)}
        onClick={() => {
          setOtherOpen(false)
          setOtherText("")
          requestAnimationFrame(() => otherButtonRef.current?.focus())
        }}
        className="rounded-full"
      >
        <XIcon />
      </Button>
      {multi ? null : (
        <Button
          size="icon-sm"
          variant="solid"
          aria-label={sendLabel}
          disabled={!otherValue}
          onClick={() => submit({ values: [], other: otherValue })}
          className="rounded-full"
        >
          <ArrowUpIcon />
        </Button>
      )}
    </div>
  ) : null

  return (
    <div
      data-slot="quick-replies"
      data-replies-state="choosing"
      data-layout={layout}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <div
        role="toolbar"
        aria-label={label}
        aria-orientation={isList ? "vertical" : "horizontal"}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        className={cn(isList ? "flex flex-col gap-1.5" : "flex flex-wrap items-center gap-2")}
      >
        {items.map((option, i) => {
          const isOther = option.value === OTHER
          if (isOther && otherOpen && !isList)
            return <React.Fragment key={OTHER}>{otherField}</React.Fragment>
          const selected = isOther ? otherOpen : picked.includes(option.value)
          const blocked = disabled || option.disabled || (multi && full && !selected && !isOther)
          return (
            <button
              key={option.value}
              ref={(el) => {
                itemRefs.current[i] = el
                if (isOther) otherButtonRef.current = el
              }}
              type="button"
              tabIndex={i === active ? 0 : -1}
              disabled={blocked}
              aria-pressed={multi && !isOther ? selected : undefined}
              aria-expanded={isOther ? otherOpen : undefined}
              aria-keyshortcuts={shortcuts && i < 9 ? String(i + 1) : undefined}
              onFocus={() => setActive(i)}
              onClick={() => activate(i)}
              data-selected={selected || undefined}
              style={entered && i < 6 ? { animationDelay: `${i * 35}ms` } : undefined}
              className={cn(
                "group/reply chatcn-focus text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) relative select-none",
                "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
                "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
                "data-[selected]:text-(color:--chatcn-fg) data-[selected]:shadow-[0_0_0_1.5px_var(--chatcn-accent)]",
                "disabled:pointer-events-none disabled:opacity-50",
                entered &&
                  i < 6 &&
                  "motion-safe:animate-[chatcn-rise_200ms_var(--chatcn-ease-out-soft)_backwards]",
                isList
                  ? "rounded-(--chatcn-radius-md) flex min-h-11 w-full items-center gap-3 px-3 py-2 text-start"
                  : "inline-flex h-8 max-w-full items-center gap-2 rounded-full ps-1.5 pe-3 font-medium pointer-coarse:h-11",
                !shortcuts && !isList && "ps-3",
              )}
            >
              {shortcuts && i < 9 ? (
                <Kbd
                  aria-hidden="true"
                  className={cn(
                    "group-data-[selected]/reply:text-(color:--chatcn-fg) shrink-0",
                    !isList && "rounded-full pointer-coarse:hidden",
                  )}
                >
                  {i + 1}
                </Kbd>
              ) : null}
              <span className={cn("flex min-w-0 flex-col", isList && "flex-1 gap-0.5")}>
                <span
                  className={cn(
                    "truncate",
                    isList && "text-(color:--chatcn-fg) font-medium whitespace-normal",
                  )}
                >
                  {option.label}
                  {isOther && !isList ? "…" : null}
                </span>
                {isList && option.description ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">
                    {option.description}
                  </span>
                ) : null}
              </span>
              {multi && !isOther ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-3.5 shrink-0 place-items-center",
                    !isList && !selected && "hidden",
                    isList && "ms-auto",
                  )}
                >
                  <CheckIcon
                    className={cn(
                      "ease-(--chatcn-ease-out) size-3.5 transition-[opacity,scale] duration-150 motion-reduce:transition-none",
                      selected ? "scale-100 opacity-100" : "scale-75 opacity-0",
                    )}
                  />
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
      {isList ? otherField : null}
      {multi ? (
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="solid"
            disabled={disabled || !canSend}
            onClick={send}
            className="pointer-coarse:h-11"
          >
            {sendLabel}
            {picked.length + (otherOpen && otherValue ? 1 : 0) > 0 ? (
              <span className="tabular-nums opacity-70">
                {picked.length + (otherOpen && otherValue ? 1 : 0)}
              </span>
            ) : null}
          </Button>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums">
            {max !== undefined
              ? labels.pickUpTo(max)
              : min > 1
                ? labels.pickAtLeast(min)
                : labels.pickAny}
          </span>
        </div>
      ) : null}
    </div>
  )
}

export default QuickReplies
