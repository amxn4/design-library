"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

export interface VerifiedBadgeProps extends Omit<
  React.ComponentProps<"span">,
  "children" | "role"
> {
  size?: "sm" | "md" | "lg" | number
  tone?: "blue" | "gold" | "neutral"
  shimmer?: boolean
  decorative?: boolean
}

const SIZES = { sm: 18, md: 22, lg: 28 }

const TONES = {
  blue: "text-[oklch(0.6_0.18_250)]",
  gold: "text-[oklch(0.75_0.15_70)]",
  neutral: "text-muted-foreground",
}

const SCALLOP =
  "M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z"

const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22"><path d="${SCALLOP}"/></svg>`
)}")`

export function VerifiedBadge({
  size = "md",
  tone = "blue",
  shimmer = true,
  decorative = false,
  "aria-label": label = "Verified",
  className,
  style,
  ...props
}: VerifiedBadgeProps) {
  const px =
    typeof size === "number" ? (size > 0 ? size : SIZES.md) : SIZES[size]
  const reduced = useReducedMotion()
  const glintRef = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const glint = glintRef.current
    if (!glint || !shimmer || reduced) return
    const pass = glint.animate(
      [
        { translate: "-100% 0", easing: "ease-in-out" },
        { translate: "200% 0", offset: 0.25 },
        { translate: "200% 0" },
      ],
      { duration: 2000, iterations: Infinity }
    )
    return () => pass.cancel()
  }, [shimmer, reduced])

  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={cn(
        "relative inline-block shrink-0 align-middle",
        TONES[tone],
        className
      )}
      style={{ width: px, height: px, ...style }}
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 22 22"
        className="absolute inset-0 size-full"
      >
        <path d={SCALLOP} fill="currentColor" />
      </svg>
      {shimmer && !reduced && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden [mask-repeat:no-repeat] [mask-size:100%_100%]"
          style={{ maskImage: MASK, WebkitMaskImage: MASK }}
        >
          <span
            ref={glintRef}
            className="absolute inset-0 bg-[linear-gradient(105deg,transparent,rgb(255_255_255/0.55),transparent)]"
            style={{ translate: "-100% 0" }}
          />
        </span>
      )}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={Math.max(2, Math.min(4, px * 0.16))}
        className="absolute inset-0 m-auto"
        style={{ width: px / 2, height: px / 2 }}
      >
        <polyline points="5 12.5 10 17.5 19 7.5" />
      </svg>
    </span>
  )
}
