"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg:oklch(1 0 0);--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-red-border:oklch(0.890 0.055 20);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg:oklch(0.145 0 0);--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-red-border:oklch(0.660 0.190 22 / 0.34);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-package-info")) {
  const style = document.createElement("style")
  style.id = "chatcn-package-info"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type PackageChange = "major" | "minor" | "patch" | "added" | "removed"

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)/

/** Which part of the version moved, read from two semver strings. */
export function semverChange(from?: string, to?: string): PackageChange | undefined {
  if (!from && to) return "added"
  if (from && !to) return "removed"
  const a = SEMVER.exec(from ?? "")
  const b = SEMVER.exec(to ?? "")
  if (!a || !b) return undefined
  if (a[1] !== b[1]) return "major"
  if (a[2] !== b[2]) return "minor"
  return "patch"
}

export interface PackageDependency {
  name: string
  version?: string
  /** For an update, the version it moved from. */
  from?: string
  change: "added" | "removed" | "updated"
}

export type PackageInfoState = "installing" | "installed" | "failed"

export interface PackageInfoLabels {
  installing: string
  failed: string
  retry: string
  dependencies: (n: number) => string
  copy: string
  open: string
  changes: Record<PackageChange, string>
}

export interface PackageInfoProps extends Omit<React.ComponentProps<"div">, "children"> {
  name: string
  /** The version now. Leave out for a removed package. */
  version?: string
  /** The version before, for an upgrade or downgrade. */
  previousVersion?: string
  /** Read from the two versions when left out. */
  change?: PackageChange
  description?: React.ReactNode
  dependencies?: PackageDependency[]
  license?: string
  /** Install size in bytes, gzip. */
  size?: number
  href?: string
  /** The command shown and copied, for example `pnpm add zod@4.1.0`. */
  command?: string
  state?: PackageInfoState
  error?: React.ReactNode
  onRetry?: () => void
  labels?: Partial<PackageInfoLabels>
}

const defaultLabels: PackageInfoLabels = {
  installing: "Installing",
  failed: "Install failed",
  retry: "Retry",
  dependencies: (n) => (n === 1 ? "1 dependency changed" : `${n} dependencies changed`),
  copy: "Copy install command",
  open: "Open on the registry",
  changes: {
    major: "Major, may break",
    minor: "Minor",
    patch: "Patch",
    added: "Added",
    removed: "Removed",
  },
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
  ["path", {"d":"m13 2.68 6.57 3.79a2 2 0 0 1 1 1.73v7.6a2 2 0 0 1-1 1.73L13 21.32a2 2 0 0 1-2 0l-6.57-3.79a2 2 0 0 1-1-1.73V8.2a2 2 0 0 1 1-1.73L11 2.68a2 2 0 0 1 2 0"}],
  ["path", {"d":"M6.25 8.7 11 11.43a2 2 0 0 0 2 0l4.75-2.73"}],
  ["path", {"d":"M12 11.7v6.9"}],
  ["path", {"d":"m7.75 4.6 8.55 4.9"}],
]

const PackageIcon: Icon = /* @__PURE__ */ createIcon("package", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m12.5 18.5 4.73-4.73a2.5 2.5 0 0 0 0-3.54L12.5 5.5"}],
  ["path", {"d":"M5 12h9"}],
]

const ArrowRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-right", iconNode2)

const changeTone: Record<PackageChange, string> = {
  major: "text-(color:--chatcn-amber) bg-(color:--chatcn-amber-bg) shadow-[inset_0_0_0_1px_var(--chatcn-amber-border)]",
  minor: "text-(color:--chatcn-blue) bg-(color:--chatcn-blue-bg) shadow-[inset_0_0_0_1px_var(--chatcn-blue-border)]",
  patch: "text-(color:--chatcn-fg-muted) bg-(color:--chatcn-fill)",
  added: "text-(color:--chatcn-green) bg-(color:--chatcn-green-bg) shadow-[inset_0_0_0_1px_var(--chatcn-green-border)]",
  removed: "text-(color:--chatcn-red) bg-(color:--chatcn-red-bg) shadow-[inset_0_0_0_1px_var(--chatcn-red-border)]",
}

const iconNode3: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode4)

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

const iconNode5: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode6)

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} kB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode7: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode8)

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

/* -------------------------------------------------------------------------------------------------
 * PackageInfo
 * -----------------------------------------------------------------------------------------------*/

/**
 * A package an agent added, upgraded or removed. The version change reads at a glance, from and
 * to, with what kind of change it is in words and color: a major bump says it may break, which is
 * the one thing a reviewer needs to notice. The dependencies it pulled in or dropped sit behind a
 * count, each marked with a plus or minus. While installing it says so; if it fails, the error
 * says why and Retry is right there.
 */
export function PackageInfo({
  name,
  version,
  previousVersion,
  change: changeProp,
  description,
  dependencies = [],
  license,
  size,
  href,
  command,
  state = "installed",
  error,
  onRetry,
  labels: labelsProp,
  className,
  ...props
}: PackageInfoProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const change = changeProp ?? semverChange(previousVersion, version)
  const [open, setOpen] = React.useState(false)
  const listId = React.useId()

  return (
    <div
      data-slot="package-info"
      data-state={state}
      data-change={change}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) w-full overflow-hidden",
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3 p-3.5">
        <span
          aria-hidden="true"
          className="bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) rounded-(--chatcn-radius-md) grid size-8 shrink-0 place-items-center [&_svg]:size-4"
        >
          {state === "installing" ? <Spinner className="size-4" /> : <PackageIcon />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="min-w-0 truncate font-mono font-medium">{name}</span>
            {previousVersion || version ? (
              <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) inline-flex items-center gap-1.5 font-mono tabular-nums">
                {previousVersion ? (
                  <span className={cn(version && "line-through decoration-1 opacity-70")}>
                    {previousVersion}
                  </span>
                ) : null}
                {previousVersion && version ? (
                  <ArrowRightIcon aria-hidden="true" className="size-3 shrink-0 rtl:-scale-x-100" />
                ) : null}
                {version ? <span className="text-(color:--chatcn-fg)">{version}</span> : null}
              </span>
            ) : null}
            {change && state !== "failed" ? (
              <span
                className={cn(
                  "text-[0.75rem]/[1rem] rounded-(--chatcn-radius-sm) px-1.5 py-px font-medium whitespace-nowrap",
                  changeTone[change],
                )}
              >
                {labels.changes[change]}
              </span>
            ) : null}
          </div>
          {state === "installing" ? (
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle)">{labels.installing}</span>
          ) : description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{description}</p>
          ) : null}
        </div>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${labels.open}: ${name}`}
            className="chatcn-focus rounded-(--chatcn-radius-md) text-(color:--chatcn-fg-subtle) [@media(hover:hover)]:hover:bg-(color:--chatcn-fill-hover) [@media(hover:hover)]:hover:text-(color:--chatcn-fg) grid size-8 shrink-0 place-items-center pointer-coarse:size-11"
          >
            <ExternalLinkIcon aria-hidden="true" className="size-4" />
          </a>
        ) : null}
      </div>

      {state === "failed" ? (
        <div className="border-(color:--chatcn-border) flex items-start gap-2.5 border-t px-3.5 py-3">
          <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red) mt-0.5 size-4 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-red) font-medium">{labels.failed}</span>
            {error ? (
              <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{error}</p>
            ) : null}
          </div>
          {onRetry ? (
            <Button size="sm" variant="outline" onClick={onRetry} className="shrink-0">
              <RotateCcwIcon />
              {labels.retry}
            </Button>
          ) : null}
        </div>
      ) : null}

      {dependencies.length > 0 && state !== "failed" ? (
        <div className="border-(color:--chatcn-border) border-t">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((o) => !o)}
            className="chatcn-focus text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) [@media(hover:hover)]:hover:text-(color:--chatcn-fg) flex h-9 w-full items-center gap-2 px-3.5 text-start"
          >
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "size-3.5 shrink-0 transition-transform duration-150",
                !open && "-rotate-90 rtl:rotate-90",
              )}
            />
            {labels.dependencies(dependencies.length)}
          </button>
          {open ? (
            <ul
              id={listId}
              className="text-[0.8125rem]/[1.25rem] flex flex-col gap-1 px-3.5 ps-9 pb-3 font-mono motion-safe:animate-[chatcn-enter_180ms_var(--chatcn-ease-out)]"
            >
              {dependencies.map((d) => (
                <li key={d.name} className="flex min-w-0 items-baseline gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "w-3 shrink-0 text-center",
                      d.change === "added"
                        ? "text-(color:--chatcn-green)"
                        : d.change === "removed"
                          ? "text-(color:--chatcn-red)"
                          : "text-(color:--chatcn-fg-subtle)",
                    )}
                  >
                    {d.change === "added" ? "+" : d.change === "removed" ? "-" : "~"}
                  </span>
                  <span className="sr-only">{d.change}</span>
                  <span className="text-(color:--chatcn-fg) min-w-0 truncate">{d.name}</span>
                  <span className="text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
                    {d.from ? `${d.from} to ` : ""}
                    {d.version}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {command || license || size !== undefined ? (
        <div className="border-(color:--chatcn-border) bg-(color:--chatcn-bg-subtle) flex min-h-10 items-center gap-3 border-t ps-3.5 pe-1.5">
          {command ? (
            <code className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) min-w-0 flex-1 truncate font-mono">
              {command}
            </code>
          ) : (
            <span className="flex-1" />
          )}
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-2 tabular-nums">
            {license ? <span>{license}</span> : null}
            {license && size !== undefined ? <span aria-hidden="true">·</span> : null}
            {size !== undefined ? <span>{formatSize(size)} gzip</span> : null}
          </span>
          {command ? <CopyButton value={command} label={labels.copy} /> : null}
        </div>
      ) : null}
    </div>
  )
}

export default PackageInfo
