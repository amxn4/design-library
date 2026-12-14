"use client";

import * as React from "react";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleAlert as CircleAlertIcon,
  LoaderCircle as LoaderCircleIcon,
  RotateCcw as RetryIcon,
  Undo2 as UndoIcon,
  X as CloseIcon,
} from "honestui/icons";

import { cn } from "@/lib/utils";

// --- undoable-action-types (Honest UI, undoable-action-types.ts) ---
/**
 * `waiting`: applied on screen, counting down, and Undo still possible.
 * `committing`: the countdown ended and the request is in flight.
 * `failed`: the request rejected and the change was taken back.
 */
export type UndoableEntryPhase = "waiting" | "committing" | "failed"

export type UndoableEntry = {
  id: string
  /** What happened, in the past tense: "Archived 3 conversations". */
  message: string
  phase: UndoableEntryPhase
  /** The full countdown, in milliseconds. */
  duration: number
  /** Milliseconds left when the countdown was last paused or started. */
  remaining: number
  /** When the countdown ends, in `Date.now()` time. `null` while paused or not waiting. */
  deadline: number | null
  error?: unknown
}

export type UndoableRunOptions<TResult = unknown> = {
  /** What happened, in the past tense. Shown beside Undo and announced. */
  message: string
  /**
   * Makes the change on screen at once and returns the function that takes it
   * back. The rollback runs on Undo and when the commit fails.
   */
  apply?: (() => (() => void) | void) | undefined
  /** The real request, sent only when the countdown ends without an Undo. */
  commit: (context: { signal: AbortSignal }) => Promise<TResult>
  /** Overrides the queue's countdown for this action, in milliseconds. */
  duration?: number | undefined
  onCommit?: ((result: TResult) => void) | undefined
  onUndo?: (() => void) | undefined
  onError?: ((error: unknown) => void) | undefined
}

export type UndoableEvent =
  | { type: "added"; entry: UndoableEntry }
  | { type: "undone"; entry: UndoableEntry }
  | { type: "committed"; entry: UndoableEntry }
  | { type: "failed"; entry: UndoableEntry }

export type UndoableQueueState = {
  entries: readonly UndoableEntry[]
  /** True while anything holds the countdowns: a pointer over the bar, focus in it, or a hidden tab. */
  paused: boolean
  /** The latest thing that happened, for the bar's announcement. `seq` changes with each event. */
  lastEvent: (UndoableEvent & { seq: number }) | null
}

export type UndoableQueueOptions = {
  /** Countdown length in milliseconds. */
  duration?: number | undefined
  /**
   * How many actions may wait at once. A new action beyond this commits the
   * oldest waiting one straight away.
   */
  max?: number | undefined
  /** The clock. Tests pass a fake one. */
  now?: (() => number) | undefined
}

export type UndoableQueueStore = {
  getState: () => UndoableQueueState
  subscribe: (listener: () => void) => () => void
  /** Applies the change and starts its countdown. Returns the entry's id. */
  run: <TResult>(options: UndoableRunOptions<TResult>) => string
  /** Takes a waiting action back before it commits. */
  undo: (id: string) => void
  /** Re-applies a failed action and commits it at once. */
  retry: (id: string) => void
  /** Removes a failed entry. A waiting one is committed now instead. */
  dismiss: (id: string) => void
  /** Holds or releases the countdowns for a reason, such as "hover" or "focus". */
  setPaused: (reason: string, paused: boolean) => void
  /** Commits every waiting action now, as when the page is about to go away. */
  flush: () => void
}

export type UndoableAction = UndoableQueueState &
  Pick<UndoableQueueStore, "run" | "undo" | "retry" | "dismiss" | "setPaused" | "flush">

export type UndoBarLabels = {
  /** The accessible name of the bar's region. */
  region: string
  undo: string
  undoAction: (message: string) => string
  retry: string
  dismiss: string
  committing: (message: string) => string
  failed: (message: string, error: unknown) => string
  /** Read out when an action is added. */
  added: (message: string, seconds: number) => string
  undone: (message: string) => string
  /** The countdown beside Undo. */
  secondsLeft: (seconds: number) => string
}

// --- undoable-action-utils (Honest UI, undoable-action-utils.ts) ---
export const DEFAULT_UNDO_DURATION = 6000
export const DEFAULT_UNDO_MAX = 3

export const defaultUndoBarLabels: UndoBarLabels = {
  region: "Recent actions",
  undo: "Undo",
  undoAction: (message) => `Undo: ${message}`,
  retry: "Retry",
  dismiss: "Dismiss",
  committing: (message) => `${message}…`,
  failed: (message) => `${message} did not go through, so it was taken back.`,
  added: (message, seconds) => `${message}. Undo is available for ${seconds} seconds.`,
  undone: (message) => `Undone: ${message}.`,
  secondsLeft: (seconds) => `${seconds}s`,
}

/** Whole seconds left, rounded up, so the count reads 6, 5, … 1 and never 0 while waiting. */
export function getSecondsLeft(entry: Pick<UndoableEntry, "remaining" | "deadline">, now: number): number {
  const left = entry.deadline === null ? entry.remaining : entry.deadline - now
  return Math.max(0, Math.ceil(left / 1000))
}

/** How much of the countdown is left, from 1 down to 0. */
export function getCountdownFraction(
  entry: Pick<UndoableEntry, "remaining" | "deadline" | "duration">,
  now: number
): number {
  if (entry.duration <= 0) return 0
  const left = entry.deadline === null ? entry.remaining : entry.deadline - now
  return Math.min(1, Math.max(0, left / entry.duration))
}

type Internal = {
  options: UndoableRunOptions<unknown>
  rollback: (() => void) | null
  timer: ReturnType<typeof setTimeout> | null
  controller: AbortController | null
}

let nextId = 0

/**
 * Holds actions that already show on screen but have not been sent. Each one
 * counts down and commits when its time runs out, unless it is undone first.
 * Lives outside React, so an Undo pressed in the last frame is never lost to
 * a stale render.
 */
export function createUndoableQueue(queueOptions: UndoableQueueOptions = {}): UndoableQueueStore {
  const duration = queueOptions.duration ?? DEFAULT_UNDO_DURATION
  const max = Math.max(1, queueOptions.max ?? DEFAULT_UNDO_MAX)
  const now = queueOptions.now ?? (() => Date.now())

  let state: UndoableQueueState = { entries: [], paused: false, lastEvent: null }
  const internals = new Map<string, Internal>()
  const pauseReasons = new Set<string>()
  const listeners = new Set<() => void>()
  let seq = 0

  const emit = (next: Partial<UndoableQueueState>, event?: UndoableEvent) => {
    state = {
      ...state,
      ...next,
      ...(event ? { lastEvent: { ...event, seq: ++seq } } : {}),
    }
    listeners.forEach((listener) => listener())
  }

  const find = (id: string) => state.entries.find((entry) => entry.id === id)

  const replace = (id: string, patch: Partial<UndoableEntry>, event?: UndoableEvent["type"]) => {
    const entries = state.entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry))
    const updated = entries.find((entry) => entry.id === id)
    emit({ entries }, event && updated ? ({ type: event, entry: updated } as UndoableEvent) : undefined)
  }

  const remove = (id: string, event?: UndoableEvent["type"]) => {
    const entry = find(id)
    const internal = internals.get(id)
    if (internal?.timer) clearTimeout(internal.timer)
    internals.delete(id)
    emit(
      { entries: state.entries.filter((item) => item.id !== id) },
      event && entry ? ({ type: event, entry } as UndoableEvent) : undefined
    )
  }

  const schedule = (id: string) => {
    const internal = internals.get(id)
    const entry = find(id)
    if (!internal || !entry || entry.phase !== "waiting" || entry.deadline === null) return
    if (internal.timer) clearTimeout(internal.timer)
    internal.timer = setTimeout(() => commit(id), Math.max(0, entry.deadline - now()))
  }

  const commit = (id: string) => {
    const internal = internals.get(id)
    const entry = find(id)
    if (!internal || !entry || entry.phase === "committing") return
    if (internal.timer) clearTimeout(internal.timer)
    internal.timer = null
    const controller = new AbortController()
    internal.controller = controller
    replace(id, { phase: "committing", deadline: null, remaining: 0 })

    let request: Promise<unknown>
    try {
      request = Promise.resolve(internal.options.commit({ signal: controller.signal }))
    } catch (error) {
      request = Promise.reject(error)
    }

    request.then(
      (result) => {
        if (internals.get(id) !== internal || controller.signal.aborted) return
        internal.options.onCommit?.(result)
        remove(id, "committed")
      },
      (error: unknown) => {
        if (internals.get(id) !== internal || controller.signal.aborted) return
        internal.rollback?.()
        internal.rollback = null
        replace(id, { phase: "failed", error }, "failed")
        internal.options.onError?.(error)
      }
    )
  }

  const apply = (internal: Internal) => {
    const rollback = internal.options.apply?.()
    internal.rollback = typeof rollback === "function" ? rollback : null
  }

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    run(options) {
      const id = `undoable-${++nextId}`
      const entryDuration = options.duration ?? duration
      const internal: Internal = {
        options: options as UndoableRunOptions<unknown>,
        rollback: null,
        timer: null,
        controller: null,
      }
      internals.set(id, internal)
      apply(internal)

      const entry: UndoableEntry = {
        id,
        message: options.message,
        phase: "waiting",
        duration: entryDuration,
        remaining: entryDuration,
        deadline: pauseReasons.size > 0 ? null : now() + entryDuration,
      }
      emit({ entries: [...state.entries, entry] }, { type: "added", entry })
      schedule(id)

      // Too many waiting: the oldest goes through now rather than piling up.
      const waiting = state.entries.filter((item) => item.phase === "waiting")
      for (const extra of waiting.slice(0, Math.max(0, waiting.length - max))) commit(extra.id)

      return id
    },

    undo(id) {
      const internal = internals.get(id)
      const entry = find(id)
      if (!internal || !entry || entry.phase !== "waiting") return
      internal.rollback?.()
      internal.rollback = null
      internal.options.onUndo?.()
      remove(id, "undone")
    },

    retry(id) {
      const internal = internals.get(id)
      const entry = find(id)
      if (!internal || !entry || entry.phase !== "failed") return
      apply(internal)
      replace(id, { error: undefined })
      commit(id)
    },

    dismiss(id) {
      const entry = find(id)
      if (!entry) return
      if (entry.phase === "waiting") commit(id)
      else if (entry.phase === "failed") remove(id)
    },

    setPaused(reason, paused) {
      const wasPaused = pauseReasons.size > 0
      if (paused) pauseReasons.add(reason)
      else pauseReasons.delete(reason)
      const isPaused = pauseReasons.size > 0
      if (wasPaused === isPaused) return

      const at = now()
      const entries = state.entries.map((entry) => {
        if (entry.phase !== "waiting") return entry
        if (isPaused) {
          const internal = internals.get(entry.id)
          if (internal?.timer) clearTimeout(internal.timer)
          if (internal) internal.timer = null
          return { ...entry, remaining: Math.max(0, (entry.deadline ?? at) - at), deadline: null }
        }
        return { ...entry, deadline: at + entry.remaining }
      })
      emit({ entries, paused: isPaused })
      if (!isPaused) for (const entry of entries) schedule(entry.id)
    },

    flush() {
      for (const entry of state.entries) {
        if (entry.phase === "waiting") commit(entry.id)
      }
    },
  }
}

// --- use-undoable-action (Honest UI, use-undoable-action.ts) ---
/**
 * A queue of actions that show at once and are sent only after a countdown,
 * unless someone presses Undo. Call it above anything the actions remove, and
 * render one `UndoBar` with the result.
 *
 * When the component unmounts, actions still waiting are committed: nobody
 * undid them, so they stand.
 */
export function useUndoableAction(options: UndoableQueueOptions = {}): UndoableAction {
  const [store] = React.useState(() => createUndoableQueue(options))
  const state = React.useSyncExternalStore(store.subscribe, store.getState, store.getState)

  // A hidden tab holds the countdown, so nothing commits while nobody can see it.
  React.useEffect(() => {
    const sync = () => store.setPaused("hidden", document.visibilityState === "hidden")
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [store])

  React.useEffect(() => () => store.flush(), [store])

  return React.useMemo(
    () => ({
      ...state,
      run: store.run,
      undo: store.undo,
      retry: store.retry,
      dismiss: store.dismiss,
      setPaused: store.setPaused,
      flush: store.flush,
    }),
    [state, store]
  )
}

// --- button (Honest UI, button.tsx) ---
// Buttons are flat. A filled variant sets --button-fill and --button-hover;
// the shared classes paint the fill, add the short contact shadow every
// raised control has, and flatten the button when it is disabled.
const FILLED = [
  "bg-[var(--button-fill)] shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))]",
  "not-disabled:hover:bg-[var(--button-hover)] not-disabled:active:bg-[var(--button-hover)] data-popup-open:bg-[var(--button-hover)]",
  // Lighter than the secondary fill, so a disabled filled button does not
  // read as a secondary button.
  "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
]

const buttonVariants = cva(
  [
    // Layout
    "relative inline-flex w-fit shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border-0 bg-transparent outline-none select-none",
    // Label
    "[font-weight:var(--hui-font-weight-medium)]",
    // Motion: colors ease over 200ms, the press acknowledges within 100ms.
    "motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:active:[transition:var(--hui-transition-pressed)] motion-safe:not-disabled:active:scale-[var(--hui-scale-pressed)] data-disabled:not-disabled:active:scale-100",
    // Focus: an accent ring, offset so it clears a filled button.
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    // Disabled: stays focusable for tooltips, drops its elevation. Base UI parts
    // such as ToolbarButton mark it with data-disabled, not `disabled`.
    "disabled:pointer-events-auto data-disabled:pointer-events-auto disabled:cursor-not-allowed data-disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] disabled:shadow-none data-disabled:shadow-none",
    // Forced colors replace fills, so the shape needs a real border.
    "forced-colors:border forced-colors:border-[ButtonText] forced-colors:disabled:border-[GrayText] forced-colors:data-disabled:border-[GrayText]",
    // Touch: an invisible layer brings every size up to a 44px target.
    "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
    // Icons
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // The primary action is neutral ink: near-black on the light page and
        // near-white on the dark one. It leads a dense screen without adding a
        // color. The hover tone moves 14% toward the page background, which is
        // lighter in light mode and darker in dark mode.
        default: [
          "[--button-fill:var(--hui-color-background-neutral-emphasis)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-neutral-emphasis)_86%,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-emphasis)]",
          ...FILLED,
        ],
        // The theme accent. Use it for the one action on a screen that should
        // stand out in color, such as a marketing call to action.
        accent: [
          "[--button-fill:var(--hui-color-background-accent-emphasis)] [--button-hover:var(--hui-color-background-accent-emphasis-hover)] text-[var(--hui-color-foreground-accent-emphasis)]",
          ...FILLED,
        ],
        // The danger fill is darkened 10% so the white label reaches 4.5:1
        // (it is 3.9:1 on the raw token).
        destructive: [
          "[--button-fill:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_90%,black)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_80%,black)] text-[var(--hui-color-foreground-danger-emphasis)]",
          ...FILLED,
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
        ],
        // A flat tint with no elevation: one step below the outline button in
        // a row of actions.
        secondary: [
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-neutral-secondary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary-hover)] data-popup-open:bg-[var(--hui-color-background-neutral-secondary-hover)]",
          "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
        ],
        // The everyday button: a hairline edge on the page surface, with the
        // same edge and shadow as an input so the two line up in a toolbar.
        outline: [
          "border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-base-focus))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-base-primary-hover)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        // A soft red edge at rest; the strong edge and the tint arrive on
        // hover, so the button warns without shouting in a quiet toolbar.
        "destructive-outline": [
          "border-[0.5px] border-[var(--hui-color-border-danger-primary)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-danger-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-danger-emphasis)] not-disabled:hover:bg-[var(--hui-danger-3)] not-disabled:active:border-[var(--hui-color-border-danger-emphasis)] not-disabled:active:bg-[var(--hui-danger-3)] data-popup-open:bg-[var(--hui-danger-3)]",
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        ghost: [
          "border-[0.5px] border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:border-[var(--hui-color-border-ghost-hover,var(--hui-color-border-base-secondary))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
        link: [
          "text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
      },
      // Each size sets its own height, inline padding, corner radius, label
      // size, and icon size. The radius grows with the height so the corner
      // keeps the same proportion from 24px to 48px.
      size: {
        xs: "min-h-6 gap-[var(--hui-space-2)] rounded-[var(--hui-radius-1)] px-[var(--hui-space-3)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-xs,var(--hui-font-size-micro))] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-control-xs,var(--hui-line-height-micro))] [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] gap-[var(--hui-space-2)] rounded-[calc(var(--hui-radius-2)-2px)] px-2.5 py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-mini))] [letter-spacing:var(--hui-letter-spacing-mini)] [line-height:var(--hui-line-height-control-sm,var(--hui-line-height-mini))] [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "min-h-[var(--hui-density-control-height,36px)] gap-1.5 rounded-[var(--hui-radius-2)] px-[var(--hui-density-control-padding-inline,var(--hui-space-4))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [&_svg:not([class*='size-'])]:size-4",
        lg: "min-h-[var(--hui-control-height-lg,44px)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-6)] py-[calc(var(--hui-space-3)-1px)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-4",
        xl: "min-h-[var(--hui-space-11)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-7)] py-[var(--hui-space-4)] [font-size:var(--hui-font-size-large)] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:var(--hui-line-height-large)] [&_svg:not([class*='size-'])]:size-4.5",
        icon: "size-[var(--hui-density-control-height,36px)] rounded-[var(--hui-radius-2)] p-0 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[calc(var(--hui-radius-2)-2px)] p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg":
          "size-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-3)] p-0 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  asChild?: boolean
}

function Button({
  className,
  variant,
  size,
  render,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const renderValue = asChild
    ? (React.Children.only(children) as React.ReactElement<
        Record<string, unknown>
      >)
    : render

  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    renderValue ? undefined : "button"

  const defaultProps = {
    "data-slot": "button",
    className: cn(buttonVariants({ variant, size, className })),
    type: typeValue,
  }

  return useRender({
    defaultTagName: "button",
    render: renderValue,
    props: mergeProps<"button">(defaultProps, asChild ? props : { ...props, children }),
  })
}

export { Button, buttonVariants }

// --- undoable-action (Honest UI, undoable-action.tsx) ---
const bodyText =
  "[font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:20px]"

const barButton =
  "min-h-7 gap-[6px] px-[var(--hui-space-3)] shadow-none [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] [&_svg]:size-3.5 [&_svg]:text-[var(--hui-color-foreground-base-secondary)]"

/** Filled buttons lose their fill in forced colors, so they get an edge instead. */
const forcedColorsBorder = "forced-colors:border forced-colors:border-[ButtonText]"

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)")
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  )
}

/* -------------------------------------------------------------------------- */
/* Countdown                                                                  */
/* -------------------------------------------------------------------------- */

const RING_RADIUS = 7
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

/**
 * A ring that empties as the countdown runs, and the seconds beside Undo.
 * Drawn on each frame from the deadline, so a paused bar stops exactly where
 * it was. With reduced motion the ring steps once a second instead of sweeping.
 */
function useCountdown(entry: UndoableEntry, ring: React.RefObject<SVGCircleElement | null>) {
  const reducedMotion = usePrefersReducedMotion()
  const [seconds, setSeconds] = React.useState(() => Math.ceil(entry.remaining / 1000))

  React.useEffect(() => {
    let frame = 0
    let interval = 0
    const draw = () => {
      const now = Date.now()
      const fraction = getCountdownFraction(entry, now)
      const shown = reducedMotion ? Math.ceil(fraction * 10) / 10 : fraction
      ring.current?.setAttribute("stroke-dashoffset", String(RING_LENGTH * (1 - shown)))
      setSeconds(getSecondsLeft(entry, now))
    }
    draw()
    if (entry.phase === "waiting" && entry.deadline !== null) {
      if (reducedMotion) {
        interval = window.setInterval(draw, 250)
      } else {
        const loop = () => {
          draw()
          frame = window.requestAnimationFrame(loop)
        }
        frame = window.requestAnimationFrame(loop)
      }
    }
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearInterval(interval)
    }
  }, [entry, reducedMotion, ring])

  return seconds
}

function CountdownRing({ ring }: { ring: React.RefObject<SVGCircleElement | null> }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      className="size-[18px] shrink-0 -rotate-90"
      data-slot="undo-bar-countdown"
    >
      <circle
        cx="9"
        cy="9"
        r={RING_RADIUS}
        fill="none"
        strokeWidth="1.5"
        className="stroke-[var(--hui-color-border-base-primary)]"
      />
      <circle
        ref={ring}
        cx="9"
        cy="9"
        r={RING_RADIUS}
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={RING_LENGTH}
        strokeDashoffset={0}
        className="stroke-[var(--hui-color-foreground-base-primary)] forced-colors:stroke-[CanvasText]"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Entry                                                                      */
/* -------------------------------------------------------------------------- */

function UndoBarEntry({
  entry,
  action,
  labels,
}: {
  entry: UndoableEntry
  action: UndoableAction
  labels: UndoBarLabels
}) {
  const ring = React.useRef<SVGCircleElement>(null)
  const seconds = useCountdown(entry, ring)

  return (
    <li
      data-slot="undo-bar-entry"
      data-phase={entry.phase}
      className={cn(
        "flex min-h-11 w-full min-w-0 items-center gap-[var(--hui-space-3)] py-[6px] ps-[var(--hui-space-4)] pe-[6px]",
        bodyText
      )}
    >
      {entry.phase === "waiting" && <CountdownRing ring={ring} />}
      {entry.phase === "committing" && (
        <LoaderCircleIcon
          aria-hidden="true"
          className="size-[18px] shrink-0 p-px text-[var(--hui-color-foreground-base-secondary)] motion-safe:animate-spin"
        />
      )}
      {entry.phase === "failed" && (
        <CircleAlertIcon
          aria-hidden="true"
          className="size-[18px] shrink-0 p-px text-[var(--hui-color-foreground-danger-primary)]"
        />
      )}

      <span className="min-w-0 flex-1 break-words">
        {entry.phase === "failed"
          ? labels.failed(entry.message, entry.error)
          : entry.phase === "committing"
            ? labels.committing(entry.message)
            : entry.message}
      </span>

      {entry.phase === "waiting" && (
        <span className="flex shrink-0 items-center gap-[var(--hui-space-1)]">
          <span
            aria-hidden="true"
            data-slot="undo-bar-seconds"
            className="min-w-[3ch] text-end text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
          >
            {labels.secondsLeft(seconds)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-label={labels.undoAction(entry.message)}
            className={cn(barButton, forcedColorsBorder)}
            onClick={() => action.undo(entry.id)}
          >
            <UndoIcon aria-hidden="true" />
            {labels.undo}
          </Button>
        </span>
      )}

      {entry.phase === "failed" && (
        <span className="flex shrink-0 items-center gap-[var(--hui-space-1)]">
          <Button
            variant="ghost"
            size="sm"
            className={cn(barButton, forcedColorsBorder)}
            onClick={() => action.retry(entry.id)}
          >
            <RetryIcon aria-hidden="true" />
            {labels.retry}
          </Button>
          <Button
            variant="link"
            size="icon-sm"
            aria-label={labels.dismiss}
            className="size-7 rounded-[var(--hui-radius-1)] text-[var(--hui-color-foreground-base-secondary)] not-disabled:hover:text-[var(--hui-color-foreground-base-primary)]"
            onClick={() => action.dismiss(entry.id)}
          >
            <CloseIcon aria-hidden="true" />
          </Button>
        </span>
      )}
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/* Bar                                                                        */
/* -------------------------------------------------------------------------- */

export type UndoBarProps = Omit<React.ComponentProps<"section">, "children"> & {
  action: UndoableAction
  labels?: Partial<UndoBarLabels> | undefined
}

/**
 * Lists the actions that are waiting to be sent, each with a countdown and
 * Undo, and the ones that failed, with Retry. Pointing at the bar or moving
 * focus into it holds every countdown. Keep it mounted: it renders nothing
 * visible while the queue is empty, but its announcements need it in place.
 */
function UndoBar({ action, labels: labelsProp, className, ...props }: UndoBarProps) {
  const labels = React.useMemo(() => ({ ...defaultUndoBarLabels, ...labelsProp }), [labelsProp])
  const { entries, lastEvent, setPaused } = action
  const rootRef = React.useRef<HTMLElement>(null)

  // One sentence per event. Ticking seconds are never announced.
  const announcement = React.useMemo(() => {
    if (!lastEvent) return ""
    const { entry } = lastEvent
    switch (lastEvent.type) {
      case "added":
        return labels.added(entry.message, Math.round(entry.duration / 1000))
      case "undone":
        return labels.undone(entry.message)
      case "failed":
        return labels.failed(entry.message, entry.error)
      default:
        return ""
    }
  }, [lastEvent, labels])

  // Undo removes the button that was pressed. Keep focus inside the bar, or on
  // the bar itself, so the next Tab does not start from the top of the page.
  const lastFocusedInside = React.useRef(false)
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !lastFocusedInside.current) return
    if (root.contains(document.activeElement)) return
    const next = root.querySelector<HTMLElement>("button")
    ;(next ?? root).focus()
    if (!next) {
      lastFocusedInside.current = false
      setPaused("focus", false)
    }
  }, [entries, setPaused])

  // Releasing the holds when the bar goes away keeps the queue from stalling.
  React.useEffect(
    () => () => {
      setPaused("hover", false)
      setPaused("focus", false)
    },
    [setPaused]
  )

  return (
    <section
      ref={rootRef}
      aria-label={labels.region}
      tabIndex={-1}
      data-slot="undo-bar"
      data-empty={entries.length === 0 ? "" : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused("hover", true)
      }}
      onPointerLeave={() => setPaused("hover", false)}
      onFocus={() => {
        lastFocusedInside.current = true
        setPaused("focus", true)
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
        lastFocusedInside.current = false
        setPaused("focus", false)
      }}
      className={cn(
        "w-full min-w-0 text-[var(--hui-color-foreground-base-primary)] outline-none focus-visible:[outline:var(--hui-focus-ring)] rounded-[var(--hui-radius-3)]",
        className
      )}
      {...props}
    >
      <p role="status" className="sr-only" data-slot="undo-bar-announcement">
        {announcement}
      </p>
      {entries.length > 0 && (
        <ol
          className={cn(
            "m-0 list-none overflow-hidden rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] p-0 shadow-[var(--hui-shadow-floating,var(--hui-shadow-soft))]",
            "[&>*+*]:border-t-[0.5px] [&>*+*]:border-t-[var(--hui-color-border-base-primary)]"
          )}
        >
          {entries.map((entry) => (
            <UndoBarEntry key={entry.id} entry={entry} action={action} labels={labels} />
          ))}
        </ol>
      )}
    </section>
  )
}

export { UndoBar }

export default UndoBar;
