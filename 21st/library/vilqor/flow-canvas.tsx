"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// The card material, the dotted canvas and the pulse that runs along an edge, then rests. All colours come from the theme.
const css = `
.mn-fc{--mn-fc-edge:color-mix(in oklab,var(--color-foreground) 26%,var(--color-background))}
.mn-fc-node{background:linear-gradient(180deg,color-mix(in oklab,var(--color-card) 80%,var(--color-background)),color-mix(in oklab,var(--color-card) 62%,var(--color-background)));box-shadow:inset 0 1px 0 0 color-mix(in oklab,var(--color-foreground) 9%,transparent),inset 0 0 0 1px color-mix(in oklab,var(--color-foreground) 4.5%,transparent),0 1px 1px rgb(0 0 0 / .25),0 14px 28px -18px rgb(0 0 0 / .55)}
.mn-fc-grid{background:radial-gradient(circle,color-mix(in oklab,var(--color-foreground) 14%,transparent) 1px,transparent 1.5px);background-size:20px 20px;-webkit-mask-image:radial-gradient(closest-side,#000 45%,transparent);mask-image:radial-gradient(closest-side,#000 45%,transparent)}
.mn-fc-run{stroke-dasharray:7 93;stroke-dashoffset:7;opacity:0}
@media (prefers-reduced-motion:no-preference){.mn-fc-run{animation:mn-fc-run 6s ease-in-out infinite}}
@keyframes mn-fc-run{0%{stroke-dashoffset:7;opacity:0}6%{opacity:1}42%{opacity:1}48%,100%{stroke-dashoffset:-93;opacity:0}}
`

export type FlowNode = {
  id: string
  /** Top-left corner in the design box. */
  x: number
  y: number
  /** Size in the design box; the default depends on the kind. */
  w?: number
  h?: number
  /** trigger: starts the flow, round on the left · step: a square · agent: wide, title inside · tool: a circle under an agent. */
  kind?: "trigger" | "step" | "agent" | "tool"
  /** Any icon, e.g. a Lucide icon; a four-point star when left out. */
  icon?: React.ReactNode
  title: string
  subtitle?: string
  /** Where the title sits on non-agent nodes: under the node (default) or to its right. */
  label?: "below" | "right"
  /** Ran successfully: a small check in the corner. */
  done?: boolean
}

export type FlowEdge = {
  from: string
  to: string
  /** main: output to input, solid, with an arrow · tool: an agent's tool, dashed, from the agent's Tools port. */
  kind?: "main" | "tool"
  /** x: right side → left side · y: bottom → top · elbow: down from the bottom, then into the left side. */
  route?: "x" | "y" | "elbow"
  /** Where the edge leaves the source's bottom (y, elbow, tool) and enters the target's top (y), from each node's left edge. */
  at?: number
  toAt?: number
  /** Text over the edge, such as "212 items". */
  label?: string
}

const SIZE = {
  trigger: { w: 64, h: 64 },
  step: { w: 64, h: 64 },
  agent: { w: 240, h: 72 },
  tool: { w: 48, h: 48 },
}

const box = (n: FlowNode) => {
  const s = SIZE[n.kind ?? "step"]
  return { x: n.x, y: n.y, w: n.w ?? s.w, h: n.h ?? s.h }
}

type Point = { x: number; y: number }

function geometry(e: FlowEdge, a: FlowNode, b: FlowNode): { d: string; p1: Point; p2: Point; mid: Point } {
  const s = box(a)
  const t = box(b)
  if (e.kind === "tool") {
    // a short trunk straight down from the Tools port (room for its label), then out to the tool
    const p1 = { x: s.x + (e.at ?? s.w / 2), y: s.y + s.h }
    const p2 = { x: t.x + t.w / 2, y: t.y }
    const top = p1.y + 16
    const k = (p2.y - top) * 0.5
    return { d: `M${p1.x} ${p1.y}V${top}C${p1.x} ${top + k} ${p2.x} ${p2.y - k} ${p2.x} ${p2.y}`, p1, p2, mid: { x: (p1.x + p2.x) / 2, y: (top + p2.y) / 2 } }
  }
  const route = e.route ?? "x"
  if (route === "x") {
    const p1 = { x: s.x + s.w, y: s.y + s.h / 2 }
    const p2 = { x: t.x, y: t.y + t.h / 2 }
    const k = Math.max(32, (p2.x - p1.x) * 0.5)
    return { d: `M${p1.x} ${p1.y}C${p1.x + k} ${p1.y} ${p2.x - k} ${p2.y} ${p2.x} ${p2.y}`, p1, p2, mid: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 } }
  }
  if (route === "y") {
    const p1 = { x: s.x + (e.at ?? s.w / 2), y: s.y + s.h }
    const p2 = { x: t.x + (e.toAt ?? t.w / 2), y: t.y }
    const k = Math.max(16, (p2.y - p1.y) * 0.5)
    return { d: `M${p1.x} ${p1.y}C${p1.x} ${p1.y + k} ${p2.x} ${p2.y - k} ${p2.x} ${p2.y}`, p1, p2, mid: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 } }
  }
  // elbow: straight down, a rounded corner, straight into the left side
  const p1 = { x: s.x + (e.at ?? s.w / 2), y: s.y + s.h }
  const p2 = { x: t.x, y: t.y + t.h / 2 }
  const r = Math.min(14, p2.x - p1.x, p2.y - p1.y)
  return { d: `M${p1.x} ${p1.y}V${p2.y - r}Q${p1.x} ${p2.y} ${p1.x + r} ${p2.y}H${p2.x}`, p1, p2, mid: { x: (p1.x + p2.x) / 2, y: p2.y } }
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="-6 -6 12 12" className={className} aria-hidden="true">
      <path d="M0 -6Q0 0 6 0Q0 0 0 6Q0 0 -6 0Q0 0 0 -6Z" fill="currentColor" />
    </svg>
  )
}

const doneMark = "text-emerald-500 dark:text-emerald-400"

function Label({ n }: { n: FlowNode }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute whitespace-nowrap",
        n.label === "right" ? "top-1/2 left-full ml-3 -translate-y-1/2 text-left" : "top-full left-1/2 mt-2.5 -translate-x-1/2 text-center",
      )}
    >
      <span className={cn("block text-foreground", n.kind === "tool" ? "text-[12px] leading-4" : "text-[13px] leading-[17px]")}>{n.title}</span>
      {n.subtitle && <span className="block text-[11.5px] leading-[15px] text-muted-foreground/80">{n.subtitle}</span>}
    </span>
  )
}

function Node({ n, W, H }: { n: FlowNode; W: number; H: number }) {
  const b = box(n)
  const kind = n.kind ?? "step"
  const style = { left: pct(b.x, W), top: pct(b.y, H), width: pct(b.w, W), height: pct(b.h, H) }

  if (kind === "agent") {
    return (
      <div style={style} className="mn-fc-node absolute flex items-center gap-3 rounded-[16px] px-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-foreground/[0.05] text-muted-foreground [&_svg]:size-4">
          {n.icon ?? <Star className="text-primary" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] leading-[18px] text-foreground">{n.title}</span>
          {n.subtitle && <span className="block truncate text-[12px] leading-4 text-muted-foreground/80">{n.subtitle}</span>}
        </span>
        {n.done && <Check className={cn("size-3.5 shrink-0", doneMark)} strokeWidth={2.25} aria-hidden="true" />}
      </div>
    )
  }

  return (
    <div
      style={style}
      className={cn(
        "mn-fc-node absolute grid place-items-center text-muted-foreground",
        kind === "tool" ? "rounded-full" : kind === "trigger" ? "rounded-l-[50%] rounded-r-[16px]" : "rounded-[16px]",
      )}
    >
      <span className="grid size-[40%] place-items-center [&>svg]:size-full">{n.icon ?? <Star className="text-primary" />}</span>
      {n.done && <Check className={cn("absolute right-[9%] bottom-[9%] size-3", doneMark)} strokeWidth={2.25} aria-hidden="true" />}
      <Label n={n} />
    </div>
  )
}

export interface FlowCanvasProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  nodes: FlowNode[]
  edges: FlowEdge[]
  /** The design box the coordinates are in. The canvas scales it to its width; text keeps its own size. */
  width: number
  height: number
  /** A dotted canvas behind the nodes, fading out at the edges. */
  grid?: boolean
  /** A pale pulse runs along each main edge in turn. */
  pulse?: boolean
  /** The word beside an agent's Tools port. */
  portLabel?: string
}

/**
 * A workflow drawn the way node editors draw it: nodes on a dotted canvas, joined by edges with arrows and labels,
 * an agent's tools hanging under it on dashed lines. It is all data: pass nodes and edges, nothing inside needs to change.
 * Give it an aria-label to make it an image for screen readers; without one it is hidden from them.
 */
export function FlowCanvas({ nodes, edges, width: W, height: H, grid = true, pulse = true, portLabel = "Tools", className, style, ...props }: FlowCanvasProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const drawn = edges.flatMap((e) => {
    const a = byId.get(e.from)
    const b = byId.get(e.to)
    return a && b ? [{ e, ...geometry(e, a, b) }] : []
  })
  // one Tools port per agent and position, where its dashed edges start
  const ports = [...new Map(drawn.filter(({ e }) => e.kind === "tool").map(({ e, p1 }) => [`${e.from}:${p1.x}`, p1])).values()]
  const labelled = Boolean(props["aria-label"])

  return (
    <div
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      className={cn("mn-fc relative w-full", className)}
      style={{ aspectRatio: `${W} / ${H}`, ...style }}
      {...props}
    >
      <style>{css}</style>
      {grid && <div className="mn-fc-grid absolute -inset-x-[8%] -inset-y-[14%]" />}

      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" fill="none">
        <defs>
          <marker id={`${uid}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M1 1.2L6.8 4L1 6.8" stroke="var(--mn-fc-edge)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </marker>
        </defs>
        {drawn.map(({ e, d }, i) =>
          e.kind === "tool" ? (
            <path key={i} d={d} stroke="var(--mn-fc-edge)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          ) : (
            <g key={i}>
              <path d={d} stroke="var(--mn-fc-edge)" strokeWidth="1.25" markerEnd={`url(#${uid}-arrow)`} vectorEffect="non-scaling-stroke" />
              {pulse && (
                <path
                  d={d}
                  pathLength={100}
                  stroke="var(--color-foreground)"
                  strokeOpacity="0.7"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="mn-fc-run"
                  style={{ animationDelay: `${i * 0.7}s` }}
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </g>
          ),
        )}
        {/* output handles */}
        {drawn
          .filter(({ e }) => e.kind !== "tool")
          .map(({ p1 }, i) => (
            <circle key={i} cx={p1.x} cy={p1.y} r="3" fill="var(--color-background)" stroke="var(--mn-fc-edge)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
          ))}
        {/* Tools ports: a small diamond on the agent's bottom edge */}
        {ports.map((p, i) => (
          <rect
            key={i}
            x={p.x - 3.5}
            y={p.y - 3.5}
            width="7"
            height="7"
            transform={`rotate(45 ${p.x} ${p.y})`}
            fill="var(--color-background)"
            stroke="var(--mn-fc-edge)"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {ports.map((p, i) => (
        <span key={i} className="absolute mt-1 ml-2.5 text-[11px] leading-none text-muted-foreground/80" style={{ left: pct(p.x, W), top: pct(p.y, H) }}>
          {portLabel}
        </span>
      ))}
      {drawn
        .filter(({ e }) => e.label)
        .map(({ e, mid }, i) => (
          <span
            key={i}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md bg-background px-1.5 py-1 font-mono text-[11px] leading-none whitespace-nowrap text-muted-foreground/80 tabular-nums"
            style={{ left: pct(mid.x, W), top: pct(mid.y, H) }}
          >
            {e.label}
          </span>
        ))}
      {nodes.map((n) => (
        <Node key={n.id} n={n} W={W} H={H} />
      ))}
    </div>
  )
}

export default FlowCanvas
