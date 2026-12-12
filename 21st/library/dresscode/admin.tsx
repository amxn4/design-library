"use client"

// Analytics. One chart of the last 30 days, day by day, for the figure you pick (sales, orders or the
// average order; it lives in the URL as ?metric=), with the 30 days before as a fine dashed line you can
// switch off. Point at the chart, or focus it and use the arrow keys, and it names that day. Under it:
// where the sales came from (channels), what sold (categories and the six best products), and which
// weekdays are the strong ones. Every number is added up from the orders in data.ts.
import { TrendingDown, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useCallback, useId, useState, type CSSProperties, type PointerEvent } from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

import { useAdmin } from "./context"
import { BY_CATEGORY, BY_CHANNEL, DAILY, DAYS, PREVIOUS, PRODUCT_STATS, RANGE_LABEL, STORES, TOTALS, change, dayLabel, money, weekday } from "./data"
import { Param, Segmented, Tween, writeParam } from "./parts"
import { setStore } from "./store"
import { Card, EmptyScene, Page, Shot } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

type Metric = "sales" | "orders" | "average"
type Series = {
  label: string
  /** The card's title: "Sales per day". */
  title: string
  now: number[]
  before: number[]
  total: number
  totalBefore: number
  /** A value as the chart names it: "$1,930", "19", "$93.35". */
  show: (n: number) => string
}

const whole = (n: number) => Math.round(n).toLocaleString("en-US")
const METRICS: Record<Metric, Series> = {
  sales: {
    label: "Sales",
    title: "Sales per day",
    now: DAILY.map((d) => d.sales),
    before: PREVIOUS.daily.map((d) => d.sales),
    total: TOTALS.sales,
    totalBefore: PREVIOUS.sales,
    show: (n) => money(Math.round(n)),
  },
  orders: {
    label: "Orders",
    title: "Orders per day",
    now: DAILY.map((d) => d.orders),
    before: PREVIOUS.daily.map((d) => d.orders),
    total: TOTALS.orders,
    totalBefore: PREVIOUS.orders,
    show: whole,
  },
  average: {
    label: "Average order",
    title: "Average order per day",
    now: DAILY.map((d) => d.average),
    before: PREVIOUS.daily.map((d) => d.sales / d.orders),
    total: TOTALS.average,
    totalBefore: PREVIOUS.average,
    show: (n) => money(n, true),
  },
}
const METRIC_IDS = Object.keys(METRICS) as Metric[]
const isMetric = (v: string | null): v is Metric => METRIC_IDS.includes(v as Metric)

/** The 30 days before the window: "Oct 10 – Nov 8". */
const BEFORE_LABEL = `${dayLabel(-DAYS)} – ${dayLabel(-1)}`
const share = (part: number, of: number) => `${Math.round((part / of) * 100)}%`

/** The top of the scale: the next round number over the largest value, with a round half. */
function roundTop(max: number): number {
  const unit = 10 ** Math.floor(Math.log10(Math.max(max, 1)))
  const step = [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].find((s) => s * unit >= max) ?? 10
  return Math.round(step * unit * 100) / 100
}

/** What an average day of each weekday sells. Monday and Tuesday come five times in the window, the others four. */
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => {
  const days = DAILY.filter((d) => weekday(d.day) === name)
  return { name, sales: days.reduce((n, d) => n + d.sales, 0) / Math.max(days.length, 1) }
})
const BEST_WEEKDAY = Math.max(...WEEK.map((w) => w.sales))
const TOP = PRODUCT_STATS.slice(0, 6)

export function AnalyticsScreen() {
  const { store } = useAdmin()
  const [metric, setMetric] = useState<Metric>("sales")
  const [compare, setCompare] = useState(true)
  const switchId = useId()
  const fromUrl = useCallback((v: string | null) => setMetric(isMetric(v) ? v : "sales"), [])

  if (store !== STORES[0].id) {
    return (
      <Page title="Analytics">
        <div className="ad-card">
          <EmptyScene
            cut="board-oak"
            title="Nothing to slice yet"
            body="The charts fill in with the store's first order: sales day by day, where they came from, and what sold. Until then the board stays clean."
            actions={
              <Button variant="outline" onClick={() => setStore(STORES[0].id)}>
                Back to {STORES[0].name}
              </Button>
            }
          />
        </div>
      </Page>
    )
  }

  const pick = (m: Metric) => {
    setMetric(m)
    writeParam("metric", m === "sales" ? null : m)
  }

  return (
    <Page title="Analytics" sub={`${RANGE_LABEL}, 2026: the last 30 days, day by day`}>
      <style href="dc-admin-analytics" precedence="default">
        {CSS}
      </style>
      <Param name="metric" onValue={fromUrl} />
      <div className="ad-bar">
        <Segmented label="Figure" value={metric} onValueChange={pick} options={METRIC_IDS.map((m) => ({ value: m, label: METRICS[m].label }))} />
        <div className="ad-bar-end">
          <Switch id={switchId} checked={compare} onCheckedChange={setCompare} />
          <Label htmlFor={switchId} className="text-[13.5px] font-normal">
            Compare with the 30 days before
          </Label>
        </div>
      </div>

      <DayChart metric={metric} compare={compare} />

      <div className="ad-an-grid">
        <Card title="Sales by channel" side={`${BY_CHANNEL.length} channels`}>
          <ul className="ad-an-shares">
            {BY_CHANNEL.map((c, i) => (
              <li key={c.channel}>
                <span className="ad-an-share-name">{c.channel}</span>
                <span className="ad-an-share-sum">{money(c.sales)}</span>
                <i className="ad-hbar" data-top={i === 0 ? "" : undefined} style={vars({ "--v": (c.sales / BY_CHANNEL[0].sales).toFixed(3), "--i": i })} />
                <span className="ad-an-share-note">
                  {share(c.sales, TOTALS.sales)} of sales · {c.orders} orders
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Sales by category" side={`${BY_CATEGORY.length} categories`}>
          <ul className="ad-an-shares">
            {BY_CATEGORY.map((c, i) => (
              <li key={c.id}>
                <span className="ad-an-share-name">{c.name}</span>
                <span className="ad-an-share-sum">{money(c.sales)}</span>
                <i className="ad-hbar" data-top={i === 0 ? "" : undefined} style={vars({ "--v": (c.sales / BY_CATEGORY[0].sales).toFixed(3), "--i": i })} />
                <span className="ad-an-share-note">{share(c.sales, TOTALS.sales)} of sales</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="ad-an-grid ad-an-grid-wide">
        <Card title="By weekday" side="Sales on an average day">
          <ol className="ad-an-week" aria-label="Sales on an average day, by weekday">
            {WEEK.map((w, i) => (
              <li key={w.name} data-top={w.sales === BEST_WEEKDAY ? "" : undefined}>
                <span className="ad-an-week-plot" aria-hidden="true">
                  <span className="ad-dash-col" data-peak={w.sales === BEST_WEEKDAY ? "" : undefined} style={vars({ "--v": (w.sales / BEST_WEEKDAY).toFixed(3), "--i": i * 3 })}>
                    <i className="ad-dash-bar" />
                  </span>
                </span>
                <span className="ad-an-week-day">{w.name}</span>
                <span className="ad-an-week-sum">{money(Math.round(w.sales))}</span>
              </li>
            ))}
          </ol>
        </Card>
        <TopProducts />
      </div>
    </Page>
  )
}

/* The chart ---------------------------------------------------------------------------------- */

const LAST = DAYS - 1
const TICKS = [0, 7, 14, 21, 28]
const at = (day: number) => (day / LAST) * 100

function DayChart({ metric, compare }: { metric: Metric; compare: boolean }) {
  const m = METRICS[metric]
  // The day the pointer or the keyboard is on; none until then.
  const [day, setDay] = useState<number | null>(null)
  const labelId = useId()
  // One scale for both periods, so switching the comparison off does not move the line.
  const top = roundTop(Math.max(...m.now, ...m.before))
  const up = m.total >= m.totalBefore
  const best = m.now.lastIndexOf(Math.max(...m.now))

  const y = (v: number) => (1 - v / top) * 100
  const path = (list: number[]) => list.map((v, i) => `${i ? "L" : "M"}${at(i).toFixed(2)} ${y(v).toFixed(2)}`).join(" ")
  const line = path(m.now)

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setDay(Math.min(LAST, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * LAST))))
  }
  const named = (d: number) => `${dayLabel(d)}: ${m.show(m.now[d])}${compare ? `. ${dayLabel(d - DAYS)}: ${m.show(m.before[d])}` : ""}`

  return (
    <Card title={m.title} side={`${RANGE_LABEL}, 2026`}>
      <div className="ad-an-top">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="dc-h ad-an-total">
              <Tween value={m.total} format={m.show} />
            </span>
            <span className="ad-fig-change" data-dir={up ? "up" : "down"}>
              {up ? <TrendingUp aria-hidden="true" /> : <TrendingDown aria-hidden="true" />}
              {change(m.total, m.totalBefore)}
            </span>
          </p>
          <p className="mt-0.5 text-[13.5px] text-muted-foreground">
            {m.show(m.totalBefore)} in the 30 days before ({BEFORE_LABEL})
          </p>
        </div>
        <p className="ad-an-keys">
          <span>
            <i data-kind="now" aria-hidden="true" /> {RANGE_LABEL}
          </span>
          {compare ? (
            <span>
              <i data-kind="before" aria-hidden="true" /> {BEFORE_LABEL}
            </span>
          ) : null}
        </p>
      </div>

      <div className="ad-an-chart">
        <div className="ad-an-scale" aria-hidden="true">
          <span>{m.show(0)}</span>
          <span>{m.show(top / 2)}</span>
          <span>{m.show(top)}</span>
        </div>
        <div
          className="ad-an-plot"
          onPointerMove={point}
          onPointerLeave={(e) => {
            if (!e.currentTarget.contains(document.activeElement)) setDay(null)
          }}
          onFocus={() => setDay((d) => d ?? LAST)}
          onBlur={() => setDay(null)}
        >
          {/* Keyed by the figure, so the line is drawn again when it changes. */}
          <svg
            key={metric}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${m.title}, ${RANGE_LABEL}. ${m.show(m.total)} in all, ${change(m.total, m.totalBefore)} against the 30 days before. The best day was ${dayLabel(best)} with ${m.show(m.now[best])}.`}
          >
            <path className="ad-an-area" d={`${line} L100 100 L0 100 Z`} />
            {compare ? <path className="ad-an-before" d={path(m.before)} /> : null}
            <path className="ad-an-line" d={line} />
          </svg>
          {day != null ? (
            <>
              <span className="ad-an-rule" style={{ left: `${at(day)}%` }} aria-hidden="true" />
              {compare ? <span className="ad-an-dot" data-kind="before" style={{ left: `${at(day)}%`, top: `${y(m.before[day])}%` }} aria-hidden="true" /> : null}
              <span className="ad-an-dot" style={{ left: `${at(day)}%`, top: `${y(m.now[day])}%` }} aria-hidden="true" />
              <p className="ad-an-tip" data-side={day < 4 ? "left" : day > LAST - 4 ? "right" : undefined} style={{ left: `${at(day)}%` }} aria-hidden="true">
                <span>
                  {dayLabel(day)} · {m.show(m.now[day])}
                </span>
                {compare ? (
                  <span>
                    {dayLabel(day - DAYS)} · {m.show(m.before[day])}
                  </span>
                ) : null}
              </p>
            </>
          ) : null}
          {/* The whole plot is one slider, a step a day: a press or a drag picks a day, and so do the arrow keys. */}
          <Slider
            className="ad-an-slide"
            thumbAlignment="center"
            min={1}
            max={DAYS}
            step={1}
            value={[(day ?? LAST) + 1]}
            onValueChange={(v) => setDay((Array.isArray(v) ? v[0] : v) - 1)}
            aria-labelledby={labelId}
          />
          <span id={labelId} className="sr-only">
            Day of the last {DAYS}
          </span>
        </div>
        <div className="ad-an-axis" aria-hidden="true">
          {TICKS.map((d) => (
            <span key={d} style={{ left: `${at(d)}%` }}>
              {dayLabel(d)}
            </span>
          ))}
        </div>
      </div>

      {/* The picked day, said aloud; and the same numbers as a table. A table ignores the 1px box that hides it, so a div wears it. */}
      <p className="sr-only" role="status">
        {day != null ? named(day) : ""}
      </p>
      <div className="sr-only">
        <table>
          <caption>{m.title}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">{RANGE_LABEL}</th>
              <th scope="col">{BEFORE_LABEL}</th>
            </tr>
          </thead>
          <tbody>
            {m.now.map((v, d) => (
              <tr key={d}>
                <th scope="row">{dayLabel(d)}</th>
                <td>{m.show(v)}</td>
                <td>{m.show(m.before[d])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/* What sold ---------------------------------------------------------------------------------- */

function TopProducts() {
  const { href } = useAdmin()
  return (
    <Card title="Top products" side="By sales">
      <ol className="ad-an-prods">
        {TOP.map((s, i) => (
          <li key={s.product.id} className="ad-in-row" style={vars({ "--i": i })}>
            <Shot photo={s.product.photo} className="ad-thumb" />
            <span className="grid min-w-0 leading-snug">
              <Link href={href("product", { id: s.product.id })} className="ad-link w-fit max-w-full truncate">
                {s.product.name}
              </Link>
              <span className="truncate text-[13px] text-muted-foreground">
                {s.sold} sold · {share(s.revenue, TOTALS.sales)} of sales
              </span>
            </span>
            <span className="font-semibold tabular-nums">{money(s.revenue)}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

/* Styles for this screen only. The shared ones (cards, the fine marks, what moves) are in styles.ts. */
const CSS = `
.ad-an-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
@container ad (width >= 880px) {
  .ad-an-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ad-an-grid-wide {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  }
}

/* ---- the figure over the chart, and what the two lines are ---- */

.ad-an-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px 20px;
  padding: 16px 16px 0;
}
.ad-an-total {
  font-size: clamp(30px, 3.2vw, 42px);
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1.05;
}
.ad-an-top .ad-fig-change {
  padding-bottom: 0;
  font-size: 13.5px;
}
.ad-an-keys {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.ad-an-keys span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}
.ad-an-keys i {
  width: 18px;
  height: 0;
  border-top: 2px solid var(--ad-solid);
}
.ad-an-keys i[data-kind="before"] {
  border-top: 2px dashed color-mix(in oklab, var(--foreground) 42%, transparent);
}

/* ---- the chart: a scale, the plot, the days under it ---- */

.ad-an-chart {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0 10px;
  padding: 52px 18px 12px 14px;
}
.ad-an-scale {
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
  height: clamp(170px, 26svh, 260px);
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  text-align: right;
}
.ad-an-scale span:first-child {
  translate: 0 50%;
}
.ad-an-scale span:last-child {
  translate: 0 -50%;
}
.ad-an-plot {
  position: relative;
  height: clamp(170px, 26svh, 260px);
  border-radius: 3px;
  background:
    linear-gradient(var(--border), var(--border)) 0 0 / 100% 1px no-repeat,
    linear-gradient(var(--border), var(--border)) 0 50% / 100% 1px no-repeat,
    linear-gradient(var(--border), var(--border)) 0 100% / 100% 1px no-repeat;
}
.ad-an-plot:has(:focus-visible) {
  outline: 2px solid var(--ring);
  outline-offset: 5px;
}
.ad-an-plot svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.ad-an-plot path {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.ad-an-area.ad-an-area {
  fill: color-mix(in oklab, var(--ad-solid) 9%, transparent);
  stroke: none;
}
.ad-an-line {
  stroke: var(--ad-solid);
  stroke-width: 2.25;
}
.ad-an-before {
  stroke: color-mix(in oklab, var(--foreground) 42%, transparent);
  stroke-dasharray: 2 5;
  stroke-width: 1.5;
}
.ad-an-rule {
  position: absolute;
  top: -6px;
  bottom: 0;
  width: 1px;
  background: color-mix(in oklab, var(--foreground) 34%, transparent);
  pointer-events: none;
}
.ad-an-dot {
  position: absolute;
  width: 11px;
  height: 11px;
  border: 2.5px solid var(--card);
  border-radius: 50%;
  background: var(--ad-solid);
  box-shadow: 0 0 0 1px var(--ad-solid);
  pointer-events: none;
  translate: -50% -50%;
}
.ad-an-dot[data-kind="before"] {
  width: 9px;
  height: 9px;
  border-width: 2px;
  background: var(--muted-foreground);
  box-shadow: none;
}
/* The day the pointer is on, named in a small panel over the plot. */
.ad-an-tip {
  position: absolute;
  bottom: calc(100% + 10px);
  z-index: 3;
  display: grid;
  gap: 1px;
  padding: 5px 10px;
  border: 1px solid var(--border);
  border-radius: calc(var(--radius) - 1px);
  background: var(--popover);
  color: var(--popover-foreground);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
  box-shadow: 0 8px 20px -12px rgb(0 0 0 / 0.4);
  pointer-events: none;
  translate: -50% 0;
}
.ad-an-tip span + span {
  color: var(--muted-foreground);
  font-weight: 500;
}
.ad-an-tip[data-side="left"] {
  translate: -14px 0;
}
.ad-an-tip[data-side="right"] {
  translate: calc(-100% + 14px) 0;
}
.dc-brutal .ad-an-tip {
  border: 1.5px solid var(--dc-ink);
  box-shadow: 3px 3px 0 var(--dc-ink);
}
/* The slider lies over the whole plot and shows nothing of its own: the rule and the dots are its thumb. */
.ad-an-slide.ad-an-slide {
  position: absolute;
  inset: 0;
  width: auto;
  height: 100%;
}
.ad-an-slide > div {
  height: 100%;
  cursor: crosshair;
  touch-action: pan-y;
}
.ad-an-slide [data-slot="slider-track"] {
  height: 100%;
  border-radius: 0;
  background: transparent;
}
.ad-an-slide [data-slot="slider-range"],
.ad-an-slide [data-slot="slider-thumb"] {
  opacity: 0;
}
.ad-an-axis {
  position: relative;
  grid-column: 2;
  height: 24px;
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.ad-an-axis span {
  position: absolute;
  top: 9px;
  white-space: nowrap;
  translate: -50% 0;
}
.ad-an-axis span:first-child {
  translate: 0 0;
}

/* ---- a share of the sales: the name and the sum, a row of fine marks, a line under it ---- */

.ad-an-shares {
  display: grid;
  gap: 14px;
  padding: 16px 14px 16px;
}
.ad-an-shares li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 5px 12px;
}
.ad-an-share-name {
  overflow: hidden;
  font-weight: 550;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-an-share-sum {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}
.ad-an-shares .ad-hbar,
.ad-an-share-note {
  grid-column: 1 / -1;
}
.ad-an-share-note {
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

/* ---- the week: seven bars in the same fine marks, the best day solid ---- */

.ad-an-week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: clamp(4px, 1.2cqi, 12px);
  padding: 20px 14px 16px;
}
.ad-an-week li {
  display: grid;
  justify-items: center;
  min-width: 0;
  text-align: center;
}
.ad-an-week-plot {
  display: grid;
  width: 100%;
  max-width: 46px;
  height: clamp(120px, 17svh, 168px);
  margin-bottom: 8px;
}
.ad-an-week-day {
  font-size: 13px;
  font-weight: 550;
}
.ad-an-week-sum {
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.ad-an-week li[data-top] .ad-an-week-sum {
  color: var(--foreground);
  font-weight: 600;
}

.ad-an-prods {
  display: grid;
}
.ad-an-prods li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  min-height: 54px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--border);
}
.ad-an-prods li:last-child {
  border-bottom: 0;
}
.ad-an-prods li:hover .ad-shot img {
  scale: 1.1;
}

@keyframes ad-an-wipe {
  from {
    clip-path: inset(-10% 100% -10% 0);
  }
  to {
    clip-path: inset(-10% 0 -10% 0);
  }
}
@keyframes ad-an-fade {
  from {
    opacity: 0;
  }
}
@keyframes ad-an-pop {
  from {
    opacity: 0;
    scale: 0.4;
  }
}
@media (prefers-reduced-motion: no-preference) {
  /* The lines are drawn from the first day to the last. */
  .ad-an-plot svg {
    animation: ad-an-wipe 0.9s var(--ad-ease) 0.12s backwards;
  }
  .ad-an-before {
    animation: ad-an-fade 0.4s ease-out backwards;
  }
  .ad-an-dot {
    animation: ad-an-pop 0.18s var(--ad-ease);
  }
}

/* A narrow panel: fewer days under the chart, and a little less air. */
@container ad (width < 760px) {
  .ad-an-chart {
    padding: 52px 14px 10px 10px;
  }
  .ad-an-scale,
  .ad-an-plot {
    height: 180px;
  }
  .ad-an-axis span:nth-child(even) {
    display: none;
  }
  .ad-an-week-sum {
    font-size: 11px;
  }
}
`
