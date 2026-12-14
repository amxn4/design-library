"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-thumbs-pour")) {
  const style = document.createElement("style")
  style.id = "chatcn-thumbs-pour"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

const defaultReasons = ["Not accurate", "Too long", "Ignored my code", "Something else"]

export type ThumbsValue = "up" | "down" | null

export interface ThumbsPourProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  value?: ThumbsValue
  defaultValue?: ThumbsValue
  onValueChange?: (value: ThumbsValue) => void
  /** Reasons offered after a thumbs down. Pass `[]` to skip asking. */
  reasons?: string[]
  onReason?: (reason: string) => void
  /** Shown once a reason is picked. Default "Thanks, noted". */
  thanks?: string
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
export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduced, readReduced, () => false)
}

const UP = [
  "M9.5 19.5L9.5 10.44A1 1 0 0 1 9.57 10.07L11.42 5.36A1.75 1.75 0 0 1 14.08 4.58L14.22 4.68A1.5 1.5 0 0 1 14.81 6.19L14.24 9.05A1 1 0 0 0 15.22 10.25L17.34 10.25A2 2 0 0 1 19.31 12.62L18.05 19.37A2 2 0 0 1 16.09 21L11 21A1.5 1.5 0 0 1 9.5 19.5Z",
  "M4.25 10.25L5 10.25A1.5 1.5 0 0 1 6.5 11.75L6.5 19.5A1.5 1.5 0 0 1 5 21L4.25 21A1.5 1.5 0 0 1 2.75 19.5L2.75 11.75A1.5 1.5 0 0 1 4.25 10.25Z",
]

const DOWN = [
  "M9.5 4.5L9.5 13.56A1 1 0 0 0 9.57 13.93L11.42 18.64A1.75 1.75 0 0 0 14.08 19.42L14.22 19.32A1.5 1.5 0 0 0 14.81 17.81L14.24 14.95A1 1 0 0 1 15.22 13.75L17.34 13.75A2 2 0 0 0 19.31 11.38L18.05 4.63A2 2 0 0 0 16.09 3L11 3A1.5 1.5 0 0 0 9.5 4.5Z",
  "M4.25 13.75L5 13.75A1.5 1.5 0 0 0 6.5 12.25L6.5 4.5A1.5 1.5 0 0 0 5 3L4.25 3A1.5 1.5 0 0 0 2.75 4.5L2.75 12.25A1.5 1.5 0 0 0 4.25 13.75Z",
]

function Thumb({
  kind,
  filled,
  onClick,
}: {
  kind: "up" | "down"
  filled: boolean
  onClick: () => void
}) {
  const reduced = useReducedMotion()
  const liquid = React.useRef<SVGPathElement>(null)
  const glyph = React.useRef<SVGSVGElement>(null)
  const level = React.useRef(filled ? 1 : 0)
  const clip = `thumbs-pour-${React.useId().replace(/:/g, "")}`
  const paths = kind === "up" ? UP : DOWN

  const draw = React.useCallback((fill: number, wave: number, phase: number) => {
    // The surface sits from y 22 (empty) to y 2 (full); a sine across it is the meniscus.
    const y = 22.5 - fill * 21
    let d = `M-1 24L-1 ${y.toFixed(2)}`
    for (let x = -1; x <= 25; x += 1.25) {
      const s = Math.sin(x * 0.55 + phase) * wave + Math.sin(x * 0.9 - phase * 1.3) * wave * 0.4
      d += `L${x.toFixed(2)} ${(y + s).toFixed(2)}`
    }
    d += "L25 24Z"
    liquid.current?.setAttribute("d", d)
  }, [])

  React.useLayoutEffect(() => {
    draw(level.current, 0, 0)
  }, [draw])

  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const from = level.current
    const to = filled ? 1 : 0
    if (reduced) {
      level.current = to
      draw(to, 0, 0)
      return
    }
    if (filled) {
      // The nod: tips back a little as it fills, then rights itself.
      glyph.current?.animate(
        [
          { rotate: "0deg" },
          { rotate: kind === "up" ? "-12deg" : "10deg", offset: 0.35 },
          { rotate: "0deg" },
        ],
        { duration: 520, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      )
    }
    const duration = filled ? 760 : 420
    const t0 = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      const ease = filled ? 1 - (1 - t) ** 3 : t * t
      const fill = from + (to - from) * ease
      level.current = fill
      // The slosh is strongest mid pour and dies out as it settles.
      const wave = Math.sin(Math.PI * Math.min(1, t * 1.15)) * (filled ? 1.5 : 0.9) * (1 - t * 0.6)
      draw(fill, wave, t * 9)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [filled, reduced, draw, kind])

  return (
    <button
      type="button"
      aria-pressed={filled}
      aria-label={kind === "up" ? "Good response" : "Bad response"}
      onClick={onClick}
      className={cn(
        "chatcn-focus rounded-(--chatcn-radius-sm) grid size-8 shrink-0 place-items-center transition-[color,background-color,scale] duration-150",
        "hover:bg-(color:--chatcn-fill) active:scale-(--chatcn-press-scale-icon) active:duration-100",
        "relative after:absolute after:-inset-1.5 after:content-[''] pointer-fine:after:hidden",
        // The pour takes the verdict's colour: green for good, red for bad.
        filled
          ? kind === "up"
            ? "text-(color:--chatcn-green)"
            : "text-(color:--chatcn-red)"
          : "text-(color:--chatcn-fg-subtle) hover:text-(color:--chatcn-fg)",
      )}
    >
      <svg
        ref={glyph}
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 overflow-visible"
        style={{ transformOrigin: "35% 70%" }}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <clipPath id={clip}>
            {paths.map((d) => (
              <path key={d} d={d} />
            ))}
          </clipPath>
        </defs>
        <path ref={liquid} clipPath={`url(#${clip})`} fill="currentColor" stroke="none" />
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </button>
  )
}

/** Slides a reason in from the thumb, once per mount. Reduced motion keeps a plain fade. */
function unfurl(el: HTMLElement | null, delay: number) {
  if (!el || el.dataset.in) return
  el.dataset.in = "1"
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  el.animate(
    still
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: "translateX(-6px) scale(0.96)", filter: "blur(2px)" },
          { opacity: 1, transform: "none", filter: "blur(0)" },
        ],
    { duration: 260, delay, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" },
  )
}

/**
 * Thumbs that fill like a glass. Pick one and ink pours into the outline from the bottom with a
 * meniscus that sloshes and settles flat as it reaches the top, while the thumb gives a small
 * nod. Change your mind and it drains. A thumbs down then unfurls a few reasons beside it; picking
 * one folds them into a short thanks.
 */
export function ThumbsPour({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  reasons = defaultReasons,
  onReason,
  thanks = "Thanks, noted",
  className,
  ...props
}: ThumbsPourProps) {
  const [inner, setInner] = React.useState<ThumbsValue>(defaultValue)
  const value = valueProp === undefined ? inner : valueProp
  const [stage, setStage] = React.useState<"idle" | "asking" | "thanked">("idle")

  const pick = (next: ThumbsValue) => {
    const v = value === next ? null : next
    if (valueProp === undefined) setInner(v)
    onValueChange?.(v)
    setStage(v === "down" && reasons.length ? "asking" : "idle")
  }

  React.useEffect(() => {
    if (stage !== "thanked") return
    const id = window.setTimeout(() => setStage("idle"), 2200)
    return () => window.clearTimeout(id)
  }, [stage])

  return (
    <div
      data-slot="thumbs-pour"
      className={cn("inline-flex min-h-8 flex-wrap items-center gap-1", className)}
      {...props}
    >
      <Thumb kind="up" filled={value === "up"} onClick={() => pick("up")} />
      <Thumb kind="down" filled={value === "down"} onClick={() => pick("down")} />
      <div
        {...(stage === "asking" ? { role: "group", "aria-label": "What went wrong?" } : {})}
        className="flex min-w-0 flex-wrap items-center gap-1 ps-1"
      >
        {stage === "asking"
          ? reasons.map((reason, i) => (
              <button
                key={reason}
                type="button"
                onClick={() => {
                  onReason?.(reason)
                  setStage("thanked")
                }}
                className={cn(
                  "chatcn-focus bg-(color:--chatcn-fill) text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-active) hover:text-(color:--chatcn-fg) text-[0.75rem]/[1rem]",
                  "rounded-(--chatcn-radius-md) h-7 px-2.5 transition-colors duration-150",
                )}
                ref={(el) => unfurl(el, 40 + i * 45)}
              >
                {reason}
              </button>
            ))
          : null}
        {stage === "thanked" ? (
          <span
            role="status"
            className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem]"
            ref={(el) => unfurl(el, 0)}
          >
            {thanks}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export default ThumbsPour
