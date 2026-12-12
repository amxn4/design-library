/*
 * Infinite Slider, adapted from Motion Primitives.
 * https://motion-primitives.com/docs/infinite-slider
 */

"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "cn"
import { animate, motion, useInView, useMotionValue } from "motion/react"
import useMeasure from "react-use-measure"

import { useReducedMotion } from "@/hooks/use-reduced-motion"

export type InfiniteSliderProps = {
  children: React.ReactNode
  gap?: number
  speed?: number
  speedOnHover?: number
  direction?: "horizontal" | "vertical"
  reverse?: boolean
  fade?: boolean
  className?: string
}

export function InfiniteSlider({
  children,
  gap = 16,
  speed = 100,
  speedOnHover,
  direction = "horizontal",
  reverse = false,
  fade = true,
  className,
}: InfiniteSliderProps) {
  const [ref, { width, height }] = useMeasure()
  const reduceMotion = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { amount: 0.1 })
  const translation = useMotionValue(0)
  const [playbackSpeed, setPlaybackSpeed] = useState(speed)
  const [isSpeedTransitioning, setIsSpeedTransitioning] = useState(false)
  const [loopKey, setLoopKey] = useState(0)

  const isHorizontal = direction === "horizontal"

  useEffect(() => {
    const measured = isHorizontal ? width : height
    if (!measured || reduceMotion || !inView) return

    const contentSize = measured + gap
    const from = reverse ? -contentSize / 2 : 0
    const to = reverse ? 0 : -contentSize / 2
    const distance = Math.abs(to - from)
    const duration = distance / playbackSpeed

    const controls = isSpeedTransitioning
      ? animate(translation, [translation.get(), to], {
          ease: "linear",
          duration: Math.abs(translation.get() - to) / playbackSpeed,
          onComplete: () => {
            setIsSpeedTransitioning(false)
            setLoopKey((key) => key + 1)
          },
        })
      : animate(translation, [from, to], {
          ease: "linear",
          duration,
          repeat: Infinity,
          repeatType: "loop",
          repeatDelay: 0,
          onRepeat: () => translation.set(from),
        })

    return controls.stop
  }, [
    reduceMotion,
    inView,
    loopKey,
    translation,
    playbackSpeed,
    width,
    height,
    gap,
    isSpeedTransitioning,
    isHorizontal,
    reverse,
  ])

  const hoverHandlers =
    speedOnHover && !reduceMotion
      ? {
          onHoverStart: () => {
            setIsSpeedTransitioning(true)
            setPlaybackSpeed(speedOnHover)
          },
          onHoverEnd: () => {
            setIsSpeedTransitioning(true)
            setPlaybackSpeed(speed)
          },
        }
      : undefined

  return (
    <div
      ref={rootRef}
      data-slot="infinite-slider"
      className={cn(
        "overflow-hidden",
        isHorizontal ? "py-2" : "px-2",
        fade &&
          (isHorizontal
            ? "mask-x-from-65% mask-x-to-70% md:mask-x-from-85% md:mask-x-to-90%"
            : "mask-y-from-65% mask-y-to-70% md:mask-y-from-85% md:mask-y-to-90%"),
        className
      )}
    >
      <motion.div
        ref={ref}
        className="flex w-max"
        style={{
          gap: `${gap}px`,
          flexDirection: isHorizontal ? "row" : "column",
          ...(isHorizontal ? { x: translation } : { y: translation }),
        }}
        {...hoverHandlers}
      >
        {children}
        {children}
      </motion.div>
    </div>
  )
}