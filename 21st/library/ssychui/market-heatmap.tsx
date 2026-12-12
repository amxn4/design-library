// provenance: original
"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { ChartCard } from "@/components/ui/chart-overlay"
import { parkBeside, squarify } from "@/components/ui/market-heatmap-squarify"
import { cn } from "@/lib/utils"

/* Market Heatmap: the market as one block of ground, tiles sized by market cap and tinted
   on a diverging scale by the day's move, so scale and direction read at once.
   Formulas, all from `data`:
   · tile area   = cap / sum of caps × 460 × 280 (squarified, largest first)
   · tile fill   = the up or down hue at min(|chg| / 3, 1) × 48 + 9 percent, over nothing
   · card Price  = price, 2dp · Change = chg, 2dp, signed · Cap = cap in trillions, 2dp
   2026-10-02 audit: his call was more roundness and colours that fit the rest, so tiles are
   fills only with a 6px corner and a 2px gap (no outline, no rounded frame round the map),
   up is var(--chart-up) instead of the teal, text sits on the foreground ladder and tickers
   are weight 500. The title and its explainer line are gone from view (the title prop now
   names the map in the aria-label only, with the sizing note). The pointed tile reads in the
   shared ChartCard, parked clear of the tile as before. Each tile is a real button, so focus
   reads like hover and a press pins the card; Escape lets it go. The entrance stagger runs on
   the entrance only; the hover dim answers in 150ms with no delay. The squarifier is the one
   the Treemap family shares (market-heatmap-squarify). */

const EASE = [0.16, 1, 0.3, 1] as const
const UP = "var(--chart-up)"
const DOWN = "var(--chart-down)"

/** A hue as text: in the light theme its lightness is capped so small figures reach AA
 *  while the chroma stays; in dark it is native (`--ink-l` flips per theme on the root). */
const ink = (c: string) => `oklch(from ${c} min(l, var(--ink-l, 1)) c h)`

export interface HeatmapCo {
  sym: string
  name: string
  /** market cap in trillions — drives tile area */
  cap: number
  /** percent change on the day — drives tile hue */
  chg: number
  price: number
}

export interface MarketHeatmapProps {
  /** one tile per company, any length; areas rescale to fill the box */
  data?: HeatmapCo[]
  /** the map's name; since 2026-10-02 read to assistive tech only (no visible title) */
  title?: string
  /** the map's height in px (2026-10-06); left out it follows the width, 280 at the default 460 */
  height?: number
  /** what the tile size measures, read in the card ("Cap" left out) */
  sizeLabel?: string
  /** how that size is written in the card (trillions of dollars left out) */
  formatSize?: (v: number) => string
  className?: string
}

const DEFAULT_DATA: HeatmapCo[] = [
  { sym: "AAPL", name: "Apple", cap: 3.4, chg: 0.8, price: 228.5 },
  { sym: "MSFT", name: "Microsoft", cap: 3.1, chg: 1.2, price: 441.2 },
  { sym: "NVDA", name: "NVIDIA", cap: 2.9, chg: 3.1, price: 179.8 },
  { sym: "GOOGL", name: "Alphabet", cap: 2.1, chg: -0.6, price: 182.4 },
  { sym: "AMZN", name: "Amazon", cap: 1.9, chg: 1.5, price: 201.3 },
  { sym: "META", name: "Meta", cap: 1.3, chg: -1.2, price: 512.7 },
  { sym: "AVGO", name: "Broadcom", cap: 0.8, chg: 2.2, price: 168.1 },
  { sym: "TSLA", name: "Tesla", cap: 0.78, chg: -2.4, price: 244.9 },
  { sym: "JPM", name: "JPMorgan", cap: 0.62, chg: 0.3, price: 214.6 },
  { sym: "V", name: "Visa", cap: 0.55, chg: 0.1, price: 289.0 },
  { sym: "WMT", name: "Walmart", cap: 0.5, chg: -0.4, price: 69.4 },
  { sym: "XOM", name: "Exxon", cap: 0.48, chg: -1.1, price: 118.2 },
  { sym: "UNH", name: "UnitedHealth", cap: 0.45, chg: 0.9, price: 528.3 },
  { sym: "MA", name: "Mastercard", cap: 0.42, chg: 0.2, price: 471.5 },
  { sym: "HD", name: "Home Depot", cap: 0.38, chg: -0.7, price: 361.8 },
  { sym: "PG", name: "P&G", cap: 0.35, chg: 0.5, price: 167.9 },
]

const W = 460
const H = 280
/** half the 2px gap: every tile gives up 1px on each side */
const INSET = 1
const RADIUS = 6

type Tile = { x: number; y: number; w: number; h: number; co: HeatmapCo }

/** diverging: one hue per direction, magnitude as the mix percentage */
const tileFill = (chg: number) =>
  `color-mix(in srgb, ${chg >= 0 ? UP : DOWN} ${Math.round(Math.min(Math.abs(chg) / 3, 1) * 48 + 9)}%, transparent)`

const signedPct = (v: number, dp: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(dp)}%`

/** the ChartCard's size: 148 wide (its default), and its height from its fixed type
 *  (10px heading, three 11px rows, 10px padding top and bottom) */
const TIP_W = 148
const TIP_H = 102

/**
 * The market as one block of ground: tiles sized by market cap and tinted on a
 * diverging scale by the day's move, so scale and direction read at once.
 * Pointing at a tile (or tabbing to it) dims the rest and parks a card beside it
 * with price, change and cap; pressing pins that card in place.
 */
export function MarketHeatmap({
  data = DEFAULT_DATA,
  title = "Market map, today",
  height,
  sizeLabel = "Cap",
  formatSize = (v: number) => `$${v.toFixed(2)}T`,
  className,
}: MarketHeatmapProps) {
  const reduced = useReducedMotion()
  const [hover, setHover] = useState<string | null>(null)
  const [pin, setPin] = useState<string | null>(null)
  const hot = pin ?? hover
  /* laid out at the width it is given (2026-10-06): the tiles fill the box and the text keeps
     its size. At the default class that is 460 × 280, as before */
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: W, h: height ?? H })
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width) || W
      setBox({ w, h: height ?? Math.round(Math.min(440, Math.max(H, w * 0.5))) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [height])
  const tiles = useMemo<Tile[]>(
    () => squarify(data, (c) => c.cap, box.w, box.h).map((t) => ({ x: t.x, y: t.y, w: t.w, h: t.h, co: t.item })),
    [data, box.w, box.h],
  )
  const hotTile = tiles.find((t) => t.co.sym === hot)
  /* parked clear of the tile it reads: above, below, right, left, then the far corner */
  const tip = hotTile ? parkBeside(hotTile, TIP_W, TIP_H, box.w, box.h) : null

  return (
    <div ref={boxRef} className={cn("w-[460px] max-w-full tabular-nums [--ink-l:0.5] dark:[--ink-l:1]", className)}>
      <div className="relative" style={{ width: box.w, height: box.h }} onPointerLeave={() => setHover(null)}>
        <svg width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} className="block" role="img" aria-label={`${title}: ${tiles.length} companies sized by market cap, tinted by the day's move`}>
          {tiles.map((t, i) => {
            const on = hot === t.co.sym
            const dim = hot !== null && !on
            const big = t.w > 52 && t.h > 30
            const w = Math.max(0, t.w - INSET * 2)
            const h = Math.max(0, t.h - INSET * 2)
            const hue = t.co.chg >= 0 ? UP : DOWN
            return (
              /* the outer group runs the entrance once; the inner one owns the dim, so a hover never waits on a stagger */
              <motion.g
                key={t.co.sym}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={reduced ? { duration: 0 } : { duration: 0.35, ease: EASE, delay: i * 0.02 }}
              >
                <g style={{ opacity: dim ? 0.35 : 1, transition: reduced ? "none" : "opacity 150ms" }}>
                  <rect x={t.x + INSET} y={t.y + INSET} width={w} height={h} rx={Math.min(RADIUS, w / 2, h / 2)} fill={tileFill(t.co.chg)} />
                  {big && (
                    <>
                      <text x={t.x + 8} y={t.y + 18} fontSize={11} fontWeight={500} fill="var(--foreground)" fillOpacity={0.9}>
                        {t.co.sym}
                      </text>
                      <text x={t.x + 8} y={t.y + 30} fontSize={9.5} fontWeight={500} fill={ink(hue)}>
                        {signedPct(t.co.chg, 1)}
                      </text>
                    </>
                  )}
                  {!big && t.w > 26 && (
                    <text x={t.x + t.w / 2} y={t.y + t.h / 2 + 3} textAnchor="middle" fontSize={8.5} fontWeight={500} fill="var(--foreground)" fillOpacity={0.7}>
                      {t.co.sym}
                    </text>
                  )}
                </g>
              </motion.g>
            )
          })}
        </svg>

        {/* one real button per tile over the drawing: the pointer, focus and touch all read the
            same tile, a press pins its card and Escape lets it go */}
        {tiles.map((t) => (
          <button
            key={t.co.sym}
            type="button"
            aria-label={`${t.co.sym} ${t.co.name}, $${t.co.price.toFixed(2)}, ${signedPct(t.co.chg, 2)}, cap $${t.co.cap.toFixed(2)}T`}
            aria-pressed={pin === t.co.sym}
            onPointerEnter={() => {
              if (!pin) setHover(t.co.sym)
            }}
            onFocus={() => {
              if (!pin) setHover(t.co.sym)
            }}
            onBlur={() => setHover(null)}
            onClick={() => setPin((p) => (p === t.co.sym ? null : t.co.sym))}
            onKeyDown={(e) => {
              if (e.key === "Escape") setPin(null)
            }}
            className="absolute cursor-pointer outline-none"
            style={{ left: t.x + INSET, top: t.y + INSET, width: Math.max(0, t.w - INSET * 2), height: Math.max(0, t.h - INSET * 2), borderRadius: RADIUS }}
          />
        ))}

        {/* never over the tile it describes, never outside the box; ChartCard sits 12px right of x */}
        <ChartCard
          open={!!hotTile && !!tip}
          x={(tip?.left ?? 0) - 12}
          y={tip?.top ?? 0}
          width={TIP_W}
          heading={
            hotTile ? (
              <>
                <span className="font-medium text-foreground/90">{hotTile.co.sym}</span> {hotTile.co.name}
              </>
            ) : null
          }
          rows={
            hotTile
              ? [
                  { label: "Price", value: `$${hotTile.co.price.toFixed(2)}` },
                  { label: "Change", value: signedPct(hotTile.co.chg, 2), color: ink(hotTile.co.chg >= 0 ? UP : DOWN) },
                  { label: sizeLabel, value: formatSize(hotTile.co.cap) },
                ]
              : []
          }
        />
      </div>
    </div>
  )
}
// provenance: original
"use client"

import { type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

/* Chart overlay: the two parts every library chart reads a point with (2026-10-02). They
   came out of Candlestick, Volume Profile, the trading terminal and Price Scrubber, which
   had each drawn their own; this is the one copy. Shipped beside the charts that use it.

   AxisTag   the outlined tag on the value axis: the pointed value in its hue, or a named
             reference (POC, last close) in ink. A pill 16px high, 8.5px figures.
   ChartCard the card laid over the chart beside the cursor: a heading row (a time or a
             range) at /60, then label and value rows (labels 10px /60, values 11px /90),
             the one signed figure in its hue. It glides between points on a spring, fades
             in from 0.97 and out in 120ms, and flips to the cursor's left when told to.

   2026-10-02: the card looked out of place over the charts, so it now wears the library
   popover, the same as the sidebar's hover card: a hairline border at 8%, radius 9, the
   6% foreground mix and the popover shadow with no inset highlight (spec 14.6). */

const EASE = [0.16, 1, 0.3, 1] as const
const GLIDE = { type: "spring", stiffness: 520, damping: 40 } as const

/** the outlined tag on a chart's value axis, centred on `y` */
export function AxisTag({
  x,
  y,
  width,
  color = "var(--foreground)",
  strong = true,
  hidden = false,
  children,
}: {
  /** the tag's left edge, in the chart's own units */
  x: number
  /** the value's line; the tag is centred on it */
  y: number
  width: number
  /** stroke and figure; ink for a named reference, the series hue for the pointed value */
  color?: string
  /** a quieter tag (a secondary reference) drops the weight and the stroke */
  strong?: boolean
  /** fades the tag out, for when the pointed value sits on it */
  hidden?: boolean
  children: ReactNode
}) {
  return (
    <g transform={`translate(${x}, ${y - 8})`} pointerEvents="none" style={{ opacity: hidden ? 0 : 1, transition: "opacity 150ms" }}>
      <rect width={width} height={16} rx={8} fill="var(--background)" stroke={color} strokeOpacity={strong ? 0.6 : 0.2} />
      <text x={width / 2} y={11} textAnchor="middle" fontSize={8.5} fontWeight={strong ? 600 : 500} fill={color} fillOpacity={strong ? 1 : 0.65}>
        {children}
      </text>
    </g>
  )
}

export interface ChartCardRow {
  label: string
  value: ReactNode
  /** only the one signed figure carries a hue */
  color?: string
}

/** the readout card over a chart; place it inside a `relative` box that holds the svg */
export function ChartCard({
  open,
  x,
  y = 4,
  flip = false,
  width = 148,
  heading,
  rows,
  footer,
}: {
  open: boolean
  /** the cursor's x inside the box: px, or a percentage string for a chart drawn to a viewBox */
  x: number | string
  /** the card's top inside the box, px */
  y?: number
  /** put the card on the cursor's left (past ~60% of the plot) */
  flip?: boolean
  width?: number
  heading: ReactNode
  rows: ChartCardRow[]
  /** a closing line under the rows, such as where the point sits */
  footer?: ReactNode
}) {
  const reduced = useReducedMotion()
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="chart-card"
          role="status"
          className="pointer-events-none absolute z-10"
          initial={{ left: x, top: y, opacity: 0 }}
          animate={{ left: x, top: y, opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={reduced ? { duration: 0 } : { left: GLIDE, top: GLIDE, opacity: { duration: 0.15 } }}
        >
          <motion.div
            className="rounded-[9px] border border-foreground/[0.08] px-3 py-2.5"
            style={{
              width,
              translate: flip ? "calc(-100% - 12px) 0" : "12px 0",
              transition: reduced ? undefined : "translate 200ms cubic-bezier(0.16, 1, 0.3, 1)",
              background: "var(--tip-fill, color-mix(in srgb, var(--foreground) 6%, var(--background)))",
              boxShadow: "0 8px 24px var(--card-shadow, rgba(0,0,0,calc(0.35 * var(--shadow-k, 1))))",
            }}
            initial={reduced ? false : { scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.15, ease: EASE }}
          >
            <div className="text-[10px] text-foreground/60">{heading}</div>
            <div className="mt-1.5 flex flex-col gap-1">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between gap-3">
                  <span className="text-[10px] text-foreground/60">{r.label}</span>
                  <span className="text-[11px] text-foreground/90" style={r.color ? { color: r.color } : undefined}>
                    {r.value}
                  </span>
                </div>
              ))}
            </div>
            {footer && <div className="mt-1.5 text-[10px]">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
// provenance: original
/* Squarify: the one squarified treemap layout the Treemap family shares (2026-10-02 audit).
   Market Heatmap and Allocation Treemap each carried their own copy of the same algorithm;
   this is that algorithm once, with the rule both use to park their readout card clear of the
   pointed tile (parkBeside). Ships beside both through the registry's helper bundling.

   Formula: items are sorted largest first and zero or negative sizes are dropped; each
   item's area = size / sum of sizes × (w × h). Rows are filled along the shorter side of
   the box that is left, and an item joins the row while it does not make the row's worst
   aspect ratio worse (Bruls, Huizing and van Wijk). Output is in the units of w and h. */

export interface SquarifiedTile<T> {
  x: number
  y: number
  w: number
  h: number
  item: T
  /** the item's rank by size, largest first (0 = largest) */
  rank: number
}

export function squarify<T>(items: T[], size: (item: T) => number, w: number, h: number): SquarifiedTile<T>[] {
  const sorted = items.filter((it) => size(it) > 0).sort((a, b) => size(b) - size(a))
  const total = sorted.reduce((s, it) => s + size(it), 0) || 1
  const queue = sorted.map((item, rank) => ({ item, rank, area: (size(item) / total) * w * h }))
  const sum = (row: { area: number }[]) => row.reduce((s, r) => s + r.area, 0)
  const worst = (row: { area: number }[], side: number) => {
    const s = sum(row)
    const areas = row.map((r) => r.area)
    return Math.max((side * side * Math.max(...areas)) / (s * s), (s * s) / (side * side * Math.min(...areas)))
  }

  const out: SquarifiedTile<T>[] = []
  let box = { x: 0, y: 0, w, h }
  let i = 0
  while (i < queue.length) {
    const side = Math.min(box.w, box.h)
    const row = [queue[i]]
    let k = i + 1
    while (k < queue.length && worst([...row, queue[k]], side) <= worst(row, side)) {
      row.push(queue[k])
      k += 1
    }
    const depth = sum(row) / side
    let run = 0
    for (const r of row) {
      const len = r.area / depth
      const tile = box.w >= box.h ? { x: box.x, y: box.y + run, w: depth, h: len } : { x: box.x + run, y: box.y, w: len, h: depth }
      out.push({ ...tile, item: r.item, rank: r.rank })
      run += len
    }
    box = box.w >= box.h ? { x: box.x + depth, y: box.y, w: box.w - depth, h: box.h } : { x: box.x, y: box.y + depth, w: box.w, h: box.h - depth }
    i = k
  }
  return out
}

/** Where a readout card of `cw` × `ch` parks beside a tile inside a `bw` × `bh` box, all in px:
 *  above the tile, else below, else to its right, else to its left, else the far corner;
 *  always clamped inside the box, so the card never covers the tile it reads. */
export function parkBeside(
  t: { x: number; y: number; w: number; h: number },
  cw: number,
  ch: number,
  bw: number,
  bh: number,
  gap = 8,
): { left: number; top: number } {
  const cx = Math.max(0, Math.min(bw - cw, t.x + t.w / 2 - cw / 2))
  const cy = Math.max(0, Math.min(bh - ch, t.y + t.h / 2 - ch / 2))
  const above = t.y - gap - ch
  if (above >= 0) return { left: cx, top: above }
  const below = t.y + t.h + gap
  if (below + ch <= bh) return { left: cx, top: below }
  const right = t.x + t.w + gap
  if (right + cw <= bw) return { left: right, top: cy }
  const left = t.x - gap - cw
  if (left >= 0) return { left, top: cy }
  return { left: t.x < bw / 2 ? bw - cw : 0, top: t.y < bh / 2 ? bh - ch : 0 }
}
