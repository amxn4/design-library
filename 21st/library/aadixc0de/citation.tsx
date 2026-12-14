"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { PreviewCard } from "@base-ui/react/preview-card"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-citation")) {
  const style = document.createElement("style")
  style.id = "chatcn-citation"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types and helpers
 * -----------------------------------------------------------------------------------------------*/

interface Source {
  /** Stable id, for example the AI SDK `sourceId`. Defaults to the URL. */
  id?: string
  url: string
  title?: string
  snippet?: string
  /** Defaults to the URL host without `www.`. */
  domain?: string
  /** Optional favicon URL. Falls back to a monochrome letter tile when missing or broken. */
  favicon?: string
}

export interface CitationSource extends Source {
  /** The exact passage that supports the claim. Highlighted inside `snippet` when found there. */
  quote?: string
}

export interface CitationProps extends Omit<React.ComponentProps<"a">, "href" | "children"> {
  /** The number shown, matching the position in `Sources`. */
  index: number
  source: CitationSource
  /** `inline` is a small pill on the baseline; `superscript` is a raised number. */
  variant?: "inline" | "superscript"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

function useCoarsePointer() {
  const [coarse, setCoarse] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)")
    const update = () => setCoarse(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return coarse
}

/** Host of a URL without `www.`, or the input when it is not a URL. */
function getSourceDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/* -------------------------------------------------------------------------------------------------
 * SourceTile
 * -----------------------------------------------------------------------------------------------*/

interface SourceTileProps extends React.ComponentProps<"span"> {
  source: Pick<Source, "url" | "domain" | "favicon">
}

/**
 * A favicon slot. Without a favicon it shows the domain's first letter on a gray tile: no brand
 * colors, so a row of sources stays as calm as the text around it.
 */
function SourceTile({ source, className, ...props }: SourceTileProps) {
  const [broken, setBroken] = React.useState(false)
  const domain = source.domain ?? getSourceDomain(source.url)
  const letter =
    domain
      .replace(/^[^a-z0-9]+/i, "")
      .charAt(0)
      .toUpperCase() || "?"
  return (
    <span
      data-slot="source-tile"
      aria-hidden="true"
      className={cn(
        "bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg-muted) rounded-(--chatcn-radius-xs) relative grid size-[1.125rem] shrink-0 place-items-center overflow-hidden",
        "text-[0.75rem]/[1rem] leading-none font-medium select-none",
        className,
      )}
      {...props}
    >
      {source.favicon && !broken ? (
        <img
          src={source.favicon}
          alt=""
          width={18}
          height={18}
          loading="lazy"
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      ) : (
        letter
      )}
    </span>
  )
}

/** Splits the snippet around the quote so the supporting passage can be highlighted. */
function highlight(snippet: string, quote?: string): React.ReactNode {
  if (!quote) return snippet
  const at = snippet.toLowerCase().indexOf(quote.toLowerCase())
  if (at < 0) return snippet
  return (
    <>
      {snippet.slice(0, at)}
      <mark className="bg-(color:--chatcn-fill-active) text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) box-decoration-clone px-0.5 py-px">
        {snippet.slice(at, at + quote.length)}
      </mark>
      {snippet.slice(at + quote.length)}
    </>
  )
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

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
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode)

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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

const iconNode2: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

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

/**
 * An inline numbered source. Hover or focus opens a card with the title, the site and the
 * supporting excerpt highlighted. Pointer opens animate (180 ms from the pill); keyboard focus
 * opens instantly. On touch, the first tap opens the card instead of leaving the page.
 */
export function Citation({
  index,
  source,
  variant = "inline",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  onClick,
  ...props
}: CitationProps) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }
  const coarse = useCoarsePointer()
  const domain = source.domain ?? getSourceDomain(source.url)
  const title = source.title ?? domain

  const trigger = (
    <PreviewCard.Trigger
      href={source.url}
      target="_blank"
      rel="noreferrer"
      delay={200}
      closeDelay={100}
      aria-label={`Source ${index}: ${title}`}
      data-slot="citation"
      data-variant={variant}
      onClick={(event) => {
        onClick?.(event)
        if (coarse && !open) {
          event.preventDefault()
          setOpen(true)
        }
      }}
      className={cn(
        "chatcn-focus relative tabular-nums no-underline select-none",
        "ease-(--chatcn-ease-standard) transition-[color,background-color] duration-150",
        // Extends the hit area to 24 px without changing the line box.
        "after:absolute after:-inset-1 after:content-[''] pointer-coarse:after:-inset-3",
        variant === "inline"
          ? cn(
              "rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) ms-1 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center px-1",
              "text-[0.75rem]/[1rem] relative -top-px align-baseline leading-none font-medium",
              "hover:bg-(color:--chatcn-fill-active) hover:text-(color:--chatcn-fg) data-[popup-open]:bg-(color:--chatcn-fill-active) data-[popup-open]:text-(color:--chatcn-fg)",
            )
          : cn(
              "rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-px px-px leading-none font-medium",
              "hover:text-(color:--chatcn-fg) data-[popup-open]:text-(color:--chatcn-fg)",
            ),
        className,
      )}
      {...props}
    >
      {index}
    </PreviewCard.Trigger>
  )

  return (
    <PreviewCard.Root open={open} onOpenChange={setOpen}>
      {variant === "superscript" ? <sup className="top-[-0.4em]">{trigger}</sup> : trigger}
      <PreviewCard.Portal>
        <PreviewCard.Positioner side="top" sideOffset={6} collisionPadding={8} className="z-50">
          <PreviewCard.Popup
            data-slot="citation-card"
            className={cn(
              "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-md) w-80 max-w-[calc(100vw-1rem)] origin-(--transform-origin) p-3",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-180",
              "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
              // Opened by keyboard focus: no animation.
              "data-[instant]:transition-none motion-reduce:transition-opacity",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <SourceTile source={source} className="size-4" />
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate">
                {domain}
              </span>
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium tabular-nums">
                {index}
              </span>
            </div>
            <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) mt-2 line-clamp-2 font-medium text-balance">
              {title}
            </p>
            {source.snippet ? (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) mt-1 line-clamp-4 text-pretty">
                {highlight(source.snippet, source.quote)}
              </p>
            ) : null}
            <div className="border-(color:--chatcn-border) -mx-1.5 mt-3 -mb-1.5 flex items-center gap-1 border-t pt-1.5">
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "me-auto")}
              >
                <ExternalLinkIcon />
                Open source
              </a>
              <CopyButton value={source.url} label="Copy link" size="icon-xs" />
            </div>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  )
}

export default Citation
