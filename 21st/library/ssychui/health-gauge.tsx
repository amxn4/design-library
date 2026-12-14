"use client"

import { useEffect, useRef, useState } from "react"
import { animate, motion, useReducedMotion } from "framer-motion"

/** Health Gauge — a bounded single-metric dial: a 270° arc on one flat track, a
 *  value arc that draws in with round ends, an end marker, a target tick with its value, and a
 *  center number that counts from the last reading to the new one. Under the
 *  number, the status word of the band the reading lands in, and the change since
 *  the previous reading, computed from the two values. Click the dial (or one of
 *  the tinted circles under it) to cycle the metric. For margin health, fear-greed,
 *  liquidity, or any 0–100 index. The band owns the hue — it tints the value arc,
 *  the status word and that metric's circle, never the track. Light and dark via
 *  shadcn theme tokens; respects reduced motion. */

const EASE = [0.16, 1, 0.3, 1] as const

/** 270° sweep, opening at the bottom */
const SPAN = 270
const START = -135

/** Geometry — the 270° sweep bottoms out at ±R·sin45°, so the box is sized (and
 *  CY nudged up) to clear the round caps and the 0/100 ticks instead of clipping
 *  them. Ink runs y 5 → 170 inside a 176-tall box: optically centered. */
const VB_W = 220
const VB_H = 176
const CX = VB_W / 2
const CY = 94
const R = 84
const SW = 10

/** the one flat track the value arc rides on — no zone banding underneath */
const TRACK = "color-mix(in srgb, var(--foreground) 12%, transparent)"
/** A hue as TEXT: 60% hue, 40% foreground. It darkens in light and lightens in dark, so small
 *  coloured words clear 4.5:1 on any shadcn theme while the arc keeps the pure hue. */
const ink = (c: string) => `color-mix(in oklab, ${c} 60%, var(--foreground))`
const UP = "var(--chart-2, #4dbe95)"
const DOWN = "var(--chart-down, #e06a6a)"

function polar(deg: number, r = R) {
  const a = ((deg - 90) * Math.PI) / 180
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const
}
function arc(from: number, to: number, r = R) {
  const [x0, y0] = polar(from, r)
  const [x1, y1] = polar(to, r)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`
}
const clamp = (v: number) => Math.max(0, Math.min(100, v))
const at = (v: number) => START + (clamp(v) / 100) * SPAN

export type HealthGaugeMetric = {
  /** the reading, 0–100 */
  value: number
  /** headline noun */
  label: string
  /** the qualifier after the dot, muted */
  sub: string
  /** the reading one period earlier; the change shown is value − previous */
  previous?: number
  /** the period the change covers, e.g. "vs last week" */
  previousLabel?: string
  /** where the reading should be; drawn as a tick across the track */
  target?: number
}

export type HealthGaugeZone = {
  /** band starts at this value (0–100) */
  from: number
  /** band ends at this value (0–100) */
  to: number
  /** the band's hue — carried by the value arc, the status word and the circle */
  color: string
  /** status word shown under the number while the value sits in this band */
  label: string
}

/** the default bands, low → high: higher readings are healthier */
const ZONES: HealthGaugeZone[] = [
  { from: 0, to: 40, color: "var(--chart-down, #e06a6a)", label: "At risk" },
  { from: 40, to: 70, color: "var(--chart-amber, #e8b45a)", label: "Caution" },
  { from: 70, to: 100, color: "var(--chart-2, #4dbe95)", label: "Healthy" },
]

export type HealthGaugeProps = {
  /** readings the dial cycles through, in order (a single entry makes it static) */
  metrics: HealthGaugeMetric[]
  /** threshold definitions, low → high (defaults to at risk / caution / healthy) */
  zones?: HealthGaugeZone[]
  /** which metric opens selected */
  defaultMetric?: number
  className?: string
}

export default function HealthGauge({ metrics, zones = ZONES, defaultMetric = 0, className = "" }: HealthGaugeProps) {
  const reduced = useReducedMotion()
  const [mi, setMi] = useState(Math.max(0, Math.min(defaultMetric, metrics.length - 1)))
  const metric = metrics[Math.min(mi, metrics.length - 1)]
  const target = metric ? clamp(metric.value) : 0
  const zoneOf = (v: number) => zones.find((z) => v < z.to) ?? zones[zones.length - 1]
  const zone = zoneOf(target)
  const [v, setV] = useState(reduced ? target : 0)
  const shown = useRef(reduced ? target : 0)

  useEffect(() => {
    if (reduced) {
      shown.current = target
      setV(target)
      return
    }
    // counts from the reading on screen to the new one, never back from zero
    const controls = animate(shown.current, target, {
      duration: 1.1,
      ease: EASE,
      onUpdate: (n) => {
        shown.current = n
        setV(n)
      },
    })
    return () => controls.stop()
  }, [reduced, target])

  if (!metric) return null

  const [ex, ey] = polar(at(target))
  const change = metric.previous == null ? null : Math.round(metric.value - metric.previous)
  const since = metric.previousLabel ?? "vs previous"
  const changeFill = change == null || change === 0 ? "var(--muted-foreground)" : ink(change > 0 ? UP : DOWN)
  const changeMark = change == null ? "" : `${change > 0 ? "▲" : change < 0 ? "▼" : "▬"} ${Math.abs(change)}`
  const tick =
    metric.target == null ? null : [polar(at(metric.target), R - SW / 2 - 3), polar(at(metric.target), R + SW / 2 + 3)]
  /** the target's value, just inside the track beside its tick (outside would clip at the top of the sweep) */
  const tickLabel = metric.target == null ? null : polar(at(metric.target), R - SW / 2 - 13)

  return (
    <div className={`w-full max-w-[220px] antialiased ${className}`}>
      <motion.button
        type="button"
        onClick={() => setMi((m) => (m + 1) % metrics.length)}
        aria-label={`${metric.label}: ${Math.round(metric.value)} of 100, ${zone.label}.${
          change == null ? "" : ` ${change >= 0 ? "Up" : "Down"} ${Math.abs(change)} ${since}.`
        }${metric.target == null ? "" : ` Target ${metric.target}.`}${metrics.length > 1 ? " Click for the next metric." : ""}`}
        className="block w-full cursor-pointer rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/60"
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.15, ease: EASE }}
      >
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full" aria-hidden>
          {/* flat track — one arc, no zone banding */}
          <path d={arc(START, START + SPAN)} fill="none" stroke={TRACK} strokeWidth={SW} strokeLinecap="round" />
          {/* value arc — re-keys on metric change so it redraws */}
          <motion.path
            key={mi}
            d={arc(START, at(target))}
            fill="none"
            stroke={zone.color}
            strokeWidth={SW}
            strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={reduced ? { duration: 0 } : { duration: 1.1, ease: EASE }}
          />
          {/* target — a short tick straight across the track, over the value arc */}
          {tick && (
            <line
              x1={tick[0][0]}
              y1={tick[0][1]}
              x2={tick[1][0]}
              y2={tick[1][1]}
              stroke="var(--foreground)"
              strokeOpacity={0.7}
              strokeWidth={2}
              strokeLinecap="round"
            />
          )}
          {/* end marker */}
          <motion.circle
            key={`end-${mi}`}
            cx={ex}
            cy={ey}
            r={6}
            fill="var(--surface, var(--card))"
            stroke={zone.color}
            strokeWidth={2.5}
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={reduced ? { duration: 0 } : { delay: 1.0, duration: 0.3 }}
          />
          {/* center readout — the number stays in ink, only the status word wears the zone */}
          <text x={CX} y={CY - 2} textAnchor="middle" fontSize={34} fontWeight={700} fill="var(--foreground)" className="tabular-nums">
            {Math.round(v)}
          </text>
          <text x={CX} y={CY + 18} textAnchor="middle" fontSize={11} fontWeight={600} fill={ink(zone.color)}>
            {zone.label}
          </text>
          {/* the change since the previous reading: value − previous, rounded; only the delta wears the hue */}
          {change != null && (
            <text x={CX} y={CY + 36} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)" className="tabular-nums">
              <tspan fill={changeFill}>{changeMark}</tspan> {since}
            </text>
          )}
          {/* the target's value beside its tick, in the 0 / 100 tick style */}
          {tickLabel && (
            <text x={tickLabel[0]} y={tickLabel[1] + 3} fontSize={9} fill="var(--muted-foreground)" textAnchor="middle" className="tabular-nums">
              {metric.target}
            </text>
          )}
          {/* min / max ticks */}
          <text {...tickPos(0)} fontSize={9} fill="var(--muted-foreground)" textAnchor="middle">
            0
          </text>
          <text {...tickPos(100)} fontSize={9} fill="var(--muted-foreground)" textAnchor="middle">
            100
          </text>
        </svg>
      </motion.button>
      <div className="mt-1 truncate text-center text-[11px] text-muted-foreground">
        <span className="text-foreground">{metric.label}</span> · {metric.sub}
      </div>
      {/* state switcher — one plain circle per metric, tinted by the band its
          reading falls in; the selected one grows and picks up an inset ring */}
      {metrics.length > 1 && (
        <div className="mt-2.5 flex items-center justify-center gap-3" role="group" aria-label="Metric">
          {metrics.map((m, i) => {
            const c = zoneOf(clamp(m.value)).color
            const on = i === mi
            return (
              <button
                key={m.label}
                type="button"
                aria-label={`Show ${m.label}`}
                aria-pressed={on}
                onClick={() => setMi(i)}
                className="grid size-7 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/60"
                style={{ boxShadow: on ? `inset 0 0 0 1.5px color-mix(in srgb, ${c} 45%, transparent)` : undefined }}
              >
                <span
                  className="block rounded-full"
                  style={{
                    width: on ? 18 : 15,
                    height: on ? 18 : 15,
                    background: c,
                    opacity: on ? 1 : 0.55,
                    transition: reduced ? "none" : "width 200ms, height 200ms, opacity 200ms",
                  }}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function tickPos(v: number) {
  const [x, y] = polar(at(v), R + 16)
  return { x, y: y + 3 }
}

export { HealthGauge as Component }
