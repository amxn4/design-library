"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-sm-hover:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px -1px oklch(0 0 0 / 0.08), 0 2px 4px oklch(0 0 0 / 0.06);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-sm-hover:0 0 0 1px oklch(1 0 0 / 0.12), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-workflow")) {
  const style = document.createElement("style")
  style.id = "chatcn-workflow"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Status
 *
 * One vocabulary for plan steps, todos and tasks. It maps one to one onto Claude Code TodoWrite
 * (`pending`, `in_progress`, `completed`) and adds the states a real run also hits.
 * -----------------------------------------------------------------------------------------------*/

export type TaskStatus =
  | "pending"
  | "in-progress"
  | "done"
  | "blocked"
  | "skipped"
  | "failed"
  | "cancelled"

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface WorkflowNode {
  id: string
  label: string
  /** Mono context under the label: the tool, the model, the file. */
  detail?: string
  status: TaskStatus
  /** Text at the end of the node. Replaces the timer. */
  meta?: React.ReactNode
  /** Final run time in ms, shown once done, with a decimal under 10 s. */
  durationMs?: number
  /** Epoch ms when the node started. Ticks in whole seconds while in progress. */
  startedAt?: number
  /** Manual position of the node's top-left corner in px. Omit both for automatic layout. */
  x?: number
  y?: number
}

export interface WorkflowEdge {
  from: string
  to: string
  /** A word on the edge: "approved", "on failure". */
  label?: string
}

export interface WorkflowProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  /**
   * Animate the edges flowing into running nodes. Defaults to true while any node is in
   * progress. Static under reduced motion.
   */
  running?: boolean
  selectedId?: string
  onSelect?: (id: string) => void
  /** Drag to pan, Ctrl or Cmd plus wheel (or pinch) to zoom, with zoom controls. */
  interactive?: boolean
  /** Viewport height when interactive. Defaults to the graph's own height, capped at 480. */
  height?: number
  /** Accessible name of the graph. */
  label?: string
  nodeWidth?: number
  nodeHeight?: number
}

interface Placed extends WorkflowNode {
  px: number
  py: number
  rank: number
}

const GAP_Y = 16

const PAD = 16

/* -------------------------------------------------------------------------------------------------
 * Layout: a layered left-to-right layout. Each node's column is its longest path from a source,
 * rows follow the order you pass nodes in, and short columns center against the tallest.
 * -----------------------------------------------------------------------------------------------*/

const GAP_X = 48

function layout(nodes: WorkflowNode[], edges: WorkflowEdge[], w: number, h: number) {
  const ids = new Set(nodes.map((n) => n.id))
  const incoming = new Map<string, string[]>()
  for (const n of nodes) incoming.set(n.id, [])
  for (const e of edges) {
    if (ids.has(e.from) && ids.has(e.to)) incoming.get(e.to)?.push(e.from)
  }
  const rank = new Map<string, number>()
  const visiting = new Set<string>()
  const rankOf = (id: string): number => {
    const known = rank.get(id)
    if (known !== undefined) return known
    // A cycle back to a node being ranked counts as a source, so loops never hang the layout.
    if (visiting.has(id)) return 0
    visiting.add(id)
    const parents = incoming.get(id) ?? []
    const r = parents.length === 0 ? 0 : Math.max(...parents.map(rankOf)) + 1
    visiting.delete(id)
    rank.set(id, r)
    return r
  }
  const columns: WorkflowNode[][] = []
  for (const n of nodes) {
    const r = rankOf(n.id)
    if (!columns[r]) columns[r] = []
    columns[r]?.push(n)
  }
  const tallest = Math.max(1, ...columns.map((c) => c?.length ?? 0))
  const placed: Placed[] = []
  columns.forEach((column, r) => {
    if (!column) return
    const offset = ((tallest - column.length) * (h + GAP_Y)) / 2
    column.forEach((n, row) => {
      placed.push({
        ...n,
        rank: r,
        px: n.x ?? PAD + r * (w + GAP_X),
        py: n.y ?? PAD + offset + row * (h + GAP_Y),
      })
    })
  })
  const width = Math.max(0, ...placed.map((p) => p.px + w)) + PAD
  const height = Math.max(0, ...placed.map((p) => p.py + h)) + PAD
  return { placed, width, height }
}

type EdgeState = "pending" | "done" | "active" | "failed"

function edgeState(from?: WorkflowNode, to?: WorkflowNode): EdgeState {
  if (!from || !to) return "pending"
  if (to.status === "failed" && from.status === "done") return "failed"
  if (from.status === "done" && to.status === "in-progress") return "active"
  if (from.status === "done" && to.status !== "pending" && to.status !== "blocked") return "done"
  return "pending"
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  )
}

/* -------------------------------------------------------------------------------------------------
 * Edge
 * -----------------------------------------------------------------------------------------------*/

/**
 * One edge. The active one (into a running node) carries a dashed overlay whose dash offset flows
 * toward the target while the workflow runs: direction without decoration. The flow uses the Web
 * Animations API, stops when the run stops and never starts under reduced motion.
 */
function WorkflowEdgePath({
  d,
  state,
  flowing,
}: {
  d: string
  state: EdgeState
  flowing: boolean
}) {
  const flowRef = React.useRef<SVGPathElement>(null)
  React.useEffect(() => {
    const path = flowRef.current
    if (!path || !flowing || prefersReducedMotion() || typeof path.animate !== "function") return
    const animation = path.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -12 }], {
      duration: 700,
      iterations: Number.POSITIVE_INFINITY,
      easing: "linear",
    })
    return () => animation.cancel()
  }, [flowing])

  return (
    <g data-edge-state={state}>
      <path
        d={d}
        fill="none"
        strokeWidth={1.25}
        strokeLinecap="round"
        className={cn(
          state === "pending" && "stroke-(color:--chatcn-border-strong)",
          state === "done" && "stroke-(color:--chatcn-fg-faint)",
          state === "active" &&
            (flowing ? "stroke-(color:--chatcn-border-strong)" : "stroke-(color:--chatcn-fg-faint)"),
          state === "failed" && "stroke-(color:--chatcn-fg-faint)",
        )}
      />
      {state === "active" && flowing ? (
        <path
          ref={flowRef}
          d={d}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeDasharray="4 8"
          className="stroke-(color:--chatcn-fg) motion-reduce:[stroke-dasharray:none]"
        />
      ) : null}
    </g>
  )
}

const RADIUS = 8

/** An orthogonal path with rounded corners, from a source's right port to a target's left port. */
function edgePath(x1: number, y1: number, x2: number, y2: number) {
  const dy = y2 - y1
  if (Math.abs(dy) < 1) return `M ${x1} ${y1} H ${x2}`
  if (x2 <= x1 + RADIUS * 2) {
    // Backwards or cramped: a soft curve reads better than a knot of corners.
    const c = Math.max(40, (x1 - x2) / 2 + 40)
    return `M ${x1} ${y1} C ${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`
  }
  const mx = x1 + (x2 - x1) / 2
  const r = Math.min(RADIUS, Math.abs(dy) / 2, (x2 - x1) / 2)
  const s = Math.sign(dy)
  return [
    `M ${x1} ${y1}`,
    `H ${mx - r}`,
    `Q ${mx} ${y1} ${mx} ${y1 + s * r}`,
    `V ${y2 - s * r}`,
    `Q ${mx} ${y2} ${mx + r} ${y2}`,
    `H ${x2}`,
  ].join(" ")
}

interface TaskStatusGlyphProps {
  status: TaskStatus
  className?: string
}

/**
 * Remembers whether a value has changed since mount, so a list of 40 finished todos mounts still
 * and only a todo that finishes while you watch plays its check.
 */
function useChangedSinceMount<T>(value: T) {
  const first = React.useRef(value)
  const changed = React.useRef(false)
  if (!Object.is(value, first.current)) changed.current = true
  return changed.current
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

function prefersReducedMotion2() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  )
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
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode)

/**
 * The check inside the done disc. When it appears after a real change it draws itself with a
 * 180 ms stroke, the one moment of reward in a plan. Static under reduced motion.
 */
function DrawnCheck({ draw }: { draw: boolean }) {
  const ref = React.useRef<SVGSVGElement>(null)
  React.useLayoutEffect(() => {
    if (!draw || prefersReducedMotion2()) return
    const path = ref.current?.querySelector("path")
    if (!path || typeof path.animate !== "function") return
    const length = path.getTotalLength()
    const animation = path.animate(
      [
        { strokeDasharray: `${length}`, strokeDashoffset: `${length}` },
        { strokeDasharray: `${length}`, strokeDashoffset: "0" },
      ],
      { duration: 180, delay: 40, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" },
    )
    return () => animation.cancel()
  }, [draw])
  return <CheckIcon ref={ref} absoluteStrokeWidth strokeWidth={1.75} className="size-2.5" />
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M8 12h8"}],
]

const CircleMinusIcon: Icon = /* @__PURE__ */ createIcon("circle-minus", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode5)

/**
 * A 16 px status glyph built on one 14 px circle: a ring waiting, a spinner working, an ink disc
 * with a check when done. Blocked, skipped, failed and cancelled use circled icons of the same
 * size, so a column of mixed states stays perfectly aligned.
 */
function TaskStatusGlyph({ status, className }: TaskStatusGlyphProps) {
  const changed = useChangedSinceMount(status)
  let glyph: React.ReactNode
  let tone = "text-(color:--chatcn-fg-subtle)"

  switch (status) {
    case "in-progress":
      glyph = <Spinner className="size-3.5" />
      tone = "text-(color:--chatcn-blue)"
      break
    case "done":
      glyph = (
        <span className="bg-(color:--chatcn-green) text-(color:--chatcn-bg) grid size-3.5 place-items-center rounded-full">
          <DrawnCheck draw={changed} />
        </span>
      )
      break
    case "blocked":
      glyph = <CircleMinusIcon className="size-4" />
      tone = "text-(color:--chatcn-amber)"
      break
    case "skipped":
      glyph = <CircleDashedIcon className="size-4" />
      tone = "text-(color:--chatcn-fg-faint)"
      break
    case "failed":
      glyph = <CircleXIcon className="size-4" />
      tone = "text-(color:--chatcn-red)"
      break
    case "cancelled":
      glyph = <CircleStopIcon className="size-4" />
      break
    default:
      glyph = (
        <span className="size-3.5 rounded-full shadow-[inset_0_0_0_1.5px_var(--chatcn-border-strong)]" />
      )
  }

  return (
    <span
      aria-hidden="true"
      data-slot="task-status"
      data-task-status={status}
      className={cn("relative grid size-4 shrink-0 place-items-center", tone, className)}
    >
      <span
        key={status}
        className={cn(
          "grid place-items-center",
          changed && "motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]",
        )}
      >
        {glyph}
      </span>
    </span>
  )
}

const TASK_STATUS_TEXT: Record<TaskStatus, string> = {
  pending: "Pending",
  "in-progress": "In progress",
  done: "Done",
  blocked: "Blocked",
  skipped: "Skipped",
  failed: "Failed",
  cancelled: "Cancelled",
}

interface StepTimerProps extends Omit<React.ComponentProps<"span">, "children" | "prefix"> {
  /** True while the step runs. The counter ticks once per second, in whole seconds. */
  running?: boolean
  /** Epoch ms when the step started. Measured from the first running render when omitted. */
  startedAt?: number
  /** Final duration. Shown once `running` is false. */
  durationMs?: number
  /**
   * Hide the live counter until this much time has passed, so quick steps never flash a timer.
   * Defaults to 1000 ms.
   */
  showAfter?: number
  /** Shown while running before `showAfter`, for example "Running". Nothing by default. */
  placeholder?: React.ReactNode
  /** Format for the final duration: `precise` keeps decimals under 10 s. Defaults to true. */
  precise?: boolean
  /** Text before the time, for example "Thought for". */
  prefix?: React.ReactNode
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

function isoDuration(ms: number) {
  return `PT${Math.max(0, Math.round(ms / 100) / 10)}S`
}

/**
 * Elapsed and final duration for a step, set in tabular figures so the width never jitters.
 * Not a live region: a timer that speaks every second is noise. Announce completion elsewhere.
 */
function StepTimer({
  running = false,
  startedAt,
  durationMs,
  showAfter = 1000,
  placeholder = null,
  precise = true,
  prefix,
  className,
  ...props
}: StepTimerProps) {
  const { ms } = useChatcnElapsed({ running, startedAt, durationMs })

  let time: string | null = null
  if (running && ms !== undefined && ms >= showAfter)
    time = formatChatcnDuration(ms, { precise: false })
  else if (!running && ms !== undefined) time = formatChatcnDuration(ms, { precise })
  const content = time ?? (running ? placeholder : null)

  if (content === null || content === undefined) return null

  return (
    <span
      data-slot="step-timer"
      data-running={running ? "" : undefined}
      role={running ? "timer" : undefined}
      className={cn("text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) tabular-nums", className)}
      {...props}
    >
      {/* The placeholder stands alone; a prefix only reads well in front of a time. */}
      {prefix && time !== null ? <>{prefix} </> : null}
      {time !== null && ms !== undefined ? <time dateTime={isoDuration(ms)}>{time}</time> : content}
    </span>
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

const iconNode6: IconNode = [
  ["path", {"d":"M5 12h14"}],
]

const MinusIcon: Icon = /* @__PURE__ */ createIcon("minus", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M3 8.5V6a3 3 0 0 1 3-3h2.5"}],
  ["path", {"d":"M15.5 3H18a3 3 0 0 1 3 3v2.5"}],
  ["path", {"d":"M21 15.5V18a3 3 0 0 1-3 3h-2.5"}],
  ["path", {"d":"M8.5 21H6a3 3 0 0 1-3-3v-2.5"}],
]

const MaximizeIcon: Icon = /* @__PURE__ */ createIcon("maximize", iconNode8)

/* -------------------------------------------------------------------------------------------------
 * Workflow
 * -----------------------------------------------------------------------------------------------*/

/**
 * A node graph of an agent workflow with live status. Nodes are real buttons on a roving tab
 * stop: Tab enters the graph, arrow keys follow the edges and the columns. Edges are SVG paths
 * with rounded corners. No dependencies.
 */
export function Workflow({
  nodes,
  edges,
  running: runningProp,
  selectedId,
  onSelect,
  interactive = false,
  height: heightProp,
  label = "Workflow",
  nodeWidth = 184,
  nodeHeight = 52,
  className,
  ...props
}: WorkflowProps) {
  const { placed, width, height } = React.useMemo(
    () => layout(nodes, edges, nodeWidth, nodeHeight),
    [nodes, edges, nodeWidth, nodeHeight],
  )
  const byId = React.useMemo(() => new Map(placed.map((p) => [p.id, p])), [placed])
  const running = runningProp ?? nodes.some((n) => n.status === "in-progress")
  const [focusId, setFocusId] = React.useState<string | undefined>(
    () => nodes.find((n) => n.status === "in-progress")?.id ?? nodes[0]?.id,
  )
  const tabStop = byId.has(focusId ?? "") ? focusId : placed[0]?.id
  const nodeRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const viewportRef = React.useRef<HTMLDivElement>(null)

  /* Pan and zoom ------------------------------------------------------------------------------ */
  const viewHeight = heightProp ?? Math.min(480, height)
  const [view, setView] = React.useState({ x: 0, y: 0, k: 1 })
  const [panning, setPanning] = React.useState(false)
  const pan = React.useRef<{ id: number; x: number; y: number; vx: number; vy: number } | null>(
    null,
  )

  const fit = React.useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    const k = Math.min(1, el.clientWidth / width, viewHeight / height)
    setView({ k, x: (el.clientWidth - width * k) / 2, y: (viewHeight - height * k) / 2 })
  }, [width, height, viewHeight])

  React.useLayoutEffect(() => {
    if (interactive) fit()
  }, [interactive, fit])

  const zoomTo = (k: number, cx?: number, cy?: number) => {
    const el = viewportRef.current
    if (!el) return
    const next = Math.max(0.4, Math.min(2, k))
    const ox = cx ?? el.clientWidth / 2
    const oy = cy ?? viewHeight / 2
    setView((v) => ({
      k: next,
      x: ox - ((ox - v.x) / v.k) * next,
      y: oy - ((oy - v.y) / v.k) * next,
    }))
  }

  // Ctrl or Cmd plus wheel zooms (trackpad pinch arrives this way). A plain wheel scrolls the page.
  React.useEffect(() => {
    const el = viewportRef.current
    if (!el || !interactive) return
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const rect = el.getBoundingClientRect()
      setView((v) => {
        const k = Math.max(0.4, Math.min(2, v.k * Math.exp(-event.deltaY * 0.01)))
        const ox = event.clientX - rect.left
        const oy = event.clientY - rect.top
        return { k, x: ox - ((ox - v.x) / v.k) * k, y: oy - ((oy - v.y) / v.k) * k }
      })
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [interactive])

  /** Keeps a node focused with the keyboard inside the viewport. */
  const reveal = (id: string) => {
    const el = viewportRef.current
    const node = byId.get(id)
    if (!interactive || !el || !node) return
    setView((v) => {
      const left = node.px * v.k + v.x
      const top = node.py * v.k + v.y
      const right = left + nodeWidth * v.k
      const bottom = top + nodeHeight * v.k
      let { x, y } = v
      if (left < PAD) x += PAD - left
      else if (right > el.clientWidth - PAD) x -= right - (el.clientWidth - PAD)
      if (top < PAD) y += PAD - top
      else if (bottom > viewHeight - PAD) y -= bottom - (viewHeight - PAD)
      return x === v.x && y === v.y ? v : { ...v, x, y }
    })
  }

  /* Keyboard ---------------------------------------------------------------------------------- */
  const focusNode = (id: string | undefined) => {
    if (!id) return
    setFocusId(id)
    reveal(id)
    nodeRefs.current.get(id)?.focus({ preventScroll: interactive })
  }

  const neighbor = (id: string, key: string): string | undefined => {
    const node = byId.get(id)
    if (!node) return undefined
    const nearest = (candidates: Placed[]) =>
      candidates.sort(
        (a, b) =>
          Math.abs(a.py - node.py) - Math.abs(b.py - node.py) ||
          Math.abs(a.px - node.px) - Math.abs(b.px - node.px),
      )[0]?.id
    if (key === "ArrowRight" || key === "ArrowLeft") {
      const forward = key === "ArrowRight"
      const linked = edges
        .filter((e) => (forward ? e.from === id : e.to === id))
        .map((e) => byId.get(forward ? e.to : e.from))
        .filter((n): n is Placed => n !== undefined)
      if (linked.length > 0) return nearest(linked)
      return nearest(placed.filter((p) => (forward ? p.px > node.px : p.px < node.px)))
    }
    const down = key === "ArrowDown"
    const column = placed
      .filter(
        (p) => Math.abs(p.px - node.px) < nodeWidth / 2 && (down ? p.py > node.py : p.py < node.py),
      )
      .sort((a, b) => (down ? a.py - b.py : b.py - a.py))
    return column[0]?.id
  }

  const contentStyle: React.CSSProperties = interactive
    ? {
        width,
        height,
        transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
        transformOrigin: "0 0",
      }
    : { width, height }

  return (
    <div
      data-slot="workflow"
      data-running={running ? "" : undefined}
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) relative min-w-0", className)}
      {...props}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: a graph viewport, not a form group */}
      <div
        ref={viewportRef}
        role="group"
        aria-roledescription="workflow graph"
        aria-label={label}
        data-panning={panning ? "" : undefined}
        className={cn(
          "relative min-w-0",
          interactive
            ? "cursor-grab touch-none overflow-hidden data-[panning]:cursor-grabbing"
            : "chatcn-scroll overflow-x-auto overscroll-x-contain",
        )}
        style={interactive ? { height: viewHeight } : undefined}
        onPointerDown={(event) => {
          if (!interactive || event.button !== 0) return
          if ((event.target as HTMLElement).closest("[data-slot=workflow-node]")) return
          event.currentTarget.setPointerCapture(event.pointerId)
          pan.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            vx: view.x,
            vy: view.y,
          }
          setPanning(true)
        }}
        onPointerMove={(event) => {
          const p = pan.current
          if (!p || p.id !== event.pointerId) return
          setView((v) => ({ ...v, x: p.vx + event.clientX - p.x, y: p.vy + event.clientY - p.y }))
        }}
        onPointerUp={() => {
          pan.current = null
          setPanning(false)
        }}
        onPointerCancel={() => {
          pan.current = null
          setPanning(false)
        }}
      >
        <div className="relative" style={contentStyle}>
          <svg
            aria-hidden="true"
            width={width}
            height={height}
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {edges.map((edge) => {
              const from = byId.get(edge.from)
              const to = byId.get(edge.to)
              if (!from || !to) return null
              const x1 = from.px + nodeWidth
              const y1 = from.py + nodeHeight / 2
              const x2 = to.px
              const y2 = to.py + nodeHeight / 2
              const state = edgeState(from, to)
              return (
                <WorkflowEdgePath
                  key={`${edge.from}->${edge.to}`}
                  d={edgePath(x1, y1, x2, y2)}
                  state={state}
                  flowing={running && state === "active"}
                />
              )
            })}
          </svg>

          {edges.map((edge) => {
            const from = byId.get(edge.from)
            const to = byId.get(edge.to)
            if (!edge.label || !from || !to) return null
            const x = (from.px + nodeWidth + to.px) / 2
            const y = (from.py + to.py) / 2 + nodeHeight / 2
            return (
              <span
                key={`label-${edge.from}->${edge.to}`}
                aria-hidden="true"
                className="bg-(color:--chatcn-card) shadow-(--chatcn-shadow-border) rounded-(--chatcn-radius-xs) text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 px-1 leading-4 whitespace-nowrap"
                style={{ left: x, top: y }}
              >
                {edge.label}
              </span>
            )
          })}

          {placed.map((node) => {
            const selected = node.id === selectedId
            const current = node.status === "in-progress"
            return (
              <button
                key={node.id}
                ref={(el) => {
                  if (el) nodeRefs.current.set(node.id, el)
                  else nodeRefs.current.delete(node.id)
                }}
                type="button"
                data-slot="workflow-node"
                data-task-status={node.status}
                data-selected={selected ? "" : undefined}
                tabIndex={node.id === tabStop ? 0 : -1}
                aria-pressed={onSelect ? selected : undefined}
                onFocus={() => setFocusId(node.id)}
                onClick={() => onSelect?.(node.id)}
                onKeyDown={(event) => {
                  let next: string | undefined
                  if (event.key.startsWith("Arrow")) next = neighbor(node.id, event.key)
                  else if (event.key === "Home") next = placed[0]?.id
                  else if (event.key === "End") next = placed[placed.length - 1]?.id
                  else return
                  event.preventDefault()
                  focusNode(next)
                }}
                className={cn(
                  "rounded-(--chatcn-radius-md) bg-(color:--chatcn-card) absolute flex items-center gap-2.5 px-3 text-start outline-none",
                  "ease-(--chatcn-ease-standard) transition-[box-shadow,background-color] duration-150",
                  current
                    ? "shadow-[0_0_0_1px_var(--chatcn-fg)]"
                    : "shadow-(--chatcn-shadow-xs) hover:shadow-(--chatcn-shadow-sm-hover)",
                  node.status === "skipped" || node.status === "cancelled" ? "opacity-60" : "",
                  selected && "bg-(color:--chatcn-fill)",
                  "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:outline-offset-2",
                  "forced-colors:outline-1 forced-colors:outline-solid",
                )}
                style={{ left: node.px, top: node.py, width: nodeWidth, height: nodeHeight }}
              >
                <TaskStatusGlyph status={node.status} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "text-[0.8125rem]/[1.25rem] truncate font-medium",
                      node.status === "pending" ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg)",
                    )}
                  >
                    {node.label}
                    {/* The name comes from the visible text, plus the status in words. */}
                    <span className="sr-only">
                      , {TASK_STATUS_TEXT[node.status].toLowerCase()},{" "}
                    </span>
                  </span>
                  {node.detail ? (
                    <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) truncate font-mono">
                      {node.detail}
                    </span>
                  ) : null}
                </span>
                {node.meta ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0 tabular-nums">
                    {node.meta}
                  </span>
                ) : node.status === "failed" ? (
                  <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-red) shrink-0">Failed</span>
                ) : (node.status === "in-progress" && node.startedAt !== undefined) ||
                  (node.status === "done" && node.durationMs !== undefined) ? (
                  <StepTimer
                    running={node.status === "in-progress"}
                    startedAt={node.startedAt}
                    durationMs={node.durationMs}
                    className="shrink-0"
                  />
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      {interactive ? (
        <div className="bg-(color:--chatcn-surface) shadow-(--chatcn-shadow-sm) rounded-(--chatcn-radius-md) absolute end-2 bottom-2 flex items-center gap-0.5 p-0.5">
          <Button size="icon-xs" aria-label="Zoom out" onClick={() => zoomTo(view.k / 1.2)}>
            <MinusIcon />
          </Button>
          <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) w-10 text-center tabular-nums">
            {Math.round(view.k * 100)}%
          </span>
          <Button size="icon-xs" aria-label="Zoom in" onClick={() => zoomTo(view.k * 1.2)}>
            <PlusIcon />
          </Button>
          <span aria-hidden="true" className="bg-(color:--chatcn-border) mx-0.5 h-4 w-px" />
          <Button size="icon-xs" aria-label="Fit to view" onClick={fit}>
            <MaximizeIcon />
          </Button>
        </div>
      ) : null}
    </div>
  )
}

export default Workflow
