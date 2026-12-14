"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { type ChangeDetails, createChange, createRovingFocus, css, definePrimitive, type SlotName, type StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/core/sparkline-core.ts ----
/* ---------------------------------------------------------------- types */

type SparklineType = "line" | "area" | "bar"
type SparklineCurve = "smooth" | "linear"
type SparklineTrend = "up" | "down" | "flat"
/** Whether the trend is good news: `positive`, `negative`, or `neutral` when it is flat. */
type SparklineTone = "positive" | "negative" | "neutral"
type SparklineValueFormatter = (value: number) => string

type ActiveReason = "item-hover" | "item-press" | "list-navigation" | "focus-in" | "focus-out" | "escape-key" | "pointer-leave"

type SparklineOptions = {
  /** The numbers, oldest first. */
  data?: number[]
  /** A name for each point, like "Nov 12", for the readout and the point names. */
  labels?: string[]
  /** `line` (the default), `area` or `bar`. */
  type?: SparklineType
  /** `smooth` (the default, never overshooting a point) or `linear`. */
  curve?: SparklineCurve
  /** What it measures, like "Revenue". Starts the accessible summary. */
  label?: string
  /** The span it covers, like "last 14 days". Goes in the accessible summary. */
  period?: string
  /** Formats a value for the readout and the point names. */
  formatValue?: SparklineValueFormatter
  /** A fall is good news (refunds, churn, response time): the tone turns round. */
  downIsGood?: boolean
  /** A change smaller than this share of the first value counts as flat. Defaults to 0.01 (1%). */
  flatThreshold?: number
  /** A value to draw a dashed line at: a target, a budget, last period's average. */
  reference?: number | null
  /** Marks the highest and the lowest point. */
  extremes?: boolean
  /** Keeps zero in the value range. Defaults to true for bars, false for lines and areas. */
  includeZero?: boolean
  /** The point (index) under the pointer or the keyboard, controlled. `null` for none. */
  activeIndex?: number | null
  defaultActiveIndex?: number | null
  onActiveIndexChange?: (index: number | null, details: ChangeDetails<ActiveReason>) => void
}

type Inputs = {
  values: number[]
  labels: string[]
  type: SparklineType
  curve: SparklineCurve
  label: string
  period: string
  formatValue: SparklineValueFormatter
  downIsGood: boolean
  flatThreshold: number
  reference: number | null
  extremes: boolean
  includeZero: boolean
}

type Point = { x: number; y: number }
type SparklineBar = { index: number; x: number; w: number; y: number; h: number; negative: boolean }

type SparklineLayout = {
  points: Point[]
  line: string
  area: string
  bars: SparklineBar[]
  /** The baseline (bars and areas grow from it), in percent from the top. */
  base: number
  /** The reference line, in percent from the top, or null. */
  referenceY: number | null
  minIndex: number
  maxIndex: number
  /** Each point's band across the plot, in percent: where the pointer picks it. */
  bands: { start: number; size: number }[]
}

type SparklineState = Inputs & {
  activeIndex: number | null
  /** The point that was active last: the readout fades out where it was. */
  lastIndex: number | null
  focused: string | null
  trend: SparklineTrend
  /** The change from the first point to the last, as a share of the first: 0.12 is up 12%. */
  change: number
  tone: SparklineTone
  /** "Revenue, last 14 days, up 12%". */
  summary: string
  layout: SparklineLayout
}

/* ---------------------------------------------------------------- defaults */

const groupFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const defaultFormat: SparklineValueFormatter = (value) => groupFormat.format(value)
const emptyNumbers: number[] = []
const emptyLabels: string[] = []

const round = (value: number) => Math.round(value * 100) / 100
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const finite = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0)

function inputsOf(options: SparklineOptions): Inputs {
  const type = options.type ?? "line"
  return {
    values: options.data ? options.data.map(finite) : emptyNumbers,
    labels: options.labels ?? emptyLabels,
    type,
    curve: options.curve ?? "smooth",
    label: options.label ?? "",
    period: options.period ?? "",
    formatValue: options.formatValue ?? defaultFormat,
    downIsGood: options.downIsGood ?? false,
    flatThreshold: clamp(options.flatThreshold ?? 0.01, 0, 1),
    reference: typeof options.reference === "number" && Number.isFinite(options.reference) ? options.reference : null,
    extremes: options.extremes ?? false,
    includeZero: options.includeZero ?? type === "bar",
  }
}

/* ---------------------------------------------------------------- math */

/** The number of cubic segments every path is built from, so any two paths tween. */
const SEGMENTS = 96

type Cubic = [Point, Point, Point, Point]

/* Monotone tangents (Fritsch–Carlson, as d3's curveMonotoneX), so a value never looks higher than it was. */
function tangents(points: Point[]) {
  const n = points.length
  const t = new Array<number>(n).fill(0)
  if (n < 2) return t
  const slope = (a: Point, b: Point) => (b.y - a.y) / (b.x - a.x || 1)
  for (let i = 1; i < n - 1; i++) {
    const s0 = slope(points[i - 1], points[i])
    const s1 = slope(points[i], points[i + 1])
    const h0 = points[i].x - points[i - 1].x
    const h1 = points[i + 1].x - points[i].x
    const p = (s0 * h1 + s1 * h0) / (h0 + h1 || 1)
    t[i] = (Math.sign(s0) + Math.sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0
  }
  const end = (a: Point, b: Point, inner: number) => {
    const h = b.x - a.x
    return h ? ((3 * (b.y - a.y)) / h - inner) / 2 : inner
  }
  t[0] = n > 2 ? end(points[0], points[1], t[1]) : slope(points[0], points[1])
  t[n - 1] = n > 2 ? end(points[n - 1], points[n - 2], t[n - 2]) : t[0]
  return t
}

function cubicsOf(points: Point[], curve: SparklineCurve): Cubic[] {
  const t = curve === "smooth" ? tangents(points) : []
  const out: Cubic[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    const dx = (b.x - a.x) / 3
    out.push(
      curve === "smooth"
        ? [a, { x: a.x + dx, y: a.y + dx * t[i] }, { x: b.x - dx, y: b.y - dx * t[i + 1] }, b]
        : [a, { x: a.x + dx, y: a.y + (b.y - a.y) / 3 }, { x: b.x - dx, y: b.y - (b.y - a.y) / 3 }, b],
    )
  }
  return out
}

const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

/** Splits a cubic at `t` into two that draw exactly the same curve (de Casteljau). */
function split([p0, p1, p2, p3]: Cubic, t: number): [Cubic, Cubic] {
  const a = lerp(p0, p1, t)
  const b = lerp(p1, p2, t)
  const c = lerp(p2, p3, t)
  const d = lerp(a, b, t)
  const e = lerp(b, c, t)
  const f = lerp(d, e, t)
  return [
    [p0, a, d, f],
    [f, e, c, p3],
  ]
}

/** The same curve as `cubics`, cut into exactly `count` segments when it has no more than that. */
function resample(cubics: Cubic[], count: number): Cubic[] {
  if (!cubics.length || cubics.length >= count) return cubics
  const each = Math.floor(count / cubics.length)
  const extra = count % cubics.length
  const out: Cubic[] = []
  cubics.forEach((cubic, i) => {
    let rest = cubic
    for (let k = i < extra ? each + 1 : each; k > 1; k--) {
      const [head, tail] = split(rest, 1 / k)
      out.push(head)
      rest = tail
    }
    out.push(rest)
  })
  return out
}

const pt = (p: Point) => `${round(p.x)},${round(p.y)}`

/** The line through the points as an SVG path of `M` and 96 `C`s (more when there are more points). */
function sparklinePath(points: Point[], curve: SparklineCurve) {
  if (!points.length) return ""
  const through = points.length === 1 ? [{ x: 0, y: points[0].y }, { x: 100, y: points[0].y }] : points
  const cubics = resample(cubicsOf(through, curve), SEGMENTS)
  return `M${pt(cubics[0][0])}` + cubics.map((c) => `C${pt(c[1])},${pt(c[2])},${pt(c[3])}`).join("")
}

/** The change from the first value to the last, as a share of the first, and what it means. */
function trendOf(values: number[], flatThreshold: number, downIsGood: boolean) {
  const first = values[0] ?? 0
  const last = values.at(-1) ?? 0
  const change = values.length < 2 ? 0 : first !== 0 ? (last - first) / Math.abs(first) : last === 0 ? 0 : Math.sign(last)
  const trend: SparklineTrend = Math.abs(change) <= flatThreshold ? "flat" : change > 0 ? "up" : "down"
  const tone: SparklineTone = trend === "flat" ? "neutral" : (trend === "up") !== downIsGood ? "positive" : "negative"
  return { change, trend, tone }
}

/** "12%", or "4.2%" under ten. */
function percent(share: number) {
  const value = Math.abs(share) * 100
  return `${value < 10 ? Math.round(value * 10) / 10 : Math.round(value)}%`
}

function summaryOf(input: Inputs, trend: SparklineTrend, change: number) {
  const words = trend === "flat" ? "flat" : `${trend} ${percent(change)}`
  return [input.label || "Trend", input.period, input.values.length ? words : "no data"].filter(Boolean).join(", ")
}

function sparklineLayout(input: Inputs): SparklineLayout {
  const { values, type } = input
  const n = values.length
  const empty: SparklineLayout = { points: [], line: "", area: "", bars: [], base: 100, referenceY: null, minIndex: -1, maxIndex: -1, bands: [] }
  if (!n) return empty

  let lo = Math.min(...values)
  let hi = Math.max(...values)
  if (input.reference !== null) {
    lo = Math.min(lo, input.reference)
    hi = Math.max(hi, input.reference)
  }
  if (input.includeZero) {
    lo = Math.min(lo, 0)
    hi = Math.max(hi, 0)
  }
  if (hi === lo) {
    hi += 1
    lo -= 1
  }
  /* A line keeps some air under its lowest point, so it never runs along the floor. */
  if (type !== "bar" && !input.includeZero) lo -= (hi - lo) * 0.18
  /* y in percent from the top. */
  const y = (value: number) => round(100 - ((value - lo) / (hi - lo)) * 100)
  const base = input.includeZero ? y(0) : 100

  let minIndex = 0
  let maxIndex = 0
  values.forEach((v, i) => {
    if (v < values[minIndex]) minIndex = i
    if (v > values[maxIndex]) maxIndex = i
  })

  if (type === "bar") {
    const size = 100 / n
    const gap = n > 1 ? 0.3 : 0
    const bars = values.map((v, i) => {
      const top = Math.min(y(v), base)
      const bottom = Math.max(y(v), base)
      return { index: i, x: round(i * size + (size * gap) / 2), w: round(size * (1 - gap)), y: round(100 - bottom), h: round(bottom - top), negative: v < 0 }
    })
    const points = values.map((v, i) => ({ x: round((i + 0.5) * size), y: y(v) }))
    return { ...empty, points, bars, base, referenceY: input.reference === null ? null : y(input.reference), minIndex, maxIndex, bands: values.map((_, i) => ({ start: round(i * size), size: round(size) })) }
  }

  const points = values.map((v, i) => ({ x: n > 1 ? round((i / (n - 1)) * 100) : 100, y: y(v) }))
  const line = sparklinePath(points, input.curve)
  const area = line ? `${line}L100,${base}L0,${base}Z` : ""
  const step = n > 1 ? 100 / (n - 1) : 100
  const bands = points.map((p) => ({ start: round(clamp(p.x - step / 2, 0, 100)), size: round(Math.min(100, p.x + step / 2) - clamp(p.x - step / 2, 0, 100)) }))
  return { points, line, area, bars: [], base, referenceY: input.reference === null ? null : y(input.reference), minIndex, maxIndex, bands }
}

function derived(input: Inputs) {
  const { change, trend, tone } = trendOf(input.values, input.flatThreshold, input.downIsGood)
  return { change: Number(change.toFixed(4)), trend, tone, summary: summaryOf(input, trend, change), layout: sparklineLayout(input) }
}

/* ---------------------------------------------------------------- the primitive */

const keyOf = (index: number) => String(index)

const sparkline = definePrimitive({
  name: "sparkline",
  options: {
    data: "list",
    labels: "list",
    type: "string",
    curve: "string",
    label: "string",
    period: "string",
    formatValue: "value",
    downIsGood: "boolean",
    flatThreshold: "number",
    reference: "value",
    extremes: "boolean",
    includeZero: "boolean",
    activeIndex: "value",
    defaultActiveIndex: "value",
    onActiveIndexChange: "callback",
  },
  /* The values, trend, change and summary are read-only: an agent can read them, not set them. */
  controlled: ["activeIndex", "values", "trend", "change", "summary"],
  state: (options: SparklineOptions): SparklineState => {
    const inputs = inputsOf(options)
    const activeIndex = options.activeIndex ?? options.defaultActiveIndex ?? null
    return { ...inputs, ...derived(inputs), activeIndex, lastIndex: activeIndex, focused: null }
  },
  sync: (options) => ({
    ...inputsOf(options),
    ...(options.activeIndex === undefined ? {} : { activeIndex: options.activeIndex }),
  }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    const inputKeys = ["values", "labels", "type", "curve", "label", "period", "downIsGood", "flatThreshold", "reference", "extremes", "includeZero"] as const
    const same = (a: unknown, b: unknown) =>
      a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]))
    let from = store.get()
    context.onDestroy(
      store.subscribe(() => {
        const now = store.get()
        if (now.activeIndex !== null && now.activeIndex !== now.lastIndex) store.set({ lastIndex: now.activeIndex })
        if (inputKeys.every((key) => same(now[key], from[key]))) return
        const next = derived(now)
        from = { ...now, ...next }
        store.set(next)
        const count = now.values.length
        if (now.activeIndex !== null && now.activeIndex >= count) store.set({ activeIndex: null })
        if (now.lastIndex !== null && now.lastIndex >= count) store.set({ lastIndex: null })
      }),
    )

    const roving = createRovingFocus<SparklineState, { value: string }>(context, {
      slot: "point",
      key: "focused",
      orientation: () => "horizontal",
      preferred: (item) => {
        const { activeIndex } = store.get()
        return activeIndex !== null && keyOf(activeIndex) === item.key
      },
    })

    const setActive = (index: number | null, reason: ActiveReason, event?: Event) => {
      const next = index === null || index < 0 || index >= store.get().values.length ? null : index
      if (store.get().activeIndex === next) return false
      return change("activeIndex", next, { reason, event })
    }
    let navigating = false

    return {
      roving,
      /** Shows the value of a point, by index, as if it were hovered. `null` lets go. */
      selectIndex: (index: number | null) => setActive(index, "item-press"),
      /** Shows the last point's value. */
      selectLast: () => setActive(store.get().values.length - 1, "item-press"),
      /** Lets go of the shown point. */
      clearActive: () => setActive(null, "item-press"),
      pointer(event: PointerEvent, el: HTMLElement) {
        const rect = el.getBoundingClientRect()
        const { values, type } = store.get()
        const n = values.length
        if (!n || rect.width <= 0) return
        const at = clamp((event.clientX - rect.left) / rect.width, 0, 1)
        const index = type === "bar" ? Math.min(n - 1, Math.floor(at * n)) : Math.round(at * (n - 1))
        setActive(index, "item-hover", event)
      },
      leave: (event: PointerEvent) => setActive(null, "pointer-leave", event),
      keydown(event: KeyboardEvent, el: HTMLElement) {
        if (event.key === "Escape") {
          if (store.get().activeIndex !== null) {
            event.preventDefault()
            setActive(null, "escape-key", event)
          }
          return
        }
        navigating = true
        const moved = roving.keydown(event, el)
        navigating = false
        if (moved) setActive(Number(moved.key), "list-navigation", event)
      },
      focusPoint(key: string, event: FocusEvent) {
        if (!navigating) setActive(Number(key), "focus-in", event)
      },
      pressPoint: (key: string, event?: Event) => setActive(Number(key), "item-press", event),
      blurPoints: (event: FocusEvent) => setActive(null, "focus-out", event),
    }
  },
  slots: (slot) => {
    const shownIndex = (state: SparklineState) => state.activeIndex ?? state.lastIndex
    const pointName = (state: SparklineState, index: number) => {
      const value = state.values[index]
      if (value === undefined) return ""
      const name = state.labels[index] ?? `Point ${index + 1} of ${state.values.length}`
      return `${name}: ${state.formatValue(value)}`
    }
    const pointStyle = (point: Point | undefined) => (point ? css({ "--sparkline-x": point.x, "--sparkline-y": point.y }) : undefined)

    return {
      /* A figure named by its summary, unless you name it yourself with `aria-label`. */
      root: slot<{}, { type: SparklineType; trend: SparklineTrend; tone: SparklineTone; change: number; summary: string; active: boolean; empty: boolean }>({
        role: "figure",
        state: (state) => ({
          type: state.type,
          trend: state.trend,
          tone: state.tone,
          change: state.change,
          summary: state.summary,
          active: state.activeIndex !== null,
          empty: state.values.length === 0,
        }),
        attrs: (state) => ({
          "aria-label": state.summary,
          "data-type": state.type,
          "data-trend": state.trend,
          "data-tone": state.tone,
          "data-active": state.activeIndex !== null ? "" : undefined,
          "data-empty": state.values.length ? undefined : "",
        }),
      }),

      /* The marks' box. It hears the pointer: the point under it shows its value. */
      plot: slot<{}, { type: SparklineType; count: number }>({
        state: (state) => ({ type: state.type, count: state.values.length }),
        attrs: (state) => ({ "data-type": state.type }),
        on: {
          pointermove: (event, { el, api }) => {
            if (el) api.pointer(event as PointerEvent, el)
          },
          pointerleave: (event, { api }) => api.leave(event as PointerEvent),
        },
      }),

      /* The drawing surface for the line and area: a 0–100 box stretched to the plot. */
      svg: slot({
        present: (state) => state.type !== "bar",
        attrs: () => ({ "aria-hidden": "true", viewBox: "0 0 100 100", preserveAspectRatio: "none", focusable: "false" }),
      }),
      line: slot({
        present: (state) => state.type !== "bar",
        attrs: (state) => ({ d: state.layout.line, style: css({ "--sparkline-path": `path('${state.layout.line}')` }) }),
      }),
      /* The fill under the line. Give it a `fill` (a gradient's url) of your own. */
      area: slot({
        present: (state) => state.type === "area",
        attrs: (state) => ({ d: state.layout.area, style: css({ "--sparkline-path": `path('${state.layout.area}')` }) }),
      }),
      /* One bar, keyed by its index. */
      bar: slot<{ value: string }>({
        props: { value: "string" },
        attrs: (state, part) => {
          const bar = state.layout.bars[Number(part.key)]
          if (!bar) return { "data-hidden": "" }
          const active = state.activeIndex
          return {
            "data-index": part.key,
            "data-active": active === bar.index ? "" : undefined,
            "data-last": bar.index === state.values.length - 1 ? "" : undefined,
            "data-negative": bar.negative ? "" : undefined,
            "data-dim": active !== null && active !== bar.index ? "" : undefined,
            style: css({ "--sparkline-x": bar.x, "--sparkline-w": bar.w, "--sparkline-y": bar.y, "--sparkline-h": bar.h, "--sparkline-i": bar.index }),
          }
        },
      }),
      /* The dashed line at `reference`. */
      reference: slot({
        present: (state) => state.layout.referenceY !== null,
        attrs: (state) => ({ "aria-hidden": "true", style: css({ "--sparkline-y": state.layout.referenceY ?? 0 }) }),
      }),
      /* The highest ("max") and lowest ("min") point, shown by `extremes`. */
      extreme: slot<{ value: string }>({
        props: { value: "string" },
        present: (state) => state.extremes && state.values.length > 1,
        attrs: (state, part) => {
          const index = part.key === "max" ? state.layout.maxIndex : state.layout.minIndex
          return { "aria-hidden": "true", "data-kind": part.key, style: pointStyle(state.layout.points[index]) }
        },
      }),
      /* The last point's mark. */
      end: slot({
        present: (state) => state.values.length > 0,
        attrs: (state) => ({ "aria-hidden": "true", "data-type": state.type, style: pointStyle(state.layout.points.at(-1)) }),
      }),
      /* The hairline at the point being read. */
      cursor: slot({
        attrs: (state) => {
          const index = shownIndex(state)
          return { "aria-hidden": "true", "data-open": state.activeIndex !== null ? "" : undefined, style: pointStyle(index === null ? undefined : state.layout.points[index]) }
        },
      }),
      /* The dot that rides to the point being read. */
      marker: slot({
        present: (state) => state.type !== "bar",
        attrs: (state) => {
          const index = shownIndex(state)
          return { "aria-hidden": "true", "data-open": state.activeIndex !== null ? "" : undefined, style: pointStyle(index === null ? undefined : state.layout.points[index]) }
        },
      }),
      /* The value under the pointer. Words for the eye; the points carry them for screen readers. */
      readout: slot<{}, { open: boolean; label: string; text: string; value: number | null }>({
        state: (state) => {
          const index = shownIndex(state)
          const value = index === null ? undefined : state.values[index]
          return {
            open: state.activeIndex !== null,
            label: index === null ? "" : (state.labels[index] ?? ""),
            text: value === undefined ? "" : state.formatValue(value),
            value: value ?? null,
          }
        },
        attrs: (state) => {
          const index = shownIndex(state)
          const point = index === null ? undefined : state.layout.points[index]
          return {
            "aria-hidden": "true",
            "data-open": state.activeIndex !== null ? "" : undefined,
            "data-side": point && point.x > 70 ? "left" : point && point.x < 30 ? "right" : "center",
            style: pointStyle(point),
          }
        },
      }),

      /* The points, one tab stop with arrow keys between them, each named with its value. */
      points: slot<{}, { keys: string[] }>({
        role: "listbox",
        keys: { none: "Each point moves focus with the arrow keys itself, through roving focus." },
        state: (state) => ({ keys: state.values.map((_, i) => keyOf(i)) }),
        attrs: (state) => ({ "aria-label": state.summary, "aria-orientation": "horizontal" }),
        on: {
          focusout: (event, { el, api }) => {
            const next = (event as FocusEvent).relatedTarget as Node | null
            if (el && (!next || !el.contains(next))) api.blurPoints(event as FocusEvent)
          },
        },
      }),
      point: slot<{ value: string }, { active: boolean; index: number }>({
        role: "option",
        focus: "roving",
        props: { value: "string" },
        state: (state, part) => ({ active: Number(part.key) === state.activeIndex, index: Number(part.key) }),
        attrs: (state, part) => {
          const index = Number(part.key)
          const band = state.layout.bands[index]
          return {
            "aria-selected": String(index === state.activeIndex),
            "aria-label": pointName(state, index),
            tabindex: part.api.roving.tabIndex(state, part),
            "data-index": part.key,
            "data-active": index === state.activeIndex ? "" : undefined,
            style: band ? css({ "--sparkline-x": band.start, "--sparkline-w": band.size }) : undefined,
          }
        },
        press: ({ api, key }, event) => api.pressPoint(key, event),
        on: {
          keydown: (event, { el, api }) => {
            if (el) api.keydown(event as KeyboardEvent, el)
          },
          focus: (event, { key, api }) => api.focusPoint(key, event as FocusEvent),
        },
        bind: (el, part) => part.api.roving.bind(el, part),
      }),
    }
  },
  agent: { actions: ["selectIndex", "selectLast", "clearActive"] },
})

export { percent, sparkline, sparklineLayout, SparklineBar, SparklineCurve, SparklineLayout, SparklineOptions, sparklinePath, SparklineState, SparklineTone, SparklineTrend, SparklineType, SparklineValueFormatter, trendOf }
// ---- inlined from registry/components/keyframery/primitives/sparkline.tsx ----
type SparklinePart<Slot extends SlotName<typeof sparkline>, Tag extends keyof React.JSX.IntrinsicElements = "div"> = PartProps<Tag, StateOf<typeof sparkline, Slot>>

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClassPrimitivesSparkline<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* ---------------------------------------------------------------- Roll */

/* Roll: every digit is a column of 0 to 9 that slides to its value on a spring. Positions are keyed
   from the right, so a new leading digit is added instead of everything shifting. */
function Roll({ text, className }: { text: string; className?: string }) {
  const chars = text.split("")
  return (
    <>
      <span className="sr-only">{text}</span>
      <span data-roll="" aria-hidden className={cn("inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums", className)}>
        {chars.map((c, i) => {
          const key = chars.length - i
          return /\d/.test(c) ? (
            <span
              key={key}
              style={{ "--d": Number(c) } as React.CSSProperties}
              className="flex flex-col transition-[translate] duration-[calc(480ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[1lh]">
                  {d}
                </span>
              ))}
            </span>
          ) : (
            <span key={key}>{c}</span>
          )
        })}
      </span>
    </>
  )
}

/* ---------------------------------------------------------------- root */

type SparklinePropsPrimitivesSparkline = SparklineOptions & Omit<SparklinePart<"root">, keyof SparklineOptions>

/** The sparkline. With no children it draws the plot with its marks, the last point and the
    readout. Name it with `label` and `period` (it reads "Revenue, last 14 days, up 12%"), or
    with your own `aria-label`. */
function SparklinePrimitivesSparkline({
  data,
  labels,
  type,
  curve,
  label,
  period,
  formatValue,
  downIsGood,
  flatThreshold,
  reference,
  extremes,
  includeZero,
  activeIndex,
  defaultActiveIndex,
  onActiveIndexChange,
  className,
  children,
  ...props
}: SparklinePropsPrimitivesSparkline) {
  const handle = usePrimitive(sparkline, {
    data,
    labels,
    type,
    curve,
    label,
    period,
    formatValue,
    downIsGood,
    flatThreshold,
    reference,
    extremes,
    includeZero,
    activeIndex,
    defaultActiveIndex,
    onActiveIndexChange,
  })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline("group/sparkline relative isolate block min-w-0", className),
      children: children ?? <SparklinePlotPrimitivesSparkline />,
    },
    "div",
  )
}

/* ---------------------------------------------------------------- plot */

/** The marks' box, inset by `--sparkline-inset` (default 4px) so the dots at the ends stay inside.
    With no children: the reference line, the marks, the extremes, the cursor, the last point and
    the readout. The points (the keyboard layer) are always added. */
function SparklinePlotPrimitivesSparkline({ className, children, ...props }: SparklinePart<"plot">) {
  return usePart(
    sparkline,
    "plot",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline("absolute inset-[var(--sparkline-inset,4px)] touch-pan-y", className),
      children: (state) => (
        <>
          {typeof children === "function"
            ? children(state)
            : (children ?? (
                <>
                  <SparklineReference />
                  <SparklineCursor />
                  {state.type === "bar" ? <SparklineBars count={state.count} /> : <SparklineSvg />}
                  <SparklineExtreme value="max" />
                  <SparklineExtreme value="min" />
                  <SparklineMarker />
                  <SparklineEnd />
                  <SparklineReadout />
                </>
              ))}
          <SparklinePoints />
        </>
      ),
    },
    "div",
  )
}

/* ---------------------------------------------------------------- line and area */

/* The line draws itself from the left; it tweens to new values on a spring. The draw scales with
   --kf-flourish; the tween stays. */
const lineMotion = cn(
  "fill-none [d:var(--sparkline-path)] [vector-effect:non-scaling-stroke]",
  "[clip-path:inset(-50%_-6%_-50%_-6%)] starting:[clip-path:inset(-50%_106%_-50%_-6%)]",
  `[transition:d_calc(720ms*var(--kf-speed,1))_var(--ease-spring),clip-path_calc(900ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]`,
  "motion-reduce:transition-none",
)

/** The SVG with the area's gradient, the area and the line. */
function SparklineSvg({ className, children, ...props }: SparklinePart<"svg", "svg">) {
  const id = React.useId().replace(/[^\w-]/g, "")
  return usePart(
    sparkline,
    "svg",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline("pointer-events-none absolute inset-0 size-full overflow-visible", className),
      children: children ?? (
        <>
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--sparkline-tone,currentColor)", stopOpacity: "var(--sparkline-fill-top,0.24)" }} />
              <stop offset="1" style={{ stopColor: "var(--sparkline-tone,currentColor)", stopOpacity: "var(--sparkline-fill-bottom,0)" }} />
            </linearGradient>
          </defs>
          <SparklineArea fill={`url(#${id}-fill)`} />
          <SparklineLine />
        </>
      ),
    },
    "svg",
  )
}

/** The line. */
function SparklineLine({ className, ...props }: SparklinePart<"line", "path">) {
  return usePart(sparkline, "line", {}, { ...props, className: withClassPrimitivesSparkline(lineMotion, className) }, "path")
}

/** The fill under the line, for `type="area"`. Give it `fill`, as `SparklineSvg` does with a gradient. */
function SparklineArea({ className, ...props }: SparklinePart<"area", "path">) {
  return usePart(sparkline, "area", {}, { ...props, className: withClassPrimitivesSparkline(lineMotion.replace("fill-none ", ""), className) }, "path")
}

/* ---------------------------------------------------------------- bars */

/* Bars grow from the baseline one after another; the cascade takes about 520ms whatever the count.
   The growth on mount and the stagger scale with --kf-flourish; a new value still tweens. */
const barMotion = cn(
  "absolute left-[calc(var(--sparkline-x)*1%)] w-[calc(var(--sparkline-w)*1%)] bottom-[calc(var(--sparkline-y)*1%)] h-[calc(var(--sparkline-h)*1%)] starting:h-[calc(var(--sparkline-h)*1%*(1-var(--kf-flourish,1)))]",
  "data-negative:bottom-auto data-negative:top-[calc((100-var(--sparkline-y)-var(--sparkline-h))*1%)]",
  "data-dim:opacity-45",
  `transition-[left,width,bottom,top,height,opacity] duration-[calc(640ms*var(--kf-speed,1))] ease-spring`,
  `[transition-delay:calc(var(--sparkline-i,0)*calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))/var(--sparkline-n,1)),calc(var(--sparkline-i,0)*calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))/var(--sparkline-n,1)),0ms]`,
  "motion-reduce:transition-none",
)

/** The bars, for `type="bar"`. */
function SparklineBars({ count, className, ...props }: { count: number } & React.ComponentProps<"div">) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)} style={{ "--sparkline-n": Math.max(1, count) } as React.CSSProperties} {...props}>
      {Array.from({ length: count }, (_, i) => (
        <SparklineBarPrimitivesSparkline key={i} value={String(i)} />
      ))}
    </div>
  )
}

/** One bar, keyed by its index as a string. */
function SparklineBarPrimitivesSparkline({ value, className, ...props }: { value: string } & Omit<SparklinePart<"bar">, "value">) {
  return usePart(sparkline, "bar", { value }, { ...props, className: withClassPrimitivesSparkline(barMotion, className) }, "div")
}

/* ---------------------------------------------------------------- reference, extremes, end */

const pointBox = "absolute left-[calc(var(--sparkline-x)*1%)] top-[calc(var(--sparkline-y)*1%)] -translate-1/2"
const follow = `[transition:left_calc(720ms*var(--kf-speed,1))_var(--ease-spring),top_calc(720ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(360ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house)]`

/** The dashed line at `reference`. It glides when the value or the range changes. */
function SparklineReference({ className, ...props }: SparklinePart<"reference">) {
  return usePart(
    sparkline,
    "reference",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline(
        cn(
          "pointer-events-none absolute inset-x-0 top-[calc(var(--sparkline-y)*1%)] h-0 starting:opacity-[calc(1-var(--kf-flourish,1))]",
          `[transition:top_calc(720ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(400ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:transition-none`,
        ),
        className,
      ),
    },
    "div",
  )
}

/** A dot on the highest (`value="max"`) or lowest (`value="min"`) point, shown by `extremes`. */
function SparklineExtreme({ value, className, ...props }: { value: "max" | "min" } & Omit<SparklinePart<"extreme">, "value">) {
  return usePart(
    sparkline,
    "extreme",
    { value },
    {
      ...props,
      className: withClassPrimitivesSparkline(
        cn(
          pointBox,
          "pointer-events-none size-[var(--sparkline-dot,6px)] starting:scale-[calc(1-var(--kf-flourish,1))] starting:opacity-[calc(1-var(--kf-flourish,1))]",
          follow,
          `[transition-delay:0ms,0ms,calc(760ms*var(--kf-speed,1)*var(--kf-flourish,1)),calc(760ms*var(--kf-speed,1)*var(--kf-flourish,1))] motion-reduce:transition-none`,
        ),
        className,
      ),
    },
    "div",
  )
}

/** The last point. It pops in once the line has drawn up to it, and follows new data. On bars it
    marks nothing: the styled part colours the last bar instead. */
function SparklineEnd({ className, ...props }: SparklinePart<"end">) {
  return usePart(
    sparkline,
    "end",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline(
        cn(
          pointBox,
          "pointer-events-none size-[var(--sparkline-dot,6px)] starting:scale-[calc(1-var(--kf-flourish,1))] starting:opacity-[calc(1-var(--kf-flourish,1))] data-[type=bar]:hidden",
          "group-data-active/sparkline:scale-75 group-data-active/sparkline:opacity-50",
          follow,
          `[transition-delay:0ms,0ms,calc(820ms*var(--kf-speed,1)*var(--kf-flourish,1)),calc(820ms*var(--kf-speed,1)*var(--kf-flourish,1))] motion-reduce:transition-none`,
        ),
        className,
      ),
    },
    "div",
  )
}

/* ---------------------------------------------------------------- scrub */

const glide = `[transition:left_calc(320ms*var(--kf-speed,1))_var(--ease-spring),top_calc(320ms*var(--kf-speed,1))_var(--ease-spring),translate_calc(320ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(300ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(160ms*var(--kf-speed,1))_var(--ease-house)]`

/** The hairline at the point being read. */
function SparklineCursor({ className, ...props }: SparklinePart<"cursor">) {
  return usePart(
    sparkline,
    "cursor",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline(
        cn("pointer-events-none absolute inset-y-0 left-[calc(var(--sparkline-x)*1%)] w-px -translate-x-1/2 opacity-0 data-open:opacity-100", glide, "motion-reduce:transition-none"),
        className,
      ),
    },
    "div",
  )
}

/** The dot that rides to the point being read, on lines and areas. */
function SparklineMarker({ className, ...props }: SparklinePart<"marker">) {
  return usePart(
    sparkline,
    "marker",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline(
        cn(pointBox, "pointer-events-none size-[calc(var(--sparkline-dot,6px)+2px)] scale-[calc(0.95-0.55*var(--kf-flourish,1))] opacity-0 data-open:scale-100 data-open:opacity-100", glide, "motion-reduce:transition-none"),
        className,
      ),
    },
    "div",
  )
}

/** The value under the pointer, above the plot. With no children it shows the point's label and
    its value, whose digits Roll. */
function SparklineReadout({ className, children, ...props }: SparklinePart<"readout">) {
  return usePart(
    sparkline,
    "readout",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline(
        cn(
          "pointer-events-none absolute bottom-[calc(100%+var(--sparkline-inset,4px)+6px)] left-[calc(var(--sparkline-x)*1%)] z-10 w-max",
          "[translate:-50%_0] data-[side=left]:[translate:calc(-100%+10px)_0] data-[side=right]:[translate:-10px_0]",
          "origin-bottom scale-[calc(0.95-0.25*var(--kf-flourish,1))] opacity-0 data-open:scale-100 data-open:opacity-100",
          glide,
          "motion-reduce:transition-none",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            {state.label ? <span data-readout-label="">{state.label}</span> : null}
            <Roll text={state.text} />
          </>
        )),
    },
    "div",
  )
}

/** The keyboard and screen reader layer: one tab stop, arrow keys between points. */
function SparklinePoints({ className, ...props }: SparklinePart<"points">) {
  return usePart(
    sparkline,
    "points",
    {},
    {
      ...props,
      className: withClassPrimitivesSparkline("absolute inset-0 outline-none", className),
      children: (state) => state.keys.map((key) => <SparklinePoint key={key} value={key} />),
    },
    "div",
  )
}

function SparklinePoint({ value, className, ...props }: { value: string } & Omit<SparklinePart<"point">, "value">) {
  return usePart(
    sparkline,
    "point",
    { value },
    { ...props, className: withClassPrimitivesSparkline("absolute inset-y-0 left-[calc(var(--sparkline-x)*1%)] w-[calc(var(--sparkline-w)*1%)] outline-none", className) },
    "div",
  )
}

export { Roll, SparklinePrimitivesSparkline, SparklineArea, SparklineBarPrimitivesSparkline, SparklineBars, SparklineCursor, SparklineEnd, SparklineExtreme, SparklineLine, SparklineMarker, SparklinePlotPrimitivesSparkline, SparklinePoint, SparklinePoints, SparklinePropsPrimitivesSparkline, SparklineReadout, SparklineReference, SparklineSvg }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const look = cn(
  "h-[var(--sparkline-height,2.5rem)] w-full text-[12px]",
  "[--sparkline-tone:var(--sparkline-color,var(--chart-1))]",
  "data-trend-color:data-[tone=positive]:[--sparkline-tone:var(--sparkline-positive,oklch(0.62_0.16_150))] dark:data-trend-color:data-[tone=positive]:[--sparkline-tone:var(--sparkline-positive,oklch(0.72_0.16_150))]",
  "data-trend-color:data-[tone=negative]:[--sparkline-tone:var(--sparkline-negative,var(--destructive))]",
  "data-trend-color:data-[tone=neutral]:[--sparkline-tone:var(--sparkline-color,var(--muted-foreground))]",
  "[--sparkline-ring:var(--sparkline-surface,var(--background))] dark:[--sparkline-ring:var(--sparkline-surface,var(--card))]",
)

const plot = cn(
  /* Line and area. */
  "[&_[data-slot=sparkline-line]]:[stroke:var(--sparkline-tone)] [&_[data-slot=sparkline-line]]:[stroke-width:var(--sparkline-stroke,1.75px)] [&_[data-slot=sparkline-line]]:[stroke-linecap:round] [&_[data-slot=sparkline-line]]:[stroke-linejoin:round]",
  /* Bars: quiet, the last one and the one being read in full. */
  "[&_[data-slot=sparkline-bar]]:rounded-t-[2px] [&_[data-slot=sparkline-bar][data-negative]]:rounded-t-none [&_[data-slot=sparkline-bar][data-negative]]:rounded-b-[2px]",
  "[&_[data-slot=sparkline-bar]]:bg-[color-mix(in_oklch,var(--sparkline-tone)_42%,transparent)] [&_[data-slot=sparkline-bar]:is([data-last],[data-active])]:bg-[var(--sparkline-tone)]",
  /* The last point: solid, ringed in the surface colour so it sits cleanly on the line. */
  "[&>[data-slot=sparkline-end]]:rounded-full [&>[data-slot=sparkline-end]]:bg-[var(--sparkline-tone)] [&>[data-slot=sparkline-end]]:shadow-[0_0_0_2px_var(--sparkline-ring)]",
  /* Highest and lowest: hollow. */
  "[&>[data-slot=sparkline-extreme]]:rounded-full [&>[data-slot=sparkline-extreme]]:bg-[var(--sparkline-ring)] [&>[data-slot=sparkline-extreme]]:shadow-[inset_0_0_0_1.5px_var(--sparkline-tone)]",
  "[&>[data-slot=sparkline-reference]]:border-t [&>[data-slot=sparkline-reference]]:border-dashed [&>[data-slot=sparkline-reference]]:border-[color:color-mix(in_oklch,var(--sparkline-reference,var(--muted-foreground))_60%,transparent)]",
  "[&>[data-slot=sparkline-cursor]]:bg-[color-mix(in_oklch,var(--foreground)_22%,transparent)]",
  "[&>[data-slot=sparkline-marker]]:rounded-full [&>[data-slot=sparkline-marker]]:bg-[var(--sparkline-tone)] [&>[data-slot=sparkline-marker]]:shadow-[0_0_0_2px_var(--sparkline-ring),0_1px_3px_rgb(0_0_0/0.25)] dark:[&>[data-slot=sparkline-marker]]:shadow-[0_0_0_2px_var(--sparkline-ring),0_1px_3px_rgb(0_0_0/0.6)]",
  /* The readout: the tooltip's dark pill. */
  "[&>[data-slot=sparkline-readout]]:flex [&>[data-slot=sparkline-readout]]:items-center [&>[data-slot=sparkline-readout]]:gap-1.5 [&>[data-slot=sparkline-readout]]:rounded-[8px] [&>[data-slot=sparkline-readout]]:bg-foreground [&>[data-slot=sparkline-readout]]:px-2 [&>[data-slot=sparkline-readout]]:py-1 [&>[data-slot=sparkline-readout]]:text-[12px] [&>[data-slot=sparkline-readout]]:leading-[1.3] [&>[data-slot=sparkline-readout]]:font-medium [&>[data-slot=sparkline-readout]]:text-background",
  "[&>[data-slot=sparkline-readout]>[data-readout-label]]:font-normal [&>[data-slot=sparkline-readout]>[data-readout-label]]:opacity-65",
  /* The keyboard's point: a soft band. */
  "[&_[data-slot=sparkline-point]]:rounded-[3px] [&_[data-slot=sparkline-point]]:focus-visible:bg-[color-mix(in_oklch,var(--ring)_14%,transparent)]",
)

type SparklineProps = React.ComponentProps<typeof SparklinePrimitivesSparkline> &
  SpeedProps & {
    /** Draws in the colour of its news: green when good, red when bad, muted when flat. */
    trendColor?: boolean
  }

function Sparkline({ speed, trendColor = false, className, children, ...props }: SparklineProps) {
  return (
    <Speed speed={speed}>
      <SparklinePrimitivesSparkline
        {...(trendColor ? { "data-trend-color": "" } : null)}
        className={withClass(look, className)}
        {...props}
      >
        {children ?? <SparklinePlot />}
      </SparklinePrimitivesSparkline>
    </Speed>
  )
}

function SparklinePlot({ className, ...props }: React.ComponentProps<typeof SparklinePlotPrimitivesSparkline>) {
  return <SparklinePlotPrimitivesSparkline className={withClass(plot, className)} {...props} />
}

export { Sparkline, SparklinePlot }

export default Sparkline
