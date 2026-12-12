"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useEntrance } from "@/hooks/use-entrance"
import { useMergedRef } from "@/hooks/use-merged-ref"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

export interface NumberRollProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  value: number
  format?: Intl.NumberFormatOptions
  locale?: string | string[]
  duration?: number
  stagger?: number
  spin?: number
  inView?: boolean
  once?: boolean
}

const EASE_ROLL = "cubic-bezier(0.4, 0, 0.2, 1)"
const DIGITS = "0123456789"

const REST = 10
const UNSAFE_ID_CHARACTERS = /[^\w-]/g

const mod = (n: number, m: number) => ((n % m) + m) % m

const rollSeconds = (distance: number, duration: number) =>
  duration * (0.55 + 0.15 * Math.sqrt(Math.min(distance, 9))) +
  Math.floor(distance / 10) * 0.8

interface Slot {
  key: string
  rank: number
  char: string
  digit: number
  late: boolean
}

type FreshSlot = Omit<Slot, "late">

function slotsOf(parts: Intl.NumberFormatPart[]): FreshSlot[] {
  let left = parts
    .filter((part) => part.type === "integer")
    .reduce((n, part) => n + part.value.length, 0)
  const total = left
  let fraction = 0
  let symbol = 0
  const slots: FreshSlot[] = []

  for (const part of parts) {
    if (part.type === "integer") {
      for (const char of part.value) {
        left--
        slots.push({
          key: `i${left}`,
          rank: -left * 2,
          char,
          digit: DIGITS.indexOf(char),
        })
      }
    } else if (part.type === "group") {
      slots.push({
        key: `g${left}`,
        rank: -left * 2 + 1,
        char: part.value,
        digit: -1,
      })
    } else if (part.type === "decimal") {
      slots.push({ key: "d", rank: 1, char: part.value, digit: -1 })
    } else if (part.type === "fraction") {
      for (const char of part.value) {
        slots.push({
          key: `f${fraction}`,
          rank: 2 + fraction,
          char,
          digit: DIGITS.indexOf(char),
        })
        fraction++
      }
    } else {
      const before = left === total && fraction === 0
      slots.push({
        key: `${before ? "p" : "s"}${symbol}`,
        rank: (before ? -1e6 : 1e6) + symbol,
        char: part.value,
        digit: -1,
      })
      symbol++
    }
  }
  return slots
}

function mergeSlots(known: Slot[], fresh: FreshSlot[], late: boolean) {
  const byKey = new Map(known.map((slot) => [slot.key, slot]))
  let changed = false
  for (const slot of fresh) {
    const before = byKey.get(slot.key)
    if (
      before &&
      before.char === slot.char &&
      before.digit === slot.digit &&
      before.rank === slot.rank
    )
      continue
    byKey.set(slot.key, { ...slot, late: before?.late ?? late })
    changed = true
  }
  return changed ? [...byKey.values()].sort((a, b) => a.rank - b.rank) : known
}

function Reel({
  digit,
  shown,
  trend,
  spin,
  duration,
  delay,
}: {
  digit: number
  shown: boolean
  trend: number
  spin: number
  duration: number
  delay: number
}) {
  const id = React.useId().replace(UNSAFE_ID_CHARACTERS, "")
  const strip = React.useRef<HTMLSpanElement>(null)
  const streak = React.useRef<SVGAnimateElement>(null)
  const cells = (spin + 3) * 10

  const reduce = useReducedMotion()
  const goal = shown ? digit : 0
  const [reel, setReel] = React.useState({
    goal,
    shown,
    offset: REST + goal,
    seconds: 0,
    distance: 0,
    delay,
  })

  if (reel.goal !== goal || reel.shown !== shown) {
    const entering = shown && !reel.shown
    const forward = entering || trend >= 0
    const step =
      (forward ? mod(goal - reel.goal, 10) : -mod(reel.goal - goal, 10)) +
      (entering ? spin * 10 : 0)
    if (step === 0) {
      setReel({ ...reel, goal, shown })
    } else {
      const distance = Math.abs(step)
      const landing = reel.offset + step
      setReel({
        goal,
        shown,
        offset: landing < 0 || landing >= cells ? REST + goal : landing,
        seconds: reduce ? 0 : rollSeconds(distance, duration),
        distance,
        delay,
      })
    }
  }

  React.useLayoutEffect(() => {
    const el = strip.current
    const blur = streak.current
    if (!el || !blur || !reel.seconds) return
    const size = parseFloat(getComputedStyle(el).fontSize)
    const speed = Math.min(1, reel.distance / reel.seconds / 12)
    const strength = speed * size * 0.12
    blur.setAttribute("values", `0 0;0 ${strength.toFixed(2)};0 0`)
    blur.setAttribute("dur", `${reel.seconds}s`)
    blur.beginElementAt(reel.delay)
  }, [reel])

  return (
    <span className="relative -my-[round(0.15em,1px)] inline-block min-w-0 leading-[round(1.3em,2px)] [mask-image:linear-gradient(to_bottom,transparent,#000_0.22em,#000_calc(100%-0.22em),transparent)]">
      <span className="invisible">0</span>
      <span
        ref={strip}
        onTransitionEnd={(event) => {
          if (event.target !== strip.current) return
          setReel((current) => ({
            ...current,
            offset: REST + mod(current.offset, 10),
            seconds: 0,
          }))
        }}
        className="absolute inset-x-0 top-0 flex flex-col text-center"
        style={{
          translate: `0 ${(-reel.offset / cells) * 100}%`,
          transition: `translate ${reel.seconds}s ${EASE_ROLL} ${reel.seconds ? delay : 0}s`,
          filter: reel.seconds ? `url(#${id})` : undefined,
        }}
      >
        {Array.from({ length: cells }, (_, i) => (
          <span key={i} className="block">
            {i % 10}
          </span>
        ))}
      </span>
      <svg aria-hidden className="absolute size-0">
        <filter id={id} x="-50%" width="200%">
          <feGaussianBlur stdDeviation="0 0">
            <animate
              ref={streak}
              attributeName="stdDeviation"
              values="0 0;0 0;0 0"
              dur="1s"
              begin="indefinite"
              fill="freeze"
              calcMode="spline"
              keyTimes="0;0.3;1"
              keySplines="0.3 0 0.7 1;0.2 0 0.3 1"
            />
          </feGaussianBlur>
        </filter>
      </svg>
    </span>
  )
}

export function NumberRoll({
  value,
  format,
  locale = "en-US",
  duration = 1,
  stagger = 0.04,
  spin = 0,
  inView = true,
  once = true,
  className,
  ref: forwardedRef,
  ...props
}: NumberRollProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const mergedRef = useMergedRef(ref, forwardedRef)
  const shown = useEntrance(ref, { inView, once })

  const formatter = new Intl.NumberFormat(locale, format)
  const parts = formatter.formatToParts(value)

  const [last, setLast] = React.useState({ value, trend: 1 })
  if (last.value !== value)
    setLast({ value, trend: value > last.value ? 1 : -1 })

  const fresh = slotsOf(parts)
  const present = new Set(fresh.map((slot) => slot.key))
  const [slots, setSlots] = React.useState(() => mergeSlots([], fresh, false))
  const merged = mergeSlots(slots, fresh, true)
  if (merged !== slots) setSlots(merged)

  let reel = 0
  return (
    <span
      ref={mergedRef}
      role="img"
      aria-label={formatter.format(value)}
      className={cn(
        "inline-flex items-baseline whitespace-pre tabular-nums",
        className
      )}
      {...props}
    >
      {slots.map((slot) => {
        const gone = !present.has(slot.key)
        return (
          <span
            key={slot.key}
            aria-hidden
            data-gone={gone ? "" : undefined}
            className={cn(
              "inline-grid grid-cols-[1fr] transition-[grid-template-columns,opacity] duration-350 ease-[cubic-bezier(0.2,0,0,1)] data-gone:grid-cols-[0fr] data-gone:opacity-0 motion-reduce:transition-none",
              slot.late && "starting:grid-cols-[0fr] starting:opacity-0"
            )}
          >
            {slot.digit >= 0 ? (
              <Reel
                digit={slot.digit}
                shown={shown}
                trend={last.trend}
                spin={spin}
                duration={duration}
                delay={gone ? 0 : reel++ * stagger}
              />
            ) : (
              <span className="min-w-0 [clip-path:inset(-0.5em_0)]">
                {slot.char}
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}
