"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover } from "@base-ui/react/popover"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-diff-add-fg:oklch(0.500 0.130 150);--chatcn-diff-del-fg:oklch(0.540 0.200 27);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-diff-add-fg:oklch(0.780 0.150 152);--chatcn-diff-del-fg:oklch(0.740 0.160 22);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-checkpoint")) {
  const style = document.createElement("style")
  style.id = "chatcn-checkpoint"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface CheckpointFile {
  path: string
  /** Lines added since the checkpoint, which rewinding removes. */
  additions?: number
  /** Lines removed since the checkpoint, which rewinding restores. */
  deletions?: number
}

export interface CheckpointProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Defaults to "Checkpoint". */
  label?: React.ReactNode
  /** When it was taken, shown after the label. */
  time?: React.ReactNode
  /** Messages after this point that rewinding removes. */
  messages?: number
  /** Files changed after this point that rewinding reverts. */
  files?: CheckpointFile[]
  /** Called after the user confirms. Return a promise to show progress on the button. */
  onRestore?: () => void | Promise<void>
  /** Disable rewinding, for example while a reply is streaming. */
  disabled?: boolean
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
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
  ["path", {"d":"M12 8v3.14a1.5 1.5 0 0 0 .74 1.29L15 13.75"}],
]

const HistoryIcon: Icon = /* @__PURE__ */ createIcon("history", iconNode)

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
  ["path", {"d":"M6 3.5h12a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8.53a1.5 1.5 0 0 0-.94.33l-2.56 2.05A1.25 1.25 0 0 1 3 18.4V6.5a3 3 0 0 1 3-3"}],
]

const MessageSquareIcon: Icon = /* @__PURE__ */ createIcon("message-square", iconNode2)

const NBSP = "\u00a0"

function plural(n: number, one: string, many: string) {
  return `${n}${NBSP}${n === 1 ? one : many}`
}

const iconNode3: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"m10 12-1.5 1.88a1 1 0 0 0 0 1.24L10 17"}],
  ["path", {"d":"m14 12 1.5 1.88a1 1 0 0 1 0 1.24L14 17"}],
]

const FileCodeIcon: Icon = /* @__PURE__ */ createIcon("file-code", iconNode3)

/**
 * A path that keeps its file name: the folders truncate first, the base name never does, so
 * `src/components/…/billing-form.tsx` still says which file it is.
 */
function FilePath({ path }: { path: string }) {
  const cut = path.lastIndexOf("/") + 1
  const dir = path.slice(0, cut)
  const base = path.slice(cut)
  return (
    <span
      title={path}
      dir="ltr"
      className="text-[0.75rem]/[1rem] flex min-w-0 flex-1 font-mono whitespace-nowrap"
    >
      {dir ? <span className="text-(color:--chatcn-fg-muted) min-w-0 truncate">{dir}</span> : null}
      <span className="min-w-0 shrink-0 truncate">{base}</span>
    </span>
  )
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

/**
 * A restore point in the thread. "Rewind to here" asks first and lists exactly what will be
 * lost: the messages after it and every file change with its line counts.
 */
export function Checkpoint({
  label = "Checkpoint",
  time,
  messages = 0,
  files = [],
  onRestore,
  disabled = false,
  className,
  ...props
}: CheckpointProps) {
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const nothing = messages === 0 && files.length === 0
  const id = React.useId()

  const confirm = async () => {
    try {
      setBusy(true)
      await onRestore?.()
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      data-slot="checkpoint"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) group/checkpoint flex w-full min-w-0 items-center gap-3",
        "before:bg-(color:--chatcn-border) after:bg-(color:--chatcn-border) before:h-px before:w-4 before:shrink-0 after:h-px after:min-w-6 after:flex-1",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
        <HistoryIcon aria-hidden="true" />
        <span className="truncate">{label}</span>
        {time ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{time}</span>
          </>
        ) : null}
      </span>

      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          disabled={disabled}
          render={
            <Button
              size="xs"
              className={cn(
                "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg) data-[popup-open]:bg-(color:--chatcn-fill-hover) data-[popup-open]:text-(color:--chatcn-fg) order-last -me-2",
                "pointer-coarse:h-9",
              )}
            />
          }
        >
          Rewind to here
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner
            side="bottom"
            align="end"
            sideOffset={6}
            className="z-50 outline-none"
          >
            <Popover.Popup
              aria-labelledby={`${id}-title`}
              aria-describedby={`${id}-description`}
              data-slot="checkpoint-confirm"
              className={cn(
                "rounded-(--chatcn-radius-xl) bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-lg) w-80 max-w-[calc(100vw-2rem)] origin-(--transform-origin) p-1.5 outline-none",
                "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-180",
                "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
                "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
                "data-[instant]:transition-none motion-reduce:transition-none",
              )}
            >
              <div className="flex flex-col gap-1 px-2 pt-1.5 pb-2.5">
                <h2 id={`${id}-title`} className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium">
                  Rewind to this checkpoint?
                </h2>
                <p
                  id={`${id}-description`}
                  className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty"
                >
                  {nothing
                    ? "Nothing has changed since this point."
                    : "This can’t be undone. You will lose:"}
                </p>
              </div>

              {nothing ? null : (
                <ul className="rounded-(--chatcn-radius-md) bg-(color:--chatcn-inset) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) chatcn-scroll flex max-h-56 flex-col overflow-y-auto py-1">
                  {messages > 0 ? (
                    <li className="[&_svg]:text-(color:--chatcn-fg-subtle) flex h-8 items-center gap-2 px-2.5 [&_svg]:size-3.5">
                      <MessageSquareIcon aria-hidden="true" />
                      {plural(messages, "message", "messages")} after this point
                    </li>
                  ) : null}
                  {files.map((file) => (
                    <li
                      key={file.path}
                      className="[&_svg]:text-(color:--chatcn-fg-subtle) flex h-8 min-w-0 items-center gap-2 px-2.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
                    >
                      <FileCodeIcon aria-hidden="true" />
                      <FilePath path={file.path} />
                      <span className="text-[0.75rem]/[1rem] shrink-0 font-mono tabular-nums">
                        {file.additions ? (
                          <span className="text-(color:--chatcn-diff-add-fg)">
                            <span className="sr-only">{file.additions} lines added</span>
                            <span aria-hidden="true">+{file.additions}</span>
                          </span>
                        ) : null}
                        {file.additions && file.deletions ? " " : null}
                        {file.deletions ? (
                          <span className="text-(color:--chatcn-diff-del-fg)">
                            <span className="sr-only">{file.deletions} lines removed</span>
                            <span aria-hidden="true">−{file.deletions}</span>
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-center justify-end gap-1.5 px-0.5 pt-2.5 pb-0.5">
                <Popover.Close render={<Button size="sm">Cancel</Button>} />
                <Button
                  size="sm"
                  variant="solid"
                  disabled={busy || nothing}
                  aria-busy={busy || undefined}
                  onClick={() => void confirm()}
                  // Working, not unavailable: the button keeps its ink while the spinner turns.
                  className={cn("relative", busy && "disabled:opacity-100")}
                >
                  {/* The spinner takes the label's place in the same footprint. */}
                  <span className={cn(busy && "invisible")}>Rewind</span>
                  {busy ? (
                    <span className="absolute inset-0 grid place-items-center">
                      <Spinner />
                      <span className="sr-only">Rewinding</span>
                    </span>
                  ) : null}
                </Button>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}

export default Checkpoint
