// Marquee — GooseUI (https://github.com/goosen-x/gooseui). MIT License, Copyright (c) 2024 GooseUI.
"use client"

import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

const easeOut = (p: number) => 1 - (1 - p) ** 3
const easeInOut = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2

/**
 * Brakes the parent .gooseui-marquee smoothly: instead of freezing the CSS animation it
 * eases its playbackRate between 1 and 0, so the track never jumps.
 */
export function MarqueeBrake({
  stopDuration,
  onHover,
}: {
  stopDuration: number
  onHover: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = ref.current?.parentElement
    const track = root?.querySelector(".gooseui-marquee-track")
    if (!root || !track) return

    let hovered = false
    let focused = false
    let frame = 0
    // Without JS the CSS pause still works; now this component takes over
    root.setAttribute("data-brake", "")

    const run = () => {
      cancelAnimationFrame(frame)
      const animation = track.getAnimations()[0]
      if (!animation) return
      const stop = (onHover && hovered) || focused
      const from = animation.playbackRate
      const to = stop ? 0 : 1
      const start = performance.now()
      const tick = (now: number) => {
        const p = Math.min((now - start) / Math.max(stopDuration, 1), 1)
        animation.playbackRate =
          from + (to - from) * (stop ? easeOut : easeInOut)(p)
        if (p < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const enter = () => {
      hovered = true
      run()
    }
    const leave = () => {
      hovered = false
      run()
    }
    const focusIn = () => {
      focused = true
      run()
    }
    const focusOut = (e: FocusEvent) => {
      if (e.relatedTarget instanceof Node && root.contains(e.relatedTarget))
        return
      focused = false
      run()
    }

    root.addEventListener("mouseenter", enter)
    root.addEventListener("mouseleave", leave)
    root.addEventListener("focusin", focusIn)
    root.addEventListener("focusout", focusOut)
    return () => {
      cancelAnimationFrame(frame)
      root.removeAttribute("data-brake")
      root.removeEventListener("mouseenter", enter)
      root.removeEventListener("mouseleave", leave)
      root.removeEventListener("focusin", focusIn)
      root.removeEventListener("focusout", focusOut)
    }
  }, [stopDuration, onHover])

  return <span ref={ref} hidden />
}

export type MarqueeProps = ComponentProps<"div"> & {
  /** Seconds for one copy of the content to scroll past */
  duration?: number
  /** How many copies of the content to render. One copy must be at least as wide (tall) as the container */
  repeat?: number
  /** Move right (or down when vertical) instead of left (up) */
  reverse?: boolean
  vertical?: boolean
  pauseOnHover?: boolean
  /** Milliseconds the ticker takes to slow down and speed up again on hover or focus */
  stopDuration?: number
  /** Space between items, number in px or any CSS length */
  gap?: number | string
  /** Width of the faded edges, px. 0 disables the mask */
  fade?: number
}

const STYLES = `
@keyframes gooseui-marquee-x { to { transform: translate3d(calc(-100% / var(--marquee-copies)), 0, 0); } }
@keyframes gooseui-marquee-y { to { transform: translate3d(0, calc(-100% / var(--marquee-copies)), 0); } }
.gooseui-marquee-track {
  animation: gooseui-marquee-x var(--marquee-duration) linear infinite;
  animation-direction: var(--marquee-direction);
}
.gooseui-marquee[data-vertical] .gooseui-marquee-track { animation-name: gooseui-marquee-y; }
/* No-JS fallback: pauses at once. With JS the brake eases playbackRate instead */
.gooseui-marquee[data-pause-on-hover]:not([data-brake]):hover .gooseui-marquee-track,
.gooseui-marquee:not([data-brake]):focus-within .gooseui-marquee-track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .gooseui-marquee { mask-image: none !important; -webkit-mask-image: none !important; }
  .gooseui-marquee-track { animation: none; transform: none; }
  .gooseui-marquee .gooseui-marquee-copy[data-clone] { display: none; }
  .gooseui-marquee .gooseui-marquee-copy {
    flex-wrap: wrap; justify-content: center; flex-shrink: 1; width: 100%; padding: 0;
  }
  .gooseui-marquee:not([data-vertical]) .gooseui-marquee-track { width: 100%; }
}
`

function toLength(value: number | string) {
  return typeof value === "number" ? `${value}px` : value
}

export function Marquee({
  duration = 20,
  repeat = 2,
  reverse = false,
  vertical = false,
  pauseOnHover = false,
  stopDuration = 500,
  gap = 32,
  fade = 48,
  className,
  style,
  children,
  ...props
}: MarqueeProps) {
  const copies = Math.max(2, Math.round(repeat))
  const edge = vertical ? "to bottom" : "to right"
  const mask =
    fade > 0
      ? `linear-gradient(${edge}, transparent, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent)`
      : undefined

  return (
    <div
      data-vertical={vertical || undefined}
      data-pause-on-hover={pauseOnHover || undefined}
      className={cn("gooseui-marquee relative flex overflow-hidden", className)}
      style={
        {
          maskImage: mask,
          WebkitMaskImage: mask,
          "--marquee-gap": toLength(gap),
          "--marquee-copies": copies,
          "--marquee-duration": `${Math.max(duration, 0.1)}s`,
          "--marquee-direction": reverse ? "reverse" : "normal",
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <style href="gooseui-marquee" precedence="default">
        {STYLES}
      </style>
      <MarqueeBrake stopDuration={stopDuration} onHover={pauseOnHover} />
      <div
        className={cn(
          "gooseui-marquee-track flex shrink-0",
          vertical ? "h-max w-full flex-col self-start" : "w-max",
        )}
      >
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            data-clone={i > 0 || undefined}
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
            className={cn(
              "gooseui-marquee-copy flex shrink-0 items-center gap-(--marquee-gap)",
              vertical ? "flex-col pb-(--marquee-gap)" : "pr-(--marquee-gap)",
            )}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Marquee
