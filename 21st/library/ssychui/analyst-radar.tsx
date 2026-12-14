"use client"

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Analyst Radar — a multivariate score with TWO series overlaid, the subject
 *  against its peer group, across up to 8 axes indexed 0–100. Hover, tap or
 *  arrow-key to a spoke and a spotlight wedge isolates that factor while the
 *  header reads both values and the gap between them; the legend toggles a series
 *  off so the other can be read alone. Subject = filled brand hue, peers = dashed
 *  outline. Light + dark via shadcn theme tokens, respects reduced motion. */

const EASE = [0.16, 1, 0.3, 1] as const

const BLUE = 'var(--chart-1, #489ffa)'
const AMBER = 'var(--chart-amber, #e8b45a)'
const FG = 'var(--foreground, #ffffff)'
/** A hue as TEXT: 60% hue, 40% foreground, so small coloured figures clear 4.5:1 on any
 *  shadcn theme. Polygons and dots keep the pure hue. */
const ink = (c: string) => `color-mix(in oklab, ${c} 60%, var(--foreground))`

/** hairline tints — one foreground hue at different alphas */
const tint = (pct: number) => `color-mix(in srgb, ${FG} ${pct}%, transparent)`

const VB = 296
const CX = 145
const CY = 148
const R = 96

export type AnalystRadarProps = {
  /** ≤ 8 axis names — the polygon has one vertex per axis */
  axes: string[]
  /** subject series, 0–100 per axis */
  primary: number[]
  /** comparison series (peer group / sector), 0–100 per axis */
  secondary: number[]
  title?: string
  /** shown in the header until a spoke is read */
  caption?: string
  primaryLabel?: string
  secondaryLabel?: string
  primaryColor?: string
  secondaryColor?: string
  className?: string
}

export default function AnalystRadar({
  axes,
  primary,
  secondary,
  title = 'Factor scores',
  caption = 'company vs sector',
  primaryLabel = 'Company',
  secondaryLabel = 'Sector',
  primaryColor = BLUE,
  secondaryColor = AMBER,
  className = '',
}: AnalystRadarProps) {
  const reduced = useReducedMotion()
  const [hot, setHot] = useState<number | null>(null)
  const [show, setShow] = useState({ primary: true, secondary: true })

  const n = axes.length
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n
  const pt = (v: number, i: number) => {
    const a = angle(i)
    const r = (v / 100) * R
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const
  }
  const poly = (vals: number[]) => vals.map((v, i) => pt(v, i).join(',')).join(' ')
  /** a spotlight wedge centered on axis i, spanning half the gap to each neighbour */
  const wedge = (i: number) => {
    const half = Math.PI / n
    const a = angle(i)
    const [x1, y1] = [CX + R * Math.cos(a - half), CY + R * Math.sin(a - half)]
    const [x2, y2] = [CX + R * Math.cos(a + half), CY + R * Math.sin(a + half)]
    return `M${CX},${CY} L${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`
  }
  const gap = hot === null ? 0 : primary[hot] - secondary[hot]

  return (
    <div className={`w-full max-w-[300px] ${className}`}>
      <div className="mb-1 flex items-baseline justify-between gap-3 px-1">
        <span className="text-[13px] font-medium text-foreground">{title}</span>
        {/* the readout for the spoke being read: both scores and the gap, primary − secondary */}
        <span className="truncate text-[10px] tabular-nums text-muted-foreground" role="status">
          {hot !== null ? (
            <>
              <span className="text-foreground">{axes[hot]}</span>
              <span className="ml-1.5" style={{ color: ink(primaryColor) }}>{primary[hot]}</span>
              <span className="mx-1">vs</span>
              <span style={{ color: ink(secondaryColor) }}>{secondary[hot]}</span>
              <span className="ml-1.5">
                ({gap > 0 ? '+' : gap < 0 ? '−' : '±'}
                {Math.abs(gap)})
              </span>
            </>
          ) : (
            caption
          )}
        </span>
      </div>

      {/* The plot takes focus: left and right walk the spokes, Escape lets go. A tap
          reads a spoke the way a hover does. */}
      <div
        className="max-w-[296px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        tabIndex={0}
        role="group"
        aria-label={`${title}, ${primaryLabel} against ${secondaryLabel}. Use the left and right arrow keys to read each factor.`}
        onFocus={() => setHot((h) => h ?? 0)}
        onBlur={() => setHot(null)}
        onKeyDown={(e) => {
          const at = hot ?? 0
          const next =
            e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (at + 1) % n : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (at - 1 + n) % n : null
          if (e.key === 'Escape') setHot(null)
          if (next === null) return
          e.preventDefault()
          setHot(next)
        }}
      >
        <svg viewBox={`0 0 ${VB} ${VB}`} className="block h-auto w-full touch-manipulation" onPointerLeave={(e) => e.pointerType === 'mouse' && setHot(null)}>
          {/* grid rings */}
          {[25, 50, 75, 100].map((ring) => (
            <polygon key={ring} points={poly(axes.map(() => ring))} fill="none" stroke={tint(5)} strokeWidth={1} />
          ))}

          {/* read-axis spotlight wedge — sits behind the series to isolate one factor */}
          {hot !== null && (
            <motion.path
              key={hot}
              d={wedge(hot)}
              fill={`color-mix(in srgb, ${primaryColor} 9%, transparent)`}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.14, ease: EASE }}
            />
          )}

          {/* spokes + wide invisible hit areas + labels */}
          {axes.map((ax, i) => {
            const [ex, ey] = pt(100, i)
            const [lx, ly] = pt(118, i)
            const on = hot === i
            return (
              <g key={ax} onPointerEnter={() => setHot(i)} onPointerDown={() => setHot(i)} style={{ cursor: 'default' }}>
                <line
                  x1={CX}
                  y1={CY}
                  x2={ex}
                  y2={ey}
                  stroke={on ? `color-mix(in srgb, ${primaryColor} 40%, transparent)` : tint(6)}
                  strokeWidth={1}
                />
                <line x1={CX} y1={CY} x2={ex} y2={ey} stroke="transparent" strokeWidth={22} />
                <text
                  x={lx}
                  y={ly + 3}
                  textAnchor={Math.abs(lx - CX) < 8 ? 'middle' : lx > CX ? 'start' : 'end'}
                  fontSize={9}
                  fontWeight={on ? 700 : 500}
                  fill={on ? 'var(--foreground)' : 'var(--muted-foreground)'}
                >
                  {ax}
                </text>
              </g>
            )
          })}

          {/* comparison series — dashed outline, sits behind */}
          {show.secondary && (
            <motion.polygon
              points={poly(secondary)}
              fill={`color-mix(in srgb, ${secondaryColor} 8%, transparent)`}
              stroke={secondaryColor}
              strokeOpacity={0.7}
              strokeWidth={1.4}
              strokeDasharray="3 2"
              pointerEvents="none"
              initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* subject series — filled */}
          {show.primary && (
            <motion.polygon
              points={poly(primary)}
              fill={`color-mix(in srgb, ${primaryColor} 16%, transparent)`}
              stroke={primaryColor}
              strokeWidth={1.8}
              pointerEvents="none"
              initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE, delay: 0.08 }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* vertex dots on the read axis */}
          {hot !== null && (
            <g pointerEvents="none">
              {show.primary && <circle cx={pt(primary[hot], hot)[0]} cy={pt(primary[hot], hot)[1]} r={3.5} fill={primaryColor} />}
              {show.secondary && <circle cx={pt(secondary[hot], hot)[0]} cy={pt(secondary[hot], hot)[1]} r={3} fill={secondaryColor} />}
            </g>
          )}
        </svg>
      </div>

      {/* legend — click to mute a series; a muted series dims its swatch and strikes its label */}
      <div className="mt-1 flex justify-center gap-2 px-1" role="group" aria-label="Series">
        {([['primary', primaryColor, primaryLabel], ['secondary', secondaryColor, secondaryLabel]] as const).map(
          ([key, color, label]) => {
            const active = show[key]
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active ? '' : 'line-through'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-[2px] transition-opacity duration-150"
                  style={{ background: color, opacity: active ? 1 : 0.4 }}
                />
                {label}
              </button>
            )
          }
        )}
      </div>
    </div>
  )
}

export { AnalystRadar as Component }
