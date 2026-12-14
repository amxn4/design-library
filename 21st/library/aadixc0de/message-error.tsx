"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(0 0 0 / 0.05);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-200:oklch(1 0 0 / 0.06);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-message-error")) {
  const style = document.createElement("style")
  style.id = "chatcn-message-error"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type MessageErrorKind = "network" | "rate-limit" | "context" | "filtered" | "generic"

export interface MessageErrorProps extends Omit<React.ComponentProps<"div">, "title"> {
  kind?: MessageErrorKind
  /** Override the headline. */
  title?: React.ReactNode
  /** Override the explanation. */
  description?: React.ReactNode
  /** Technical detail (status code, request id), behind a disclosure. */
  details?: string
  /** Epoch ms when sending is allowed again, for `rate-limit`. Drives the countdown. */
  retryAt?: number
  onRetry?: () => void
  onSwitchModel?: () => void
  onNewChat?: () => void
  onEdit?: () => void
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
  ["path", {"d":"M8.99 15.49a4.25 4.25 0 0 1 6.02 0"}],
  ["path", {"d":"M5.99 12.49a8.5 8.5 0 0 1 12.02 0"}],
  ["path", {"d":"M2.98 9.48a12.75 12.75 0 0 1 18.04 0"}],
  ["path", {"d":"M12 18.5h.01"}],
]

const WifiIcon: Icon = /* @__PURE__ */ createIcon("wifi", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M5.5 2.75h13"}],
  ["path", {"d":"M5.5 21.25h13"}],
  ["path", {"d":"M7.25 5.75v.46a2.5 2.5 0 0 0 .73 1.77l8.04 8.04a2.5 2.5 0 0 1 .73 1.77v.46"}],
  ["path", {"d":"M16.75 5.75v.46a2.5 2.5 0 0 1-.73 1.77l-1.9 1.9"}],
  ["path", {"d":"m9.88 14.12-1.9 1.9a2.5 2.5 0 0 0-.73 1.77v.46"}],
]

const HourglassIcon: Icon = /* @__PURE__ */ createIcon("hourglass", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M7 4.5H6a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h1"}],
  ["path", {"d":"M17 4.5h1a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-1"}],
  ["path", {"d":"M8 9h8"}],
  ["path", {"d":"M8 12h8"}],
  ["path", {"d":"M8 15h4.5"}],
]

const ContextWindowIcon: Icon = /* @__PURE__ */ createIcon("context-window", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m13.63 3.31 5.02 1.73A2 2 0 0 1 20 6.93v5.32C20 17 16.5 20 12 21.5 7.5 20 4 17 4 12.25V6.93a2 2 0 0 1 1.35-1.89l5.02-1.73a5 5 0 0 1 3.26 0"}],
  ["path", {"d":"M12 7.75v4.75"}],
  ["path", {"d":"M12 16h.01"}],
]

const ShieldAlertIcon: Icon = /* @__PURE__ */ createIcon("shield-alert", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode5)

const COPY: Record<
  MessageErrorKind,
  { title: string; description: string; icon: React.ReactNode }
> = {
  network: {
    title: "Connection lost",
    description: "The reply stopped before it finished. Check your connection, then retry.",
    icon: <WifiIcon />,
  },
  "rate-limit": {
    title: "Rate limit reached",
    description: "You have sent a lot of messages in a short time.",
    icon: <HourglassIcon />,
  },
  context: {
    title: "This chat is too long",
    description:
      "The conversation no longer fits in the model’s context window. Start a new chat with a summary, or switch to a model with a larger window.",
    icon: <ContextWindowIcon />,
  },
  filtered: {
    title: "Reply withheld",
    description:
      "The content filter stopped this reply. Rephrase the request, or remove the part that may have triggered it.",
    icon: <ShieldAlertIcon />,
  },
  generic: {
    title: "The reply failed",
    description: "The model returned an error. Retry, or switch models if it keeps happening.",
    icon: <CircleAlertIcon />,
  },
}

function useCountdown(until: number | undefined) {
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  // Until then a pending wait is unknown (null), shown as waiting without a number.
  const [now, setNow] = React.useState<number | null>(null)
  const left =
    until === undefined ? 0 : now === null ? null : Math.max(0, Math.ceil((until - now) / 1000))
  React.useEffect(() => {
    setNow(Date.now())
    if (until === undefined || until <= Date.now()) return
    const id = window.setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= until) window.clearInterval(id)
    }, 1000)
    return () => window.clearInterval(id)
  }, [until])
  return left
}

const NBSP = "\u00a0"

function formatWait(seconds: number) {
  if (seconds < 60) return `${seconds}${NBSP}s`
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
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

const iconNode6: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode9)

function ErrorDetails({ details }: { details: string }) {
  return (
    <Collapsible.Root className="contents">
      <Collapsible.Trigger
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) group/details inline-flex h-7 items-center gap-1 px-2",
          "transition-colors duration-150 [&_svg]:size-3.5",
        )}
      >
        Details
        <ChevronDownIcon
          aria-hidden="true"
          className="ease-(--chatcn-ease-out) transition-transform duration-200 group-data-[panel-open]/details:rotate-180 motion-reduce:transition-none"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className="basis-full">
        <pre className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) chatcn-scroll mt-1.5 overflow-x-auto px-3 py-2 font-mono whitespace-pre-wrap">
          {details}
        </pre>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

/**
 * A failed reply, with the fix next to it. Red is reserved for the icon; the copy stays calm and
 * says what to do. Network, rate limit (with a live countdown), context too long, content filter
 * and a generic failure.
 */
export function MessageError({
  kind = "generic",
  title,
  description,
  details,
  retryAt,
  onRetry,
  onSwitchModel,
  onNewChat,
  onEdit,
  className,
  ...props
}: MessageErrorProps) {
  const copy = COPY[kind]
  const wait = useCountdown(kind === "rate-limit" ? retryAt : undefined)
  const waiting = wait === null || wait > 0

  const rateText = waiting
    ? wait === null
      ? "You can send again shortly."
      : `You can send again in ${formatWait(wait)}.`
    : "You can send again now."

  const actions: React.ReactNode[] = []
  if (onRetry && kind !== "context" && kind !== "filtered") {
    actions.push(
      <Button key="retry" size="sm" variant="outline" disabled={waiting} onClick={onRetry}>
        <RotateCcwIcon />
        <span className="tabular-nums">
          {waiting && wait !== null ? `Retry in ${formatWait(wait)}` : "Retry"}
        </span>
      </Button>,
    )
  }
  if (onEdit && kind === "filtered") {
    actions.push(
      <Button key="edit" size="sm" variant="outline" onClick={onEdit}>
        <PencilIcon />
        Edit message
      </Button>,
    )
  }
  if (onNewChat && kind === "context") {
    actions.push(
      <Button key="new" size="sm" variant="outline" onClick={onNewChat}>
        <PlusIcon />
        Start new chat
      </Button>,
    )
  }
  if (onSwitchModel && kind !== "network" && kind !== "filtered") {
    actions.push(
      <Button key="switch" size="sm" onClick={onSwitchModel}>
        Switch model
      </Button>,
    )
  }

  return (
    <div
      role="alert"
      data-slot="message-error"
      data-kind={kind}
      className={cn(
        "rounded-(--chatcn-radius-lg) shadow-(--chatcn-shadow-border) flex w-full max-w-[68ch] flex-col gap-3 p-4",
        className,
      )}
      {...props}
    >
      <div className="flex gap-3">
        <span
          aria-hidden="true"
          className="text-(color:--chatcn-red) mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4"
        >
          {copy.icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">{title ?? copy.title}</p>
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg-muted) text-pretty">
            {description ?? copy.description}
            {kind === "rate-limit" && description === undefined ? (
              <>
                {" "}
                <span className="tabular-nums">{rateText}</span>
              </>
            ) : null}
          </p>
        </div>
      </div>

      {actions.length > 0 || details ? (
        <div className="flex flex-wrap items-center gap-1.5 ps-7">
          {actions}
          {details ? <ErrorDetails details={details} /> : null}
        </div>
      ) : null}
    </div>
  )
}

export default MessageError
