"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

export type Status = "online" | "away" | "busy" | "offline"

export interface StatusDotProps extends React.ComponentProps<"span"> {
  status?: Status
  size?: number
  pulse?: boolean
}

const HUES: Record<Status, string> = {
  online: "oklch(0.72 0.17 152)",
  away: "oklch(0.8 0.15 78)",
  busy: "oklch(0.64 0.21 25)",
  offline: "oklch(0.68 0.01 260)",
}

export const STATUS_NAMES: Record<Status, string> = {
  online: "Online",
  away: "Away",
  busy: "Do not disturb",
  offline: "Offline",
}

const OUT = "cubic-bezier(0.22, 1, 0.36, 1)"

export function StatusDot({
  status = "online",
  size = 10,
  pulse = true,
  className,
  style,
  ...props
}: StatusDotProps) {
  const ringsRef = React.useRef<HTMLSpanElement>(null)
  const dotRef = React.useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const live = pulse && status === "online" && !reduced
  const first = React.useRef(true)

  React.useEffect(() => {
    const rings = ringsRef.current?.children
    if (!rings || !live) return
    const runs = Array.from(rings, (ring, index) =>
      ring.animate(
        [
          { scale: 1, opacity: 0.45 },
          { scale: 3, opacity: 0, offset: 0.75 },
          { scale: 3, opacity: 0 },
        ],
        {
          duration: 2400,
          delay: index * 800,
          iterations: Infinity,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        }
      )
    )
    return () => runs.forEach((run) => run.cancel())
  }, [live])

  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (reduced) return
    dotRef.current?.animate(
      [{ scale: 0.6 }, { scale: 1.15, offset: 0.55 }, { scale: 1 }],
      { duration: 450, easing: OUT }
    )
  }, [status, reduced])

  const hue = HUES[status]

  return (
    <span
      role="img"
      aria-label={STATUS_NAMES[status]}
      className={cn(
        "relative inline-grid shrink-0 place-items-center",
        className
      )}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      {live && (
        <span ref={ringsRef} aria-hidden className="absolute inset-0">
          {[0, 1, 2].map((ring) => (
            <span
              key={ring}
              className="absolute inset-0 rounded-full opacity-0"
              style={{ background: hue }}
            />
          ))}
        </span>
      )}
      <span
        ref={dotRef}
        aria-hidden
        className="relative size-full rounded-full transition-[background-color,box-shadow] duration-300"
        style={{
          background:
            status === "offline"
              ? "transparent"
              : `radial-gradient(circle at 35% 30%, color-mix(in oklab, white 35%, ${hue}), ${hue} 60%)`,
          boxShadow:
            status === "offline"
              ? `inset 0 0 0 ${Math.max(1.5, size * 0.2)}px ${hue}`
              : `0 0 ${size * 0.8}px color-mix(in oklab, ${hue} 45%, transparent)`,
        }}
      >
        <span
          className="absolute rounded-full bg-[var(--status-cut,var(--background))] transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: "62%",
            height: "62%",
            top: "-12%",
            left: "-12%",
            scale: status === "away" ? 1 : 0,
            opacity: status === "away" ? 1 : 0,
          }}
        />
        <span
          className="absolute top-1/2 left-1/2 h-[18%] w-[56%] -translate-1/2 rounded-full bg-white transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            scale: status === "busy" ? "1 1" : "0 1",
            opacity: status === "busy" ? 1 : 0,
          }}
        />
      </span>
    </span>
  )
}

export function StatusPill({
  status = "online",
  className,
  ...props
}: StatusDotProps) {
  const hue = HUES[status]
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-full pr-3 pl-2.5 text-[13px] font-medium transition-[background-color,color] duration-300",
        className
      )}
      style={{
        background: `color-mix(in oklab, ${hue} 12%, transparent)`,
        color: `color-mix(in oklab, ${hue} 70%, var(--foreground))`,
        ["--status-cut" as string]: `color-mix(in oklab, ${hue} 12%, var(--background))`,
      }}
    >
      <StatusDot status={status} size={8} {...props} />
      {STATUS_NAMES[status]}
    </span>
  )
}
