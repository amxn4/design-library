"use client"

import { useRef } from "react"
import { cn } from "cn"
import { useInView } from "motion/react"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

export type SpinningLogosItem = {
  label: string
  icon: React.ComponentType<{ className?: string }>
}

export type OrbitHalf = "top" | "bottom" | "left" | "right"

type SpinningLogosProps = {
  items: SpinningLogosItem[]
  children?: React.ReactNode
  className?: string
  radius?: number
  iconSize?: number
  hubSize?: number
  padding?: number
  rings?: number
  /* Full circle rail; with `half`, items fade out under the open side. */
  track?: boolean
  reverse?: boolean
  half?: OrbitHalf | false
  speed?: number
}

const HALF_MASK: Record<OrbitHalf, string> = {
  top: "linear-gradient(to bottom, #000 0%, #000 52%, transparent 62%)",
  bottom: "linear-gradient(to top, #000 0%, #000 52%, transparent 62%)",
  left: "linear-gradient(to right, #000 0%, #000 52%, transparent 62%)",
  right: "linear-gradient(to left, #000 0%, #000 52%, transparent 62%)",
}

const TRACK_MASK: Record<OrbitHalf, string> = {
  top: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 58%)",
  bottom: "linear-gradient(to top, #000 0%, #000 48%, transparent 58%)",
  left: "linear-gradient(to right, #000 0%, #000 48%, transparent 58%)",
  right: "linear-gradient(to left, #000 0%, #000 48%, transparent 58%)",
}

const HALF_ANCHOR: Record<OrbitHalf, string> = {
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
  left: "inset-y-0 left-0",
  right: "inset-y-0 right-0",
}

export function SpinningLogos({
  items,
  children,
  className,
  radius = 250,
  iconSize = 70,
  hubSize = Math.round(radius * 0.7),
  padding = 70,
  rings = 0,
  track = false,
  reverse = false,
  half = false,
  speed = 1,
}: SpinningLogosProps) {
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.1 })
  const size = radius * 2 + iconSize + padding
  const center = size / 2
  const mask = half ? (track ? TRACK_MASK : HALF_MASK)[half] : undefined
  const maskStyle = mask
    ? { maskImage: mask, WebkitMaskImage: mask }
    : undefined
  // With a track, pad enough that the full circle is not clipped.
  const halfPad = track ? radius + iconSize / 2 + 8 : hubSize / 2 + 12
  // Items counter-spin against the orbit so they stay upright.
  const spin = (direction: "normal" | "reverse") =>
    reduceMotion
      ? undefined
      : {
          animationDuration: `${20 / speed}s`,
          animationDirection: direction,
          animationTimingFunction: "linear",
          animationPlayState: inView ? "running" : "paused",
        }

  return (
    <div
      ref={ref}
      data-slot="spinning-logos"
      className={cn("relative overflow-hidden", className)}
      style={{
        width: half === "left" || half === "right" ? size / 2 + halfPad : size,
        height: half === "top" || half === "bottom" ? size / 2 + halfPad : size,
      }}
    >
      <div
        className={cn("absolute", half ? HALF_ANCHOR[half] : "inset-0")}
        style={{ width: size, height: size }}
      >
        {track ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full overflow-visible text-border/50"
            viewBox={`0 0 ${size} ${size}`}
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ) : null}

        {rings > 0 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full overflow-visible text-border/50"
            viewBox={`0 0 ${size} ${size}`}
            style={maskStyle}
          >
            {Array.from({ length: rings }, (_, i) => {
              const inner = hubSize / 2 + 8
              const ringRadius = inner + ((radius - inner) / rings) * (i + 1)
              return (
                <circle
                  key={ringRadius}
                  cx={center}
                  cy={center}
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  vectorEffect="non-scaling-stroke"
                />
              )
            })}
          </svg>
        ) : null}

        <div className="absolute inset-0" style={maskStyle}>
          <div
            className={cn("absolute inset-0", !reduceMotion && "animate-spin")}
            style={spin(reverse ? "reverse" : "normal")}
          >
            {items.map((item, index) => {
              const angle = (2 * Math.PI * index) / items.length
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="absolute top-1/2 left-1/2"
                  style={{
                    width: iconSize,
                    height: iconSize,
                    margin: -iconSize / 2,
                    transform: `translate(${(radius * Math.cos(angle)).toFixed(3)}px, ${(radius * Math.sin(angle)).toFixed(3)}px)`,
                  }}
                >
                  <div
                    className={cn("size-full", !reduceMotion && "animate-spin")}
                    style={spin(reverse ? "normal" : "reverse")}
                  >
                    <div
                      data-slot="spinning-logos-item"
                      role="img"
                      aria-label={item.label}
                      className="flex size-full items-center justify-center rounded-full bg-card text-foreground shadow-elevated-2xs transition-shadow duration-300 hover:shadow-elevated-sm [&>svg]:size-[40%]"
                    >
                      <Icon aria-hidden="true" />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {children ? (
          <div
            data-slot="spinning-logos-hub"
            className="absolute top-1/2 left-1/2 z-10 flex -translate-1/2 items-center justify-center rounded-full bg-card text-foreground shadow-elevated-sm [&>svg]:h-auto [&>svg]:w-[40%]"
            style={{ width: hubSize, height: hubSize }}
          >
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}