// provenance: original
"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { RotateCw } from "lucide-react"

import { cn } from "@/lib/utils"
import { ICON_BUTTON, SEGMENT_OFF, THUMB, TRACK } from "@/components/ui/control-classes"

/* Market Snapshot, rebuilt through the ssych-component skill (2026-09-29).
   What changed against the version before it (in git history), and why:
   · no card: the 26px rounded ground is gone, it sits on the page. Pulling still moves the
     whole block down and the ssych mark draws itself in the room it leaves
   · one large size, 26px, for the price. The cents step back by ink, not by a second size
   · every figure is tabular, set once on the root
   · the line is 1.8px and draws in once on mount; the scrub mark is a plain dot, not a
     ring cut out of a card colour
   · nothing moves for longer than 400ms and nothing overshoots: the settle is 360ms and
     the period fill 250ms, both on the house ease (they were 480ms and 380ms)
   · the price and the move are a status readout, so scrubbing is read out in place
   Props are unchanged.
   Motion (2026-10-01): the line wipes in from the left once, 850ms, when the block first
   comes into view (each period used to wipe its own line in from blank). A period switch
   or a landed refresh now carries the old view into the new one in 380ms: the new line
   starts drawn at the old window's scale and position (the same prices sit where they sat)
   and eases to its own, so a longer period opens outward and a refresh slides the new
   price in from the right. The live dot rides the line's end. Reduced motion draws every
   state at once.
   2026-10-02 audit: the period switch is cut from the library's control material (TRACK,
   THUMB and SEGMENT_OFF from control-classes) in place of a hand made 8% fill, so it turns
   white on a raised light surface like every other switcher. The footer's two captions at
   /35 are gone: the exchange moved into the aria-label, and "Updated 1:54 PM" became a quiet
   refresh button at /60 that runs the same refresh as the pull, so a mouse user can find it.
   After a refresh lands it reads "Updated just now". Simple Chart no longer copies the pull
   machine, so nothing here is duplicated any more. */

const UP = "var(--chart-up)"
const DOWN = "var(--chart-down)"
const EASE = [0.16, 1, 0.3, 1] as const
const EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)"

const PERIODS = ["1D", "1W", "1M", "3M", "YTD", "1Y", "All"] as const
type Period = (typeof PERIODS)[number]
const DEFAULT_VALUES = [178.52, 176.84, 180.15, 181.42, 179.96, 184.22, 187.61, 190.04, 188.72, 194.85, 202.14, 198.93, 211.75, 224.68, 219.42, 236.18, 248.06, 243.44, 268.31, 284.12, 276.88, 301.45]

/** window each period button represents, in days; drives the scrub date */
const WINDOW_DAYS: Record<Period, number> = { "1D": 1, "1W": 7, "1M": 30, "3M": 90, YTD: 210, "1Y": 365, All: 660 }
/** what the move line says the move is measured over, at rest */
const WINDOW_LABEL: Record<Period, string> = { "1D": "past day", "1W": "past week", "1M": "past month", "3M": "past 3 months", YTD: "year to date", "1Y": "past year", All: "all time" }

const VB_W = 100
const VB_H = 40
const PAD_Y = 6
const PULL_AT = 64
const PULL_MAX = 96
const PULL_HOLD = 56
const HOLD_MS = 1000
const SETTLE_MS = 360
/** the ssych mark (src/assets/library-mark.ts), copied in: a registry file is self-contained */
const MARK_VB = "0 0 462.39 529.764"
const MARK_D =
  "M161.65,358.33c26.64,10.92 57.14,6.12 79.14,-12.44c22,-18.57 31.86,-47.82 25.58,-75.92c51.33,4.57 132.86,28.61 163.24,123.12c2.15,6.68 1.19,14.67 -2.46,20.66c-30.58,50.14 -80.28,85.93 -137.89,98.89c-61.3,13.79 -125.57,0.38 -176.25,-36.77c-19.04,-6.25 -35.07,1.4 -47.16,16.16c-37.46,45.72 -33.83,56.07 -41.9,-3.78c-5.41,-40.13 -10,-83.19 -19.48,-141.42c-13.14,-67.28 2.93,-136.97 44.21,-191.71c41.27,-54.74 103.85,-89.36 172.15,-95.24c100.41,-8.64 156.7,-15.85 195.81,-38.01c51.7,-29.3 54.46,-35.39 33.5,21.06c-50.28,135.41 -98.24,173.6 -244.52,171.05c-46.53,-0.81 -86.12,33.73 -91.63,79.94c2.65,28.67 21.01,53.49 47.65,64.4z"

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Catmull-Rom through the samples, written as cubic Béziers, so the line reads as one smooth stroke */
function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return ""
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(2)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(2)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(2)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }
  return d
}

const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

type Phase = "idle" | "pull" | "work" | "settle"

export interface MarketSnapshotProps {
  /** ticker shown top-right */
  symbol?: string
  /** company name above the price */
  name?: string
  /** full price series, oldest → latest (period buttons slice it) */
  values?: number[]
  /** where it trades; read in the aria-label (it was a footer caption before 2026-10-02) */
  exchange?: string
  /** the refresh button's label until a refresh lands */
  updatedAt?: string
  className?: string
}

/**
 * Market snapshot: the price over one smooth, period-sliced line. Scrubbing moves a dot
 * along the line with a faint guide, and the price, the move and the date all read that
 * point. The period tabs slide one fill between them. Pull the block down to refresh: the
 * ssych mark draws in as it stretches, a stroke runs round it while it holds, and a new latest price lands
 * on the end of the series. The move is (price − the period's first price), and the
 * percent is that over the first price.
 */
export function MarketSnapshot({
  symbol = "AMZN",
  name = "Amazon.com Inc.",
  values = DEFAULT_VALUES,
  exchange = "NASDAQ · USD",
  updatedAt = "Updated 1:54 PM",
  className,
}: MarketSnapshotProps) {
  const reduced = useReducedMotion() ?? false
  const [period, setPeriod] = useState<Period>("All")
  const [hover, setHover] = useState<number | null>(null)
  /** prices a refresh has added to the end of the series */
  const [extra, setExtra] = useState<number[]>([])
  const [pull, setPull] = useState(0)
  const [phase, setPhase] = useState<Phase>("idle")
  const plotRef = useRef<HTMLSpanElement>(null)
  const lineRef = useRef<SVGPathElement>(null)
  const dotRef = useRef<HTMLElement>(null)
  const seen = useInView(plotRef, { once: true, amount: 0.3 })
  const shown = seen || reduced
  const drag = useRef<{ id: number; x: number; y: number; axis: "none" | "x" | "y" } | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const series = useMemo(() => [...values, ...extra], [values, extra])
  const periodIndex = PERIODS.indexOf(period)
  const factor = Math.max(7, Math.round(series.length * ((periodIndex + 1) / PERIODS.length)))
  const data = useMemo(() => series.slice(-factor), [series, factor])

  const plot = useMemo(() => {
    const lo = Math.min(...data)
    const hi = Math.max(...data)
    const pts = data.map((v, i) => ({ x: (i / Math.max(1, data.length - 1)) * VB_W, y: 4 + (1 - (v - lo) / (hi - lo || 1)) * (VB_H - 8) }))
    return { pts, d: smoothPath(pts), lo, hi }
  }, [data])

  /* the view morph. A window is the last `count` prices of a series `total` long, drawn
     between `lo` and `hi`. The new line is first placed where the old view would have drawn
     the same prices, x' = sx·x + tx and y' = sy·y + ty, then eased to no transform. The stroke
     does not scale (non-scaling-stroke), so only the shape moves */
  const view = { count: data.length, total: series.length, lo: plot.lo, hi: plot.hi, values }
  const lastView = useRef(view)
  useLayoutEffect(() => {
    const a = lastView.current
    lastView.current = view
    const line = lineRef.current
    const changed = a.count !== view.count || a.total !== view.total || a.lo !== view.lo || a.hi !== view.hi
    if (reduced || !line || !changed || a.values !== view.values || typeof line.animate !== "function") return
    const r0 = a.hi - a.lo || 1
    const r1 = view.hi - view.lo || 1
    const sx = (view.count - 1) / Math.max(1, a.count - 1)
    const tx = (((view.total - view.count) - (a.total - a.count)) / Math.max(1, a.count - 1)) * VB_W
    const sy = r1 / r0
    const ty = VB_H - 4 - ((VB_H - 8) * (view.lo - a.lo + r1)) / r0 - 4 * sy
    const opts = { duration: 380, easing: EASE_CSS }
    line.animate([{ transform: `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` }, { transform: "none" }], opts)
    /* the dot sits on the last price; it starts where the old view drew that price. Layout
       pixels: the plot's own width, and the 92px band */
    const dot = dotRef.current
    const w = plotRef.current?.offsetWidth ?? 0
    if (!dot || !w) return
    const end = plot.pts[plot.pts.length - 1]
    const dx = ((sx * end.x + tx - end.x) / VB_W) * w
    const dy = ((sy * end.y + ty - end.y) / VB_H) * 92
    dot.animate([{ translate: `${dx.toFixed(2)}px ${dy.toFixed(2)}px` }, { translate: "0 0" }], opts)
    // the view is rebuilt every render; the layout effect only acts when its numbers move
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.count, view.total, view.lo, view.hi, view.values, reduced])

  const at = Math.min(hover ?? data.length - 1, data.length - 1)
  const price = data[at]
  const move = price - data[0]
  const pct = (move / (data[0] || 1)) * 100
  const lineHue = data[data.length - 1] >= data[0] ? UP : DOWN
  const [whole, cents] = money(price).split(".")

  // date under the pointer, counted back from a fixed "now" so every render reads the same
  const stamp = (i: number) => {
    const end = new Date(2026, 6, 29, 16, 0)
    const backDays = ((data.length - 1 - i) / Math.max(1, data.length - 1)) * WINDOW_DAYS[period]
    const d = new Date(end.getTime() - backDays * 86400000)
    return period === "1D"
      ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: period === "All" || period === "1Y" ? "2-digit" : undefined })
  }
  const when = hover == null ? WINDOW_LABEL[period] : stamp(at)

  const scrubTo = (clientX: number) => {
    const r = plotRef.current?.getBoundingClientRect()
    if (!r) return
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((clientX - r.left) / r.width) * (data.length - 1)))))
  }

  const settle = () => {
    setPhase("settle")
    setPull(0)
    timers.current.push(window.setTimeout(() => setPhase("idle"), SETTLE_MS))
  }
  const refresh = () => {
    if (phase === "work") return
    setHover(null)
    setPhase("work")
    setPull(PULL_HOLD)
    timers.current.push(
      window.setTimeout(() => {
        // one new latest price, a small seeded step from the current one
        setExtra((xs) => {
          const lastPrice = xs.length ? xs[xs.length - 1] : values[values.length - 1]
          return [...xs, Math.round(lastPrice * (1 + (mulberry32(700 + xs.length)() - 0.45) * 0.02) * 100) / 100]
        })
        settle()
      }, reduced ? 0 : HOLD_MS),
    )
  }

  // pull: a vertical drag on the block. Pointer capture, not window listeners, so it holds in any document.
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase === "work" || (e.target as HTMLElement).closest("button")) return
    if (e.pointerType === "mouse" && e.button !== 0) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: "none" }
  }
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (d.axis === "none" && Math.hypot(dx, dy) > 6) {
      d.axis = dy > 0 && Math.abs(dy) > Math.abs(dx) ? "y" : "x"
      if (d.axis === "y") {
        e.currentTarget.setPointerCapture(e.pointerId)
        setHover(null)
        setPhase("pull")
      }
    }
    if (d.axis === "y") setPull(PULL_MAX * (1 - Math.exp(-Math.max(0, dy) / 120)))
    else if (d.axis === "x" && e.pointerType !== "mouse") scrubTo(e.clientX)
  }
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d || d.id !== e.pointerId) return
    if (d.axis === "x" && e.pointerType !== "mouse") setHover(null)
    if (d.axis !== "y") return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    if (pull >= PULL_AT) refresh()
    else settle()
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return
    e.preventDefault()
    refresh()
  }

  const progress = phase === "work" ? 1 : Math.min(1, pull / PULL_AT)
  const point = plot.pts[at]

  return (
    <div className={cn("relative w-[340px] max-w-full overflow-hidden tabular-nums", className)}>
      {/* the refresh mark (his ask, 2026-10-04: "a refresh loader of our own, from my logo"): the
          ssych mark's outline draws itself in as the pull or the button starts a refresh, then a
          stroke runs round the outline while it works. A faint full outline sits under it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[30px] z-[1] -ml-[30px] -mt-[30px] grid h-[60px] w-[60px] place-items-center"
        style={{
          opacity: progress,
          scale: reduced ? 1 : 0.82 + progress * 0.18,
          /* it follows the finger while pulled; otherwise it eases in and out with the block */
          transition: phase === "pull" ? "none" : reduced ? "opacity 150ms" : `opacity ${SETTLE_MS}ms ${EASE_CSS}, scale ${SETTLE_MS}ms ${EASE_CSS}`,
        }}
      >
        <svg viewBox={MARK_VB} className="h-[26px] w-[22px] overflow-visible">
          <path d={MARK_D} fill="none" stroke="var(--foreground)" strokeOpacity={0.12} strokeWidth={26} strokeLinejoin="round" />
          <motion.path
            d={MARK_D}
            fill="none"
            stroke="var(--foreground)"
            strokeOpacity={0.7}
            strokeWidth={26}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={phase === "work" ? "0.3 0.7" : `${progress.toFixed(3)} 1`}
            animate={phase === "work" && !reduced ? { strokeDashoffset: [0, -1] } : { strokeDashoffset: 0 }}
            transition={phase === "work" && !reduced ? { duration: 1.1, ease: "linear", repeat: Infinity } : { duration: 0 }}
          />
        </svg>
      </div>

      {/* the block: drag it down to refresh, or focus it and press Enter */}
      <div
        tabIndex={0}
        role="group"
        aria-label={`${name} snapshot, ${exchange}. Pull down or press Enter to refresh.`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className="relative z-[2] select-none rounded-[6px] px-2 pb-2 pt-3 outline-none touch-pan-x focus-visible:bg-foreground/[0.03]"
        style={{
          transform: `translateY(${pull.toFixed(1)}px)`,
          transition: phase === "pull" || reduced ? "none" : `transform ${SETTLE_MS}ms ${EASE_CSS}`,
        }}
      >
        <div className="mb-3 flex items-baseline justify-between text-[12px]">
          <span className="truncate text-foreground/45">{name}</span>
          <span className="shrink-0 pl-3 font-medium text-foreground/90">{symbol}</span>
        </div>
        <div role="status">
          {/* a period switch or a landed refresh swaps the readout in place (4px, 2px blur,
              150ms); scrubbing reads the point at once, it moves with the pointer */}
          <motion.div
            key={`${period}-${extra.length}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.15, ease: EASE }}
          >
          <p className="m-0 text-[26px] font-semibold leading-none tracking-[-0.02em] text-foreground/90">
            ${whole}
            <span className="text-foreground/35">.{cents}</span>
          </p>
          <p className="mb-0 mt-2 flex items-baseline gap-[7px] text-[12px] font-medium" style={{ color: move >= 0 ? UP : DOWN }}>
            <span>
              {move >= 0 ? "+" : "−"}${money(Math.abs(move))} · {move >= 0 ? "+" : "−"}
              {Math.abs(pct).toFixed(1)}%
            </span>
            <span className="font-normal text-foreground/45">{when}</span>
          </p>
          </motion.div>
        </div>

        <span
          ref={plotRef}
          className="relative mb-1.5 mt-5 block cursor-crosshair touch-pan-y"
          style={{ color: lineHue, paddingBlock: PAD_Y, transition: reduced ? undefined : "color 200ms" }}
          onPointerMove={(e) => e.pointerType === "mouse" && phase !== "pull" && scrubTo(e.clientX)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
        >
          {/* the line is stretched with a stroke that keeps its width, so it draws in by
              a wipe from the left instead of a dash, once; the view morph keeps inside it */}
          <motion.span
            className="block"
            initial={reduced ? false : { clipPath: "inset(-10% 100% -10% -2%)" }}
            animate={{ clipPath: shown ? "inset(-10% -2% -10% -2%)" : "inset(-10% 100% -10% -2%)" }}
            transition={reduced ? { duration: 0 } : { duration: 0.85, ease: EASE }}
          >
            <svg
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              preserveAspectRatio="none"
              className="block h-[92px] w-full overflow-visible"
              role="img"
              aria-label={`${name} price ${money(price)} dollars, ${move >= 0 ? "up" : "down"} ${Math.abs(pct).toFixed(1)} percent over the ${WINDOW_LABEL[period]}`}
            >
              <path
                ref={lineRef}
                d={plot.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                style={{ transformOrigin: "0 0", transformBox: "view-box" }}
              />
            </svg>
          </motion.span>
          {/* the guide and the dot are HTML over the stretched SVG, so they keep their shape */}
          <i
            aria-hidden
            className="pointer-events-none absolute -ml-[0.5px] w-px bg-foreground transition-opacity duration-150"
            style={{ top: PAD_Y, bottom: PAD_Y, left: `${point.x}%`, opacity: hover == null ? 0 : 0.28 }}
          />
          <i
            ref={dotRef}
            aria-hidden
            className="pointer-events-none absolute -ml-[3.5px] -mt-[3.5px] h-[7px] w-[7px] rounded-full bg-current"
            style={{
              left: `${point.x}%`,
              top: `calc(${PAD_Y}px + (100% - ${PAD_Y * 2}px) * ${(point.y / VB_H).toFixed(4)})`,
              scale: hover == null ? 1 : 1.3,
              /* it lights once the wipe has reached the end of the line */
              opacity: shown ? 1 : 0,
              transition: reduced ? "none" : `scale 160ms ${EASE_CSS}, opacity 250ms ${EASE_CSS} 350ms`,
            }}
          />
        </span>

        {/* the period switch in the control material: the track's 2px padding is the gap the thumb keeps */}
        <div className={cn("relative mt-4 flex gap-1", TRACK)} role="group" aria-label="Period">
          <span
            aria-hidden
            className={cn("absolute inset-y-0.5 left-0.5 rounded-[10.5px]", THUMB)}
            style={{
              width: `calc((100% - 4px - ${(PERIODS.length - 1) * 4}px) / ${PERIODS.length})`,
              transform: `translateX(calc(${periodIndex} * (100% + 4px)))`,
              transition: reduced ? "none" : `transform 250ms ${EASE_CSS}`,
            }}
          />
          {PERIODS.map((item) => {
            const on = item === period
            return (
              <button
                key={item}
                type="button"
                aria-pressed={on}
                aria-label={`Show ${WINDOW_LABEL[item]}`}
                onClick={() => {
                  setPeriod(item)
                  setHover(null)
                }}
                className={cn(
                  "relative z-[1] h-7 flex-1 rounded-[10.5px] text-[11.5px] font-medium outline-none transition-[color,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:text-foreground/90",
                  on ? "text-foreground/90" : SEGMENT_OFF,
                )}
              >
                {item}
              </button>
            )
          })}
        </div>
        {/* the visible way to refresh: the same refresh the pull runs */}
        <button
          type="button"
          onClick={refresh}
          disabled={phase === "work"}
          aria-label="Refresh price"
          className={cn(ICON_BUTTON, "-ml-2 mt-2 h-7 gap-1.5 px-2 text-[11px] disabled:opacity-60")}
        >
          <RotateCw aria-hidden className={cn("size-3", phase === "work" && !reduced && "animate-spin")} strokeWidth={2} />
          {extra.length ? "Updated just now" : updatedAt}
        </button>
      </div>
    </div>
  )
}
// provenance: original
/* Control classes: the library's control material for components that ship on their own
   (2026-10-02, the audit's pattern 11). src/components/library/controls.ts is the site's
   copy; components used to paste its look in as a flat 8% fill "so the file ships alone",
   and those copies never turned white on a raised light surface. These read the same
   tokens WITH a fallback, so they follow the site's raised-surface rule here and still
   draw correctly in a buyer's app that has no such tokens. Shipped beside every component
   that imports it (scripts/build-registry.mjs bundles ui helpers automatically).

   Whole class strings, never assembled from pieces: Tailwind reads this file as text. */

/** how every pill thumb glides between options (layoutId): the spring measured from the
 *  house pages, 440/34, shared by the library switches and the lab screens alike */
export const GLIDE = { type: "spring", stiffness: 440, damping: 34 } as const

/** what is ON in a switcher. Light (his call, 2026-10-02, after the inline slider): a WHITE
 *  pill with a hairline and a soft shadow on the grey track. Dark: the 8% thumb */
export const THUMB =
  "bg-white shadow-[inset_0_0_0_1px_var(--light-outline,rgba(0,0,0,0.09)),0_1px_3px_rgba(0,0,0,0.08)] dark:bg-[var(--control-fill,color-mix(in_oklab,var(--foreground)_8%,transparent))] dark:shadow-[var(--control-shadow,inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_6%,transparent))]"

/** what a switcher's options sit in; its 2px padding is the gap the thumb keeps. Light: a
 *  light grey track with no outline, the white pill sits in it. Dark: a hairline, no fill */
export const TRACK = "rounded-[13.5px] border border-transparent bg-[color-mix(in_srgb,var(--foreground)_5%,var(--background))] p-0.5 dark:border-foreground/[0.04] dark:bg-transparent"

/** an option that is off: the label alone answers the pointer */
export const SEGMENT_OFF = "text-foreground/60 hover:text-foreground/90"

/** a secondary button: the thumb standing alone; size it with h-7 / h-9 and px */
export const BUTTON =
  "inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[var(--control-fill,color-mix(in_oklab,var(--foreground)_8%,transparent))] shadow-[var(--control-shadow,inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_6%,transparent))] text-foreground/90 outline-none transition-[color,background-color,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--control-fill-hover,color-mix(in_oklab,var(--foreground)_12%,transparent))] focus-visible:bg-[var(--control-fill-hover,color-mix(in_oklab,var(--foreground)_12%,transparent))] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100"

/** an icon-only control: no fill at rest, a faint one under the pointer */
export const ICON_BUTTON =
  "inline-flex items-center justify-center rounded-full text-foreground/60 outline-none transition-[color,background-color,scale,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-foreground/[0.06] hover:text-foreground/90 focus-visible:bg-foreground/[0.06] active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100"

/** a field: the track with just enough fill to read as somewhere to type */
export const FIELD =
  "rounded-[14px] border border-foreground/[0.04] bg-[var(--field-fill,color-mix(in_oklab,var(--foreground)_5%,transparent))] text-foreground/90 outline-none transition-[background-color,border-color] duration-150 placeholder:text-foreground/45 focus:border-foreground/[0.12]"

/** the one loud button of a form: 48px, full width, filled with the accent (the dashboards'
 *  Modal primary). A ticket, a swap, a confirm: one of these and nothing louder. It was the
 *  ink pill until 2026-11-11, when the accent became the library's action colour. The fill is
 *  the brighter accent step where the theme has one, else the chart accent every install
 *  carries; the ink on it is the same in both themes. A light line along the top and a darker
 *  one along the bottom give it its edge; hover lifts the fill a step. */
export const BUTTON_PRIMARY =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[var(--color-accent-400,var(--chart-1))] text-[14px] font-medium text-[var(--on-accent,#0e0e0e)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45),inset_0_-1px_0_0_rgba(0,0,0,0.16)] outline-none transition-[background-color,scale,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[color-mix(in_srgb,var(--color-accent-400,var(--chart-1))_78%,white)] focus-visible:bg-[color-mix(in_srgb,var(--color-accent-400,var(--chart-1))_78%,white)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100"

/** a component's own card, field or block (spec 14.8). Dark: a #121212 fill on black. Light
 *  (his call, 2026-10-02: "on light the card background is too dark, it can just be white, a
 *  quiet outline and a small shadow"): white, a 1px hairline (the --light-outline token, or 9% ink in an app without it) and a
 *  barely there shadow,
 *  drawn as box shadows so the outline takes no layout */
export const SURFACE =
  "bg-background shadow-[inset_0_0_0_1px_var(--light-outline,color-mix(in_srgb,var(--foreground)_9%,transparent)),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[color-mix(in_srgb,var(--foreground)_7%,var(--background))] dark:shadow-none"

/** a block sitting ON a surface: a faint 4% grey inside a white card in light, #1f1f1f in dark */
export const RAISED = "bg-[color-mix(in_srgb,var(--foreground)_4%,var(--background))] dark:bg-[color-mix(in_srgb,var(--foreground)_12%,var(--background))]"
