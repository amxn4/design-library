"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-amber:oklch(0.555 0.125 60);--chatcn-bg:oklch(1 0 0);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-out-soft:cubic-bezier(0.25, 0.46, 0.45, 0.94);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xs:4px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-amber:oklch(0.800 0.140 74);--chatcn-bg:oklch(0.145 0 0);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--chatcn-gray-400);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-press{transition: transform 150ms var(--chatcn-ease-out);}.chatcn-press:active{transform: scale(var(--chatcn-press-scale)); transition-duration: 100ms;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-queued-messages")) {
  const style = document.createElement("style")
  style.id = "chatcn-queued-messages"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** `after-run` waits for the run to finish. `steer` goes in at the next step, mid-run. */
export type QueuedMode = "after-run" | "steer"

export interface QueuedMessage {
  id: string
  text: string
  mode: QueuedMode
  /** `sending` while the runtime delivers it, `failed` when delivery did not work. */
  status?: "queued" | "sending" | "failed"
}

export interface QueuedMessagesProps extends Omit<React.ComponentProps<"section">, "onChange"> {
  /** Controlled queue. Use with `onItemsChange`. */
  items?: QueuedMessage[]
  defaultItems?: QueuedMessage[]
  /** Every edit, reorder, mode change, removal and undo comes through here. */
  onItemsChange?: (items: QueuedMessage[]) => void
  /** Retry a message whose delivery failed. */
  onRetry?: (id: string) => void
  /** How long the undo row stays after a removal. Default 5000 ms; paused while hovered or focused. */
  undoMs?: number
}

interface Tombstone {
  key: string
  items: QueuedMessage[]
  /** Row index where the undo row sits, and where the messages come back. */
  index: number
}

type Row =
  | { kind: "item"; key: string; item: QueuedMessage }
  | { kind: "undo"; key: string; stone: Tombstone }

function buildRows(items: QueuedMessage[], stones: Tombstone[]): Row[] {
  const rows: Row[] = items.map((item) => ({ kind: "item", key: item.id, item }))
  for (const stone of [...stones].sort((a, b) => a.index - b.index)) {
    rows.splice(Math.min(stone.index, rows.length), 0, { kind: "undo", key: stone.key, stone })
  }
  return rows
}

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

function snippet(text: string, max = 48) {
  const flat = text.replace(/\s+/g, " ").trim()
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat
}

/** Returns a copy of `list` with the item at `from` moved to `to`. */
function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice()
  const [item] = next.splice(from, 1)
  if (item !== undefined) next.splice(to, 0, item)
  return next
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

export function Button({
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
  ["path", {"d":"M5.49 17.46A8.5 8.5 0 1 0 6.54 5.49"}],
  ["path", {"d":"m8.21 8.65-2.94-.26a2 2 0 0 1-1.82-2.16l.26-2.94"}],
]

export const RotateCcwIcon: Icon = /* @__PURE__ */ createIcon("rotate-ccw", iconNode)

function UndoRow({
  stone,
  itemProps,
  undoMs,
  onUndo,
  onExpire,
}: {
  stone: Tombstone
  itemProps: ReturnType<ReturnType<typeof useChatcnPlanReorder>["getItemProps"]>
  undoMs: number
  onUndo: () => void
  onExpire: () => void
}) {
  const [paused, setPaused] = React.useState(false)
  const undoRef = React.useRef<HTMLButtonElement>(null)
  const expire = React.useRef(onExpire)
  expire.current = onExpire

  React.useEffect(() => {
    if (paused) return
    const id = window.setTimeout(() => expire.current(), undoMs)
    return () => window.clearTimeout(id)
  }, [paused, undoMs])

  // Removing with the keyboard puts focus on Undo, so taking it back is one keypress.
  React.useEffect(() => {
    if (document.activeElement === document.body || document.activeElement === null) {
      undoRef.current?.focus({ preventScroll: true })
    }
  }, [])

  const first = stone.items[0]
  const label =
    stone.items.length === 1 && first
      ? `Removed “${snippet(first.text)}”`
      : `Removed ${stone.items.length} messages`

  return (
    <li
      {...itemProps}
      data-slot="queued-undo"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "rounded-(--chatcn-radius-sm) flex min-h-10 min-w-0 items-center gap-2 py-1 ps-2 pe-1",
        "ease-(--chatcn-ease-out) transition-opacity duration-150 starting:opacity-0",
      )}
    >
      <span className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) min-w-0 flex-1 truncate">{label}</span>
      <Button ref={undoRef} size="xs" onClick={onUndo}>
        <RotateCcwIcon aria-hidden="true" />
        Undo
      </Button>
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Row
 * -----------------------------------------------------------------------------------------------*/

interface QueuedRowProps {
  item: QueuedMessage
  index: number
  count: number
  animate: boolean
  dragging: boolean
  itemProps: ReturnType<ReturnType<typeof useChatcnPlanReorder>["getItemProps"]>
  handleProps: ReturnType<ReturnType<typeof useChatcnPlanReorder>["getHandleProps"]>
  onChange: (patch: Partial<QueuedMessage>) => void
  onRemove: () => void
  onRetry?: () => void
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

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
export function Spinner({ className, label }: { className?: string; label?: string }) {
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
 * Mode toggle
 *
 * The mode is the row's bullet: a clock while the message waits for the run, an arrow in the
 * accent while it steers. Clicking the bullet flips it; the two glyphs trade places with a short
 * scale, fade and blur. Keyboard changes swap instantly.
 * -----------------------------------------------------------------------------------------------*/

const MODE_HINT: Record<QueuedMode, string> = {
  "after-run": "Sends after this run. Click to steer.",
  steer: "Steers at the next step. Click to wait.",
}

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 6.75v4.26a1.75 1.75 0 0 0 .85 1.5l2.9 1.74"}],
]

const ClockIcon: Icon = /* @__PURE__ */ createIcon("clock", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"m6.88 9.31 10.76-4.59a1.25 1.25 0 0 1 1.64 1.64l-4.59 10.76a1.25 1.25 0 0 1-2.36-.18l-.9-3.48a1.25 1.25 0 0 0-.89-.89l-3.48-.9a1.25 1.25 0 0 1-.18-2.36"}],
]

const NavigationIcon: Icon = /* @__PURE__ */ createIcon("navigation", iconNode3)

function ModeToggle({
  value,
  onChange,
  index,
}: {
  value: QueuedMode
  onChange: (mode: QueuedMode) => void
  index: number
}) {
  const [instant, setInstant] = React.useState(false)
  const steer = value === "steer"
  const glyph = (on: boolean) =>
    cn(
      "col-start-1 row-start-1 size-3.5",
      "ease-(--chatcn-ease-out) transition-[opacity,scale,filter] duration-150 motion-reduce:transition-opacity",
      on ? "scale-100 opacity-100" : "scale-50 opacity-0 blur-[2px] motion-reduce:scale-100",
      instant && "transition-none",
    )
  return (
    <Tooltip content={MODE_HINT[value]}>
      <button
        type="button"
        data-slot="queued-mode"
        aria-pressed={steer}
        aria-label={`Steer message ${index + 1} now`}
        // detail is 0 when Enter or Space clicked it: keyboard changes never animate.
        onClick={(event) => {
          setInstant(event.detail === 0)
          onChange(steer ? "after-run" : "steer")
        }}
        className={cn(
          "chatcn-focus chatcn-press rounded-(--chatcn-radius-xs) grid h-8 w-6 shrink-0 place-items-center",
          "ease-(--chatcn-ease-standard) transition-colors duration-150",
          "hover:bg-(color:--chatcn-fill-hover) pointer-coarse:h-11 pointer-coarse:w-9",
          steer ? "text-(color:--chatcn-accent)" : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
        )}
      >
        <ClockIcon aria-hidden="true" className={glyph(!steer)} />
        <NavigationIcon aria-hidden="true" className={glyph(steer)} />
      </button>
    </Tooltip>
  )
}

function isComposing(event: React.KeyboardEvent, composing: boolean) {
  // biome-ignore lint/suspicious/noExplicitAny: keyCode 229 is the only Safari IME signal
  return event.nativeEvent.isComposing || composing || (event.nativeEvent as any).keyCode === 229
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const MODE_TEXT: Record<QueuedMode, string> = {
  "after-run": "Send after this run",
  steer: "Steer now",
}

const iconNode4: IconNode = [
  ["path", {"d":"m3.79 18.63.87-2.6a1.5 1.5 0 0 1 .36-.58l9.65-9.65a2.5 2.5 0 0 1 3.53 0 2.5 2.5 0 0 1 0 3.53l-9.65 9.65a1.5 1.5 0 0 1-.58.36l-2.6.87a1.25 1.25 0 0 1-1.58-1.58"}],
  ["path", {"d":"m13.25 7.21 3.54 3.54"}],
]

const PencilIcon: Icon = /* @__PURE__ */ createIcon("pencil", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M3.5 6h17"}],
  ["path", {"d":"M10 3h4"}],
  ["path", {"d":"m5.75 9.25.6 9.41A2.5 2.5 0 0 0 8.85 21h6.3a2.5 2.5 0 0 0 2.5-2.34l.6-9.41"}],
  ["path", {"d":"M10 11.5V17"}],
  ["path", {"d":"M14 11.5V17"}],
]

const Trash2Icon: Icon = /* @__PURE__ */ createIcon("trash-2", iconNode5)

const iconNode6: IconNode = [
  ["path", {"d":"M8.4 5.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M14.4 5.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M8.4 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M14.4 12a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M8.4 18.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
  ["path", {"d":"M14.4 18.5a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0"}],
]

const GripVerticalIcon: Icon = /* @__PURE__ */ createIcon("grip-vertical", iconNode6)

function QueuedRow({
  item,
  index,
  count,
  animate,
  dragging,
  itemProps,
  handleProps,
  onChange,
  onRemove,
  onRetry,
}: QueuedRowProps) {
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(item.text)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const textRef = React.useRef<HTMLButtonElement>(null)
  const composing = React.useRef(false)
  const returnFocus = React.useRef(false)
  useChatcnAutoResize(textareaRef, { value: draft, enabled: editing })
  const sending = item.status === "sending"
  const failed = item.status === "failed"
  const locked = sending

  React.useEffect(() => {
    if (!editing) {
      if (returnFocus.current) textRef.current?.focus({ preventScroll: true })
      returnFocus.current = false
      return
    }
    const el = textareaRef.current
    if (!el) return
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
  }, [editing])

  const startEdit = () => {
    if (locked) return
    setDraft(item.text)
    setEditing(true)
  }
  const save = () => {
    returnFocus.current = true
    const text = draft.trim()
    setEditing(false)
    if (text.length === 0) onRemove()
    else if (text !== item.text) onChange({ text })
  }
  const cancel = () => {
    returnFocus.current = true
    setEditing(false)
    setDraft(item.text)
  }

  return (
    <li
      {...itemProps}
      data-slot="queued-message"
      data-mode={item.mode}
      data-queued-status={item.status ?? "queued"}
      data-dragging={dragging ? "" : undefined}
      data-editing={editing ? "" : undefined}
      className={cn(
        "group/queued rounded-(--chatcn-radius-sm) bg-(color:--chatcn-card) relative flex min-w-0 items-start gap-0.5 py-1 ps-1 pe-1",
        "hover:bg-(color:--chatcn-fill)/60 focus-within:bg-(color:--chatcn-fill)/60 data-[editing]:bg-(color:--chatcn-fill)",
        dragging && "shadow-(--chatcn-shadow-md) bg-(color:--chatcn-card) hover:bg-(color:--chatcn-card) z-10",
        animate &&
          "ease-(--chatcn-ease-out-soft) transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
      )}
    >
      {sending ? (
        <span className="text-(color:--chatcn-blue) grid h-8 w-6 shrink-0 place-items-center pointer-coarse:h-11 pointer-coarse:w-9">
          <Spinner className="size-3.5" />
        </span>
      ) : (
        <ModeToggle value={item.mode} index={index} onChange={(mode) => onChange({ mode })} />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {editing ? (
          <textarea
            ref={textareaRef}
            value={draft}
            rows={1}
            aria-label={`Edit queued message ${index + 1}`}
            onChange={(event) => setDraft(event.target.value)}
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
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                save()
              } else if (event.key === "Escape") {
                event.preventDefault()
                event.stopPropagation()
                cancel()
              }
            }}
            onBlur={(event) => {
              // Clicking Save or Cancel handles itself; anywhere else saves, like a note app.
              if (event.relatedTarget?.closest("[data-queued-edit-actions]")) return
              if (editing) save()
            }}
            className={cn(
              "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) max-h-40 min-h-8 w-full resize-none bg-transparent px-1 py-1.5 outline-none",
              "chatcn-scroll field-sizing-content overflow-y-auto",
            )}
          />
        ) : (
          <button
            ref={textRef}
            type="button"
            onClick={startEdit}
            onKeyDown={(event) => {
              if ((event.key === "Backspace" || event.key === "Delete") && !locked) {
                event.preventDefault()
                onRemove()
              }
            }}
            aria-label={`Queued message ${index + 1} of ${count}: ${item.text}. ${MODE_TEXT[item.mode]}. Press Enter to edit, Delete to remove.`}
            disabled={locked}
            className={cn(
              "chatcn-focus rounded-(--chatcn-radius-xs) text-[0.875rem]/[1.25rem] tracking-[-0.003em] min-h-8 w-full px-1 py-1.5 text-start",
              "text-pretty [overflow-wrap:anywhere]",
              sending
                ? "text-(color:--chatcn-fg-subtle) cursor-default"
                : "text-(color:--chatcn-fg-muted) hover:text-(color:--chatcn-fg) cursor-text",
              "ease-(--chatcn-ease-standard) transition-colors duration-150",
            )}
          >
            <span className="line-clamp-2">{item.text}</span>
          </button>
        )}
        {failed && !editing ? (
          <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-red) min-h-5 px-1 pb-1 text-pretty">
            Not delivered. Check your connection, then retry.
          </p>
        ) : null}
      </div>

      {editing ? (
        <div data-queued-edit-actions="" className="flex h-8 shrink-0 items-center gap-1">
          <Button size="xs" onClick={cancel}>
            Cancel
          </Button>
          <Button size="xs" variant="solid" onClick={save}>
            Save
          </Button>
        </div>
      ) : (
        <div className="flex h-8 shrink-0 items-center gap-0.5">
          {sending ? (
            // The row's edit and remove actions leave while it sends, so the label takes the
            // trailing edge every other row's last action sits on.
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) px-2 tabular-nums">
              {item.mode === "steer" ? "Steering" : "Sending"}
            </span>
          ) : failed && onRetry ? (
            <Tooltip content="Retry">
              <Button
                size="xs"
                variant="outline"
                aria-label={`Retry message ${index + 1}`}
                onClick={onRetry}
              >
                <RotateCcwIcon aria-hidden="true" />
                {/* Narrow queues keep the room for the message; the icon still says retry. */}
                <span className="hidden @[26rem]/queue:inline">Retry</span>
              </Button>
            </Tooltip>
          ) : null}
          <span
            className={cn(
              "ms-1 flex items-center gap-0.5",
              // Always there, faint until the row is in use: nothing jumps and nothing hides.
              "[&_button]:text-(color:--chatcn-fg-faint) group-focus-within/queued:[&_button]:text-(color:--chatcn-fg-subtle) group-hover/queued:[&_button]:text-(color:--chatcn-fg-subtle)",
              sending && "hidden",
            )}
          >
            <Tooltip content="Edit">
              <Button
                size="icon-xs"
                aria-label={`Edit message ${index + 1}`}
                onClick={startEdit}
                className="pointer-coarse:size-11"
              >
                <PencilIcon />
              </Button>
            </Tooltip>
            <Tooltip content="Remove">
              <Button
                size="icon-xs"
                aria-label={`Remove message ${index + 1}`}
                onClick={onRemove}
                className="pointer-coarse:size-11"
              >
                <Trash2Icon />
              </Button>
            </Tooltip>
            <button
              type="button"
              {...handleProps}
              disabled={count < 2}
              className={cn(
                "chatcn-focus rounded-(--chatcn-radius-xs) grid h-8 w-5 cursor-grab touch-none place-items-center active:cursor-grabbing",
                "hover:text-(color:--chatcn-fg) ease-(--chatcn-ease-standard) transition-colors duration-150",
                "disabled:invisible pointer-coarse:h-11 pointer-coarse:w-8",
              )}
            >
              <GripVerticalIcon aria-hidden="true" className="size-4" />
            </button>
          </span>
        </div>
      )}
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * QueuedMessages
 * -----------------------------------------------------------------------------------------------*/

/**
 * Messages the user typed while the agent works, held in a visible queue above the composer.
 * Each one says when it goes in: after this run, or now, to steer the agent at its next step.
 * Edit in place, drag or arrow-key to reorder, remove with undo.
 */
export function QueuedMessages({
  items: itemsProp,
  defaultItems = [],
  onItemsChange,
  onRetry,
  undoMs = 5000,
  className,
  ...props
}: QueuedMessagesProps) {
  const [itemsState, setItemsState] = React.useState(defaultItems)
  const items = itemsProp ?? itemsState
  const [stones, setStones] = React.useState<Tombstone[]>([])
  const [initialIds] = React.useState(() => new Set(items.map((i) => i.id)))
  const [message, setMessage] = React.useState("")
  const headingId = React.useId()

  const commit = (next: QueuedMessage[]) => {
    if (itemsProp === undefined) setItemsState(next)
    onItemsChange?.(next)
  }

  // Undo rows only make sense for messages that are still gone.
  const liveIds = new Set(items.map((i) => i.id))
  const visibleStones = stones.filter((s) => s.items.some((i) => !liveIds.has(i.id)))
  const rows = buildRows(items, visibleStones)
  const rowKeys = rows.map((r) => r.key)

  const reorder = useChatcnPlanReorder({
    ids: rowKeys,
    fixed: visibleStones.map((s) => s.key),
    noun: "message",
    label: (key) => {
      const i = items.findIndex((it) => it.id === key)
      return `${i + 1}, ${snippet(items[i]?.text ?? "", 32)}`
    },
    onMove: (from, to) => {
      const moved = moveItem(rows, from, to)
      setStones((prev) =>
        prev.map((s) => {
          const at = moved.findIndex((r) => r.key === s.key)
          return at === -1 ? s : { ...s, index: at }
        }),
      )
      commit(moved.flatMap((r) => (r.kind === "item" ? [r.item] : [])))
    },
  })

  const remove = (ids: string[]) => {
    const gone = items.filter((i) => ids.includes(i.id))
    if (gone.length === 0) return
    const index = rows.findIndex((r) => r.kind === "item" && ids.includes(r.item.id))
    const key = `undo-${gone.map((g) => g.id).join("-")}`
    setStones((prev) => [...prev.filter((s) => s.key !== key), { key, items: gone, index }])
    commit(items.filter((i) => !ids.includes(i.id)))
    setMessage(
      gone.length === 1
        ? "Message removed. Undo is available."
        : `${gone.length} messages removed. Undo is available.`,
    )
  }

  const undo = (stone: Tombstone) => {
    setStones((prev) => prev.filter((s) => s.key !== stone.key))
    const back = stone.items.filter((i) => !liveIds.has(i.id))
    // Put them back where the undo row sits, counted in messages rather than rows.
    const before = rows
      .slice(
        0,
        rows.findIndex((r) => r.key === stone.key),
      )
      .filter((r) => r.kind === "item").length
    const next = [...items.slice(0, before), ...back, ...items.slice(before)]
    commit(next)
    setMessage(back.length === 1 ? "Message restored." : `${back.length} messages restored.`)
  }

  if (rows.length === 0) return null

  const steering = items.filter((i) => i.mode === "steer").length
  const hint =
    steering === 0
      ? "Sends when the agent finishes this run."
      : steering === items.length
        ? "Goes in at the agent's next step."
        : "Steering goes in at the next step. The rest waits for this run."

  return (
    <section
      aria-labelledby={headingId}
      data-slot="queued-messages"
      className={cn(
        "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) rounded-(--chatcn-radius-lg) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) @container/queue flex min-w-0 flex-col",
        "ease-(--chatcn-ease-out-soft) transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
        className,
      )}
      {...props}
    >
      {/* The title lines up with the message text; the row bullets hang in the margin. */}
      <header className="flex h-9 min-w-0 items-center gap-2 ps-10 pe-1.5 pointer-coarse:ps-13">
        <h3
          id={headingId}
          className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) shrink-0 font-medium tabular-nums"
        >
          {items.length} queued
        </h3>
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) hidden min-w-0 flex-1 truncate @[26rem]/queue:block">
          {hint}
        </p>
        {items.length > 1 ? (
          <Button
            size="xs"
            onClick={() => remove(items.filter((i) => i.status !== "sending").map((i) => i.id))}
            className="ms-auto shrink-0"
          >
            Clear
          </Button>
        ) : null}
      </header>
      <ol aria-labelledby={headingId} className="relative flex flex-col gap-0.5 px-1.5 pb-1.5">
        {rows.map((row) => {
          if (row.kind === "undo") {
            return (
              <UndoRow
                key={row.key}
                stone={row.stone}
                itemProps={reorder.getItemProps(row.key)}
                undoMs={undoMs}
                onUndo={() => undo(row.stone)}
                onExpire={() => setStones((prev) => prev.filter((s) => s.key !== row.key))}
              />
            )
          }
          const index = items.findIndex((i) => i.id === row.item.id)
          return (
            <QueuedRow
              key={row.key}
              item={row.item}
              index={index}
              count={items.length}
              animate={!initialIds.has(row.item.id)}
              dragging={reorder.draggingId === row.key}
              itemProps={reorder.getItemProps(row.key)}
              handleProps={reorder.getHandleProps(row.key)}
              onChange={(patch) =>
                commit(items.map((i) => (i.id === row.item.id ? { ...i, ...patch } : i)))
              }
              onRemove={() => remove([row.item.id])}
              onRetry={onRetry ? () => onRetry(row.item.id) : undefined}
            />
          )
        })}
      </ol>
      <span aria-live="polite" className="sr-only">
        {reorder.announcement || message}
      </span>
    </section>
  )
}

export default QueuedMessages
