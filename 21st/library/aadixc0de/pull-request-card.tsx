"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(1 0 0);--chatcn-diff-add-fg:oklch(0.500 0.130 150);--chatcn-diff-del-fg:oklch(0.540 0.200 27);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.530 0.190 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-red-border:oklch(0.890 0.055 20);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-border:var(--chatcn-gray-400);--chatcn-card:oklch(0.175 0 0);--chatcn-diff-add-fg:oklch(0.780 0.150 152);--chatcn-diff-del-fg:oklch(0.740 0.160 22);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.740 0.140 305);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-red-border:oklch(0.660 0.190 22 / 0.34);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-pull-request-card")) {
  const style = document.createElement("style")
  style.id = "chatcn-pull-request-card"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type PullRequestCheckStatus = "passed" | "failed" | "running" | "pending" | "skipped"

export interface PullRequestCheck {
  /** Check name as the CI reports it, for example `ci / test (node 22)`. */
  name: string
  status: PullRequestCheckStatus
  /** Short result line, for example "3 tests failed". */
  description?: React.ReactNode
  /** Run time in ms, shown once the check finishes. */
  durationMs?: number
  /** Link to the check run. */
  href?: string
  /** Required checks gate Merge. Defaults to `true`. */
  required?: boolean
}

export function summarizeChecks(checks: ReadonlyArray<PullRequestCheck>) {
  let passed = 0
  let failed = 0
  let running = 0
  let pending = 0
  let skipped = 0
  let requiredFailed = 0
  let requiredWaiting = 0
  for (const check of checks) {
    const required = check.required !== false
    if (check.status === "passed") passed++
    else if (check.status === "failed") {
      failed++
      if (required) requiredFailed++
    } else if (check.status === "running") {
      running++
      if (required) requiredWaiting++
    } else if (check.status === "pending") {
      pending++
      if (required) requiredWaiting++
    } else skipped++
  }
  return { passed, failed, running, pending, skipped, requiredFailed, requiredWaiting }
}

const CHECK_ORDER: Record<PullRequestCheckStatus, number> = {
  failed: 0,
  running: 1,
  pending: 2,
  passed: 3,
  skipped: 4,
}

/** Failing checks first, then running, pending, passed and skipped. Stable inside a group. */
export function sortChecks(checks: ReadonlyArray<PullRequestCheck>) {
  return checks
    .map((check, index) => ({ check, index }))
    .sort((a, b) => CHECK_ORDER[a.check.status] - CHECK_ORDER[b.check.status] || a.index - b.index)
    .map((entry) => entry.check)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type PullRequestStatus = "open" | "draft" | "merged" | "closed"

export interface PullRequestAuthor {
  name: string
  /** `agent` adds a quiet Agent label next to the name. */
  kind?: "agent" | "person"
  /** An avatar or provider mark, drawn at 16 px. */
  avatar?: React.ReactNode
}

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

export type PullRequestReviewState = "approved" | "changes-requested" | "review-required" | "commented"

export interface PullRequestReview {
  state: PullRequestReviewState
  /** Who approved, requested changes, or is requested to review. */
  reviewers?: string[]
}

export type PullRequestMergeable = "ready" | "conflicts" | "blocked" | "unknown"

export interface PullRequestCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode
  number: number
  status: PullRequestStatus
  /** `owner/name`. */
  repo?: string
  /** Head branch. */
  branch?: string
  /** Base branch. Defaults to `main`. */
  baseBranch?: string
  author?: PullRequestAuthor
  /** Extra text in the meta line, for example "opened 4 min ago". */
  meta?: React.ReactNode
  /** Changed files. Shows the totals with the five-cell bar and an expandable file list. */
  files?: ChangedFile[]
  /** Totals when you do not have the file list. Ignored when `files` is set. */
  stats?: { files: number; additions: number; deletions: number }
  checks?: PullRequestCheck[]
  review?: PullRequestReview
  /** What the host reports about the merge. Defaults to `ready` for open pull requests. */
  mergeable?: PullRequestMergeable
  /** Words for `mergeable="blocked"` or `canMerge={false}`. Say how to unblock it. */
  blockedReason?: React.ReactNode
  /** Overrides the merge gate. `true` allows Merge even with pending checks or no review. */
  canMerge?: boolean
  /** The merge request is in flight. */
  merging?: boolean
  /** Why the last merge attempt failed. Shows Retry. */
  mergeError?: React.ReactNode
  /** Label on the merge button. Defaults to "Merge". */
  mergeLabel?: string
  /** Who merged and into what, shown on a merged pull request. Defaults to the base branch. */
  mergedBy?: string
  onMerge?: () => void
  /** Shows "Ready for review" on a draft. */
  onReadyForReview?: () => void
  /** Called when a file in the expanded list is chosen. */
  onFileSelect?: (path: string) => void
  /** Link to the pull request. */
  href?: string
  /** Checks list open state. Opens by itself when a check fails. */
  checksOpen?: boolean
  defaultChecksOpen?: boolean
  onChecksOpenChange?: (open: boolean) => void
  /** Static skeleton while the pull request loads. */
  loading?: boolean
  /** `card` draws its own surface, `plain` sits inside yours, `compact` is one line for chat lists. */
  variant?: "card" | "plain" | "compact"
  /** Extra controls at the start of the footer. */
  actions?: React.ReactNode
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

type ChecksSummary = ReturnType<typeof summarizeChecks>

interface MergeGate {
  allowed: boolean
  /** Why Merge is not available, in words. */
  reason?: React.ReactNode
  tone: "ready" | "blocked" | "conflict"
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** "Ines", "Ines and Tomas", "Ines, Tomas and 2 others". */
function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? ""
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]}`
  return `${names[0]}, ${names[1]} and ${names.length - 2} others`
}

/** Decides whether Merge is offered, and if not, the one sentence that says why. */
export function mergeGate(props: {
  status: PullRequestStatus
  baseBranch: string
  mergeable?: PullRequestMergeable
  blockedReason?: React.ReactNode
  canMerge?: boolean
  checks: ChecksSummary
  review?: PullRequestReview
}): MergeGate {
  const { status, baseBranch, mergeable, blockedReason, canMerge, checks, review } = props
  if (status === "draft")
    return {
      allowed: false,
      tone: "blocked",
      reason: "This is a draft. Mark it ready for review before merging.",
    }
  if (status !== "open") return { allowed: false, tone: "blocked" }
  if (mergeable === "conflicts")
    return {
      allowed: false,
      tone: "conflict",
      reason: `This branch has conflicts with ${baseBranch}. Resolve them, then merge.`,
    }
  if (canMerge === true) return { allowed: true, tone: "ready" }
  if (mergeable === "blocked" || canMerge === false)
    return {
      allowed: false,
      tone: "blocked",
      reason: blockedReason ?? "Branch protection blocks merging. Ask a maintainer to merge.",
    }
  if (checks.requiredFailed > 0)
    return {
      allowed: false,
      tone: "conflict",
      reason: `${plural(checks.requiredFailed, "required check")} ${
        checks.requiredFailed === 1 ? "is" : "are"
      } failing. Fix or rerun ${checks.requiredFailed === 1 ? "it" : "them"} to merge.`,
    }
  if (checks.requiredWaiting > 0)
    return {
      allowed: false,
      tone: "blocked",
      reason: `Waiting for ${plural(checks.requiredWaiting, "required check")} to finish.`,
    }
  if (review?.state === "changes-requested")
    return {
      allowed: false,
      tone: "blocked",
      reason: review.reviewers?.length
        ? `${joinNames(review.reviewers)} requested changes. Address the review to merge.`
        : "Changes were requested. Address the review to merge.",
    }
  if (review?.state === "review-required")
    return { allowed: false, tone: "blocked", reason: "An approving review is required to merge." }
  return { allowed: true, tone: "ready" }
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
  ["path", {"d":"M3.25 5.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M15.25 18.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M6 8.25v13"}],
  ["path", {"d":"M11.5 5.5H15a3 3 0 0 1 3 3v7.25"}],
]

const GitPullRequestIcon: Icon = /* @__PURE__ */ createIcon("git-pull-request", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3.25 5.5a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M15.25 18a2.75 2.75 0 1 0 5.5 0 2.75 2.75 0 1 0-5.5 0"}],
  ["path", {"d":"M6 8.25v13"}],
  ["path", {"d":"M6 9a9 9 0 0 0 9 9"}],
]

const GitMergeIcon: Icon = /* @__PURE__ */ createIcon("git-merge", iconNode2)

/* -------------------------------------------------------------------------------------------------
 * Small parts
 * -----------------------------------------------------------------------------------------------*/

const STATUS: Record<
  PullRequestStatus,
  { label: string; tone: string; icon: React.ComponentType<{ className?: string }> }
> = {
  open: { label: "Open", tone: "text-(color:--chatcn-green)", icon: GitPullRequestIcon },
  // No dedicated draft or closed pull request glyphs in the set yet: the word carries the state.
  draft: { label: "Draft", tone: "text-(color:--chatcn-fg-subtle)", icon: GitPullRequestIcon },
  merged: { label: "Merged", tone: "text-(color:--chatcn-purple)", icon: GitMergeIcon },
  closed: { label: "Closed", tone: "text-(color:--chatcn-red)", icon: GitPullRequestIcon },
}

/* -------------------------------------------------------------------------------------------------
 * Skeleton
 * -----------------------------------------------------------------------------------------------*/

function Bar({ className }: { className: string }) {
  return <span className={cn("bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) block", className)} />
}

function PullRequestSkeleton({ compact }: { compact?: boolean }) {
  if (compact)
    return (
      <span className="flex h-full w-full items-center gap-2.5">
        <Bar className="size-4 rounded-full" />
        <Bar className="h-2.5 w-2/5" />
        <span className="flex-1" />
        <Bar className="h-2.5 w-16" />
      </span>
    )
  return (
    <div role="status" aria-busy="true" aria-label="Loading pull request">
      <div className="flex gap-2.5 px-3.5 pt-3.5 pb-3">
        <Bar className="mt-0.5 size-4 rounded-full" />
        <div className="flex flex-1 flex-col gap-2.5 pt-1">
          <Bar className="h-3 w-3/5" />
          <Bar className="h-2.5 w-2/5" />
        </div>
      </div>
      <div className="border-(color:--chatcn-border) flex flex-col border-t">
        {["w-1/3", "w-1/4", "w-2/5"].map((w) => (
          <div
            key={w}
            className="border-(color:--chatcn-border) flex h-10 items-center gap-2.5 border-b px-3.5 last:border-b-0"
          >
            <Bar className="size-4 rounded-full" />
            <Bar className={cn("h-2.5", w)} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Status glyph. Swaps with the kit's blur crossfade, so open to merged reads as one object. */
function PullRequestGlyph({ status }: { status: PullRequestStatus }) {
  const { icon: Icon, tone } = STATUS[status]
  return (
    <span
      data-slot="pull-request-glyph"
      className={cn("grid size-4 shrink-0 place-items-center [&_svg]:size-4", tone)}
    >
      <span
        key={status}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        <Icon aria-hidden="true" />
      </span>
    </span>
  )
}

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode3)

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

const iconNode4: IconNode = [
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m8 12.25 1.51 1.51a1.75 1.75 0 0 0 2.48 0l4.26-4.26"}],
]

const CircleCheckIcon: Icon = /* @__PURE__ */ createIcon("circle-check", iconNode5)

/** Mini check counts for the compact row: glyph plus number for each non-zero group. */
function CheckCounts({ summary }: { summary: ChecksSummary }) {
  const waiting = summary.running + summary.pending
  const items: Array<[string, number, React.ReactNode]> = [
    ["failing", summary.failed, <CircleXIcon key="f" className="text-(color:--chatcn-red)" />],
    [
      "pending",
      waiting,
      summary.running ? (
        <Spinner key="r" className="text-(color:--chatcn-blue) size-3.5" />
      ) : (
        <CircleDashedIcon key="p" className="text-(color:--chatcn-fg-subtle)" />
      ),
    ],
    ["passing", summary.passed, <CircleCheckIcon key="ok" className="text-(color:--chatcn-green)" />],
  ]
  const trouble = summary.failed > 0 || waiting > 0
  return (
    <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex shrink-0 items-center gap-2 tabular-nums [&_svg]:size-3.5">
      {items
        .filter(([, n]) => n > 0)
        .map(([word, n, glyph]) => (
          <span
            key={word}
            className={cn(
              "flex items-center gap-1",
              // In a narrow row only what needs you is counted; passing checks step aside.
              word === "passing" && trouble && "@max-[24rem]/pr:hidden",
            )}
          >
            <span aria-hidden="true" className="grid place-items-center">
              {glyph}
            </span>
            {n}
            <span className="sr-only"> {word}</span>
          </span>
        ))}
    </span>
  )
}

function DiffCounts({ additions, deletions }: { additions: number; deletions: number }) {
  return (
    <span dir="ltr" className="text-[0.75rem]/[1rem] inline-flex shrink-0 gap-1.5 font-mono tabular-nums">
      <span
        aria-hidden="true"
        className={additions > 0 ? "text-(color:--chatcn-diff-add-fg) font-medium" : "text-(color:--chatcn-fg-subtle)"}
      >
        +{additions.toLocaleString("en-US")}
      </span>
      <span
        aria-hidden="true"
        className={deletions > 0 ? "text-(color:--chatcn-diff-del-fg)" : "text-(color:--chatcn-fg-subtle)"}
      >
        -{deletions.toLocaleString("en-US")}
      </span>
      <span className="sr-only">
        {additions} added, {deletions} removed
      </span>
    </span>
  )
}

type ChecksPhase = "none" | "failed" | "running" | "pending" | "passed"

/** The worst state among the checks that matter. Optional checks still waiting never hold it up. */
function checksPhase(s: ChecksSummary, total: number): ChecksPhase {
  if (total === 0) return "none"
  if (s.failed) return "failed"
  if (s.requiredWaiting === 0) return "passed"
  return s.running ? "running" : "pending"
}

function checksText(s: ChecksSummary, total: number): { label: string; detail?: string } {
  const phase = checksPhase(s, total)
  const waiting = s.running + s.pending
  const skipped = s.skipped ? `, ${s.skipped} skipped` : ""
  if (phase === "none") return { label: "No checks" }
  if (phase === "passed")
    return waiting
      ? {
          label: "All required checks passed",
          detail: `${s.passed} passing, ${waiting} optional pending${skipped}`,
        }
      : { label: "All checks passed", detail: `${plural(s.passed, "check")}${skipped}` }
  const parts: string[] = []
  if (s.failed) parts.push(`${s.failed} failing`)
  if (waiting) parts.push(`${waiting} pending`)
  if (s.passed) parts.push(`${s.passed} passing`)
  return { label: parts.join(", ") }
}

const rowBase = "flex min-h-10 w-full min-w-0 items-center gap-2.5 ps-3.5 pe-2.5 text-start"

/** Row glyph. A new `state` swaps it with the 150 ms blur crossfade. */
function RowGlyph({ children, state }: { children: React.ReactNode; state?: string }) {
  return (
    <span className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">
      <span
        key={state}
        className={cn(
          "grid place-items-center",
          state !== undefined && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        )}
      >
        {children}
      </span>
    </span>
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M6 3.5h12a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8.53a1.5 1.5 0 0 0-.94.33l-2.56 2.05A1.25 1.25 0 0 1 3 18.4V6.5a3 3 0 0 1 3-3"}],
]

const MessageSquareIcon: Icon = /* @__PURE__ */ createIcon("message-square", iconNode7)

/** One line of the merge box: glyph, label, then quiet detail. */
function RowText({ label, detail }: { label: React.ReactNode; detail?: React.ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 py-2.5">
      <span dir="auto" className="text-[0.8125rem]/[1.25rem] font-medium">
        {label}
      </span>
      {detail ? (
        <span dir="auto" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) min-w-0 text-pretty">
          {detail}
        </span>
      ) : null}
    </span>
  )
}

const iconNode8: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M8 12h8"}],
]

const CircleMinusIcon: Icon = /* @__PURE__ */ createIcon("circle-minus", iconNode8)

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

/** The status word in its hue, for the meta line. The hue backs up the word, never replaces it. */
function PullRequestStatusLabel({ status }: { status: PullRequestStatus }) {
  return (
    <span data-slot="pull-request-status" className={cn("font-medium", STATUS[status].tone)}>
      {STATUS[status].label}
    </span>
  )
}

function AgentLabel() {
  return (
    <span className="rounded-(--chatcn-radius-xs) bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) text-[0.75rem]/[1rem] px-1 leading-4">
      Agent
    </span>
  )
}

const iconNode9: IconNode = [
  ["path", {"d":"M6 2.75V15"}],
  ["path", {"d":"M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 6a9 9 0 0 0-9 9"}],
]

const GitBranchIcon: Icon = /* @__PURE__ */ createIcon("git-branch", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"m12.5 18.5 4.73-4.73a2.5 2.5 0 0 0 0-3.54L12.5 5.5"}],
  ["path", {"d":"M5 12h9"}],
]

const ArrowRightIcon: Icon = /* @__PURE__ */ createIcon("arrow-right", iconNode10)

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

const iconNode11: IconNode = [
  ["path", {"d":"M11.5 9h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 9 18.5v-7A2.5 2.5 0 0 1 11.5 9"}],
  ["path", {"d":"M6 15h-.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6"}],
]

const CopyIcon: Icon = /* @__PURE__ */ createIcon("copy", iconNode11)

const iconNode12: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode12)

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

const triggerClass = cn(
  rowBase,
  "group/pr-row outline-none select-none pointer-coarse:min-h-11",
  "ease-(--chatcn-ease-standard) hover:bg-(color:--chatcn-alpha-100) transition-colors duration-150",
  "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
)

const iconNode13: IconNode = [
  ["path", {"d":"M7 2.5h5.88a1.5 1.5 0 0 1 1.06.44l5.12 5.12a1.5 1.5 0 0 1 .44 1.06V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5"}],
  ["path", {"d":"M13.5 3.25v3.5a1.75 1.75 0 0 0 1.75 1.75h3.5"}],
  ["path", {"d":"m10 12-1.5 1.88a1 1 0 0 0 0 1.24L10 17"}],
  ["path", {"d":"m14 12 1.5 1.88a1 1 0 0 1 0 1.24L14 17"}],
]

const FileCodeIcon: Icon = /* @__PURE__ */ createIcon("file-code", iconNode13)

/**
 * Five cells that show the share of added to removed lines, the way GitHub does: green for added,
 * red for removed, a faint cell for unused when the change is under five lines.
 */
function ChangeBar({ additions, deletions }: { additions: number; deletions: number }) {
  const total = additions + deletions
  const cells = 5
  const used = Math.min(cells, total)
  let added = total === 0 ? 0 : Math.round((additions / total) * used)
  // A file with any additions keeps at least one ink cell, and the same for deletions.
  if (additions > 0 && added === 0) added = 1
  if (deletions > 0 && added === used && used > 1) added = used - 1
  const removed = used - added
  return (
    <span
      data-slot="change-bar"
      aria-hidden="true"
      // In a narrow list the path needs the room more than the bar does; the counts stay.
      className="flex shrink-0 gap-px @max-[19rem]/files:hidden"
    >
      {Array.from({ length: cells }, (_, i) => (
        <span
          key={i}
          className={cn(
            "size-2 rounded-[2px]",
            i < added
              ? "bg-(color:--chatcn-diff-add-fg)"
              : i < added + removed
                ? "bg-(color:--chatcn-diff-del-fg)"
                : "bg-(color:--chatcn-fill-active)",
          )}
        />
      ))}
    </span>
  )
}

const iconNode14: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode14)

function RowChevron() {
  return (
    <ChevronDownIcon
      aria-hidden="true"
      className={cn(
        "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-4 shrink-0 transition-transform duration-200",
        "group-data-[panel-open]/pr-row:rotate-180 motion-reduce:transition-none",
      )}
    />
  )
}

const panelClass = cn(
  "h-(--collapsible-panel-height) overflow-hidden",
  "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
  "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
)

interface ChangedFilesProps extends Omit<React.ComponentProps<"div">, "title" | "defaultValue"> {
  files: ChangedFile[]
  /** Selected path. Controlled. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (path: string) => void
  /** Header title. Defaults to "Review changes". Pass `null` to hide the header. */
  title?: React.ReactNode
  /** Controls at the end of the header, for example Accept all. */
  actions?: React.ReactNode
  /** Paths the user has finished reviewing. They show a check and step back. */
  reviewed?: ReadonlyArray<string>
  /** Skeleton rows while the change set loads. */
  loading?: boolean
  /** `plain` sits inside your surface; `card` draws its own. */
  variant?: "plain" | "card"
}

function Counts({
  additions,
  deletions,
  selected,
}: {
  additions: number
  deletions: number
  selected?: boolean
}) {
  // On the selected row's darker fill the subtle gray drops under 4.5:1, so it steps up to muted.
  const dim = selected ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)"
  return (
    <span className="text-[0.75rem]/[1rem] inline-flex shrink-0 gap-1.5 font-mono tabular-nums">
      <span
        aria-hidden="true"
        className={additions > 0 ? "text-(color:--chatcn-diff-add-fg) font-medium" : dim}
      >
        +{additions.toLocaleString("en-US")}
      </span>
      <span aria-hidden="true" className={deletions > 0 ? "text-(color:--chatcn-diff-del-fg)" : dim}>
        -{deletions.toLocaleString("en-US")}
      </span>
      <span className="sr-only">
        {additions} added, {deletions} removed
      </span>
    </span>
  )
}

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

/* -------------------------------------------------------------------------------------------------
 * ChangedFiles
 * -----------------------------------------------------------------------------------------------*/

/**
 * The files an agent changed: status letter, path with the directory dimmed, +/- counts and a
 * five-cell bar. Selecting a file is how you open its diff. A listbox with arrow keys,
 * Home and End; selection follows focus like tabs.
 */
function ChangedFiles({
  files,
  value: valueProp,
  defaultValue,
  onValueChange,
  title = "Review changes",
  actions,
  reviewed,
  loading = false,
  variant = "plain",
  className,
  ...props
}: ChangedFilesProps) {
  const [valueState, setValueState] = React.useState<string | null>(
    defaultValue === undefined ? (files[0]?.path ?? null) : defaultValue,
  )
  const value = valueProp === undefined ? valueState : valueProp
  const select = (path: string) => {
    if (valueProp === undefined) setValueState(path)
    onValueChange?.(path)
  }

  const totals = diffStats(files)
  const done = new Set(reviewed)
  const optionEls = React.useRef<Array<HTMLDivElement | null>>([])
  const selectedIndex = Math.max(
    0,
    files.findIndex((f) => f.path === value),
  )

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const current = optionEls.current.indexOf(event.target as HTMLDivElement)
    if (current === -1) return
    let next = current
    if (event.key === "ArrowDown" || event.key === "j") next = current + 1
    else if (event.key === "ArrowUp" || event.key === "k") next = current - 1
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = files.length - 1
    else if (event.key === "Enter" || event.key === " ") {
      const file = files[current]
      if (file) select(file.path)
      event.preventDefault()
      return
    } else return
    event.preventDefault()
    next = Math.min(Math.max(next, 0), files.length - 1)
    const file = files[next]
    if (!file) return
    select(file.path)
    optionEls.current[next]?.focus()
  }

  const fileWord = files.length === 1 ? "file" : "files"

  return (
    <div
      data-slot="changed-files"
      data-variant={variant}
      className={cn(
        "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) @container/files flex min-w-0 flex-col",
        variant === "card" && "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm)",
        className,
      )}
      {...props}
    >
      {title !== null ? (
        <div
          data-slot="changed-files-header"
          className={cn(
            "flex min-h-11 items-center gap-2 py-1.5 ps-3.5",
            // Buttons in `actions` carry their own inset; plain counts line up with the rows' 14 px.
            actions ? "pe-2" : "pe-3.5",
          )}
        >
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{title}</h3>
            {loading || files.length === 0 ? null : (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
                {files.length} {fileWord}
              </span>
            )}
          </div>
          {loading || files.length === 0 ? null : (
            <Counts additions={totals.additions} deletions={totals.deletions} />
          )}
          {actions}
        </div>
      ) : null}

      {loading ? (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading changed files"
          className="flex flex-col gap-px p-1.5 pt-0"
        >
          {[64, 48, 72, 40].map((w) => (
            <div key={w} className="flex h-8 items-center gap-2.5 px-2">
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) size-4" />
              <span className="bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) h-2.5" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      ) : files.length === 0 ? (
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) px-3.5 pb-4 text-pretty">
          No files changed yet. Edits appear here as they land.
        </p>
      ) : (
        <div
          role="listbox"
          aria-label="Changed files"
          onKeyDown={onKeyDown}
          className="flex flex-col gap-px p-1.5 pt-0"
        >
          {files.map((file, index) => {
            const selected = file.path === value
            const isDone = done.has(file.path)
            const { dir, name } = splitPath(file.path)
            return (
              // biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled on the listbox (roving focus)
              <div
                key={file.path}
                ref={(el) => {
                  optionEls.current[index] = el
                }}
                role="option"
                aria-selected={selected}
                tabIndex={index === selectedIndex ? 0 : -1}
                onClick={() => select(file.path)}
                data-slot="changed-file"
                data-reviewed={isDone || undefined}
                title={file.oldPath ? `${file.oldPath} to ${file.path}` : file.path}
                className={cn(
                  "rounded-(--chatcn-radius-sm) group/file flex h-8 cursor-default items-center gap-2.5 px-2 outline-none select-none pointer-coarse:h-11",
                  "ease-(--chatcn-ease-standard) transition-colors duration-150",
                  "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
                  selected ? "bg-(color:--chatcn-fill-active)" : "hover:bg-(color:--chatcn-fill-hover)",
                )}
              >
                <FileStatusBadge status={file.status} />
                <span
                  dir="ltr"
                  className={cn(
                    // Inline-size containment: a long path never sets the list's minimum width.
                    "flex min-w-0 flex-1 font-mono [contain:inline-size]",
                    file.status === "deleted" &&
                      (selected ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle)"),
                  )}
                >
                  {/* The directory gives way first. The name only truncates when it alone does
                      not fit, in the middle so the extension stays, and always leaves 2ch for the
                      directory's ellipsis. */}
                  {dir ? (
                    // The folder gives way from its start, so the nearest folder stays readable
                    // ("…/runs/load-more.tsx"). The inner run is isolated, so slashes keep their order.
                    <span
                      className={cn(
                        "min-w-0 truncate [direction:rtl]",
                        selected ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle)",
                      )}
                    >
                      <span className="[direction:ltr] [unicode-bidi:isolate]">{dir}</span>
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "flex max-w-[calc(100%-2ch)] min-w-0 shrink-0",
                      isDone
                        ? "text-(color:--chatcn-fg-muted)"
                        : file.status === "deleted"
                          ? selected
                            ? "text-(color:--chatcn-fg)"
                            : "text-(color:--chatcn-fg-subtle)"
                          : "text-(color:--chatcn-fg)",
                      selected && "font-medium",
                    )}
                  >
                    <FileName name={name} />
                  </span>
                </span>
                <Counts additions={file.additions} deletions={file.deletions} selected={selected} />
                {isDone ? (
                  <span className="text-(color:--chatcn-fg-muted) flex w-[2.75rem] shrink-0 justify-end @max-[19rem]/files:w-auto [&_svg]:size-3.5">
                    <CheckIcon aria-hidden="true" />
                    <span className="sr-only">Reviewed</span>
                  </span>
                ) : (
                  <ChangeBar additions={file.additions} deletions={file.deletions} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** Glyph for the checks summary row: the worst state wins. */
function summaryGlyph(phase: ChecksPhase) {
  switch (phase) {
    case "failed":
      return <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red)" />
    case "running":
      return <Spinner className="text-(color:--chatcn-blue) size-4" />
    case "passed":
      return <CircleCheckIcon aria-hidden="true" className="text-(color:--chatcn-green)" />
    default:
      return <CircleDashedIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
  }
}

function CheckGlyph({ status }: { status: PullRequestCheckStatus }) {
  switch (status) {
    case "passed":
      return <CircleCheckIcon aria-hidden="true" className="text-(color:--chatcn-green)" />
    case "failed":
      return <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red)" />
    case "running":
      return <Spinner className="text-(color:--chatcn-blue) size-4" />
    case "pending":
      return <CircleDashedIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
    case "skipped":
      return <CircleMinusIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
  }
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP = " "

/** A minute and up: "4 m 12 s", then "2 h 5 m", then "3 d 4 h", never "1 m 60 s". */
function formatLong(seconds: number) {
  const t = Math.round(seconds)
  if (t < 3600) return `${Math.floor(t / 60)}${NBSP}m ${t % 60}${NBSP}s`
  const h = Math.floor(t / 3600)
  if (h < 24) return `${h}${NBSP}h ${Math.floor((t % 3600) / 60)}${NBSP}m`
  return `${Math.floor(h / 24)}${NBSP}d ${h % 24}${NBSP}h`
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.max(1, Math.round(ms))}${NBSP}ms`
  const s = ms / 1000
  if (s < 10) return `${s.toFixed(1)}${NBSP}s`
  if (s < 60) return `${Math.round(s)}${NBSP}s`
  return formatLong(s)
}

const CHECK_WORD: Record<PullRequestCheckStatus, string> = {
  passed: "Passed",
  failed: "Failed",
  running: "Running",
  pending: "Queued",
  skipped: "Skipped",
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

const iconNode15: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode15)

/* -------------------------------------------------------------------------------------------------
 * Checks
 * -----------------------------------------------------------------------------------------------*/

function ChecksList({ checks }: { checks: PullRequestCheck[] }) {
  return (
    <ul data-slot="pull-request-checks" className="flex flex-col pb-1.5">
      {checks.map((check, i) => (
        <li
          key={`${check.name}-${i}`}
          data-slot="pull-request-check"
          data-check-status={check.status}
          className="flex min-h-8 min-w-0 items-center gap-2.5 ps-3.5 pe-1.5 pointer-coarse:min-h-11"
        >
          <span className="grid size-4 shrink-0 place-items-center [&_svg]:size-3.5">
            <CheckGlyph status={check.status} />
          </span>
          <span className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) min-w-0 shrink-0 truncate">
              {check.name}
            </span>
            {check.required === false ? (
              <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0">Optional</span>
            ) : null}
            {check.description ? (
              <span
                className={cn(
                  "text-[0.75rem]/[1rem] min-w-0 truncate",
                  check.status === "failed" ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
                )}
              >
                {check.description}
              </span>
            ) : null}
          </span>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
            {check.durationMs !== undefined &&
            (check.status === "passed" || check.status === "failed")
              ? formatDuration(check.durationMs)
              : CHECK_WORD[check.status]}
          </span>
          <span className="sr-only">, {CHECK_WORD[check.status]}</span>
          {check.href ? (
            <Tooltip content="Details">
              <a
                href={check.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Details for ${check.name}`}
                className={cn(buttonVariants({ size: "icon-xs" }), "pointer-coarse:size-11")}
              >
                <ExternalLinkIcon />
              </a>
            </Tooltip>
          ) : (
            <span aria-hidden="true" className="size-6 shrink-0" />
          )}
        </li>
      ))}
    </ul>
  )
}

const iconNode16: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode16)

/* -------------------------------------------------------------------------------------------------
 * PullRequestCard
 * -----------------------------------------------------------------------------------------------*/

/**
 * A pull request an agent opened, with the merge box under it: status, branches, author, the
 * change totals with the five-cell bar, checks (failing first), review and whether it can merge.
 * Merge is only offered when the host would allow it; otherwise the card says why in words.
 */
export function PullRequestCard({
  title,
  number,
  status,
  repo,
  branch,
  baseBranch = "main",
  author,
  meta,
  files,
  stats,
  checks = [],
  review,
  mergeable,
  blockedReason,
  canMerge,
  merging = false,
  mergeError,
  mergeLabel = "Merge",
  mergedBy,
  onMerge,
  onReadyForReview,
  onFileSelect,
  href,
  checksOpen: checksOpenProp,
  defaultChecksOpen,
  onChecksOpenChange,
  loading = false,
  variant = "card",
  actions,
  className,
  ...props
}: PullRequestCardProps) {
  const summary = React.useMemo(() => summarizeChecks(checks), [checks])
  const sorted = React.useMemo(() => sortChecks(checks), [checks])
  const totals = files ? diffStats(files) : stats
  const gate = mergeGate({
    status,
    baseBranch,
    mergeable,
    blockedReason,
    canMerge,
    checks: summary,
    review,
  })
  const reasonId = React.useId()

  // Uncontrolled checks list opens itself when a check fails, the moment you need to look.
  const [checksOpenState, setChecksOpenState] = React.useState(
    defaultChecksOpen ?? summary.failed > 0,
  )
  const checksOpen = checksOpenProp ?? checksOpenState
  const prevFailed = React.useRef(summary.failed)
  React.useEffect(() => {
    if (summary.failed > prevFailed.current && checksOpenProp === undefined)
      setChecksOpenState(true)
    prevFailed.current = summary.failed
  }, [summary.failed, checksOpenProp])
  const setChecksOpen = (next: boolean) => {
    if (checksOpenProp === undefined) setChecksOpenState(next)
    onChecksOpenChange?.(next)
  }

  const isCompact = variant === "compact"
  const surface =
    variant === "card"
      ? "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid"
      : variant === "compact"
        ? "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-xs) forced-colors:outline-1 forced-colors:outline-solid"
        : undefined

  const announcement =
    status === "merged"
      ? `Pull request ${number} merged`
      : status === "closed"
        ? `Pull request ${number} closed`
        : mergeError
          ? `Merge of pull request ${number} failed`
          : ""

  /* ----------------------------------------------------------------------------- compact */
  if (isCompact) {
    const label = `${STATUS[status].label} pull request ${number}${repo ? ` in ${repo}` : ""}`
    const inner = loading ? (
      <PullRequestSkeleton compact />
    ) : (
      <>
        <PullRequestGlyph status={status} />
        <span className="sr-only">{label}: </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="text-[0.8125rem]/[1.25rem] min-w-0 truncate font-medium">{title}</span>
          <span
            aria-hidden="true"
            className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 font-mono tabular-nums @max-[24rem]/pr:hidden"
          >
            #{number}
          </span>
          {/* The repo is left out of the line: a list of rows names it once, above. */}
        </span>
        {checks.length > 0 && (status === "open" || status === "draft") ? (
          <CheckCounts summary={summary} />
        ) : null}
        {totals ? <DiffCounts additions={totals.additions} deletions={totals.deletions} /> : null}
      </>
    )
    return (
      <div
        data-slot="pull-request-card"
        data-variant="compact"
        data-pull-request-state={loading ? "loading" : status}
        aria-busy={loading || undefined}
        // A narrow row gives its room to the title: the number and passing count step aside.
        className={cn(
          "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) @container/pr relative min-w-0",
          surface,
          className,
        )}
        {...props}
      >
        {href && !loading ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "rounded-(--chatcn-radius-md) flex h-10 min-w-0 items-center gap-2.5 ps-3 pe-3 outline-none pointer-coarse:h-11",
              "ease-(--chatcn-ease-standard) hover:bg-(color:--chatcn-alpha-100) transition-colors duration-150",
              "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
            )}
          >
            {inner}
          </a>
        ) : (
          <div className="flex h-10 min-w-0 items-center gap-2.5 ps-3 pe-3 pointer-coarse:h-11">
            {inner}
          </div>
        )}
      </div>
    )
  }

  /* ----------------------------------------------------------------------------- card */
  if (loading) {
    return (
      <div
        data-slot="pull-request-card"
        data-variant={variant}
        data-pull-request-state="loading"
        className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg)", surface, className)}
        {...props}
      >
        <PullRequestSkeleton />
      </div>
    )
  }

  const open = status === "open"
  const phase = checksPhase(summary, checks.length)
  const checkLine = checksText(summary, checks.length)
  const showChecks = checks.length > 0 && status !== "closed"
  const reviewers = review?.reviewers ?? []

  const reviewRow =
    review && (open || status === "draft") ? (
      <div data-slot="pull-request-review" data-review-state={review.state} className={rowBase}>
        <RowGlyph state={review.state}>
          {review.state === "approved" ? (
            <CircleCheckIcon aria-hidden="true" className="text-(color:--chatcn-green)" />
          ) : review.state === "changes-requested" ? (
            <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-amber)" />
          ) : review.state === "commented" ? (
            <MessageSquareIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
          ) : (
            <CircleDashedIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
          )}
        </RowGlyph>
        <RowText
          label={
            review.state === "approved"
              ? "Approved"
              : review.state === "changes-requested"
                ? "Changes requested"
                : review.state === "commented"
                  ? "Reviewed with comments"
                  : "Review required"
          }
          detail={
            reviewers.length
              ? review.state === "review-required"
                ? `Waiting on ${joinNames(reviewers)}`
                : `by ${joinNames(reviewers)}`
              : undefined
          }
        />
      </div>
    ) : null

  let mergeRow: React.ReactNode = null
  if (status === "merged") {
    mergeRow = (
      <div data-slot="pull-request-merge" className={rowBase}>
        <RowGlyph state="merged">
          <GitMergeIcon aria-hidden="true" className="text-(color:--chatcn-purple)" />
        </RowGlyph>
        <RowText
          label={
            <>
              Merged into <span className="font-mono">{baseBranch}</span>
            </>
          }
          detail={mergedBy ? `by ${mergedBy}` : undefined}
        />
      </div>
    )
  } else if (status === "closed") {
    mergeRow = (
      <div data-slot="pull-request-merge" className={rowBase}>
        <RowGlyph state="closed">
          <CircleMinusIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
        </RowGlyph>
        <RowText label="Closed without merging" detail={mergedBy ? `by ${mergedBy}` : undefined} />
      </div>
    )
  } else if (merging) {
    mergeRow = (
      <div data-slot="pull-request-merge" className={rowBase}>
        <RowGlyph state="merging">
          <Spinner className="text-(color:--chatcn-blue) size-4" />
        </RowGlyph>
        <span className="text-[0.8125rem]/[1.25rem] py-2.5">
          <ShimmerText>
            Merging into <span className="font-mono">{baseBranch}</span>
          </ShimmerText>
        </span>
      </div>
    )
  } else if (mergeError) {
    mergeRow = (
      <div data-slot="pull-request-merge" className={rowBase}>
        <RowGlyph state="error">
          <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red)" />
        </RowGlyph>
        <RowText label="Merge failed" detail={<span id={reasonId}>{mergeError}</span>} />
      </div>
    )
  } else if (open || status === "draft") {
    mergeRow = (
      <div data-slot="pull-request-merge" data-merge-gate={gate.tone} className={rowBase}>
        <RowGlyph state={gate.allowed ? "ready" : gate.tone}>
          {gate.allowed ? (
            <CircleCheckIcon aria-hidden="true" className="text-(color:--chatcn-green)" />
          ) : gate.tone === "conflict" ? (
            <CircleXIcon aria-hidden="true" className="text-(color:--chatcn-red)" />
          ) : (
            <CircleAlertIcon aria-hidden="true" className="text-(color:--chatcn-amber)" />
          )}
        </RowGlyph>
        <RowText
          label={
            gate.allowed
              ? "Ready to merge"
              : gate.tone === "conflict"
                ? mergeable === "conflicts"
                  ? "Conflicts"
                  : "Checks failing"
                : "Merging blocked"
          }
          detail={
            gate.allowed ? (
              `No conflicts with ${baseBranch}`
            ) : (
              <span id={reasonId} data-slot="pull-request-merge-reason">
                {gate.reason}
              </span>
            )
          }
        />
      </div>
    )
  }

  const canShowMerge = open && onMerge !== undefined
  const hasFooter = Boolean(
    href || actions || canShowMerge || (status === "draft" && onReadyForReview),
  )

  return (
    <div
      data-slot="pull-request-card"
      data-variant={variant}
      data-pull-request-state={merging ? "merging" : status}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) min-w-0", surface, className)}
      {...props}
    >
      {/* Header: glyph, title and number, then status, repo, author and branches. */}
      <div className="flex gap-2.5 ps-3.5 pe-2 pt-3 pb-3">
        <span className="flex h-5 items-center">
          <PullRequestGlyph status={status} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-w-0 font-medium text-balance [overflow-wrap:anywhere]">
            {title}{" "}
            <span className="text-(color:--chatcn-fg-subtle) font-mono font-normal tabular-nums">
              #{number}
            </span>
          </h3>
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <PullRequestStatusLabel status={status} />
            {repo ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-(color:--chatcn-fg-muted) min-w-0 truncate">{repo}</span>
              </>
            ) : null}
            {author ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="flex min-w-0 items-center gap-1.5">
                  {author.avatar ? (
                    <span className="grid size-4 shrink-0 place-items-center overflow-hidden rounded-full [&_img]:size-full [&_svg]:size-3">
                      {author.avatar}
                    </span>
                  ) : null}
                  <span className="text-(color:--chatcn-fg-muted) truncate">{author.name}</span>
                  {author.kind === "agent" ? <AgentLabel /> : null}
                </span>
              </>
            ) : null}
            {meta ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{meta}</span>
              </>
            ) : null}
          </p>
          {branch ? (
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5">
              <GitBranchIcon aria-hidden="true" className="shrink-0" />
              <span className="text-(color:--chatcn-fg-muted) min-w-0 truncate font-mono">{branch}</span>
              <ArrowRightIcon aria-label="into" className="shrink-0 rtl:rotate-180" />
              <span className="text-(color:--chatcn-fg-muted) shrink-0 font-mono">{baseBranch}</span>
            </p>
          ) : null}
        </div>
        {href ? (
          <CopyButton
            value={href}
            label="Copy pull request link"
            className="text-(color:--chatcn-fg-subtle) -mt-1 pointer-coarse:size-11"
          />
        ) : null}
      </div>

      {/* Merge box: one row per fact, hairlines between, nothing nested in a card. */}
      <div className="border-(color:--chatcn-border) divide-(color:--chatcn-border) flex flex-col divide-y border-t">
        {totals ? (
          files && files.length > 0 ? (
            <Collapsible.Root render={<div />} data-slot="pull-request-files">
              <Collapsible.Trigger className={triggerClass}>
                <RowGlyph>
                  <FileCodeIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
                </RowGlyph>
                <RowText label={`${plural(totals.files, "file")} changed`} />
                <DiffCounts additions={totals.additions} deletions={totals.deletions} />
                <ChangeBar additions={totals.additions} deletions={totals.deletions} />
                <RowChevron />
              </Collapsible.Trigger>
              <Collapsible.Panel className={panelClass}>
                <ChangedFiles
                  files={files}
                  title={null}
                  defaultValue={null}
                  onValueChange={onFileSelect}
                  className="pt-0.5"
                />
              </Collapsible.Panel>
            </Collapsible.Root>
          ) : (
            <div data-slot="pull-request-files" className={rowBase}>
              <RowGlyph>
                <FileCodeIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle)" />
              </RowGlyph>
              <RowText label={`${plural(totals.files, "file")} changed`} />
              <DiffCounts additions={totals.additions} deletions={totals.deletions} />
              <ChangeBar additions={totals.additions} deletions={totals.deletions} />
              <span aria-hidden="true" className="size-4 shrink-0" />
            </div>
          )
        ) : null}

        {showChecks ? (
          <Collapsible.Root
            open={checksOpen}
            onOpenChange={setChecksOpen}
            render={<div />}
            data-slot="pull-request-checks-summary"
          >
            <Collapsible.Trigger className={triggerClass}>
              <RowGlyph state={phase}>{summaryGlyph(phase)}</RowGlyph>
              <RowText label={checkLine.label} detail={checkLine.detail} />
              <RowChevron />
            </Collapsible.Trigger>
            <Collapsible.Panel className={panelClass}>
              <ChecksList checks={sorted} />
            </Collapsible.Panel>
          </Collapsible.Root>
        ) : null}

        {reviewRow}
        {mergeRow}
      </div>

      {hasFooter ? (
        <div className="border-(color:--chatcn-border) flex items-center gap-1.5 border-t px-2 py-1.5">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ size: "sm" }), "pointer-coarse:h-11")}
            >
              <ExternalLinkIcon />
              Open pull request
            </a>
          ) : null}
          {actions}
          <span className="flex-1" />
          {status === "draft" && onReadyForReview ? (
            <Button
              size="sm"
              variant="outline"
              className="pointer-coarse:h-11"
              onClick={onReadyForReview}
            >
              Ready for review
            </Button>
          ) : null}
          {canShowMerge ? (
            mergeError && !merging ? (
              <Button size="sm" variant="solid" className="pointer-coarse:h-11" onClick={onMerge}>
                <RotateCcwIcon />
                Retry merge
              </Button>
            ) : (
              <Button
                size="sm"
                variant={gate.allowed ? "solid" : "outline"}
                className="pointer-coarse:h-11"
                disabled={!gate.allowed || merging}
                aria-describedby={!gate.allowed && gate.reason ? reasonId : undefined}
                aria-busy={merging || undefined}
                onClick={onMerge}
              >
                {merging ? <Spinner /> : <GitMergeIcon />}
                {merging ? "Merging" : mergeLabel}
              </Button>
            )
          ) : null}
        </div>
      ) : null}

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export default PullRequestCard
