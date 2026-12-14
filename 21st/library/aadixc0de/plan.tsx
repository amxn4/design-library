"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Collapsible } from "@base-ui/react/collapsible"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(0 0 0 / 0.03);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-100:oklch(1 0 0 / 0.04);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-plan")) {
  const style = document.createElement("style")
  style.id = "chatcn-plan"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Status
 *
 * One vocabulary for plan steps, todos and tasks. It maps one to one onto Claude Code TodoWrite
 * (`pending`, `in_progress`, `completed`) and adds the states a real run also hits.
 * -----------------------------------------------------------------------------------------------*/

type TaskStatus =
  | "pending"
  | "in-progress"
  | "done"
  | "blocked"
  | "skipped"
  | "failed"
  | "cancelled"

export interface PlanStep {
  id: string
  /** One line in the imperative: "Wrap RunsHeader in its own Suspense boundary". */
  title: string
  /** Optional second line: why, or where. */
  detail?: string
  /** What went wrong, shown under a failed step in place of `detail`. */
  error?: string
  /** Explicit step status. While running, steps without one are derived from the current step. */
  status?: TaskStatus
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type PlanState = "drafting" | "awaiting-approval" | "approved" | "running" | "done" | "rejected"

export interface PlanProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What the plan achieves. */
  title: React.ReactNode
  /** One or two sentences of context above the steps. */
  description?: React.ReactNode
  steps: PlanStep[]
  state: PlanState
  /** The step the agent is on while running. Defaults to the first step marked `in-progress`. */
  currentStepId?: string
  /** Approve plan. Receives the steps as the user left them. Shows the approval actions. */
  onApprove?: (steps: PlanStep[]) => void
  /** Reject plan, with the note the user typed for the agent. */
  onReject?: (reason?: string) => void
  /** Saving an edit. Without it, Edit plan is hidden. */
  onStepsChange?: (steps: PlanStep[]) => void
  /** Why the plan was rejected, shown in the rejected state. */
  rejectedReason?: React.ReactNode
  /** Edit mode, controlled. Use with `onEditingChange`. */
  editing?: boolean
  defaultEditing?: boolean
  onEditingChange?: (editing: boolean) => void
  /** Retry a failed step. Shows Retry on that step's row, in place. Receives the step id. */
  onRetryStep?: (stepId: string) => void
  /** Let the header fold the steps away, for a plan that has moved up the transcript. */
  collapsible?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Resolves every step's status from the plan state and the current step. */
function resolveStatuses(steps: PlanStep[], state: PlanState, currentStepId?: string) {
  if (state === "done") return steps.map((s) => s.status ?? "done")
  if (state !== "running") return steps.map((s) => s.status ?? "pending")
  let current = currentStepId ? steps.findIndex((s) => s.id === currentStepId) : -1
  if (current === -1) current = steps.findIndex((s) => s.status === "in-progress")
  return steps.map((s, i): TaskStatus => {
    if (s.status) return s.status
    if (current === -1) return "pending"
    if (i < current) return "done"
    if (i === current) return "in-progress"
    return "pending"
  })
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const STATE_TEXT: Record<PlanState, string> = {
  drafting: "Drafting",
  "awaiting-approval": "Awaiting approval",
  approved: "Approved",
  running: "Running",
  done: "Done",
  rejected: "Rejected",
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
  ["path", {"d":"m3 6.5 1.04 1.04a1 1 0 0 0 1.42 0L8.5 4.5"}],
  ["path", {"d":"m3 17.5 1.04 1.04a1 1 0 0 0 1.42 0L8.5 15.5"}],
  ["path", {"d":"M12.5 6h8"}],
  ["path", {"d":"M12.5 12h8"}],
  ["path", {"d":"M12.5 18h8"}],
]

const ListChecksIcon: Icon = /* @__PURE__ */ createIcon("list-checks", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode2)

let stepCounter = 0

const newStepId = () => `step-new-${Date.now().toString(36)}-${++stepCounter}`

interface UseChatcnPlanReorderOptions {
  /** Keys of the rendered rows, in order. Rows that cannot move (an undo row) still belong here. */
  ids: readonly string[]
  /** Called with the old and new index when a row is dropped or moved with the keyboard. */
  onMove: (from: number, to: number) => void
  /** Ids that have no handle and never move, for example an undo row. Others flow around them. */
  fixed?: readonly string[]
  /** Readable name of a row, for the screen reader announcement. */
  label?: (id: string) => string
  /** Noun for announcements and handle labels. Default "item". */
  noun?: string
  disabled?: boolean
}

interface DragState {
  id: string
  index: number
  pointerId: number
  startY: number
  dy: number
  active: boolean
  target: number
  shift: number
  tops: number[]
  heights: number[]
  handle: HTMLElement
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  )
}

/** The dropped item settles into its slot on the default out curve. */
const SETTLE_TRANSITION = "transform 160ms var(--chatcn-ease-out)"

/** Pointer travel before a press on the handle turns into a drag, so a click still focuses it. */
const DRAG_THRESHOLD = 3

/** Siblings make room on the in-out curve: this is on-screen movement, not an enter. */
const SHIFT_TRANSITION = "transform 200ms var(--chatcn-ease-in-out)"

/**
 * Reorders a vertical list with a pointer drag on a handle and with the arrow keys.
 *
 * The dragged row follows the pointer 1:1 and its siblings slide out of the way with transforms
 * only, so nothing reflows mid-drag. On drop, `onMove` fires, React reorders the DOM, and the row
 * settles from where it was released into its new slot (FLIP). Keyboard moves are instant: the
 * design rules never animate what the keyboard triggers. Insertions and removals by the caller
 * slide the remaining rows into place.
 *
 * Spread `getItemProps(id)` on each row and `getHandleProps(id)` on its grip button. Render
 * `announcement` in a polite live region.
 */
function useChatcnPlanReorder({
  ids,
  onMove,
  fixed,
  label = (id) => id,
  noun = "item",
  disabled = false,
}: UseChatcnPlanReorderOptions) {
  const items = React.useRef(new Map<string, HTMLElement>())
  const refCallbacks = React.useRef(new Map<string, (el: HTMLElement | null) => void>())
  const prevTops = React.useRef(new Map<string, number>())
  const drag = React.useRef<DragState | null>(null)
  const skipFlip = React.useRef(false)
  const settling = React.useRef(new WeakSet<HTMLElement>())
  const focusAfterMove = React.useRef<string | null>(null)
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const latest = React.useRef({ ids, onMove, label, noun, fixed, disabled })
  latest.current = { ids, onMove, label, noun, fixed, disabled }

  // FLIP: anything whose slot moved since the last commit slides from its old place to the new.
  const key = ids.join("\u0000")
  useIsoLayoutEffect(() => {
    const animate = !skipFlip.current && !reducedMotion()
    skipFlip.current = false
    const next = new Map<string, number>()
    for (const id of ids) {
      const el = items.current.get(id)
      if (!el) continue
      const top = el.offsetTop
      next.set(id, top)
      const before = prevTops.current.get(id)
      if (!animate || before === undefined) continue
      const delta = before - top
      if (Math.abs(delta) < 0.5) continue
      el.style.transition = "none"
      el.style.transform = `translateY(${delta}px)`
      // Read layout so the browser commits the inverted position before we release it.
      void el.offsetHeight
      el.style.transition = SETTLE_TRANSITION
      el.style.transform = ""
      settling.current.add(el)
      const clear = () => {
        settling.current.delete(el)
        el.style.transition = ""
        el.removeEventListener("transitionend", clear)
      }
      el.addEventListener("transitionend", clear)
    }
    prevTops.current = next

    const focusId = focusAfterMove.current
    focusAfterMove.current = null
    if (focusId) {
      const handle = items.current.get(focusId)?.querySelector<HTMLElement>("[data-reorder-handle]")
      if (handle && document.activeElement !== handle) handle.focus()
    }
  }, [key])

  const getItemProps = React.useCallback((id: string) => {
    let ref = refCallbacks.current.get(id)
    if (!ref) {
      ref = (el: HTMLElement | null) => {
        if (el) items.current.set(id, el)
        else items.current.delete(id)
      }
      refCallbacks.current.set(id, ref)
    }
    return { ref, "data-reorder-item": id }
  }, [])

  const announce = (id: string, to: number) => {
    const { ids, label, noun } = latest.current
    setAnnouncement(`Moved ${noun} ${label(id)} to position ${to + 1} of ${ids.length}.`)
  }

  /** Moves with the keyboard: no animation, focus stays on the handle. */
  const moveBy = (id: string, to: number) => {
    const { ids, onMove, fixed } = latest.current
    const from = ids.indexOf(id)
    const clamped = Math.max(0, Math.min(ids.length - 1, to))
    if (from === -1 || clamped === from) return
    if (fixed?.includes(ids[clamped] ?? "")) {
      // Step over a fixed row instead of swapping with it.
      const beyond = clamped + Math.sign(clamped - from)
      if (beyond < 0 || beyond >= ids.length) return
      return moveBy(id, beyond)
    }
    skipFlip.current = true
    focusAfterMove.current = id
    onMove(from, clamped)
    announce(id, clamped)
  }

  const resetStyles = (except?: string) => {
    for (const [id, el] of items.current) {
      if (id === except) continue
      el.style.transition = "none"
      el.style.transform = ""
      // Hand transitions back to the stylesheet once the jump has painted.
      requestAnimationFrame(() => {
        if (!el.style.transform && !settling.current.has(el)) el.style.transition = ""
      })
    }
  }

  const endDrag = (commit: boolean) => {
    const state = drag.current
    drag.current = null
    if (!state) return
    if (state.handle.hasPointerCapture?.(state.pointerId)) {
      state.handle.releasePointerCapture(state.pointerId)
    }
    if (!state.active) return
    setDraggingId(null)
    const { ids, onMove } = latest.current
    const dragged = items.current.get(state.id)
    const target = commit ? state.target : state.index

    if (target === state.index) {
      // Back to where it started.
      resetStyles(state.id)
      if (dragged) {
        dragged.style.transition = reducedMotion() ? "none" : SETTLE_TRANSITION
        dragged.style.transform = ""
      }
      return
    }

    // Remember where everything is on screen right now, so the layout effect can settle the
    // dropped row from the release point. Siblings already sit where their new slots are.
    const tops = new Map<string, number>()
    ids.forEach((id, i) => {
      const el = items.current.get(id)
      if (!el) return
      let offset = 0
      if (id === state.id) offset = state.dy
      else if (i > state.index && i <= target) offset = -state.shift
      else if (i < state.index && i >= target) offset = state.shift
      tops.set(id, el.offsetTop + offset)
    })
    prevTops.current = tops
    resetStyles()
    onMove(state.index, target)
    announce(state.id, target)
  }

  const getHandleProps = (id: string) => {
    const name = label(id)
    return {
      "data-reorder-handle": "",
      "aria-label": `Reorder ${noun} ${name}`,
      "aria-keyshortcuts": "ArrowUp ArrowDown Home End",
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (latest.current.disabled) return
        const index = latest.current.ids.indexOf(id)
        let to: number | undefined
        if (event.key === "ArrowUp") to = index - 1
        else if (event.key === "ArrowDown") to = index + 1
        else if (event.key === "Home") to = 0
        else if (event.key === "End") to = latest.current.ids.length - 1
        if (to === undefined) return
        event.preventDefault()
        moveBy(id, to)
      },
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        if (latest.current.disabled || event.button !== 0 || drag.current) return
        const { ids } = latest.current
        const index = ids.indexOf(id)
        if (index === -1) return
        const els = ids.map((key) => items.current.get(key))
        if (els.some((el) => !el)) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const tops = els.map((el) => (el as HTMLElement).offsetTop)
        const heights = els.map((el) => (el as HTMLElement).offsetHeight)
        // The room a moved row needs: its height plus the gap the list puts between rows.
        const gap =
          ids.length > 1 ? Math.max(0, (tops[1] ?? 0) - (tops[0] ?? 0) - (heights[0] ?? 0)) : 0
        drag.current = {
          id,
          index,
          pointerId: event.pointerId,
          startY: event.clientY,
          dy: 0,
          active: false,
          target: index,
          shift: (heights[index] ?? 0) + gap,
          tops,
          heights,
          handle: event.currentTarget,
        }
      },
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        const state = drag.current
        if (!state || state.pointerId !== event.pointerId) return
        const raw = event.clientY - state.startY
        if (!state.active) {
          if (Math.abs(raw) < DRAG_THRESHOLD) return
          state.active = true
          setDraggingId(state.id)
        }
        const { ids, fixed } = latest.current
        const last = ids.length - 1
        const top = state.tops[state.index] ?? 0
        const height = state.heights[state.index] ?? 0
        const min = (state.tops[0] ?? 0) - top
        const max = (state.tops[last] ?? 0) + (state.heights[last] ?? 0) - (top + height)
        const dy = Math.max(min, Math.min(max, raw))
        state.dy = dy

        const center = top + height / 2 + dy
        let target = state.index
        for (let i = state.index + 1; i <= last; i++) {
          if (center > (state.tops[i] ?? 0) + (state.heights[i] ?? 0) / 2) target = i
        }
        for (let i = state.index - 1; i >= 0; i--) {
          if (center < (state.tops[i] ?? 0) + (state.heights[i] ?? 0) / 2) target = i
        }
        // A fixed row never moves, so the dragged one cannot land on it.
        while (target !== state.index && fixed?.includes(ids[target] ?? "")) {
          target += target > state.index ? -1 : 1
        }
        state.target = target

        const motion = reducedMotion() ? "none" : SHIFT_TRANSITION
        ids.forEach((key, i) => {
          const el = items.current.get(key)
          if (!el) return
          if (key === state.id) {
            el.style.transition = "none"
            el.style.transform = `translateY(${dy}px)`
            return
          }
          let offset = 0
          if (i > state.index && i <= target) offset = -state.shift
          else if (i < state.index && i >= target) offset = state.shift
          el.style.transition = motion
          el.style.transform = offset ? `translateY(${offset}px)` : ""
        })
      },
      onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
        if (drag.current?.pointerId === event.pointerId) endDrag(true)
      },
      onPointerCancel: (event: React.PointerEvent<HTMLElement>) => {
        if (drag.current?.pointerId === event.pointerId) endDrag(false)
      },
      onLostPointerCapture: (event: React.PointerEvent<HTMLElement>) => {
        if (drag.current?.pointerId === event.pointerId) endDrag(true)
      },
      // Escape during a drag puts the row back.
      onKeyUp: (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape" && drag.current) endDrag(false)
      },
    }
  }

  return { getItemProps, getHandleProps, draggingId, announcement, moveBy }
}

/** Returns a copy of `list` with the item at `from` moved to `to`. */
function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice()
  const [item] = next.splice(from, 1)
  if (item !== undefined) next.splice(to, 0, item)
  return next
}

/* -------------------------------------------------------------------------------------------------
 * Editable step
 * -----------------------------------------------------------------------------------------------*/

interface PlanEditRowProps {
  step: PlanStep
  index: number
  count: number
  autoFocus: boolean
  dragging: boolean
  itemProps: ReturnType<ReturnType<typeof useChatcnPlanReorder>["getItemProps"]>
  handleProps: ReturnType<ReturnType<typeof useChatcnPlanReorder>["getHandleProps"]>
  onChange: (title: string) => void
  onEnter: (caretAtEnd: boolean) => void
  onRemove: (focusPrevious: boolean) => void
  onMove: (delta: number) => void
  onCancel: () => void
  onSave: () => void
}

interface UseChatcnAutoResizeOptions {
  /** The controlled value. Pass it so the textarea re-measures when the value changes in code. */
  value?: string
  /** Turn sizing off, for example for a fixed-height variant. Default true. */
  enabled?: boolean
}

const useIsoLayoutEffect2 = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

let fieldSizing: boolean | undefined

/** True where the browser sizes textareas to their content on its own (`field-sizing: content`). */
function supportsFieldSizing() {
  if (fieldSizing === undefined) {
    fieldSizing = typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content") === true
  }
  return fieldSizing
}

/**
 * Sizes a textarea to its content. Pair it with a CSS `max-height` (chatcn uses 40vh) and
 * `overflow-y: auto`: past the cap the textarea scrolls instead of growing.
 */
function resizeTextarea(el: HTMLTextAreaElement) {
  // Measuring resets the scroll position; put it back so the caret stays where the user is.
  const { scrollTop } = el
  const style = window.getComputedStyle(el)
  const borders =
    Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth)
  el.style.height = "auto"
  el.style.height = `${el.scrollHeight + borders}px`
  el.scrollTop = scrollTop
}

/**
 * Grows a textarea with its content and shrinks it back when cleared. Uses native
 * `field-sizing: content` where supported (no JS, no layout reads) and measures `scrollHeight`
 * elsewhere, on input, on value changes and when the width changes the wrapping.
 */
function useChatcnAutoResize(
  ref: React.RefObject<HTMLTextAreaElement | null>,
  { value, enabled = true }: UseChatcnAutoResizeOptions = {},
) {
  // Value changes made in code (clear after send, insert a transcript).
  useIsoLayoutEffect2(() => {
    const el = ref.current
    if (!el || !enabled || supportsFieldSizing()) return
    resizeTextarea(el)
  }, [ref, value, enabled])

  // Typing in uncontrolled mode, and width changes that re-wrap the text.
  React.useEffect(() => {
    const el = ref.current
    if (!el || !enabled || supportsFieldSizing()) return
    const onInput = () => resizeTextarea(el)
    el.addEventListener("input", onInput)
    let width = el.offsetWidth
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth === width) return
      width = el.offsetWidth
      resizeTextarea(el)
    })
    observer.observe(el)
    return () => {
      el.removeEventListener("input", onInput)
      observer.disconnect()
      el.style.height = ""
    }
  }, [ref, enabled])
}

const iconNode3: IconNode = [
  ["path", {"d":"M8.4 5.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M14.4 5.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M8.4 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M14.4 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M8.4 18.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M14.4 18.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
]

const GripVerticalIcon: Icon = /* @__PURE__ */ createIcon("grip-vertical", iconNode3)

/** Ignore keys that confirm an IME composition (Japanese, Chinese, Korean input). */
function isComposing(event: React.KeyboardEvent, composing: boolean) {
  // biome-ignore lint/suspicious/noExplicitAny: keyCode 229 is the only Safari IME signal
  return event.nativeEvent.isComposing || composing || (event.nativeEvent as any).keyCode === 229
}

const iconNode4: IconNode = [
  ["path", {"d":"m6 6 12 12"}],
  ["path", {"d":"m18 6-3.88 3.88"}],
  ["path", {"d":"M9.88 14.12 6 18"}],
]

const XIcon: Icon = /* @__PURE__ */ createIcon("x", iconNode4)

function PlanEditRow({
  step,
  index,
  count,
  autoFocus,
  dragging,
  itemProps,
  handleProps,
  onChange,
  onEnter,
  onRemove,
  onMove,
  onCancel,
  onSave,
}: PlanEditRowProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const composing = React.useRef(false)
  useChatcnAutoResize(ref, { value: step.title })

  React.useEffect(() => {
    if (!autoFocus) return
    const el = ref.current
    if (!el) return
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
  }, [autoFocus])

  return (
    <li
      {...itemProps}
      data-slot="plan-step"
      data-editing=""
      data-dragging={dragging ? "" : undefined}
      className={cn(
        "group/plan-edit rounded-(--chatcn-radius-sm) bg-(color:--chatcn-card) relative flex min-w-0 items-start gap-1 py-1 ps-0.5 pe-1",
        "hover:bg-(color:--chatcn-fill)/60 focus-within:bg-(color:--chatcn-fill) ease-(--chatcn-ease-standard) transition-[background-color] duration-150",
        dragging && "shadow-(--chatcn-shadow-md) bg-(color:--chatcn-card) hover:bg-(color:--chatcn-card) z-10",
      )}
    >
      <button
        type="button"
        {...handleProps}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-subtle) grid h-7 w-5 shrink-0 cursor-grab touch-none place-items-center",
          "hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150 active:cursor-grabbing",
          "pointer-coarse:h-11 pointer-coarse:w-8",
        )}
      >
        <GripVerticalIcon aria-hidden="true" className="size-4" />
      </button>
      <span
        aria-hidden="true"
        className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) grid h-7 w-4 shrink-0 place-items-center font-medium tabular-nums"
      >
        {index + 1}
      </span>
      <textarea
        ref={ref}
        rows={1}
        value={step.title}
        aria-label={`Step ${index + 1} of ${count}`}
        placeholder="Describe the step…"
        onChange={(event) => onChange(event.target.value.replace(/\n/g, " "))}
        onCompositionStart={() => {
          composing.current = true
        }}
        onCompositionEnd={() => {
          window.setTimeout(() => {
            composing.current = false
          }, 0)
        }}
        onKeyDown={(event) => {
          if (isComposing(event, composing.current)) return
          const el = event.currentTarget
          const mod = event.metaKey || event.ctrlKey
          if (event.key === "Enter" && mod) {
            event.preventDefault()
            onSave()
          } else if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            onEnter(el.selectionStart === el.value.length)
          } else if (event.key === "Backspace" && el.value === "" && count > 1) {
            event.preventDefault()
            onRemove(true)
          } else if (event.key === "Escape") {
            event.preventDefault()
            event.stopPropagation()
            onCancel()
          } else if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
            event.preventDefault()
            onMove(event.key === "ArrowUp" ? -1 : 1)
          }
        }}
        className={cn(
          "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) min-h-7 min-w-0 flex-1 resize-none bg-transparent px-1 py-1",
          "field-sizing-content overflow-hidden outline-none",
        )}
      />
      <button
        type="button"
        aria-label={`Remove step ${index + 1}`}
        onClick={() => onRemove(false)}
        disabled={count <= 1}
        className={cn(
          "chatcn-focus rounded-(--chatcn-radius-xs) text-(color:--chatcn-fg-subtle) grid size-7 shrink-0 place-items-center",
          "hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
          "disabled:pointer-events-none disabled:opacity-0",
          // Quiet until the row is in use, always there on touch.
          "opacity-0 group-focus-within/plan-edit:opacity-100 group-hover/plan-edit:opacity-100 pointer-coarse:opacity-100",
          "pointer-coarse:size-11",
        )}
      >
        <XIcon aria-hidden="true" className="size-3.5" />
      </button>
    </li>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]

const PlusIcon: Icon = /* @__PURE__ */ createIcon("plus", iconNode5)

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

function PlanEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: PlanStep[]
  onSave: (steps: PlanStep[]) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = React.useState(() =>
    initial.length > 0 ? initial : [{ id: newStepId(), title: "" }],
  )
  const [focusId, setFocusId] = React.useState<string | null>(null)
  const ids = draft.map((s) => s.id)
  const reorder = useChatcnPlanReorder({
    ids,
    noun: "step",
    label: (id) => {
      const i = draft.findIndex((s) => s.id === id)
      return `${i + 1}${draft[i]?.title ? `, ${draft[i]?.title}` : ""}`
    },
    onMove: (from, to) => setDraft((d) => moveItem(d, from, to)),
  })

  const save = () => {
    const cleaned = draft
      .map((s) => ({ ...s, title: s.title.trim() }))
      .filter((s) => s.title.length > 0)
    onSave(cleaned)
  }

  const insertAfter = (index: number) => {
    const step = { id: newStepId(), title: "" }
    setDraft((d) => [...d.slice(0, index + 1), step, ...d.slice(index + 1)])
    setFocusId(step.id)
  }

  return (
    <div data-slot="plan-editor" className="flex flex-col">
      <ol aria-label="Plan steps" className="relative flex flex-col gap-0.5 px-1.5">
        {draft.map((step, index) => (
          <PlanEditRow
            key={step.id}
            step={step}
            index={index}
            count={draft.length}
            autoFocus={focusId === step.id}
            dragging={reorder.draggingId === step.id}
            itemProps={reorder.getItemProps(step.id)}
            handleProps={reorder.getHandleProps(step.id)}
            onChange={(title) =>
              setDraft((d) => d.map((s) => (s.id === step.id ? { ...s, title } : s)))
            }
            onEnter={() => insertAfter(index)}
            onRemove={(focusPrevious) => {
              const previous = draft[index - 1] ?? draft[index + 1]
              setDraft((d) => d.filter((s) => s.id !== step.id))
              if (focusPrevious && previous) setFocusId(previous.id)
            }}
            onMove={(delta) => reorder.moveBy(step.id, index + delta)}
            onCancel={onCancel}
            onSave={save}
          />
        ))}
      </ol>
      <div className="px-1.5 pt-0.5">
        <button
          type="button"
          onClick={() => insertAfter(draft.length - 1)}
          className={cn(
            "chatcn-focus rounded-(--chatcn-radius-sm) text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) flex h-8 w-full items-center gap-2 px-1.5",
            "hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
            "pointer-coarse:h-11",
          )}
        >
          <span className="grid w-5 place-items-center">
            <PlusIcon aria-hidden="true" className="size-4" />
          </span>
          Add step
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {reorder.announcement}
      </span>
      <div className="border-(color:--chatcn-border)/70 mt-2 flex items-center justify-end gap-1.5 border-t p-1.5 ps-4">
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-auto hidden min-w-0 truncate @[34rem]/plan:block">
          Enter adds a step. Drag or use the arrow keys on a handle to reorder.
        </p>
        <Button size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" variant="solid" onClick={save}>
          Save plan
        </Button>
      </div>
    </div>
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

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  )
}

const iconNode6: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode6)

/**
 * The check inside the done disc. When it appears after a real change it draws itself with a
 * 180 ms stroke, the one moment of reward in a plan. Static under reduced motion.
 */
function DrawnCheck({ draw }: { draw: boolean }) {
  const ref = React.useRef<SVGSVGElement>(null)
  React.useLayoutEffect(() => {
    if (!draw || prefersReducedMotion()) return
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

const iconNode7: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M8 12h8"}],
]

const CircleMinusIcon: Icon = /* @__PURE__ */ createIcon("circle-minus", iconNode7)

const iconNode8: IconNode = [
  ["path", {"d":"M20.85 13.64a9 9 0 0 1-1.43 3.46"}],
  ["path", {"d":"M17.1 19.42a9 9 0 0 1-3.46 1.43"}],
  ["path", {"d":"M10.36 20.85a9 9 0 0 1-3.46-1.43"}],
  ["path", {"d":"M4.58 17.1a9 9 0 0 1-1.43-3.46"}],
  ["path", {"d":"M3.15 10.36A9 9 0 0 1 4.58 6.9"}],
  ["path", {"d":"M6.9 4.58a9 9 0 0 1 3.46-1.43"}],
  ["path", {"d":"M13.64 3.15a9 9 0 0 1 3.46 1.43"}],
  ["path", {"d":"M19.42 6.9a9 9 0 0 1 1.43 3.46"}],
]

const CircleDashedIcon: Icon = /* @__PURE__ */ createIcon("circle-dashed", iconNode8)

const iconNode9: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m9 9 6 6"}],
  ["path", {"d":"m15 9-6 6"}],
]

const CircleXIcon: Icon = /* @__PURE__ */ createIcon("circle-x", iconNode9)

const iconNode10: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M10.75 8.75h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2"}],
]

const CircleStopIcon: Icon = /* @__PURE__ */ createIcon("circle-stop", iconNode10)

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

const iconNode11: IconNode = [
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode11)

/* -------------------------------------------------------------------------------------------------
 * Read-only step
 * -----------------------------------------------------------------------------------------------*/

function PlanStepRow({
  step,
  index,
  status,
  numbered,
  streaming,
  animate,
  onRetry,
}: {
  step: PlanStep
  index: number
  status: TaskStatus
  numbered: boolean
  streaming: boolean
  animate: boolean
  onRetry?: () => void
}) {
  const current = status === "in-progress"
  const settled = status === "done"
  const failed = status === "failed"
  const note = failed && step.error ? step.error : step.detail
  return (
    <li
      data-slot="plan-step"
      data-task-status={status}
      aria-current={current ? "step" : undefined}
      className={cn(
        "rounded-(--chatcn-radius-sm) flex min-w-0 gap-3 px-2.5 py-1.5",
        "ease-(--chatcn-ease-standard) transition-[background-color] duration-150 motion-reduce:transition-none",
        current && "bg-(color:--chatcn-fill)",
        animate &&
          "ease-(--chatcn-ease-out-soft) transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
      )}
    >
      <span className="grid h-5 w-4 shrink-0 place-items-center">
        {numbered ? (
          <span
            key="number"
            aria-hidden="true"
            className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) font-medium tabular-nums"
          >
            {index + 1}
          </span>
        ) : (
          <TaskStatusGlyph status={status} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "text-pretty",
            current ? "text-(color:--chatcn-fg) font-medium" : "text-(color:--chatcn-fg)",
            settled && "text-(color:--chatcn-fg-muted)",
            status === "pending" && !numbered && "text-(color:--chatcn-fg-muted)",
            status === "skipped" && "text-(color:--chatcn-fg-subtle) decoration-(color:--chatcn-fg-faint) line-through",
          )}
        >
          <span className="sr-only">
            Step {index + 1}
            {numbered ? "" : `, ${TASK_STATUS_TEXT[status].toLowerCase()}`}:{" "}
          </span>
          {step.title}
          {streaming && !note ? <StreamingCaret /> : null}
        </span>
        {note ? (
          <span
            className={cn(
              "text-[0.8125rem]/[1.25rem] text-pretty [overflow-wrap:anywhere]",
              failed && step.error ? "text-(color:--chatcn-fg-muted)" : "text-(color:--chatcn-fg-subtle)",
            )}
          >
            {note}
            {streaming ? <StreamingCaret /> : null}
          </span>
        ) : null}
      </span>
      {failed && onRetry ? (
        // The retry sits on the row that failed; the -my keeps the row at its 32 px height.
        <Button
          size="xs"
          onClick={onRetry}
          className="relative -my-0.5 shrink-0 self-start pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']"
        >
          <RotateCcwIcon aria-hidden="true" />
          Retry
          <span className="sr-only"> step {index + 1}</span>
        </Button>
      ) : null}
    </li>
  )
}

const iconNode12: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode12)

/* -------------------------------------------------------------------------------------------------
 * Approval footer
 * -----------------------------------------------------------------------------------------------*/

function PlanActions({
  canEdit,
  onApprove,
  onReject,
  onEdit,
}: {
  canEdit: boolean
  onApprove?: () => void
  onReject?: (reason?: string) => void
  onEdit: () => void
}) {
  const [rejecting, setRejecting] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (rejecting) inputRef.current?.focus({ preventScroll: true })
  }, [rejecting])

  if (rejecting) {
    return (
      <form
        className="border-(color:--chatcn-border)/70 flex items-center gap-1.5 border-t p-1.5 ps-4"
        onSubmit={(event) => {
          event.preventDefault()
          onReject?.(reason.trim() || undefined)
        }}
      >
        <input
          ref={inputRef}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation()
              setRejecting(false)
            }
          }}
          placeholder="Tell the agent what to change…"
          aria-label="What should change"
          className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) placeholder:text-(color:--chatcn-fg-subtle) h-7 min-w-0 flex-1 bg-transparent outline-none"
        />
        <Button size="sm" onClick={() => setRejecting(false)}>
          Back
        </Button>
        <Button type="submit" size="sm" variant="solid">
          Reject plan
        </Button>
      </form>
    )
  }

  return (
    <div className="border-(color:--chatcn-border)/70 flex items-center justify-end gap-1.5 border-t p-1.5 ps-4">
      <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) me-auto hidden min-w-0 truncate @[34rem]/plan:block">
        Nothing runs until you approve.
      </p>
      {onReject ? (
        <Button size="sm" onClick={() => setRejecting(true)}>
          Reject
        </Button>
      ) : null}
      {canEdit ? (
        <Button size="sm" variant="outline" onClick={onEdit}>
          <PencilIcon aria-hidden="true" />
          Edit plan
        </Button>
      ) : null}
      {onApprove ? (
        <Button size="sm" variant="solid" onClick={onApprove}>
          Approve plan
        </Button>
      ) : null}
    </div>
  )
}

const iconNode13: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"m7.76 7.76 8.48 8.48"}],
]

const BanIcon: Icon = /* @__PURE__ */ createIcon("ban", iconNode13)

/* -------------------------------------------------------------------------------------------------
 * Plan
 * -----------------------------------------------------------------------------------------------*/

/**
 * The agent's proposed plan, from first streamed step to the last one done. Drafting streams steps
 * in, awaiting approval asks before anything runs, editing makes every step a line you can type
 * in, drag or move with the keyboard, and running highlights the step the agent is on.
 */
export function Plan({
  title,
  description,
  steps,
  state,
  currentStepId,
  onApprove,
  onReject,
  onStepsChange,
  onRetryStep,
  rejectedReason,
  editing: editingProp,
  defaultEditing = false,
  onEditingChange,
  collapsible = false,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: PlanProps) {
  const [editingState, setEditingState] = React.useState(defaultEditing)
  const canEdit = onStepsChange !== undefined && state === "awaiting-approval"
  const editing = canEdit && (editingProp ?? editingState)
  const setEditing = (next: boolean) => {
    if (editingProp === undefined) setEditingState(next)
    onEditingChange?.(next)
  }

  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = collapsible ? (openProp ?? openState) : true
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  // Steps present at mount appear at once; steps streamed in later rise in.
  const [initialIds] = React.useState(() => new Set(steps.map((s) => s.id)))
  const statuses = resolveStatuses(steps, state, currentStepId)
  const numbered = state === "drafting" || state === "awaiting-approval" || state === "rejected"
  const currentIndex = statuses.indexOf("in-progress")
  const doneCount = statuses.filter((s) => s === "done").length

  let stateLabel: React.ReactNode = editing ? "Editing" : STATE_TEXT[state]
  // One running signal at a time: the body's "Thinking" shimmer before the first step lands,
  // then the caret on the step that is streaming. The label itself holds still.
  if (state === "drafting") stateLabel = "Drafting"
  else if (state === "running" && currentIndex !== -1)
    stateLabel = `Step ${currentIndex + 1} of ${steps.length}`
  else if (state === "running" && statuses.includes("failed")) stateLabel = "Stopped on a failure"
  else if (state === "running") stateLabel = `${doneCount} of ${steps.length} done`
  else if (state === "done") stateLabel = `${doneCount} of ${steps.length} done`

  const header = (
    <>
      <ListChecksIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) size-4 shrink-0" />
      <span className="text-(color:--chatcn-fg) min-w-0 flex-1 truncate font-medium">{title}</span>
      <span
        aria-live="polite"
        className={cn(
          "text-[0.75rem]/[1rem] shrink-0 tabular-nums",
          state === "awaiting-approval" ? "text-(color:--chatcn-fg)" : "text-(color:--chatcn-fg-subtle)",
        )}
      >
        {stateLabel}
      </span>
      {collapsible ? (
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "text-(color:--chatcn-fg-subtle) ease-(--chatcn-ease-out) size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      ) : null}
    </>
  )

  const headerClass = "flex h-11 w-full min-w-0 items-center gap-3 px-4 text-start"

  return (
    // biome-ignore lint/a11y/useSemanticElements: keeps the div props and ref the API exposes
    <div
      role="region"
      aria-label={typeof title === "string" ? `Plan: ${title}` : "Plan"}
      data-slot="plan"
      data-plan-state={state}
      data-editing={editing ? "" : undefined}
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) @container/plan flex min-w-0 flex-col overflow-hidden",
        className,
      )}
      {...props}
    >
      <Collapsible.Root open={open} onOpenChange={setOpen} disabled={!collapsible} render={<div />}>
        {collapsible ? (
          <Collapsible.Trigger
            className={cn(
              headerClass,
              "hover:bg-(color:--chatcn-alpha-100) ease-(--chatcn-ease-standard) transition-colors duration-150 outline-none select-none",
              "focus-visible:outline-(color:--chatcn-accent) focus-visible:outline-2 focus-visible:-outline-offset-2",
            )}
          >
            {header}
          </Collapsible.Trigger>
        ) : (
          <div className={headerClass}>{header}</div>
        )}

        <Collapsible.Panel
          className={cn(
            "h-(--collapsible-panel-height) overflow-hidden",
            "ease-(--chatcn-ease-out) transition-[height,opacity] duration-200 motion-reduce:transition-none",
            "data-[ending-style]:h-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-150",
            "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
          )}
        >
          {description ? (
            <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) -mt-1 px-4 pb-2 text-pretty">
              {description}
            </p>
          ) : null}

          {editing ? (
            <PlanEditor
              initial={steps}
              onCancel={() => setEditing(false)}
              onSave={(next) => {
                onStepsChange?.(next)
                setEditing(false)
              }}
            />
          ) : (
            <>
              {steps.length === 0 ? (
                <p className="text-(color:--chatcn-fg-subtle) text-[0.8125rem]/[1.25rem] px-4 pb-3">
                  {state === "drafting" ? (
                    <ShimmerText>Thinking through the steps</ShimmerText>
                  ) : (
                    "This plan has no steps."
                  )}
                </p>
              ) : (
                <ol
                  aria-label="Plan steps"
                  className={cn(
                    "flex flex-col gap-0.5 px-1.5",
                    state === "awaiting-approval" || state === "rejected" || state === "approved"
                      ? "pb-2"
                      : "pb-1.5",
                  )}
                >
                  {steps.map((step, index) => (
                    <PlanStepRow
                      key={step.id}
                      step={step}
                      index={index}
                      status={statuses[index] ?? "pending"}
                      numbered={numbered}
                      streaming={state === "drafting" && index === steps.length - 1}
                      animate={!initialIds.has(step.id)}
                      onRetry={onRetryStep ? () => onRetryStep(step.id) : undefined}
                    />
                  ))}
                </ol>
              )}

              {state === "awaiting-approval" ? (
                <PlanActions
                  canEdit={canEdit}
                  onApprove={onApprove ? () => onApprove(steps) : undefined}
                  onReject={onReject}
                  onEdit={() => setEditing(true)}
                />
              ) : null}

              {state === "approved" ? (
                <p className="border-(color:--chatcn-border)/70 text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) flex h-10 items-center gap-2 border-t px-4">
                  <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
                  Approved. The agent is starting.
                </p>
              ) : null}

              {state === "rejected" ? (
                <p className="border-(color:--chatcn-border)/70 text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) flex min-h-10 items-center gap-2 border-t px-4 py-2">
                  <BanIcon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="min-w-0 text-pretty">
                    {rejectedReason ? <>Rejected: {rejectedReason}</> : "Rejected. Nothing ran."}
                  </span>
                </p>
              ) : null}
            </>
          )}
        </Collapsible.Panel>
      </Collapsible.Root>
    </div>
  )
}

export default Plan
