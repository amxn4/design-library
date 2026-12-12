"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useMergedRef } from "@/hooks/use-merged-ref"
import { type Outgoing, useOutgoing } from "@/hooks/use-outgoing"

type Status = "idle" | "holding" | "hint" | "pending" | "deleted" | "failed"
type Exit = "drain" | "fade"

export interface DeleteButtonProps extends Omit<
  React.ComponentProps<"button">,
  "children"
> {
  onConfirm?: () => void | Promise<unknown>
  onCancel?: () => void
  holdDuration?: number
  label?: string
  hintLabel?: string
  pendingLabel?: string
  doneLabel?: string
  failedLabel?: string
}

const TAP_MS = 180
const LABEL_EXIT_MS = 300
const DRAIN_MS = 600
const FADE_MS = 500
const LINGER_MS: Partial<Record<Status, number>> = {
  hint: 1600,
  deleted: 1800,
  failed: 1800,
}

const SETTLE = "cubic-bezier(0.32, 0.72, 0, 1)"
const REST = "cubic-bezier(0.4, 0, 0.2, 1)"
const HOLD = "cubic-bezier(0.3, 0, 0.75, 1)"
const FEATHER = 24

function isPromise(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PromiseLike<unknown>).then === "function"
  )
}

function snapBack(fill: HTMLElement) {
  const inner = fill.firstElementChild
  if (!(inner instanceof HTMLElement)) return
  fill.style.transition = "none"
  inner.style.transition = "none"
  fill.style.translate = "-100%"
  inner.style.translate = `calc(100% + ${FEATHER}px)`
  fill.getBoundingClientRect()
}

const isHoldKey = (event: React.KeyboardEvent) =>
  event.key === " " || event.key === "Enter"

interface FaceProps {
  status: Status
  text: string
  leaving: Outgoing<string> | null
  width: number | null
  lid: string
  measureRef?: React.Ref<HTMLSpanElement>
}

function Face({ status, text, leaving, width, lid, measureRef }: FaceProps) {
  const holding = status === "holding"
  const spinning = status === "pending"
  const done = status === "deleted"
  const bin = !spinning && !done

  return (
    <span className="relative inline-flex items-center gap-1.5">
      <span className="relative grid size-4 place-items-center *:col-start-1 *:row-start-1 *:size-4 *:motion-reduce:transition-none">
        <span
          className={cn(
            bin
              ? "[transition:opacity_400ms_cubic-bezier(0.22,1,0.36,1)_100ms,scale_400ms_cubic-bezier(0.22,1,0.36,1)_100ms,filter_400ms_cubic-bezier(0.22,1,0.36,1)_100ms]"
              : "scale-[0.8] opacity-0 blur-[2px] [transition:opacity_200ms_cubic-bezier(0.4,0,1,1),scale_200ms_cubic-bezier(0.4,0,1,1),filter_200ms_cubic-bezier(0.4,0,1,1)]"
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="block size-full overflow-visible"
          >
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <g
              className="group-hover/delete:-translate-y-px group-hover/delete:rotate-[-8deg] motion-reduce:transition-none!"
              style={{
                transformBox: "view-box",
                transformOrigin: "3px 6px",
                translate: holding ? "0 -1.5px" : undefined,
                rotate: holding ? "-26deg" : undefined,
                transition: lid,
              }}
            >
              <path d="M3 6h18" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </g>
          </svg>
        </span>

        <span
          className={cn(
            spinning
              ? "[transition:opacity_300ms_cubic-bezier(0.22,1,0.36,1)_100ms,scale_300ms_cubic-bezier(0.22,1,0.36,1)_100ms]"
              : "scale-[0.8] opacity-0 [transition:opacity_200ms_cubic-bezier(0.4,0,1,1),scale_200ms_cubic-bezier(0.4,0,1,1)]"
          )}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden
            className="block size-full animate-[spin_0.7s_linear_infinite]"
            style={{ animationPlayState: spinning ? "running" : "paused" }}
          >
            <circle cx="8" cy="8" r="6" strokeOpacity="0.25" />
            <path d="M8 2a6 6 0 0 1 6 6" />
          </svg>
        </span>

        <span
          className={cn(
            done
              ? "[transition:opacity_300ms_cubic-bezier(0.22,1,0.36,1)_60ms,scale_300ms_cubic-bezier(0.22,1,0.36,1)_60ms]"
              : "scale-[0.8] opacity-0 [transition:opacity_200ms_cubic-bezier(0.4,0,1,1),scale_200ms_cubic-bezier(0.4,0,1,1)]"
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="block size-full"
          >
            <path
              d="M4.5 12.5 9.5 17.5 19.5 7"
              pathLength={1}
              className={cn(
                "[stroke-dasharray:1] motion-reduce:transition-none",
                done
                  ? "[stroke-dashoffset:0] [transition:stroke-dashoffset_500ms_cubic-bezier(0.4,0,0.2,1)_100ms]"
                  : "[stroke-dashoffset:1] [transition:stroke-dashoffset_0s_linear_250ms]"
              )}
            />
          </svg>
        </span>
      </span>

      <span
        className="relative inline-flex h-5 items-center leading-5 [transition:width_450ms_cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
        style={{ width: width ?? undefined }}
      >
        {measureRef && (
          <span
            ref={measureRef}
            aria-hidden
            className="invisible absolute whitespace-nowrap"
          >
            {text}
          </span>
        )}
        {leaving && (
          <span
            key={leaving.key}
            aria-hidden
            className="absolute left-0 -translate-y-[3px] whitespace-nowrap opacity-0 blur-[2px] [transition:opacity_250ms_cubic-bezier(0.4,0,1,1),translate_300ms_cubic-bezier(0.4,0,0.2,1),filter_300ms_cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
          >
            {leaving.node}
          </span>
        )}
        <span
          key={text}
          className={cn(
            "whitespace-nowrap",
            width !== null &&
              "[transition:opacity_400ms_cubic-bezier(0.22,1,0.36,1)_100ms,translate_450ms_cubic-bezier(0.22,1,0.36,1)_100ms,filter_400ms_cubic-bezier(0.22,1,0.36,1)_100ms] motion-reduce:transition-none starting:translate-y-[4px] starting:opacity-0 starting:blur-[2px]"
          )}
        >
          {text}
        </span>
      </span>
    </span>
  )
}

export function DeleteButton({
  onConfirm,
  onCancel,
  holdDuration = 900,
  label = "Delete",
  hintLabel = "Hold to delete",
  pendingLabel = "Deleting",
  doneLabel = "Deleted",
  failedLabel = "Could not delete",
  disabled = false,
  className,
  ref,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  onContextMenu,
  ...props
}: DeleteButtonProps) {
  const hintId = React.useId()
  const [status, setStatus] = React.useState<Status>("idle")
  const [exit, setExit] = React.useState<Exit>("drain")

  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const mergedRef = useMergedRef(buttonRef, ref)
  const fillRef = React.useRef<HTMLSpanElement>(null)
  const hold = React.useRef<{ start: number; timer: number } | null>(null)
  const [remaining, setRemaining] = React.useState(holdDuration)

  React.useEffect(() => () => window.clearTimeout(hold.current?.timer), [])

  React.useEffect(() => {
    const linger = LINGER_MS[status]
    if (linger === undefined) return
    const reset = window.setTimeout(() => setStatus("idle"), linger)
    return () => window.clearTimeout(reset)
  }, [status])

  const shake = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    buttonRef.current?.animate(
      { translate: ["0", "-3px", "3px", "-2px", "1px", "0"] },
      { duration: 550, easing: SETTLE }
    )
  }

  const complete = async () => {
    hold.current = null
    navigator.vibrate?.(8)
    setExit("fade")
    const result = onConfirm?.()
    if (!isPromise(result)) {
      setStatus("deleted")
      return
    }
    setStatus("pending")
    try {
      await result
      setStatus("deleted")
    } catch {
      setStatus("failed")
      shake()
    }
  }

  const start = () => {
    if (disabled || status === "pending" || status === "deleted") return
    if (hold.current) return
    const fill = fillRef.current
    const button = buttonRef.current
    let left = 1
    if (fill && button && exit === "drain") {
      const at = fill.getBoundingClientRect()
      const box = button.getBoundingClientRect()
      if (at.width > 0)
        left = 1 - Math.min(1, Math.max(0, (at.right - box.left) / at.width))
    }
    if (fill && exit === "fade") snapBack(fill)
    const time = Math.max(0, left * holdDuration)
    setRemaining(time)
    setExit("drain")
    setStatus("holding")
    hold.current = {
      start: performance.now(),
      timer: window.setTimeout(complete, time),
    }
  }

  const release = () => {
    const current = hold.current
    if (!current) return
    hold.current = null
    window.clearTimeout(current.timer)
    const tapped = performance.now() - current.start < TAP_MS
    setStatus(tapped ? "hint" : "idle")
    if (!tapped) onCancel?.()
  }

  const labels: Record<Status, string> = {
    idle: label,
    holding: label,
    hint: hintLabel,
    pending: pendingLabel,
    deleted: doneLabel,
    failed: failedLabel,
  }
  const text = labels[status]
  const leaving = useOutgoing(text, text, LABEL_EXIT_MS)

  const measureRef = React.useRef<HTMLSpanElement>(null)
  const [width, setWidth] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return
    const measure = () => setWidth(el.offsetWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text])

  const holding = status === "holding"
  const filled = holding || status === "pending" || status === "deleted"
  const danger = status !== "idle" && status !== "hint"

  const sweep = holding
    ? `translate ${remaining}ms ${HOLD}`
    : filled
      ? "none"
      : exit === "drain"
        ? `translate ${DRAIN_MS}ms ${REST}`
        : `translate 0s linear ${FADE_MS}ms`
  const lid = holding
    ? `rotate ${remaining}ms ${HOLD}, translate ${remaining}ms ${HOLD}`
    : `rotate 500ms ${SETTLE}, translate 500ms ${SETTLE}`
  const face = { status, text, leaving, width, lid }

  return (
    <>
      <button
        ref={mergedRef}
        type="button"
        disabled={disabled}
        aria-disabled={status === "pending" || undefined}
        aria-describedby={hintId}
        data-status={status}
        {...props}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (event.button === 0) start()
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event)
          release()
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event)
          release()
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event)
          release()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!isHoldKey(event)) return
          event.preventDefault()
          if (!event.repeat) start()
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event)
          if (!isHoldKey(event)) return
          event.preventDefault()
          release()
        }}
        onBlur={(event) => {
          onBlur?.(event)
          release()
        }}
        onContextMenu={(event) => {
          onContextMenu?.(event)
          event.preventDefault()
        }}
        className={cn(
          "group/delete relative inline-flex h-8 shrink-0 cursor-pointer touch-manipulation items-center overflow-hidden rounded-full bg-foreground/[0.06] px-3.5 text-[13px] leading-none font-medium tracking-[-0.006em] select-none [-webkit-tap-highlight-color:transparent]",
          "outline-2 outline-offset-0 outline-transparent focus-visible:outline-offset-2 focus-visible:outline-ring",
          "[transition:scale_500ms_cubic-bezier(0.32,0.72,0,1),color_300ms_ease-out,background-color_200ms_ease-out,outline-color_150ms_ease-out,outline-offset_150ms_ease-out] data-[status=holding]:scale-[0.97] data-[status=holding]:[transition:scale_200ms_cubic-bezier(0.22,1,0.36,1),color_300ms_ease-out,background-color_200ms_ease-out] motion-reduce:transition-none",
          "disabled:pointer-events-none disabled:opacity-45 data-[status=deleted]:bg-transparent data-[status=pending]:bg-transparent",
          danger
            ? "text-destructive"
            : "text-foreground/80 hover:bg-foreground/[0.09] hover:text-foreground",
          className
        )}
      >
        <Face {...face} measureRef={measureRef} />

        <span
          ref={fillRef}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
          style={{
            width: `calc(100% + ${FEATHER}px)`,
            maskImage: `linear-gradient(to right, #000 calc(100% - ${FEATHER}px), transparent)`,
            translate: filled ? "0" : "-100%",
            opacity: filled || exit === "drain" ? 1 : 0,
            transition: `${sweep}, opacity ${filled ? "0s" : `${FADE_MS}ms ${REST}`}`,
          }}
        >
          <span
            className="absolute inset-y-0 left-0 flex items-center bg-[#e5484d] bg-[linear-gradient(to_bottom,rgb(255_255_255/0.1),rgb(255_255_255/0))] px-3.5 text-white"
            style={{
              width: `calc(100% - ${FEATHER}px)`,
              translate: filled ? "0" : `calc(100% + ${FEATHER}px)`,
              transition: sweep,
            }}
          >
            <Face {...face} />
          </span>
        </span>
      </button>
      <span id={hintId} hidden>
        {hintLabel}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "idle" || status === "holding" ? "" : text}
      </span>
    </>
  )
}
