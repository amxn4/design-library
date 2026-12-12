"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type RangeValueBubbleProps = {
  id: string
  name: string
  label: string
  min: number
  max: number
  step: number
  defaultValue: number
  /** an Intl unit for the value, e.g. "kilometer", "percent", "minute"; leave empty for a plain number */
  unit?: string
  locale: string
  disabled?: boolean
  onChange?: (value: number) => void
  className?: string
}

export const rangeValueBubbleDefaults: RangeValueBubbleProps = {
  id: "radius",
  name: "radius",
  label: "Search radius",
  min: 1,
  max: 100,
  step: 1,
  defaultValue: 25,
  unit: "kilometer",
  locale: "en-IE",
}

/** A slider whose value rides in a small bubble above the thumb, following it and kept inside the track's ends. */
export function RangeValueBubble(props: Partial<RangeValueBubbleProps>) {
  const c = { ...rangeValueBubbleDefaults, ...props }
  const [value, setValue] = React.useState(c.defaultValue)
  const wrap = React.useRef<HTMLDivElement>(null)
  const bubble = React.useRef<HTMLSpanElement>(null)
  const [geo, setGeo] = React.useState<{ w: number; b: number } | null>(null)

  const fmt = React.useMemo(
    () => new Intl.NumberFormat(c.locale, c.unit ? { style: "unit", unit: c.unit, unitDisplay: "short" } : {}),
    [c.locale, c.unit]
  )
  const text = fmt.format(value)
  const p = (value - c.min) / (c.max - c.min)

  React.useLayoutEffect(() => {
    const measure = () => {
      if (wrap.current && bubble.current) setGeo({ w: wrap.current.offsetWidth, b: bubble.current.offsetWidth })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [text])

  // The thumb's centre runs from 8px to width - 8px; the bubble follows it but never leaves the track.
  const centre = geo ? 8 + (geo.w - 16) * p : null
  const left = geo && centre != null ? Math.min(Math.max(centre - geo.b / 2, 0), geo.w - geo.b) : null

  return (
    <div className={cn("flex flex-col gap-2", c.disabled && "opacity-50", c.className)}>
      <label htmlFor={c.id} className="text-sm font-medium">
        {c.label}
      </label>
      <div ref={wrap} className="relative pt-9">
        <span
          ref={bubble}
          aria-hidden="true"
          className={cn(
            "absolute top-0 rounded-md bg-primary px-2 py-1 text-xs font-medium whitespace-nowrap text-primary-foreground tabular-nums",
            left == null && "-translate-x-1/2"
          )}
          style={{ left: left ?? `calc(8px + (100% - 16px) * ${p})` }}
        >
          {text}
        </span>
        <span
          aria-hidden="true"
          className="absolute top-5 size-2 -translate-x-1/2 rotate-45 bg-primary"
          style={{ left: centre ?? `calc(8px + (100% - 16px) * ${p})` }}
        />
        <div className="relative h-4">
          <div aria-hidden="true" className="absolute inset-x-2 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted-foreground/25" />
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-2 h-1.5 -translate-y-1/2 rounded-full bg-primary"
            style={{ width: `calc((100% - 16px) * ${p})` }}
          />
          <input
            id={c.id}
            type="range"
            name={c.name}
            min={c.min}
            max={c.max}
            step={c.step}
            value={value}
            disabled={c.disabled}
            aria-valuetext={text}
            onChange={(e) => {
              const v = Number(e.target.value)
              setValue(v)
              c.onChange?.(v)
            }}
            className={thumb}
          />
        </div>
      </div>
      <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{fmt.format(c.min)}</span>
        <span>{fmt.format(c.max)}</span>
      </div>
    </div>
  )
}

const thumb = cn(
  "absolute inset-0 h-4 w-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed",
  "[&::-webkit-slider-runnable-track]:h-4 [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent",
  "[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:transition-shadow motion-reduce:[&::-webkit-slider-thumb]:transition-none",
  "[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background [&::-moz-range-thumb]:shadow-sm",
  "focus-visible:[&::-webkit-slider-thumb]:ring-3 focus-visible:[&::-webkit-slider-thumb]:ring-ring/50 focus-visible:[&::-moz-range-thumb]:ring-3 focus-visible:[&::-moz-range-thumb]:ring-ring/50"
)
