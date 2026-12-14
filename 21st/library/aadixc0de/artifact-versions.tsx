"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu } from "@base-ui/react/menu"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-artifact-versions")) {
  const style = document.createElement("style")
  style.id = "chatcn-artifact-versions"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = "\u00a0"

/** "just now", "2 min ago", "3 h ago", "yesterday", then a short date. */
export function formatRelative(time: number, now: number) {
  const s = Math.max(0, Math.round((now - time) / 1000))
  if (s < 45) return "just now"
  const m = Math.round(s / 60)
  if (m < 60) return `${m}${NBSP}min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}${NBSP}h ago`
  if (h < 48) return "yesterday"
  return new Date(time).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

/**
 * Line diff counts between two texts. Exact LCS for normal artifact sizes; above about four
 * million cell comparisons it falls back to a multiset count, which is close and never slow.
 */
export function diffLines(previous: string, next: string): { additions: number; deletions: number } {
  const a = previous.split("\n")
  const b = next.split("\n")
  // Trim the shared head and tail first: most edits touch a small region.
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let endA = a.length - 1
  let endB = b.length - 1
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA--
    endB--
  }
  const x = a.slice(start, endA + 1)
  const y = b.slice(start, endB + 1)
  if (x.length === 0 || y.length === 0) return { additions: y.length, deletions: x.length }

  let common = 0
  if (x.length * y.length <= 4_000_000) {
    let prev = new Uint32Array(y.length + 1)
    let row = new Uint32Array(y.length + 1)
    for (let i = 1; i <= x.length; i++) {
      for (let j = 1; j <= y.length; j++) {
        row[j] =
          x[i - 1] === y[j - 1]
            ? (prev[j - 1] as number) + 1
            : Math.max(prev[j] as number, row[j - 1] as number)
      }
      ;[prev, row] = [row, prev]
    }
    common = prev[y.length] as number
  } else {
    const counts = new Map<string, number>()
    for (const line of x) counts.set(line, (counts.get(line) ?? 0) + 1)
    for (const line of y) {
      const n = counts.get(line) ?? 0
      if (n > 0) {
        common++
        counts.set(line, n - 1)
      }
    }
  }
  return { additions: y.length - common, deletions: x.length - common }
}

const MINUS = "\u2212"

export function DiffStat({
  additions,
  deletions,
  className,
}: {
  additions: number
  deletions: number
  className?: string
}) {
  return (
    <span
      data-slot="artifact-diff-stat"
      className={cn("text-[0.75rem]/[1rem] inline-flex gap-1.5 font-mono tabular-nums", className)}
    >
      <span className="text-(color:--chatcn-fg-muted)">
        <span className="sr-only">{additions} lines added</span>
        <span aria-hidden="true">+{additions}</span>
      </span>
      <span className="text-(color:--chatcn-fg-subtle)">
        <span className="sr-only">{deletions} lines removed</span>
        <span aria-hidden="true">
          {MINUS}
          {deletions}
        </span>
      </span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface ArtifactVersion {
  id: string
  /** Shown in the list. Defaults to `Version 3`. */
  label?: string
  /** When this version was written. Drives "Edited 2 min ago". */
  createdAt?: Date | number | string
  /** Lines added since the previous version. Computed from `content` when omitted. */
  additions?: number
  /** Lines removed since the previous version. Computed from `content` when omitted. */
  deletions?: number
  /** One line on what changed, for example the user request that produced it. */
  summary?: string
  /** Full content of this version. Only used to compute the diff summary. */
  content?: string
}

export interface ArtifactVersionsProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Oldest first. */
  versions: ArtifactVersion[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Show "Edited 2 min ago" and the diff summary next to the switcher. */
  showMeta?: boolean
  disabled?: boolean
}

function toTime(value: ArtifactVersion["createdAt"]) {
  if (value === undefined) return undefined
  const t = value instanceof Date ? value.getTime() : new Date(value).getTime()
  return Number.isNaN(t) ? undefined : t
}

/** Re-renders every 30 seconds so relative times stay true without ticking visibly. */
function useNow(active: boolean, fallback: number) {
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  // Until then times read relative to the newest one, so the first render is stable.
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [active])
  return now ?? fallback
}

function statsFor(versions: ArtifactVersion[], index: number) {
  const version = versions[index]
  if (!version) return undefined
  if (version.additions !== undefined || version.deletions !== undefined) {
    return { additions: version.additions ?? 0, deletions: version.deletions ?? 0 }
  }
  const previous = versions[index - 1]
  if (index === 0) {
    return version.content !== undefined
      ? { additions: version.content.split("\n").length, deletions: 0 }
      : undefined
  }
  if (version.content === undefined || previous?.content === undefined) return undefined
  return diffLines(previous.content, version.content)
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
  ["path", {"d":"m14.75 6-4.23 4.23a2.5 2.5 0 0 0 0 3.54L14.75 18"}],
]

const ChevronLeftIcon: Icon = /* @__PURE__ */ createIcon("chevron-left", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m7.5 9 3.09-3.09a2 2 0 0 1 2.82 0L16.5 9"}],
  ["path", {"d":"m7.5 15 3.09 3.09a2 2 0 0 0 2.82 0L16.5 15"}],
]

const ChevronsUpDownIcon: Icon = /* @__PURE__ */ createIcon("chevrons-up-down", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m9.25 18 4.23-4.23a2.5 2.5 0 0 0 0-3.54L9.25 6"}],
]

const ChevronRightIcon: Icon = /* @__PURE__ */ createIcon("chevron-right", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * ArtifactVersions
 * -----------------------------------------------------------------------------------------------*/

export function ArtifactVersions({
  versions,
  value: valueProp,
  defaultValue,
  onValueChange,
  showMeta = false,
  disabled = false,
  className,
  ...props
}: ArtifactVersionsProps) {
  const [valueState, setValueState] = React.useState(
    () => defaultValue ?? versions.at(-1)?.id ?? "",
  )
  const value = valueProp ?? valueState
  const index = Math.max(
    0,
    versions.findIndex((v) => v.id === value),
  )
  const current = versions[index]
  const latestIndex = versions.length - 1
  const hasTimes = versions.some((v) => v.createdAt !== undefined)
  const newest = Math.max(0, ...versions.map((v) => toTime(v.createdAt) ?? 0))
  const now = useNow(hasTimes, newest)

  // A new version arriving moves an uncontrolled switcher to it, the way a fresh edit should.
  const lastLatest = React.useRef(versions.at(-1)?.id)
  React.useEffect(() => {
    const latest = versions.at(-1)?.id
    if (latest === lastLatest.current) return
    const wasOnLatest = valueState === lastLatest.current
    lastLatest.current = latest
    if (valueProp === undefined && latest && wasOnLatest) setValueState(latest)
  }, [versions, valueProp, valueState])

  const select = (id: string) => {
    if (valueProp === undefined) setValueState(id)
    onValueChange?.(id)
  }

  if (!current) return null
  const time = toTime(current.createdAt)
  const stats = statsFor(versions, index)
  const single = versions.length < 2

  return (
    <div
      data-slot="artifact-versions"
      className={cn("flex min-w-0 items-center gap-2", className)}
      {...props}
    >
      <div className="flex shrink-0 items-center">
        <Button
          size="icon-xs"
          aria-label="Previous version"
          disabled={disabled || index === 0}
          onClick={() => select(versions[index - 1]?.id ?? current.id)}
        >
          <ChevronLeftIcon className="rtl:-scale-x-100" />
        </Button>
        <Menu.Root>
          <Menu.Trigger
            disabled={disabled || single}
            aria-label={`v${index + 1} of ${versions.length}, choose a version`}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] text-(color:--chatcn-fg) inline-flex h-6 items-center gap-1 px-1.5 font-medium whitespace-nowrap tabular-nums select-none",
              "ease-(--chatcn-ease-standard) transition-colors duration-150",
              "hover:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill-hover) disabled:pointer-events-none",
            )}
          >
            {/* The trailing space keeps the computed text "v4 of 4", matching the accessible name. */}
            {`v${index + 1} `}
            {single ? null : (
              <>
                <span className="text-(color:--chatcn-fg-subtle) font-normal @max-[26rem]:hidden">
                  of {versions.length}
                </span>
                <ChevronsUpDownIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3" />
              </>
            )}
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
              <Menu.Popup
                data-slot="artifact-versions-menu"
                className={cn(
                  "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) chatcn-scroll max-h-(--available-height) w-72 overflow-y-auto p-1 outline-none",
                  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale] duration-180",
                  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
                  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
                  "data-[instant]:transition-none motion-reduce:transition-opacity",
                )}
              >
                <Menu.RadioGroup value={current.id} onValueChange={(id: string) => select(id)}>
                  {versions
                    .map((version, i) => ({ version, i }))
                    .reverse()
                    .map(({ version, i }) => {
                      const t = toTime(version.createdAt)
                      const s = statsFor(versions, i)
                      return (
                        <Menu.RadioItem
                          key={version.id}
                          value={version.id}
                          closeOnClick
                          className={cn(
                            "rounded-(--chatcn-radius-md) grid cursor-default grid-cols-[1rem_minmax(0,1fr)_auto] items-start gap-x-2 px-2 py-1.5 outline-none select-none",
                            "data-[highlighted]:bg-(color:--chatcn-fill-hover)",
                          )}
                        >
                          <span className="grid h-5 place-items-center">
                            <Menu.RadioItemIndicator keepMounted={false}>
                              <CheckIcon className="text-(color:--chatcn-fg) size-3.5" />
                            </Menu.RadioItemIndicator>
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex items-baseline gap-1.5 leading-5 font-medium">
                              {version.label ?? `Version ${i + 1}`}
                              {i === latestIndex ? (
                                <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-normal">
                                  Latest
                                </span>
                              ) : null}
                            </span>
                            {version.summary ? (
                              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) truncate">
                                {version.summary}
                              </span>
                            ) : null}
                            {t !== undefined ? (
                              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)">
                                Edited {formatRelative(t, now)}
                              </span>
                            ) : null}
                          </span>
                          {s ? <DiffStat {...s} className="leading-5" /> : <span />}
                        </Menu.RadioItem>
                      )
                    })}
                </Menu.RadioGroup>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
        <Button
          size="icon-xs"
          aria-label="Next version"
          disabled={disabled || index >= latestIndex}
          onClick={() => select(versions[index + 1]?.id ?? current.id)}
        >
          <ChevronRightIcon className="rtl:-scale-x-100" />
        </Button>
      </div>
      {showMeta && (time !== undefined || stats) ? (
        <span
          data-slot="artifact-versions-meta"
          // Inside a narrow @container (the artifact panel), the switcher keeps the room.
          className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-2 truncate @max-[28rem]:hidden"
        >
          {time !== undefined ? (
            <span className="truncate">Edited {formatRelative(time, now)}</span>
          ) : null}
          {stats && index > 0 ? <DiffStat {...stats} /> : null}
        </span>
      ) : null}
    </div>
  )
}

export default ArtifactVersions
