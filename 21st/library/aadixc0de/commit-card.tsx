"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-card:oklch(1 0 0);--chatcn-diff-add-fg:oklch(0.500 0.130 150);--chatcn-diff-del-fg:oklch(0.540 0.200 27);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-red-border:oklch(0.890 0.055 20);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-card:oklch(0.175 0 0);--chatcn-diff-add-fg:oklch(0.780 0.150 152);--chatcn-diff-del-fg:oklch(0.740 0.160 22);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-red-border:oklch(0.660 0.190 22 / 0.34);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-commit-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-commit-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type CommitCardState = "drafting" | "created" | "pushing" | "pushed" | "failed"

export type DiffFileStatus = "added" | "modified" | "deleted" | "renamed"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** What the list needs from a file. A `DiffFile` from chatcn-diff fits as is. */
interface ChangedFile {
  path: string
  oldPath?: string
  status: DiffFileStatus
  additions: number
  deletions: number
}

export interface CommitCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  state: CommitCardState
  /** A commit, or a pull request opened from the branch. */
  kind?: "commit" | "pull-request"
  /** Subject line, a blank line, then the body. Streams in while `drafting`. */
  message: string
  /** Full or short sha. Shown as seven characters, copied in full. */
  sha?: string
  branch?: string
  /** Target branch of a pull request. */
  baseBranch?: string
  /** Remote name in the pushed label. Defaults to `origin`. */
  remote?: string
  /** Pull request number. */
  number?: number
  files?: ChangedFile[]
  /** Files shown before "Show all". Defaults to 4. */
  maxFiles?: number
  /** Link to the commit or pull request. */
  href?: string
  linkLabel?: string
  errorText?: React.ReactNode
  /** Shows Push on a created commit. */
  onPush?: () => void
  onRetry?: () => void
  /** Extra controls in the footer. */
  actions?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function splitMessage(message: string) {
  const text = message.replace(/^\s+/, "")
  const newline = text.indexOf("\n")
  if (newline === -1) return { subject: text, body: "" }
  return { subject: text.slice(0, newline), body: text.slice(newline + 1).replace(/^\n+/, "") }
}

type DiffLineKind = "context" | "add" | "remove"

/** A piece of a changed line. `changed` pieces are the words that differ from the paired line. */
export interface DiffSegment {
  text: string
  changed: boolean
}

export interface DiffLine {
  kind: DiffLineKind
  text: string
  /** Line number in the old file. Set on context and removed lines. */
  oldNumber?: number
  /** Line number in the new file. Set on context and added lines. */
  newNumber?: number
  /** Word-level highlights, only on removed and added lines that pair up and look alike. */
  segments?: DiffSegment[]
}

export interface DiffHunk {
  /** Stable id from the hunk position, for example `h-40-42`. */
  id: string
  oldStart: number
  oldLines: number
  newStart: number
  newLines: number
  /** The text after the second `@@`, usually the enclosing function. */
  heading?: string
  lines: DiffLine[]
  additions: number
  deletions: number
  /** False while a streamed hunk is still arriving. */
  complete: boolean
}

interface DiffSource {
  old: string[]
  new: string[]
  /** Whether the old text ended with a newline, kept by `applyHunks`. */
  oldEol: boolean
  newEol: boolean
}

export interface DiffFile {
  path: string
  /** Previous path, set on renames. */
  oldPath?: string
  status: DiffFileStatus
  hunks: DiffHunk[]
  additions: number
  deletions: number
  binary?: boolean
  /** Both full versions, when known. Lets a viewer expand collapsed unchanged lines. */
  source?: DiffSource
  /** False while a streamed patch is still writing this file. */
  complete: boolean
}

/** Totals across files, for a review header. */
function diffStats(files: ReadonlyArray<Pick<DiffFile, "additions" | "deletions">>) {
  let additions = 0
  let deletions = 0
  for (const file of files) {
    additions += file.additions
    deletions += file.deletions
  }
  return { files: files.length, additions, deletions }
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
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3.25 5.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M15.25 18.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M6 8.25v13"}],
  ["path", {"d":"M11.5 5.5H15a3 3 0 0 1 3 3v7.25"}],
]

const GitPullRequestIcon: Icon = /* @__PURE__ */ createIcon("git-pull-request", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0"}],
  ["path", {"d":"M2.5 12h6"}],
  ["path", {"d":"M15.5 12h6"}],
]

const GitCommitHorizontalIcon: Icon = /* @__PURE__ */ createIcon("git-commit-horizontal", iconNode4)

/** State glyph. Swaps with the kit's blur crossfade so drafting to pushed reads as one object. */
function CommitGlyph({ state, pr }: { state: CommitCardState; pr: boolean }) {
  let glyph: React.ReactNode
  let tone = "text-(color:--chatcn-fg)"
  if (state === "drafting" || state === "pushing") glyph = <Spinner />
  else if (state === "failed") {
    glyph = <CircleXIcon />
    tone = "text-(color:--chatcn-red)"
  } else if (state === "pushed") glyph = pr ? <GitPullRequestIcon /> : <CheckIcon />
  else glyph = pr ? <GitPullRequestIcon /> : <GitCommitHorizontalIcon />
  return (
    <span className={cn("grid size-4 shrink-0 place-items-center [&_svg]:size-4", tone)}>
      <span
        key={state}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {glyph}
      </span>
    </span>
  )
}

/**
 * The only shimmer in chatcn: a status label such as "Thinking". Static under reduced motion.
 * Pass `active={false}` to settle it into plain subtle text.
 */
function ShimmerText({
  active = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

function label(state: CommitCardState, pr: boolean, remote: string) {
  switch (state) {
    case "drafting":
      return pr ? "Drafting pull request" : "Drafting commit message"
    case "created":
      return pr ? "Pull request opened" : "Committed"
    case "pushing":
      return `Pushing to ${remote}`
    case "pushed":
      return pr ? "Pull request opened" : `Pushed to ${remote}`
    case "failed":
      return pr ? "Could not open the pull request" : "Push failed"
  }
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode5)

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

type StreamingCaretStatus = "streaming" | "waiting" | "done"

interface StreamingCaretProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * `streaming` is solid, `waiting` blinks slowly, `done` removes the caret. Defaults to
   * `streaming`.
   */
  status?: StreamingCaretStatus
  /**
   * Pass the streamed text (or anything that changes with each token). While it keeps changing
   * the caret stays solid; once it holds still for `idleMs` the caret starts to blink.
   */
  activity?: unknown
  /** Quiet time before the caret switches to blinking. Defaults to 600 ms. */
  idleMs?: number
}

/**
 * The signature mark: a small rounded square that means "the model is writing here". It sits on
 * the text baseline at 0.55em, so it scales with whatever text it follows. Solid while tokens flow,
 * a slow 1.2 s blink only while waiting, gone when done. Static under reduced motion.
 */
function StreamingCaret({
  status = "streaming",
  activity,
  idleMs = 600,
  className,
  ...props
}: StreamingCaretProps) {
  const [idle, setIdle] = React.useState(false)
  const tracking = activity !== undefined && status === "streaming"

  React.useEffect(() => {
    if (!tracking) return
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), idleMs)
    return () => window.clearTimeout(id)
  }, [activity, tracking, idleMs])

  if (status === "done") return null
  const blinking = status === "waiting" || (tracking && idle)

  return (
    <span
      aria-hidden="true"
      data-slot="streaming-caret"
      data-caret-state={blinking ? "waiting" : "streaming"}
      className={cn(
        "bg-(color:--chatcn-accent) ms-0.5 inline-block size-[0.55em] translate-y-[0.04em] rounded-[0.12em] align-baseline forced-colors:bg-[CanvasText]",
        blinking &&
          "animate-[chatcn-caret-blink_1.2s_steps(1,end)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M6 2.75V15"}],
  ["path", {"d":"M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 6a9 9 0 0 0-9 9"}],
]

const GitBranchIcon: Icon = /* @__PURE__ */ createIcon("git-branch", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"m12.5 18.5 4.73-4.73a2.5 2.5 0 0 0 0-3.54L12.5 5.5"}],
  ["path", {"d":"M5 12h9"}],
]

const ArrowRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-right", iconNode7)

/** `src/app/page.tsx` to `{ dir: "src/app/", name: "page.tsx" }`. */
function splitPath(path: string) {
  const slash = path.lastIndexOf("/")
  return slash === -1
    ? { dir: "", name: path }
    : { dir: path.slice(0, slash + 1), name: path.slice(slash + 1) }
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

const STATUS_NAME: Record<DiffFileStatus, string> = {
  added: "Added",
  modified: "Modified",
  deleted: "Deleted",
  renamed: "Renamed",
}

const STATUS_LETTER: Record<DiffFileStatus, string> = {
  added: "A",
  modified: "M",
  deleted: "D",
  renamed: "R",
}

/** A, M, D or R in a tinted badge. The letter is the signal; the hue (green, amber, red, blue) backs it up. */
function FileStatusBadge({ status, className }: { status: DiffFileStatus; className?: string }) {
  return (
    <span
      data-slot="file-status"
      data-file-status={status}
      title={STATUS_NAME[status]}
      className={cn(
        "rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] grid size-4 shrink-0 place-items-center font-mono leading-none font-medium",
        // The familiar code review colors: added green, modified amber, deleted red, renamed blue.
        status === "added"
          ? "bg-(color:--chatcn-green-bg) text-(color:--chatcn-diff-add-fg) shadow-[inset_0_0_0_1px_var(--chatcn-green-border)]"
          : status === "deleted"
            ? "bg-(color:--chatcn-red-bg) text-(color:--chatcn-diff-del-fg) shadow-[inset_0_0_0_1px_var(--chatcn-red-border)]"
            : status === "renamed"
              ? "bg-(color:--chatcn-blue-bg) text-(color:--chatcn-blue) shadow-[inset_0_0_0_1px_var(--chatcn-blue-border)]"
              : "bg-(color:--chatcn-amber-bg) text-(color:--chatcn-amber) shadow-[inset_0_0_0_1px_var(--chatcn-amber-border)]",
        className,
      )}
    >
      <span aria-hidden="true">{STATUS_LETTER[status]}</span>
      <span className="sr-only">{STATUS_NAME[status]}</span>
    </span>
  )
}

/**
 * Splits a file name for middle truncation: the head may shrink to an ellipsis, the tail (the end
 * of the stem plus the extension) always stays, so "navigation-provider.tsx" reads "navig…ider.tsx".
 */
function splitName(name: string, keep = 8) {
  if (name.length <= keep + 4) return { head: name, tail: "" }
  return { head: name.slice(0, -keep), tail: name.slice(-keep) }
}

/** A file name that truncates in the middle, so the extension and the end of the stem stay. */
function FileName({ name }: { name: string }) {
  const { head, tail } = splitName(name)
  return (
    <>
      <span className="min-w-0 truncate">{head}</span>
      {tail ? <span className="shrink-0">{tail}</span> : null}
    </>
  )
}

const iconNode8: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"M9.25 17H7a4 4 0 1 1 .26-7.99 5.25 5.25 0 1 1 10.48.5A3.75 3.75 0 0 1 17.5 17h-2.75"}],
  ["path", {"d":"M12 14.5v6.75"}],
  ["path", {"d":"m9 13.5 1.94-1.94a1.5 1.5 0 0 1 2.12 0L15 13.5"}],
]

const CloudUploadIcon: Icon = /* @__PURE__ */ createIcon("cloud-upload", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * CommitCard
 * -----------------------------------------------------------------------------------------------*/

/**
 * A commit or pull request the agent made: the message streams in while drafting, then the short
 * sha, branch, files changed and a link land in place. Push sits in the footer until it is done.
 */
export function CommitCard({
  state,
  kind = "commit",
  message,
  sha,
  branch,
  baseBranch,
  remote = "origin",
  number,
  files,
  maxFiles = 4,
  href,
  linkLabel,
  errorText,
  onPush,
  onRetry,
  actions,
  className,
  ...props
}: CommitCardProps) {
  const pr = kind === "pull-request"
  const drafting = state === "drafting"
  const { subject, body } = splitMessage(message)
  const [showAll, setShowAll] = React.useState(false)
  const totals = files ? diffStats(files) : undefined
  const shownFiles = files ? (showAll ? files : files.slice(0, maxFiles)) : []
  const hidden = files ? files.length - shownFiles.length : 0
  const short = sha?.slice(0, 7)
  const hasFooter =
    !drafting &&
    Boolean(
      href || (onPush && state === "created" && !pr) || (onRetry && state === "failed") || actions,
    )

  return (
    <div
      data-slot="commit-card"
      data-commit-state={state}
      data-kind={kind}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) overflow-hidden",
        className,
      )}
      {...props}
    >
      <div className="flex h-10 items-center gap-2.5 px-3.5">
        <CommitGlyph state={state} pr={pr} />
        <span aria-live="polite" className="min-w-0 flex-1 truncate font-medium">
          {drafting ? (
            <ShimmerText>{label(state, pr, remote)}</ShimmerText>
          ) : (
            <span className={state === "failed" ? "text-(color:--chatcn-red)" : undefined}>
              {label(state, pr, remote)}
            </span>
          )}
        </span>
        {pr && number !== undefined && !drafting ? (
          <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) shrink-0 font-mono tabular-nums">
            #{number}
          </span>
        ) : null}
        {short && !drafting && !pr ? (
          <span className="flex shrink-0 items-center">
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) px-1.5 py-0.5 font-mono tabular-nums">
              {short}
            </span>
            <CopyButton
              size="icon-xs"
              value={sha ?? ""}
              label="Copy commit sha"
              // The 24 px hit area overhangs the inset, so the glyph lines up with the body text.
              className="text-(color:--chatcn-fg-subtle) ms-0.5 -me-1.5"
            />
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 px-3.5 pb-3.5">
        <div className="flex flex-col gap-1">
          <p className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-h-5 font-medium text-balance [overflow-wrap:anywhere]">
            {subject}
            {drafting && !body ? <StreamingCaret activity={message} /> : null}
          </p>
          {body ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty [overflow-wrap:anywhere] whitespace-pre-wrap">
              {body}
              {drafting ? <StreamingCaret activity={message} /> : null}
            </p>
          ) : null}
        </div>

        {branch || totals ? (
          <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex flex-wrap items-center gap-x-3 gap-y-1">
            {branch ? (
              <span className="flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5">
                <GitBranchIcon aria-hidden="true" className="shrink-0" />
                <span className="text-(color:--chatcn-fg-muted) truncate font-mono">{branch}</span>
                {pr && baseBranch ? (
                  <>
                    <ArrowRightIcon aria-label="into" className="shrink-0 rtl:rotate-180" />
                    <span className="text-(color:--chatcn-fg-muted) truncate font-mono">{baseBranch}</span>
                  </>
                ) : null}
              </span>
            ) : null}
            {totals ? (
              <span className="flex items-center gap-1.5 tabular-nums">
                {totals.files} {totals.files === 1 ? "file" : "files"} changed
                <span aria-hidden="true" className="text-(color:--chatcn-diff-add-fg) font-mono font-medium">
                  +{totals.additions}
                </span>
                <span aria-hidden="true" className="text-(color:--chatcn-diff-del-fg) font-mono">
                  -{totals.deletions}
                </span>
                <span className="sr-only">
                  , {totals.additions} added, {totals.deletions} removed
                </span>
              </span>
            ) : null}
          </div>
        ) : null}

        {shownFiles.length > 0 ? (
          <ul data-slot="commit-card-files" className="flex flex-col gap-1">
            {shownFiles.map((file) => {
              const { dir, name } = splitPath(file.path)
              return (
                <li key={file.path} className="text-[0.75rem]/[1rem] flex min-w-0 items-center gap-2">
                  <FileStatusBadge status={file.status} />
                  <span
                    dir="ltr"
                    className="flex min-w-0 flex-1 font-mono [contain:inline-size]"
                    title={file.path}
                  >
                    {/* The folder gives way first; the file name stays whole. */}
                    {dir ? (
                      <span className="text-(color:--chatcn-fg-subtle) min-w-0 truncate">{dir}</span>
                    ) : null}
                    <span className="text-(color:--chatcn-fg) flex max-w-[calc(100%-2ch)] min-w-0 shrink-0">
                      <FileName name={name} />
                    </span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums">
                    <span
                      className={
                        file.additions > 0 ? "text-(color:--chatcn-diff-add-fg)" : "text-(color:--chatcn-fg-subtle)"
                      }
                    >
                      +{file.additions}
                    </span>{" "}
                    <span
                      className={
                        file.deletions > 0 ? "text-(color:--chatcn-diff-del-fg)" : "text-(color:--chatcn-fg-subtle)"
                      }
                    >
                      -{file.deletions}
                    </span>
                  </span>
                </li>
              )
            })}
            {hidden > 0 || showAll ? (
              <li>
                <Button
                  size="xs"
                  className="text-(color:--chatcn-fg-subtle) -ms-2 tabular-nums"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                >
                  {showAll ? "Show fewer" : `Show ${hidden} more`}
                </Button>
              </li>
            ) : null}
          </ul>
        ) : null}

        {state === "failed" && errorText ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg) bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) px-3 py-2.5 font-mono leading-5 [overflow-wrap:anywhere] whitespace-pre-wrap">
            {errorText}
          </p>
        ) : null}
      </div>

      {hasFooter ? (
        // Same 14 px inset as the body, no rule: the buttons are the boundary.
        <div className="flex items-center gap-2 px-3.5 pb-3.5">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "pointer-coarse:h-11",
              )}
            >
              <ExternalLinkIcon />
              {linkLabel ?? (pr ? "View pull request" : "View commit")}
            </a>
          ) : null}
          {actions}
          <span className="flex-1" />
          {state === "failed" && onRetry ? (
            <Button size="sm" variant="outline" className="pointer-coarse:h-11" onClick={onRetry}>
              <RotateCcwIcon />
              Retry
            </Button>
          ) : null}
          {state === "created" && onPush && !pr ? (
            <Button size="sm" variant="solid" className="pointer-coarse:h-11" onClick={onPush}>
              <CloudUploadIcon />
              Push
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default CommitCard
