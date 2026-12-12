"use client"
// Sparkline chart card: the figure with its change, and a small line of this period over a dashed line of the last
// one. Hover or arrow keys move a readout along the line ("Tue 12 Nov: 94 orders, 71 a month before"). The chart is
// drawn as server-side SVG in theme colours; a hidden table carries every value for screen readers.
import { useId, useState } from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

export type ChartCardSparklineProps = {
  title: string
  /** The period the card covers ("Last 30 days"). */
  period: string
  /** One value per point, oldest first. The figure is the sum unless you pass `value`. */
  values: number[]
  /** The same points one period earlier, drawn dashed. Null or left out: no comparison line. */
  previous?: number[] | null
  /** A label per point for the readout and the table ("Tue 12 Nov"). */
  labels: string[]
  /** The big figure. Left out: the sum of `values`. */
  value?: number | null
  /** Change against the previous period, in percent (12.4 = +12.4 %). Null or left out: no change line. */
  change?: number | null
  /** What a value counts, for the readout ("orders"). */
  unit: string
  /** Names of the two lines in the legend. */
  currentLabel: string
  previousLabel: string
  /** Words around the change ("vs last month"). */
  changeLabel: string
  /** Number style for the figure and the readout. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** The point the readout starts on (index). Left out: the last point. */
  defaultActive?: number | null
  className?: string
}

const pts = (n: number) => Array.from({ length: n }, (_, i) => i)
const days = pts(30).map((i) => {
  const d = new Date(Date.UTC(2026, 9, 29 + i))
  return d.toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
})

export const chartCardSparklineDefaults: ChartCardSparklineProps = {
  title: "Orders",
  period: "Last 30 days",
  values: [62, 58, 71, 66, 74, 69, 52, 55, 78, 81, 77, 84, 70, 61, 66, 88, 92, 85, 90, 83, 72, 76, 94, 97, 91, 99, 86, 80, 102, 108],
  previous: [55, 60, 57, 63, 59, 66, 48, 51, 64, 62, 68, 65, 58, 50, 56, 71, 69, 74, 70, 67, 57, 60, 73, 71, 76, 78, 66, 63, 79, 82],
  labels: days,
  value: null,
  change: 21.6,
  unit: "orders",
  currentLabel: "This period",
  previousLabel: "Period before",
  changeLabel: "vs the 30 days before",
  format: { maximumFractionDigits: 0 },
  locale: "en-IE",
  defaultActive: null,
}

const W = 300
const H = 72

/** A card with a figure, its change, and the line of this period over the last one, inspectable by hover and keys. */
export function ChartCardSparkline(props: Partial<ChartCardSparklineProps>) {
  const c = { ...chartCardSparklineDefaults, ...props }
  const id = useId()
  const n = c.values.length
  const [active, setActive] = useState<number | null>(c.defaultActive ?? null)
  const nf = new Intl.NumberFormat(c.locale ?? "en-IE", c.format ?? undefined)
  const pf = new Intl.NumberFormat(c.locale ?? "en-IE", { maximumFractionDigits: 1, signDisplay: "exceptZero" })
  const all = [...c.values, ...(c.previous ?? [])]
  const min = Math.min(...all)
  const max = Math.max(...all)
  const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W)
  const y = (v: number) => (max === min ? H / 2 : H - 4 - ((v - min) / (max - min)) * (H - 8))
  const line = (vs: number[]) => vs.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")
  const at = active ?? n - 1
  const figure = c.value ?? c.values.reduce((a, b) => a + b, 0)
  const up = (c.change ?? 0) >= 0

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: n - 1 }[e.key]
    if (k === undefined) return
    e.preventDefault()
    setActive(Math.max(0, Math.min(n - 1, k)))
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setActive(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))))
  }

  return (
    <section aria-labelledby={`${id}-t`} className={cn("flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-sm text-card-foreground", c.className)}>
      <div className="flex items-baseline justify-between gap-3">
        <p id={`${id}-t`} className="font-medium">{c.title}</p>
        <p className="text-xs text-muted-foreground">{c.period}</p>
      </div>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{nf.format(figure)}</p>
        {c.change != null ? (
          <p className={cn("inline-flex items-center gap-1 text-xs font-medium", up ? "text-success" : "text-destructive")}>
            {up ? <ArrowUpRight aria-hidden="true" className="size-3.5" /> : <ArrowDownRight aria-hidden="true" className="size-3.5" />}
            {pf.format(c.change)}%<span className="font-normal text-muted-foreground"> {c.changeLabel}</span>
          </p>
        ) : null}
      </div>
      <div
        role="group"
        aria-roledescription="chart"
        aria-label={`${c.title}, ${c.period}`}
        aria-describedby={`${id}-r`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(c.defaultActive ?? null)}
        className="relative -mx-1 cursor-crosshair rounded-md px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="block h-18 w-full overflow-visible">
          {c.previous ? (
            <path d={line(c.previous)} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          ) : null}
          <path d={line(c.values)} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <line x1={x(at)} x2={x(at)} y1={0} y2={H} stroke="var(--border)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary"
          style={{ left: `calc(${(x(at) / W) * 100}% )`, top: `${(y(c.values[at]) / H) * 100}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
        <p id={`${id}-r`} aria-live="polite" className="tabular-nums">
          <span className="text-muted-foreground">{c.labels[at]}: </span>
          <span className="font-medium">{nf.format(c.values[at])} {c.unit}</span>
          {c.previous ? <span className="text-muted-foreground">, {nf.format(c.previous[at])} before</span> : null}
        </p>
        <ul className="flex items-center gap-3 text-muted-foreground" aria-hidden="true">
          <li className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full bg-primary" />{c.currentLabel}</li>
          {c.previous ? <li className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-muted-foreground" />{c.previousLabel}</li> : null}
        </ul>
      </div>
      <table className="sr-only">
        <caption>{c.title}, {c.period}</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">{c.currentLabel}</th>{c.previous ? <th scope="col">{c.previousLabel}</th> : null}</tr></thead>
        <tbody>
          {c.values.map((v, i) => (
            <tr key={i}><th scope="row">{c.labels[i]}</th><td>{nf.format(v)}</td>{c.previous ? <td>{nf.format(c.previous[i])}</td> : null}</tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
