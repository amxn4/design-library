"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-api-key-input")) {
  const style = document.createElement("style")
  style.id = "chatcn-api-key-input"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/** A stored key, described without the key itself. Keep the full key on your server. */
export interface ApiKeySaved {
  /** The public prefix, for example `sk-ant-`. */
  prefix?: string
  /** The last four characters. */
  last4: string
  addedAt?: Date | number | string
  lastUsedAt?: Date | number | string
  /** Who added it, for shared workspaces. */
  addedBy?: string
}

/** The public prefix of a key, like `sk-ant-` or `gsk_`. Empty when there is none. */
function keyPrefix(key: string) {
  const match = /^(?:[A-Za-z]{2,5}[-_](?:[A-Za-z]{2,7}\d{0,2}[-_])?(?:v\d[-_])?|AIza)/.exec(key)
  const prefix = match?.[0] ?? ""
  // Never show more than a third of a short key.
  return prefix.length * 3 > key.length ? "" : prefix
}

/** Describe a key without holding it: prefix and last four. */
export function describeKey(key: string): ApiKeySaved {
  const prefix = keyPrefix(key)
  return { ...(prefix ? { prefix } : {}), last4: key.length >= 12 ? key.slice(-4) : "" }
}

/**
 * Pasted text often carries more than the key: a trailing newline, quotes, `Bearer `, or a whole
 * `.env` line. Returns the key and whether anything beyond whitespace was dropped.
 */
export function cleanPastedKey(text: string): { key: string; stripped: boolean } {
  let key = text.trim()
  let stripped = false
  const env = /^(?:export\s+)?[A-Z][A-Z0-9_]*\s*[=:]\s*/.exec(key)
  if (env) {
    key = key.slice(env[0].length)
    stripped = true
  }
  if (/^bearer\s+/i.test(key)) {
    key = key.replace(/^bearer\s+/i, "")
    stripped = true
  }
  const quoted = /^(["'`])(.*)\1$/s.exec(key)
  if (quoted) {
    key = quoted[2] ?? ""
    stripped = true
  }
  return { key: key.replace(/\s+/g, ""), stripped }
}

/** Known key formats. Patterns are loose on length so new key versions keep passing. */
export interface ApiKeyFormat {
  pattern: RegExp
  /** How to fix a key that does not match, for example "Anthropic keys start with sk-ant-." */
  hint: string
  placeholder: string
}

export const apiKeyFormats = {
  anthropic: {
    pattern: /^sk-ant-[A-Za-z0-9_-]{32,}$/,
    hint: "Anthropic keys start with sk-ant-.",
    placeholder: "sk-ant-api03-…",
  },
  openai: {
    pattern: /^sk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{32,}$/,
    hint: "OpenAI keys start with sk- or sk-proj-.",
    placeholder: "sk-proj-…",
  },
  google: {
    pattern: /^AIza[0-9A-Za-z_-]{35}$/,
    hint: "Google AI keys start with AIza and are 39 characters long.",
    placeholder: "AIza…",
  },
  openrouter: {
    pattern: /^sk-or-v1-[a-f0-9]{64}$/,
    hint: "OpenRouter keys start with sk-or-v1-.",
    placeholder: "sk-or-v1-…",
  },
  groq: {
    pattern: /^gsk_[A-Za-z0-9]{32,}$/,
    hint: "Groq keys start with gsk_.",
    placeholder: "gsk_…",
  },
  xai: {
    pattern: /^xai-[A-Za-z0-9]{32,}$/,
    hint: "xAI keys start with xai-.",
    placeholder: "xai-…",
  },
} satisfies Record<string, ApiKeyFormat>

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** What `onValidate` returns: a boolean, or a verdict with a line of detail. */
export type ApiKeyValidation = boolean | { valid: boolean; message?: React.ReactNode }

export interface ApiKeyInputProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue" | "children"> {
  /** Default "API key". */
  label?: React.ReactNode
  /** One line under the label, for example where the key is stored. */
  description?: React.ReactNode
  /** Provider name, used in status copy: "Checking with Anthropic". */
  provider?: string
  /**
   * Provider mark before the label. chatcn bundles no provider logos: pass your own 16 px node
   * (with the provider's permission).
   */
  logo?: React.ReactNode
  /** Trailing slot in the label row, for example a "Create a key" link. */
  action?: React.ReactNode
  /** Format check that runs on blur, paste and save. A key that fails never reaches `onValidate`. */
  pattern?: RegExp
  /** How to fix a key that fails `pattern`. */
  formatHint?: string
  /** Default "Paste your key…". Give an example, like `sk-ant-api03-…`. */
  placeholder?: string
  /** Initial key. Set on the input's value only, never written to an attribute. */
  defaultValue?: string
  /** Called on every change. Keep the key in memory, never in logs or analytics. */
  onValueChange?: (key: string) => void
  /**
   * Live check against the provider, run after a paste, on Enter and before saving. Return a
   * boolean or `{ valid, message }`; throw when the check itself fails. The signal aborts when
   * the key changes.
   */
  onValidate?: (
    key: string,
    context: { signal: AbortSignal },
  ) => ApiKeyValidation | Promise<ApiKeyValidation>
  /** Check pasted keys right away. Default true. */
  validateOnPaste?: boolean
  /** Store the key. Shows Save key when set. Return a promise to show Saving; throw to show the error. */
  onSave?: (key: string) => void | Promise<void>
  /** The stored key. Controlled: pass `null` for none. */
  saved?: ApiKeySaved | null
  /** Uncontrolled initial stored key. */
  defaultSaved?: ApiKeySaved | null
  /** Delete the stored key. Shows Remove when set, behind a confirmation. */
  onRemove?: () => void | Promise<void>
  /** Override the validation display, for checks you run yourself. */
  status?: "validating" | "valid" | "invalid" | "error"
  /** Override the status line under the field. */
  message?: React.ReactNode
  /** Open the remove confirmation on mount. For previews and docs. */
  defaultConfirmingRemove?: boolean
  disabled?: boolean
}

const MIN_CHECKING_MS = 400

/**
 * - `empty`: nothing typed.
 * - `typing`: a key is in the field and has not been checked.
 * - `validating`: `onValidate` is running.
 * - `valid`: the provider accepted it.
 * - `invalid`: wrong format, or the provider rejected it.
 * - `error`: the check itself failed (network, timeout).
 * - `saving`, `saved`, `removing`.
 */
export type ApiKeyState =
  | "empty"
  | "typing"
  | "validating"
  | "valid"
  | "invalid"
  | "error"
  | "saving"
  | "saved"
  | "removing"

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

const statusIcon = "mt-0.5 size-3.5 shrink-0"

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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m8 12.25 1.51 1.51a1.75 1.75 0 0 0 2.48 0l4.26-4.26"}],
]

const CircleCheckIcon: Icon = /* @__PURE__ */ createIcon("circle-check", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const DOT = "•"

/** Fixed-length dots between prefix and last four, so the mask never leaks the key's length. */
function MaskedKey({ hint, className }: { hint: ApiKeySaved; className?: string }) {
  return (
    <span dir="ltr" className={cn("flex min-w-0 items-center font-mono whitespace-pre", className)}>
      {hint.prefix ? <span className="text-(color:--chatcn-fg-muted) shrink-0">{hint.prefix}</span> : null}
      <span aria-hidden="true" className="text-(color:--chatcn-fg-faint) shrink-0 tracking-[0.12em]">
        {DOT.repeat(hint.last4 ? 6 : 12)}
      </span>
      {hint.last4 ? <span className="text-(color:--chatcn-fg) shrink-0">{hint.last4}</span> : null}
    </span>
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
  ["path", {"d":"m4 4 16 16"}],
  ["path", {"d":"M14.24 18.25a10.19 10.19 0 0 1-11.47-5.61 1.5 1.5 0 0 1 0-1.28 10.19 10.19 0 0 1 1.7-2.54"}],
  ["path", {"d":"M9.76 5.75a10.19 10.19 0 0 1 11.47 5.61 1.5 1.5 0 0 1 0 1.28 10.19 10.19 0 0 1-1.7 2.54"}],
  ["path", {"d":"M11.36 14.93a3 3 0 0 1-2.29-2.29"}],
  ["path", {"d":"M12.64 9.07a3 3 0 0 1 2.29 2.29"}],
]

const EyeOffIcon: Icon = /* @__PURE__ */ createIcon("eye-off", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M2.77 11.36a10.19 10.19 0 0 1 18.46 0 1.5 1.5 0 0 1 0 1.28 10.19 10.19 0 0 1-18.46 0 1.5 1.5 0 0 1 0-1.28"}],
  ["path", {"d":"M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
]

const EyeIcon: Icon = /* @__PURE__ */ createIcon("eye", iconNode4)

function ConfirmRemove({
  cancelRef,
  removing,
  provider,
  onCancel,
  onConfirm,
}: {
  cancelRef: React.RefObject<HTMLButtonElement | null>
  removing: boolean
  provider?: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: an inline confirmation, not a form fieldset
    <div
      role="group"
      aria-label="Remove key"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !removing) {
          event.stopPropagation()
          onCancel()
        }
      }}
      className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1.5"
    >
      <span className="flex min-w-0 flex-col">
        <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium">Remove this key?</span>
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">
          Requests{provider ? ` to ${provider}` : ""} stop working until you add a new one.
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        <Button
          ref={cancelRef}
          size="sm"
          disabled={removing}
          onClick={onCancel}
          className="pointer-coarse:h-11"
        >
          Cancel
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={removing}
          onClick={onConfirm}
          className="text-(color:--chatcn-red) min-w-[6.5rem] pointer-coarse:h-11"
        >
          {removing ? <Spinner /> : null}
          Remove key
        </Button>
      </span>
    </div>
  )
}

/** The clock once mounted; null while rendering, which must not read it (Next.js prerender). */
function useMountedNow() {
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => setNow(Date.now()), [])
  return now
}

function toDate(value: Date | number | string) {
  return value instanceof Date ? value : new Date(value)
}

const NBSP = " "

function relativeTime(date: Date, now: number) {
  const s = Math.round((now - date.getTime()) / 1000)
  if (s < 45) return "just now"
  const m = Math.round(s / 60)
  if (m < 60) return `${m}${NBSP}min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}${NBSP}h ago`
  const d = Math.round(h / 24)
  if (d === 1) return "yesterday"
  if (d < 30) return `${d}${NBSP}days ago`
  const sameYear = date.getFullYear() === new Date(now).getFullYear()
  return `on ${date.toLocaleDateString(undefined, { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) })}`
}

function Time({ value, prefix }: { value: Date | number | string; prefix: string }) {
  const now = useMountedNow()
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return null
  return (
    <time dateTime={date.toISOString()} title={date.toLocaleString()}>
      {prefix} {relativeTime(date, now ?? date.getTime())}
    </time>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M10 3h4"}],
  ["path", {"d":"m5.75 9.25.6 9.41A2.5 2.5 0 0 0 8.85 21h6.3a2.5 2.5 0 0 0 2.5-2.34l.6-9.41"}],
  ["path", {"d":"M10 11.5V17"}],
  ["path", {"d":"M14 11.5V17"}],
]

const Trash2Icon: Icon = /* @__PURE__ */ createIcon("trash-2", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * ApiKeyInput
 * -----------------------------------------------------------------------------------------------*/

/**
 * A bring-your-own-key field. The key lives only in the input's value: never in state that
 * renders, never in an attribute, and the input clears once the key is saved. Masked as
 * `sk-ant-••••••a9F2` when not focused, with a reveal toggle, paste cleanup, a format check,
 * an optional live check, and a stored state with a confirmed remove.
 */
export function ApiKeyInput({
  label = "API key",
  description,
  provider,
  logo,
  action,
  pattern,
  formatHint,
  placeholder = "Paste your key…",
  defaultValue,
  onValueChange,
  onValidate,
  validateOnPaste = true,
  onSave,
  saved: savedProp,
  defaultSaved = null,
  onRemove,
  status: statusProp,
  message: messageProp,
  defaultConfirmingRemove = false,
  disabled = false,
  className,
  id: idProp,
  ...props
}: ApiKeyInputProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const inputRef = React.useRef<HTMLInputElement>(null)
  const controller = React.useRef<AbortController | null>(null)

  const [savedState, setSavedState] = React.useState<ApiKeySaved | null>(defaultSaved)
  const saved = savedProp !== undefined ? savedProp : savedState
  const setSaved = (next: ApiKeySaved | null) => {
    if (savedProp === undefined) setSavedState(next)
  }

  // Only a description of the key renders; the key itself stays in the input.
  const [hint, setHint] = React.useState<ApiKeySaved | null>(() =>
    defaultValue ? describeKey(defaultValue) : null,
  )
  const [phase, setPhase] = React.useState<
    "idle" | "validating" | "valid" | "invalid" | "error" | "saving" | "removing"
  >("idle")
  const [detail, setDetail] = React.useState<React.ReactNode>(null)
  const [note, setNote] = React.useState<string | null>(null)
  const [revealed, setRevealed] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [replacing, setReplacing] = React.useState(false)
  const [confirming, setConfirming] = React.useState(defaultConfirmingRemove)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const replaceRef = React.useRef<HTMLButtonElement>(null)

  // Write the initial key straight to the DOM property. React would mirror a `value` or
  // `defaultValue` prop into the `value` attribute, where any script or extension can read it.
  React.useLayoutEffect(() => {
    if (inputRef.current && defaultValue) inputRef.current.value = defaultValue
  }, [])
  React.useEffect(() => () => controller.current?.abort(), [])

  const read = () => inputRef.current?.value ?? ""
  const who = provider ?? "the provider"
  const article = provider && /^[AEIOU]/i.test(provider) ? "an" : "a"
  const formatMessage = `This doesn't look like ${article} ${provider ?? "valid"} key. ${formatHint ?? "Check that you copied the whole key."}`

  const reset = () => {
    controller.current?.abort()
    controller.current = null
    setPhase("idle")
    setDetail(null)
  }

  /** Format first, then the live check. Resolves true when the key can be saved. */
  const check = async (key: string): Promise<boolean> => {
    controller.current?.abort()
    if (!key) {
      setPhase("idle")
      return false
    }
    if (pattern && !pattern.test(key)) {
      setPhase("invalid")
      setDetail(formatMessage)
      return false
    }
    if (!onValidate) {
      setPhase("idle")
      setDetail(null)
      return true
    }
    const ctrl = new AbortController()
    controller.current = ctrl
    setPhase("validating")
    setDetail(null)
    const started = Date.now()
    try {
      const result = await onValidate(key, { signal: ctrl.signal })
      // Loaders that flash read as glitches: hold the check for at least 400 ms.
      const wait = MIN_CHECKING_MS - (Date.now() - started)
      if (wait > 0) await new Promise((r) => window.setTimeout(r, wait))
      if (ctrl.signal.aborted) return false
      const valid = typeof result === "boolean" ? result : result.valid
      const message = typeof result === "boolean" ? undefined : result.message
      setPhase(valid ? "valid" : "invalid")
      setDetail(
        valid
          ? (message ?? null)
          : (message ??
              `${provider ?? "The provider"} rejected this key. Check that it hasn't been revoked, or create a new one.`),
      )
      return valid
    } catch {
      if (ctrl.signal.aborted) return false
      setPhase("error")
      setDetail(`Couldn't reach ${who} to check the key. Check your connection and try again.`)
      return false
    }
  }

  const save = async () => {
    const key = read()
    if (!key || disabled || phase === "validating" || phase === "saving") return
    const ok = phase === "valid" ? true : await check(key)
    if (!ok || !onSave) return
    setPhase("saving")
    try {
      await onSave(key)
      const next: ApiKeySaved = { ...describeKey(key), addedAt: new Date() }
      setSaved(next)
      if (inputRef.current) inputRef.current.value = ""
      setHint(null)
      setRevealed(false)
      setReplacing(false)
      setPhase("idle")
      setDetail(null)
      setNote(null)
      onValueChange?.("")
      // The field unmounts; keep focus on the stored row.
      window.requestAnimationFrame(() => replaceRef.current?.focus())
    } catch {
      setPhase("error")
      setDetail("Couldn't save the key. Try again in a moment.")
    }
  }

  const remove = async () => {
    setPhase("removing")
    try {
      await onRemove?.()
      setSaved(null)
      setConfirming(false)
      setPhase("idle")
      setDetail(null)
      window.requestAnimationFrame(() => inputRef.current?.focus())
    } catch {
      setPhase("idle")
      setConfirming(false)
      setDetail(null)
      setNote("Couldn't remove the key. Try again in a moment.")
    }
  }

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const key = event.target.value
    setHint(key ? describeKey(key) : null)
    setNote(null)
    reset()
    onValueChange?.(key)
  }

  const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const text = event.clipboardData.getData("text")
    if (!text) return
    const replacesAll =
      input.value === "" ||
      (input.selectionStart === 0 && input.selectionEnd === input.value.length)
    if (!replacesAll) return
    event.preventDefault()
    const { key, stripped } = cleanPastedKey(text)
    input.value = key
    setHint(key ? describeKey(key) : null)
    setNote(stripped ? "Kept only the key from the pasted text." : null)
    reset()
    onValueChange?.(key)
    if (validateOnPaste) void check(key)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return
    // biome-ignore lint/suspicious/noExplicitAny: keyCode 229 is the only Safari IME signal
    if (event.nativeEvent.isComposing || (event.nativeEvent as any).keyCode === 229) return
    event.preventDefault()
    if (onSave) void save()
    else void check(read())
  }

  const onBlur = () => {
    setFocused(false)
    const key = read()
    if (key && pattern && !pattern.test(key) && phase === "idle") {
      setPhase("invalid")
      setDetail(formatMessage)
    }
  }

  /* ---- Derived state ---- */

  const showField = !saved || replacing
  const shownPhase = statusProp ?? phase
  const state: ApiKeyState =
    saved && !replacing
      ? phase === "removing"
        ? "removing"
        : "saved"
      : shownPhase === "idle"
        ? hint
          ? "typing"
          : "empty"
        : shownPhase === "removing"
          ? "saved"
          : shownPhase
  const invalid = shownPhase === "invalid" || shownPhase === "error"
  const masked = !revealed && !focused && hint !== null
  const busy = shownPhase === "validating" || shownPhase === "saving"
  const shownMessage = messageProp !== undefined ? messageProp : detail

  const messageId = `${id}-message`
  const descriptionId = `${id}-description`
  const maskId = `${id}-mask`

  let statusLine: React.ReactNode = null
  if (showField && shownPhase === "validating") {
    statusLine = (
      <p className="text-(color:--chatcn-fg-subtle) flex items-start gap-1.5">
        <Spinner className={statusIcon} />
        {shownMessage ?? `Checking with ${who}`}
      </p>
    )
  } else if (showField && shownPhase === "valid") {
    statusLine = (
      <p className="text-(color:--chatcn-fg-muted) flex items-start gap-1.5">
        <CircleCheckIcon
          aria-hidden="true"
          className={cn(
            statusIcon,
            "text-(color:--chatcn-green) motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
          )}
        />
        <span className="min-w-0 text-pretty">
          <span className="text-(color:--chatcn-fg) font-medium">Key works</span>
          {shownMessage ? <span>. {shownMessage}</span> : null}
        </span>
      </p>
    )
  } else if (showField && invalid) {
    statusLine = (
      <p className="text-(color:--chatcn-red) flex items-start gap-1.5">
        <CircleAlertIcon aria-hidden="true" className={statusIcon} />
        <span className="min-w-0 text-pretty">{shownMessage ?? formatMessage}</span>
      </p>
    )
  } else if (shownMessage && shownPhase !== "saving") {
    statusLine = <p className="text-(color:--chatcn-fg-subtle) text-pretty">{shownMessage}</p>
  }

  return (
    <div
      data-slot="api-key-input"
      data-key-state={state}
      aria-busy={busy || state === "removing" || undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <div className="flex min-h-5 items-center gap-2">
        {logo ? (
          <span
            aria-hidden="true"
            className="text-(color:--chatcn-fg) grid size-4 shrink-0 place-items-center [&_svg]:size-4"
          >
            {logo}
          </span>
        ) : null}
        <label
          htmlFor={showField ? id : undefined}
          id={`${id}-label`}
          className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 truncate font-medium"
        >
          {label}
        </label>
        {action ? (
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) ms-auto shrink-0">{action}</span>
        ) : null}
      </div>
      {description ? (
        <p id={descriptionId} className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) -mt-1 text-pretty">
          {description}
        </p>
      ) : null}

      {showField ? (
        <div className="flex min-w-0 items-center gap-2">
          <div
            data-slot="api-key-field"
            data-invalid={invalid ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            className={cn(
              "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) relative flex h-9 min-w-0 flex-1 items-center",
              "ease-(--chatcn-ease-standard) transition-shadow duration-150",
              "focus-within:shadow-(--chatcn-shadow-input-focus)",
              "data-[invalid]:shadow-[0_0_0_1px_var(--chatcn-red)] data-[invalid]:focus-within:shadow-[0_0_0_1px_var(--chatcn-red),0_0_0_4px_var(--chatcn-red-bg)]",
              "data-[disabled]:opacity-50",
              "pointer-coarse:h-11",
              "forced-colors:outline-1 forced-colors:outline-solid",
            )}
          >
            {/* Keys read left to right in every language. */}
            <div dir="ltr" className="relative flex h-full min-w-0 flex-1">
              <input
                ref={inputRef}
                id={id}
                type={revealed ? "text" : "password"}
                disabled={disabled || phase === "saving"}
                placeholder={placeholder}
                aria-invalid={invalid || undefined}
                aria-describedby={
                  [
                    description ? descriptionId : null,
                    statusLine || note ? messageId : null,
                    masked ? maskId : null,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                onChange={onChange}
                onPaste={onPaste}
                onKeyDown={onKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={onBlur}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                // Ask password managers and session replay tools to leave the field alone.
                data-1p-ignore=""
                data-lpignore="true"
                data-bwignore=""
                data-private=""
                className={cn(
                  "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) h-full w-full min-w-0 bg-transparent ps-3 pe-1 font-mono outline-none",
                  "placeholder:text-(color:--chatcn-fg-subtle) placeholder:font-sans",
                  "disabled:cursor-not-allowed",
                  masked && "text-transparent",
                )}
              />
              {masked && hint ? (
                <span
                  aria-hidden="true"
                  className="text-[0.8125rem]/[1.25rem] pointer-events-none absolute inset-y-0 start-3 end-1 flex items-center overflow-hidden"
                >
                  <MaskedKey hint={hint} />
                </span>
              ) : null}
              {masked && hint?.last4 ? (
                <span id={maskId} className="sr-only">
                  Key ending in {hint.last4}
                </span>
              ) : null}
            </div>
            <span className="flex shrink-0 items-center pe-1">
              <Tooltip content={revealed ? "Hide key" : "Show key"}>
                <Button
                  size="icon-sm"
                  aria-label={revealed ? "Hide key" : "Show key"}
                  aria-pressed={revealed}
                  aria-controls={id}
                  disabled={disabled || !hint}
                  onClick={() => setRevealed((r) => !r)}
                  className="rounded-(--chatcn-radius-xs) pointer-coarse:size-9"
                >
                  {revealed ? <EyeOffIcon /> : <EyeIcon />}
                </Button>
              </Tooltip>
            </span>
          </div>
          {replacing ? (
            <Button
              size="lg"
              variant="outline"
              disabled={phase === "saving"}
              onClick={() => {
                if (inputRef.current) inputRef.current.value = ""
                setHint(null)
                setReplacing(false)
                setNote(null)
                reset()
                window.requestAnimationFrame(() => replaceRef.current?.focus())
              }}
              className="pointer-coarse:h-11"
            >
              Cancel
            </Button>
          ) : null}
          {onSave ? (
            <Button
              size="lg"
              variant="solid"
              disabled={disabled || !hint || busy || shownPhase === "invalid"}
              onClick={() => void save()}
              className="min-w-[5.5rem] pointer-coarse:h-11"
            >
              {shownPhase === "saving" ? <Spinner /> : null}
              Save key
            </Button>
          ) : null}
        </div>
      ) : saved ? (
        <div
          data-slot="api-key-saved"
          className={cn(
            "rounded-(--chatcn-radius-md) bg-(color:--chatcn-bg-subtle) shadow-(--chatcn-shadow-border) flex min-h-11 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 py-1.5 ps-3 pe-1.5",
            "forced-colors:outline-1 forced-colors:outline-solid",
          )}
        >
          {confirming ? (
            <ConfirmRemove
              cancelRef={cancelRef}
              removing={phase === "removing"}
              provider={provider}
              onCancel={() => {
                setConfirming(false)
                window.requestAnimationFrame(() => replaceRef.current?.focus())
              }}
              onConfirm={() => void remove()}
            />
          ) : (
            <>
              <span className="flex min-w-0 flex-1 flex-col">
                <MaskedKey hint={saved} className="text-[0.8125rem]/[1.25rem]" />
                <span className="sr-only">
                  {saved.last4 ? `Saved key ending in ${saved.last4}` : "Key saved"}
                </span>
                {saved.addedAt || saved.lastUsedAt ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 flex-wrap gap-x-1.5 tabular-nums">
                    {saved.addedAt ? (
                      <span>
                        <Time value={saved.addedAt} prefix="Added" />
                        {saved.addedBy ? ` by ${saved.addedBy}` : null}
                      </span>
                    ) : null}
                    {saved.addedAt && saved.lastUsedAt ? <span aria-hidden="true">·</span> : null}
                    {saved.lastUsedAt ? <Time value={saved.lastUsedAt} prefix="Last used" /> : null}
                  </span>
                ) : null}
              </span>
              <span className="flex shrink-0 items-center gap-0.5">
                <Button
                  ref={replaceRef}
                  size="sm"
                  disabled={disabled}
                  onClick={() => {
                    setReplacing(true)
                    setNote(null)
                    window.requestAnimationFrame(() => inputRef.current?.focus())
                  }}
                  className="pointer-coarse:h-11"
                >
                  Replace
                </Button>
                {onRemove ? (
                  <Tooltip content="Remove key">
                    <Button
                      size="icon-sm"
                      aria-label="Remove key"
                      disabled={disabled}
                      onClick={() => {
                        setConfirming(true)
                        setNote(null)
                        window.requestAnimationFrame(() => cancelRef.current?.focus())
                      }}
                      className="hover:text-(color:--chatcn-red) pointer-coarse:size-11"
                    >
                      <Trash2Icon />
                    </Button>
                  </Tooltip>
                ) : null}
              </span>
            </>
          )}
        </div>
      ) : null}

      <div
        id={messageId}
        aria-live="polite"
        className="text-[0.8125rem]/[1.25rem] flex flex-col gap-1 empty:hidden"
      >
        {statusLine}
        {note ? <p className="text-(color:--chatcn-fg-subtle) text-pretty">{note}</p> : null}
      </div>
    </div>
  )
}

export default ApiKeyInput
