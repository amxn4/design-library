"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-inset:oklch(0.975 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.530 0.190 300);--chatcn-purple-bg:oklch(0.972 0.018 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0);--chatcn-teal:oklch(0.540 0.095 195);--chatcn-teal-bg:oklch(0.972 0.018 195)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-inset:oklch(0.155 0 0);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-purple:oklch(0.740 0.140 305);--chatcn-purple-bg:oklch(0.700 0.160 305 / 0.14);--chatcn-red:oklch(0.700 0.175 22);--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0);--chatcn-teal:oklch(0.770 0.100 190);--chatcn-teal-bg:oklch(0.750 0.110 190 / 0.12)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-press{transition: transform 150ms var(--chatcn-ease-out);}.chatcn-press:active{transform: scale(var(--chatcn-press-scale)); transition-duration: 100ms;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-deploy-status")) {
  const style = document.createElement("style")
  style.id = "chatcn-deploy-status"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type DeployStatusState = "queued" | "building" | "ready" | "failed" | "canceled"

export type DeployEnvironment = "preview" | "production"

export type DeployStepState = "queued" | "running" | "done" | "failed" | "canceled" | "skipped"

export interface DeployStep {
  id: string
  /** "Install dependencies", "Build", "Run tests", "Deploy". */
  name: string
  status: DeployStepState
  /** Final run time in ms, shown once the step ends. */
  durationMs?: number
  /** Epoch ms when the step started. Drives its live elapsed counter. */
  startedAt?: number
  /** Raw log, ANSI escape codes included. The running step tails it live. */
  log?: string
}

export interface DeployPrevious {
  /** Commit sha of the deploy to go back to. Shown as seven characters. */
  commit: string
  /** Optional label, for example "Yesterday 17:42". */
  label?: string
}

export interface DeployStatusProps extends Omit<React.ComponentProps<"div">, "title"> {
  status: DeployStatusState
  /** Preview or production. Production deploys offer a rollback once ready. */
  environment?: DeployEnvironment
  /** Commit sha. Shown as seven characters, copied in full. */
  commit?: string
  /** Subject line of the commit, shown after the sha. */
  commitMessage?: string
  branch?: string
  steps?: DeployStep[]
  /** Deployment URL. Shown with copy and open once the deploy is ready. */
  url?: string
  /** Epoch ms when the deploy started. Drives the total elapsed counter. */
  startedAt?: number
  /** Total run time in ms. Defaults to the sum of the step durations. */
  durationMs?: number
  /** What went wrong and how to fix it. Shown when `status` is `failed`. */
  errorText?: React.ReactNode
  /** The deploy a rollback returns to. Rollback shows for ready production deploys and failures. */
  previousDeploy?: DeployPrevious
  /** Shows Cancel deploy while queued or building. */
  onCancel?: () => void
  /** Shows Redeploy after a failure or cancel. */
  onRetry?: () => void
  /** Called after the user confirms the rollback in place. */
  onRollback?: (previous: DeployPrevious) => void
  /** The rollback is running: the button shows a spinner. */
  rollingBack?: boolean
  /** Replaces the header label, for example "Promoting to production". */
  title?: React.ReactNode
  /** Height cap of the live log tail. Number means px. Default 168. */
  logMaxHeight?: number | string
  /** `card` draws its own surface; `plain` sits inside one you already have. */
  variant?: "card" | "plain"
  /** Extra controls at the start of the footer. */
  actions?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * DeployStatusInline: one line for a chat message
 * -----------------------------------------------------------------------------------------------*/

export interface DeployStatusInlineProps
  extends Omit<React.ComponentProps<"div">, "title">,
    Pick<
      DeployStatusProps,
      "status" | "environment" | "steps" | "url" | "startedAt" | "durationMs" | "branch" | "onRetry"
    > {
  /** Replaces the label. */
  title?: React.ReactNode
  /** Makes the line a button, for example to open the full pipeline. */
  onOpenDetails?: () => void
}

interface UseChatcnElapsedOptions {
  /** True while the timed work is happening. */
  running: boolean
  /** Epoch ms when the work started. Measured from the first `running` render when omitted. */
  startedAt?: number
  /** Final duration from the runtime. Wins over the measured one once `running` is false. */
  durationMs?: number
}

interface UseChatcnElapsedResult {
  /** Live elapsed ms while running, the final duration afterwards, `undefined` when unknown. */
  ms: number | undefined
  running: boolean
}

/**
 * Elapsed time for a step, a run or a reasoning block.
 *
 * Ticks once per second, aligned to the start time so the counter turns over exactly at 1 s,
 * 2 s and so on, never at random offsets. A counter that changes faster only adds noise.
 */
function useChatcnElapsed({
  running,
  startedAt,
  durationMs,
}: UseChatcnElapsedOptions): UseChatcnElapsedResult {
  const [autoStart, setAutoStart] = React.useState<number>()
  const [measured, setMeasured] = React.useState<number>()
  // Starts empty and reads the clock after mount: a render must not read it (Next.js prerender).
  const [now, setNow] = React.useState<number | null>(null)
  const start = startedAt ?? autoStart

  // Record our own start when the caller gives none. A new run (running again) starts over.
  React.useEffect(() => {
    if (!running) return
    if (startedAt === undefined) setAutoStart((prev) => prev ?? Date.now())
    setMeasured(undefined)
    setNow(Date.now())
  }, [running, startedAt])

  // Freeze the measured duration when the work stops.
  const wasRunning = React.useRef(running)
  React.useEffect(() => {
    if (wasRunning.current && !running && start !== undefined) {
      setMeasured(Date.now() - start)
      setAutoStart(undefined)
    }
    wasRunning.current = running
  }, [running, start])

  React.useEffect(() => {
    if (!running || start === undefined) return
    let id: number
    const schedule = () => {
      const elapsed = Date.now() - start
      // Next whole-second boundary, plus a few ms so rounding never shows the old second.
      const wait = 1000 - (((elapsed % 1000) + 1000) % 1000) + 8
      id = window.setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, wait)
    }
    schedule()
    return () => window.clearTimeout(id)
  }, [running, start])

  if (running)
    return { ms: start === undefined ? undefined : Math.max(0, (now ?? start) - start), running }
  return { ms: durationMs ?? measured, running }
}

function summedDuration(steps: DeployStep[] | undefined) {
  if (!steps?.length) return undefined
  let total = 0
  let any = false
  for (const step of steps) {
    if (step.durationMs !== undefined) {
      total += step.durationMs
      any = true
    }
  }
  return any ? total : undefined
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const ENV_NAME: Record<DeployEnvironment, string> = { preview: "Preview", production: "Production" }

function failedStep(steps: DeployStep[] | undefined) {
  return steps?.find((s) => s.status === "failed")
}

function currentStep(steps: DeployStep[] | undefined) {
  return steps?.find((s) => s.status === "running")
}

const NBSP = " "

/**
 * Formats a duration the chatcn way: numerals, a non-breaking space before the unit.
 * `precise` (the default) keeps a decimal under 10 s and milliseconds under 1 s, for finished
 * steps. Turn it off for live counters and "Thought for 12 s", which read in whole seconds.
 */
function formatChatcnDuration(ms: number, { precise = true }: { precise?: boolean } = {}) {
  const safe = Math.max(0, ms)
  if (precise && safe < 1000) return `${Math.max(1, Math.round(safe))}${NBSP}ms`
  const s = safe / 1000
  if (precise && s < 10) return `${s.toFixed(1)}${NBSP}s`
  if (s < 60) return `${precise ? Math.round(s) : Math.floor(s)}${NBSP}s`
  const totalS = Math.floor(s)
  const h = Math.floor(totalS / 3600)
  const m = Math.floor((totalS % 3600) / 60)
  const rest = totalS % 60
  if (h > 0) return `${h}${NBSP}h ${m}${NBSP}m`
  return `${m}${NBSP}m ${rest}${NBSP}s`
}

/** `https://host/path/` reads as `host/path`: the protocol is noise in a status line. */
function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

/* -------------------------------------------------------------------------------------------------
 * Glyphs: one vocabulary for the deploy and its steps. The hue backs up the shape and the label.
 * -----------------------------------------------------------------------------------------------*/

type GlyphKind = "queued" | "running" | "done" | "failed" | "canceled" | "skipped"

const GLYPH_TONE: Record<GlyphKind, string> = {
  queued: "text-(color:--chatcn-fg-subtle)",
  running: "text-(color:--chatcn-blue)",
  done: "text-(color:--chatcn-green)",
  failed: "text-(color:--chatcn-red)",
  canceled: "text-(color:--chatcn-fg-subtle)",
  skipped: "text-(color:--chatcn-fg-faint)",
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
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode)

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

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m8 12.25 1.51 1.51a1.75 1.75 0 0 0 2.48 0l4.26-4.26"}],
]

const CircleCheckIcon: Icon = /* @__PURE__ */ createIcon("circle-check", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M8 12h8"}],
]

const CircleMinusIcon: Icon = /* @__PURE__ */ createIcon("circle-minus", iconNode5)

function glyphFor(kind: GlyphKind) {
  switch (kind) {
    case "queued":
      return <CircleDashedIcon />
    case "running":
      return <Spinner className="size-4" />
    case "done":
      return <CircleCheckIcon />
    case "failed":
      return <CircleXIcon />
    case "canceled":
      return <CircleStopIcon />
    case "skipped":
      return <CircleMinusIcon />
  }
}

/** Status glyph. Swaps with the kit's blur crossfade so queued to ready reads as one object. */
function DeployGlyph({ kind, className }: { kind: GlyphKind; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="deploy-status-glyph"
      className={cn(
        "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
        GLYPH_TONE[kind],
        className,
      )}
    >
      <span
        key={kind}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {glyphFor(kind)}
      </span>
    </span>
  )
}

const KIND_OF: Record<DeployStatusState, GlyphKind> = {
  queued: "queued",
  building: "running",
  ready: "done",
  failed: "failed",
  canceled: "canceled",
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

const iconNode6: IconNode = [
  ["path", {"d":"M10.5 6.5h-4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4"}],
  ["path", {"d":"M14.5 3.5H18A2.5 2.5 0 0 1 20.5 6v3.5"}],
  ["path", {"d":"m10.5 13.5 6.46-6.46"}],
]

const ExternalLinkIcon: Icon = /* @__PURE__ */ createIcon("external-link", iconNode6)

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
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

const iconNode7: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode7)

export function DeployStatusInline({
  status,
  environment = "preview",
  steps,
  url,
  startedAt,
  durationMs,
  branch,
  onRetry,
  title,
  onOpenDetails,
  className,
  ...props
}: DeployStatusInlineProps) {
  const building = status === "building"
  const { ms } = useChatcnElapsed({
    running: building,
    startedAt,
    durationMs: durationMs ?? summedDuration(steps),
  })
  const name = ENV_NAME[environment]
  const failed = failedStep(steps)
  const running = currentStep(steps)

  const label =
    status === "building"
      ? `Building${ms !== undefined && ms >= 1000 ? ` ${formatChatcnDuration(ms, { precise: false })}` : ""}`
      : status === "ready"
        ? `${name} ready`
        : status === "failed"
          ? failed
            ? `${failed.name} failed`
            : "Deploy failed"
          : status === "queued"
            ? `${name} deploy queued`
            : "Deploy canceled"

  const detail =
    status === "ready" && url ? (
      <span dir="ltr" className="truncate font-mono">
        {displayUrl(url)}
      </span>
    ) : status === "building" && running ? (
      <span className="truncate">{running.name}</span>
    ) : branch ? (
      <span className="truncate font-mono">{branch}</span>
    ) : null

  const text = (
    <>
      <DeployGlyph kind={KIND_OF[status]} />
      <span
        className={cn(
          "text-[0.8125rem]/[1.25rem] shrink-0 font-medium tabular-nums [unicode-bidi:plaintext]",
          status === "failed" && "text-(color:--chatcn-red)",
        )}
      >
        {title ?? label}
      </span>
      {detail ? (
        <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center">
          {detail}
        </span>
      ) : null}
    </>
  )

  return (
    <div
      data-slot="deploy-status-inline"
      data-deploy-status-state={status}
      data-environment={environment}
      className={cn(
        "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-border) rounded-(--chatcn-radius-md) inline-flex h-8 max-w-full min-w-0 items-center gap-2 ps-2.5 pe-1",
        "forced-colors:outline-1 forced-colors:outline-solid",
        !(status === "ready" && url) && !(status === "failed" && onRetry) && "pe-2.5",
        className,
      )}
      {...props}
    >
      {onOpenDetails ? (
        <button
          type="button"
          onClick={onOpenDetails}
          className="chatcn-focus rounded-(--chatcn-radius-xs) -ms-1 flex min-w-0 items-center gap-2 ps-1 text-start outline-none"
        >
          {text}
        </button>
      ) : (
        text
      )}
      {status === "ready" && url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={environment === "production" ? "Open site" : "Open preview"}
          className={cn(buttonVariants({ size: "icon-xs" }), "pointer-coarse:size-11")}
        >
          <ExternalLinkIcon className="rtl:-scale-x-100" />
        </a>
      ) : null}
      {status === "failed" && onRetry ? (
        <Button
          size="icon-xs"
          aria-label="Redeploy"
          onClick={onRetry}
          className="pointer-coarse:size-11"
        >
          <RotateCcwIcon />
        </Button>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {status === "ready" || status === "failed" || status === "canceled" ? label : ""}
      </span>
    </div>
  )
}

function headerLabel(status: DeployStatusState, env: DeployEnvironment, steps?: DeployStep[]) {
  const name = ENV_NAME[env]
  switch (status) {
    case "queued":
      return `${name} deploy queued`
    case "building":
      return `Building ${name.toLowerCase()}`
    case "ready":
      return env === "production" ? "Deployed to production" : "Preview ready"
    case "failed": {
      const step = failedStep(steps)
      return step ? `${step.name} failed` : "Deploy failed"
    }
    case "canceled":
      return "Deploy canceled"
  }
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

const iconNode8: IconNode = [
  ["path", {"d":"M6 2.75V15"}],
  ["path", {"d":"M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 6a9 9 0 0 0-9 9"}],
]

const GitBranchIcon: Icon = /* @__PURE__ */ createIcon("git-branch", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0"}],
  ["path", {"d":"M2.5 12h6"}],
  ["path", {"d":"M15.5 12h6"}],
]

const GitCommitHorizontalIcon: Icon = /* @__PURE__ */ createIcon("git-commit-horizontal", iconNode9)

/* -------------------------------------------------------------------------------------------------
 * Step row
 * -----------------------------------------------------------------------------------------------*/

const STEP_WORD: Record<DeployStepState, string> = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  failed: "Failed",
  canceled: "Canceled",
  skipped: "Skipped",
}

function StepTime({ step }: { step: DeployStep }) {
  const running = step.status === "running"
  const { ms } = useChatcnElapsed({
    running,
    startedAt: step.startedAt,
    durationMs: step.durationMs,
  })
  let text: string
  if (running)
    text = ms !== undefined && ms >= 1000 ? formatChatcnDuration(ms, { precise: false }) : "Running"
  else if ((step.status === "done" || step.status === "failed") && ms !== undefined)
    text = formatChatcnDuration(ms)
  else text = step.status === "queued" ? "" : STEP_WORD[step.status]
  return (
    <span
      dir="ltr"
      className={cn(
        "text-[0.75rem]/[1rem] shrink-0 tabular-nums",
        step.status === "failed" ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
      )}
    >
      {text}
      {/* The state in words when the time stands in for it, so the row's name is what it shows
          plus the state: "Build 32 s, failed". */}
      {text === STEP_WORD[step.status] ? null : (
        <span className="sr-only">{`, ${STEP_WORD[step.status].toLowerCase()}`}</span>
      )}
    </span>
  )
}

const iconNode10: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode10)

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface AnsiOutputProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Raw terminal output, escape codes included. While streaming, pass the whole text so far. */
  text: string
  /** The command that produced the output, shown in the header after a `$`. */
  command?: string
  /** Exit code once the process ends. Non-zero shows as a failure. */
  exitCode?: number | null
  /** The process is still running: shows a spinner and keeps the view pinned to new output. */
  streaming?: boolean
  /** Run time in ms, shown next to the exit code. */
  durationMs?: number
  /** Wrap long lines instead of scrolling sideways. Off by default, like a terminal. */
  wrap?: boolean
  /** Height of the scroll area. Number means px. Default 320. */
  maxHeight?: number | string
  /** Only the last `maxLines` lines render until the user asks for the full output. Default 500. */
  maxLines?: number
  /** Hide the header row. */
  hideHeader?: boolean
}

/**
 * ANSI terminal output to theme-aware styled spans.
 *
 * Parses SGR (bold, dim, italic, underline, inverse, reset, 8 and 16 colors, 256 colors and
 * truecolor) and maps every color onto the kit palette: six hues (red, green, amber, blue,
 * purple, teal) tuned for contrast in light and dark, plus four gray tones. Grays and low
 * saturation colors go by lightness, so a tool's own palette never fights the theme. Cursor movement and other control sequences are stripped. OSC 8
 * hyperlinks keep their text and become links. A carriage return rewinds the line, so progress
 * bars that redraw themselves collapse to their latest frame.
 *
 * The parser is incremental: `push(chunk)` only reads the new text, finished lines are frozen
 * objects that never change, and only the last line is rebuilt. Streaming output stays cheap.
 */

/** The kit hues ANSI colors map onto. */
type AnsiHue = "red" | "green" | "amber" | "blue" | "purple" | "teal"

/** Four gray tones plus the kit hues. */
type AnsiTone = "strong" | "default" | "muted" | "subtle" | AnsiHue

interface AnsiStyle {
  bold?: boolean
  dim?: boolean
  italic?: boolean
  underline?: boolean
  inverse?: boolean
  strike?: boolean
  /** Foreground tone. Undefined means the default text color. */
  tone?: AnsiTone
  /** A colored background becomes that hue's tint; a gray one becomes a subtle fill. */
  background?: "fill" | AnsiHue
  /** OSC 8 hyperlink target. */
  href?: string
}

interface AnsiSpan {
  text: string
  style: AnsiStyle
}

/** A line of output. Finished lines are frozen and keep their identity across pushes. */
type AnsiLine = readonly AnsiSpan[]

function sameStyle(a: AnsiStyle, b: AnsiStyle) {
  return (
    a.bold === b.bold &&
    a.dim === b.dim &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.inverse === b.inverse &&
    a.strike === b.strike &&
    a.tone === b.tone &&
    a.background === b.background &&
    a.href === b.href
  )
}

const ESC = "\u001b"

/** Tones for the 16 basic colors (0 to 7 normal, 8 to 15 bright). */
const BASIC: AnsiTone[] = [
  "subtle", // black: unreadable on dark canvases, so it reads as secondary text
  "red",
  "green",
  "amber", // yellow: pure yellow fails contrast on white, amber reads in both themes
  "blue",
  "purple", // magenta
  "teal", // cyan
  "default", // white
  "subtle", // bright black (gray): the usual "dim" color
  "red",
  "green",
  "amber",
  "blue",
  "purple",
  "teal",
  "strong",
]

const HUES = new Set<AnsiTone>(["red", "green", "amber", "blue", "purple", "teal"])

const asBackground = (tone: AnsiTone | undefined): AnsiStyle["background"] =>
  tone && HUES.has(tone) ? (tone as AnsiHue) : "fill"

function rgbFor256(n: number): [number, number, number] {
  if (n >= 232) {
    const v = 8 + (n - 232) * 10
    return [v, v, v]
  }
  const i = n - 16
  const steps = [0, 95, 135, 175, 215, 255]
  return [steps[Math.floor(i / 36)] ?? 0, steps[Math.floor(i / 6) % 6] ?? 0, steps[i % 6] ?? 0]
}

/** Hue angle (degrees) to the nearest kit hue. */
function hueFor(angle: number): AnsiHue {
  if (angle < 20 || angle >= 330) return "red"
  if (angle < 70) return "amber"
  if (angle < 160) return "green"
  if (angle < 200) return "teal"
  if (angle < 260) return "blue"
  return "purple"
}

/** Maps an RGB color to a tone: saturated colors take the nearest kit hue, grays go by lightness. */
function toneForRgb(r: number, g: number, b: number): AnsiTone {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const chroma = max - min
  if (chroma > 60 && max > 80) {
    let h: number
    if (max === r) h = ((g - b) / chroma) % 6
    else if (max === g) h = (b - r) / chroma + 2
    else h = (r - g) / chroma + 4
    return hueFor((h * 60 + 360) % 360)
  }
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  if (l < 70) return "subtle"
  if (l < 150) return "muted"
  if (l < 225) return "default"
  return "strong"
}

function toneFor256(n: number): AnsiTone {
  if (n < 16) return BASIC[n] ?? "default"
  const [r, g, b] = rgbFor256(n)
  return toneForRgb(r, g, b)
}

/** Reads an extended color (38;5;n or 38;2;r;g;b) starting at `i`. Returns the tone and new index. */
function readExtended(codes: number[], i: number): [AnsiTone | undefined, number] {
  const mode = codes[i + 1]
  if (mode === 5) return [toneFor256(codes[i + 2] ?? 0), i + 2]
  if (mode === 2) {
    return [toneForRgb(codes[i + 2] ?? 0, codes[i + 3] ?? 0, codes[i + 4] ?? 0), i + 4]
  }
  return [undefined, i]
}

/** Applies one SGR parameter list to a style. Returns a new style object. */
function applySgr(style: AnsiStyle, params: string): AnsiStyle {
  const codes = params === "" ? [0] : params.split(/[;:]/).map((p) => (p === "" ? 0 : Number(p)))
  let next: AnsiStyle = { ...style }
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i] ?? 0
    if (c === 0) next = next.href ? { href: next.href } : {}
    else if (c === 1) next.bold = true
    else if (c === 2) next.dim = true
    else if (c === 3) next.italic = true
    else if (c === 4) next.underline = true
    else if (c === 7) next.inverse = true
    else if (c === 9) next.strike = true
    else if (c === 21 || c === 22) {
      next.bold = false
      next.dim = false
    } else if (c === 23) next.italic = false
    else if (c === 24) next.underline = false
    else if (c === 27) next.inverse = false
    else if (c === 29) next.strike = false
    else if (c >= 30 && c <= 37) next.tone = BASIC[c - 30]
    else if (c >= 90 && c <= 97) next.tone = BASIC[c - 90 + 8]
    else if (c === 39) next.tone = undefined
    else if (c >= 40 && c <= 47) next.background = asBackground(BASIC[c - 40])
    else if (c >= 100 && c <= 107) next.background = asBackground(BASIC[c - 100 + 8])
    else if (c === 49) next.background = undefined
    else if (c === 38) {
      const [tone, j] = readExtended(codes, i)
      next.tone = tone
      i = j
    } else if (c === 48) {
      const [tone, j] = readExtended(codes, i)
      next.background = asBackground(tone)
      i = j
    }
  }
  for (const key of Object.keys(next) as (keyof AnsiStyle)[]) {
    if (next[key] === undefined || next[key] === false) delete next[key]
  }
  return next
}

const BEL = "\u0007"

/** Incremental ANSI parser. Feed it chunks; read `lines`. */
class AnsiParser {
  /** Finished lines. Entries never change once pushed. */
  readonly done: AnsiLine[] = []
  private current: AnsiSpan[] = []
  private style: AnsiStyle = {}
  /** An escape sequence cut off at the end of the last chunk. */
  private pending = ""
  /** A carriage return was seen: the next printable character starts the line over. */
  private rewind = false

  /** Every line, the last one possibly unfinished. */
  get lines(): AnsiLine[] {
    return this.current.length > 0 ? [...this.done, this.current.slice()] : [...this.done]
  }

  /** Number of lines, counting an unfinished last line. */
  get lineCount() {
    return this.done.length + (this.current.length > 0 ? 1 : 0)
  }

  /** The last, unfinished line. Rebuilt on every push. */
  get tail(): AnsiLine {
    return this.current.slice()
  }

  reset() {
    this.done.length = 0
    this.current = []
    this.style = {}
    this.pending = ""
    this.rewind = false
  }

  private write(text: string) {
    if (!text) return
    if (this.rewind) {
      this.current = []
      this.rewind = false
    }
    const last = this.current.at(-1)
    if (last && sameStyle(last.style, this.style)) {
      this.current[this.current.length - 1] = { text: last.text + text, style: last.style }
    } else {
      this.current.push({ text, style: this.style })
    }
  }

  private newline() {
    this.done.push(Object.freeze(this.current))
    this.current = []
    this.rewind = false
  }

  private backspace() {
    const last = this.current.at(-1)
    if (!last) return
    const text = last.text.slice(0, -1)
    if (text) this.current[this.current.length - 1] = { text, style: last.style }
    else this.current.pop()
  }

  /** Feeds the next chunk of raw terminal output. */
  push(chunk: string) {
    const input = this.pending + chunk
    this.pending = ""
    let text = ""
    let i = 0
    const flush = () => {
      this.write(text)
      text = ""
    }
    while (i < input.length) {
      const ch = input[i] as string
      if (ch === ESC) {
        const next = input[i + 1]
        if (next === undefined) {
          flush()
          this.pending = input.slice(i)
          return
        }
        if (next === "[") {
          // CSI: parameters, then one final byte in @ to ~.
          let j = i + 2
          while (j < input.length && !/[@-~]/.test(input[j] as string)) j++
          if (j >= input.length) {
            flush()
            this.pending = input.slice(i)
            return
          }
          const final = input[j]
          const params = input.slice(i + 2, j)
          flush()
          if (final === "m") this.style = applySgr(this.style, params)
          else if (final === "K") {
            // Erase in line. Clearing the whole line or the rest of it both empty our model,
            // because the cursor is always at the end of `current`.
            if (params === "2" || params === "" || params === "0") this.current = []
          } else if (final === "G" && (params === "" || params === "1")) this.rewind = true
          // Everything else (cursor movement, scroll regions, modes) is dropped.
          i = j + 1
          continue
        }
        if (next === "]") {
          // OSC: ends with BEL or ESC \.
          let j = i + 2
          let end = -1
          let terminator = 0
          while (j < input.length) {
            if (input[j] === BEL) {
              end = j
              terminator = 1
              break
            }
            if (input[j] === ESC && input[j + 1] === "\\") {
              end = j
              terminator = 2
              break
            }
            j++
          }
          if (end < 0) {
            flush()
            this.pending = input.slice(i)
            return
          }
          flush()
          const body = input.slice(i + 2, end)
          if (body.startsWith("8;")) {
            const href = body.slice(body.indexOf(";", 2) + 1)
            const next = { ...this.style }
            if (href) next.href = href
            else delete next.href
            this.style = next
          }
          i = end + terminator
          continue
        }
        // Two-byte escapes (ESC 7, ESC c, ...): drop both bytes.
        i += 2
        continue
      }
      if (ch === "\n") {
        flush()
        this.newline()
      } else if (ch === "\r") {
        flush()
        if (input[i + 1] === "\n") {
          this.newline()
          i++
        } else if (i + 1 >= input.length) {
          // Could be the first half of CRLF split across chunks.
          this.pending = "\r"
        } else this.rewind = true
      } else if (ch === "\b") {
        flush()
        this.backspace()
      } else if (ch === "\t" || ch >= " ") {
        text += ch
      }
      i++
    }
    flush()
  }

  /** Plain text without escape codes, for copying. */
  toPlainText() {
    return this.lines.map((line) => line.map((s) => s.text).join("")).join("\n")
  }
}

/**
 * Parses `text` incrementally. When the new text extends the old one, only the appended part is
 * read; anything else (a reset, a new command) starts over.
 */
function useAnsiLines(text: string) {
  const ref = React.useRef<{ parser: AnsiParser; text: string } | null>(null)
  return React.useMemo(() => {
    let state = ref.current
    const extends_ =
      state !== null &&
      text.length >= state.text.length &&
      text.slice(Math.max(0, state.text.length - 64), state.text.length) === state.text.slice(-64)
    if (!state || !extends_) {
      state = { parser: new AnsiParser(), text: "" }
      ref.current = state
    }
    state.parser.push(text.slice(state.text.length))
    state.text = text
    return { lines: state.parser.lines, parser: state.parser }
  }, [text])
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const NBSP2 = "\u00a0"

/** A minute and up: "4 m 12 s", then "2 h 5 m", then "3 d 4 h", never "1 m 60 s". */
function formatLong(seconds: number) {
  const t = Math.round(seconds)
  if (t < 3600) return `${Math.floor(t / 60)}${NBSP2}m ${t % 60}${NBSP2}s`
  const h = Math.floor(t / 3600)
  if (h < 24) return `${h}${NBSP2}h ${Math.floor((t % 3600) / 60)}${NBSP2}m`
  return `${Math.floor(h / 24)}${NBSP2}d ${h % 24}${NBSP2}h`
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.max(1, Math.round(ms))}${NBSP2}ms`
  const s = ms / 1000
  if (s < 60) return `${s < 10 ? s.toFixed(1) : Math.round(s)}${NBSP2}s`
  return formatLong(s)
}

interface CopyButtonProps extends Omit<ButtonProps, "value" | "onCopy"> {
  value: string | (() => string)
  label?: string
  onCopy?: (value: string) => void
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

const TONE: Record<NonNullable<AnsiStyle["tone"]>, string> = {
  strong: "text-(color:--chatcn-fg) font-medium",
  default: "text-(color:--chatcn-fg)",
  muted: "text-(color:--chatcn-fg-muted)",
  subtle: "text-(color:--chatcn-fg-subtle)",
  red: "text-(color:--chatcn-red)",
  green: "text-(color:--chatcn-green)",
  amber: "text-(color:--chatcn-amber)",
  blue: "text-(color:--chatcn-blue)",
  purple: "text-(color:--chatcn-purple)",
  teal: "text-(color:--chatcn-teal)",
}

const BACKGROUND: Record<NonNullable<AnsiStyle["background"]>, string> = {
  fill: "bg-(color:--chatcn-fill-active)",
  red: "bg-(color:--chatcn-red-bg)",
  green: "bg-(color:--chatcn-green-bg)",
  amber: "bg-(color:--chatcn-amber-bg)",
  blue: "bg-(color:--chatcn-blue-bg)",
  purple: "bg-(color:--chatcn-purple-bg)",
  teal: "bg-(color:--chatcn-teal-bg)",
}

/** Classes for one span: kit hues tuned for both themes, so any tool's colors stay readable. */
function spanClass(style: AnsiStyle) {
  if (style.inverse) {
    return cn("bg-(color:--chatcn-fg) text-(color:--chatcn-bg) rounded-[2px]", style.bold && "font-semibold")
  }
  return cn(
    style.tone ? TONE[style.tone] : undefined,
    style.dim && !style.tone && "text-(color:--chatcn-fg-subtle)",
    style.dim && style.tone && "opacity-75",
    style.bold && "font-semibold",
    style.italic && "italic",
    style.underline && "underline decoration-1 underline-offset-2",
    style.strike && "line-through",
    style.background && cn(BACKGROUND[style.background], "rounded-[2px]"),
  )
}

function Span({ span }: { span: AnsiSpan }) {
  const className = spanClass(span.style) || undefined
  if (span.style.href && /^https?:\/\//.test(span.style.href)) {
    return (
      <a
        href={span.style.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "chatcn-focus decoration-(color:--chatcn-border-strong) hover:decoration-(color:--chatcn-fg) underline underline-offset-2",
          className,
        )}
      >
        {span.text}
      </a>
    )
  }
  return className ? <span className={className}>{span.text}</span> : span.text
}

/** Finished lines are frozen objects, so memo skips them while new output streams in. */
const Line = React.memo(function Line({ line }: { line: AnsiLine }) {
  return (
    <div data-slot="ansi-line" className="min-h-5">
      {line.map((span, i) => (
        <Span key={i} span={span} />
      ))}
    </div>
  )
})

const iconNode13: IconNode = [
  ["path", {"d":"m5.5 12.5 4.73 4.73a2.5 2.5 0 0 0 3.54 0l4.73-4.73"}],
  ["path", {"d":"M12 5v9"}],
]

const ArrowDownIcon: Icon = /* @__PURE__ */ createIcon("arrow-down", iconNode13)

/* -------------------------------------------------------------------------------------------------
 * AnsiOutput
 * -----------------------------------------------------------------------------------------------*/

function AnsiOutput({
  text,
  command,
  exitCode,
  streaming = false,
  durationMs,
  wrap = false,
  maxHeight = 320,
  maxLines = 500,
  hideHeader = false,
  className,
  ...props
}: AnsiOutputProps) {
  const { lines, parser } = useAnsiLines(text)
  const [showAll, setShowAll] = React.useState(false)
  const hidden = showAll ? 0 : Math.max(0, lines.length - maxLines)
  const shown = hidden > 0 ? lines.slice(hidden) : lines

  // Stick to the bottom while the user is there. Any upward scroll lets go immediately.
  const scrollRef = React.useRef<HTMLElement>(null)
  const stuck = React.useRef(true)
  const lastTop = React.useRef(0)
  const [detached, setDetached] = React.useState(false)

  const release = () => {
    stuck.current = false
    setDetached(true)
  }

  // Soft edges where the output continues: sideways past a long line, and above once earlier
  // lines scroll out of view. Attributes, not state: scrolling never re-renders the lines.
  const measureEdges = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const start = Math.abs(el.scrollLeft)
    el.toggleAttribute("data-scroll-start", start > 1)
    el.toggleAttribute("data-scroll-end", start + el.clientWidth < el.scrollWidth - 1)
    el.toggleAttribute("data-scroll-top", el.scrollTop > 1)
  }, [])

  React.useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && stuck.current) el.scrollTop = el.scrollHeight
    measureEdges()
  })

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measureEdges)
    observer.observe(el)
    return () => observer.disconnect()
  }, [measureEdges])

  const failed = exitCode !== undefined && exitCode !== null && exitCode !== 0
  const finished = !streaming && exitCode !== undefined && exitCode !== null
  const empty = lines.length === 0

  return (
    <div
      data-slot="ansi-output"
      data-ansi-state={streaming ? "running" : failed ? "failed" : finished ? "done" : "idle"}
      className={cn(
        "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-inset) shadow-(--chatcn-shadow-border) text-(color:--chatcn-fg) relative overflow-hidden",
        "forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {hideHeader ? null : (
        <div
          data-slot="ansi-output-header"
          className="border-(color:--chatcn-border)/70 flex h-9 items-center gap-2 border-b ps-3 pe-1"
        >
          <span className="text-[0.75rem]/[1rem] flex min-w-0 flex-1 items-baseline gap-2 font-mono">
            {command ? (
              <>
                <span aria-hidden="true" className="text-(color:--chatcn-fg-subtle) select-none">
                  $
                </span>
                <span className="text-(color:--chatcn-fg) truncate">{command}</span>
              </>
            ) : (
              <span className="text-(color:--chatcn-fg-subtle) font-sans">Output</span>
            )}
          </span>
          <span
            className={cn(
              "text-[0.75rem]/[1rem] flex shrink-0 items-center gap-1.5 tabular-nums",
              failed ? "text-(color:--chatcn-red)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            {streaming ? (
              <>
                {/* Blue means running everywhere in the kit, the same as a tool call. */}
                <Spinner className="text-(color:--chatcn-blue)" />
                Running
              </>
            ) : finished ? (
              <>
                {failed ? <CircleXIcon aria-hidden="true" className="size-3.5" /> : null}
                {`Exit ${exitCode}`}
                {durationMs !== undefined ? (
                  <span className="text-(color:--chatcn-fg-subtle)">{formatDuration(durationMs)}</span>
                ) : null}
              </>
            ) : null}
          </span>
          <CopyButton
            size="icon-xs"
            label="Copy output"
            value={() => parser.toPlainText()}
            disabled={empty}
            className="pointer-coarse:size-11"
          />
        </div>
      )}

      <section
        ref={scrollRef}
        aria-label={command ? `Output of ${command}` : "Command output"}
        // Scrollable regions must be reachable by keyboard.
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region
        tabIndex={0}
        onWheel={(event) => {
          if (event.deltaY < 0) release()
        }}
        onScroll={(event) => {
          const el = event.currentTarget
          const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 8
          if (el.scrollTop < lastTop.current - 1 && !atBottom) release()
          else if (atBottom && !stuck.current) {
            stuck.current = true
            setDetached(false)
          }
          lastTop.current = el.scrollTop
          measureEdges()
        }}
        style={{ maxHeight }}
        className={cn(
          "text-[0.75rem]/[1rem] chatcn-scroll overflow-auto px-3 py-2.5 font-mono leading-5 [overflow-anchor:none]",
          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
          wrap ? "break-all whitespace-pre-wrap" : "whitespace-pre",
          "[--edge-end:black] [--edge-start:black] [--edge-top:black] [--fade-end:0px] [--fade-start:0px] [--fade-top:0px]",
          "data-[scroll-start]:[--edge-start:transparent] data-[scroll-start]:[--fade-start:1.5rem]",
          "data-[scroll-end]:[--edge-end:transparent] data-[scroll-end]:[--fade-end:1.5rem]",
          "data-[scroll-top]:[--edge-top:transparent] data-[scroll-top]:[--fade-top:1.25rem]",
          "[mask-image:linear-gradient(to_right,var(--edge-start),black_var(--fade-start),black_calc(100%-var(--fade-end)),var(--edge-end)),linear-gradient(to_bottom,var(--edge-top),black_var(--fade-top))]",
          "rtl:[mask-image:linear-gradient(to_left,var(--edge-start),black_var(--fade-start),black_calc(100%-var(--fade-end)),var(--edge-end)),linear-gradient(to_bottom,var(--edge-top),black_var(--fade-top))]",
          "[mask-composite:intersect]",
          // The focus ring is drawn inside the box, so the fades step aside while it shows.
          "focus-visible:[mask-image:none]",
        )}
      >
        {hidden > 0 ? (
          <button
            type="button"
            onClick={() => {
              stuck.current = false
              setShowAll(true)
            }}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) mb-1 font-sans",
              "decoration-(color:--chatcn-border-strong) hover:text-(color:--chatcn-fg) underline underline-offset-2",
            )}
          >
            {`Show full output (${hidden.toLocaleString()} earlier ${hidden === 1 ? "line" : "lines"})`}
          </button>
        ) : null}
        {empty ? (
          <div className="text-(color:--chatcn-fg-subtle) min-h-5 font-sans">
            {streaming ? "Waiting for output…" : "No output"}
          </div>
        ) : (
          <div className="w-max min-w-full">
            {shown.map((line, i) => (
              <Line key={hidden + i} line={line} />
            ))}
          </div>
        )}
      </section>

      {streaming ? (
        <button
          type="button"
          tabIndex={detached ? 0 : -1}
          aria-hidden={!detached}
          onClick={() => {
            const el = scrollRef.current
            stuck.current = true
            setDetached(false)
            if (el) el.scrollTop = el.scrollHeight
          }}
          className={cn(
            "chatcn-focus chatcn-press bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-md) text-[0.75rem]/[1rem] text-(color:--chatcn-fg) absolute end-3 bottom-3",
            "rounded-(--chatcn-radius-sm) inline-flex h-7 items-center gap-1.5 px-2.5 font-medium [&_svg]:size-3.5",
            "ease-(--chatcn-ease-out) transition-[opacity,translate,scale] duration-150",
            detached ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
            "motion-reduce:translate-y-0",
          )}
        >
          <ArrowDownIcon />
          Latest output
        </button>
      ) : null}

      {/* Announce the end, not every line. */}
      <span aria-live="polite" className="sr-only">
        {finished
          ? failed
            ? `Command failed with exit code ${exitCode}`
            : "Command finished"
          : ""}
      </span>
    </div>
  )
}

function DeployStepRow({
  step,
  logMaxHeight,
}: {
  step: DeployStep
  logMaxHeight: number | string
}) {
  const running = step.status === "running"
  const hasLog = running || (step.log !== undefined && step.log.length > 0)
  // The running step tails its log and a failed step opens on its own. A toggle by the user
  // holds until the step changes state, then the step decides again.
  const [userOpen, setUserOpen] = React.useState<boolean>()
  const [seen, setSeen] = React.useState(step.status)
  if (seen !== step.status) {
    setSeen(step.status)
    setUserOpen(undefined)
  }
  const open = hasLog && (userOpen ?? (running || step.status === "failed"))
  const quiet = step.status === "queued" || step.status === "skipped" || step.status === "canceled"

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={(next) => setUserOpen(next)}
      render={<li />}
      data-slot="deploy-status-step"
      data-step-state={step.status}
      className="group/step flex flex-col"
    >
      <Collapsible.Trigger
        disabled={!hasLog}
        className={cn(
          "rounded-(--chatcn-radius-md) flex h-8 w-full min-w-0 items-center gap-2.5 px-2 text-start outline-none select-none pointer-coarse:h-11",
          "ease-(--chatcn-ease-standard) transition-colors duration-150",
          "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
          hasLog ? "hover:bg-(color:--chatcn-fill-hover) cursor-default" : "cursor-default",
        )}
      >
        <DeployGlyph kind={step.status} />
        <span
          className={cn(
            "text-[0.8125rem]/[1.25rem] min-w-0 flex-1 truncate",
            quiet ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
            running && "font-medium",
          )}
        >
          {step.name}
        </span>
        <StepTime step={step} />
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
            "group-data-[open]/step:rotate-180",
            !hasLog && "invisible",
          )}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel
        className={cn(
          "h-(--collapsible-panel-height) overflow-hidden",
          "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
          "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[starting-style]:h-0 data-[starting-style]:opacity-0",
        )}
      >
        <div className="ps-8 pe-2 pt-0.5 pb-2">
          <AnsiOutput
            text={step.log ?? ""}
            streaming={running}
            hideHeader
            maxHeight={logMaxHeight}
            // The live tail reserves its full height, so lines arriving never push the card.
            style={running ? { minHeight: logMaxHeight } : undefined}
            aria-label={`${step.name} log`}
            // Inside the card the log is a well, not a second card: fill only, no ring.
            className="rounded-(--chatcn-radius-md) shadow-none"
          />
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

const iconNode14: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12.72 3.8a11.9 11.9 0 0 1 0 16.4 1 1 0 0 1-1.44 0 11.9 11.9 0 0 1 0-16.4 1 1 0 0 1 1.44 0"}],
  ["path", {"d":"M3 12h2.25"}],
  ["path", {"d":"M10.75 12h2.5"}],
  ["path", {"d":"M18.75 12H21"}],
]

const GlobeIcon: Icon = /* @__PURE__ */ createIcon("globe", iconNode14)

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
  ["path", {"d":"M8.25 9h6.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"}],
  ["path", {"d":"M8.25 4.5 5.16 7.59a2 2 0 0 0 0 2.82l3.09 3.09"}],
]

const Undo2Icon: Icon = /* @__PURE__ */ createIcon("undo-2", iconNode15)

/* -------------------------------------------------------------------------------------------------
 * Rollback: a confirming second step in place of a dialog
 * -----------------------------------------------------------------------------------------------*/

function RollbackControl({
  previous,
  onRollback,
  rollingBack,
  environment,
  onConfirmingChange,
}: {
  previous: DeployPrevious
  onRollback: (previous: DeployPrevious) => void
  rollingBack?: boolean
  environment: DeployEnvironment
  onConfirmingChange: (confirming: boolean) => void
}) {
  const [confirming, setConfirming] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const short = previous.commit.slice(0, 7)
  const focusAfter = React.useRef<"cancel" | "trigger" | null>(null)

  const set = (next: boolean, focus: "cancel" | "trigger" | null) => {
    focusAfter.current = focus
    setConfirming(next)
    onConfirmingChange(next)
  }

  React.useEffect(() => {
    if (focusAfter.current === "cancel") cancelRef.current?.focus({ preventScroll: true })
    else if (focusAfter.current === "trigger") triggerRef.current?.focus({ preventScroll: true })
    focusAfter.current = null
  }, [confirming])

  if (rollingBack) {
    return (
      // A status, not a dead button: it stays readable while the rollback runs.
      <span
        role="status"
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) inline-flex h-8 items-center gap-2 px-2.5 font-medium tabular-nums pointer-coarse:h-11"
      >
        <Spinner className="text-(color:--chatcn-fg)" />
        Rolling back to <span className="font-mono">{short}</span>
      </span>
    )
  }

  if (!confirming) {
    return (
      <Button
        ref={triggerRef}
        size="sm"
        className="pointer-coarse:h-11"
        onClick={() => set(true, "cancel")}
      >
        <Undo2Icon />
        Roll back to <span className="font-mono tabular-nums">{short}</span>
      </Button>
    )
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics to a toolbar row
    <div
      role="group"
      aria-label="Confirm rollback"
      data-slot="deploy-status-rollback-confirm"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation()
          set(false, "trigger")
        }
      }}
      className="flex min-w-0 flex-1 items-center gap-1.5"
    >
      <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) min-w-0 flex-1 truncate ps-1.5">
        {ENV_NAME[environment]} will serve <span className="text-(color:--chatcn-fg) font-mono">{short}</span>
        {previous.label ? ` from ${previous.label}` : null} again.
      </span>
      <Button
        ref={cancelRef}
        size="sm"
        className="pointer-coarse:h-11"
        onClick={() => set(false, "trigger")}
      >
        Cancel
      </Button>
      <Button
        size="sm"
        variant="solid"
        className="pointer-coarse:h-11"
        onClick={() => {
          set(false, null)
          onRollback(previous)
        }}
      >
        Confirm rollback
      </Button>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * DeployStatus
 * -----------------------------------------------------------------------------------------------*/

/**
 * A deployment the agent started: the overall status and time, each step with its duration, a
 * live log tail for the running step, the URL once ready, and Cancel, Redeploy or Roll back.
 */
export function DeployStatus({
  status,
  environment = "preview",
  commit,
  commitMessage,
  branch,
  steps,
  url,
  startedAt,
  durationMs,
  errorText,
  previousDeploy,
  onCancel,
  onRetry,
  onRollback,
  rollingBack,
  title,
  logMaxHeight = 168,
  variant = "card",
  actions,
  className,
  ...props
}: DeployStatusProps) {
  const building = status === "building"
  const total = useChatcnElapsed({
    running: building,
    startedAt,
    durationMs: durationMs ?? summedDuration(steps),
  })
  const [confirming, setConfirming] = React.useState(false)
  const label = headerLabel(status, environment, steps)
  const short = commit?.slice(0, 7)

  const totalText =
    status === "queued" || status === "canceled"
      ? null
      : total.ms === undefined
        ? null
        : building
          ? formatChatcnDuration(total.ms, { precise: false })
          : formatChatcnDuration(total.ms)

  const canRollback =
    Boolean(onRollback && previousDeploy) &&
    ((status === "ready" && environment === "production") || status === "failed")
  const canCancel = Boolean(onCancel) && (status === "queued" || building)
  const canRetry = Boolean(onRetry) && (status === "failed" || status === "canceled")
  const hasFooter = canRollback || canCancel || canRetry || Boolean(actions)

  const announcement =
    status === "ready"
      ? `${label}${url ? ` at ${displayUrl(url)}` : ""}`
      : status === "failed" || status === "canceled"
        ? label
        : ""

  return (
    <div
      data-slot="deploy-status"
      data-deploy-status-state={status}
      data-environment={environment}
      data-variant={variant}
      aria-busy={building || undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex min-w-0 flex-col",
        variant === "card" &&
          "rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) overflow-hidden forced-colors:outline-1 forced-colors:outline-solid",
        className,
      )}
      {...props}
    >
      {/* Header: status, then what is being deployed. */}
      <div className="flex flex-col pb-2">
        <div className="flex h-10 min-w-0 items-center gap-2.5 ps-3.5 pe-3.5 pointer-coarse:h-11">
          <DeployGlyph kind={KIND_OF[status]} />
          <span className="min-w-0 flex-1 truncate font-medium">
            {title ??
              (building ? (
                <ShimmerText>{label}</ShimmerText>
              ) : (
                <span className={status === "failed" ? "text-(color:--chatcn-red)" : undefined}>{label}</span>
              ))}
          </span>
          {totalText ? (
            <span dir="ltr" className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
              {totalText}
            </span>
          ) : null}
        </div>
        {branch || short || commitMessage ? (
          <div className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) -mt-1.5 flex min-w-0 items-center gap-x-3 ps-[2.625rem] pe-3.5 [&_svg]:size-3.5">
            <span className="shrink-0">{ENV_NAME[environment]}</span>
            {branch ? (
              <span className="flex max-w-[45%] min-w-0 shrink-0 items-center gap-1">
                <GitBranchIcon aria-hidden="true" className="shrink-0" />
                <span className="text-(color:--chatcn-fg-muted) truncate font-mono">{branch}</span>
              </span>
            ) : null}
            {short ? (
              <span className="flex min-w-0 flex-1 items-center gap-1">
                <GitCommitHorizontalIcon aria-hidden="true" className="shrink-0" />
                <span className="text-(color:--chatcn-fg-muted) shrink-0 font-mono tabular-nums">
                  {short}
                </span>
                {commitMessage ? <span className="ms-1 truncate">{commitMessage}</span> : null}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {steps && steps.length > 0 ? (
        <ol aria-label="Deploy steps" className="flex flex-col px-1.5 pb-1.5">
          {steps.map((step) => (
            <DeployStepRow key={step.id} step={step} logMaxHeight={logMaxHeight} />
          ))}
        </ol>
      ) : null}

      {status === "ready" && url ? (
        <div
          data-slot="deploy-status-url"
          className="bg-(color:--chatcn-inset) rounded-(--chatcn-radius-md) mx-3.5 mb-3.5 flex h-9 min-w-0 items-center gap-2 ps-3 pe-1"
        >
          <GlobeIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-3.5 shrink-0" />
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className="chatcn-focus text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) rounded-(--chatcn-radius-xs) min-w-0 flex-1 truncate font-mono underline-offset-2 hover:underline"
          >
            {displayUrl(url)}
          </a>
          <Tooltip content="Copy URL">
            <CopyButton
              size="icon-sm"
              value={url}
              label="Copy URL"
              className="pointer-coarse:size-11"
            />
          </Tooltip>
          <Tooltip content={environment === "production" ? "Open site" : "Open preview"}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={environment === "production" ? "Open site" : "Open preview"}
              className={cn(buttonVariants({ size: "icon-sm" }), "pointer-coarse:size-11")}
            >
              <ExternalLinkIcon className="rtl:-scale-x-100" />
            </a>
          </Tooltip>
        </div>
      ) : null}

      {status === "failed" && errorText ? (
        <div
          data-slot="deploy-status-error"
          className={cn(
            "rounded-(--chatcn-radius-md) bg-(color:--chatcn-red-bg) mx-3.5 mb-3.5 px-3 py-2",
            "text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) text-pretty",
          )}
        >
          {errorText}
        </div>
      ) : null}

      {hasFooter ? (
        <div className="border-(color:--chatcn-border) flex min-h-10 items-center gap-1.5 border-t px-2 py-1.5">
          {confirming ? null : actions}
          {canRollback && previousDeploy && onRollback ? (
            <RollbackControl
              previous={previousDeploy}
              onRollback={onRollback}
              rollingBack={rollingBack}
              environment={environment}
              onConfirmingChange={setConfirming}
            />
          ) : null}
          {confirming ? null : (
            <>
              <span className="flex-1" />
              {canCancel ? (
                <Button size="sm" className="pointer-coarse:h-11" onClick={onCancel}>
                  <CircleStopIcon />
                  Cancel deploy
                </Button>
              ) : null}
              {canRetry ? (
                <Button size="sm" variant="solid" className="pointer-coarse:h-11" onClick={onRetry}>
                  <RotateCcwIcon />
                  Redeploy
                </Button>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      {/* Announce the outcome once, never each step or tick. */}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export default DeployStatus
