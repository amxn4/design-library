"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-radius-xs:4px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-safety-notice")) {
  const style = document.createElement("style")
  style.id = "chatcn-safety-notice"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/**
 * - `refusal`: the assistant won't do part of a request. Plain prose, the reason, what it can do.
 * - `warning`: something needs a decision before the agent continues, such as a page that tries
 *   to give the agent instructions.
 * - `sensitive`: content is covered until the person chooses to see it.
 * - `disclaimer`: the one quiet line under the composer.
 */
export type SafetyNoticeKind = "refusal" | "warning" | "sensitive" | "disclaimer"

export interface SafetyAlternative {
  label: string
  /** The prompt to send. Defaults to `label`. */
  prompt?: string
}

export interface SafetyNoticeProps extends Omit<React.ComponentProps<"div">, "title" | "content"> {
  kind?: SafetyNoticeKind
  /** One sentence, in the first person for refusals: "I can't write that email as your bank." */
  title?: React.ReactNode
  /** Why, without blame. For `sensitive`, what is covered. */
  children?: React.ReactNode
  /** What the assistant can do instead. Rendered as buttons for `refusal`. */
  alternatives?: SafetyAlternative[]
  onAlternative?: (prompt: string) => void
  /** Actions for `warning`: usually Stop and Continue. */
  actions?: React.ReactNode
  /** A link to the policy or help page, for `refusal` and `warning`. */
  learnMoreHref?: string
  learnMoreLabel?: string
  /** For `sensitive`: the covered content. */
  content?: React.ReactNode
  /** For `sensitive`: controlled reveal. */
  revealed?: boolean
  defaultRevealed?: boolean
  onRevealedChange?: (revealed: boolean) => void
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
  ["path", {"d":"M2.77 11.36a10.19 10.19 0 0 1 18.46 0 1.5 1.5 0 0 1 0 1.28 10.19 10.19 0 0 1-18.46 0 1.5 1.5 0 0 1 0-1.28"}],
  ["path", {"d":"M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
]

const EyeIcon: Icon = /* @__PURE__ */ createIcon("eye", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 11.25v5.25"}],
  ["path", {"d":"M12 7.75h.01"}],
]

const InfoIcon: Icon = /* @__PURE__ */ createIcon("info", iconNode3)

function LearnMore({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-xs) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) inline-flex items-center gap-1 px-1",
        "decoration-(color:--chatcn-border-strong) underline decoration-1 underline-offset-[0.22em] transition-colors duration-150",
      )}
    >
      <InfoIcon aria-hidden="true" className="size-3.5" />
      {label}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m13.63 3.31 5.02 1.73A2 2 0 0 1 20 6.93v5.32C20 17 16.5 20 12 21.5 7.5 20 4 17 4 12.25V6.93a2 2 0 0 1 1.35-1.89l5.02-1.73a5 5 0 0 1 3.26 0"}],
]

const ShieldIcon: Icon = /* @__PURE__ */ createIcon("shield", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * SafetyNotice
 * -----------------------------------------------------------------------------------------------*/

/**
 * Safety messaging that stays calm: no red banners for refusals, no blame, always a next step.
 * A refusal reads as part of the answer. A warning asks for one decision. Sensitive content is
 * covered with a plain description and a Show button. The disclaimer is one muted line.
 */
export function SafetyNotice({
  kind = "refusal",
  title,
  children,
  alternatives = [],
  onAlternative,
  actions,
  learnMoreHref,
  learnMoreLabel = "How this works",
  content,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  className,
  ...props
}: SafetyNoticeProps) {
  const [revealedState, setRevealedState] = React.useState(defaultRevealed)
  const revealed = revealedProp ?? revealedState
  const contentRef = React.useRef<HTMLDivElement>(null)

  if (kind === "disclaimer") {
    return (
      <p
        data-slot="safety-notice"
        data-kind="disclaimer"
        className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-center text-balance", className)}
        {...(props as React.ComponentProps<"p">)}
      >
        {children ?? title ?? "The assistant can make mistakes. Check important details."}
      </p>
    )
  }

  if (kind === "sensitive") {
    if (revealed) {
      return (
        <div
          ref={contentRef}
          tabIndex={-1}
          data-slot="safety-notice"
          data-kind="sensitive"
          data-revealed=""
          className={cn("outline-none", className)}
          {...props}
        >
          {content}
        </div>
      )
    }
    return (
      <div
        data-slot="safety-notice"
        data-kind="sensitive"
        className={cn(
          "bg-(color:--chatcn-bg-subtle) rounded-(--chatcn-radius-lg) flex flex-col items-start gap-3 p-4",
          "forced-colors:outline-1 forced-colors:outline-solid",
          className,
        )}
        {...props}
      >
        <div className="flex items-start gap-3">
          <EyeIcon aria-hidden="true" className="text-(color:--chatcn-fg-muted) mt-0.5 size-4 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium text-pretty">
              {title ?? "This content is hidden"}
            </p>
            {children ? (
              <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{children}</div>
            ) : null}
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="ms-7 pointer-coarse:h-11"
          onClick={() => {
            if (revealedProp === undefined) setRevealedState(true)
            onRevealedChange?.(true)
            window.requestAnimationFrame(() => contentRef.current?.focus({ preventScroll: true }))
          }}
        >
          Show content
        </Button>
      </div>
    )
  }

  if (kind === "warning") {
    return (
      <div
        role="alert"
        data-slot="safety-notice"
        data-kind="warning"
        className={cn(
          "bg-(color:--chatcn-bg-subtle) shadow-(--chatcn-shadow-border) rounded-(--chatcn-radius-lg) flex flex-col gap-3 p-4",
          "forced-colors:outline-1 forced-colors:outline-solid",
          "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0",
          "motion-reduce:starting:translate-y-0",
          className,
        )}
        {...props}
      >
        <div className="flex items-start gap-3">
          <TriangleAlertIcon aria-hidden="true" className="text-(color:--chatcn-fg) mt-0.5 size-4 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium text-pretty">{title}</p>
            {children ? (
              <div className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{children}</div>
            ) : null}
          </div>
        </div>
        {actions || learnMoreHref ? (
          <div className="flex flex-wrap items-center gap-1.5 ps-7">
            {actions}
            {learnMoreHref ? <LearnMore href={learnMoreHref} label={learnMoreLabel} /> : null}
          </div>
        ) : null}
      </div>
    )
  }

  // Refusal: part of the answer, not a system error.
  return (
    <div
      data-slot="safety-notice"
      data-kind="refusal"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    >
      <div className="flex items-start gap-3">
        <ShieldIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mt-1 size-4 shrink-0" />
        <div className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] flex min-w-0 flex-col gap-1.5 leading-6">
          {title ? <p className="text-(color:--chatcn-fg) text-pretty">{title}</p> : null}
          {children ? <div className="text-(color:--chatcn-fg-muted) text-pretty">{children}</div> : null}
        </div>
      </div>
      {alternatives.length > 0 ? (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics to suggestions
        <div role="group" aria-label="What I can do instead" className="flex flex-col gap-1.5 ps-7">
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">What I can do instead</p>
          <div className="flex flex-wrap gap-1.5">
            {alternatives.map((alt) => (
              <Button
                key={alt.label}
                size="sm"
                variant="outline"
                onClick={() => onAlternative?.(alt.prompt ?? alt.label)}
                className="h-auto min-h-7 py-1 text-start whitespace-normal pointer-coarse:min-h-11"
              >
                {alt.label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      {learnMoreHref ? (
        <div className="ps-7">
          <LearnMore href={learnMoreHref} label={learnMoreLabel} />
        </div>
      ) : null}
    </div>
  )
}

export default SafetyNotice
