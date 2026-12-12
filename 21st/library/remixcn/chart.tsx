// RemixCN Chart: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { css, Fragment, on, ref } from 'remix/component'
import type { Handle, Props, RemixElement, RemixNode } from 'remix/component'

import { computePosition } from '#remixcn/lib/anchor-position.ts'
import { getNextIndex } from '#remixcn/lib/composite.ts'
import { dismissableLayer } from '#remixcn/lib/layer.ts'
import type { DismissRequest } from '#remixcn/lib/layer.ts'
import { mergeStyles, transition, visuallyHidden } from '#remixcn/lib/styles.ts'
import type { Styles } from '#remixcn/lib/styles.ts'

// Charts drawn as native SVG, in place of Recharts. A chart is a root, such as
// BarChart, inside a ChartContainer, with parts as its children, as in shadcn:
// grids, axes and series inside the SVG, and the tooltip and legend as HTML.
// The root reads its children's props during render, so the server draws the
// whole chart, and the parts read the layout from the root.
//
// On the server and until the chart runs in the browser, it draws at the
// container's initial dimension, scaled to fit, and offers its data as a text
// summary and a table that only assistive technology reads. In the browser it
// measures its box and draws at that size, and the pointer or the arrow keys
// inspect each value, as the tooltip shows and a status message says.
//
// The parts run in the browser inside your client entry, like Button. A chart
// outside any client entry stays as the server drew it.

export type ChartTheme = { light: string; dark: string }

/** An icon for a config entry: a component that renders an SVG, such as one drawn with Icon. */
export type ChartIcon = (handle: Handle<any>) => () => RemixNode

export type ChartConfigItem = {
  /** The name people read for the series or category, in the tooltip, the legend and the text alternatives. */
  label?: string
  /** Shows in place of the color swatch in the tooltip and legend. */
  icon?: ChartIcon
} & ({ color?: string; theme?: never } | { color?: never; theme: ChartTheme })

/**
 * The labels, icons and colors of a chart's series and categories, by key.
 * Each color becomes the CSS variable `--color-<key>` on the container. A
 * theme color has a light and a dark value, which `light-dark()` picks by the
 * color scheme, so `data-theme` on any ancestor switches it.
 */
export type ChartConfig = Record<string, ChartConfigItem>

/** The rows a chart draws: one object per category, slice or ring, with a number for each series key. */
export type ChartData = readonly object[]

/** Thrown while rendering a chart whose data or config it can't draw, with what to fix. */
export class ChartError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ChartError'
  }
}

function describe(value: unknown) {
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string') return JSON.stringify(value.length > 40 ? `${value.slice(0, 40)}…` : value)
  if (value === null || value === undefined) return String(value)
  return Array.isArray(value) ? 'an array' : `a ${typeof value}`
}

const keyPattern = /^[\w-]+$/

/** Whether a key may name a series or config entry: letters, digits, `-` and `_`, as a CSS variable name allows. */
export function isChartKey(key: string): boolean {
  return keyPattern.test(key)
}

function checkKey(key: unknown, what: string): string {
  if (typeof key !== 'string' || !isChartKey(key)) {
    throw new ChartError(`${what} ${describe(key)} may hold only letters, digits, "-" and "_".`)
  }
  return key
}

const colorFunctions = new Set([
  'rgb',
  'rgba',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'color',
  'color-mix',
  'light-dark',
  'var',
  'calc',
])

/**
 * Whether a value is a CSS color the chart may write into a style or an SVG
 * attribute: a hex color, a named color, or a color function, `var()`,
 * `color-mix()` or `light-dark()`. Quotes, semicolons, braces, colons and any
 * other function, such as `url()`, are refused, so a value can't end its
 * declaration or load anything.
 */
export function isChartColor(value: string): boolean {
  let color = value.trim()
  if (color === '' || !/^[\w\s#%(),./+*-]+$/.test(color)) return false
  let depth = 0
  for (let [token, name] of color.matchAll(/([\w-]*)\(|\)/g)) {
    if (token === ')') {
      depth--
      if (depth < 0) return false
    } else if (name !== undefined && colorFunctions.has(name.toLowerCase())) depth++
    else return false
  }
  return depth === 0
}

function checkColor(value: unknown, what: string): string {
  if (typeof value !== 'string' || !isChartColor(value)) {
    throw new ChartError(
      `${what} must be a CSS color, such as #2563eb, oklch(0.6 0.2 250) or var(--chart-1), not ${describe(value)}.`,
    )
  }
  return value.trim()
}

/**
 * The CSS variables of a config's colors, `--color-<key>`, for a `style`
 * prop. ChartContainer sets them; use it for your own container. It takes the
 * place of shadcn's ChartStyle, which wrote a style element, and checks every
 * key and color first.
 */
export function chartStyle(config: ChartConfig): Record<string, string> {
  let style: Record<string, string> = {}
  for (let [key, item] of Object.entries(config)) {
    checkKey(key, 'The chart config key')
    if (item.theme) {
      let light = checkColor(item.theme.light, `The light color of "${key}"`)
      let dark = checkColor(item.theme.dark, `The dark color of "${key}"`)
      style[`--color-${key}`] = `light-dark(${light}, ${dark})`
    } else if (item.color !== undefined) {
      style[`--color-${key}`] = checkColor(item.color, `The color of "${key}"`)
    }
  }
  return style
}

/** The color of a series or category: its own color, the config's `--color-<key>`, or a chart token by position. */
function seriesColor(key: string | undefined, index: number, own?: string) {
  if (own !== undefined) return checkColor(own, `The color of "${key ?? index}"`)
  let token = `var(--chart-${(index % 5) + 1})`
  return key !== undefined && isChartKey(key) ? `var(--color-${key}, ${token})` : token
}

// ---------------------------------------------------------------------------
// Scales and geometry. Coordinates are SVG user units, which match CSS pixels
// once the chart has measured its box.

const niceSteps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]

function tidy(value: number) {
  let rounded = Number(value.toPrecision(12))
  return Object.is(rounded, -0) ? 0 : rounded
}

/**
 * The ticks of a value axis: `count` evenly spaced round numbers from at or
 * below `min` to at or above `max`, with a step of 1, 1.2, 1.5, 2, 2.5, 3, 4,
 * 5, 6 or 8 times a power of ten. Zero is a tick when the range holds it. An
 * empty range [0, 0] becomes [0, 1].
 */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (![min, max, count].every(Number.isFinite)) throw new ChartError('The axis range must be finite numbers.')
  if (min > max) [min, max] = [max, min]
  let n = Math.max(2, Math.round(count))
  if (min === max) {
    if (min > 0) min = 0
    else if (max < 0) max = 0
    else max = 1
  }
  // Two ticks can't hold zero between them, so a range across zero gets three.
  if (min < 0 && max > 0) n = Math.max(n, 3)
  let rough = (max - min) / (n - 1)
  // A span past the largest number, or a step below the smallest normal one, has no round ticks.
  if (!Number.isFinite(rough) || rough < smallestNormal) throw rangeError(min, max)
  let scale = 10 ** Math.floor(Math.log10(rough))
  // Any step of twice the rough one covers the span, and the second scale offers one.
  for (let attempt = 0; attempt < 2; attempt++, scale *= 10) {
    for (let multiple of niceSteps) {
      let step = tidy(multiple * scale)
      let start = tidy(Math.floor(tidy(min / step)) * step)
      if (tidy(start + step * (n - 1)) < max) continue
      let ticks = Array.from({ length: n }, (_, index) => tidy(start + step * index))
      if (!ticks.every(Number.isFinite)) throw rangeError(min, max)
      return ticks
    }
  }
  throw rangeError(min, max)
}

const smallestNormal = 2 ** -1022

function rangeError(min: number, max: number) {
  return new ChartError(`The axis can't divide the range from ${min} to ${max} into round ticks a number can hold.`)
}

/** Evenly spaced ticks across a fixed domain. */
function spacedTicks([min, max]: [number, number], count: number) {
  let n = Math.max(2, Math.round(count))
  let step = (max - min) / (n - 1)
  if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(step)) throw rangeError(min, max)
  return Array.from({ length: n }, (_, index) => tidy(min + step * index))
}

function linear([d0, d1]: [number, number], [r0, r1]: [number, number]) {
  let span = d1 - d0
  return (value: number) => (span === 0 ? (r0 + r1) / 2 : r0 + ((value - d0) / span) * (r1 - r0))
}

/** Rounds a coordinate for a path or attribute, and refuses anything but a finite number. */
function n(value: number) {
  if (!Number.isFinite(value)) throw new ChartError('The chart computed a coordinate that is not a finite number.')
  return tidy(Math.round(value * 100) / 100)
}

export type CurveType = 'linear' | 'monotone' | 'natural' | 'step'
export type Point = readonly [x: number, y: number]

/** The number at `index`, or NaN past the list's ends, as arithmetic on a missing value gives. */
function at(values: readonly number[], index: number): number {
  return values[index] ?? Number.NaN
}

/** The point at `index`, or a point of NaNs past the list's ends. */
function pointAt(points: readonly Point[], index: number): Point {
  return points[index] ?? [Number.NaN, Number.NaN]
}

function sign(value: number) {
  return value < 0 ? -1 : 1
}

/** Tangents that keep a curve monotone between points, after Steffen (1990). */
function monotoneTangents(points: readonly Point[]) {
  let count = points.length
  let widths = points.slice(1).map(([x], index) => x - pointAt(points, index)[0])
  let slopes = points.slice(1).map(([, y], index) => (y - pointAt(points, index)[1]) / at(widths, index))
  let tangents = Array.from({ length: count }, () => 0)
  for (let index = 1; index < count - 1; index++) {
    let [s0, s1] = [at(slopes, index - 1), at(slopes, index)]
    let [h0, h1] = [at(widths, index - 1), at(widths, index)]
    let p = (s0 * h1 + s1 * h0) / (h0 + h1)
    tangents[index] = (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0
  }
  tangents[0] = (3 * at(slopes, 0) - at(tangents, 1)) / 2
  tangents[count - 1] = (3 * at(slopes, count - 2) - at(tangents, count - 2)) / 2
  return tangents
}

/** The first and second Bézier control points of a natural cubic spline through the values, one axis at a time. */
function naturalControls(values: readonly number[]) {
  let segments = values.length - 1
  let lower = Array.from({ length: segments }, () => 1)
  let diagonal = Array.from({ length: segments }, () => 4)
  let right = values.slice(0, segments).map((value, index) => 4 * value + 2 * at(values, index + 1))
  diagonal[0] = 2
  right[0] = at(values, 0) + 2 * at(values, 1)
  lower[segments - 1] = 2
  diagonal[segments - 1] = 7
  right[segments - 1] = 8 * at(values, segments - 1) + at(values, segments)
  // Thomas algorithm for the tridiagonal system, with ones above the diagonal.
  for (let index = 1; index < segments; index++) {
    let factor = at(lower, index) / at(diagonal, index - 1)
    diagonal[index] = at(diagonal, index) - factor
    right[index] = at(right, index) - factor * at(right, index - 1)
  }
  let first = Array.from({ length: segments }, () => 0)
  first[segments - 1] = at(right, segments - 1) / at(diagonal, segments - 1)
  for (let index = segments - 2; index >= 0; index--)
    first[index] = (at(right, index) - at(first, index + 1)) / at(diagonal, index)
  let second = first.map((_, index) =>
    index < segments - 1
      ? 2 * at(values, index + 1) - at(first, index + 1)
      : (at(values, segments) + at(first, segments - 1)) / 2,
  )
  return [first, second] as const
}

function joinPoint([x, y]: Point) {
  return `${n(x)},${n(y)}`
}

/**
 * An SVG path through the points with the curve: straight lines, a monotone
 * curve that never overshoots a value, a natural spline, or steps that change
 * halfway between points. One point draws a move only, and no point draws
 * nothing. Points that share an x fall back to straight lines.
 */
export function curvePath(
  points: readonly Point[],
  curve: CurveType = 'linear',
  options: { move?: boolean } = {},
): string {
  let [head, ...rest] = points
  if (head === undefined) return ''
  let start = `${options.move === false ? 'L' : 'M'}${joinPoint(head)}`
  if (rest.length === 0) return start
  let distinct = rest.every(([x], index) => x !== pointAt(points, index)[0])

  if (curve === 'step') {
    return (
      start +
      rest
        .map(([x, y], index) => {
          let middle = (pointAt(points, index)[0] + x) / 2
          return `H${n(middle)}V${n(y)}H${n(x)}`
        })
        .join('')
    )
  }
  if (curve === 'linear' || points.length === 2 || !distinct)
    return start + rest.map((point) => `L${joinPoint(point)}`).join('')
  if (curve === 'monotone') {
    let tangents = monotoneTangents(points)
    return (
      start +
      rest
        .map(([x, y], index) => {
          let [x0, y0] = pointAt(points, index)
          let third = (x - x0) / 3
          return `C${n(x0 + third)},${n(y0 + third * at(tangents, index))} ${n(x - third)},${n(y - third * at(tangents, index + 1))} ${joinPoint([x, y])}`
        })
        .join('')
    )
  }
  let [firstX, secondX] = naturalControls(points.map(([x]) => x))
  let [firstY, secondY] = naturalControls(points.map(([, y]) => y))
  return (
    start +
    rest
      .map(
        (point, index) =>
          `C${n(at(firstX, index))},${n(at(firstY, index))} ${n(at(secondX, index))},${n(at(secondY, index))} ${joinPoint(point)}`,
      )
      .join('')
  )
}

/** Splits points at the gaps of missing values, so a line or area breaks there instead of joining across. */
function segments<T>(items: readonly (T | null)[]): T[][] {
  let result: T[][] = []
  let current: T[] = []
  for (let item of items) {
    if (item === null) {
      result.push(current)
      current = []
    } else current.push(item)
  }
  result.push(current)
  return result.filter((segment) => segment.length > 0)
}

/** Where an angle in degrees and a radius land, with 0° at three o'clock and angles growing counterclockwise, as in Recharts. */
export function polarToCartesian(cx: number, cy: number, radius: number, angle: number): Point {
  let radians = (angle * Math.PI) / 180
  return [cx + radius * Math.cos(radians), cy - radius * Math.sin(radians)]
}

/**
 * An SVG path for a ring sector between two radii and two angles, or a pie
 * slice when the inner radius is 0. A span of 360° or more draws a full ring.
 * A corner radius rounds its four corners, as Recharts' `cornerRadius` does,
 * where the sector is wide enough for them.
 */
export function sectorPath(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
  cornerRadius = 0,
): string {
  let inner = Math.max(0, Math.min(innerRadius, outerRadius))
  let outer = Math.max(0, outerRadius)
  let span = endAngle - startAngle
  if (outer === 0 || span === 0) return ''
  if (cornerRadius > 0 && Math.abs(span) < 360) {
    let rounded = roundedSector(cx, cy, inner, outer, startAngle, endAngle, cornerRadius)
    if (rounded) return rounded
  }
  if (Math.abs(span) >= 360) {
    let ring = (radius: number, sweep: number) => {
      let [x0, y0] = polarToCartesian(cx, cy, radius, startAngle)
      let [x1, y1] = polarToCartesian(cx, cy, radius, startAngle + 180)
      return `M${n(x0)},${n(y0)}A${n(radius)},${n(radius)} 0 1 ${sweep} ${n(x1)},${n(y1)}A${n(radius)},${n(radius)} 0 1 ${sweep} ${n(x0)},${n(y0)}Z`
    }
    return ring(outer, 0) + (inner > 0 ? ring(inner, 1) : '')
  }
  let large = Math.abs(span) > 180 ? 1 : 0
  // Angles grow counterclockwise on screen, which is SVG's sweep flag 0.
  let sweep = span > 0 ? 0 : 1
  let [ox0, oy0] = polarToCartesian(cx, cy, outer, startAngle)
  let [ox1, oy1] = polarToCartesian(cx, cy, outer, endAngle)
  let path = `M${n(ox0)},${n(oy0)}A${n(outer)},${n(outer)} 0 ${large} ${sweep} ${n(ox1)},${n(oy1)}`
  if (inner === 0) return `${path}L${n(cx)},${n(cy)}Z`
  let [ix1, iy1] = polarToCartesian(cx, cy, inner, endAngle)
  let [ix0, iy0] = polarToCartesian(cx, cy, inner, startAngle)
  return `${path}L${n(ix1)},${n(iy1)}A${n(inner)},${n(inner)} 0 ${large} ${1 - sweep} ${n(ix0)},${n(iy0)}Z`
}

/**
 * A sector whose corners are arcs of the corner radius, each touching the
 * sector's edge and its arc, or undefined when the sector is too narrow for
 * them, so it draws with square corners.
 */
function roundedSector(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  start: number,
  end: number,
  radius: number,
) {
  let corner = Math.min(radius, (outer - inner) / 2)
  if (corner <= 0 || outer - corner <= 0) return undefined
  let direction = end > start ? 1 : -1
  let degrees = (radians: number) => (radians * 180) / Math.PI
  let outerTurn = degrees(Math.asin(Math.min(1, corner / (outer - corner))))
  let innerTurn = inner > 0 ? degrees(Math.asin(Math.min(1, corner / (inner + corner)))) : 0
  if (Math.abs(end - start) <= 2 * Math.max(outerTurn, innerTurn)) return undefined
  let sweep = direction > 0 ? 0 : 1
  let at = (r: number, angle: number) => polarToCartesian(cx, cy, r, angle).map(n).join(',')
  let arc = (r: number, large: number, flag: number, to: string) => `A${n(r)},${n(r)} 0 ${large} ${flag} ${to}`
  let outerEdge = (outer - corner) * Math.cos((outerTurn * Math.PI) / 180)
  let outerSpan = Math.abs(end - start) - 2 * outerTurn
  let path =
    `M${at(outerEdge, start)}` +
    arc(corner, 0, sweep, at(outer, start + direction * outerTurn)) +
    arc(outer, outerSpan > 180 ? 1 : 0, sweep, at(outer, end - direction * outerTurn)) +
    arc(corner, 0, sweep, at(outerEdge, end))
  if (inner === 0) return `${path}L${n(cx)},${n(cy)}Z`
  let innerEdge = (inner + corner) * Math.cos((innerTurn * Math.PI) / 180)
  let innerSpan = Math.abs(end - start) - 2 * innerTurn
  return (
    `${path}L${at(innerEdge, end)}` +
    arc(corner, 0, sweep, at(inner, end - direction * innerTurn)) +
    arc(inner, innerSpan > 180 ? 1 : 0, 1 - sweep, at(inner, start + direction * innerTurn)) +
    arc(corner, 0, sweep, at(innerEdge, start)) +
    'Z'
  )
}

/** Whether an angle lies on the arc from `start` to `end`, in either direction. */
function onArc(angle: number, start: number, end: number) {
  let span = end - start
  if (Math.abs(span) >= 360) return true
  let offset = span >= 0 ? angle - start : start - angle
  return ((offset % 360) + 360) % 360 <= Math.abs(span)
}

function inTriangle([x, y]: Point, [ax, ay]: Point, [bx, by]: Point, [cx, cy]: Point) {
  // A flat triangle holds no point: every point on its line would pass the sign test, far past its ends.
  if ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay) === 0) return false
  let side = (px: number, py: number, qx: number, qy: number) => (x - qx) * (py - qy) - (px - qx) * (y - qy)
  let [d1, d2, d3] = [side(ax, ay, bx, by), side(bx, by, cx, cy), side(cx, cy, ax, ay)]
  let negative = d1 < 0 || d2 < 0 || d3 < 0
  let positive = d1 > 0 || d2 > 0 || d3 > 0
  return !(negative && positive)
}

/**
 * Whether `point` is on a box, or between `from` and it: inside the shape
 * that stretches from `from` to the box, where every straight path from
 * there to the box runs.
 */
function isOnWayTo(point: Point, from: Point, box: { left: number; top: number; right: number; bottom: number }) {
  let [x, y] = point
  if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return true
  let topLeft: Point = [box.left, box.top]
  let topRight: Point = [box.right, box.top]
  let bottomRight: Point = [box.right, box.bottom]
  let bottomLeft: Point = [box.left, box.bottom]
  let edges: [Point, Point][] = [
    [topLeft, topRight],
    [topRight, bottomRight],
    [bottomRight, bottomLeft],
    [bottomLeft, topLeft],
  ]
  return edges.some(([corner, next]) => inTriangle(point, from, corner, next))
}

export type Corners = [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number]

function roundedRect(x: number, y: number, width: number, height: number, [tl, tr, br, bl]: Corners) {
  let max = Math.min(width, height) / 2
  let clamp = (radius: number) => Math.max(0, Math.min(radius, max))
  let [a, b, c, d] = [clamp(tl), clamp(tr), clamp(br), clamp(bl)]
  if (a + b + c + d === 0) return `M${n(x)},${n(y)}H${n(x + width)}V${n(y + height)}H${n(x)}Z`
  let arc = (radius: number, toX: number, toY: number) => `A${n(radius)},${n(radius)} 0 0 1 ${n(toX)},${n(toY)}`
  return (
    `M${n(x + a)},${n(y)}H${n(x + width - b)}${arc(b, x + width, y + b)}` +
    `V${n(y + height - c)}${arc(c, x + width - c, y + height)}` +
    `H${n(x + d)}${arc(d, x, y + height - d)}V${n(y + a)}${arc(a, x + a, y)}Z`
  )
}

/** Estimates the width of a line of text at a font size, without a browser to measure it. */
function textWidth(text: string, fontSize: number) {
  return [...text].length * fontSize * 0.6
}

/** How far a label's box reaches each way from its point, by its anchor and baseline. */
function labelBox(
  x: number,
  y: number,
  width: number,
  fontSize: number,
  anchor: 'start' | 'middle' | 'end',
  baseline: 'auto' | 'middle' | 'central' | 'hanging',
): Box {
  let left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2
  let height = fontSize * 1.2
  let top = baseline === 'hanging' ? y : baseline === 'auto' ? y - height : y - height / 2
  return { x: left, y: top, width, height }
}

/**
 * Where labels may draw, in the surface's units: the surface and the room
 * around it inside the chart's parent, such as a card's content, which the
 * browser measures. The server knows no room, so its labels keep to the surface.
 */
interface LabelBounds {
  left: number
  right: number
  top: number
  bottom: number
}

function labelBounds(size: Size): LabelBounds {
  let { room } = size
  return { left: -room.left, right: size.width + room.right, top: -room.top, bottom: size.height + room.bottom }
}

/** How far to move a box sideways so it stays within the bounds, or as much of it as fits, from its left. */
function shiftInto(box: Box, bounds: LabelBounds) {
  return Math.max(bounds.left - box.x, box.x + box.width > bounds.right ? bounds.right - box.x - box.width : 0)
}

function overlaps(a: Box, b: Box, gap = 2) {
  return (
    a.x < b.x + b.width + gap && b.x < a.x + a.width + gap && a.y < b.y + b.height + gap && b.y < a.y + a.height + gap
  )
}

/** Which labels to draw, in their order: each whose box keeps clear of every one kept before it. */
function clearLabels(boxes: (Box | undefined)[]) {
  let kept: Box[] = []
  return boxes.map((box) => {
    if (!box) return false
    if (kept.some((other) => overlaps(box, other))) return false
    kept.push(box)
    return true
  })
}

function resolveRadius(value: number | `${number}%` | undefined, max: number, fallback: number) {
  if (value === undefined) return max * fallback
  if (typeof value === 'number') return value
  return (max * Number.parseFloat(value)) / 100
}

/** The gap between a radar's outer ring and the labels at its spokes' ends. */
const angleLabelGap = 8

/** How a label at a spoke's end lines up with its point, so it reads outward from the chart. */
function angleLabelPlace(angle: number) {
  let cos = Math.cos((angle * Math.PI) / 180)
  let sin = Math.sin((angle * Math.PI) / 180)
  let anchor: PolarAngleTickProps['textAnchor'] = Math.abs(cos) < 0.1 ? 'middle' : cos > 0 ? 'start' : 'end'
  let baseline: PolarAngleTickProps['dominantBaseline'] = Math.abs(sin) < 0.1 ? 'middle' : sin > 0 ? 'auto' : 'hanging'
  return { cos, sin, anchor, baseline }
}

/** The largest outer radius at which labels of these widths at these angles stay within the bounds. */
function radiusForLabels(
  center: { cx: number; cy: number },
  bounds: LabelBounds,
  labels: { angle: number; width: number }[],
  fontSize: number,
) {
  let { cx, cy } = center
  let lineHeight = fontSize * 1.2
  let reach = Infinity
  for (let label of labels) {
    let { cos, sin, anchor, baseline } = angleLabelPlace(label.angle)
    if (anchor === 'start') reach = Math.min(reach, (bounds.right - label.width - cx) / cos)
    if (anchor === 'end') reach = Math.min(reach, (cx - label.width - bounds.left) / -cos)
    if (baseline === 'auto') reach = Math.min(reach, (cy - lineHeight - bounds.top) / sin)
    if (baseline === 'hanging') reach = Math.min(reach, (bounds.bottom - lineHeight - cy) / -sin)
  }
  return reach - angleLabelGap
}

/**
 * The radii of a ring in a chart with `max` room: radii in pixels that don't
 * fit shrink together, by the scale it returns, and an inner radius that
 * reaches the outer one leaves a ring of 40% of it, so a small chart still
 * shows its shape.
 */
function ringRadii(
  inner: number | `${number}%` | undefined,
  outer: number | `${number}%` | undefined,
  max: number,
  fallbacks: [inner: number, outer: number],
): [inner: number, outer: number, scale: number] {
  let innerRadius = Math.max(0, resolveRadius(inner, max, fallbacks[0]))
  let outerRadius = Math.max(0, resolveRadius(outer, max, fallbacks[1]))
  let scale = outerRadius > max && outerRadius > 0 ? max / outerRadius : 1
  innerRadius *= scale
  outerRadius *= scale
  if (innerRadius >= outerRadius && innerRadius > 0) innerRadius = outerRadius * 0.6
  return [innerRadius, outerRadius, scale]
}

// ---------------------------------------------------------------------------
// Reading the data.

function field(row: object, key: string): unknown {
  return (row as Record<string, unknown>)[key]
}

function readValue(row: object, key: string, index: number): number | null {
  let value = field(row, key)
  if (value === null || value === undefined) return null
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ChartError(
      `"${key}" in row ${index + 1} must be a finite number, null or missing, not ${describe(value)}.`,
    )
  }
  return value
}

function checkData(data: unknown, what: string): ChartData {
  if (!Array.isArray(data)) throw new ChartError(`${what} needs data as an array of rows, not ${describe(data)}.`)
  data.forEach((row, index) => {
    if (typeof row !== 'object' || row === null || Array.isArray(row)) {
      throw new ChartError(`Row ${index + 1} of the chart data must be an object, not ${describe(row)}.`)
    }
  })
  return data
}

function checkNonNegative(value: number | null, key: string, index: number, chart: string) {
  if (value !== null && value < 0) {
    throw new ChartError(`${chart} draws values from 0 up, so "${key}" in row ${index + 1} can't be ${value}.`)
  }
}

// ---------------------------------------------------------------------------
// Payloads: what the tooltip, legend and text alternatives show. They follow
// Recharts' payload, so shadcn's tooltip and legend logic ports as it is.

export interface ChartPayloadItem {
  /** The series key, such as `desktop`, or the value key of a pie, such as `visitors`. */
  dataKey: string
  /** The series key, or the name of a pie slice or radial ring from its `nameKey`, such as `chrome`. */
  name: string
  /** The value, or null where the row has none. In a legend it repeats the name. */
  value: number | string | null
  /** The color the series or slice is drawn in. */
  color: string
  /** The row the value comes from. */
  payload: object
}

export interface ChartTooltipState {
  /** Whether the pointer or the keyboard inspects a row now. */
  active: boolean
  /** The row inspected, or -1. */
  index: number
  /** The category of the row, such as `January`, or undefined for pies and radial bars. */
  label: unknown
  payload: ChartPayloadItem[]
}

function configFor(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== 'object' || payload === null) return undefined
  let row = 'payload' in payload && typeof payload.payload === 'object' ? payload.payload : undefined
  let configKey = key
  let own = (payload as Record<string, unknown>)[key]
  let fromRow = row ? (row as Record<string, unknown>)[key] : undefined
  if (typeof own === 'string') configKey = own
  else if (typeof fromRow === 'string') configKey = fromRow
  return Object.hasOwn(config, configKey) ? config[configKey] : Object.hasOwn(config, key) ? config[key] : undefined
}

/** The text of a category, through its config label when it has one. */
function categoryText(config: ChartConfig, value: unknown) {
  let text = value === undefined || value === null ? '' : String(value)
  return (Object.hasOwn(config, text) ? config[text]?.label : undefined) ?? text
}

function itemLabel(config: ChartConfig, item: ChartPayloadItem, nameKey?: string) {
  return configFor(config, item, nameKey ?? item.name ?? item.dataKey)?.label ?? item.name
}

// ---------------------------------------------------------------------------
// Container.

export interface ChartContainerProps extends Props<'div'> {
  config: ChartConfig
  /** The size the chart draws at on the server and until it measures its box (defaults to 320 by 200). */
  initialDimension?: { width: number; height: number }
  /** The locale of the default number format, in the tooltip, the axes and the text alternatives (defaults to `en-US`). */
  locale?: string
}

interface ContainerState {
  config: ChartConfig
  initialDimension: { width: number; height: number }
  format: (value: number) => string
  /** Joins the values of a row in the locale's way, such as "Desktop 305, Mobile 200". */
  list: (items: string[]) => string
}

// A block, not shadcn's flex box: its aspect ratio then grows to fit a plot
// and legend taller than the ratio, which a flex box doesn't.
const containerRule = css({
  aspectRatio: '16 / 9',
  minWidth: 0,
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
})

function withStyle(own: Record<string, string>, style: unknown) {
  if (typeof style === 'string') {
    let declarations = Object.entries(own).map(([name, value]) => `${name}: ${value};`)
    return [...declarations, style].join(' ')
  }
  return { ...own, ...(typeof style === 'object' && style !== null ? style : {}) }
}

/**
 * Holds a chart: its config, the CSS variables of its colors, and a box that
 * keeps a 16 by 9 aspect ratio unless your styles give it another size. Give
 * it a height, a minimum height or an aspect ratio, as shadcn asks, so the
 * chart has room to measure.
 */
export function ChartContainer(handle: Handle<ChartContainerProps, ContainerState>) {
  let state: ContainerState = {
    config: {},
    initialDimension: { width: 320, height: 200 },
    format: String,
    list: (items) => items.join(', '),
  }
  let formats = new Map<string, [Intl.NumberFormat, Intl.ListFormat]>()
  handle.context.set(state)

  return () => {
    let { config, initialDimension, locale = 'en-US', id, style, mix, children, ...props } = handle.props
    let [numbers, lists] = formats.get(locale) ?? [
      new Intl.NumberFormat(locale),
      new Intl.ListFormat(locale, { type: 'unit', style: 'short' }),
    ]
    formats.set(locale, [numbers, lists])
    state.config = config
    state.initialDimension = initialDimension ?? { width: 320, height: 200 }
    state.format = (value) => numbers.format(Object.is(value, -0) ? 0 : value)
    state.list = (items) => lists.format(items)

    return (
      <div
        data-slot="chart"
        data-chart={`chart-${id ?? handle.id}`}
        id={id}
        style={withStyle(chartStyle(config), style)}
        {...props}
        mix={[containerRule, mix]}
      >
        {children}
      </div>
    )
  }
}

// ---------------------------------------------------------------------------
// Parts. Each reads the layout of the chart it's in, so it renders only inside
// a chart root. The root reads their props too, to lay the chart out.

export type Margin = { top: number; right: number; bottom: number; left: number }

export interface XAxisProps {
  /** The row field of each category, such as `month`. */
  dataKey?: string
  /** Whether to hide the axis but keep its categories. */
  hide?: boolean
  /** Whether to draw the small lines at the ticks (defaults to `true`). */
  tickLine?: boolean
  /** Whether to draw the axis line (defaults to `true`). */
  axisLine?: boolean
  /** Whether to draw the tick labels (defaults to `true`). */
  tick?: boolean
  /** The gap between a tick and its label, in pixels (defaults to `2`). */
  tickMargin?: number
  /** Turns a category into its label, such as `(value) => String(value).slice(0, 3)`. */
  tickFormatter?: (value: unknown, index: number) => string
  /** Which labels to draw when they don't all fit: every one after this many (a number), or as many as fit, keeping the last or the first. */
  interval?: number | 'preserveEnd' | 'preserveStart'
  /** Least room between label edges, in pixels, with `'preserveEnd'` or `'preserveStart'` (defaults to `4`). */
  minTickGap?: number
  /** Runs the categories from right to left, for right-to-left text (defaults to `false`). */
  reversed?: boolean
  /** The height of the axis, in pixels (defaults to fit the labels). */
  height?: number
}

export interface YAxisProps {
  /** In a chart with `layout="vertical"`, the row field of each category, such as `month`, which runs down this axis. */
  dataKey?: string
  hide?: boolean
  tickLine?: boolean
  axisLine?: boolean
  tick?: boolean
  tickMargin?: number
  /** Turns a value, or in a chart with `layout="vertical"` a category, into its label. */
  tickFormatter?: (value: any, index: number) => string
  /** How many ticks to aim for (defaults to `5`). */
  tickCount?: number
  /** A fixed range for the values. Values outside it are drawn past the plot's edge. */
  domain?: [number, number]
  /** Which side the axis sits on (defaults to `'left'`). */
  orientation?: 'left' | 'right'
  /** The width of the axis, in pixels (defaults to fit the labels). */
  width?: number
}

export interface CartesianGridProps {
  /** Whether to draw a line at each value tick (defaults to `true`). */
  horizontal?: boolean
  /** Whether to draw a line at each category (defaults to `true`). */
  vertical?: boolean
  /** A dash pattern, such as `'3 3'`. */
  strokeDasharray?: string
}

interface SeriesProps {
  /** The row field of the series' values, which also names its config entry and its color, `--color-<key>`. */
  dataKey: string
  /** Series with the same stack id stack on each other: positive values up, negative values down. */
  stackId?: string
}

/** The look of a dot, over the series' own: its radius in pixels and its colors. */
export interface ChartDotStyle {
  r?: number
  fill?: string
  stroke?: string
  strokeWidth?: number
}

/** What a `dot` function gets for each value: where it sits, and its row. */
export interface ChartDotProps {
  cx: number
  cy: number
  index: number
  value: number
  /** The row the value comes from. */
  payload: object
  /** The series' color. */
  color: string
}

export interface LineProps extends SeriesProps {
  type?: CurveType
  /** The line's color (defaults to `var(--color-<dataKey>)`). */
  stroke?: string
  /** The line's width, in pixels (defaults to `1`). */
  strokeWidth?: number
  /** Whether to draw a dot at each value, its look, or a function that draws your own (defaults to `true`). */
  dot?: boolean | ChartDotStyle | ((props: ChartDotProps) => RemixNode)
  /** Whether to draw a dot at the value inspected, or its look (defaults to `true`). */
  activeDot?: boolean | ChartDotStyle
  /** `LabelList` parts that print each value. */
  children?: RemixNode
}

export interface AreaProps extends SeriesProps {
  type?: CurveType
  /** A CSS color, or `url(#<id>)` naming a `LinearGradient` of this chart. */
  fill?: string
  /** The fill's opacity (defaults to `0.6`). */
  fillOpacity?: number
  stroke?: string
  strokeWidth?: number
  dot?: boolean
  activeDot?: boolean
}

/** What a bar's `shape` gets, to draw it with `Rectangle` or your own SVG. */
export interface BarShapeProps {
  /** The bar's row. */
  index: number
  value: number
  /** The row the value comes from. */
  payload: object
  x: number
  y: number
  width: number
  height: number
  /** The corners to round: top left, top right, bottom right, bottom left. */
  radius: Corners
  /** The bar's color: its cell's, its row's `fill`, or the series'. */
  fill: string
  stroke?: string
  strokeWidth?: number
  /** Whether the value is below zero, so the bar grows down, or left in a vertical layout. */
  negative: boolean
  /** Whether the chart has `layout="vertical"`, so the bar grows to the right. */
  vertical: boolean
  /** Whether the keyboard or the pointer inspects the bar's row. */
  active: boolean
}

export interface BarProps extends SeriesProps {
  /** A CSS color, or `url(#<id>)` naming a `LinearGradient` of this chart. A row's `fill`, or a `Cell`, colors its own bar. */
  fill?: string
  /** An edge around each bar, such as `var(--color-desktop)` (defaults to none). */
  stroke?: string
  strokeWidth?: number
  /** Rounds the corners at the bar's end away from zero, or each one: top left, top right, bottom right, bottom left. */
  radius?: number | Corners
  /** Prints each value at the end of its bar. */
  label?: boolean | { position?: 'top' | 'inside'; formatter?: (value: number) => string }
  /** Draws each bar your way, such as `(props) => <Rectangle {...props} fillOpacity={0.8} />` for one of them. */
  shape?: (props: BarShapeProps) => RemixNode
  /** `Cell` parts, one per row, that color each bar, and `LabelList` parts that print a field at each bar. */
  children?: RemixNode
}

/** What a pie's `shape` gets, to draw a slice with `Sector` or your own SVG. */
export interface SectorShapeProps {
  /** The slice's row. */
  index: number
  value: number | null
  /** The slice's name, from its `nameKey`. */
  name: string
  /** The row the value comes from. */
  payload: object
  cx: number
  cy: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  cornerRadius: number
  fill: string
  stroke: string
  strokeWidth?: number
  /** Whether the keyboard or the pointer inspects the slice. */
  active: boolean
}

/** What a pie's `label` function gets for each slice: where its label goes, and its row. */
export interface PieLabelProps {
  index: number
  value: number
  name: string
  payload: object
  /** The slice's color. */
  fill: string
  cx: number
  cy: number
  /** Where the label goes, 20 pixels beyond the slice's middle. */
  x: number
  y: number
  midAngle: number
  innerRadius: number
  outerRadius: number
  /** `start` right of the center, `end` left of it. */
  textAnchor: 'start' | 'middle' | 'end'
  dominantBaseline: 'central'
}

export interface PieProps {
  /** The slices, if the chart's data holds something else. */
  data?: ChartData
  /** The row field of each slice's value. */
  dataKey: string
  /** The row field of each slice's name, which also picks its config entry (defaults to `name`). */
  nameKey?: string
  /** In pixels or as a percentage of the largest radius that fits (defaults to `0`, a pie). */
  innerRadius?: number | `${number}%`
  /** In pixels or as a percentage of the largest radius that fits (defaults to `'80%'`). */
  outerRadius?: number | `${number}%`
  /** In degrees, from three o'clock counterclockwise (defaults to `0`). */
  startAngle?: number
  /** In degrees (defaults to `360`). */
  endAngle?: number
  /** The gap between slices, in degrees (defaults to `0`). */
  paddingAngle?: number
  /** The color of the slices' edges (defaults to `none`). */
  stroke?: string
  strokeWidth?: number
  /** Prints each slice's value beside it, or draws each label your way. */
  label?: boolean | ((props: PieLabelProps) => RemixNode)
  /** Whether a line joins each label to its slice (defaults to `true` when there's a label). */
  labelLine?: boolean
  /** Draws each slice your way, such as `(props) => <Sector {...props} outerRadius={props.outerRadius + 10} />` for one of them. */
  shape?: (props: SectorShapeProps) => RemixNode
  /** `LabelList` parts that print a field on each slice. */
  children?: RemixNode
}

export interface RadarProps {
  dataKey: string
  fill?: string
  /** The fill's opacity (defaults to `1`). */
  fillOpacity?: number
  stroke?: string
  strokeWidth?: number
  /** Whether to draw a dot at each value (defaults to `false`). */
  dot?: boolean
}

export interface RadialBarProps {
  dataKey: string
  /** The row field of each ring's name, which also picks its config entry and color (defaults to `name`). */
  nameKey?: string
  /** Whether to draw a track along the chart's whole angle behind each ring. */
  background?: boolean
  /** Radial bars with the same stack id follow each other along their ring, such as a gauge of two parts. */
  stackId?: string
  /** The series' color, where several radial bars share a ring (defaults to `var(--color-<dataKey>)`). */
  fill?: string
  /** Rounds each bar's corners, in pixels (defaults to `0`). */
  cornerRadius?: number
  /** `LabelList` parts that print a field on each ring. */
  children?: RemixNode
}

export interface PolarGridProps {
  /** Polygons through the spokes or circles (defaults to `'polygon'`, or `'circle'` in a radial bar chart). */
  gridType?: 'polygon' | 'circle'
  /** Whether to draw a line from the center along each spoke (defaults to `true`). */
  radialLines?: boolean
  /** The radii of the rings, in pixels (defaults to the value ticks, or each ring of a radial bar chart). */
  polarRadius?: readonly number[]
  /** Fills the rings in order, each over the last, such as `['var(--muted)', 'var(--card)']` for a track between two radii. */
  fill?: string | readonly string[]
  /** The rings' color, or `'none'`. */
  stroke?: string
}

/** What a `tick` function of PolarAngleAxis gets for each spoke: where its label goes, and its category. */
export interface PolarAngleTickProps {
  index: number
  value: unknown
  x: number
  y: number
  textAnchor: 'start' | 'middle' | 'end'
  dominantBaseline: 'auto' | 'middle' | 'hanging'
}

export interface PolarAngleAxisProps {
  /** The row field of each spoke's category, such as `month`. */
  dataKey?: string
  /** Whether to draw the labels, or a function that draws each one your way (defaults to `true`). */
  tick?: boolean | ((props: PolarAngleTickProps) => RemixNode)
  tickFormatter?: (value: unknown, index: number) => string
}

export interface PolarRadiusAxisProps {
  /** The spoke the values run along, in degrees from three o'clock counterclockwise (defaults to `0`). */
  angle?: number
  /** Which side of the spoke the labels sit on, or across it (defaults to `'right'`). */
  orientation?: 'left' | 'right' | 'middle'
  /** Whether to draw the spoke (defaults to `true`). */
  axisLine?: boolean
  /** Whether to draw the labels (defaults to `true`). */
  tick?: boolean
  tickFormatter?: (value: number, index: number) => string
  /** The color of the labels and the spoke (defaults to the axes' muted color). */
  stroke?: string
}

/** Where a LabelList prints its text: beside or inside a bar or point, or on a slice or ring. */
export type LabelPosition =
  'top' | 'bottom' | 'left' | 'right' | 'inside' | 'insideLeft' | 'insideRight' | 'insideStart' | 'outside'

export interface LabelListProps {
  /** The row field to print (defaults to the series' or slice's value). */
  dataKey?: string
  /** Defaults to `'top'` for bars and lines, `'inside'` for slices and `'insideStart'` for rings. */
  position?: LabelPosition
  /** The gap from the shape, in pixels (defaults to `5`). */
  offset?: number
  /** The text's size, in pixels (defaults to the chart's). */
  fontSize?: number
  /** The text's color (defaults to `var(--foreground)`). */
  fill?: string
  /** Turns the field into the text, such as a config label. */
  formatter?: (value: unknown) => string
}

export interface CellProps {
  /** The color of the bar of the Cell's row. */
  fill?: string
}

export interface LinearGradientProps {
  /** The name an Area's or Bar's `fill="url(#<id>)"` uses. The chart gives it an id of its own, so charts on one page keep theirs apart. */
  id: string
  /** Where the gradient starts and ends, as fractions of the shape's box (defaults to top to bottom: `0`, `0`, `0`, `1`). */
  x1?: number
  y1?: number
  x2?: number
  y2?: number
  /** The colors along the way: each at an offset from `0` to `1` or a percentage, with an opacity (defaults to `1`). */
  stops: readonly { offset: number | `${number}%`; color: string; opacity?: number }[]
}

export interface ChartCenterLabelViewBox {
  cx: number
  cy: number
  innerRadius: number
  outerRadius: number
}

export interface ChartCenterLabelProps {
  /** The large line, such as a total. */
  value?: string
  /** The small line under it. */
  caption?: string
  /** The size of the value (defaults to `'default'`, shadcn's text-3xl; `'lg'` is text-4xl). */
  size?: 'default' | 'lg'
  /** Draws your own SVG at the center instead, as Recharts' Label content did. */
  content?: (viewBox: ChartCenterLabelViewBox) => RemixNode
}

export interface ChartTooltipProps {
  /** What the tooltip shows (defaults to `<ChartTooltipContent />`). It reads the row inspected from the chart. */
  content?: RemixNode
  /** Whether to mark the row inspected with the pointer: a band behind bars, or a line (defaults to `true`). The keyboard always marks it. */
  cursor?: boolean
  /** A row to inspect from the start, until the pointer or keyboard inspects another. */
  defaultIndex?: number
}

export interface ChartLegendProps {
  /** What the legend shows (defaults to `<ChartLegendContent />`). */
  content?: RemixNode
  /** Whether the legend sits above or below the chart (defaults to `'bottom'`). */
  verticalAlign?: 'top' | 'bottom'
}

/** The category axis of a line, area or bar chart, or its value axis in a chart with `layout="vertical"`. */
export function XAxis(handle: Handle<XAxisProps>) {
  return () => {
    let model = cartesianOf(handle, 'XAxis')
    let { hide, tickLine = true, axisLine = true, tick = true, tickMargin = 2, tickFormatter } = handle.props
    if (hide || !model) return null
    let { plot, categories } = model
    let y = plot.bottom
    let labelY = n(y + (tickLine ? 6 : 0) + tickMargin)

    if (model.vertical) {
      return (
        <g data-slot="chart-x-axis" mix={axisRule}>
          {axisLine && <line x1={n(plot.left)} x2={n(plot.right)} y1={n(y)} y2={n(y)} data-slot="chart-axis-line" />}
          {model.ticks.map((value, index) => {
            let x = n(model.value(value))
            return (
              <g key={value} data-slot="chart-tick">
                {tickLine && <line x1={x} x2={x} y1={n(y)} y2={n(y + 6)} />}
                {tick && (
                  <text x={x} y={labelY} text-anchor="middle" dominant-baseline="hanging">
                    {tickFormatter ? tickFormatter(value, index) : model.format(value)}
                  </text>
                )}
              </g>
            )
          })}
        </g>
      )
    }

    let labels = categories.map((category, index) =>
      tickFormatter ? tickFormatter(category.value, index) : categoryText(model.config, category.value),
    )
    let shown = visibleTicks(
      categories.map((category) => category.center),
      labels.map((label) => textWidth(label, model.fontSize)),
      handle.props.interval ?? 'preserveEnd',
      handle.props.minTickGap ?? 4,
      [model.tickBounds.left, model.tickBounds.right],
      handle.props.reversed === true,
    )

    return (
      <g data-slot="chart-x-axis" mix={axisRule}>
        {axisLine && <line x1={n(plot.left)} x2={n(plot.right)} y1={n(y)} y2={n(y)} data-slot="chart-axis-line" />}
        {categories.map((category, index) =>
          shown[index] !== undefined ? (
            <g key={index} data-slot="chart-tick">
              {tickLine && <line x1={n(category.center)} x2={n(category.center)} y1={n(y)} y2={n(y + 6)} />}
              {tick && (
                <text x={n(shown[index]!)} y={labelY} text-anchor="middle" dominant-baseline="hanging">
                  {labels[index]}
                </text>
              )}
            </g>
          ) : null,
        )}
      </g>
    )
  }
}

/**
 * Where each tick label that's shown sits, or `undefined` for a hidden one.
 * As Recharts' `preserveEnd` and `preserveStart` do, the last (or first)
 * label moves inside the chart when it would cross its edge, and from there
 * on each label shows that fits within the chart and keeps clear of the one
 * kept before.
 */
function visibleTicks(
  positions: number[],
  widths: number[],
  interval: XAxisProps['interval'],
  gap: number,
  [start, end]: [number, number],
  reversed: boolean,
): Array<number | undefined> {
  if (typeof interval === 'number') {
    let every = Math.max(0, Math.round(interval)) + 1
    return positions.map((position, index) => (index % every === 0 ? position : undefined))
  }
  let order = positions.map((_, index) => index)
  if (interval !== 'preserveStart') order.reverse()
  let left = (interval === 'preserveStart') !== reversed
  let shown: Array<number | undefined> = positions.map(() => undefined)
  let kept: { at: number; width: number } | undefined
  for (let index of order) {
    let width = at(widths, index)
    let position = at(positions, index)
    if (kept === undefined) {
      position = left ? Math.max(position, start + width / 2) : Math.min(position, end - width / 2)
    } else {
      let fits = position - width / 2 >= start - 0.5 && position + width / 2 <= end + 0.5
      if (!fits || Math.abs(position - kept.at) < (width + kept.width) / 2 + gap) continue
    }
    shown[index] = position
    kept = { at: position, width }
  }
  return shown
}

/** The value axis of a line, area or bar chart, or its category axis in a chart with `layout="vertical"`. */
export function YAxis(handle: Handle<YAxisProps>) {
  return () => {
    let model = cartesianOf(handle, 'YAxis')
    let {
      hide,
      tickLine = true,
      axisLine = true,
      tick = true,
      tickMargin = 2,
      tickFormatter,
      orientation = 'left',
    } = handle.props
    if (hide || !model) return null
    let { plot } = model
    let left = orientation === 'left'
    let x = left ? plot.left : plot.right
    let edge = tickLine ? 6 : 0
    let ticks = model.vertical
      ? model.categories.map((category, index) => ({
          key: index,
          at: category.center,
          label: tickFormatter
            ? String(tickFormatter(category.value, index) ?? '')
            : categoryText(model.config, category.value),
        }))
      : model.ticks.map((value, index) => ({
          key: value,
          at: model.value(value),
          label: tickFormatter ? tickFormatter(value, index) : model.format(value),
        }))

    return (
      <g data-slot="chart-y-axis" mix={axisRule}>
        {axisLine && <line x1={n(x)} x2={n(x)} y1={n(plot.top)} y2={n(plot.bottom)} data-slot="chart-axis-line" />}
        {ticks.map((item) => (
          <g key={item.key} data-slot="chart-tick">
            {tickLine && <line x1={n(x)} x2={n(left ? x - 6 : x + 6)} y1={n(item.at)} y2={n(item.at)} />}
            {tick && (
              <text
                x={n(left ? x - edge - tickMargin : x + edge + tickMargin)}
                y={n(item.at)}
                text-anchor={left ? 'end' : 'start'}
                dominant-baseline="middle"
              >
                {item.label}
              </text>
            )}
          </g>
        ))}
      </g>
    )
  }
}

/** Grid lines behind a line, area or bar chart: at the value ticks, and at the categories. */
export function CartesianGrid(handle: Handle<CartesianGridProps>) {
  return () => {
    let model = cartesianOf(handle, 'CartesianGrid')
    if (!model) return null
    let { horizontal = true, vertical = true, strokeDasharray } = handle.props
    let { plot, ticks, categories } = model
    let values = ticks.map((value) => model.value(value))
    let centers = categories.map((category) => category.center)
    let [rows, columns] = model.vertical ? [centers, values] : [values, centers]

    return (
      <g data-slot="chart-grid" stroke-dasharray={strokeDasharray} mix={gridRule}>
        {horizontal &&
          rows.map((y, index) => <line key={`h${index}`} x1={n(plot.left)} x2={n(plot.right)} y1={n(y)} y2={n(y)} />)}
        {vertical &&
          columns.map((x, index) => (
            <line key={`v${index}`} x1={n(x)} x2={n(x)} y1={n(plot.top)} y2={n(plot.bottom)} />
          ))}
      </g>
    )
  }
}

function seriesOf(handle: Handle<any>, part: string): { model: CartesianModel; series: SeriesModel } | undefined {
  let model = cartesianOf(handle, part)
  let series = model?.series.find((candidate) => candidate.key === handle.props.dataKey)
  return model && series ? { model, series } : undefined
}

function frameOf(handle: Handle<any, any>): FrameState {
  let frame: FrameState | undefined = handle.context.get(ChartFrame)
  if (!frame) throw new ChartError('A chart part must be inside a chart, such as a BarChart.')
  return frame
}

/** A CSS color, or a local paint such as `url(#<id>)`, which can't load anything. */
function checkPaint(value: unknown, what: string): string {
  if (typeof value === 'string' && /^url\(#[\w-]+\)$/.test(value.trim())) return value.trim()
  return checkColor(value, what)
}

/** A fill: a CSS color, or `url(#<id>)` naming one of the chart's LinearGradient parts, by its own id. */
function paintOf(frame: FrameState, value: string, what: string): string {
  let gradient = gradientOf(value)
  if (gradient === undefined) return checkColor(value, what)
  if (!frame.gradients.has(gradient)) {
    throw new ChartError(
      `${what} names url(#${gradient}), but the chart has no LinearGradient with the id "${gradient}".`,
    )
  }
  return `url(#${frame.id}-${gradient})`
}

function dotStyle(style: ChartDotStyle, color: string, what: string) {
  return {
    fill: style.fill === undefined ? undefined : checkColor(style.fill, `The dot fill of "${what}"`),
    stroke: style.stroke === undefined ? color : checkColor(style.stroke, `The dot stroke of "${what}"`),
  }
}

/** A line through a series' values, with a break at each missing value. */
export function Line(handle: Handle<LineProps>) {
  return () => {
    let found = seriesOf(handle, 'Line')
    if (!found) return null
    let { model, series } = found
    let frame = frameOf(handle)
    let { type = 'linear', strokeWidth = 1, dot = true, activeDot = true, children } = handle.props
    let points = series.points.map((point) => (point ? ([point.x, point.y] as const) : null))
    let active = model.activeIndex >= 0 ? series.points[model.activeIndex] : null
    let style = typeof dot === 'object' ? dot : {}
    let colors = dotStyle(style, series.color, series.key)
    let activeStyle = typeof activeDot === 'object' ? activeDot : {}
    let activeColors = dotStyle(activeStyle, series.color, series.key)

    return (
      <g data-slot="chart-line" data-key={series.key} mix={seriesRule}>
        {segments(points).map((segment, index) => (
          <path
            key={index}
            d={curvePath(segment, type)}
            fill="none"
            stroke={series.color}
            stroke-width={strokeWidth}
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        ))}
        {dot !== false &&
          series.points.map((point, index) => {
            let value = series.values[index]
            if (!point || value === null || value === undefined) return null
            if (typeof dot === 'function') {
              let payload = frame.data[index] ?? {}
              return (
                <g key={index} data-slot="chart-dot">
                  {dot({ cx: point.x, cy: point.y, index, value, payload, color: series.color })}
                </g>
              )
            }
            return (
              <circle
                key={index}
                cx={n(point.x)}
                cy={n(point.y)}
                r={style.r ?? 3}
                fill={colors.fill ?? 'var(--background)'}
                stroke={colors.stroke}
                stroke-width={style.strokeWidth}
                data-slot="chart-dot"
              />
            )
          })}
        <SeriesLabels frame={frame} series={series} lists={labelListsOf(children)} />
        {activeDot !== false && active && (
          <circle
            data-slot="chart-active-dot"
            cx={n(active.x)}
            cy={n(active.y)}
            r={activeStyle.r ?? 4}
            fill={activeColors.fill ?? series.color}
            stroke={activeStyle.stroke === undefined ? undefined : activeColors.stroke}
            stroke-width={activeStyle.strokeWidth}
          />
        )}
      </g>
    )
  }
}

/** A filled area under a series' values, or between it and the series below it in a stack. */
export function Area(handle: Handle<AreaProps>) {
  return () => {
    let found = seriesOf(handle, 'Area')
    if (!found) return null
    let { model, series } = found
    let frame = frameOf(handle)
    let {
      type = 'linear',
      fillOpacity = 0.6,
      strokeWidth = 1,
      dot = false,
      activeDot = true,
      fill,
      stroke,
    } = handle.props
    let fillColor = fill === undefined ? series.color : paintOf(frame, fill, `The fill of "${series.key}"`)
    let strokeColor = stroke === undefined ? series.color : checkColor(stroke, `The stroke of "${series.key}"`)
    let active = model.activeIndex >= 0 ? series.points[model.activeIndex] : null

    return (
      <g data-slot="chart-area" data-key={series.key} mix={seriesRule}>
        {segments(series.points).map((segment, index) => {
          let top = segment.map((point) => [point.x, point.y] as const)
          let base = segment.map((point) => [point.x0, point.y0] as const).reverse()
          return (
            <g key={index}>
              <path
                d={`${curvePath(top, type)}${curvePath(base, type, { move: false })}Z`}
                fill={fillColor}
                fill-opacity={fillOpacity}
                stroke="none"
                data-slot="chart-area-fill"
              />
              <path d={curvePath(top, type)} fill="none" stroke={strokeColor} stroke-width={strokeWidth} />
            </g>
          )
        })}
        {dot &&
          series.points.map((point, index) =>
            point ? (
              <circle key={index} cx={n(point.x)} cy={n(point.y)} r="3" fill="var(--background)" stroke={strokeColor} />
            ) : null,
          )}
        {activeDot && active && (
          <circle data-slot="chart-active-dot" cx={n(active.x)} cy={n(active.y)} r="4" fill={strokeColor} />
        )}
      </g>
    )
  }
}

function corners(radius: BarProps['radius'], negative: boolean): Corners {
  let [tl, tr, br, bl]: Corners =
    typeof radius === 'number' ? [radius, radius, radius, radius] : (radius ?? [0, 0, 0, 0])
  // A bar below zero grows down, so its far end, which the top corners round, is at the bottom.
  return negative ? [bl, br, tr, tl] : [tl, tr, br, bl]
}

export interface RectangleProps {
  x: number
  y: number
  width: number
  height: number
  /** The corners to round, or one radius for all four. */
  radius?: number | Corners
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeWidth?: number
  /** A dash pattern for the edge, such as `4`. */
  strokeDasharray?: number | string
  strokeDashoffset?: number
  /** The bar's row, which the chart's styles mark while it's inspected. */
  index?: number
  active?: boolean
  negative?: boolean
  vertical?: boolean
}

/** A bar's rectangle, with its rounded corners, as a bar's `shape` draws it: spread the shape's props onto it and change what you need. */
export function Rectangle(handle: Handle<RectangleProps>) {
  return () => {
    let { x, y, width, height, radius = 0, fill, fillOpacity, stroke, strokeWidth } = handle.props
    let { strokeDasharray, strokeDashoffset, index, active, negative, vertical } = handle.props
    let round: Corners = typeof radius === 'number' ? [radius, radius, radius, radius] : radius
    return (
      <path
        d={roundedRect(x, y, width, height, round)}
        fill={fill === undefined ? undefined : checkPaint(fill, 'The fill of a rectangle')}
        fill-opacity={fillOpacity}
        stroke={stroke === undefined ? undefined : checkPaint(stroke, 'The stroke of a rectangle')}
        stroke-width={strokeWidth}
        stroke-dasharray={
          strokeDasharray === undefined ? undefined : String(Number.parseFloat(String(strokeDasharray)))
        }
        stroke-dashoffset={strokeDashoffset}
        data-index={index}
        data-negative={negative ? '' : undefined}
        data-vertical={vertical ? '' : undefined}
        data-active={active ? '' : undefined}
        mix={barRule}
      />
    )
  }
}

/** A bar for each of a series' values, side by side with the other series or stacked on them. */
export function Bar(handle: Handle<BarProps>) {
  return () => {
    let found = seriesOf(handle, 'Bar')
    if (!found) return null
    let { model, series } = found
    let frame = frameOf(handle)
    let format = frame.format
    let { radius, label, shape, fill, stroke, strokeWidth, children } = handle.props
    let labelOptions = typeof label === 'object' ? label : {}
    let paint = fill === undefined ? series.color : paintOf(frame, fill, `The fill of "${series.key}"`)
    let strokeColor = stroke === undefined ? undefined : checkColor(stroke, `The stroke of "${series.key}"`)
    let { vertical } = model

    // A value label that would cover an earlier one stays out.
    let barLabels = series.bars.map((bar, index) => {
      let value = series.values[index]
      if (!label || !bar || value === null || value === undefined) return undefined
      let inside = labelOptions.position === 'inside'
      let text = labelOptions.formatter ? labelOptions.formatter(value) : format(value, series.key)
      let width = textWidth(text, model.fontSize)
      if (vertical) {
        let forward = !bar.negative !== inside
        let x = bar.negative ? bar.x + (inside ? 6 : -6) : bar.x + bar.width + (inside ? -6 : 6)
        let y = bar.y + bar.height / 2
        let anchor = forward ? ('start' as const) : ('end' as const)
        let box = labelBox(x, y, width, model.fontSize, anchor, 'middle')
        return { text, inside, x, y, anchor, baseline: 'middle' as const, box }
      }
      let x = bar.x + bar.width / 2
      let y = bar.negative ? bar.y + bar.height + (inside ? -6 : 6) : bar.y + (inside ? 6 : -6)
      let baseline = bar.negative !== inside ? ('hanging' as const) : ('auto' as const)
      let box = labelBox(x, y, width, model.fontSize, 'middle', baseline)
      return { text, inside, x, y, anchor: 'middle' as const, baseline, box }
    })
    let barLabelsShown = clearLabels(barLabels.map((item) => item?.box))
    return (
      <g data-slot="chart-bar" data-key={series.key} mix={seriesRule}>
        {series.bars.map((bar, index) => {
          let value = series.values[index]
          if (!bar || bar.width <= 0 || bar.height <= 0 || value === null || value === undefined) return null
          let props: BarShapeProps = {
            index,
            value,
            payload: frame.data[index] ?? {},
            x: bar.x,
            y: bar.y,
            width: bar.width,
            height: bar.height,
            radius: corners(radius, bar.negative && !vertical),
            fill: bar.own ? bar.color : paint,
            stroke: strokeColor,
            strokeWidth,
            negative: bar.negative,
            vertical,
            active: model.activeIndex === index,
          }
          return shape ? (
            <g key={index} data-slot="chart-bar-shape">
              {shape(props)}
            </g>
          ) : (
            <Rectangle key={index} {...props} />
          )
        })}
        {label &&
          barLabels.map((item, index) =>
            item && barLabelsShown[index] ? (
              <text
                key={`label${index}`}
                x={n(item.x)}
                y={n(item.y)}
                text-anchor={item.anchor}
                dominant-baseline={item.baseline}
                data-slot="chart-bar-label"
                data-inside={item.inside ? '' : undefined}
                mix={barLabelRule}
              >
                {item.text}
              </text>
            ) : null,
          )}
        <SeriesLabels frame={frame} series={series} lists={labelListsOf(children)} />
      </g>
    )
  }
}

export interface SectorProps {
  cx: number
  cy: number
  innerRadius?: number
  outerRadius: number
  startAngle: number
  endAngle: number
  /** Rounds the sector's corners, in pixels. */
  cornerRadius?: number
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeWidth?: number
  /** The slice's or ring's row, which the chart's styles mark while it's inspected. */
  index?: number
  active?: boolean
}

/** A slice or ring sector, as a pie's `shape` draws it: spread the shape's props onto it and change what you need. */
export function Sector(handle: Handle<SectorProps>) {
  return () => {
    let { cx, cy, innerRadius = 0, outerRadius, startAngle, endAngle, cornerRadius = 0 } = handle.props
    let { fill, fillOpacity, stroke, strokeWidth, index, active } = handle.props
    let d = sectorPath(cx, cy, innerRadius, outerRadius, startAngle, endAngle, cornerRadius)
    if (!d) return null
    return (
      <path
        d={d}
        fill={fill === undefined ? undefined : checkPaint(fill, 'The fill of a sector')}
        fill-opacity={fillOpacity}
        stroke={stroke === undefined ? undefined : checkPaint(stroke, 'The stroke of a sector')}
        stroke-width={strokeWidth}
        data-index={index}
        data-active={active ? '' : undefined}
        mix={sectorRule}
      />
    )
  }
}

/** The slices of a pie or donut, one per row. Several pies share a chart as rings, each with its own data. */
export function Pie(handle: Handle<PieProps>) {
  return () => {
    let model = polarOf(handle, 'Pie', 'pie')
    if (!model) return null
    let frame = frameOf(handle)
    let { dataKey, stroke = 'none', strokeWidth, label, labelLine, shape, children } = handle.props
    let strokeColor = stroke === 'none' ? 'none' : checkColor(stroke, 'The stroke of the pie')
    let sectors = model.sectors.filter((sector) => sector.dataKey === dataKey)
    let first = model.keys[0] === dataKey
    let line = labelLine ?? true

    return (
      <g data-slot="chart-pie" data-key={dataKey} mix={seriesRule}>
        {first && model.total === 0 && (
          <path
            data-slot="chart-pie-empty"
            d={sectorPath(model.cx, model.cy, model.innerRadius, model.outerRadius, 0, 360)}
            mix={trackRule}
          />
        )}
        {sectors.map((sector) => {
          let props: SectorShapeProps = {
            index: sector.row,
            value: sector.value,
            name: sector.name,
            payload: sector.payload,
            cx: model.cx,
            cy: model.cy,
            innerRadius: sector.innerRadius,
            outerRadius: sector.outerRadius,
            startAngle: sector.startAngle,
            endAngle: sector.endAngle,
            cornerRadius: sector.cornerRadius,
            fill: sector.color,
            stroke: strokeColor,
            strokeWidth,
            active: model.activeIndex === sector.row,
          }
          if (sector.startAngle === sector.endAngle) return null
          return shape ? (
            <g key={sector.row} data-slot="chart-sector-shape" data-row={sector.row}>
              {shape(props)}
            </g>
          ) : (
            <Sector key={sector.row} {...props} />
          )
        })}
        {label &&
          sectors.map((sector) => {
            if (sector.value === null || sector.startAngle === sector.endAngle) return null
            let midAngle = (sector.startAngle + sector.endAngle) / 2
            let [x, y] = polarToCartesian(model.cx, model.cy, sector.outerRadius + 20, midAngle)
            let [edgeX, edgeY] = polarToCartesian(model.cx, model.cy, sector.outerRadius, midAngle)
            let textAnchor: PieLabelProps['textAnchor'] =
              x > model.cx + 1 ? 'start' : x < model.cx - 1 ? 'end' : 'middle'
            let props: PieLabelProps = {
              index: sector.row,
              value: sector.value,
              name: sector.name,
              payload: sector.payload,
              fill: sector.color,
              cx: model.cx,
              cy: model.cy,
              x,
              y,
              midAngle,
              innerRadius: sector.innerRadius,
              outerRadius: sector.outerRadius,
              textAnchor,
              dominantBaseline: 'central',
            }
            return (
              <g key={`label${sector.row}`} data-slot="chart-pie-label">
                {line && (
                  <path
                    d={`M${n(edgeX)},${n(edgeY)}L${n(x)},${n(y)}`}
                    fill="none"
                    stroke={sector.color}
                    data-slot="chart-pie-label-line"
                  />
                )}
                {typeof label === 'function' ? (
                  label(props)
                ) : (
                  <text x={n(x)} y={n(y)} text-anchor={textAnchor} dominant-baseline="central" mix={pieLabelRule}>
                    {frame.format(sector.value, sector.dataKey)}
                  </text>
                )}
              </g>
            )
          })}
        <SectorLabels frame={frame} model={model} sectors={sectors} lists={labelListsOf(children)} fallback="inside" />
      </g>
    )
  }
}

/** A polygon through a series' values on the spokes of a radar chart. */
export function Radar(handle: Handle<RadarProps>) {
  return () => {
    let model = polarOf(handle, 'Radar', 'radar')
    let series = model?.series.find((candidate) => candidate.key === handle.props.dataKey)
    if (!model || !series) return null
    let { fillOpacity = 1, strokeWidth = 1, dot = false, fill, stroke } = handle.props
    let fillColor = fill === undefined ? series.color : checkColor(fill, `The fill of "${series.key}"`)
    let strokeColor = stroke === undefined ? 'none' : checkColor(stroke, `The stroke of "${series.key}"`)
    let points = series.points.map((point) => [point.x, point.y] as const)
    let active = model.activeIndex >= 0 ? series.points[model.activeIndex] : undefined

    return (
      <g data-slot="chart-radar" data-key={series.key} mix={seriesRule}>
        {points.length > 0 && (
          <path
            d={`${curvePath(points)}Z`}
            fill={fillColor}
            fill-opacity={fillOpacity}
            stroke={strokeColor}
            stroke-width={strokeWidth}
            data-slot="chart-radar-shape"
          />
        )}
        {dot && points.map(([x, y], index) => <circle key={index} cx={n(x)} cy={n(y)} r="3" fill={fillColor} />)}
        {active && <circle data-slot="chart-active-dot" cx={n(active.x)} cy={n(active.y)} r="4" fill={fillColor} />}
      </g>
    )
  }
}

/** A ring for each row of a radial bar chart, along the angle its value takes, or the series' part of it in a stack. */
export function RadialBar(handle: Handle<RadialBarProps>) {
  return () => {
    let model = polarOf(handle, 'RadialBar', 'radial')
    if (!model) return null
    let frame = frameOf(handle)
    let sectors = model.sectors.filter((sector) => sector.dataKey === handle.props.dataKey)

    return (
      <g data-slot="chart-radial-bar" data-key={handle.props.dataKey} mix={seriesRule}>
        {handle.props.background &&
          sectors.map((sector) => (
            <path
              key={`track${sector.row}`}
              data-slot="chart-radial-track"
              d={sectorPath(
                model.cx,
                model.cy,
                sector.innerRadius,
                sector.outerRadius,
                model.startAngle,
                model.endAngle,
              )}
              mix={trackRule}
            />
          ))}
        {sectors.map((sector) => (
          <Sector
            key={sector.row}
            cx={model.cx}
            cy={model.cy}
            innerRadius={sector.innerRadius}
            outerRadius={sector.outerRadius}
            startAngle={sector.startAngle}
            endAngle={sector.endAngle}
            cornerRadius={sector.cornerRadius}
            fill={sector.color}
            index={sector.row}
            active={model.activeIndex === sector.row}
          />
        ))}
        <SectorLabels
          frame={frame}
          model={model}
          sectors={sectors}
          lists={labelListsOf(handle.props.children)}
          fallback="insideStart"
        />
      </g>
    )
  }
}

/** Rings and spokes behind a radar, pie or radial bar chart. */
export function PolarGrid(handle: Handle<PolarGridProps>) {
  return () => {
    let model = polarOf(handle, 'PolarGrid')
    if (!model) return null
    let { radialLines = true, polarRadius, fill, stroke } = handle.props
    let gridType = handle.props.gridType ?? (model.type === 'radial' ? 'circle' : 'polygon')
    let radii = polarRadius ? polarRadius.map((radius) => radius * model.radiusScale) : model.gridRadii
    let fills = (Array.isArray(fill) ? fill : fill === undefined ? [] : [fill]).map((color) =>
      checkColor(color, 'A polar grid fill'),
    )
    let strokeColor = stroke === undefined || stroke === 'none' ? stroke : checkColor(stroke, 'The polar grid stroke')
    let angles = model.spokes.map((spoke) => spoke.angle)
    let ring = (radius: number) =>
      gridType === 'circle' || angles.length < 3
        ? sectorPath(model.cx, model.cy, 0, radius, 0, 360)
        : `${curvePath(angles.map((angle) => polarToCartesian(model.cx, model.cy, radius, angle)))}Z`

    return (
      <g data-slot="chart-polar-grid" mix={gridRule} stroke={strokeColor}>
        {radii.map((radius, index) => (
          <path key={`ring${index}`} d={ring(radius)} fill={fills[index] ?? 'none'} data-slot="chart-polar-grid-ring" />
        ))}
        {radialLines &&
          angles.map((angle, index) => {
            let [x, y] = polarToCartesian(model.cx, model.cy, model.outerRadius, angle)
            return <line key={`spoke${index}`} x1={n(model.cx)} y1={n(model.cy)} x2={n(x)} y2={n(y)} />
          })}
      </g>
    )
  }
}

/** The category labels around a radar chart, at the end of each spoke. */
export function PolarAngleAxis(handle: Handle<PolarAngleAxisProps>) {
  return () => {
    let model = polarOf(handle, 'PolarAngleAxis')
    let { tick = true, tickFormatter } = handle.props
    if (!model || !tick) return null
    // Each label stays on the surface, and one that would cover another stays out.
    let labels = model.spokes.map((spoke, index) => {
      let text = tickFormatter ? tickFormatter(spoke.value, index) : categoryText(model.config, spoke.value)
      let [x, y] = polarToCartesian(model.cx, model.cy, model.outerRadius + angleLabelGap, spoke.angle)
      let { anchor, baseline } = angleLabelPlace(spoke.angle)
      let box = labelBox(x, y, textWidth(text, model.fontSize), model.fontSize, anchor, baseline)
      let dx = shiftInto(box, model.bounds)
      return { text, x: x + dx, y, box: { ...box, x: box.x + dx } }
    })
    let shown = clearLabels(labels.map((label) => label.box))

    return (
      <g data-slot="chart-polar-angle-axis" mix={axisRule}>
        {model.spokes.map((spoke, index) => {
          let [x, y] = polarToCartesian(model.cx, model.cy, model.outerRadius + angleLabelGap, spoke.angle)
          let { anchor, baseline } = angleLabelPlace(spoke.angle)
          if (typeof tick === 'function') {
            return (
              <g key={index} data-slot="chart-tick">
                {tick({ index, value: spoke.value, x, y, textAnchor: anchor, dominantBaseline: baseline })}
              </g>
            )
          }
          let label = labels[index]!
          if (!shown[index]) return null
          return (
            <text
              key={index}
              x={n(label.x)}
              y={n(label.y)}
              text-anchor={anchor}
              dominant-baseline={baseline}
              data-slot="chart-tick"
            >
              {label.text}
            </text>
          )
        })}
      </g>
    )
  }
}

/** The value labels along one spoke of a radar chart, at the value ticks its rings mark. */
export function PolarRadiusAxis(handle: Handle<PolarRadiusAxisProps>) {
  return () => {
    let model = polarOf(handle, 'PolarRadiusAxis')
    if (!model) return null
    let format = handle.context.get(ChartContainer)?.format ?? String
    let { angle = 0, orientation = 'right', axisLine = true, tick = true, tickFormatter, stroke } = handle.props
    let color = stroke === undefined ? undefined : checkColor(stroke, 'The polar radius axis stroke')
    let anchor = orientation === 'middle' ? 'middle' : orientation === 'left' ? 'end' : 'start'
    let [x1, y1] = polarToCartesian(model.cx, model.cy, model.innerRadius, angle)
    let [x2, y2] = polarToCartesian(model.cx, model.cy, model.outerRadius, angle)
    // Each label runs across the spoke, a line high along it: from the outermost in, one too close to the last stays out.
    let shownTicks = model.radiusTicks.map(() => false)
    let kept: number | undefined
    for (let index = model.radiusTicks.length - 1; index >= 0; index--) {
      let radius = model.radiusTicks[index]!.radius
      if (kept === undefined || Math.abs(kept - radius) >= model.fontSize) {
        shownTicks[index] = true
        kept = radius
      }
    }

    return (
      <g
        data-slot="chart-polar-radius-axis"
        style={color === undefined ? undefined : { '--chart-axis': color }}
        mix={radiusAxisRule}
      >
        {axisLine && <line x1={n(x1)} y1={n(y1)} x2={n(x2)} y2={n(y2)} data-slot="chart-axis-line" />}
        {tick &&
          model.radiusTicks.map((item, index) => {
            if (!shownTicks[index]) return null
            let [x, y] = polarToCartesian(model.cx, model.cy, item.radius, angle)
            return (
              <text
                key={item.value}
                x={n(x)}
                y={n(y)}
                text-anchor={anchor}
                dominant-baseline="middle"
                transform={`rotate(${n(90 - angle)}, ${n(x)}, ${n(y)})`}
                data-slot="chart-tick"
              >
                {tickFormatter ? tickFormatter(item.value, index) : format(item.value)}
              </text>
            )
          })}
      </g>
    )
  }
}

/** Prints a field at each bar, point, slice or ring of the series it's in: put it inside a Bar, Line, Pie or RadialBar. */
export function LabelList(_handle: Handle<LabelListProps>) {
  return () => null
}

/** Colors the bar of its row: put one per row inside a Bar, in the order of the rows. */
export function Cell(_handle: Handle<CellProps>) {
  return () => null
}

/**
 * A gradient that an Area's or Bar's `fill="url(#<id>)"` names. Put it among
 * the chart's parts. Its id stays the chart's own, so two charts on a page can
 * both name theirs `fillDesktop`.
 */
export function LinearGradient(handle: Handle<LinearGradientProps>) {
  return () => {
    let frame = frameOf(handle)
    let { id, x1 = 0, y1 = 0, x2 = 0, y2 = 1, stops } = handle.props
    checkKey(id, 'The gradient id')
    return (
      <defs>
        <linearGradient id={`${frame.id}-${id}`} x1={x1} y1={y1} x2={x2} y2={y2}>
          {stops.map((stop, index) => (
            <stop
              key={index}
              offset={typeof stop.offset === 'number' ? stop.offset : `${Number.parseFloat(stop.offset)}%`}
              stop-color={checkColor(stop.color, `The color of stop ${index + 1} of "${id}"`)}
              stop-opacity={stop.opacity ?? 1}
            />
          ))}
        </linearGradient>
      </defs>
    )
  }
}

function labelListsOf(children: RemixNode): LabelListProps[] {
  return propsOf<LabelListProps>(partsOf(children), LabelList)
}

/** The text of a label: its field, or the value, through its formatter or the chart's number format. */
function labelText(frame: FrameState, list: LabelListProps, payload: object, value: unknown, key: string) {
  let raw = list.dataKey === undefined ? value : field(payload, list.dataKey)
  if (list.formatter) return String(list.formatter(raw) ?? '')
  if (typeof raw === 'number') return frame.format(raw, key)
  return raw === null || raw === undefined ? '' : String(raw)
}

function labelStyle(list: LabelListProps) {
  return list.fill === undefined ? undefined : { '--chart-label': checkColor(list.fill, 'The fill of a label list') }
}

type Box = { x: number; y: number; width: number; height: number }

/** Where a label goes beside or inside a box, as Recharts' LabelList puts it: beyond a negative bar's far end, too. */
function boxLabel(box: Box, position: LabelPosition, offset: number, flip: 'x' | 'y' | undefined) {
  let swap: Partial<Record<LabelPosition, LabelPosition>> =
    flip === 'y'
      ? { top: 'bottom', bottom: 'top' }
      : flip === 'x'
        ? { left: 'right', right: 'left', insideLeft: 'insideRight', insideRight: 'insideLeft' }
        : {}
  let place = swap[position] ?? position
  let middleX = box.x + box.width / 2
  let middleY = box.y + box.height / 2
  switch (place) {
    case 'bottom':
      return { x: middleX, y: box.y + box.height + offset, anchor: 'middle', baseline: 'hanging' } as const
    case 'left':
      return { x: box.x - offset, y: middleY, anchor: 'end', baseline: 'middle' } as const
    case 'right':
      return { x: box.x + box.width + offset, y: middleY, anchor: 'start', baseline: 'middle' } as const
    case 'inside':
      return { x: middleX, y: middleY, anchor: 'middle', baseline: 'middle' } as const
    case 'insideLeft':
      return { x: box.x + offset, y: middleY, anchor: 'start', baseline: 'middle' } as const
    case 'insideRight':
      return { x: box.x + box.width - offset, y: middleY, anchor: 'end', baseline: 'middle' } as const
    default:
      return { x: middleX, y: box.y - offset, anchor: 'middle', baseline: 'auto' } as const
  }
}

/** The LabelList text of a Bar's or Line's values. */
function SeriesLabels(handle: Handle<{ frame: FrameState; series: SeriesModel; lists: LabelListProps[] }>) {
  return () => {
    let { frame, series, lists } = handle.props
    let model = frame.model
    if (lists.length === 0 || model.kind !== 'cartesian') return null
    return (
      <>
        {lists.map((list, listIndex) => {
          let inside = (list.position ?? 'top').startsWith('inside')
          let fontSize = list.fontSize ?? model.fontSize
          // Each label stays on the surface, and one that would cover an earlier one stays out.
          let labels = series.values.map((value, index) => {
            let bar = series.bars[index]
            let point = series.points[index]
            if (value === null || value === undefined || (!bar && !point)) return undefined
            let place = boxLabel(
              bar ?? { x: point!.x, y: point!.y, width: 0, height: 0 },
              list.position ?? 'top',
              list.offset ?? 5,
              bar?.negative ? (model.vertical ? 'x' : 'y') : undefined,
            )
            let text = labelText(frame, list, frame.data[index] ?? {}, value, series.key)
            let box = labelBox(place.x, place.y, textWidth(text, fontSize), fontSize, place.anchor, place.baseline)
            let dx = shiftInto(box, model.bounds)
            return { ...place, text, x: place.x + dx, box: { ...box, x: box.x + dx } }
          })
          let shown = clearLabels(labels.map((label) => label?.box))
          return (
            <g key={listIndex} data-slot="chart-label-list" style={labelStyle(list)} mix={labelListRule}>
              {labels.map((label, index) =>
                label && shown[index] ? (
                  <text
                    key={index}
                    x={n(label.x)}
                    y={n(label.y)}
                    text-anchor={label.anchor}
                    dominant-baseline={label.baseline}
                    font-size={list.fontSize}
                    data-inside={inside ? '' : undefined}
                  >
                    {label.text}
                  </text>
                ) : null,
              )}
            </g>
          )
        })}
      </>
    )
  }
}

/** The LabelList text of a Pie's slices or a RadialBar's rings: on the slice, beyond it, or along the ring from its start. */
function SectorLabels(
  handle: Handle<{
    frame: FrameState
    model: PolarModel
    sectors: SectorModel[]
    lists: LabelListProps[]
    fallback: LabelPosition
  }>,
) {
  return () => {
    let { frame, model, sectors, lists, fallback } = handle.props
    if (lists.length === 0) return null
    return (
      <>
        {lists.map((list, listIndex) => {
          let position = list.position ?? fallback
          let offset = list.offset ?? 5
          let fontSize = list.fontSize ?? model.fontSize
          // A label on or beyond its slice that would cover an earlier one stays out; one along its ring has the ring.
          let boxes = sectors.map((sector) => {
            if (sector.startAngle === sector.endAngle || position === 'insideStart') return undefined
            let text = labelText(frame, list, sector.payload, sector.value, sector.dataKey)
            let outside = position === 'outside'
            let radius = outside ? sector.outerRadius + offset : (sector.innerRadius + sector.outerRadius) / 2
            let [x, y] = polarToCartesian(model.cx, model.cy, radius, (sector.startAngle + sector.endAngle) / 2)
            let anchor: 'start' | 'middle' | 'end' = outside
              ? x > model.cx + 1
                ? 'start'
                : x < model.cx - 1
                  ? 'end'
                  : 'middle'
              : 'middle'
            return labelBox(x, y, textWidth(text, fontSize), fontSize, anchor, 'central')
          })
          let shown = clearLabels(boxes)
          return (
            <g key={listIndex} data-slot="chart-label-list" style={labelStyle(list)} mix={labelListRule}>
              {sectors.map((sector, index) => {
                if (position !== 'insideStart' && !shown[index]) return null
                if (sector.startAngle === sector.endAngle) return null
                let text = labelText(frame, list, sector.payload, sector.value, sector.dataKey)
                let middle = (sector.innerRadius + sector.outerRadius) / 2
                if (position === 'insideStart') {
                  // Along the ring, from just past its start, as Recharts draws a radial label.
                  let direction = sector.endAngle >= sector.startAngle ? 1 : -1
                  let start = sector.startAngle + (direction * offset * 180) / (Math.PI * Math.max(middle, 1))
                  let [x0, y0] = polarToCartesian(model.cx, model.cy, middle, start)
                  let [x1, y1] = polarToCartesian(model.cx, model.cy, middle, start + direction * 359)
                  let id = `${frame.id}-label-${listIndex}-${sector.dataKey}-${sector.row}`
                  return (
                    <g key={sector.row}>
                      <defs>
                        <path
                          id={id}
                          d={`M${n(x0)},${n(y0)}A${n(middle)},${n(middle)} 0 1 ${direction > 0 ? 0 : 1} ${n(x1)},${n(y1)}`}
                        />
                      </defs>
                      <text dominant-baseline="central" font-size={list.fontSize} data-inside="">
                        <textPath href={`#${id}`}>{text}</textPath>
                      </text>
                    </g>
                  )
                }
                let angle = (sector.startAngle + sector.endAngle) / 2
                let outside = position === 'outside'
                let [x, y] = polarToCartesian(model.cx, model.cy, outside ? sector.outerRadius + offset : middle, angle)
                let anchor = outside ? (x > model.cx + 1 ? 'start' : x < model.cx - 1 ? 'end' : 'middle') : 'middle'
                return (
                  <text
                    key={sector.row}
                    x={n(x)}
                    y={n(y)}
                    text-anchor={anchor}
                    dominant-baseline="central"
                    font-size={list.fontSize}
                    data-inside={outside ? undefined : ''}
                  >
                    {text}
                  </text>
                )
              })}
            </g>
          )
        })}
      </>
    )
  }
}

/** Text at the center of a pie, donut, radar or radial bar chart, or of the plot, such as a total. */
export function ChartCenterLabel(handle: Handle<ChartCenterLabelProps>) {
  return () => {
    let frame = handle.context.get(ChartFrame)
    if (!frame) throw new ChartError('ChartCenterLabel must be inside a chart, such as a PieChart.')
    let { value, caption, size = 'default', content } = handle.props
    let viewBox = frame.center
    if (content) return <g data-slot="chart-center-label">{content(viewBox)}</g>
    let x = n(viewBox.cx)
    let valueY = caption ? viewBox.cy - 8 : viewBox.cy
    // The largest font size at which each line fits the room on both sides of the center, bold digits a little wider.
    let bounds = labelBounds(frame.size)
    let room = 2 * Math.max(0, Math.min(viewBox.cx - bounds.left, bounds.right - viewBox.cx))
    let fit = (text: string | number, weight: number) =>
      `--chart-center-fit: ${n(room / Math.max(1, textWidth(String(text), weight)))}px`

    return (
      <text x={x} y={n(viewBox.cy)} text-anchor="middle" dominant-baseline="middle" data-slot="chart-center-label">
        {value !== undefined && (
          <tspan x={x} y={n(valueY)} data-size={size} style={fit(value, 1.1)} mix={centerValueRule}>
            {value}
          </tspan>
        )}
        {caption !== undefined && (
          <tspan x={x} y={n(valueY + 24)} style={fit(caption, 1)} mix={centerCaptionRule}>
            {caption}
          </tspan>
        )}
      </text>
    )
  }
}

// ---------------------------------------------------------------------------
// Tooltip and legend.

/**
 * Shows the row the pointer or keyboard inspects, next to it inside the
 * chart. Put it among the chart's parts. Its content reads the row from the
 * chart, so `content` can be any part of yours that calls
 * `getChartTooltip(handle)`.
 */
export function ChartTooltip(handle: Handle<ChartTooltipProps>) {
  let box: HTMLElement | null = null
  let placed = false

  function place(frame: FrameState) {
    if (!box || !frame.anchor) return
    let surface = box.offsetParent
    if (!(surface instanceof HTMLElement)) return
    let scale = frame.size.width > 0 ? surface.clientWidth / frame.size.width : 1
    let [width, height] = [box.offsetWidth, box.offsetHeight]
    let position = computePosition(
      { x: frame.anchor.x * scale, y: frame.anchor.y * scale, width: 0, height: 0 },
      { width, height },
      { x: 0, y: 0, width: surface.clientWidth, height: surface.clientHeight },
      { side: 'inline-end', align: 'start', sideOffset: 10, alignOffset: 10, collisionPadding: 0, dir: frame.dir },
    )
    // Too wide for either side of the row, it still stays inside the chart, over the row.
    let x = Math.max(0, Math.min(position.x, surface.clientWidth - width))
    let y = Math.max(0, Math.min(position.y, surface.clientHeight - height))
    let translate = `${Math.round(x)}px ${Math.round(y)}px`
    if (placed) {
      box.style.setProperty('translate', translate)
      return
    }
    // It opens where it points, rather than gliding there from where it closed.
    box.style.setProperty('transition', 'none')
    box.style.setProperty('translate', translate)
    void box.offsetWidth
    box.style.removeProperty('transition')
    placed = true
  }

  return () => {
    let frame = handle.context.get(ChartFrame)
    if (!frame) throw new ChartError('ChartTooltip must be inside a chart, such as a BarChart.')
    let { tooltip, running } = frame
    if (!running) return null
    if (tooltip.active) handle.queueTask(() => place(frame))
    else placed = false

    return (
      <div
        data-slot="chart-tooltip"
        aria-hidden="true"
        data-open={tooltip.active ? '' : undefined}
        data-closed={tooltip.active ? undefined : ''}
        mix={[tooltipBoxRule, ref((node) => (box = node))]}
      >
        {tooltip.payload.length > 0 ? (handle.props.content ?? <ChartTooltipContent />) : null}
      </div>
    )
  }
}

export interface ChartTooltipContentProps extends Props<'div'> {
  /** Whether it shows; defaults to whether the chart inspects a row. */
  active?: boolean
  /** The values to show; defaults to the row the chart inspects. */
  payload?: ChartPayloadItem[]
  /** The row's category; defaults to the chart's. */
  label?: unknown
  /** The swatch beside each value (defaults to `'dot'`). */
  indicator?: 'dot' | 'line' | 'dashed'
  hideLabel?: boolean
  hideIndicator?: boolean
  /** Turns the label into what shows, given the label text and the payload. */
  labelFormatter?: (label: string | undefined, payload: ChartPayloadItem[]) => RemixNode
  /** Renders one value your way, in place of its swatch, name and number. */
  formatter?: (
    value: number | string,
    name: string,
    item: ChartPayloadItem,
    index: number,
    payload: object,
  ) => RemixNode
  /** One color for every swatch, in place of each series' color. */
  color?: string
  /** The config or row key for each value's name, such as `browser`. */
  nameKey?: string
  /** The config or row key for the label, such as `visitors`. */
  labelKey?: string
}

/** Reads the row a chart inspects, for your own tooltip content. */
export function getChartTooltip(handle: Handle<any, any>): ChartTooltipState {
  return handle.context.get(ChartFrame)?.tooltip ?? { active: false, index: -1, label: undefined, payload: [] }
}

function configOf(handle: Handle<any, any>): ContainerState | undefined {
  return handle.context.get(ChartContainer)
}

/** The tooltip's box: the category, then a swatch, a name and a value for each series. */
export function ChartTooltipContent(handle: Handle<ChartTooltipContentProps>) {
  return () => {
    let container = configOf(handle)
    let config = container?.config ?? {}
    let format = handle.context.get(ChartFrame)?.format ?? container?.format ?? String
    let state = getChartTooltip(handle)
    let {
      active = state.active,
      payload = state.payload,
      label = state.label,
      indicator = 'dot',
      hideLabel = false,
      hideIndicator = false,
      labelFormatter,
      formatter,
      color,
      nameKey,
      labelKey,
      mix,
      ...props
    } = handle.props
    let [first] = payload
    if (!active || first === undefined) return null
    let swatchColor = color === undefined ? undefined : checkColor(color, 'The tooltip color')

    let key = labelKey ?? first.dataKey ?? first.name ?? 'value'
    let labelText =
      !labelKey && typeof label === 'string' ? categoryText(config, label) : configFor(config, first, key)?.label
    let tooltipLabel = hideLabel ? null : labelFormatter ? (
      <div data-slot="chart-tooltip-label" mix={tooltipLabelRule}>
        {labelFormatter(labelText, payload)}
      </div>
    ) : labelText ? (
      <div data-slot="chart-tooltip-label" mix={tooltipLabelRule}>
        {labelText}
      </div>
    ) : null
    let nestLabel = payload.length === 1 && indicator !== 'dot'

    return (
      <div data-slot="chart-tooltip-content" {...props} mix={[tooltipContentRule, mix]}>
        {nestLabel ? null : tooltipLabel}
        <div mix={tooltipItemsRule}>
          {payload.map((item, index) => {
            let itemConfig = configFor(config, item, nameKey ?? item.name ?? item.dataKey ?? 'value')
            let Icon = itemConfig?.icon
            // shadcn's order: the tooltip's color, the row's fill, then the series'. A payload you pass
            // may hold any color, so it's checked like the config's.
            let rowFill = field(item.payload, 'fill')
            let indicatorColor =
              swatchColor ??
              checkColor(typeof rowFill === 'string' ? rowFill : item.color, `The color of "${item.name}"`)
            return (
              <div
                key={`${item.dataKey}-${item.name}`}
                data-slot="chart-tooltip-item"
                data-indicator={indicator}
                mix={tooltipItemRule}
              >
                {formatter && item.value !== null ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {Icon ? (
                      <Icon />
                    ) : hideIndicator ? null : (
                      <div
                        data-slot="chart-tooltip-indicator"
                        data-indicator={indicator}
                        data-nested={nestLabel ? '' : undefined}
                        style={{ '--color-bg': indicatorColor, '--color-border': indicatorColor }}
                        mix={indicatorRule}
                      />
                    )}
                    <div data-nested={nestLabel ? '' : undefined} mix={tooltipRowRule}>
                      <div mix={tooltipNameRule}>
                        {nestLabel ? tooltipLabel : null}
                        <span data-slot="chart-tooltip-name">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value !== null && (
                        <span data-slot="chart-tooltip-value" mix={tooltipValueRule}>
                          {typeof item.value === 'number' ? format(item.value, item.dataKey) : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }
}

/** Holds the legend above or below the chart. Put it among the chart's parts. */
export function ChartLegend(handle: Handle<ChartLegendProps>) {
  return () => {
    let frame = handle.context.get(ChartFrame)
    if (!frame) throw new ChartError('ChartLegend must be inside a chart, such as a BarChart.')
    return (
      <div data-slot="chart-legend" data-vertical-align={handle.props.verticalAlign ?? 'bottom'}>
        {handle.props.content ?? <ChartLegendContent />}
      </div>
    )
  }
}

export interface ChartLegendContentProps extends Props<'div'> {
  /** The items; defaults to the chart's series, or its slices and rings. */
  payload?: ChartPayloadItem[]
  /** Whether to show the color swatch instead of the config's icon. */
  hideIcon?: boolean
  /** The config or row key for each item's name, such as `browser`. */
  nameKey?: string
  /** Defaults to the legend's. */
  verticalAlign?: 'top' | 'bottom'
}

/** The legend's list: a swatch or icon and a label for each series, slice or ring. */
export function ChartLegendContent(handle: Handle<ChartLegendContentProps>) {
  return () => {
    let config = configOf(handle)?.config ?? {}
    let frame = handle.context.get(ChartFrame)
    let {
      payload = frame?.legend ?? [],
      hideIcon = false,
      nameKey,
      verticalAlign = frame?.legendAlign ?? 'bottom',
      mix,
      ...props
    } = handle.props
    if (payload.length === 0) return null

    return (
      <div data-slot="chart-legend-content" data-vertical-align={verticalAlign} {...props} mix={[legendRule, mix]}>
        <ul role="list" mix={legendListRule}>
          {payload.map((item) => {
            let itemConfig = configFor(config, item, nameKey ?? item.dataKey ?? 'value')
            let Icon = itemConfig?.icon
            return (
              <li key={`${item.dataKey}-${item.name}`} data-slot="chart-legend-item" mix={legendItemRule}>
                {Icon && !hideIcon ? (
                  <Icon />
                ) : (
                  <span
                    data-slot="chart-legend-swatch"
                    aria-hidden="true"
                    style={{ '--color-bg': checkColor(item.color, `The color of "${item.name}"`) }}
                    mix={swatchRule}
                  />
                )}
                <span>{itemConfig?.label ?? item.name}</span>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }
}

// ---------------------------------------------------------------------------
// The roots and their layout.

type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'radar' | 'radial'

const chartNames: Record<ChartType, string> = {
  line: 'Line chart',
  area: 'Area chart',
  bar: 'Bar chart',
  pie: 'Pie chart',
  radar: 'Radar chart',
  radial: 'Radial bar chart',
}

interface ChartRootProps {
  /** The rows to draw. */
  data?: ChartData
  /** Space around the chart, in pixels (each side defaults to `5`). */
  margin?: Partial<Margin>
  /** Names the chart for assistive technology (defaults to the kind of chart, such as "Bar chart"). */
  'aria-label'?: string
  /** Names the chart by the id of a visible title, such as the card's. */
  'aria-labelledby'?: string
  /** Describes the chart for assistive technology, in place of the summary it writes from the data, such as for your language. */
  summary?: string
  /** Tells keyboard users what the arrow keys do, once the chart runs (defaults to an English sentence). */
  keyboardHint?: string
  /** Shows where the data has no rows (defaults to "No data"). */
  emptyLabel?: string
  /** Turns a value into text for the table, the summary and the tooltip (defaults to the container's number format). */
  valueFormatter?: (value: number, dataKey: string) => string
  children?: RemixNode
}

export interface CartesianChartProps extends ChartRootProps {
  /** The gap between the bars of a category, in pixels (defaults to `4`). */
  barGap?: number
  /** The gap at each side of a category's bars, in pixels or as a percentage of the category (defaults to `'10%'`). */
  barCategoryGap?: number | `${number}%`
  /** `'vertical'` runs the categories down the Y axis and the values along the X axis, for horizontal bars (defaults to `'horizontal'`). */
  layout?: 'horizontal' | 'vertical'
  /** `'expand'` draws each stack as shares of its row's total, from 0 to 1, as Recharts does (defaults to `'none'`). */
  stackOffset?: 'none' | 'expand'
}

export interface PolarChartProps extends ChartRootProps {
  /** The center, in pixels or as a percentage of the width or height (defaults to `'50%'`). */
  cx?: number | `${number}%`
  cy?: number | `${number}%`
}

export interface RadarChartProps extends PolarChartProps {
  innerRadius?: number | `${number}%`
  /** In pixels or as a percentage of the largest radius that fits (defaults to `'80%'`). */
  outerRadius?: number | `${number}%`
  /** Where the first spoke points, in degrees (defaults to `90`, twelve o'clock). */
  startAngle?: number
  /** Where the spokes end (defaults to `-270`, so they go clockwise). */
  endAngle?: number
}

export interface RadialBarChartProps extends PolarChartProps {
  /** In pixels or as a percentage of the largest radius that fits (defaults to `'30%'`). */
  innerRadius?: number | `${number}%`
  /** (defaults to `'100%'`). */
  outerRadius?: number | `${number}%`
  /** Where every ring starts, in degrees from three o'clock counterclockwise (defaults to `0`). */
  startAngle?: number
  /** Where the largest value ends (defaults to `360`). */
  endAngle?: number
  /** The values that span the angle (defaults to 0 up to the largest value). */
  domain?: [number, number]
  /** The gap between rings, in pixels or as a percentage of a ring (defaults to `'10%'` at each side). */
  barCategoryGap?: number | `${number}%`
}

interface Size {
  width: number
  height: number
  fontSize: number
  /** How far the chart's parent reaches past the surface on each side, where labels may still draw. */
  room: { left: number; right: number; top: number; bottom: number }
}

const noRoom: Size['room'] = { left: 0, right: 0, top: 0, bottom: 0 }

interface CategoryModel {
  index: number
  value: unknown
  /** The middle of the category along its axis: across in a horizontal layout, down in a vertical one. */
  center: number
  /** The start and width of its band along that axis. */
  start: number
  band: number
}

interface BarModel {
  x: number
  y: number
  width: number
  height: number
  negative: boolean
  /** The bar's color: its cell's, its row's `fill`, or the series'. */
  color: string
  /** Whether a cell or the row's `fill` gives the bar its own color. */
  own: boolean
}

interface SeriesModel {
  key: string
  kind: 'line' | 'area' | 'bar' | 'radar'
  color: string
  values: (number | null)[]
  /** Each value's point, and its base: below it in a horizontal layout, left of it in a vertical one. */
  points: ({ x: number; y: number; x0: number; y0: number } | null)[]
  bars: (BarModel | null)[]
}

interface CartesianModel {
  kind: 'cartesian'
  type: ChartType
  config: ChartConfig
  format: (value: number) => string
  fontSize: number
  /** The chart's whole width. */
  width: number
  /** Where labels may draw. */
  bounds: LabelBounds
  /** Where the category axis's labels may draw: beside the plot only where no Y axis takes the room. */
  tickBounds: LabelBounds
  vertical: boolean
  plot: { left: number; top: number; right: number; bottom: number }
  categories: CategoryModel[]
  ticks: number[]
  /** Where a value lands on the value axis: a y in a horizontal layout, an x in a vertical one. */
  value: (value: number) => number
  series: SeriesModel[]
  activeIndex: number
}

interface SectorModel {
  /** The row it shows, which the keyboard and the pointer inspect: its slice's place among every pie's, or its ring. */
  row: number
  /** Its row in its own data. */
  index: number
  value: number | null
  name: string
  /** The value's key, such as `visitors`, which several pies or stacked radial bars tell apart. */
  dataKey: string
  payload: object
  color: string
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  cornerRadius: number
}

interface PolarModel {
  kind: 'polar'
  type: ChartType
  config: ChartConfig
  fontSize: number
  /** Where labels may draw. */
  bounds: LabelBounds
  cx: number
  cy: number
  innerRadius: number
  outerRadius: number
  /** How much radii in pixels shrank to fit, such as a grid's `polarRadius`. */
  radiusScale: number
  startAngle: number
  endAngle: number
  spokes: { index: number; angle: number; value: unknown }[]
  gridRadii: number[]
  /** A radar's value ticks and their radii, from the center out. */
  radiusTicks: { value: number; radius: number }[]
  series: { key: string; color: string; values: (number | null)[]; points: { x: number; y: number }[] }[]
  sectors: SectorModel[]
  /** The value keys of the pies or radial bars, in order. */
  keys: string[]
  /** How many rows the keyboard steps through: slices, rings or spokes. */
  rows: number
  /** Above 0 when a slice or ring has a value, so 0 means an empty pie. */
  total: number
  activeIndex: number
}

type ChartModel = CartesianModel | PolarModel

interface Inspected {
  index: number
  source: 'pointer' | 'keyboard'
}

interface FrameState {
  model: ChartModel
  /** Turns a value into text, by the chart's valueFormatter or the container's locale. */
  format: (value: number, dataKey: string) => string
  size: Size
  running: boolean
  dir: 'ltr' | 'rtl'
  tooltip: ChartTooltipState
  anchor: { x: number; y: number } | null
  legend: ChartPayloadItem[]
  legendAlign: 'top' | 'bottom'
  center: ChartCenterLabelViewBox
  /** The chart's own id, which its gradients' and labels' ids start with. */
  id: string
  /** The chart's rows, which a shape, dot or label gets as its payload. */
  data: ChartData
  /** The ids of its LinearGradient parts. */
  gradients: Set<string>
}

function cartesianOf(handle: Handle<any, any>, part: string): CartesianModel | undefined {
  let frame: FrameState | undefined = handle.context.get(ChartFrame)
  if (!frame) throw new ChartError(`${part} must be inside a line, area or bar chart.`)
  return frame.model.kind === 'cartesian' ? frame.model : undefined
}

function polarOf(handle: Handle<any, any>, part: string, type?: ChartType): PolarModel | undefined {
  let frame: FrameState | undefined = handle.context.get(ChartFrame)
  if (!frame) throw new ChartError(`${part} must be inside a pie, radar or radial bar chart.`)
  return frame.model.kind === 'polar' && (type === undefined || frame.model.type === type) ? frame.model : undefined
}

function isElement(node: unknown): node is RemixElement {
  return typeof node === 'object' && node !== null && '$rmx' in node
}

/** The chart's parts, through arrays and fragments. Parts inside your own components can't be read. */
function partsOf(node: unknown, out: RemixElement[] = []): RemixElement[] {
  if (Array.isArray(node)) for (let child of node) partsOf(child, out)
  else if (isElement(node)) {
    if (node.type === Fragment) partsOf(node.props.children, out)
    else out.push(node)
  }
  return out
}

function propsOf<P>(parts: RemixElement[], type: unknown): P[] {
  return parts.filter((part) => part.type === type).map((part) => part.props as P)
}

function percentOf(value: number | `${number}%` | undefined, total: number, fallback: number) {
  if (value === undefined) return fallback
  return typeof value === 'number' ? value : (total * Number.parseFloat(value)) / 100
}

interface LayoutInput {
  type: ChartType
  props: CartesianChartProps & RadarChartProps & RadialBarChartProps
  parts: RemixElement[]
  config: ChartConfig
  format: (value: number) => string
  size: Size
  activeIndex: number
}

function checkSeriesKeys(keys: string[]) {
  let seen = new Set<string>()
  for (let key of keys) {
    checkKey(key, 'The series dataKey')
    if (seen.has(key)) throw new ChartError(`Two series share the dataKey "${key}". Give each series its own key.`)
    seen.add(key)
  }
}

/** The gradient a fill names, such as `fillDesktop` in `url(#fillDesktop)`, or undefined for a color. */
function gradientOf(fill: unknown): string | undefined {
  return typeof fill === 'string' ? /^url\(#([\w-]+)\)$/.exec(fill.trim())?.[1] : undefined
}

/** A row's own color, from its `fill` field, as Recharts reads it for the row's bar, slice or ring. */
function rowColor(row: object | undefined, what: string): string | undefined {
  let fill = row === undefined ? undefined : field(row, 'fill')
  return fill === undefined ? undefined : checkColor(fill, what)
}

function layoutCartesian({ type, props, parts, config, format, size, activeIndex }: LayoutInput): CartesianModel {
  let data = checkData(props.data ?? [], chartNames[type])
  let seriesProps = parts.flatMap((part) =>
    part.type === Line || part.type === Area || part.type === Bar
      ? [
          {
            kind: part.type === Line ? 'line' : part.type === Area ? 'area' : 'bar',
            ...(part.props as BarProps & AreaProps),
          } as const,
        ]
      : [],
  )
  checkSeriesKeys(seriesProps.map((series) => series.dataKey))
  let vertical = props.layout === 'vertical'
  let [xAxis = {} as XAxisProps] = propsOf<XAxisProps>(parts, XAxis)
  let [yAxis] = propsOf<YAxisProps>(parts, YAxis)
  let hasXAxis = parts.some((part) => part.type === XAxis)
  let margin: Margin = { top: 5, right: 5, bottom: 5, left: 5, ...props.margin }
  let { width, height, fontSize } = size
  let categoryKey = vertical ? yAxis?.dataKey : xAxis.dataKey
  let categoryValue = (row: object, index: number) => (categoryKey === undefined ? index : field(row, categoryKey))

  // Values, stacked where series share a stack id: positive values up from zero, negative ones down.
  let stacks = new Map<string, { up: number[]; down: number[] }>()
  let columns = seriesProps.map((series) => {
    let values = data.map((row, index) => readValue(row, series.dataKey, index))
    let stack = series.stackId === undefined ? undefined : stacks.get(series.stackId)
    if (series.stackId !== undefined && !stack) {
      stack = { up: data.map(() => 0), down: data.map(() => 0) }
      stacks.set(series.stackId, stack)
    }
    let ranges = values.map((value, row): [number, number] | null => {
      if (value === null) return null
      if (!stack) return [0, value]
      let side = value >= 0 ? stack.up : stack.down
      let base = side[row] ?? 0
      side[row] = base + value
      return [base, base + value]
    })
    return { props: series, values, ranges }
  })
  if (props.stackOffset === 'expand') {
    // Each stack's row as shares of its total, as d3's stackOffsetExpand draws it.
    for (let column of columns) {
      let stack = column.props.stackId === undefined ? undefined : stacks.get(column.props.stackId)
      if (!stack) continue
      column.ranges = column.ranges.map((range, row) => {
        let total = (stack.up[row] ?? 0) - (stack.down[row] ?? 0)
        return range && total > 0 ? [range[0] / total, range[1] / total] : range
      })
    }
  }
  let extent = columns.flatMap(({ ranges }) => ranges).flatMap((range) => range ?? [])
  let valueAxis = vertical ? undefined : yAxis
  let ticks = valueAxis?.domain
    ? spacedTicks(valueAxis.domain, valueAxis.tickCount ?? 5)
    : niceTicks(Math.min(0, ...extent), Math.max(0, ...extent), valueAxis?.tickCount ?? 5)
  let domain: [number, number] = valueAxis?.domain ?? [at(ticks, 0), at(ticks, ticks.length - 1)]

  // Room for the axes: the Y axis is as wide as its labels, values or, in a vertical layout, categories.
  let yLabels = vertical
    ? data.map((row, index) => {
        let value = categoryValue(row, index)
        return yAxis?.tickFormatter ? String(yAxis.tickFormatter(value, index) ?? '') : categoryText(config, value)
      })
    : ticks.map((value, index) => (yAxis?.tickFormatter ? String(yAxis.tickFormatter(value, index)) : format(value)))
  let yLabelWidth = Math.max(0, ...yLabels.map((label) => textWidth(label, fontSize)))
  let yWidth =
    !yAxis || yAxis.hide
      ? 0
      : (yAxis.width ?? Math.ceil(yLabelWidth + (yAxis.tickLine === false ? 0 : 6) + (yAxis.tickMargin ?? 2) + 4))
  let xHeight =
    !hasXAxis || xAxis.hide
      ? 0
      : (xAxis.height ?? Math.ceil((xAxis.tickLine === false ? 0 : 6) + (xAxis.tickMargin ?? 2) + fontSize * 1.25 + 2))
  let right = yAxis?.orientation === 'right'
  let plot = {
    left: margin.left + (right ? 0 : yWidth),
    top: margin.top,
    right: Math.max(margin.left + (right ? 0 : yWidth), width - margin.right - (right ? yWidth : 0)),
    bottom: Math.max(margin.top, height - margin.bottom - xHeight),
  }
  let value = vertical ? linear(domain, [plot.left, plot.right]) : linear(domain, [plot.bottom, plot.top])

  // Categories: bands for bar charts, points from edge to edge otherwise, across or, in a vertical layout, down.
  let count = data.length
  let reversed = !vertical && xAxis.reversed === true
  let [from, to] = vertical ? [plot.top, plot.bottom] : [plot.left, plot.right]
  let span = to - from
  let banded = seriesProps.some((series) => series.kind === 'bar')
  let order = (index: number) => (reversed ? count - 1 - index : index)
  let categories: CategoryModel[] = data.map((row, index) => {
    let category = categoryValue(row, index)
    if (banded) {
      let band = span / count
      let start = from + band * order(index)
      return { index, value: category, center: start + band / 2, start, band }
    }
    let step = count > 1 ? span / (count - 1) : span
    let center = count > 1 ? from + step * order(index) : from + span / 2
    return { index, value: category, center, start: center - step / 2, band: step }
  })

  // Bars: one slot per stack, or per bar outside a stack, side by side in each band.
  let slots = [
    ...new Set(
      seriesProps.filter((series) => series.kind === 'bar').map((series) => series.stackId ?? `#${series.dataKey}`),
    ),
  ]
  let band = count > 0 ? span / count : 0
  let gapAtSide = Math.max(0, percentOf(props.barCategoryGap, band, band * 0.1))
  let barGap = props.barGap ?? 4
  let inner = Math.max(0, band - gapAtSide * 2)
  let barWidth = slots.length > 0 ? (inner - barGap * (slots.length - 1)) / slots.length : 0
  if (barWidth < 1 && slots.length > 0) {
    barGap = 0
    barWidth = inner / slots.length
  }

  let series: SeriesModel[] = columns.map(({ props, values, ranges }, seriesIndex) => {
    // A fill that names a gradient isn't a color the tooltip and legend can show, so they take the stroke's.
    let own =
      props.kind === 'line' || gradientOf(props.fill) !== undefined ? props.stroke : (props.fill ?? props.stroke)
    let color = seriesColor(props.dataKey, seriesIndex, own)
    let cells = propsOf<CellProps>(partsOf(props.children), Cell)
    let slot = slots.indexOf(props.stackId ?? `#${props.dataKey}`)
    return {
      key: props.dataKey,
      kind: props.kind,
      color,
      values,
      points: ranges.map((range, index) => {
        let category = categories[index]
        if (!range || !category) return null
        let [end, base] = [value(range[1]), value(range[0])]
        return vertical
          ? { x: end, y: category.center, x0: base, y0: category.center }
          : { x: category.center, y: end, x0: category.center, y0: base }
      }),
      bars: ranges.map((range, index): BarModel | null => {
        let category = categories[index]
        if (!range || !category || props.kind !== 'bar') return null
        let [end, base] = [value(range[1]), value(range[0])]
        let across = category.start + gapAtSide + slot * (barWidth + barGap)
        let cell = cells[index]?.fill
        let own =
          cell !== undefined
            ? checkColor(cell, `The cell color of row ${index + 1}`)
            : rowColor(data[index], `The fill of row ${index + 1}`)
        let length = Math.abs(end - base)
        let look = { negative: range[1] < range[0], color: own ?? color, own: own !== undefined }
        return vertical
          ? { x: Math.min(end, base), y: across, width: length, height: barWidth, ...look }
          : { x: across, y: Math.min(end, base), width: barWidth, height: length, ...look }
      }),
    }
  })

  return {
    kind: 'cartesian',
    type,
    config,
    format,
    fontSize,
    width,
    bounds: labelBounds(size),
    tickBounds: {
      ...labelBounds(size),
      ...(yWidth > 0 ? (right ? { right: plot.right } : { left: plot.left }) : {}),
    },
    vertical,
    plot,
    categories,
    ticks,
    value,
    series,
    activeIndex,
  }
}

function layoutPolar({ type, props, parts, config, size, activeIndex }: LayoutInput): PolarModel {
  let margin: Margin = { top: 5, right: 5, bottom: 5, left: 5, ...props.margin }
  let width = Math.max(0, size.width - margin.left - margin.right)
  let height = Math.max(0, size.height - margin.top - margin.bottom)
  let cx = margin.left + percentOf(props.cx, width, width / 2)
  let cy = margin.top + percentOf(props.cy, height, height / 2)
  let maxRadius = Math.max(0, Math.min(width, height) / 2)
  let base = {
    kind: 'polar' as const,
    type,
    config,
    fontSize: size.fontSize,
    bounds: labelBounds(size),
    cx,
    cy,
    activeIndex,
    spokes: [] as PolarModel['spokes'],
    series: [] as PolarModel['series'],
    sectors: [] as SectorModel[],
    gridRadii: [] as number[],
    radiusTicks: [] as PolarModel['radiusTicks'],
    keys: [] as string[],
    rows: 0,
    total: 0,
  }

  if (type === 'pie') {
    let pies = propsOf<PieProps>(parts, Pie)
    if (pies.length > 1) checkSeriesKeys(pies.map((pie) => pie.dataKey))
    if (pies.length === 0)
      return { ...base, innerRadius: 0, outerRadius: maxRadius * 0.8, radiusScale: 1, startAngle: 0, endAngle: 360 }
    // Pies share one scale, so rings in pixels that don't fit shrink together and keep apart.
    let radii = pies.map((pie) => [
      Math.max(0, resolveRadius(pie.innerRadius, maxRadius, 0)),
      Math.max(0, resolveRadius(pie.outerRadius, maxRadius, 0.8)),
    ])
    let largest = Math.max(0, ...radii.map(([, outer]) => outer ?? 0))
    let radiusScale = largest > maxRadius && largest > 0 ? maxRadius / largest : 1
    let sectors: SectorModel[] = []
    let total = 0
    let rings = pies.map((pie, pieIndex) => {
      let data = checkData(pie.data ?? props.data ?? [], 'Pie')
      let dataKey = checkKey(pie.dataKey, 'The pie dataKey')
      let nameKey = pie.nameKey ?? 'name'
      let [rawInner = 0, rawOuter = 0] = radii[pieIndex] ?? []
      let outerRadius = rawOuter * radiusScale
      let innerRadius = rawInner * radiusScale
      if (innerRadius >= outerRadius && innerRadius > 0) innerRadius = outerRadius * 0.6
      let { startAngle = 0, endAngle = 360, paddingAngle = 0 } = pie
      let rows = data.map((row, index) => {
        let value = readValue(row, dataKey, index)
        checkNonNegative(value, dataKey, index, 'A pie chart')
        return { row, value }
      })
      let values = rows.map(({ value }) => value)
      // Shares of the values over the largest one, whose sum can't overflow as the values' own can.
      let largestValue = Math.max(0, ...values.map((value) => value ?? 0))
      let scale = (value: number | null) => (value !== null && largestValue > 0 ? value / largestValue : 0)
      let pieTotal = values.map(scale).reduce((sum, value) => sum + value, 0)
      let drawn = values.map(scale).filter((value) => value > 0).length
      let direction = Math.sign(endAngle - startAngle) || 1
      let fullSpan = Math.min(360, Math.abs(endAngle - startAngle))
      let padding = drawn > 1 ? Math.min(paddingAngle, fullSpan / drawn) : 0
      let span = Math.max(0, fullSpan - (fullSpan >= 360 ? drawn : drawn - 1) * padding)
      let angle = startAngle
      let first = sectors.length
      rows.forEach(({ row, value }, index) => {
        let share = pieTotal > 0 ? (scale(value) / pieTotal) * span : 0
        let start = angle
        let end = angle + share * direction
        if (share > 0) angle = end + padding * direction
        let name = String(field(row, nameKey) ?? index)
        sectors.push({
          row: first + index,
          index,
          value,
          name,
          dataKey,
          payload: row,
          color: seriesColor(name, index, rowColor(row, `The fill of row ${index + 1}`)),
          innerRadius,
          outerRadius,
          startAngle: start,
          endAngle: end,
          cornerRadius: 0,
        })
      })
      total += pieTotal
      return { innerRadius, outerRadius, startAngle, endAngle }
    })
    let [{ innerRadius, outerRadius, startAngle, endAngle }] = rings as [(typeof rings)[number]]
    return {
      ...base,
      innerRadius,
      outerRadius,
      radiusScale,
      startAngle,
      endAngle,
      sectors,
      total,
      keys: pies.map((pie) => pie.dataKey),
      rows: sectors.length,
    }
  }

  if (type === 'radar') {
    let data = checkData(props.data ?? [], 'RadarChart')
    let [angleAxis] = propsOf<PolarAngleAxisProps>(parts, PolarAngleAxis)
    let radars = propsOf<RadarProps>(parts, Radar)
    checkSeriesKeys(radars.map((radar) => radar.dataKey))
    let [innerRadius, outerRadius, radiusScale] = ringRadii(props.innerRadius, props.outerRadius, maxRadius, [0, 0.8])
    let { startAngle = 90, endAngle = -270 } = props
    let count = data.length
    let spokeAngle = (index: number) => startAngle + ((endAngle - startAngle) * index) / Math.max(count, 1)
    if (angleAxis && angleAxis.tick !== false && typeof angleAxis.tick !== 'function') {
      // The labels at the spokes' ends take their room first: the radar shrinks, to half its size at most.
      let labels = data.map((row, index) => {
        let value = angleAxis.dataKey === undefined ? index : field(row, angleAxis.dataKey)
        let text = angleAxis.tickFormatter ? angleAxis.tickFormatter(value, index) : categoryText(config, value)
        return { angle: spokeAngle(index), width: textWidth(text, size.fontSize) }
      })
      let fit = radiusForLabels({ cx, cy }, labelBounds(size), labels, size.fontSize)
      if (fit < outerRadius) {
        let scale = Math.max(fit, outerRadius / 2) / outerRadius
        innerRadius *= scale
        outerRadius *= scale
        radiusScale *= scale
      }
    }
    let spokes = data.map((row, index) => ({
      index,
      angle: spokeAngle(index),
      value: angleAxis?.dataKey === undefined ? index : field(row, angleAxis.dataKey),
    }))
    let columns = radars.map((radar) => ({
      radar,
      values: data.map((row, index) => {
        let value = readValue(row, radar.dataKey, index)
        checkNonNegative(value, radar.dataKey, index, 'A radar chart')
        return value
      }),
    }))
    let ticks = niceTicks(0, Math.max(0, ...columns.flatMap(({ values }) => values).map((value) => value ?? 0)), 5)
    let r = linear([0, at(ticks, ticks.length - 1)], [innerRadius, outerRadius])
    let series = columns.map(({ radar, values }, seriesIndex) => ({
      key: radar.dataKey,
      color: seriesColor(radar.dataKey, seriesIndex, radar.fill ?? radar.stroke),
      values,
      points: values.map((value, index) => {
        let [x, y] = polarToCartesian(cx, cy, r(value ?? 0), spokeAngle(index))
        return { x, y }
      }),
    }))
    let gridRadii = ticks.filter((tick) => tick > 0).map(r)
    let radiusTicks = ticks.map((tick) => ({ value: tick, radius: r(tick) }))
    return {
      ...base,
      innerRadius,
      outerRadius,
      radiusScale,
      startAngle,
      endAngle,
      spokes,
      series,
      gridRadii,
      radiusTicks,
      rows: spokes.length,
    }
  }

  // Radial bars: a ring per row, from the inner radius out, each bar along the angle its value takes. Bars
  // that share a stack id follow each other along the ring; others split it.
  let data = checkData(props.data ?? [], 'RadialBarChart')
  let bars = propsOf<RadialBarProps>(parts, RadialBar)
  let [innerRadius, outerRadius, radiusScale] = ringRadii(props.innerRadius, props.outerRadius, maxRadius, [0.3, 1])
  let { startAngle = 0, endAngle = 360 } = props
  if (bars.length === 0) return { ...base, innerRadius, outerRadius, radiusScale, startAngle, endAngle }
  bars.forEach((bar) => checkKey(bar.dataKey, 'The radial bar dataKey'))
  if (bars.length > 1) checkSeriesKeys(bars.map((bar) => bar.dataKey))
  let nameKey = bars[0]?.nameKey ?? 'name'
  let columns = bars.map((bar) =>
    data.map((row, index) => {
      let value = readValue(row, bar.dataKey, index)
      checkNonNegative(value, bar.dataKey, index, 'A radial bar chart')
      return value
    }),
  )
  let slots = [...new Set(bars.map((bar) => bar.stackId ?? `#${bar.dataKey}`))]
  let reached = new Map<string, number[]>()
  let starts = bars.map((bar, barIndex) => {
    let slot = bar.stackId ?? `#${bar.dataKey}`
    let sums = reached.get(slot) ?? data.map(() => 0)
    reached.set(slot, sums)
    return data.map((_, row) => {
      let start = sums[row] ?? 0
      sums[row] = start + (columns[barIndex]?.[row] ?? 0)
      return start
    })
  })
  let [low, high] = props.domain ?? [0, Math.max(0, ...[...reached.values()].flat())]
  if (!Number.isFinite(high - low)) throw rangeError(low, high)
  let angleOf = linear([low, high], [startAngle, endAngle])
  let clamp = (value: number) => Math.max(low, Math.min(high, value))
  let ring = data.length > 0 ? (outerRadius - innerRadius) / data.length : 0
  let gap = Math.max(0, Math.min(ring / 2, percentOf(props.barCategoryGap, ring, ring * 0.1)))
  let slotWidth = (ring - gap * 2) / slots.length
  let single = bars.length === 1
  let sectors = data.flatMap((row, index) =>
    bars.map((bar, barIndex): SectorModel => {
      let value = columns[barIndex]?.[index] ?? null
      let start = starts[barIndex]?.[index] ?? 0
      let slot = slots.indexOf(bar.stackId ?? `#${bar.dataKey}`)
      let name = single ? String(field(row, nameKey) ?? index) : bar.dataKey
      let color = single
        ? seriesColor(name, index, rowColor(row, `The fill of row ${index + 1}`) ?? bar.fill)
        : seriesColor(bar.dataKey, barIndex, bar.fill)
      let ringStart = innerRadius + ring * index + gap
      return {
        row: index,
        index,
        value,
        name,
        dataKey: bar.dataKey,
        payload: row,
        color,
        innerRadius: ringStart + slotWidth * slot,
        outerRadius: ringStart + slotWidth * (slot + 1),
        startAngle: high === low ? startAngle : angleOf(clamp(start)),
        endAngle: high === low ? startAngle : angleOf(clamp(start + (value ?? 0))),
        cornerRadius: Math.max(0, bar.cornerRadius ?? 0),
      }
    }),
  )
  let gridRadii = data.map((_, index) => innerRadius + ring * index + ring / 2)
  let total = sectors.filter((sector) => sector.value !== null && sector.value > 0).length
  return {
    ...base,
    innerRadius,
    outerRadius,
    radiusScale,
    startAngle,
    endAngle,
    sectors,
    gridRadii,
    total,
    keys: bars.map((bar) => bar.dataKey),
    rows: data.length,
  }
}

/** The rows the chart can inspect: the categories, spokes, slices or rings. */
function rowCount(model: ChartModel) {
  return model.kind === 'cartesian' ? model.categories.length : model.rows
}

/** The sectors of a row: a slice, or a ring's radial bars. */
function sectorsOf(model: PolarModel, row: number) {
  return model.sectors.filter((sector) => sector.row === row)
}

/** The row under a point in chart units, or -1. */
function rowAt(model: ChartModel, [x, y]: Point): number {
  if (model.kind === 'cartesian') {
    let { plot, categories, vertical } = model
    // Along the whole category axis, so the margins beside the edge points count, but not over the axis beside it.
    let [along, across, low, high] = vertical ? [y, x, plot.left, plot.right] : [x, y, plot.top, plot.bottom]
    if (across < low - 1 || across > high + 1 || categories.length === 0) return -1
    let nearest = categories.reduce((best, category) =>
      Math.abs(category.center - along) < Math.abs(best.center - along) ? category : best,
    )
    return nearest.index
  }
  let radius = Math.hypot(x - model.cx, y - model.cy)
  let angle = (Math.atan2(model.cy - y, x - model.cx) * 180) / Math.PI
  if (model.type === 'radar') {
    if (radius > model.outerRadius + 8 || model.spokes.length === 0) return -1
    let distance = (spoke: { angle: number }) => Math.abs(((((angle - spoke.angle) % 360) + 540) % 360) - 180)
    return model.spokes.reduce((best, spoke) => (distance(spoke) < distance(best) ? spoke : best)).index
  }
  let sector = model.sectors.find(
    (candidate) =>
      candidate.startAngle !== candidate.endAngle &&
      radius >= candidate.innerRadius &&
      radius <= candidate.outerRadius &&
      onArc(angle, candidate.startAngle, candidate.endAngle),
  )
  return sector ? sector.row : -1
}

/** Where the tooltip points for a row: the top value of a category, a slice's middle, a ring's end or a spoke's farthest value. */
function anchorOf(model: ChartModel, index: number): { x: number; y: number } | null {
  if (model.kind === 'cartesian') {
    let category = model.categories[index]
    if (!category) return null
    if (model.vertical) {
      let ends = model.series.flatMap((series) => {
        let point = series.points[index]
        let bar = series.bars[index]
        return bar ? [bar.x + bar.width] : point ? [point.x] : []
      })
      return { x: Math.max(model.plot.left, ...ends), y: category.center }
    }
    let tops = model.series.flatMap((series) => {
      let point = series.points[index]
      let bar = series.bars[index]
      return bar ? [bar.y] : point ? [point.y] : []
    })
    return { x: category.center, y: Math.min(model.plot.bottom, ...tops) }
  }
  if (model.type === 'radar') {
    let spoke = model.spokes[index]
    if (!spoke) return null
    let points = model.series.flatMap((series) => series.points[index] ?? [])
    let far = points.reduce<{ x: number; y: number } | undefined>(
      (best, point) =>
        !best || Math.hypot(point.x - model.cx, point.y - model.cy) > Math.hypot(best.x - model.cx, best.y - model.cy)
          ? point
          : best,
      undefined,
    )
    let [x, y] = far ? [far.x, far.y] : polarToCartesian(model.cx, model.cy, model.outerRadius, spoke.angle)
    return { x, y }
  }
  let sectors = sectorsOf(model, index)
  // A ring points at the end of its farthest bar, a slice at its middle.
  let sector = sectors.reduce<SectorModel | undefined>(
    (best, candidate) =>
      !best || Math.abs(candidate.endAngle - model.startAngle) > Math.abs(best.endAngle - model.startAngle)
        ? candidate
        : best,
    undefined,
  )
  if (!sector) return null
  let angle = model.type === 'radial' ? sector.endAngle : (sector.startAngle + sector.endAngle) / 2
  let [x, y] = polarToCartesian(model.cx, model.cy, (sector.innerRadius + sector.outerRadius) / 2, angle)
  return { x, y }
}

function payloadOf(model: ChartModel, data: ChartData, index: number): ChartPayloadItem[] {
  if (model.kind === 'cartesian' || model.type === 'radar') {
    let row = index < 0 ? undefined : data[index]
    if (row === undefined) return []
    return model.series.map((series) => ({
      dataKey: series.key,
      name: series.key,
      value: series.values[index] ?? null,
      color: ('bars' in series ? series.bars[index]?.color : undefined) ?? series.color,
      payload: row,
    }))
  }
  return sectorsOf(model, index).map((sector) => ({
    dataKey: sector.dataKey,
    name: sector.name,
    value: sector.value,
    color: sector.color,
    payload: sector.payload,
  }))
}

function legendOf(model: ChartModel): ChartPayloadItem[] {
  if (model.kind === 'cartesian' || model.type === 'radar') {
    return model.series.map((series) => ({
      dataKey: series.key,
      name: series.key,
      value: series.key,
      color: series.color,
      payload: {},
    }))
  }
  // Radial bars that share a ring list their series; a pie or a ring per row lists its slices or rings.
  if (model.type === 'radial' && model.keys.length > 1) {
    return model.keys.map((key) => ({
      dataKey: key,
      name: key,
      value: key,
      color: model.sectors.find((sector) => sector.dataKey === key)?.color ?? seriesColor(key, 0),
      payload: {},
    }))
  }
  return model.sectors.map((sector) => ({
    dataKey: sector.name,
    name: sector.name,
    value: sector.name,
    color: sector.color,
    payload: sector.payload,
  }))
}

/** A slice's or ring's name, with its pie's where several pies share the chart, such as "January (Desktop)". */
function sectorText(model: PolarModel, sector: SectorModel) {
  let label = model.config[sector.name]?.label ?? sector.name
  if (model.type !== 'pie' || model.keys.length < 2) return label
  return `${label} (${model.config[sector.dataKey]?.label ?? sector.dataKey})`
}

/** The text of a row: its category and each value, such as "February: Desktop 305, Mobile 200". */
function rowText(
  config: ChartConfig,
  label: unknown,
  payload: ChartPayloadItem[],
  format: (value: number, key: string) => string,
  list: (items: string[]) => string,
) {
  let values = list(
    payload
      .filter((item) => typeof item.value === 'number')
      .map((item) => `${itemLabel(config, item)} ${format(item.value as number, item.dataKey)}`),
  )
  let category = label === undefined ? '' : categoryText(config, label)
  return category ? `${category}: ${values}` : values
}

function listText(items: string[]) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** A short description of the data in English, which `summary` replaces. */
function summaryOf(model: ChartModel, data: ChartData, format: (value: number, key: string) => string) {
  let name = chartNames[model.type]
  let { config } = model
  if (rowCount(model) === 0) return `${name} with no data.`
  if (model.kind === 'cartesian' || model.type === 'radar') {
    let labels = model.series.map((series) => config[series.key]?.label ?? series.key)
    let categories =
      model.kind === 'cartesian' ? model.categories.map((c) => c.value) : model.spokes.map((s) => s.value)
    let ranges = model.series.flatMap((series, index) => {
      let present = series.values.filter((value): value is number => value !== null)
      if (present.length === 0) return []
      let [low, high] = [Math.min(...present), Math.max(...present)]
      return [`${labels[index]} ranges from ${format(low, series.key)} to ${format(high, series.key)}.`]
    })
    let first = categoryText(config, categories[0])
    let last = categoryText(config, categories[categories.length - 1])
    let span = categories.length > 1 ? `, from ${first} to ${last}` : `, ${first}`
    return [`${name} of ${listText(labels)} over ${categories.length} categories${span}.`, ...ranges].join(' ')
  }
  let items = model.sectors.map((sector) => {
    let label = sectorText(model, sector)
    return sector.value === null ? label : `${label} ${format(sector.value, sector.name)}`
  })
  let what = model.type === 'pie' ? `${model.sectors.length} slices` : `${model.rows} rings`
  return `${name} with ${what}: ${listText(items)}.`
}

/**
 * The table's rows: a category, spoke, slice or ring each, with a cell per
 * column. Several pies share a row per name, so a pie per year reads as one
 * table.
 */
/** The field that names a radial chart's rows without a nameKey: `name`, or else the first field that holds text other than a fill. */
function textKeyOf(data: ChartData) {
  let [first] = data
  if (!first || 'name' in first) return 'name'
  return Object.keys(first).find((key) => key !== 'fill' && typeof field(first, key) === 'string') ?? 'name'
}

function tableOf(
  model: ChartModel,
  data: ChartData,
  columns: string[],
  categoryKey: string | undefined,
  format: (value: number, key: string) => string,
): { label: string; cells: string[] }[] {
  let { config } = model
  let cell = (value: number | string | null | undefined, key: string) =>
    typeof value === 'number' ? format(value, key) : '–'
  if (model.kind === 'cartesian' || model.type === 'radar') {
    return Array.from({ length: rowCount(model) }, (_, row) => ({
      label: categoryText(config, model.kind === 'cartesian' ? model.categories[row]?.value : model.spokes[row]?.value),
      cells: payloadOf(model, data, row).map((item) => cell(item.value, item.dataKey)),
    }))
  }
  if (model.type === 'pie' && model.keys.length > 1) {
    let names = [...new Set(model.sectors.map((sector) => sector.name))]
    return names.map((name) => ({
      label: config[name]?.label ?? name,
      cells: columns.map((key) =>
        cell(model.sectors.find((sector) => sector.name === name && sector.dataKey === key)?.value, key),
      ),
    }))
  }
  return Array.from({ length: model.rows }, (_, row) => {
    let sectors = sectorsOf(model, row)
    let [first] = sectors
    let name =
      model.keys.length > 1
        ? String((first && categoryKey !== undefined ? field(first.payload, categoryKey) : undefined) ?? row + 1)
        : (first?.name ?? String(row))
    return {
      label: categoryText(config, name),
      cells: columns.map((key) => cell(sectors.find((sector) => sector.dataKey === key)?.value, key)),
    }
  })
}

interface FrameProps extends CartesianChartProps, RadarChartProps, RadialBarChartProps {
  type: ChartType
}

const defaultHint = 'Use the arrow keys to read each value, and Home and End for the first and last.'

/** The root every chart type renders: it lays the chart out, measures its box and inspects its rows. */
function ChartFrame(handle: Handle<FrameProps, FrameState>) {
  let size: Size | undefined
  let running = false
  let dir: 'ltr' | 'rtl' = 'ltr'
  let inspected: Inspected | null = null
  // The keyboard's last row, so arrows and focus go on from it after Escape or a blur.
  let resume = -1
  // The pointer's row that Escape closed, which stays closed while the pointer stays on it.
  let dismissed = -1
  // The pointer's last position on its row, in the page, where a move toward the tooltip starts.
  let lastOnRow: Point | null = null
  let surface: HTMLElement | null = null
  let defaultApplied = false
  let state = {} as FrameState
  handle.context.set(state)

  /** The element the chart sits in, such as a card's content, whose box its labels may reach into. */
  function parentOf(node: HTMLElement) {
    return node.closest('[data-slot="chart"]')?.parentElement ?? null
  }

  function measure() {
    if (!surface) return false
    let rect = surface.getBoundingClientRect()
    let style = getComputedStyle(surface)
    dir = style.direction === 'rtl' ? 'rtl' : 'ltr'
    // A hidden chart has no size: keep drawing it as it was.
    if (rect.width === 0 || rect.height === 0) return false
    let outer = parentOf(surface)?.getBoundingClientRect()
    let next: Size = {
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      fontSize: Number.parseFloat(style.fontSize) || 12,
      room: outer
        ? {
            left: Math.max(0, Math.floor(rect.left - outer.left)),
            right: Math.max(0, Math.floor(outer.right - rect.right)),
            top: Math.max(0, Math.floor(rect.top - outer.top)),
            bottom: Math.max(0, Math.floor(outer.bottom - rect.bottom)),
          }
        : noRoom,
    }
    let same = (['left', 'right', 'top', 'bottom'] as const).every((side) => next.room[side] === size?.room[side])
    if (size && same && next.width === size.width && next.height === size.height && next.fontSize === size.fontSize)
      return false
    size = next
    return true
  }

  handle.queueTask(() => {
    running = true
    measure()
    // A press elsewhere ends the pointer's row, such as one a finger tapped and left showing. The layer
    // counts presses by their click, which WebKit leaves out for a tap on content that isn't clickable.
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (inspected?.source !== 'pointer' || (event.target instanceof Node && surface?.contains(event.target))) return
        inspect(null)
      },
      { capture: true, signal: handle.signal },
    )
    void handle.update()
  })

  function inspect(next: Inspected | null) {
    if (next?.source === 'keyboard') resume = next.index
    if (next?.index === inspected?.index && next?.source === inspected?.source) return
    inspected = next
    void handle.update()
  }

  /** Closes the row the layer gives up, by Escape, a press elsewhere or its parent closing. */
  function dismiss({ reason }: DismissRequest) {
    // Escape closes the pointer's tooltip until the pointer moves to another row.
    if (reason === 'escape-key' && inspected?.source === 'pointer') dismissed = inspected.index
    inspect(null)
  }

  /**
   * The row of the slice your shape drew under the pointer, which may reach past the slice's own radii, as Recharts
   * reads it. It looks at the point, not the event's target, since a touch keeps sending its moves to the slice it
   * pressed.
   */
  function drawnRow(event: PointerEvent) {
    let shape = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest('[data-slot="chart-sector-shape"]'))
      .find((found) => found !== null && surface?.contains(found))
    if (!shape) return undefined
    let row = Number(shape.getAttribute('data-row'))
    return Number.isInteger(row) ? row : undefined
  }

  /** The pointer's position in chart units. */
  function pointerAt(event: PointerEvent): Point | undefined {
    if (!surface) return undefined
    let rect = surface.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return undefined
    return [
      ((event.clientX - rect.left) / rect.width) * state.size.width,
      ((event.clientY - rect.top) / rect.height) * state.size.height,
    ]
  }

  function point(event: PointerEvent) {
    let at = pointerAt(event)
    let index = drawnRow(event) ?? (at ? rowAt(state.model, at) : -1)
    let page: Point = [event.clientX, event.clientY]
    // On the tooltip, or on the way there from its row, a mouse's row stays, so people can read it up close. A finger
    // that slides reads the row under it: it can't hover onto the tooltip, whichever side the tooltip opens on.
    let hovers = event.pointerType !== 'touch'
    if (hovers && inspected?.source === 'pointer' && index !== inspected.index && towardTooltip(page)) return
    // A row Escape closed stays closed until the pointer moves to another.
    if (index >= 0 && index === dismissed) return
    dismissed = -1
    lastOnRow = index >= 0 ? page : null
    inspect(index >= 0 ? { index, source: 'pointer' } : null)
  }

  function towardTooltip(page: Point) {
    let tooltip = surface?.querySelector('[data-slot="chart-tooltip"][data-open]')
    return tooltip !== null && tooltip !== undefined && lastOnRow !== null
      ? isOnWayTo(page, lastOnRow, tooltip.getBoundingClientRect())
      : false
  }

  return () => {
    let container = handle.context.get(ChartContainer)
    let config = container?.config ?? {}
    let format = container?.format ?? String
    let { type, children, summary, keyboardHint = defaultHint, emptyLabel = 'No data', valueFormatter } = handle.props
    let current = size ?? {
      ...(container?.initialDimension ?? { width: 320, height: 200 }),
      fontSize: 12,
      room: noRoom,
    }
    let parts = partsOf(children)
    let [tooltipPart] = parts.filter((part) => part.type === ChartTooltip)
    let [legendPart] = parts.filter((part) => part.type === ChartLegend)
    let tooltipProps = (tooltipPart?.props ?? {}) as ChartTooltipProps
    let legendProps = (legendPart?.props ?? {}) as ChartLegendProps
    let svgParts = parts.filter((part) => part !== tooltipPart && part !== legendPart)

    let input: LayoutInput = { type, props: handle.props, parts, config, format, size: current, activeIndex: -1 }
    let polar = type === 'pie' || type === 'radar' || type === 'radial'
    let model = polar ? layoutPolar(input) : layoutCartesian(input)
    let data: ChartData = handle.props.data ?? []
    let rows = rowCount(model)
    if (running && !defaultApplied) {
      defaultApplied = true
      let index = tooltipProps.defaultIndex
      if (index !== undefined && index >= 0 && index < rows) inspected = { index, source: 'pointer' }
    }
    if (inspected && inspected.index >= rows) inspected = null
    let index = running && inspected ? inspected.index : -1
    model.activeIndex = index

    let textFormat = (value: number, key: string) => (valueFormatter ? valueFormatter(value, key) : format(value))
    let label = (row: number) =>
      model.kind === 'cartesian'
        ? model.categories[row]?.value
        : model.type === 'radar'
          ? model.spokes[row]?.value
          : undefined
    let payload = payloadOf(model, data, index)
    let center =
      model.kind === 'polar'
        ? { cx: model.cx, cy: model.cy, innerRadius: model.innerRadius, outerRadius: model.outerRadius }
        : {
            cx: (model.plot.left + model.plot.right) / 2,
            cy: (model.plot.top + model.plot.bottom) / 2,
            innerRadius: 0,
            outerRadius: Math.min(model.plot.right - model.plot.left, model.plot.bottom - model.plot.top) / 2,
          }
    Object.assign(state, {
      model,
      format: textFormat,
      size: current,
      running,
      dir,
      tooltip: { active: index >= 0, index, label: index >= 0 ? label(index) : undefined, payload },
      anchor: index >= 0 ? anchorOf(model, index) : null,
      legend: legendOf(model),
      legendAlign: legendProps.verticalAlign ?? 'bottom',
      center,
      id: handle.id,
      data,
      gradients: new Set(propsOf<LinearGradientProps>(parts, LinearGradient).map((gradient) => gradient.id)),
    } satisfies FrameState)

    let ids = { summary: `${handle.id}-summary`, hint: `${handle.id}-hint` }
    let name = handle.props['aria-label'] ?? (handle.props['aria-labelledby'] ? undefined : chartNames[type])
    let interactive = running && rows > 0
    let keyboard = inspected?.source === 'keyboard'
    // The keyboard marks its row even when the pointer's cursor is off, so focus stays visible.
    let showCursor = index >= 0 && (tooltipProps.cursor !== false || keyboard)
    // Only the keyboard's moves are announced: a pointer passing over the chart stays quiet.
    let list = container?.list ?? ((items: string[]) => items.join(', '))

    let [xAxis] = propsOf<XAxisProps>(parts, XAxis)
    // Arrows move to the row on their side, so they swap along a reversed axis.
    let move = (key: string) =>
      getNextIndex(
        key,
        inspected?.index ?? (resume < rows ? resume : -1),
        Array.from({ length: rows }, () => false),
        {
          orientation: 'both',
          dir: model.kind === 'cartesian' && !model.vertical && xAxis?.reversed ? 'rtl' : 'ltr',
          loop: false,
        },
      )

    let legend = legendPart ?? null
    let columns =
      model.kind === 'cartesian' || model.type === 'radar'
        ? model.series.map((series) => series.key)
        : model.keys.length > 0
          ? model.keys
          : ['value']
    let categoryKey =
      model.kind === 'cartesian'
        ? model.vertical
          ? propsOf<YAxisProps>(parts, YAxis)[0]?.dataKey
          : xAxis?.dataKey
        : model.type === 'radar'
          ? propsOf<PolarAngleAxisProps>(parts, PolarAngleAxis)[0]?.dataKey
          : type === 'pie'
            ? (propsOf<PieProps>(parts, Pie)[0]?.nameKey ?? 'name')
            : (propsOf<RadialBarProps>(parts, RadialBar)[0]?.nameKey ?? textKeyOf(data))
    let table = tableOf(model, data, columns, categoryKey, textFormat)
    // Stacked rings name their row as the table does, since their values are the series', and
    // a slice of one of several pies names its pie's series, such as Desktop.
    let several = model.kind === 'polar' && model.keys.length > 1
    let pieKey =
      model.kind === 'polar' && several && model.type === 'pie' ? sectorsOf(model, index)[0]?.dataKey : undefined
    let statusLabel =
      several && model.type === 'radial'
        ? table[index]?.label
        : pieKey !== undefined
          ? (config[pieKey]?.label ?? pieKey)
          : label(index)
    let announcement = keyboard && index >= 0 ? rowText(config, statusLabel, payload, textFormat, list) : ''
    let headerOf = (key: string | undefined) => (key === undefined ? '' : (config[key]?.label ?? key))

    return (
      <div data-slot="chart-frame" data-chart-type={type} mix={frameRule}>
        {legend && legendProps.verticalAlign === 'top' ? legend : null}
        <div
          data-slot="chart-surface"
          role={interactive ? 'application' : 'img'}
          tabindex={interactive ? 0 : undefined}
          aria-label={name}
          aria-labelledby={handle.props['aria-labelledby']}
          aria-describedby={interactive ? `${ids.summary} ${ids.hint}` : ids.summary}
          data-keyboard={keyboard ? '' : undefined}
          mix={[
            surfaceRule,
            ref((node, signal) => {
              surface = node
              let observer = new ResizeObserver(() => {
                if (measure()) void handle.update()
              })
              observer.observe(node)
              let parent = parentOf(node)
              if (parent) observer.observe(parent)
              signal.addEventListener('abort', () => {
                observer.disconnect()
                if (surface === node) surface = null
              })
            }),
            on('pointermove', (event) => point(event)),
            on('pointerdown', (event) => point(event)),
            on('pointerleave', (event) => {
              // A finger leaves as it lifts: keep its row until a press elsewhere or focus moves away.
              if (event.pointerType === 'touch') return
              dismissed = -1
              lastOnRow = null
              if (inspected?.source === 'pointer') inspect(null)
            }),
            on('keydown', (event) => {
              if (rows === 0 || event.altKey || event.ctrlKey || event.metaKey) return
              if (event.key === 'Escape') {
                if (inspected) {
                  event.preventDefault()
                  dismiss({ reason: 'escape-key', event })
                }
                return
              }
              let next = move(event.key)
              if (next === undefined) return
              event.preventDefault()
              inspect({ index: next, source: 'keyboard' })
            }),
            on('focus', () => {
              if (!surface?.matches(':focus-visible') || rows === 0) return
              inspect({ index: inspected?.index ?? (resume >= 0 && resume < rows ? resume : 0), source: 'keyboard' })
            }),
            on('blur', () => inspect(null)),
            // While it shows a row, the chart is a layer: Escape from anywhere closes it, also before the
            // dialog it's in, and so does a press elsewhere, such as after a tap.
            dismissableLayer({ open: running && inspected !== null, onDismiss: dismiss }),
          ]}
        >
          <svg
            data-slot="chart-svg"
            viewBox={`0 0 ${current.width} ${current.height}`}
            width="100%"
            height="100%"
            aria-hidden="true"
            focusable="false"
            mix={svgRule}
          >
            {showCursor && <ChartCursor />}
            {svgParts}
          </svg>
          {tooltipPart ?? null}
          {rows === 0 && (
            <div data-slot="chart-empty" aria-hidden="true" mix={emptyRule}>
              {emptyLabel}
            </div>
          )}
        </div>
        {legend && legendProps.verticalAlign !== 'top' ? legend : null}
        <p id={ids.summary} data-slot="chart-summary" mix={hiddenRule}>
          {summary ?? summaryOf(model, data, textFormat)}
        </p>
        {interactive && (
          <p id={ids.hint} data-slot="chart-hint" mix={hiddenRule}>
            {keyboardHint}
          </p>
        )}
        {rows > 0 && (
          // A table box ignores overflow, so a block around it hides it without widening the page.
          <div mix={hiddenRule}>
            <table data-slot="chart-table" aria-labelledby={handle.props['aria-labelledby']}>
              {name !== undefined && <caption>{name}</caption>}
              <thead>
                <tr>
                  <th scope="col">{headerOf(categoryKey)}</th>
                  {columns.map((key) => (
                    <th key={key} scope="col">
                      {headerOf(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <th scope="row">{row.label}</th>
                    {row.cells.map((cell, cellIndex) => (
                      <td key={cellIndex}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div role="status" data-slot="chart-status" mix={hiddenRule}>
          {announcement}
        </div>
      </div>
    )
  }
}

/** Marks the row inspected: a band behind a category's bars, a line at a category, or a spoke. */
function ChartCursor(handle: Handle) {
  return () => {
    let frame = handle.context.get(ChartFrame)
    if (!frame || frame.model.activeIndex < 0) return null
    let { model } = frame
    let index = model.activeIndex
    if (model.kind === 'cartesian') {
      let category = model.categories[index]
      if (!category) return null
      let { plot, vertical } = model
      if (model.series.some((series) => series.kind === 'bar')) {
        return (
          <rect
            data-slot="chart-cursor"
            x={n(vertical ? plot.left : category.start)}
            y={n(vertical ? category.start : plot.top)}
            width={n(vertical ? plot.right - plot.left : category.band)}
            height={n(vertical ? category.band : plot.bottom - plot.top)}
            mix={cursorBandRule}
          />
        )
      }
      return (
        <line
          data-slot="chart-cursor"
          x1={n(vertical ? plot.left : category.center)}
          x2={n(vertical ? plot.right : category.center)}
          y1={n(vertical ? category.center : plot.top)}
          y2={n(vertical ? category.center : plot.bottom)}
          mix={cursorLineRule}
        />
      )
    }
    if (model.type === 'radar') {
      let spoke = model.spokes[index]
      if (!spoke) return null
      let [x, y] = polarToCartesian(model.cx, model.cy, model.outerRadius, spoke.angle)
      return (
        <line data-slot="chart-cursor" x1={n(model.cx)} y1={n(model.cy)} x2={n(x)} y2={n(y)} mix={cursorLineRule} />
      )
    }
    return null
  }
}

/** A line chart: one line per `Line` part, over categories from edge to edge. */
export function LineChart(handle: Handle<CartesianChartProps>) {
  return () => <ChartFrame type="line" {...handle.props} />
}

/** An area chart: one area per `Area` part, stacked where they share a stack id. */
export function AreaChart(handle: Handle<CartesianChartProps>) {
  return () => <ChartFrame type="area" {...handle.props} />
}

/** A bar chart: one bar per `Bar` part in each category, side by side or stacked. */
export function BarChart(handle: Handle<CartesianChartProps>) {
  return () => <ChartFrame type="bar" {...handle.props} />
}

/** A pie or donut chart of one `Pie` part's slices. */
export function PieChart(handle: Handle<PolarChartProps>) {
  return () => <ChartFrame type="pie" {...handle.props} />
}

/** A radar chart: one polygon per `Radar` part over spokes for the categories. */
export function RadarChart(handle: Handle<RadarChartProps>) {
  return () => <ChartFrame type="radar" {...handle.props} />
}

/** A radial bar chart: one ring per row of a `RadialBar` part. */
export function RadialBarChart(handle: Handle<RadialBarChartProps>) {
  return () => <ChartFrame type="radial" {...handle.props} />
}

// ---------------------------------------------------------------------------
// Styles.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

const frameRule = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  minHeight: '100%',
})

const surfaceRule = css({
  position: 'relative',
  flex: '1 1 0%',
  minWidth: 0,
  // A legend that wraps, such as at 320px with text at 200%, grows the box instead of hiding the plot.
  minHeight: 'var(--chart-min-height, 6rem)',
  borderRadius: 'var(--radius-sm)',
  touchAction: 'pan-y',
})

const svgRule = css({
  position: 'absolute',
  inset: 0,
  display: 'block',
  overflow: 'visible',
  // Labels keep their anchors while the page reads right to left; reversed axes mirror the chart.
  direction: 'ltr',
})

const hiddenRule = css(visuallyHidden)

const axisRule = css({
  '& text': { fill: 'var(--muted-foreground)' },
  '& line': { stroke: 'var(--border)' },
  '@media (forced-colors: active)': { '& text': { fill: 'CanvasText' }, '& line': { stroke: 'GrayText' } },
})

const gridRule = css({
  stroke: 'color-mix(in oklab, var(--border) 50%, transparent)',
  ':where([data-chart-type="radar"], [data-chart-type="pie"], [data-chart-type="radial"]) &': {
    stroke: 'var(--border)',
  },
  '@media (forced-colors: active)': { stroke: 'GrayText' },
})

const seriesRule = css({
  '@media (prefers-reduced-motion: no-preference)': {
    ...transition('opacity'),
    transitionDuration: 'var(--duration-normal)',
    '@starting-style': { opacity: 0 },
  },
})

// The keyboard's row outlines its bars, slices or rings. Forced colors keep
// the series' colors, so an edge keeps each shape apart from the page there.
const activeShape: Styles = {
  ':where([data-keyboard]) &[data-active]': { stroke: 'var(--foreground)', strokeWidth: '2' },
  '@media (forced-colors: active)': {
    stroke: 'CanvasText',
    strokeWidth: '1',
    ':where([data-keyboard]) &[data-active]': { stroke: 'Highlight', strokeWidth: '3' },
  },
}

const barRule = css(
  mergeStyles(activeShape, {
    transformBox: 'fill-box',
    transformOrigin: 'bottom',
    '&[data-negative]': { transformOrigin: 'top' },
    '&[data-vertical]': { transformOrigin: 'left' },
    '&[data-vertical][data-negative]': { transformOrigin: 'right' },
    '@media (prefers-reduced-motion: no-preference)': {
      ...transition('transform'),
      transitionDuration: 'var(--duration-normal)',
      '@starting-style': { transform: 'scaleY(0)' },
      '&[data-vertical]': { '@starting-style': { transform: 'scaleX(0)' } },
    },
  }),
)

const sectorRule = css(activeShape)

const trackRule = css({ fill: 'var(--muted)', '@media (forced-colors: active)': { stroke: 'GrayText' } })

const cursorBandRule = css({
  fill: 'var(--muted)',
  '@media (forced-colors: active)': { fill: 'none', stroke: 'Highlight' },
})

const cursorLineRule = css({
  stroke: 'var(--border)',
  strokeWidth: '1',
  '@media (forced-colors: active)': { stroke: 'Highlight' },
})

const centerValueRule = css({
  fill: 'var(--foreground)',
  fontSize: 'min(var(--text-3xl), var(--chart-center-fit))',
  fontWeight: 700,
  '&[data-size="lg"]': { fontSize: 'min(var(--text-4xl), var(--chart-center-fit))' },
  '@media (forced-colors: active)': { fill: 'CanvasText' },
})

// shadcn's LabelList examples color labels with fill-foreground, or fill-background inside a bar.
const barLabelRule = css({
  fill: 'var(--foreground)',
  '&[data-inside]': { fill: 'var(--background)' },
  '@media (forced-colors: active)': { fill: 'CanvasText', '&[data-inside]': { fill: 'Canvas' } },
})

// A LabelList's color is its `fill`, through a variable, so forced colors still win.
const labelListRule = css({
  '& text': { fill: 'var(--chart-label, var(--foreground))' },
  '@media (forced-colors: active)': { '& text': { fill: 'CanvasText' }, '& text[data-inside]': { fill: 'Canvas' } },
})

const pieLabelRule = css({ fill: 'var(--foreground)', '@media (forced-colors: active)': { fill: 'CanvasText' } })

const radiusAxisRule = css({
  '& text': { fill: 'var(--chart-axis, var(--muted-foreground))' },
  '& line': { stroke: 'var(--chart-axis, var(--border))' },
  '@media (forced-colors: active)': { '& text': { fill: 'CanvasText' }, '& line': { stroke: 'GrayText' } },
})

const centerCaptionRule = css({
  fill: 'var(--muted-foreground)',
  fontSize: 'min(1em, var(--chart-center-fit))',
  '@media (forced-colors: active)': { fill: 'CanvasText' },
})

const emptyRule = css({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-sm)',
  textAlign: 'center',
})

const tooltipBoxRule = css({
  position: 'absolute',
  top: 0,
  left: 0,
  zIndex: 1,
  maxWidth: '100%',
  ...transition('opacity', 'translate', 'visibility'),
  // Open, the pointer can rest on it; closed, it lets presses through.
  '&[data-closed]': { opacity: 0, visibility: 'hidden', pointerEvents: 'none' },
  '&[data-open]': { '@starting-style': { opacity: 0 } },
})

const tooltipContentRule = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignItems: 'start',
  gap: space(1.5),
  minWidth: 'min(100%, 8rem)',
  maxWidth: '100%',
  paddingBlock: space(1.5),
  paddingInline: space(2.5),
  border: '1px solid color-mix(in oklab, var(--border) 50%, transparent)',
  borderRadius: 'var(--radius-lg)',
  backgroundColor: 'var(--background)',
  color: 'var(--foreground)',
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
  boxShadow: 'var(--shadow-lg)',
  overflowWrap: 'anywhere',
  '@media (forced-colors: active)': { borderColor: 'CanvasText' },
})

const tooltipLabelRule = css({ fontWeight: 500 })

const tooltipItemsRule = css({ display: 'grid', gap: space(1.5) })

const tooltipItemRule = css({
  display: 'flex',
  width: '100%',
  flexWrap: 'wrap',
  alignItems: 'stretch',
  gap: space(2),
  '&[data-indicator="dot"]': { alignItems: 'center' },
  '& > svg': { width: space(2.5), height: space(2.5), color: 'var(--muted-foreground)', flex: 'none' },
})

const indicatorRule = css({
  flex: 'none',
  borderRadius: '2px',
  border: '1px solid var(--color-border)',
  backgroundColor: 'var(--color-bg)',
  '&[data-indicator="dot"]': { width: space(2.5), height: space(2.5) },
  '&[data-indicator="line"]': { width: space(1) },
  '&[data-indicator="dashed"]': {
    width: 0,
    borderWidth: '1.5px',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  '&[data-indicator="dashed"][data-nested]': { marginBlock: space(0.5) },
  // Forced colors drop the background, so the border keeps the swatch.
  '@media (forced-colors: active)': { borderColor: 'CanvasText' },
})

const tooltipRowRule = css({
  display: 'flex',
  flex: '1 1 0%',
  minWidth: 0,
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'center',
  columnGap: space(2),
  lineHeight: 1,
  // A lone item with its label nested keeps its value beside the name, as
  // shadcn's does, and wraps the label instead.
  '&[data-nested]': { alignItems: 'end', flexWrap: 'nowrap' },
})

const tooltipNameRule = css({
  display: 'grid',
  gap: space(1.5),
  minWidth: 0,
  '& [data-slot="chart-tooltip-name"]': { color: 'var(--muted-foreground)' },
})

const tooltipValueRule = css({
  ':where([data-nested]) > &': { flexShrink: 0 },
  fontFamily: 'var(--font-mono)',
  fontWeight: 500,
  color: 'var(--foreground)',
  fontVariantNumeric: 'tabular-nums',
})

const legendRule = css({
  display: 'flex',
  justifyContent: 'center',
  paddingBlockStart: space(3),
  '&[data-vertical-align="top"]': { paddingBlockStart: 0, paddingBlockEnd: space(3) },
})

const legendListRule = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
  columnGap: space(4),
  rowGap: space(1),
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

const legendItemRule = css({
  display: 'flex',
  alignItems: 'center',
  gap: space(1.5),
  minWidth: 0,
  overflowWrap: 'anywhere',
  '& > svg': { width: space(3), height: space(3), color: 'var(--muted-foreground)', flex: 'none' },
})

const swatchRule = css({
  width: space(2),
  height: space(2),
  flex: 'none',
  borderRadius: '2px',
  backgroundColor: 'var(--color-bg)',
  '@media (forced-colors: active)': { border: '1px solid CanvasText' },
})
