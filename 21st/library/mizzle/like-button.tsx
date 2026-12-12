"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { NumberRoll } from "@/components/mizzle/text/number-roll"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

export interface LikeButtonProps extends Omit<
  React.ComponentProps<"button">,
  "onChange"
> {
  count?: number
  defaultLiked?: boolean
  liked?: boolean
  onLikedChange?: (liked: boolean) => void
  label?: string
}

const DOTS = 10
const TINTS = [
  "var(--like)",
  "var(--like)",
  "var(--like)",
  "color-mix(in oklab, var(--like) 55%, white)",
  "oklch(0.83 0.14 70)",
]
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)"

const HEART =
  "M12 20.2s-7.6-4.6-9.3-9.5C1.5 7.3 3.8 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4c3.5 0 5.8 3.3 4.6 6.7C19.6 15.6 12 20.2 12 20.2Z"

const between = (min: number, max: number) => min + Math.random() * (max - min)

export function LikeButton({
  count,
  defaultLiked = false,
  liked: likedProp,
  onLikedChange,
  label,
  className,
  onClick,
  ...props
}: LikeButtonProps) {
  const [likedState, setLikedState] = React.useState(defaultLiked)
  const liked = likedProp ?? likedState
  const reduced = useReducedMotion()
  const iconRef = React.useRef<HTMLSpanElement>(null)
  const ringRef = React.useRef<HTMLSpanElement>(null)
  const dotsRef = React.useRef<HTMLSpanElement>(null)

  const celebrate = () => {
    if (reduced) return
    iconRef.current?.animate(
      [
        { scale: 1 },
        { scale: 0.82, offset: 0.3 },
        { scale: 1.12, offset: 0.65 },
        { scale: 1 },
      ],
      { duration: 400, easing: OUT }
    )
    ringRef.current?.animate(
      [
        { scale: 0.4, opacity: 0.5 },
        { scale: 1.9, opacity: 0 },
      ],
      { duration: 450, delay: 60, easing: OUT, fill: "backwards" }
    )
    Array.from(dotsRef.current?.children ?? []).forEach((dot, index) => {
      const angle =
        (index / DOTS) * Math.PI * 2 + between(-0.3, 0.3) - Math.PI / 2
      const reach = between(15, 24)
      const x = Math.cos(angle) * reach
      const y = Math.sin(angle) * reach
      const size = between(0.6, 1.35)
      dot.animate(
        [
          { opacity: 0, transform: `translate(0, 0) scale(${0.4 * size})` },
          {
            opacity: 1,
            transform: `translate(${x * 0.25}px, ${y * 0.25}px) scale(${size})`,
            offset: 0.2,
          },
          {
            opacity: 0,
            transform: `translate(${x}px, ${y}px) scale(${between(0.3, 0.7) * size})`,
          },
        ],
        {
          duration: between(500, 720),
          delay: between(0, 70),
          easing: "ease-out",
          fill: "backwards",
        }
      )
    })
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={label ? undefined : liked ? "Unlike" : "Like"}
      className={cn(
        "group/like relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-full pr-3.5 pl-3 text-[14px] font-medium tabular-nums select-none",
        "[--like:oklch(0.6_0.24_8)] dark:[--like:oklch(0.68_0.21_8)]",
        "text-muted-foreground transition-[background-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:bg-foreground/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        liked &&
          "bg-[color-mix(in_oklab,var(--like)_9%,transparent)] text-(--like) hover:bg-[color-mix(in_oklab,var(--like)_13%,transparent)]",
        className
      )}
      onClick={(event) => {
        const next = !liked
        if (likedProp === undefined) setLikedState(next)
        onLikedChange?.(next)
        if (next) celebrate()
        onClick?.(event)
      }}
      {...props}
    >
      <span className="relative grid size-[18px] place-items-center">
        <span
          ref={ringRef}
          aria-hidden
          className="absolute inset-0 rounded-full opacity-0 shadow-[inset_0_0_0_1.5px_var(--like)]"
        />
        <span
          ref={dotsRef}
          aria-hidden
          className="absolute top-1/2 left-1/2 size-0"
        >
          {Array.from({ length: DOTS }, (_, index) => (
            <span
              key={index}
              className="absolute -top-[1.25px] -left-[1.25px] size-[2.5px] rounded-full opacity-0"
              style={{ background: TINTS[index % TINTS.length] }}
            />
          ))}
        </span>
        <span
          ref={iconRef}
          className="grid place-items-center transition-[scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-active/like:scale-[0.88]"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-[18px] overflow-visible"
          >
            <path
              d={HEART}
              strokeWidth={1.8}
              strokeLinejoin="round"
              className={cn(
                "transition-[fill,stroke] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
                liked
                  ? "fill-(--like) stroke-(--like)"
                  : "fill-transparent stroke-current"
              )}
            />
          </svg>
        </span>
      </span>
      {label && <span>{label}</span>}
      {count !== undefined && (
        <NumberRoll value={count + (liked ? 1 : 0)} inView={false} />
      )}
    </button>
  )
}
