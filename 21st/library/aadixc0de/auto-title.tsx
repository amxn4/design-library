"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-radius-xl:16px}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0)}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-auto-title")) {
  const style = document.createElement("style")
  style.id = "chatcn-auto-title"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface AutoTitleProps extends Omit<React.ComponentProps<"span">, "children" | "title"> {
  /** The chat's title. Changing it writes the new one in. */
  title: string
  /** Shown before a title exists. Default "New chat". */
  placeholder?: string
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
 * A chat that names itself in front of you. When the generated title arrives, the placeholder
 * steps back and the new title is written in from the start, with the kit's square caret leading
 * the line like the pen that is writing it, then the caret lifts away. Renaming by hand later
 * writes the same way. One line, no layout jump: the box takes the new width as it is written.
 */
export function AutoTitle({ title, placeholder = "New chat", className, ...props }: AutoTitleProps) {
  const reduced = useReducedMotion()
  const textRef = React.useRef<HTMLSpanElement>(null)
  const caretRef = React.useRef<HTMLSpanElement>(null)
  const [shown, setShown] = React.useState(title || placeholder)
  const [leaving, setLeaving] = React.useState<string | null>(null)
  const isPlaceholder = !title

  React.useLayoutEffect(() => {
    const next = title || placeholder
    if (next === shown) return
    setLeaving(shown)
    setShown(next)
  }, [title, placeholder, shown])

  React.useLayoutEffect(() => {
    const text = textRef.current
    const caret = caretRef.current
    if (!text || !caret || !leaving || reduced) {
      if (leaving && reduced) setLeaving(null)
      return
    }
    const w = text.offsetWidth
    const dur = Math.min(900, 260 + shown.length * 18)
    text.animate([{ clipPath: "inset(-4px 100% -4px 0)" }, { clipPath: "inset(-4px 0% -4px 0)" }], {
      duration: dur,
      delay: 140,
      easing: "linear",
      fill: "backwards",
    })
    caret.animate(
      [
        { transform: "translateX(0)", opacity: 1 },
        { transform: `translateX(${w}px)`, opacity: 1, offset: dur / (dur + 160) },
        { transform: `translateX(${w + 2}px)`, opacity: 0 },
      ],
      // Both run at a pen's constant speed, so the caret sits on the reveal's edge the whole way.
      { duration: dur + 160, delay: 140, easing: "linear", fill: "both" },
    )
    const id = window.setTimeout(() => setLeaving(null), 200)
    return () => window.clearTimeout(id)
  }, [leaving, shown, reduced])

  return (
    <span
      data-slot="auto-title"
      className={cn("relative inline-grid min-w-0 align-baseline", className)}
      {...props}
    >
      {leaving ? (
        <span
          aria-hidden="true"
          className="text-(color:--chatcn-fg-subtle) col-start-1 row-start-1 truncate"
          ref={(el) => {
            el?.animate(
              [
                { opacity: 1, filter: "blur(0)" },
                { opacity: 0, filter: "blur(2px)" },
              ],
              {
                duration: 180,
                easing: MICRO_EASE.out,
                fill: "forwards",
              },
            )
          }}
        >
          {leaving}
        </span>
      ) : null}
      <span
        ref={textRef}
        className={cn(
          "col-start-1 row-start-1 truncate",
          isPlaceholder ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
        )}
        aria-live="polite"
      >
        {shown}
      </span>
      <span
        ref={caretRef}
        aria-hidden="true"
        className="bg-(color:--chatcn-accent) pointer-events-none absolute start-0 top-1/2 size-[0.55em] -translate-y-1/2 rounded-[0.12em] opacity-0"
      />
    </span>
  )
}

export default AutoTitle
