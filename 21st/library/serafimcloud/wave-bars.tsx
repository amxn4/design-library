"use client"

import * as React from "react"

export interface WaveBarsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How many bars in the row. */
  barCount?: number
  /** Bar width in pixels. */
  barWidth?: number
  /** Space between bars in pixels. */
  gap?: number
  /** Corner radius in pixels. */
  radius?: number
  /** Tallest a bar gets, in pixels. */
  height?: number
  /** Any CSS colour. */
  color?: string
  /** Seconds for one full wave to travel the row. Lower is faster. */
  duration?: number
  /** Freeze the wave in place. */
  paused?: boolean
}

/**
 * An equaliser-style row of bars riding a travelling wave. The motion is one
 * CSS keyframe per bar with a staggered delay, so nothing runs in JavaScript.
 */
export function WaveBars({
  barCount = 32,
  barWidth = 6,
  gap = 4,
  radius = 4,
  height = 120,
  color = "#8b5cf6",
  duration = 1.6,
  paused = false,
  className,
  style,
  ...props
}: WaveBarsProps) {
  const count = Math.max(1, Math.round(barCount))
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const keyframes = `@keyframes wave-${id} {
    0%, 100% { transform: scaleY(0.22); }
    50% { transform: scaleY(1); }
  }`

  return (
    <div
      className={className}
      style={{ display: "flex", alignItems: "center", gap: `${gap}px`, ...style }}
      {...props}
    >
      <style>{keyframes}</style>
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          style={{
            display: "block",
            width: `${barWidth}px`,
            height: `${height}px`,
            borderRadius: `${radius}px`,
            background: color,
            transformOrigin: "center",
            animation: `wave-${id} ${duration}s ease-in-out infinite`,
            // A fraction of the cycle per bar is what makes it read as one wave
            // travelling rather than every bar pulsing together.
            animationDelay: `${((index / count) * duration).toFixed(3)}s`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      ))}
    </div>
  )
}

export default WaveBars
