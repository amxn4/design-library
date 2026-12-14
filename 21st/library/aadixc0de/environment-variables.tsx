"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(1 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-bg:oklch(0.145 0 0);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-environment-variables")) {
  const style = document.createElement("style")
  style.id = "chatcn-environment-variables"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface EnvironmentVariable {
  key: string
  /** Undefined or empty means not set. */
  value?: string
  /** Missing required keys raise a warning. */
  required?: boolean
  /** One line on what the key is for. */
  description?: React.ReactNode
  /** Mask the value until revealed. Defaults to true, except for public prefixes like `NEXT_PUBLIC_`. */
  secret?: boolean
}

export interface EnvironmentVariablesProps
  extends Omit<React.ComponentProps<"div">, "children" | "title"> {
  variables: EnvironmentVariable[]
  /** Header label. Default "Environment variables". */
  title?: React.ReactNode
  /** Where the values live, for example `.env.local`. Shown next to the title and in the warning. */
  source?: string
  /** Show the last four characters of masked values, like `••••••••4f2a`. Default false. */
  peek?: boolean
  /** Reveal every value. Controlled. */
  revealed?: boolean
  defaultRevealed?: boolean
  onRevealedChange?: (revealed: boolean) => void
  /** Overrides the missing-keys warning. Pass null to hide it. */
  warning?: React.ReactNode
}

function isMissing(variable: EnvironmentVariable) {
  return variable.value === undefined || variable.value === ""
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const PUBLIC = /^(NEXT_PUBLIC_|VITE_|PUBLIC_|EXPO_PUBLIC_|NUXT_PUBLIC_|REACT_APP_)/

function isSecret(variable: EnvironmentVariable) {
  return variable.secret ?? !PUBLIC.test(variable.key)
}

function quote(value: string) {
  return /[\s#"'$]/.test(value) ? `"${value.replace(/(["\\$])/g, "\\$1")}"` : value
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
  ["path", {"d":"m4 4 16 16"}],
  ["path", {"d":"M14.24 18.25a10.19 10.19 0 0 1-11.47-5.61 1.5 1.5 0 0 1 0-1.28 10.19 10.19 0 0 1 1.7-2.54"}],
  ["path", {"d":"M9.76 5.75a10.19 10.19 0 0 1 11.47 5.61 1.5 1.5 0 0 1 0 1.28 10.19 10.19 0 0 1-1.7 2.54"}],
  ["path", {"d":"M11.36 14.93a3 3 0 0 1-2.29-2.29"}],
  ["path", {"d":"M12.64 9.07a3 3 0 0 1 2.29 2.29"}],
]

const EyeOffIcon: Icon = /* @__PURE__ */ createIcon("eye-off", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M2.77 11.36a10.19 10.19 0 0 1 18.46 0 1.5 1.5 0 0 1 0 1.28 10.19 10.19 0 0 1-18.46 0 1.5 1.5 0 0 1 0-1.28"}],
  ["path", {"d":"M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
]

const EyeIcon: Icon = /* @__PURE__ */ createIcon("eye", iconNode2)

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
}

const iconNode3: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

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

const iconNode5: IconNode = [
  ["path", {"d":"m13.74 4.64 6.95 12.17a2 2 0 0 1-1.74 2.99H5.05a2 2 0 0 1-1.74-2.99l6.95-12.17a2 2 0 0 1 3.48 0"}],
  ["path", {"d":"M12 9.25V13"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const TriangleAlertIcon: Icon = /* @__PURE__ */ createIcon("triangle-alert", iconNode5)

const DOT = "\u2022"

/** Fixed-length mask so the dots never leak the length of the secret. */
function Mask({ value, peek }: { value: string; peek: boolean }) {
  return (
    <>
      <span aria-hidden="true" className="tracking-[0.12em]">
        {DOT.repeat(12)}
      </span>
      {peek && value.length > 8 ? (
        <span className="text-(color:--chatcn-fg-muted)">{value.slice(-4)}</span>
      ) : null}
    </>
  )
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

/* -------------------------------------------------------------------------------------------------
 * Row
 * -----------------------------------------------------------------------------------------------*/

function VariableRow({
  variable,
  revealAll,
  peek,
}: {
  variable: EnvironmentVariable
  revealAll: boolean
  peek: boolean
}) {
  const [revealed, setRevealed] = React.useState(false)
  // A keyboard reveal swaps instantly; a pointer reveal crossfades.
  const [animate, setAnimate] = React.useState(false)
  const missing = isMissing(variable)
  const secret = isSecret(variable) && !missing
  const visible = !secret || revealed || revealAll
  const value = variable.value ?? ""

  React.useEffect(() => {
    if (!revealAll) setRevealed(false)
  }, [revealAll])

  return (
    <li
      data-slot="environment-variable"
      data-missing={missing ? "" : undefined}
      // Narrow lists stack the value under its key, so keys read whole instead of in fragments.
      className="group/row grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-1.5 ps-4 pe-2 @lg/env:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] @lg/env:gap-y-0"
    >
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col">
        <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) flex min-w-0 flex-wrap items-baseline gap-x-2 font-mono font-medium">
          {/* A key is a name, so it never hides: long keys wrap after an underscore
              (NEXT_PUBLIC_STRIPE_ / PUBLISHABLE_KEY), and only mid-word when a part alone is too wide. */}
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {variable.key.split("_").map((part, i, parts) => (
              <React.Fragment key={i}>
                {part}
                {i < parts.length - 1 ? (
                  <>
                    _<wbr />
                  </>
                ) : null}
              </React.Fragment>
            ))}
          </span>
          {variable.required && !missing ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 font-sans font-normal">
              Required
            </span>
          ) : null}
        </span>
        {variable.description ? (
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">
            {variable.description}
          </span>
        ) : null}
      </div>

      <div className="text-[0.8125rem]/[1.25rem] col-start-1 row-start-2 flex min-w-0 items-center font-mono @lg/env:col-start-2 @lg/env:row-start-1">
        {missing ? (
          <span
            className={cn(
              "text-[0.75rem]/[1rem] inline-flex items-center gap-1.5 font-sans",
              variable.required ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            {variable.required ? (
              <TriangleAlertIcon aria-hidden="true" className="size-3.5" />
            ) : null}
            {variable.required ? "Missing" : "Not set"}
          </span>
        ) : (
          <span
            key={visible ? "shown" : "masked"}
            data-masked={visible ? undefined : ""}
            className={cn(
              "min-w-0 truncate",
              visible ? "text-(color:--chatcn-fg-muted) select-all" : "text-(color:--chatcn-fg-subtle) select-none",
              animate && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
            )}
            title={visible ? value : undefined}
          >
            {visible ? value : <Mask value={value} peek={peek} />}
            {visible ? null : <span className="sr-only">Hidden value</span>}
          </span>
        )}
      </div>

      <div className="col-start-2 row-span-2 row-start-1 flex items-center gap-0.5 @lg/env:col-start-3 @lg/env:row-span-1">
        {secret ? (
          <Tooltip content={visible ? "Hide value" : "Reveal value"}>
            <Button
              size="icon-sm"
              aria-label={`${visible ? "Hide" : "Reveal"} ${variable.key}`}
              aria-pressed={visible}
              disabled={revealAll}
              onClick={(event) => {
                setAnimate(event.detail !== 0)
                setRevealed((r) => !r)
              }}
              className="pointer-coarse:size-11"
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </Button>
          </Tooltip>
        ) : (
          <span className="size-7 pointer-coarse:size-11" />
        )}
        {missing ? (
          // Nothing to copy: keep the column, skip the dead button.
          <span className="size-7 pointer-coarse:size-11" />
        ) : (
          <CopyButton
            size="icon-sm"
            label={`Copy ${variable.key}`}
            value={value}
            className="pointer-coarse:size-11"
          />
        )}
      </div>
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * EnvironmentVariables
 * -----------------------------------------------------------------------------------------------*/

export function EnvironmentVariables({
  variables,
  title = "Environment variables",
  source,
  peek = false,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  warning,
  className,
  ...props
}: EnvironmentVariablesProps) {
  const [revealedState, setRevealedState] = React.useState(defaultRevealed)
  const revealAll = revealedProp ?? revealedState
  const setRevealAll = (next: boolean) => {
    if (revealedProp === undefined) setRevealedState(next)
    onRevealedChange?.(next)
  }

  const missing = variables.filter((v) => v.required && isMissing(v))
  const hasSecrets = variables.some((v) => isSecret(v) && !isMissing(v))
  const dotenv = () =>
    variables
      .filter((v) => !isMissing(v))
      .map((v) => `${v.key}=${quote(v.value ?? "")}`)
      .join("\n")

  const shownWarning =
    warning !== undefined
      ? warning
      : missing.length > 0
        ? `${missing.length === 1 ? `${missing[0]?.key} is required but not set` : `${missing.length} required variables are not set`}. Add ${missing.length === 1 ? "it" : "them"} to ${source ?? "your environment"}, then restart the server.`
        : null

  return (
    <div
      data-slot="environment-variables"
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-(color:--chatcn-fg) @container/env overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      <div className="border-(color:--chatcn-border)/70 flex min-h-11 items-center gap-2 border-b py-1.5 ps-4 pe-2">
        {/* Narrow cards put the file and count under the title, so neither is cut to a letter. */}
        <div className="flex min-w-0 flex-1 flex-col @lg/env:flex-row @lg/env:items-baseline @lg/env:gap-2">
          <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{title}</span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-baseline gap-2">
            {source ? (
              <>
                <span className="truncate font-mono">{source}</span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <span className="shrink-0 tabular-nums">
              {variables.length} {variables.length === 1 ? "variable" : "variables"}
            </span>
          </span>
        </div>
        {hasSecrets ? (
          <Button
            size="sm"
            aria-pressed={revealAll}
            onClick={() => setRevealAll(!revealAll)}
            className="pointer-coarse:h-11"
          >
            {revealAll ? <EyeOffIcon /> : <EyeIcon />}
            {revealAll ? "Hide all" : "Reveal all"}
          </Button>
        ) : null}
        {variables.some((v) => !isMissing(v)) ? (
          <CopyButton
            size="icon-sm"
            label="Copy as .env"
            value={dotenv}
            className="pointer-coarse:size-11"
          />
        ) : null}
      </div>

      {shownWarning ? (
        <div
          role="alert"
          className="border-(color:--chatcn-border)/70 text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) flex items-start gap-2.5 border-b px-4 py-3 text-pretty"
        >
          <TriangleAlertIcon
            aria-hidden="true"
            className="text-(color:--chatcn-red) mt-0.5 size-4 shrink-0"
          />
          <p>{shownWarning}</p>
        </div>
      ) : null}

      {variables.length === 0 ? (
        <div className="flex flex-col gap-1 px-4 py-8 text-center">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] font-medium">No variables yet</p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) text-pretty">
            Add keys to {source ?? "a .env file"} and they show up here, masked by default.
          </p>
        </div>
      ) : (
        <ul
          aria-label={typeof title === "string" ? title : "Environment variables"}
          className="divide-(color:--chatcn-border)/60 divide-y py-0.5"
        >
          {variables.map((variable) => (
            <VariableRow key={variable.key} variable={variable} revealAll={revealAll} peek={peek} />
          ))}
        </ul>
      )}
    </div>
  )
}

export default EnvironmentVariables
