"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-red-bg:oklch(0.970 0.016 20)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-message-delete")) {
  const style = document.createElement("style")
  style.id = "chatcn-message-delete"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface MessageDeleteProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Turning it on plays the delete. */
  deleted: boolean
  /** Shows Undo while the note is up. */
  onUndo?: () => void
  /** After the note has gone and the gap has closed: remove the message for good here. */
  onGone?: () => void
  /** How long Undo stays, in ms. Default 4000. */
  undoMs?: number
  children: React.ReactNode
}

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

const readReduced = () =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED).matches

/** True when the person asked for less motion. Movement goes; short fades stay. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduced, readReduced, () => false)
}

const NOTE = 30

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

/**
 * Deleting a message without a hole in the thread. The message washes red and blurs away as its
 * row closes down to a slim "Message deleted" note, the messages below rising to meet it; a thin
 * line under Undo drains for as long as you can take it back. Undo opens the row again and the
 * message comes back into focus. When the line runs out, the note folds shut and the gap closes.
 */
export function MessageDelete({
  deleted,
  onUndo,
  onGone,
  undoMs = 4000,
  className,
  children,
  ...props
}: MessageDeleteProps) {
  const reduced = useReducedMotion()
  const rowRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const washRef = React.useRef<HTMLSpanElement>(null)
  const drainRef = React.useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = React.useState<"shown" | "note" | "gone">(deleted ? "note" : "shown")
  const was = React.useRef(deleted)
  const gone = React.useRef(onGone)
  gone.current = onGone

  React.useLayoutEffect(() => {
    const before = was.current
    was.current = deleted
    if (before === deleted) return
    const row = rowRef.current
    const body = bodyRef.current
    if (!row || !body) return
    for (const a of row.getAnimations()) a.cancel()
    for (const a of body.getAnimations()) a.cancel()
    const full = body.scrollHeight
    if (deleted) {
      setPhase("note")
      if (reduced) return
      row.animate(
        [{ height: `${full}px` }, { height: `${full}px`, offset: 0.35 }, { height: `${NOTE}px` }],
        { duration: 560, easing: MICRO_EASE.inOut },
      )
      body.animate(
        [
          { opacity: 1, filter: "blur(0px)", transform: "none" },
          { opacity: 0.9, filter: "blur(0px)", transform: "none", offset: 0.2 },
          { opacity: 0, filter: "blur(5px)", transform: "scale(0.97) translateY(-4px)" },
        ],
        { duration: 420, easing: MICRO_EASE.out, fill: "forwards" },
      )
      washRef.current?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
        duration: 460,
        easing: MICRO_EASE.out,
      })
    } else {
      setPhase("shown")
      if (reduced) return
      row.animate([{ height: `${NOTE}px` }, { height: `${full}px` }], {
        duration: 380,
        easing: MICRO_EASE.out,
      })
      body.animate(
        [
          { opacity: 0, filter: "blur(5px)", transform: "scale(0.97)" },
          { opacity: 1, filter: "blur(0px)", transform: "none" },
        ],
        { duration: 360, delay: 60, easing: MICRO_EASE.out, fill: "backwards" },
      )
    }
  }, [deleted, reduced])

  // The note's time runs out: fold it shut, then hand the message back to be removed.
  React.useEffect(() => {
    if (phase !== "note") return
    if (!reduced)
      drainRef.current?.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0.001)" }], {
        duration: undoMs,
        easing: "linear",
        fill: "forwards",
      })
    const t = window.setTimeout(() => {
      const row = rowRef.current
      const finish = () => {
        setPhase("gone")
        gone.current?.()
      }
      if (!row || reduced) return finish()
      const a = row.animate(
        [
          { height: `${NOTE}px`, opacity: 1 },
          { height: "0px", opacity: 0 },
        ],
        { duration: 300, easing: MICRO_EASE.inOut, fill: "forwards" },
      )
      a.onfinish = finish
    }, undoMs)
    return () => window.clearTimeout(t)
  }, [phase, undoMs, reduced])

  if (phase === "gone") return null
  const note = phase === "note"
  return (
    <div
      ref={rowRef}
      data-slot="message-delete"
      data-deleted={deleted || undefined}
      className={cn("relative overflow-hidden", className)}
      style={note ? { height: NOTE } : undefined}
      {...props}
    >
      <div
        ref={bodyRef}
        aria-hidden={note || undefined}
        inert={note}
        // Hidden under the note; the blur out animates over this when motion is on.
        className={cn(note && "pointer-events-none opacity-0")}
      >
        {children}
      </div>
      <span
        ref={washRef}
        aria-hidden="true"
        className="bg-(color:--chatcn-red-bg) pointer-events-none absolute inset-0 opacity-0"
      />
      {note ? (
        <div
          role="status"
          className="absolute inset-x-0 top-0 flex h-[30px] items-center gap-2 motion-safe:animate-[chatcn-swap_260ms_var(--chatcn-ease-out)_180ms_both]"
        >
          <svg
            viewBox="0 0 16 16"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-(color:--chatcn-red) shrink-0"
          >
            <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />
          </svg>
          <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] italic">Message deleted</span>
          {onUndo ? (
            <button
              type="button"
              onClick={onUndo}
              className="chatcn-focus text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill) rounded-(--chatcn-radius-sm) text-[0.75rem]/[1rem] relative h-6 overflow-hidden px-1.5 font-medium transition-colors duration-150"
            >
              Undo
              <span
                ref={drainRef}
                aria-hidden="true"
                className="bg-(color:--chatcn-red) absolute inset-x-1.5 bottom-0.5 h-px origin-left"
              />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default MessageDelete
