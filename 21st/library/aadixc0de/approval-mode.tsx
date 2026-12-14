"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-approval-mode")) {
  const style = document.createElement("style")
  style.id = "chatcn-approval-mode"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Hard blocks
 * -----------------------------------------------------------------------------------------------*/

export const hardBlocks = [
  "Purchases and payments",
  "Creating accounts",
  "Deleting data permanently",
  "Changing passwords and security settings",
]

export interface HardBlockNoticeProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What the agent was about to do, for example "Place order". */
  action: React.ReactNode
  /** Where, set in mono. */
  target?: React.ReactNode
  /** Why it is blocked. Default: blocked in every approval mode. */
  reason?: React.ReactNode
  onTakeOver?: () => void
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
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"M6.25 14.5V8.25A1.75 1.75 0 0 1 8 6.5a1.75 1.75 0 0 1 1.75 1.75v3.25"}],
  ["path", {"d":"M9.75 11V6a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 13.25 6v5"}],
  ["path", {"d":"M13.25 11V7A1.75 1.75 0 0 1 15 5.25 1.75 1.75 0 0 1 16.75 7v4.5"}],
  ["path", {"d":"M16.75 12v-2a1.75 1.75 0 0 1 1.75-1.75A1.75 1.75 0 0 1 20.25 10v6.75a4.5 4.5 0 0 1-4.5 4.5H10.1a3 3 0 0 1-2.25-1.01l-4.32-4.89a1.25 1.25 0 0 1-.2-1.33l.02-.06a1.25 1.25 0 0 1 1.91-.48l.99.77"}],
]

const HandIcon: Icon = /* @__PURE__ */ createIcon("hand", iconNode2)

/**
 * Inline notice for the moment the agent reaches a hard block inside a run. One line, a lock, and
 * Take over. It reads like a handoff, not an error.
 */
export function HardBlockNotice({
  action,
  target,
  reason = "Blocked in every approval mode. Finish this step yourself and the agent will carry on.",
  onTakeOver,
  className,
  ...props
}: HardBlockNoticeProps) {
  return (
    <div
      role="status"
      data-slot="hard-block-notice"
      className={cn(
        "bg-(color:--chatcn-inset) rounded-(--chatcn-radius-lg) dark:shadow-(--chatcn-shadow-border) flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 py-3 ps-4 pe-3",
        className,
      )}
      {...props}
    >
      <LockIcon aria-hidden="true" className="text-(color:--chatcn-fg-muted) mt-0.5 size-4 shrink-0" />
      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
        <div className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0 truncate font-medium">
          {action}
          {target ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) ms-2 font-mono font-normal">
              {target}
            </span>
          ) : null}
        </div>
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{reason}</p>
      </div>
      {onTakeOver ? (
        <Button
          size="sm"
          variant="outline"
          onClick={onTakeOver}
          className="ms-auto shrink-0 self-center"
        >
          <HandIcon />
          Take over
        </Button>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Modes
 * -----------------------------------------------------------------------------------------------*/

export interface ApprovalModeOption {
  id: string
  label: string
  description: string
  icon?: React.ReactNode
  /** The agent acts without asking. Shows a warning tag and asks once before turning on. */
  risky?: boolean
  /** The warning tag on a risky mode, so it never repeats the label. Default "Unsupervised". */
  riskyTag?: string
  disabled?: boolean
}

const iconNode3: IconNode = [
  ["path", {"d":"m13.63 3.31 5.02 1.73A2 2 0 0 1 20 6.93v5.32C20 17 16.5 20 12 21.5 7.5 20 4 17 4 12.25V6.93a2 2 0 0 1 1.35-1.89l5.02-1.73a5 5 0 0 1 3.26 0"}],
  ["path", {"d":"m8.5 12 1.26 1.26a1.75 1.75 0 0 0 2.48 0l3.51-3.51"}],
]

const ShieldCheckIcon: Icon = /* @__PURE__ */ createIcon("shield-check", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M14.5 2.75 9.19 9.82a1.5 1.5 0 0 0 1.43 2.39l2.76-.42a1.5 1.5 0 0 1 1.43 2.39L9.5 21.25"}],
]

const ZapIcon: Icon = /* @__PURE__ */ createIcon("zap", iconNode4)

/** Manual, Auto and Skip. Pass your own list to `modes` to change the copy or add one. */
export const approvalModes: ApprovalModeOption[] = [
  {
    id: "manual",
    label: "Manual",
    description: "Asks before every click, form and download, and waits for you.",
    icon: <HandIcon />,
  },
  {
    id: "auto",
    label: "Auto",
    description:
      "Reads, scrolls and navigates on its own. Asks before it submits a form, sends a message or downloads a file.",
    icon: <ShieldCheckIcon />,
  },
  {
    id: "skip",
    label: "Skip approvals",
    description: "Acts on every site without asking. For trusted tasks you are watching.",
    icon: <ZapIcon />,
    risky: true,
  },
]

export interface ApprovalModeProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  modes?: ApprovalModeOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Accessible name of the group. Default "Approval mode". */
  label?: string
  /** Turn off the inline confirmation for risky modes. */
  skipConfirm?: boolean
  disabled?: boolean
}

function RiskyConfirm({
  mode,
  onCancel,
  onConfirm,
}: {
  mode: ApprovalModeOption
  onCancel: (from: HTMLElement | null) => void
  onConfirm: () => void
}) {
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => cancelRef.current?.focus({ preventScroll: true }), [])
  const cancel = () => onCancel(cancelRef.current)
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would nest form semantics in a radio group
    <div
      role="group"
      aria-label={`Confirm ${mode.label.toLowerCase()}`}
      data-slot="approval-mode-confirm"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation()
          cancel()
        }
      }}
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 ps-10 pe-2",
        "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-200",
        "starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
      )}
    >
      <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-48 flex-1 text-pretty">
        Every action will run without asking. Hard blocks still apply.
      </p>
      <div className="flex shrink-0 gap-1.5">
        <Button ref={cancelRef} size="sm" onClick={cancel}>
          Cancel
        </Button>
        <Button size="sm" variant="solid" onClick={onConfirm}>
          Skip approvals
        </Button>
      </div>
    </div>
  )
}

/**
 * Manual, Auto or Skip, each with one sentence that says what the agent will do without you.
 * Native radio inputs underneath: arrow keys move, Space selects, and screen readers hear a
 * radio group. A risky mode asks once, inline, before it turns on.
 */
export function ApprovalMode({
  modes = approvalModes,
  value: valueProp,
  defaultValue,
  onValueChange,
  label = "Approval mode",
  skipConfirm = false,
  disabled,
  className,
  ...props
}: ApprovalModeProps) {
  const [valueState, setValueState] = React.useState(defaultValue ?? modes[0]?.id ?? "")
  const value = valueProp ?? valueState
  const [confirming, setConfirming] = React.useState<string>()
  const confirmed = React.useRef(new Set<string>())
  const name = React.useId()

  const commit = (id: string) => {
    if (valueProp === undefined) setValueState(id)
    onValueChange?.(id)
  }

  const choose = (mode: ApprovalModeOption) => {
    if (mode.id === value) return
    if (mode.risky && !skipConfirm && !confirmed.current.has(mode.id)) {
      setConfirming(mode.id)
      return
    }
    setConfirming(undefined)
    commit(mode.id)
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-slot="approval-mode"
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) flex flex-col p-1",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {modes.map((mode) => {
        const checked = mode.id === value
        const pending = confirming === mode.id
        return (
          <div key={mode.id} data-slot="approval-mode-option" className="flex flex-col">
            <label
              data-checked={checked ? "" : undefined}
              data-disabled={disabled || mode.disabled ? "" : undefined}
              className={cn(
                "group/option rounded-(--chatcn-radius-md) relative flex cursor-pointer gap-3 px-3 py-2.5 select-none",
                "ease-(--chatcn-ease-standard) transition-colors duration-150",
                "hover:bg-(color:--chatcn-fill-hover) data-[checked]:bg-(color:--chatcn-fill)",
                "has-[:focus-visible]:outline-(color:--chatcn-accent) has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2",
                "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
              )}
            >
              <input
                type="radio"
                name={name}
                value={mode.id}
                checked={confirming ? pending : checked}
                disabled={disabled || mode.disabled}
                onChange={() => choose(mode)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                  "ease-(--chatcn-ease-out) transition-[box-shadow] duration-150",
                  checked
                    ? "shadow-[inset_0_0_0_5px_var(--chatcn-fg)]"
                    : "shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
                )}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex items-center gap-2 font-medium">
                  {mode.label}
                  {mode.risky ? (
                    <span
                      className={cn(
                        "text-[0.75rem]/[1rem] rounded-(--chatcn-radius-xs) inline-flex h-5 items-center px-1.5 font-medium",
                        checked
                          ? "bg-(color:--chatcn-fg) text-(color:--chatcn-bg)"
                          : "text-(color:--chatcn-fg-subtle) shadow-[inset_0_0_0_1px_var(--chatcn-border)]",
                      )}
                    >
                      {mode.riskyTag ?? "Unsupervised"}
                    </span>
                  ) : null}
                </span>
                <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">
                  {mode.description}
                </span>
              </span>
              {mode.icon ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4",
                    checked ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-faint)",
                  )}
                >
                  {mode.icon}
                </span>
              ) : null}
            </label>

            {pending ? (
              <RiskyConfirm
                mode={mode}
                onCancel={(root) => {
                  setConfirming(undefined)
                  // Back to the mode that is still on, so arrow keys keep working from there.
                  root
                    ?.closest("[data-slot=approval-mode]")
                    ?.querySelector<HTMLInputElement>(`input[value="${value}"]`)
                    ?.focus()
                }}
                onConfirm={() => {
                  confirmed.current.add(mode.id)
                  setConfirming(undefined)
                  commit(mode.id)
                }}
              />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export interface ApprovalHardBlocksProps extends Omit<React.ComponentProps<"div">, "title"> {
  items?: React.ReactNode[]
  title?: React.ReactNode
  description?: React.ReactNode
}

/**
 * Actions that stay blocked in every mode. Calm on purpose: a lock and a plain list on an inset
 * surface, not a red alert. Nothing is wrong; these are simply yours to do.
 */
export function ApprovalHardBlocks({
  items = hardBlocks,
  title = "Always blocked",
  description = "These stay blocked in every mode. The agent stops and hands them to you.",
  className,
  ...props
}: ApprovalHardBlocksProps) {
  return (
    <div
      data-slot="approval-hard-blocks"
      className={cn(
        "bg-(color:--chatcn-inset) rounded-(--chatcn-radius-lg) dark:shadow-(--chatcn-shadow-border) flex gap-3 p-4",
        className,
      )}
      {...props}
    >
      <LockIcon aria-hidden="true" className="text-(color:--chatcn-fg-muted) mt-0.5 size-4 shrink-0" />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">{title}</p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty">{description}</p>
        </div>
        <ul className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              {/* The bullet sits on the first line, so a wrapped item reads as one. */}
              <span aria-hidden="true" className="flex h-5 shrink-0 items-center">
                <span className="bg-(color:--chatcn-fg-faint) size-1 rounded-full" />
              </span>
              <span className="min-w-0 text-pretty">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Grants
 * -----------------------------------------------------------------------------------------------*/

export type ApprovalGrantScope = "once" | "session" | "always"

export interface ApprovalGrant {
  id: string
  kind: "site" | "tool"
  /** Host for sites (`github.com`), tool name for tools (`edit_file`). Set in mono. */
  name: string
  /** Human label for tools, for example "Edit files". */
  label?: React.ReactNode
  scope: ApprovalGrantScope
  /** One quiet line: where and when it was granted. */
  detail?: React.ReactNode
  /** Favicon or tool icon. Defaults to a globe or a wrench. */
  icon?: React.ReactNode
}

export interface ApprovalGrantsProps extends React.ComponentProps<"div"> {
  grants: ApprovalGrant[]
  onRevoke?: (grant: ApprovalGrant) => void
  /** Revoke everything in one go. Shows a Revoke all button when there are two or more grants. */
  onRevokeAll?: () => void
}

const EXIT_MS = 160

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0"}],
  ["path", {"d":"M3 12h2.25"}],
  ["path", {"d":"M10.75 12h2.5"}],
  ["path", {"d":"M18.75 12H21"}],
]

const GlobeIcon: Icon = /* @__PURE__ */ createIcon("globe", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M19.76 6.79a5.25 5.25 0 0 1-7.16 6.88l-6.22 6.21a1.6 1.6 0 0 1-2.26-2.26l6.21-6.22a5.25 5.25 0 0 1 6.88-7.16l-2.42 2.43 2.54 2.54Z"}],
]

const ToolIcon: Icon = /* @__PURE__ */ createIcon("tool", iconNode6)

const SCOPE_LABEL: Record<ApprovalGrantScope, string> = {
  once: "Allowed once",
  session: "This session",
  always: "Always allowed",
}

function GrantRow({
  grant,
  leaving,
  onRevoke,
}: {
  grant: ApprovalGrant
  leaving: boolean
  onRevoke?: (grant: ApprovalGrant, button: HTMLButtonElement) => void
}) {
  return (
    <li
      data-slot="approval-grant"
      data-scope={grant.scope}
      className={cn(
        "ease-(--chatcn-ease-out) grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-160",
        leaving && "grid-rows-[0fr] opacity-0",
        "motion-reduce:transition-opacity",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="rounded-(--chatcn-radius-md) hover:bg-(color:--chatcn-fill-hover) ease-(--chatcn-ease-standard) flex min-h-11 items-center gap-2.5 px-1 py-1.5 transition-colors duration-150">
          {/* The mark sits inline on the name's line, at text size, not in a tile. */}
          <span
            aria-hidden="true"
            className="text-(color:--chatcn-fg-subtle) grid h-5 w-4 shrink-0 place-items-center self-start [&_img]:size-4 [&_svg]:size-4"
          >
            {grant.icon ?? (grant.kind === "site" ? <GlobeIcon /> : <ToolIcon />)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 items-baseline gap-2">
              {grant.label ? <span className="shrink-0 font-medium">{grant.label}</span> : null}
              <span
                className={cn(
                  "truncate font-mono",
                  grant.label
                    ? "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle)"
                    : "text-[0.8125rem]/[1.25rem] font-medium",
                )}
              >
                {grant.name}
              </span>
            </span>
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate">
              <span className={cn(grant.scope === "always" && "text-(color:--chatcn-fg-muted) font-medium")}>
                {SCOPE_LABEL[grant.scope]}
              </span>
              {grant.detail ? (
                <>
                  <span aria-hidden="true"> · </span>
                  {grant.detail}
                </>
              ) : null}
            </span>
          </span>
          {onRevoke ? (
            <Button
              size="xs"
              data-slot="approval-grant-revoke"
              disabled={leaving}
              aria-label={`Revoke ${grant.name}`}
              onClick={(event) => onRevoke(grant, event.currentTarget)}
              className="pointer-coarse:h-9"
            >
              Revoke
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  )
}

/**
 * What the agent may do without asking, per site and per tool, each with its scope and a Revoke
 * button. Revoked rows fold away in 160 ms; the list never jumps.
 */
export function ApprovalGrants({
  grants,
  onRevoke,
  onRevokeAll,
  className,
  ...props
}: ApprovalGrantsProps) {
  const [leaving, setLeaving] = React.useState<Set<string>>(() => new Set())
  const timers = React.useRef<number[]>([])
  React.useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t)
    },
    [],
  )

  const revoke = (grant: ApprovalGrant, button: HTMLButtonElement) => {
    // Keep keyboard focus in the list: move it to the next Revoke button, or the previous one.
    const all = Array.from(
      button
        .closest("[data-slot=approval-grants]")
        ?.querySelectorAll<HTMLButtonElement>(
          "[data-slot=approval-grant-revoke]:not([disabled])",
        ) ?? [],
    )
    const i = all.indexOf(button)
    const nextFocus = all[i + 1] ?? all[i - 1]
    const hadFocus = document.activeElement === button
    setLeaving((prev) => new Set(prev).add(grant.id))
    timers.current.push(
      window.setTimeout(() => {
        if (hadFocus) nextFocus?.focus({ preventScroll: true })
        onRevoke?.(grant)
        setLeaving((prev) => {
          const next = new Set(prev)
          next.delete(grant.id)
          return next
        })
      }, EXIT_MS),
    )
  }

  const sites = grants.filter((g) => g.kind === "site")
  const tools = grants.filter((g) => g.kind === "tool")

  return (
    <div data-slot="approval-grants" className={cn("flex flex-col gap-4", className)} {...props}>
      {grants.length === 0 ? (
        <div className="flex flex-col gap-1 px-1 py-2">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">No saved permissions</p>
          <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) max-w-sm text-pretty">
            When you choose Always allow, the site or tool shows up here so you can take it back.
          </p>
        </div>
      ) : (
        [
          { title: "Sites", items: sites },
          { title: "Tools", items: tools },
        ].map(({ title, items }) =>
          items.length === 0 ? null : (
            <section key={title} className="flex flex-col gap-1">
              <div className="flex h-7 items-center justify-between px-1">
                <h4 className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium">
                  {title}
                  <span className="ms-1.5 font-normal tabular-nums">{items.length}</span>
                </h4>
                {title === "Sites" && onRevokeAll && grants.length > 1 ? (
                  <Button size="xs" onClick={onRevokeAll}>
                    Revoke all
                  </Button>
                ) : null}
              </div>
              <ul className="flex flex-col">
                {items.map((grant) => (
                  <GrantRow
                    key={grant.id}
                    grant={grant}
                    leaving={leaving.has(grant.id)}
                    onRevoke={onRevoke ? revoke : undefined}
                  />
                ))}
              </ul>
            </section>
          ),
        )
      )}
    </div>
  )
}

export default ApprovalMode
