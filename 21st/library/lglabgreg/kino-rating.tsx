"use client"

import { StarIcon, XIcon, CircleXIcon, SearchIcon } from "lucide-react"
import { renderElement, mergeProps, type PartProps } from "@ui-sdk/react/primitive"
import { Rating as RatingPrimitive, RatingItem as RatingItemPrimitive } from "@ui-sdk/react/rating"
import { cva, type VariantProps } from "class-variance-authority"
import { type ComponentProps, type CSSProperties, createContext, type KeyboardEvent, type PointerEvent, use, useState, type Ref, type RefCallback, useEffect, useRef, useLayoutEffect, Children, cloneElement, Fragment, isValidElement, type ReactNode, type RefObject, useCallback, useId, useMemo, type FocusEvent } from "react"
import { cn } from "@/lib/utils"
import { AvatarFallback as AvatarFallbackPrimitive, AvatarImage as AvatarImagePrimitive, Avatar as AvatarPrimitive } from "@ui-sdk/react/avatar"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { InputGroup as InputGroupPrimitive, Input as InputPrimitive } from "@ui-sdk/react/input"
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') {
        const cleanup = ref(node)
        return typeof cleanup === 'function' ? cleanup : () => ref(null)
      }
      if (ref) {
        ref.current = node
        return () => {
          ref.current = null
        }
      }
      return undefined
    })
    return () => {
      for (const cleanup of cleanups) cleanup?.()
    }
  }
}

const marked = new WeakSet<HTMLElement>()
let hiding: ResizeObserver | undefined

export function markMounted(node: HTMLElement | null) {
  if (!node) return undefined
  hiding ??= new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (!(target instanceof HTMLElement) || !marked.has(target)) continue

      const shown = target.checkVisibility()
      if (shown === 'mounted' in target.dataset) continue
      if (shown) target.dataset.mounted = ''
      else delete target.dataset.mounted
    }
  })
  const observer = hiding
  observer.observe(node)
  const frame = requestAnimationFrame(() => {
    marked.add(node)
    if (node.checkVisibility()) node.dataset.mounted = ''
  })
  return () => {
    cancelAnimationFrame(frame)
    observer.unobserve(node)
    marked.delete(node)
  }
}

export function commitStyles(el: Element) {
  return getComputedStyle(el).transitionProperty
}

export function imageLoaded(image: HTMLImageElement) {
  return image.complete && image.naturalWidth > 0
}

const runs = new WeakMap<object, number>()

export function startRun(key: object): () => boolean {
  const run = (runs.get(key) ?? 0) + 1
  runs.set(key, run)
  return () => runs.get(key) === run
}

const sizeRuns = new WeakMap<object, Partial<Record<Size, object>>>()

export function startSizeRun(element: object, size: Size): () => boolean {
  const keys = sizeRuns.get(element) ?? {}
  sizeRuns.set(element, keys)
  keys[size] ??= {}
  const ownLatest = startRun(keys[size])
  const elementRun = runs.get(element) ?? 0
  return () => ownLatest() && (runs.get(element) ?? 0) === elementRun
}

export const FOLLOWS_TRANSITION = 'follows-transition'

export function cssTime(value: string, fallback: number) {
  const number = Number.parseFloat(value)
  if (!Number.isFinite(number)) return fallback
  return value.trim().endsWith('ms') ? number : number * 1000
}

export function roleDuration(
  element: Element,
  role: 'press' | 'enter' | 'exit' | 'layout' | 'morph' | 'draw',
  fallback = 0,
) {
  return cssTime(
    getComputedStyle(element).getPropertyValue(`--motion-${role}-duration`),
    fallback,
  )
}

function cssList(value: string): string[] {
  const items: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < value.length; index++) {
    const character = value[index]
    if (character === '(') depth++
    else if (character === ')') depth--
    else if (character === ',' && depth === 0) {
      items.push(value.slice(start, index).trim())
      start = index + 1
    }
  }
  items.push(value.slice(start).trim())
  return items
}

export function transitionTiming(
  style: Pick<
    CSSStyleDeclaration,
    'transitionProperty' | 'transitionDuration' | 'transitionTimingFunction'
  >,
  property: string,
): { duration: number; easing: string } | null {
  const index = cssList(style.transitionProperty).findLastIndex(
    (name) => name === property || name === 'all',
  )
  if (index < 0) return null
  const at = (list: string[]) => list[index % list.length] ?? ''
  const duration = cssTime(at(cssList(style.transitionDuration)), 0)
  if (!(duration > 0)) return null
  return { duration, easing: at(cssList(style.transitionTimingFunction)) }
}

export function runningTransitions(
  element: Element,
  {
    property,
    subtree = false,
  }: { property?: string | readonly string[]; subtree?: boolean } = {},
): CSSTransition[] {
  const properties = typeof property === 'string' ? [property] : property
  return element
    .getAnimations({ subtree })
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        (properties === undefined || properties.includes(animation.transitionProperty)),
    )
}

export function transitionsSettled(
  element: Element,
  options?: { property?: string | readonly string[]; subtree?: boolean },
): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      void Promise.allSettled(
        runningTransitions(element, options).map((animation) => animation.finished),
      ).then(() => resolve())
    })
  })
}

export async function transitionsQuiet(
  element: Element,
  options?: { property?: string | readonly string[]; subtree?: boolean },
): Promise<void> {
  await transitionsSettled(element, options)
  while (runningTransitions(element, options).length > 0) {

    await transitionsSettled(element, options)
  }
}

type Size = 'height' | 'width'

export function sizeNow(element: HTMLElement, size: Size, rest: number): number {
  return runningTransitions(element, { property: size }).length > 0
    ? Number.parseFloat(getComputedStyle(element)[size])
    : rest
}

export function animateSize(
  element: HTMLElement,
  size: Size,
  from: number,
  to: number,
  {
    write = (value) => {
      element.style[size] = value
    },
    alongside,
  }: {
    write?: (value: string) => void
    alongside?: (start: boolean) => void
  } = {},
): Promise<boolean> {
  const latest = startSizeRun(element, size)
  withoutTransition(
    element,
    () => {
      write(`${from}px`)
      alongside?.(true)
    },
    { properties: [size] },
  )
  write(`${to}px`)
  alongside?.(false)
  return transitionsSettled(element, { property: size }).then(latest)
}

export function withoutTransition(
  element: HTMLElement | SVGElement | readonly (HTMLElement | SVGElement)[],
  change: () => void,
  {
    properties,
    subtree = false,
  }: { properties?: readonly string[]; subtree?: boolean } = {},
) {
  const elements = isList(element) ? element : [element]
  const parts = elements.flatMap((one) =>
    subtree ? [one, ...one.querySelectorAll<HTMLElement | SVGElement>('*')] : [one],
  )
  const held = parts.map((part) => {
    const before = part.style.transitionProperty
    if (!properties) {
      part.style.transitionProperty = 'none'
    } else {
      const list = getComputedStyle(part)
        .transitionProperty.split(',')
        .map((name) => name.trim())
      part.style.transitionProperty = list.includes('all')
        ? 'none'
        : transitionsWithout(list, properties).join(', ')
    }
    return () => {
      part.style.transitionProperty = before
    }
  })
  change()

  for (const one of elements) commitStyles(one)
  for (const release of held) release()
}

function isList<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value)
}

export function transitionsWithout(
  list: readonly string[],
  properties: readonly string[],
): string[] {
  return list.map((name) => (properties.includes(name) ? '--held' : name))
}

export function followSize(
  surface: HTMLElement,
  inner: HTMLElement,
  size: Size,
  {
    moving,
    settled,
    instant,
  }: {
    moving?: (from: number, to: number) => ((start: boolean) => void) | undefined
    settled?: () => void

    instant?: () => boolean
  } = {},
): () => void {

  const measure = () =>
    size === 'height' ? inner.offsetHeight : inner.getBoundingClientRect().width
  const sides =
    size === 'height'
      ? (['borderTopWidth', 'borderBottomWidth', 'paddingTop', 'paddingBottom'] as const)
      : (['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight'] as const)

  const outer = (inside: number) => {
    const style = getComputedStyle(surface)
    const chrome =
      style.boxSizing === 'border-box'
        ? sides
            .map((side) => Number.parseFloat(style[side]) || 0)
            .reduce((sum, value) => sum + value, 0)
        : 0
    const limit = size === 'height' ? style.maxHeight : style.maxWidth
    const max = limit.endsWith('px') ? Number.parseFloat(limit) : Infinity
    return Math.min(inside + chrome, max)
  }
  let last = measure()

  let hidden = false
  const observer = new ResizeObserver(() => {
    if (!inner.checkVisibility()) {
      if (hidden) return
      hidden = true
      startRun(surface)
      surface.style[size] = ''
      return
    }
    const inside = measure()
    if (hidden) {
      hidden = false
      last = inside
      settled?.()
      return
    }
    if (inside === last) return
    if (instant?.()) {
      last = inside

      startRun(surface)
      surface.style[size] = ''
      settled?.()
      return
    }
    const running = runningTransitions(surface, { property: size }).length > 0
    const from = sizeNow(surface, size, outer(last))
    const to = outer(inside)
    last = inside
    if (!running && Math.abs(to - from) < 0.5) return
    void animateSize(surface, size, from, to, {
      alongside: moving?.(from, to),
    }).then((latest) => {
      if (!latest) return
      surface.style[size] = ''
      settled?.()
    })
  })
  observer.observe(inner)
  return () => observer.disconnect()
}

export function followHeight(
  surface: HTMLElement,
  inner: HTMLElement,
  options?: Parameters<typeof followSize>[3],
): () => void {
  return followSize(surface, inner, 'height', options)
}

export function inertCopy(
  element: HTMLElement,
  style?: Partial<CSSStyleDeclaration>,
): HTMLElement {
  const copy = element.cloneNode(true) as HTMLElement
  for (const node of [copy, ...copy.querySelectorAll('[id]')]) node.removeAttribute('id')
  copy.setAttribute('aria-hidden', 'true')
  copy.inert = true
  Object.assign(
    copy.style,
    { position: 'absolute', margin: '0', pointerEvents: 'none' },
    style,
  )
  return copy
}

const holds = new WeakMap<HTMLElement, { frame: number; holders: number }>()

export function holdResizing(element: HTMLElement) {
  const shared = holds.get(element) ?? { frame: 0, holders: 0 }
  holds.set(element, shared)
  shared.holders += 1
  let stopped = false
  return {
    hold() {
      element.dataset.resizing = ''
      cancelAnimationFrame(shared.frame)

      shared.frame = requestAnimationFrame(() => {
        shared.frame = requestAnimationFrame(() => delete element.dataset.resizing)
      })
    },
    stop() {
      if (stopped) return
      stopped = true
      shared.holders -= 1
      if (shared.holders > 0) return
      cancelAnimationFrame(shared.frame)
      delete element.dataset.resizing
      holds.delete(element)
    },
  }
}

export function markResizing(element: HTMLElement | null) {
  if (!element) return
  const resizing = holdResizing(element)
  const observer = new ResizeObserver(() => resizing.hold())
  observer.observe(element)
  return () => {
    observer.disconnect()
    resizing.stop()
  }
}

export const collapseClassName =
  'h-(--collapse-height) transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] *:transition-opacity *:duration-[var(--motion-enter-duration,500ms)] *:ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-ending-style:h-0 data-ending-style:*:opacity-0 data-ending-style:*:duration-[var(--motion-exit-duration,400ms)] data-ending-style:*:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-starting-style:h-0 data-starting-style:*:opacity-0 data-instant:transition-none data-instant:*:transition-none motion-reduce:transition-none'

export const collapseGapClassNames = {
  none: '',
  before: 'pt-[var(--surface-gap,1rem)]',
  after: 'pb-[var(--surface-gap,1rem)]',
} as const

export type CollapseGap = keyof typeof collapseGapClassNames

export function widthsChanged(from: readonly number[], to: readonly number[]): boolean {
  return (
    from.length !== to.length ||
    from.some((width, index) => Math.abs(width - to[index]) >= 0.5)
  )
}

export function columnCells(table: HTMLTableElement) {
  return [...((table.tHead?.rows[0] ?? table.rows[0])?.cells ?? [])]
}

export function columnWidths(table: HTMLTableElement) {
  return columnCells(table).map((cell) => cell.getBoundingClientRect().width)
}

export function spanWidths(widths: readonly number[], spans: readonly number[]) {
  let column = 0
  return spans.map((span) => {
    const width = widths.slice(column, column + span).reduce((sum, next) => sum + next, 0)
    column += span
    return width
  })
}

export function followColumns(table: HTMLTableElement): () => void {
  const widths = (row: HTMLTableCellElement[]) =>
    row.map((cell) => cell.getBoundingClientRect().width)
  const sum = (list: number[]) => list.reduce((total, next) => total + next, 0)
  const hold = (width: number | null) => {
    table.style.tableLayout = width === null ? '' : 'fixed'
    table.style.width = width === null ? '' : `${width}px`
    table.toggleAttribute('data-columns-moving', width !== null)
  }

  let last = widths(columnCells(table))
  const sizes = new ResizeObserver(() => {
    if (!table.hasAttribute('data-columns-moving')) last = widths(columnCells(table))
  })
  const watch = () => {
    sizes.disconnect()
    for (const cell of columnCells(table)) sizes.observe(cell)
  }
  const changes = new MutationObserver((records) => {

    const rows = records.some(
      (record) =>
        record.target === table || record.target instanceof HTMLTableSectionElement,
    )
    if (!rows) return
    const row = columnCells(table)
    if (row.length !== last.length) {
      last = widths(row)
      watch()
      return
    }
    const from = row.map((cell, index) => sizeNow(cell, 'width', last[index]))
    hold(null)
    for (const cell of row) cell.style.width = ''
    const to = widths(row)
    last = to
    if (!widthsChanged(from, to)) return
    const latest = startRun(table)

    hold(Math.min(sum(from), sum(to)))
    const moves = row.map((cell, index) =>
      animateSize(cell, 'width', from[index], to[index]),
    )
    void Promise.all(moves).then(() => {
      if (!latest()) return
      for (const cell of row) cell.style.width = ''
      hold(null)
    })
  })
  watch()
  changes.observe(table, { childList: true, subtree: true })
  return () => {
    changes.disconnect()
    sizes.disconnect()
  }
}

export function followPanelContent(
  panel: HTMLElement,
  content: HTMLElement,
  variable: string,
): () => void {
  const write = (value: string) => panel.style.setProperty(variable, value)

  let last: { width: number; height: number } | null = null
  const observer = new ResizeObserver(([entry]) => {
    const [{ inlineSize: width, blockSize: height }] = entry.borderBoxSize
    const previous = last
    if (!previous || Math.abs(previous.width - width) >= 0.5) {
      last = { width, height }
      return
    }
    if (Math.abs(previous.height - height) < 0.5) return
    last = { width, height }
    const open =
      panel.hasAttribute('data-open') && !panel.hasAttribute('data-starting-style')
    if (!open) return
    if (runningTransitions(content, { property: 'height', subtree: true }).length > 0) {

      startRun(panel)
      write('auto')
      return
    }

    const style = getComputedStyle(panel)
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    const target = height + padding
    void animateSize(
      panel,
      'height',
      sizeNow(panel, 'height', previous.height + padding),
      target,
      {
        write,
      },
    ).then((latest) => {

      if (!latest || !panel.hasAttribute('data-open')) return
      if (panel.style.getPropertyValue(variable) === `${target}px`) write('auto')
    })
  })
  observer.observe(content)
  return () => observer.disconnect()
}

const registered = new Set<string>()

export function registerProperties(properties: readonly PropertyDefinition[]) {
  if (typeof CSS === 'undefined' || !('registerProperty' in CSS)) return
  for (const property of properties) {
    if (registered.has(property.name)) continue
    registered.add(property.name)
    try {
      CSS.registerProperty(property)
    } catch (error) {

      if (!(error instanceof DOMException && error.name === 'InvalidModificationError')) {
        throw error
      }
    }
  }
}

export function registerProgress(name: string) {
  registerProperties([{ name, syntax: '<number>', inherits: false, initialValue: '1' }])
}

export function progressOf(element: Element, name: string): number {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue(name))
  return Number.isFinite(value) ? value : 1
}

export function runProgress(
  element: HTMLElement | SVGElement,
  name: string,
  frame: (progress: number, done: boolean) => void,
) {
  const latest = startRun(element)
  withoutTransition(element, () => element.style.setProperty(name, '0'))
  element.style.setProperty(name, '1')
  const step = () => {
    if (!latest()) return
    if (runningTransitions(element, { property: name }).length === 0) {
      frame(1, true)
      return
    }
    frame(progressOf(element, name), false)
    requestAnimationFrame(step)
  }
  step()
}

export function stopProgress(element: Element) {
  startRun(element)
}

export type HighlightState = 'hidden' | 'shown' | 'fading'

export type HighlightEvent = 'item' | 'none' | 'faded'

export type HighlightStep = 'appear' | 'slide' | 'fade' | 'hide' | 'stay'

const STEPS: Record<
  HighlightState,
  Record<HighlightEvent, readonly [HighlightState, HighlightStep]>
> = {
  hidden: {
    item: ['shown', 'appear'],
    none: ['hidden', 'stay'],
    faded: ['hidden', 'stay'],
  },
  shown: {
    item: ['shown', 'slide'],
    none: ['fading', 'fade'],
    faded: ['shown', 'stay'],
  },
  fading: {
    item: ['shown', 'slide'],
    none: ['fading', 'stay'],
    faded: ['hidden', 'hide'],
  },
}

export function highlightStep(
  state: HighlightState,
  event: HighlightEvent,
): readonly [HighlightState, HighlightStep] {
  return STEPS[state][event]
}

type Box = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left' | 'width' | 'height'>

export function highlightBox(
  layer: Box,
  item: Box,
  corners: readonly string[],
  scale = 1,
  outset: Outset = NO_OUTSET,
) {
  const cap = Math.min(item.width, item.height) / scale / 2

  const grown = Math.min(...outset)
  const [tl, tr, br, bl] = corners.map(
    (corner) => Math.min(Number.parseFloat(corner) || 0, cap) + grown,
  )
  return {
    top: (item.top - layer.top) / scale - outset[0],
    right: (layer.right - item.right) / scale - outset[1],
    bottom: (layer.bottom - item.bottom) / scale - outset[2],
    left: (item.left - layer.left) / scale - outset[3],
    tl,
    tr,
    br,
    bl,
  }
}

export type Outset = readonly [number, number, number, number]

const NO_OUTSET: Outset = [0, 0, 0, 0]

export function translateOf(translate: string): readonly [number, number] {
  const [x = 0, y = 0] = translate
    .split(' ')
    .map((value) => Number.parseFloat(value) || 0)
  return [x, y]
}

export function insetsOf(
  clipPath: string,
): readonly [number, number, number, number] | null {
  const match = /^inset\(([^)]*?)(?:\s+round\s[^)]*)?\)$/.exec(clipPath.trim())
  if (!match) return null
  const values = match[1]!
    .trim()
    .split(/\s+/)
    .map((value) => Number.parseFloat(value))
  if (values.length === 0 || values.length > 4 || values.some(Number.isNaN)) return null
  const [top, right = top, bottom = top, left = right] = values as [number, ...number[]]
  return [top, right, bottom, left]
}

export function sameBox(
  a: ReturnType<typeof highlightBox>,
  b: ReturnType<typeof highlightBox>,
) {
  return (['left', 'top', 'bottom', 'right', 'tl', 'tr', 'br', 'bl'] as const).every(
    (edge) => Math.abs(a[edge] - b[edge]) < 0.5,
  )
}

export function boxesAround(item: Element, group: Element) {
  const boxes: Element[] = []
  for (let node = item; node !== group;) {
    const parent = node.parentElement
    if (!parent) break
    for (const sibling of parent.children) if (sibling !== node) boxes.push(sibling)
    node = parent
  }
  return boxes
}

function slidesOf(item: HTMLElement, within?: Element | null): CSSTransition[] {
  const slides: CSSTransition[] = []
  for (
    let at: HTMLElement | null = item;
    at && at !== within && (within ? within.contains(at) : at === item);
    at = at.parentElement
  )
    slides.push(...runningTransitions(at, { property: 'translate' }))
  return slides
}

function sliding(item: HTMLElement, within?: Element | null) {
  return slidesOf(item, within).length > 0
}

function boxOf(item: HTMLElement, within?: Element | null): Box {
  const moving = slidesOf(item, within)
  if (moving.length === 0) return item.getBoundingClientRect()
  const times = moving.map((transition) => transition.currentTime)
  for (const transition of moving) {
    const end = Number(transition.effect?.getComputedTiming().endTime ?? 0)
    transition.currentTime = Math.max(0, end - 0.01)
  }
  const box = item.getBoundingClientRect()
  moving.forEach((transition, at) => {
    transition.currentTime = times[at] ?? null
  })
  return box
}

const highlightClasses = {
  layout:
    'pointer-events-none absolute inset-0 opacity-0 [clip-path:inset(var(--highlight-top)_var(--highlight-right)_var(--highlight-bottom)_var(--highlight-left)_round_var(--highlight-tl)_var(--highlight-tr)_var(--highlight-br)_var(--highlight-bl))] [transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-[highlight=shown]:opacity-100 motion-safe:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),clip-path_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-safe:data-[highlight=fading]:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),clip-path_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
  morph:
    'pointer-events-none absolute inset-0 opacity-0 [clip-path:inset(var(--highlight-top)_var(--highlight-right)_var(--highlight-bottom)_var(--highlight-left)_round_var(--highlight-tl)_var(--highlight-tr)_var(--highlight-br)_var(--highlight-bl))] [transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-[highlight=shown]:opacity-100 motion-safe:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),clip-path_var(--motion-morph-duration,700ms)_var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-safe:data-[highlight=fading]:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),clip-path_var(--motion-morph-duration,700ms)_var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
}

export const highlightClassName = highlightClasses.layout

export const pickClassName = highlightClasses.morph

export const rowTintClassName = 'bg-foreground/5 dark:bg-foreground/7'

export const sunkColorClassName =
  '[--sunk:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--sunk:color-mix(in_oklab,var(--foreground)_16%,transparent)]'

export const sunkClassName = `${sunkColorClassName} bg-(--sunk)`

export const rowHighlightClassName = `${highlightClassName} z-20 ${rowTintClassName}`

export const hoveredRowTextClassName =
  '[&:is(a[href],button)]:hover:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))]'

export const pickedRowClassName =
  '[&[data-selected]]:bg-muted forced-colors:[&[data-selected]]:bg-[Highlight] forced-colors:[&[data-selected]]:text-[HighlightText] forced-colors:[&[data-selected]]:forced-color-adjust-none forced-colors:[&[data-selected]]:**:text-[HighlightText]'

export const tintedRowTextClassName =
  '[&:is([data-selected],[aria-selected=true],[aria-checked=true],[aria-current=true])]:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))] [&[data-glided]]:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))]'

export interface Highlight {

  readonly state: () => HighlightState

  move: (item: HTMLElement | null, from?: Box) => void

  reset: (instant: boolean) => void

  refit: () => void

  jump: (item: HTMLElement) => void

  item: () => HTMLElement | null
  stop: () => void
}

function registerHighlightProperties() {
  registerProperties(
    ['left', 'top', 'bottom', 'right', 'tl', 'tr', 'br', 'bl'].map((key) => ({
      name: `--highlight-${key}`,
      syntax: '<length>',
      inherits: false,
      initialValue: '0px',
    })),
  )
}

export function createHighlight(
  layer: HTMLElement,
  { outset = NO_OUTSET }: { outset?: Outset } = {},
): Highlight {
  registerHighlightProperties()
  let state: HighlightState = 'hidden'
  let item: HTMLElement | null = null

  let placed: ReturnType<typeof highlightBox> | null = null

  let fadingOver: HTMLElement | null = null

  const measure = (box: Box, of: HTMLElement) => {
    const style = getComputedStyle(of)
    const area = layer.getBoundingClientRect()

    const laid = Number.parseFloat(getComputedStyle(layer).width)
    return highlightBox(
      area,
      box,
      [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
      ],
      laid > 0 ? area.width / laid : 1,
      outset,
    )
  }

  const write = (values: ReturnType<typeof highlightBox>) => {
    placed = values
    for (const [key, value] of Object.entries(values)) {
      layer.style.setProperty(`--highlight-${key}`, `${value}px`)
    }
  }

  const place = (box: Box, of: HTMLElement) => {

    if (pursuit) {
      const drawn = insetsOf(getComputedStyle(layer).clipPath)
      stopPursuit()
      if (drawn && placed) {
        const [top, right, bottom, left] = drawn
        const from = { ...placed, top, right, bottom, left }
        jump(() => write(from))
      }
    }
    write(measure(box, of))
    layer.dataset.variant = of.dataset.variant ?? 'default'
  }

  let pursuit: { animation: Animation; from: number[] } | null = null
  const stopPursuit = () => {
    const running = pursuit
    pursuit = null
    running?.animation.cancel()
  }
  const clipOf = (insets: readonly number[], to: ReturnType<typeof highlightBox>) =>
    `inset(${insets.map((value) => `${value}px`).join(' ')} round ${to.tl}px ${to.tr}px ${to.br}px ${to.bl}px)`
  const insetsOfBox = (box: ReturnType<typeof highlightBox>) => [
    box.top,
    box.right,
    box.bottom,
    box.left,
  ]
  const pursue = (on: HTMLElement, wider: number, taller: number) => {
    const target = measure(boxOf(on, layer.parentElement), on)
    if (pursuit) {

      const [top = 0, right = 0, bottom = 0, left = 0] = pursuit.from
      pursuit.from = [top, right + wider, bottom + taller, left]
      ;(pursuit.animation.effect as KeyframeEffect).setKeyframes([
        { clipPath: clipOf(pursuit.from, target) },
        { clipPath: clipOf(insetsOfBox(target), target) },
      ])
      jump(() => write(target))
      return true
    }
    const [transition] = runningTransitions(layer, { property: 'clip-path' })
    const timing = transition?.effect?.getComputedTiming()
    const drawn = insetsOf(getComputedStyle(layer).clipPath)
    if (!transition || !timing || !drawn) return false
    const left = Number(timing.endTime) - Number(timing.localTime ?? 0)
    if (!(left > 0)) return false
    const from = [drawn[0], drawn[1] + wider, drawn[2] + taller, drawn[3]]
    const easing = transition.effect?.getTiming().easing ?? 'linear'
    const rate = transition.playbackRate
    jump(() => write(target))
    const animation = layer.animate(
      [
        { clipPath: clipOf(from, target) },
        { clipPath: clipOf(insetsOfBox(target), target) },
      ],
      { duration: left, easing },
    )
    animation.playbackRate = rate

    animation.startTime = document.timeline.currentTime
    const mine = { animation, from }
    pursuit = mine
    animation.finished.then(
      () => {
        if (pursuit === mine) pursuit = null
      },
      () => {},
    )
    return true
  }

  const ride = (on: HTMLElement, slide: CSSTransition) => {
    const effect = slide.effect
    if (!(effect instanceof KeyframeEffect)) return false
    const [first, last] = [effect.getKeyframes()[0], effect.getKeyframes().at(-1)]
    const timing = effect.getComputedTiming()
    if (!first || !last || slide.currentTime === null) return false
    const [fromX, fromY] = translateOf(String(first.translate ?? '0px'))
    const [toX, toY] = translateOf(String(last.translate ?? '0px'))
    const target = measure(boxOf(on, layer.parentElement), on)
    const [dx, dy] = [fromX - toX, fromY - toY]
    const from = [
      target.top + dy,
      target.right - dx,
      target.bottom - dy,
      target.left + dx,
    ]
    stopPursuit()
    jump(() => {
      write(target)
      layer.dataset.variant = on.dataset.variant ?? 'default'
    })
    const animation = layer.animate(
      [
        { clipPath: clipOf(from, target) },
        { clipPath: clipOf(insetsOfBox(target), target) },
      ],
      {
        duration: Number(timing.duration) || 0,
        delay: Number(effect.getTiming().delay) || 0,
        easing: effect.getTiming().easing ?? 'linear',
        id: FOLLOWS_TRANSITION,
      },
    )
    animation.playbackRate = slide.playbackRate
    animation.currentTime = slide.currentTime
    const mine = { animation, from }
    pursuit = mine
    animation.finished.then(
      () => {
        if (pursuit === mine) pursuit = null
      },
      () => {},
    )
    return true
  }

  const enter = (next: HighlightState) => {
    state = next
    layer.dataset.highlight = next
  }

  let around: Element[] = []

  const release = (boxes: Iterable<Element | null>) => {
    for (const box of boxes) {
      if (!box || box === layer || box === item || box === fadingOver) continue
      if (!around.includes(box)) sizes.unobserve(box)
    }
  }
  const watchAround = () => {
    const before = around
    const group = layer.parentElement
    around = item && group?.contains(item) ? boxesAround(item, group) : []
    for (const box of around) sizes.observe(box)
    release(before)
  }
  const follow = (next: HTMLElement | null) => {
    if (next === item) return
    const last = item
    last?.removeAttribute('data-glided')
    item = next
    if (next) {
      next.setAttribute('data-glided', '')
      sizes.observe(next)
    }
    watchAround()
    release([last])
  }

  const send = (event: HighlightEvent, next: HTMLElement | null, from?: Box) => {
    const [to, step] = highlightStep(state, event)
    if (step === 'stay') return
    if (step === 'appear' && next) {

      place(from ?? next.getBoundingClientRect(), next)

      commitStyles(layer)
    }
    enter(to)
    if (next) place(boxOf(next, layer.parentElement), next)
    const last = item
    follow(next)
    const faded = fadingOver
    fadingOver = step === 'fade' ? last : null
    if (fadingOver) sizes.observe(fadingOver)
    release([faded])

    if (step === 'fade' && !fadingOut()) send('faded', null)
  }

  const fadingOut = () => runningTransitions(layer, { property: 'opacity' }).length > 0
  const gliding = () =>
    pursuit !== null || runningTransitions(layer, { property: 'clip-path' }).length > 0

  const faded = (event: TransitionEvent) => {
    if (event.target === layer && event.propertyName === 'opacity') send('faded', null)
  }

  let layerSize = [layer.offsetWidth, layer.offsetHeight]

  const resized = () => {
    const [width, height] = [layer.offsetWidth, layer.offsetHeight]
    const [wider, taller] = [width - layerSize[0]!, height - layerSize[1]!]
    layerSize = [width, height]
    return [wider, taller] as const
  }
  const rebase = (wider: number, taller: number) => {
    if ((wider === 0 && taller === 0) || !gliding()) return
    const drawn = insetsOf(getComputedStyle(layer).clipPath)
    if (!drawn) return

    stopPursuit()
    jump(() => {
      layer.style.setProperty('--highlight-top', `${drawn[0]}px`)
      layer.style.setProperty('--highlight-right', `${drawn[1] + wider}px`)
      layer.style.setProperty('--highlight-bottom', `${drawn[2] + taller}px`)
      layer.style.setProperty('--highlight-left', `${drawn[3]}px`)
    })
  }

  const jump = (write: () => void) =>
    withoutTransition(layer, write, {
      properties: ['clip-path', 'background-color'],
    })

  const refit = (moving = false) => {
    const on = item ?? (state === 'fading' ? fadingOver : null)
    if (!on || state === 'hidden') return
    if (!on.isConnected) {
      if (item) send('none', null)
      return
    }

    if (on !== item && !sliding(on, layer.parentElement)) {
      const next = measure(boxOf(on, layer.parentElement), on)
      if (placed && sameBox(placed, next)) return
      if (!(gliding() && pursue(on, 0, 0)))
        jump(() => place(boxOf(on, layer.parentElement), on))
      return
    }

    const [slide] = slidesOf(on, layer.parentElement)
    if (on === item && slide && ride(on, slide)) return
    if (moving || sliding(on, layer.parentElement) || gliding()) {

      if (pursuit && on === item && !sliding(on, layer.parentElement)) pursue(on, 0, 0)
      else place(boxOf(on, layer.parentElement), on)
      return
    }
    const next = measure(boxOf(on, layer.parentElement), on)
    if (placed && sameBox(placed, next)) return
    jump(() => place(boxOf(on, layer.parentElement), on))
  }

  const sizes = new ResizeObserver(() => {
    const on = item ?? (state === 'fading' ? fadingOver : null)
    const [wider, taller] = resized()

    if (
      on?.isConnected &&
      state !== 'hidden' &&
      gliding() &&
      !sliding(on, layer.parentElement) &&
      (wider !== 0 ||
        taller !== 0 ||
        !placed ||
        !sameBox(placed, measure(boxOf(on, layer.parentElement), on))) &&
      pursue(on, wider, taller)
    ) {
      return
    }
    const moving = gliding() || (on !== null && sliding(on, layer.parentElement))
    rebase(wider, taller)
    refit(moving)
  })
  sizes.observe(layer)

  const reshape = () => {
    if (!item || state === 'hidden' || !item.isConnected) return

    if (sliding(item, layer.parentElement) || gliding()) return
    const shown = item
    withoutTransition(layer, () => place(boxOf(shown, layer.parentElement), shown))
  }
  const shaped = new MutationObserver(reshape)
  shaped.observe(document.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-shape'],
  })

  const rounded = new MutationObserver(reshape)
  rounded.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['style'],
  })
  layer.addEventListener('transitionend', faded)

  return {
    state: () => state,
    item: () => item,
    move: (next, from) => send(next ? 'item' : 'none', next, from),
    jump: (next) =>
      withoutTransition(layer, () => {
        if (state !== 'shown') enter('hidden')
        send('item', next)
      }),

    refit: () => {
      watchAround()
      refit()
    },
    reset: (instant) => {
      stopPursuit()
      follow(null)
      const faded = fadingOver
      fadingOver = null
      release([faded])

      if (!instant) {
        enter('hidden')
        return
      }
      withoutTransition(layer, () => enter('hidden'))
    },
    stop: () => {
      stopPursuit()
      follow(null)
      sizes.disconnect()
      shaped.disconnect()
      rounded.disconnect()
      layer.removeEventListener('transitionend', faded)
    },
  }
}

export type PopupPhase = 'closed' | 'open' | 'closing' | 'ending'

export function popupNext(
  phase: PopupPhase,
  {
    open,
    ending,
    endingChanged,
  }: { open: boolean; ending: boolean; endingChanged: boolean },
): readonly [PopupPhase, 'appear' | 'turn' | null] {
  if (open) {
    if (phase === 'open') return ['open', null]
    return ['open', phase === 'closed' ? 'appear' : 'turn']
  }
  if (phase === 'closed') return ['closed', null]
  if (ending) return ['ending', null]
  if (phase === 'ending' || endingChanged) return ['closed', null]
  return ['closing', null]
}

function elementsCameOrWent(record: MutationRecord) {
  return [...record.addedNodes, ...record.removedNodes].some(
    (node) => node instanceof Element,
  )
}

function rowsCameOrWent(record: MutationRecord) {
  return [...record.addedNodes, ...record.removedNodes].some(
    (node) =>
      node instanceof Element &&
      (node.matches('[data-menu-row]') || node.querySelector('[data-menu-row]') !== null),
  )
}

let keyedLast = false
let watchingInput = false
function pressedKeyLast() {
  watchInput()
  return keyedLast
}

function watchInput() {
  if (watchingInput) return
  watchingInput = true
  const keyed = () => {
    keyedLast = true
  }
  const pointed = () => {
    keyedLast = false
  }
  document.addEventListener('keydown', keyed, true)
  document.addEventListener('pointerdown', pointed, true)
  document.addEventListener('pointermove', pointed, true)

  document.addEventListener('pointerover', pointed, true)
}

export function followRows(
  list: HTMLElement,
  layer: HTMLElement,
  { popup, bounds = popup }: { popup: HTMLElement; bounds?: HTMLElement },
) {
  watchInput()
  const highlight = createHighlight(layer)
  const opener = popup.hasAttribute('data-nested')
    ? document.getElementById(popup.getAttribute('aria-labelledby') ?? '')
    : null
  let phase: PopupPhase = 'closed'
  let first = true
  let waiting = false
  let inside = false
  let frame = 0

  const own = (row: Element) => {
    const nested = row.parentElement?.closest('[data-nested]')
    return !nested || !list.contains(nested)
  }
  const ownRow = (selector: string) =>
    [...list.querySelectorAll<HTMLElement>(selector)].find(own) ?? null
  const target = () =>
    ownRow(':scope [data-menu-row][data-highlighted]') ??
    ownRow(':scope [data-menu-row][data-open]')

  const go = (row: HTMLElement) =>
    pressedKeyLast() ? highlight.jump(row) : highlight.move(row)

  const fromOpener = (opener: HTMLElement) => {
    waiting = false
    const row = target()
    if (phase !== 'open' || !row) {
      sync()
      return
    }
    if (pressedKeyLast()) {
      highlight.jump(row)
      return
    }
    const from = opener.getBoundingClientRect()
    const box = row.getBoundingClientRect()
    highlight.move(row, {
      top: from.top,
      bottom: from.bottom,
      height: from.height,
      left: box.left,
      right: box.right,
      width: box.width,
    })
  }

  const sync = () => {
    if (phase !== 'open' || waiting) return
    const row = target()
    if (!row) {

      if (!inside || ownRow(':scope [data-highlighted]')) highlight.move(null)
      return
    }
    if (first && opener) {

      first = false
      waiting = true
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => fromOpener(opener))
      })
      return
    }
    first = false
    go(row)
  }

  const opened = (records: MutationRecord[] = []) => {
    const [next, start] = popupNext(phase, {
      open: popup.hasAttribute('data-open'),
      ending: popup.hasAttribute('data-ending-style'),
      endingChanged: records.some(
        (record) => record.attributeName === 'data-ending-style',
      ),
    })
    phase = next
    if (start) {
      highlight.reset(start === 'appear')
      first = true
    }
    sync()
  }

  const moved = (event: PointerEvent) => {
    const box = bounds.getBoundingClientRect()
    inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom
    if (!inside && phase === 'open' && !target()) highlight.move(null)
  }

  const changed = () =>
    queueMicrotask(() => {
      if (phase !== 'open' || waiting) return
      const row = target()
      if (!row) highlight.move(null)
      else if (row === highlight.item()) highlight.refit()
      else go(row)
    })

  opened()
  document.addEventListener('pointermove', moved)
  const rows = new MutationObserver((records) => {
    if (records.some(rowsCameOrWent)) changed()
    else queueMicrotask(sync)
  })
  rows.observe(list, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-highlighted', 'data-open'],
  })
  const state = new MutationObserver(opened)
  state.observe(popup, {
    attributes: true,
    attributeFilter: ['data-open', 'data-ending-style'],
  })
  return () => {
    rows.disconnect()
    state.disconnect()
    cancelAnimationFrame(frame)
    document.removeEventListener('pointermove', moved)
    highlight.stop()
  }
}

export type HighlightTarget = HTMLElement | 'none' | 'gap'

export function itemMatching(
  area: HTMLElement,
  selector: string,
  { rows }: { rows?: string } = {},
) {
  return (node: EventTarget | null): HighlightTarget => {
    const element = node instanceof Element ? node : null
    const item = element?.closest<HTMLElement>(selector)
    if (!item || !area.contains(item)) {
      const row = rows ? element?.closest(rows) : null
      return row && area.contains(row) ? 'none' : 'gap'
    }
    return item.matches(
      '[data-disabled], [data-readonly], :disabled, [aria-disabled="true"]',
    )
      ? 'none'
      : item
  }
}

export function followPointer(
  area: HTMLElement,
  layer: HTMLElement,
  {
    itemOf,
    current,
    focus = false,
  }: {
    itemOf: (node: EventTarget | null) => HighlightTarget
    current?: string
    focus?: boolean
  },
) {
  watchInput()
  const highlight = createHighlight(layer)
  let hovered: HTMLElement | null = null
  let focused: HTMLElement | null = null
  let last: 'pointer' | 'focus' = 'pointer'
  let frame = 0
  let shown: HTMLElement | null = null

  let held: HTMLElement | null = null

  const target = () =>
    (last === 'focus' ? (focused ?? hovered) : (hovered ?? focused)) ??
    (current ? area.querySelector<HTMLElement>(current) : null) ??
    held

  const move = (item: HTMLElement | null) => {
    shown = item
    if (item && pressedKeyLast()) highlight.jump(item)
    else highlight.move(item)
  }

  const sync = () => {
    cancelAnimationFrame(frame)
    const item = target()
    if (item || !current) {
      move(item)
      return
    }

    frame = requestAnimationFrame(() => {

      if (!target() && shown && document.activeElement?.closest('[data-ending-style]')) {
        held = shown
      }
      move(target())
    })
  }

  const release = () => {
    if (!held) return
    held = null

    queueMicrotask(sync)
  }

  const over = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const under = itemOf(event.target)
    if (under === 'gap') return
    const next = under === 'none' ? null : under
    if (next === hovered && last === 'pointer') return
    hovered = next
    last = 'pointer'
    sync()
  }
  const leave = () => {
    hovered = null
    sync()
  }
  const focusIn = (event: FocusEvent) => {
    const under = itemOf(event.target)

    if (
      under instanceof HTMLElement &&
      event.target instanceof Element &&
      event.target.matches(':focus-visible')
    ) {
      focused = under
      last = 'focus'
      sync()
    }
  }
  const focusOut = (event: FocusEvent) => {
    if (!focused || itemOf(event.target) !== focused) return
    focused = null

    if (!(itemOf(event.relatedTarget) instanceof HTMLElement)) sync()
  }

  sync()
  document.addEventListener('focusin', release, true)
  document.addEventListener('pointerdown', release, true)
  area.addEventListener('pointerover', over)
  area.addEventListener('pointerleave', leave)
  if (focus) {
    area.addEventListener('focusin', focusIn)
    area.addEventListener('focusout', focusOut)
  }

  const items = new MutationObserver((records) => {
    if (!records.some(elementsCameOrWent)) return
    queueMicrotask(() => {
      if (hovered && !hovered.isConnected) hovered = null
      if (focused && !focused.isConnected) focused = null
      if (shown && shown.isConnected && shown === target()) highlight.refit()
      else sync()
    })
  })
  items.observe(area, { subtree: true, childList: true })

  const picked = new MutationObserver(() => queueMicrotask(() => highlight.refit()))
  picked.observe(area, {
    attributes: true,
    subtree: true,
    attributeFilter: ['data-selected'],
  })
  const opened = new MutationObserver(sync)
  if (current) {
    opened.observe(area, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-open'],
    })
  }
  return () => {
    cancelAnimationFrame(frame)
    items.disconnect()
    picked.disconnect()
    opened.disconnect()
    document.removeEventListener('focusin', release, true)
    document.removeEventListener('pointerdown', release, true)
    area.removeEventListener('pointerover', over)
    area.removeEventListener('pointerleave', leave)
    area.removeEventListener('focusin', focusIn)
    area.removeEventListener('focusout', focusOut)
    highlight.stop()
  }
}

export function followFocus(
  area: HTMLElement,
  layer: HTMLElement,
  itemOf: (node: EventTarget | null) => HTMLElement | null,
) {
  watchInput()
  const highlight = createHighlight(layer)
  const focusIn = (event: FocusEvent) => {
    const item = itemOf(event.target)
    if (item && pressedKeyLast()) highlight.jump(item)
    else if (item) highlight.move(item)
  }
  const focusOut = (event: FocusEvent) => {

    if (!itemOf(event.relatedTarget)) highlight.move(null)
  }
  const item = itemOf(document.activeElement)
  if (item) highlight.move(item)
  area.addEventListener('focusin', focusIn)
  area.addEventListener('focusout', focusOut)
  return () => {
    area.removeEventListener('focusin', focusIn)
    area.removeEventListener('focusout', focusOut)
    highlight.stop()
  }
}

export function followPick(
  area: HTMLElement,
  layer: HTMLElement,
  {
    picked,
    attributes,
    outset,
  }: { picked: () => HTMLElement | null; attributes: string[]; outset?: Outset },
) {
  const highlight = createHighlight(layer, { outset })

  let settled = false
  const frame = requestAnimationFrame(() => {
    settled = true
  })

  const sync = () => {
    const item = picked()
    if (item === highlight.item()) return
    if (settled || !item) highlight.move(item)
    else highlight.jump(item)
  }

  const first = picked()
  if (first) highlight.jump(first)

  let stopped = false
  const changed = new MutationObserver(() =>
    queueMicrotask(() => {
      if (stopped) return
      highlight.refit()
      sync()
    }),
  )

  changed.observe(area, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: attributes,
  })
  return () => {
    stopped = true
    cancelAnimationFrame(frame)
    changed.disconnect()
    highlight.stop()
  }
}

export interface Spot {
  x: number
  y: number
}

interface Placed extends Spot {
  left: number
  top: number
  width: number
  height: number
  direction: string

  across: number
  rowLeft: number
  rowTop: number
}

export type FlowAcross = 'glide' | 'fade'

export function flowMoveOf(
  start: readonly [number, number],
  height: number,
  across: FlowAcross,
): FlowAcross {
  return across === 'fade' && Math.abs(start[1]) > height / 2 ? 'fade' : 'glide'
}

type Styled = HTMLElement | SVGElement

export type Taken = readonly [Styled, string]

interface Running {

  path: number[]
  transition: CSSTransition
  keyframes: Keyframe[]
  timing: EffectTiming

  at: number

  read: number
}

export function flowStart(
  was: Spot,
  moving: readonly [number, number],
  now: Spot,
): readonly [number, number] | null {
  const x = was.x + moving[0] - now.x
  const y = was.y + moving[1] - now.y
  return Math.abs(x) < 0.5 && Math.abs(y) < 0.5 ? null : [x, y]
}

export function reordered<T>(before: readonly T[], after: readonly T[]): Set<T> {
  const was = new Map(before.map((item, index) => [item, index]))
  const kept = after.filter((item) => was.has(item))
  const ranks = kept.map((item) => was.get(item)!)

  const tails: number[] = []
  const previous: number[] = []
  for (const [index, rank] of ranks.entries()) {
    let low = 0
    let high = tails.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (ranks[tails[middle]!]! < rank) low = middle + 1
      else high = middle
    }
    previous[index] = low > 0 ? tails[low - 1]! : -1
    tails[low] = index
  }
  const stayed = new Set<number>()
  for (let at = tails.at(-1) ?? -1; at !== -1; at = previous[at]!) stayed.add(at)
  return new Set(kept.filter((_, index) => !stayed.has(index)))
}

export function sizeMoves({
  stacked,
  heightChanged,
  sizing,
}: {
  stacked: boolean
  heightChanged: boolean
  sizing: boolean
}): boolean {
  return !sizing && (!stacked || heightChanged)
}

export function onlyCopiesWent(
  records: readonly Pick<MutationRecord, 'addedNodes' | 'removedNodes'>[],
): boolean {
  return records.every(
    (record) =>
      record.addedNodes.length === 0 &&
      [...record.removedNodes].every(
        (node) => node instanceof HTMLElement && node.hasAttribute('data-leaving'),
      ),
  )
}

export function resizeGlides({
  moved,
  narrowed,
  inside,
}: {

  moved: boolean

  narrowed: boolean

  inside: boolean
}): boolean {
  return moved && (inside || !narrowed)
}

const layoutAttributes = new Set([
  'style',
  'data-flow',
  'data-flowing',
  'data-flow-over',
  'data-leaving',
  'data-resizing',
])

export function changesContent(record: Pick<MutationRecord, 'type' | 'attributeName'>) {
  return record.type !== 'attributes' || !layoutAttributes.has(record.attributeName ?? '')
}

export function resizeJumps(change: Parameters<typeof resizeGlides>[0]): boolean {
  return change.narrowed && !resizeGlides(change)
}

function borderBoxOf(item: HTMLElement, style: CSSStyleDeclaration): [number, number] {
  const width = parseFloat(style.width)
  const height = parseFloat(style.height)
  return style.boxSizing === 'border-box' && width >= 0 && height >= 0
    ? [width, height]
    : [item.offsetWidth, item.offsetHeight]
}

function spotOf(item: HTMLElement, row: HTMLElement, box: DOMRect): Placed {
  const itemBox = item.getBoundingClientRect()
  const style = getComputedStyle(item)
  const [width, height] = borderBoxOf(item, style)
  const [x, y] = translateOf(style.translate)
  const left = (itemBox.left + itemBox.right) / 2 - x - box.left - width / 2
  const top = (itemBox.top + itemBox.bottom) / 2 - y - box.top - height / 2
  const parentWidth = row.offsetParent?.clientWidth ?? box.width
  const fromLeft = row.offsetLeft + left
  const fromRight = parentWidth - row.offsetLeft - left - width
  const rtl = style.direction === 'rtl'
  return {
    x: rtl ? fromRight : fromLeft,
    across: rtl ? fromLeft : fromRight,
    y: row.offsetTop + top,
    left,
    top,
    width,
    height,
    direction: style.direction,
    rowLeft: row.offsetLeft,
    rowTop: row.offsetTop,
  }
}

function pathTo(root: Element, node: Element): number[] {
  const path: number[] = []
  for (let at = node; at !== root && at.parentElement; at = at.parentElement)
    path.unshift([...at.parentElement.children].indexOf(at))
  return path
}

function atPath(root: Element, path: readonly number[]): Element | undefined {
  let at: Element | undefined = root
  for (const index of path) at = at?.children[index]
  return at
}

function runningOn(
  item: HTMLElement,
  transitions: readonly CSSTransition[] = runningTransitions(item, {
    subtree: true,
  }),
): Running[] {
  const read = performance.now()
  return transitions.flatMap((transition) => {
    const effect = transition.effect as KeyframeEffect | null

    if (!effect?.target || effect.pseudoElement) return []
    return [
      {
        path: pathTo(item, effect.target),
        transition,
        keyframes: effect.getKeyframes(),
        timing: effect.getTiming(),
        at: Number(transition.currentTime ?? 0),
        read,
      },
    ]
  })
}

function takeOver(ghost: HTMLElement, running: readonly Running[]): Taken[] {
  const now = performance.now()
  const values: [Styled, string, string][] = []
  for (const { path, transition, keyframes, timing, at, read } of running) {
    const target = atPath(ghost, path)
    if (!(target instanceof HTMLElement || target instanceof SVGElement)) continue
    const replay = target.animate(keyframes, { ...timing, fill: 'both' })
    replay.pause()

    replay.currentTime =
      transition.currentTime === null
        ? at + (now - read) * transition.playbackRate
        : Number(transition.currentTime)

    const property = transition.transitionProperty
    values.push([target, property, getComputedStyle(target).getPropertyValue(property)])
    replay.cancel()
  }
  for (const [target, property, value] of values)
    target.style.setProperty(property, value)
  return values.map(([target, property]) => [target, property] as const)
}

export function glideFrom(item: HTMLElement, top: number) {
  const moved = top - item.getBoundingClientRect().top
  if (Math.abs(moved) < 0.5) return
  withoutTransition(item, () => {
    item.style.translate = `0 ${moved}px`
  })
  item.style.removeProperty('translate')
}

export function fromWhereItIs(item: HTMLElement) {
  const running = runningOn(item)
  return (copy: HTMLElement) => takeOver(copy, running)
}

export function returnFromCopy(item: HTMLElement, copy: HTMLElement) {
  const running = runningOn(copy)
  copy.remove()
  let taken: readonly Taken[] = []
  withoutTransition(
    item,
    () => {
      taken = takeOver(item, running)
    },
    { subtree: true },
  )
  for (const [part, property] of taken) part.style.removeProperty(property)
}

interface Leaving {
  item: HTMLElement
  parent: HTMLElement
  next?: Node | null
  style: Partial<CSSStyleDeclaration>
  from: (copy: HTMLElement) => readonly Taken[]
}

export function leaveAsCopy(item: HTMLElement, options: Omit<Leaving, 'item'>) {
  return leaveAsCopies([{ item, ...options }])[0]!
}

export function leaveAsCopies(leaving: readonly Leaving[]): HTMLElement[] {
  const copies = leaving.map(({ item, style }) => inertCopy(item, style))

  const taken: Taken[] = []
  withoutTransition(
    copies,
    () => {

      leaving.forEach(({ parent, next = null }, at) =>
        parent.insertBefore(copies[at]!, next?.parentNode === parent ? next : null),
      )
      leaving.forEach(({ from }, at) => taken.push(...from(copies[at]!)))
    },
    { subtree: true },
  )
  for (const [part, property] of taken) part.style.removeProperty(property)
  for (const copy of copies) {

    copy.dataset.leaving = ''
    void transitionsSettled(copy).then(() => copy.remove())
  }
  return copies
}

function leaving(
  item: HTMLElement,
  spot: Placed,
  running: readonly Running[],
  row: HTMLElement,
  parent: HTMLElement,
  next: Node | null,
): Leaving {
  const table = row.closest('table')

  const columns =
    table && item instanceof HTMLTableRowElement ? columnWidths(table) : null

  const group =
    parent !== row && getComputedStyle(parent).position !== 'static'
      ? {
          left: parent.offsetLeft + parent.clientLeft,
          top: parent.offsetTop + parent.clientTop,
        }
      : { left: 0, top: 0 }
  return {
    item,
    parent,
    next,
    style: {

      direction: spot.direction,

      left: `${spot.left + spot.rowLeft - row.offsetLeft - group.left}px`,
      top: `${spot.top + spot.rowTop - row.offsetTop - group.top}px`,

      boxSizing: 'border-box',
      width: `${spot.width}px`,
      height: `${spot.height}px`,
    },
    from: (copy) => {
      if (columns && copy instanceof HTMLTableRowElement) {
        const cells = [...copy.cells]
        const widths = spanWidths(
          columns,
          cells.map((cell) => cell.colSpan),
        )

        Object.assign(copy.style, {
          display: 'table',
          tableLayout: 'fixed',
          borderSpacing: '0',
        })
        cells.forEach((cell, index) => {
          Object.assign(cell.style, {
            boxSizing: 'border-box',
            width: `${widths[index]}px`,
          })
        })
      }
      return takeOver(copy, running)
    },
  }
}

export function followFlow(
  row: HTMLElement,
  items: string,
  {
    resized,
    holding,
    key,
    across = 'glide',
  }: {

    key?: string

    resized?: (jumps: boolean) => void

    holding?: () => (() => void) | undefined

    across?: FlowAcross
  } = {},
): () => void {
  const own = `:is(${items}):not([data-leaving])`
  const matching = () =>
    row.querySelectorAll<HTMLElement>(
      `:scope > ${own}, :scope > [data-flow-group] > ${own}`,
    )
  const isGroup = (node: Node): node is HTMLElement =>
    node instanceof HTMLElement && node.hasAttribute('data-flow-group')

  const itemsIn = (node: Node): HTMLElement[] =>
    isGroup(node)
      ? [...node.querySelectorAll<HTMLElement>(`:scope > ${own}`)]
      : node instanceof HTMLElement
        ? [node]
        : []

  const copyOf = (item: HTMLElement) => {
    const id = key ? item.getAttribute(key) : null
    if (!key || id === null) return null
    const copy = `[data-leaving][${key}="${CSS.escape(id)}"]`
    return row.querySelector<HTMLElement>(
      `:scope > ${copy}, :scope > [data-flow-group] > ${copy}`,
    )
  }
  let seen = new Map<Element, { spot: Placed; running: Running[] }>()

  const lifted = new Map<HTMLElement, { position: string; zIndex: string }>()

  const drawn = () => row.checkVisibility({ contentVisibilityAuto: true })
  const measure = () => {
    if (!drawn()) {
      seen = new Map()
      return
    }
    const box = row.getBoundingClientRect()
    const all = matching()

    const mine = new Map<Element, CSSTransition[]>([...all].map((item) => [item, []]))
    for (const transition of runningTransitions(row, { subtree: true })) {
      let at = (transition.effect as KeyframeEffect | null)?.target ?? null
      while (at && at !== row && !mine.has(at)) at = at.parentElement
      if (at && at !== row) mine.get(at)!.push(transition)
    }
    seen = new Map()
    for (const item of all) {
      seen.set(item, {
        spot: spotOf(item, row, box),
        running: runningOn(item, mine.get(item)),
      })
    }
  }

  const glide = (over: ReadonlySet<Element> = new Set()) => {
    if (!drawn()) {
      measure()
      return
    }
    const held = holding?.()
    const box = row.getBoundingClientRect()
    const starts: [HTMLElement, readonly [number, number]][] = []
    const fades: [HTMLElement, { spot: Placed; running: Running[] }][] = []
    for (const item of matching()) {
      const was = seen.get(item)
      if (!was || item.hasAttribute('data-flow-held')) continue
      const [x, y] = translateOf(getComputedStyle(item).translate)
      const now = spotOf(item, row, box)
      const right = now.direction === 'rtl'
      const from =
        was.spot.direction === now.direction
          ? was.spot
          : { ...was.spot, x: was.spot.across }
      const start = flowStart(from, [right ? -x : x, y], now)
      if (!start) continue
      if (flowMoveOf(start, now.height, across) === 'fade') fades.push([item, was])
      else starts.push([item, right ? [-start[0], start[1]] : start])
    }
    if (fades.length > 0) {

      const back = new Map<HTMLElement, HTMLElement>()
      for (const [item] of fades) {
        const copy = copyOf(item)
        if (!copy) continue
        const box = item.getBoundingClientRect()
        const at = copy.getBoundingClientRect()
        if (
          Math.abs(box.top - at.top) < box.height / 2 &&
          Math.abs(box.left - at.left) < box.width
        )
          back.set(item, copy)
      }

      leaveAsCopies(
        fades.map(([item, was]) =>
          leaving(item, was.spot, was.running, row, item.parentElement ?? row, item),
        ),
      )
      const faded = fades.map(([item]) => item)
      for (const item of faded)
        for (const transition of runningTransitions(item, {
          property: 'translate',
        }))
          transition.cancel()
      for (const [item, copy] of back) returnFromCopy(item, copy)
      const fresh = faded.filter((item) => !back.has(item))
      withoutTransition(fresh, () => {
        for (const item of fresh) item.style.opacity = '0'
      })
      for (const item of fresh) item.style.removeProperty('opacity')
    }
    for (const [item, [x, y]] of starts) {
      item.dataset.flow = 'start'
      item.style.translate = `${x}px ${y}px`
      if (over.has(item) && !item.hasAttribute('data-flow-over')) {
        item.dataset.flowOver = ''
        const { position, zIndex } = item.style
        if (getComputedStyle(item).position === 'static') item.style.position = 'relative'
        item.style.zIndex = '1'
        lifted.set(item, { position, zIndex })
      }
    }

    for (const [item] of starts) commitStyles(item)
    for (const [item] of starts) {
      delete item.dataset.flow
      item.style.translate = ''
      item.dataset.flowing = ''
      const latest = startRun(item)
      void transitionsSettled(item, { property: 'translate' }).then(() => {
        if (!latest()) return
        delete item.dataset.flowing
        const was = lifted.get(item)
        if (!was) return
        lifted.delete(item)
        delete item.dataset.flowOver
        Object.assign(item.style, was)
      })
    }
    measure()
    held?.()
  }

  const around = new Set<Element>(
    [
      row,
      row.offsetParent,
      row.parentElement,
      ...(row.parentElement?.children ?? []),
    ].filter((element): element is Element => element !== null),
  )
  const stacked =
    row instanceof HTMLTableElement || row instanceof HTMLTableSectionElement
  const heights = new WeakMap<Element, number>()
  const widths = new WeakMap<Element, number>()
  const aroundOnly = (entries: readonly ResizeObserverEntry[]) =>
    entries.every((entry) => around.has(entry.target))
  const resizes = new ResizeObserver((entries) => {
    let moves = false
    let narrowed = false

    let sizing: readonly CSSTransition[] | undefined
    for (const entry of entries) {
      if (around.has(entry.target)) {
        const width = entry.borderBoxSize[0]?.inlineSize ?? 0
        const was = widths.get(entry.target)
        if (was !== undefined && Math.abs(was - width) >= 0.5) narrowed = true
        widths.set(entry.target, width)
        continue
      }
      const height = entry.borderBoxSize[0]?.blockSize ?? 0
      if (
        sizeMoves({
          stacked,
          heightChanged: heights.get(entry.target) !== height,
          sizing: (sizing ??= runningTransitions(row, {
            property: ['width', 'height'],
            subtree: true,
          })).some((transition) => {
            const target = (transition.effect as KeyframeEffect | null)?.target
            return target ? entry.target.contains(target) : false
          }),
        })
      )
        moves = true
      heights.set(entry.target, height)
    }
    const inside = changedInside
    changedInside = false
    const change = { moved: moves, narrowed, inside }
    if (resizeGlides(change)) glide()
    // What sits around the row only grew or shrank in height, such as the
    // frame that follows it while it moves: nothing in the row moved
    // against it, so what was seen still holds. Measuring every item on
    // every frame of that move held the main thread (LGL-654: a Text
    // diff's words, about 330 reads a frame).
    else if (!aroundOnly(entries) || narrowed || inside) measure()
    resized?.(resizeJumps(change))
  })

  let changedInside = false
  let changeCount = 0
  const changes = new MutationObserver((records) => {
    if (records.some(changesContent)) {

      changedInside = true
      const change = ++changeCount
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (change === changeCount) changedInside = false
        }),
      )
    }
  })

  const mutations = new MutationObserver((all) => {

    const records = all.filter(
      (record) =>
        record.target === row ||
        (record.target.parentNode === row && isGroup(record.target)),
    )
    if (records.length === 0) return

    const replaced = new Map<HTMLElement, { spot: Placed; running: Running[] }>()
    const taken = new Set<Element>()
    if (key) {
      const goneByKey = new Map<string, Element>()
      for (const record of records)
        for (const node of record.removedNodes)
          for (const item of itemsIn(node)) {
            const id = item.getAttribute(key)
            if (id !== null && seen.has(item) && !row.contains(item))
              goneByKey.set(id, item)
          }
      for (const record of records)
        for (const node of record.addedNodes)
          for (const item of itemsIn(node)) {
            const id = item.getAttribute(key)
            const was = id === null ? undefined : goneByKey.get(id)
            if (was === undefined || seen.has(item) || item.hasAttribute('data-leaving'))
              continue
            replaced.set(item, seen.get(was)!)
            taken.add(was)
            goneByKey.delete(id!)
          }
    }

    if (onlyCopiesWent(records)) {
      measure()
      return
    }

    if (readFrame) {
      cancelAnimationFrame(readFrame)
      readStarted()
    }
    const moved: Taken[] = []
    const gone: Leaving[] = []
    let box: DOMRect | undefined
    const inView = (spot: Placed) => {
      box ??= row.getBoundingClientRect()
      const top = box.top + spot.top + spot.rowTop - row.offsetTop
      const left = box.left + spot.left + spot.rowLeft - row.offsetLeft
      return (
        top < innerHeight &&
        top + spot.height > 0 &&
        left < innerWidth &&
        left + spot.width > 0
      )
    }
    for (const record of records) {
      for (const node of [...record.addedNodes].flatMap(itemsIn)) {
        const was = seen.get(node) ?? replaced.get(node)
        if (was) seen.set(node, was)

        if (was) {

          const owning = [
            ...(node.matches('[data-own-move]') ? [node] : []),
            ...node.querySelectorAll<HTMLElement | SVGElement>('[data-own-move]'),
          ]
          const running = was.running.filter(
            ({ transition, path }) =>
              !(
                node.hasAttribute('data-flow-held') &&
                transition.transitionProperty === 'translate'
              ) && !owning.includes(atPath(node, path) as HTMLElement),
          )

          const parts = [
            node,
            ...node.querySelectorAll<HTMLElement | SVGElement>('*'),
          ].filter((part) => !owning.includes(part))
          withoutTransition(parts, () => moved.push(...takeOver(node, running)))
        } else if (!node.hasAttribute('data-leaving')) {

          const copy = copyOf(node)
          if (copy) returnFromCopy(node, copy)
        }
      }

      const target = record.target as HTMLElement
      const into = row.contains(target) ? target : row
      const next = record.nextSibling?.parentNode === into ? record.nextSibling : null
      for (const node of record.removedNodes) {
        for (const item of itemsIn(node)) {
          const was = seen.get(item)

          if (!was || row.contains(item) || taken.has(item)) continue
          resizes.unobserve(item)
          if (item.hasAttribute('data-flow-away')) continue

          if (!inView(was.spot)) continue
          gone.push(leaving(item, was.spot, was.running, row, into, next))
        }
      }
    }
    if (gone.length > 0) leaveAsCopies(gone)
    glide(reordered([...seen.keys()], [...matching()]))

    for (const [part, property] of moved) part.style.removeProperty(property)
    for (const item of matching()) resizes.observe(item)
  })

  const startedIn = new Set<HTMLElement>()
  let readFrame = 0
  const readStarted = () => {
    readFrame = 0
    for (const item of startedIn) {
      const was = seen.get(item)
      if (was && item.isConnected) was.running = runningOn(item)
    }
    startedIn.clear()
  }
  const started = (event: Event) => {
    let item = event.target instanceof Element ? event.target : null
    while (item && item !== row && !seen.has(item)) item = item.parentElement
    if (!(item instanceof HTMLElement) || !seen.has(item)) return
    startedIn.add(item)

    readFrame ||= requestAnimationFrame(readStarted)
  }
  row.addEventListener('transitionrun', started)
  for (const element of around) resizes.observe(element)
  for (const item of matching()) resizes.observe(item)
  measure()
  mutations.observe(row, { childList: true, subtree: true })
  changes.observe(row, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
  })
  return () => {
    mutations.disconnect()
    changes.disconnect()
    row.removeEventListener('transitionrun', started)
    cancelAnimationFrame(readFrame)
    resizes.disconnect()
  }
}

export const flowItemClassName =
  '[transition:translate_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] group-data-mounted/flow:starting:opacity-0 data-[flow=start]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] motion-reduce:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-leaving:opacity-0 data-leaving:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),translate_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:data-leaving:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]'

export function useFlow<Frame extends HTMLElement, Row extends HTMLElement>(
  items: string,

  key?: string,
  { across }: Pick<Parameters<typeof followFlow>[2] & {}, 'across'> = {},
) {
  const frame = useRef<Frame>(null)
  const row = useRef<Row>(null)
  useEffect(() => {
    if (!frame.current || !row.current) return

    let jumps = false
    const frameNode = frame.current
    const rowNode = row.current

    let rest = { frame: frameNode.offsetHeight, row: rowNode.offsetHeight }
    const remember = () => {
      if (!frameNode.style.height)
        rest = { frame: frameNode.offsetHeight, row: rowNode.offsetHeight }
    }
    const sizes = new ResizeObserver(remember)
    sizes.observe(frameNode)
    const stopFlow = followFlow(rowNode, items, {
      key,
      across,
      resized: (next) => {
        jumps = next
      },

      holding: () => {
        if (frameNode.style.height) return undefined
        const held = `${rest.frame}px`
        frameNode.style.height = held
        return () => {
          if (rowNode.offsetHeight === rest.row) {
            frameNode.style.height = ''
            return
          }

          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (
                frameNode.style.height === held &&
                runningTransitions(frameNode, { property: 'height' }).length === 0
              ) {
                frameNode.style.height = ''
                remember()
              }
            }),
          )
        }
      },
    })
    const stopHeight = followHeight(frame.current, row.current, {
      instant: () => jumps,

      moving: () => {
        frameNode.dataset.sizing = ''
        return undefined
      },

      settled: () => {
        delete frameNode.dataset.sizing
        remember()
      },
    })
    return () => {
      stopHeight()
      stopFlow()
      sizes.disconnect()
    }
  }, [items, key, across])
  return { frame, row }
}

export function useFlowList<List extends HTMLElement>(
  items = ':scope > [data-flow-key]',
) {
  const list = useRef<List>(null)
  useEffect(() => {
    const node = list.current
    if (!node) return
    const stopMounted = markMounted(node)
    const stopFlow = followFlow(node, items, { key: 'data-flow-key' })
    return () => {
      stopFlow()
      stopMounted?.()
    }
  }, [items])
  return list
}

export function focusAfterLeaving(
  item: HTMLElement | null,
  target: string,
  otherwise: () => HTMLElement | null,
  { among }: { among?: { root: Element; items: string } } = {},
) {
  const staying = (from: Element | null | undefined, step: 'next' | 'previous') => {
    let at = from
    while (at && at.hasAttribute('data-leaving'))
      at = step === 'next' ? at.nextElementSibling : at.previousElementSibling
    return at
  }
  let next: Element | null | undefined
  if (among && item) {
    const items = [...among.root.querySelectorAll(among.items)].filter(
      (each) => !each.hasAttribute('data-leaving'),
    )
    const inside = (each: Element) => item.contains(each)
    const at = items.findIndex(inside)
    next =
      at < 0
        ? null
        : (items.slice(at).find((each) => !inside(each)) ??
          items.slice(0, at).findLast((each) => !inside(each)))
  } else
    next =
      staying(item?.nextElementSibling, 'next') ??
      staying(item?.previousElementSibling, 'previous')
  const key = next?.getAttribute('data-flow-key')
  requestAnimationFrame(() => {
    const placed =
      next?.isConnected || !key || !among
        ? next
        : among.root.querySelector(
            `[data-flow-key="${CSS.escape(key)}"]:not([data-leaving])`,
          )
    ;(placed?.querySelector<HTMLElement>(target) ?? otherwise())?.focus()
  })
}

const SLOTS = 3

export interface RollColumn {
  id: number
  chars: string[]
  keys: number[]

  exits: (1 | -1)[]
  arriving: number
}

function emptyColumn(key: number): { column: RollColumn; nextKey: number } {
  return {
    column: {
      id: key,
      chars: ['', '', ''],
      keys: [key + 1, key + 2, key + 3],
      exits: [1, 1, 1],
      arriving: 0,
    },
    nextKey: key + 4,
  }
}

export function restingColumns(value: string): {
  columns: RollColumn[]
  nextKey: number
} {
  let nextKey = 0
  const columns = value
    .split('')
    .reverse()
    .map((char) => {
      const made = emptyColumn(nextKey)
      nextKey = made.nextKey
      return { ...made.column, chars: [char, '', ''] }
    })
  return { columns, nextKey }
}

export interface RollOptions {

  trend?: number

  typed?: boolean

  tail?: number

  wasTail?: number

  spin?: boolean
}

export function rollColumns(
  columns: RollColumn[],
  value: string,
  key: number,
  { trend = 1, typed = false, tail = 0, wasTail = 0, spin = false }: RollOptions = {},
): { columns: RollColumn[]; nextKey: number } {
  let nextKey = key
  const fresh = () => {
    const made = emptyColumn(nextKey)
    nextKey = made.nextKey
    return made.column
  }
  const chars = value.split('').reverse()
  const shown = columns.flatMap((column, index) =>
    column.chars[column.arriving] ? [index] : [],
  )
  const was = shown
    .map((index) => columns[index].chars[columns[index].arriving])
    .reverse()
    .join('')
  let placed = [...columns]
  const carriesOn =
    typed &&
    was !== '' &&
    value !== '' &&
    (value.startsWith(was) || was.startsWith(value))

  const last = shown.length > 0 ? shown[shown.length - 1] : -1
  const anchor = shown[wasTail] ?? last + 1 + (wasTail - shown.length)

  let end = carriesOn ? last - (chars.length - 1) : anchor - tail
  if (end < 0) {
    placed = [...Array.from({ length: -end }, fresh), ...placed]
    end = 0
  }
  const width = Math.max(placed.length, end + chars.length)
  const next = Array.from({ length: width }, (_, index) => {
    const char = index < end ? '' : (chars[index - end] ?? '')
    const column = placed[index] ?? fresh()
    const current = column.chars[column.arriving]
    if (current === char) return column
    if (spin && digitOf(current) && digitOf(char)) {
      return {
        ...column,
        chars: column.chars.map((old, slot) => (slot === column.arriving ? char : old)),
      }
    }
    const arriving = (column.arriving + 1) % SLOTS
    return {
      ...column,
      chars: column.chars.map((old, slot) => (slot === arriving ? char : old)),
      keys: column.keys.map((old, slot) => (slot === arriving ? nextKey++ : old)),
      exits: column.exits.map((old, slot) =>
        slot === column.arriving ? (trend >= 0 ? 1 : -1) : old,
      ),
      arriving,
    }
  })
  return { columns: next, nextKey }
}

const DIGIT = /^\p{Nd}$/u

export function digitOf(char: string): { value: number; zero: number } | null {
  if (!DIGIT.test(char)) return null
  const code = char.codePointAt(0) ?? 0
  let zero = code

  while (code - zero < 9 && DIGIT.test(String.fromCodePoint(zero - 1))) zero -= 1
  return { value: code - zero, zero }
}

const SPIN_COPIES = 3

const wrap = (digits: number) => ((digits % 10) + 10) % 10

export function spinTarget(from: number, digit: number, trend: number): number {
  const at = wrap(from)
  const steps = trend >= 0 ? wrap(digit - at) : -wrap(at - digit)
  return Math.abs(steps) < 1e-6 ? from : from + steps
}

function spinNow(strip: HTMLElement): number {
  const step = (strip.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0
  const y = Number.parseFloat(getComputedStyle(strip).translate.split(' ')[1] ?? '0')
  return step > 0 && Number.isFinite(y) ? -y / step : 10
}

function spinTo(strip: HTMLElement, digit: number, trend: number) {
  const now = spinNow(strip)
  const from = 10 + wrap(now)
  if (Math.abs(from - now) > 1e-3) {
    withoutTransition(strip, () => strip.style.setProperty('--roll-spin', String(from)))
  }
  strip.style.setProperty('--roll-spin', String(spinTarget(from, digit, trend)))
}

const columnWidthsLibRoll = new WeakMap<Element, number>()

const COLUMN_SIZES = ['grid-template-columns', 'width']

function glideColumns(root: HTMLElement) {
  for (const column of root.querySelectorAll<HTMLElement>(':scope > [data-change]')) {
    const sizer = column.querySelector<HTMLElement>('[data-roll-sizer]')
    if (!sizer) continue
    const to = sizer.offsetWidth
    const last = columnWidthsLibRoll.get(column)
    columnWidthsLibRoll.set(column, to)
    if (
      column.dataset.change === 'none' &&
      last !== undefined &&
      Math.abs(to - last) >= 0.5
    ) {
      void animateSize(column, 'width', sizeNow(column, 'width', last), to).then(
        (latest) => {
          if (latest) column.style.width = ''
        },
      )
    }
    if (runningTransitions(column, { property: COLUMN_SIZES }).length === 0) continue

    const latest = startRun(sizer)
    column.dataset.moving = ''
    void transitionsQuiet(column, { property: COLUMN_SIZES }).then(() => {
      if (latest()) delete column.dataset.moving
    })
  }
}

function RollDigit({ char, trend }: { char: string; trend: number }) {
  const { value, zero } = digitOf(char) ?? { value: 0, zero: 48 }
  const ref = useRef<HTMLSpanElement>(null)
  const [start] = useState(() => 10 + value)
  const shown = useRef(value)
  useLayoutEffect(() => {
    if (!ref.current || shown.current === value) return
    shown.current = value
    spinTo(ref.current, value, trend)
  }, [value, trend])
  return (

    <span className='relative inline-block [clip-path:inset(0_-1em)]'>
      <span className='invisible'>{char}</span>
      <span
        ref={ref}
        style={{ '--roll-spin': start } as CSSProperties}
        className='absolute inset-x-0 top-0 flex translate-y-[calc(var(--roll-spin)*-1lh)] flex-col transition-[translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none'
      >
        {Array.from({ length: 10 * SPIN_COPIES }, (_, index) => (

          <span key={index}>{String.fromCodePoint(zero + (index % 10))}</span>
        ))}
      </span>
    </span>
  )
}

export function columnWidthChange(
  left: string,
  arriving: string,
): 'grow' | 'shrink' | 'none' {
  if (left === '' && arriving !== '') return 'grow'
  if (left !== '' && arriving === '') return 'shrink'
  return 'none'
}

function Roll({
  value,
  trend = 1,
  typed = false,
  tail = 0,
  spin = false,
  className,
  style,
  ...props
}: Omit<ComponentProps<'span'>, 'children'> &
  Omit<RollOptions, 'wasTail'> & {
    value: string
  }) {
  const [state, setState] = useState(() => ({
    value,
    tail,
    rolled: false,
    settled: false,
    ...restingColumns(value),
  }))
  if (state.value !== value || state.tail !== tail) {
    setState({
      value,
      tail,
      rolled: true,
      settled: false,
      ...rollColumns(state.columns, value, state.nextKey, {
        trend,
        typed,
        tail,
        wasTail: state.tail,
        spin,
      }),
    })
  }
  const draw = (char: string) =>
    spin && digitOf(char) ? <RollDigit char={char} trend={trend} /> : char
  const root = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    glideColumns(element)
    if (!state.rolled || state.settled) return

    let current = true
    void transitionsQuiet(element, { subtree: true }).then(() => {
      if (current) setState((now) => (now === state ? { ...now, settled: true } : now))
    })
    return () => {
      current = false
    }
  }, [state])

  const arriving = state.rolled && !state.settled

  return (

    <span
      ref={root}
      data-slot='roll'
      aria-hidden
      dir='ltr'
      style={
        {
          '--roll-from': trend >= 0 ? '1lh' : '-1lh',
          ...style,
        } as CSSProperties
      }
      className={cn(

        'inline-flex overflow-y-clip whitespace-pre select-none [clip-path:inset(0_-1em)]',
        className,
      )}
      {...props}
    >
      {state.columns
        .map((column) => {
          const shown = column.chars[column.arriving]

          const sizer = shown || column.chars[(column.arriving + SLOTS - 1) % SLOTS]
          const change = arriving
            ? columnWidthChange(
                column.chars[(column.arriving + SLOTS - 1) % SLOTS],
                shown,
              )
            : 'none'
          return (
            <span
              key={column.id}
              data-change={change}
              className={cn(

                'group/roll-column inline-grid transition-[grid-template-columns,width] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] data-moving:[clip-path:inset(0_-0.04em)] motion-reduce:transition-none',
                shown ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]',
                change === 'grow' && 'starting:grid-cols-[0fr]',
              )}
            >
              <span className='relative min-w-0'>
                <span data-roll-sizer className='invisible'>
                  {sizer}
                </span>
                {column.chars.map((char, slot) =>
                  slot !== column.arriving ? (
                    <span
                      key={column.keys[slot]}
                      style={
                        {
                          '--roll-to': column.exits[slot] > 0 ? '-1lh' : '1lh',
                        } as CSSProperties
                      }
                      className='absolute inset-y-0 start-0 transition-[translate,opacity] duration-[var(--motion-exit-duration,400ms)] ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-safe:translate-y-(--roll-to) group-data-[change=shrink]/roll-column:opacity-0 motion-reduce:opacity-0 motion-reduce:transition-none'
                    >
                      {draw(char)}
                    </span>
                  ) : arriving ? (
                    <span
                      key={column.keys[slot]}
                      className='absolute inset-y-0 start-0 transition-[translate,opacity] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] motion-safe:starting:translate-y-(--roll-from) group-data-[change=grow]/roll-column:starting:opacity-0 motion-reduce:starting:opacity-0'
                    >
                      {draw(char)}
                    </span>
                  ) : (

                    <span key={column.keys[slot]} className='absolute inset-y-0 start-0'>
                      {draw(char)}
                    </span>
                  ),
                )}
              </span>
            </span>
          )
        })
        .reverse()}
    </span>
  )
}

export { Roll }

const avatarSizes = {

  xs: '[--avatar-size:var(--control-height-xs,1.5rem)] text-[0.625rem]/none',
  sm: '[--avatar-size:var(--control-height-sm,2rem)] text-xs/none',
  default: '[--avatar-size:var(--control-height,2.25rem)] text-xs/none',
  lg: '[--avatar-size:var(--control-height-lg,2.5rem)] text-sm/none',

  xl: '[--avatar-size:7.5rem] text-3xl/none',
}

type AvatarSize = keyof typeof avatarSizes

const avatarVariants = cva(
  'bg-muted text-foreground relative inline-flex size-(--avatar-size) shrink-0 items-center justify-center overflow-hidden rounded-full align-middle font-medium select-none',
  { variants: { size: avatarSizes }, defaultVariants: { size: 'default' } },
)

const AvatarSizeContext = createContext<AvatarSize | undefined>(undefined)

function Avatar({
  className,
  size,
  ...props
}: Omit<ComponentProps<typeof AvatarPrimitive>, 'className'> & {
  className?: string
} & VariantProps<typeof avatarVariants>) {
  const inherited = use(AvatarSizeContext)
  return (
    <AvatarPrimitive
      className={cn(avatarVariants({ size: size ?? inherited }), className)}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: Omit<ComponentProps<typeof AvatarImagePrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <AvatarImagePrimitive
      className={cn(

        'absolute inset-0 size-full object-cover transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-[loading-status=idle]:size-full! data-[loading-status=idle]:opacity-100!',
        className,
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: Omit<ComponentProps<typeof AvatarFallbackPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <AvatarFallbackPrimitive
      className={cn(
        'flex size-full items-center justify-center uppercase [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  )
}

function initials(name: string) {
  const words = name.split(/[\s-]+/).filter(Boolean)
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''}`
}

const stackOverlap =
  '[--avatar-stack-overlap:calc(var(--avatar-size)/4)] has-[>:is(a,button)]:[--avatar-stack-overlap:min(calc(var(--avatar-size)/4),max(0px,calc(var(--avatar-size)-1.5rem)))]'

const stackRing =
  'ring-2 ring-(--avatar-stack-ring,var(--color-background)) forced-colors:ring-0'

const stackClassName = cn(
  stackOverlap,
  '[&>:not([data-leaving])~:not([data-leaving])]:-ms-(--avatar-stack-overlap) [&>*]:rounded-full [&_[data-slot=avatar]]:ring-2 [&_[data-slot=avatar]]:ring-(--avatar-stack-ring,var(--color-background)) forced-colors:[&_[data-slot=avatar]]:ring-0',

  'data-mounted:[&>*]:starting:opacity-0 motion-safe:data-mounted:[&>*]:starting:scale-95',

  '[&>[data-leaving]]:opacity-0 motion-safe:[&>[data-leaving]]:scale-95 [&>[data-leaving]]:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),scale_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
)

function AvatarStack({
  className,
  size = 'default',
  children,
  ref,
  ...props
}: ComponentProps<'div'> & { size?: AvatarSize }) {
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!row.current) return
    return followFlow(row.current, '*')
  }, [])
  return (
    <AvatarSizeContext value={size}>
      <div
        ref={mergeRefs(row, markMounted, ref)}
        role='group'
        data-slot='avatar-stack'
        className={cn(
          'relative isolate inline-flex shrink-0 items-center align-middle',
          avatarSizes[size],
          stackClassName,
          '[&>*]:[transition:translate_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),scale_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] [&>[data-flow=start]]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),scale_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] motion-reduce:[&>*]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))]',

          '[&>:is(:focus-visible,:has(:focus-visible))]:z-10 [&>:is(a,button)]:focus-visible:ring-3 [&>:is(a,button)]:focus-visible:ring-ring/50 [&>:is(a,button)]:focus-visible:outline-hidden',
          '[&>:is(a,button)>[data-slot=avatar]]:transition-[translate] [&>:is(a,button)>[data-slot=avatar]]:duration-[var(--motion-layout-duration,650ms)] [&>:is(a,button)>[data-slot=avatar]]:ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-safe:[&>:is(a,button):hover>[data-slot=avatar]]:-translate-y-(--avatar-stack-lift,0.25rem) motion-reduce:[&>:is(a,button)>[data-slot=avatar]]:transition-none',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </AvatarSizeContext>
  )
}

function AvatarStackCount({
  count,
  className,
  render,
  ...props
}: Omit<PartProps<'span'>, 'children' | 'className'> & {
  count: number
  className?: string
}) {
  const size = use(AvatarSizeContext) ?? 'default'
  const [seen, setSeen] = useState({ count, trend: 1 })
  if (seen.count !== count) setSeen({ count, trend: count - seen.count })
  const { shown, spoken } = stackCountLabel(count)
  const element = renderElement(
    'span',
    mergeProps(
      {
        'data-slot': 'avatar-stack-count',
        className: cn(
          'bg-muted text-foreground relative inline-flex size-(--avatar-size) shrink-0 items-center justify-center rounded-full font-medium tabular-nums select-none forced-colors:border',
          avatarSizes[size],
          stackRing,

          '[button&]:hover:bg-accent [button&]:hover:text-accent-foreground',
          className,
        ),
        children: (
          <>
            <Roll value={shown} trend={seen.trend} />
            <span className='sr-only'>{spoken}</span>
          </>
        ),
      },
      props,
    ),
    render,
  )
  return count > 0 ? element : null
}

function stackCountLabel(count: number) {
  const shown = count > 99 ? '99+' : `+${count}`
  return {
    shown,
    spoken: count > 99 ? `${shown} more, ${count} to be exact` : `${shown} more`,
  }
}

export { Avatar, AvatarFallback, AvatarImage, AvatarStack, AvatarStackCount, initials, stackCountLabel }
export type { AvatarSize }

function Spinner({ className, ...props }: ComponentProps<'svg'>) {
  return (
    <svg
      data-slot='spinner'
      role='img'
      aria-label='Loading'
      viewBox='0 0 16 16'
      fill='none'

      className={cn('h-4 w-4 animate-spin motion-reduce:animate-pulse', className)}
      {...props}
    >
      <circle
        cx='8'
        cy='8'
        r='6'
        stroke='currentColor'
        strokeOpacity='0.25'
        strokeWidth='2'
      />
      <path
        d='M14 8a6 6 0 0 0-6-6'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
      />
    </svg>
  )
}

const SPINNER_DELAY_MS = 200
const SPINNER_MIN_MS = 300

type SpinnerState = { phase: 'hidden' } | { phase: 'shown'; since: number }

function spinnerWait(state: SpinnerState, loading: boolean, now: number): number | null {
  if (state.phase === 'hidden') return loading ? SPINNER_DELAY_MS : null
  return loading ? null : Math.max(0, SPINNER_MIN_MS - (now - state.since))
}

function useSpinner(loading: boolean): boolean {
  const [state, setState] = useState<SpinnerState>(() =>
    loading ? { phase: 'shown', since: performance.now() } : { phase: 'hidden' },
  )
  useEffect(() => {
    const wait = spinnerWait(state, loading, performance.now())
    if (wait === null) return
    const timeout = setTimeout(() => {
      setState(
        loading ? { phase: 'shown', since: performance.now() } : { phase: 'hidden' },
      )
    }, wait)
    return () => clearTimeout(timeout)
  }, [loading, state])
  return state.phase === 'shown'
}

export { Spinner, spinnerWait, useSpinner }

const componentIds = new WeakMap<object, number>()
let componentCount = 0

const LAZY = Symbol.for('react.lazy')

function typeName(type: unknown): string {
  if (typeof type === 'string') return type
  if (typeof type !== 'function' && (typeof type !== 'object' || type === null)) return ''

  if ((type as { $$typeof?: symbol }).$$typeof === LAZY) return ''

  let id = componentIds.get(type)
  if (id === undefined) {
    id = componentCount
    componentCount += 1
    componentIds.set(type, id)
  }
  return `#${id}`
}

const KEY_DEPTH = 8

function contentKey(value: unknown, depth = 0): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value === true) return 'true'
  if (typeof value !== 'object' || value === null || depth > KEY_DEPTH) return ''
  if (Array.isArray(value)) {
    return value.map((item) => contentKey(item, depth + 1)).join('')
  }
  if (isValidElement(value)) {
    const props = contentKey(value.props, depth + 1)
    return `<${typeName(value.type)} ${value.key ?? ''} ${props}>`
  }
  if (Object.getPrototypeOf(value) !== Object.prototype) return ''
  return Object.entries(value)
    .filter(([name]) => name !== 'className' && name !== 'style')
    .map(([name, item]) => `${name}=${contentKey(item, depth + 1)}`)
    .join(' ')
}

function flattenChildren(children: ReactNode, prefix = ''): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [child]
    const key = `${prefix}${child.key ?? ''}`
    if (child.type === Fragment) {
      return flattenChildren((child.props as { children?: ReactNode }).children, key)
    }
    return prefix ? [cloneElement(child, { key })] : [child]
  })
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (part) => part.segment)
}

function seam(from: string, to: string) {
  const a = graphemes(from)
  const b = graphemes(to)
  const shortest = Math.min(a.length, b.length)
  let start = 0
  while (start < shortest && a[start] === b[start]) start += 1
  let end = 0
  while (end < shortest - start && a[a.length - 1 - end] === b[b.length - 1 - end]) {
    end += 1
  }
  return {
    prefix: b.slice(0, start).join(''),
    suffix: b.slice(b.length - end).join(''),
    was: a.slice(start, a.length - end).join(''),
    now: b.slice(start, b.length - end).join(''),
  }
}

function fullPixels(width: number): number {
  return Math.ceil(width * 64 - 1e-6) / 64
}

function layoutWidth(element: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(element).width) || 0
}

function releaseWidth(element: HTMLElement) {
  element.style.width = ''
  element.style.removeProperty('--swap-width')
  element.style.removeProperty('--swap-shrink')
  delete element.dataset.resizing
}

function animateWidth(element: HTMLElement, from: number, to: number) {
  void animateSize(element, 'width', from, to, {
    alongside: (start) => {
      if (!start) return
      element.style.setProperty('--swap-width', `${fullPixels(to)}px`)
      element.style.setProperty('--swap-shrink', '0')
      element.dataset.resizing = ''
    },
  }).then((latest) => {
    if (latest) releaseWidth(element)
  })
}

function useLastWidth(ref: RefObject<HTMLElement | null>) {
  const last = useRef<number | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      last.current = entry.borderBoxSize[0].inlineSize
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return last
}

function useLastHeight(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const last = useRef<number | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    const observer = new ResizeObserver(([entry]) => {
      last.current = entry.borderBoxSize[0].blockSize
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enabled])
  return last
}

function useSettled(
  ref: RefObject<HTMLElement | null>,

  pending: string,
  done: () => void,
) {
  const doneRef = useRef(done)
  useEffect(() => {
    doneRef.current = done
  })
  useEffect(() => {
    const element = ref.current
    if (!pending || !element) return
    let cancelled = false

    void transitionsSettled(element, { subtree: true }).then(() => {
      if (!cancelled) doneRef.current()
    })
    return () => {
      cancelled = true
    }
  }, [ref, pending])
}

const swapItemMotion =
  'transition-[opacity,translate] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-[phase=out]:opacity-0 data-[phase=out]:duration-[var(--motion-exit-duration,400ms)] data-[phase=out]:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-fresh:starting:opacity-0 data-[phase=out]:starting:opacity-100 motion-reduce:data-[phase=out]:transition-none'

const swapWait =
  'motion-safe:data-[phase=in]:not-data-returned:delay-[calc(var(--motion-exit-duration,400ms)*0.2)]'

const swapWaitLonger =
  'motion-safe:data-[phase=in]:not-data-returned:delay-[calc(var(--motion-exit-duration,400ms)*0.6)]'

const swapZoom =
  'data-[depth=far]:data-[phase=out]:scale-(--swap-zoom,0.92) data-[depth=near]:data-[phase=out]:scale-[calc(1/var(--swap-zoom,0.92))] data-fresh:data-[depth=far]:starting:scale-(--swap-zoom,0.92) data-fresh:data-[depth=near]:starting:scale-[calc(1/var(--swap-zoom,0.92))] motion-reduce:[--swap-zoom:1]'

const swapRoll =
  'data-[phase=out]:translate-y-[calc(var(--swap-roll,var(--swap-default-roll))*-1)] data-back:data-[phase=out]:translate-y-(--swap-roll,var(--swap-default-roll)) data-fresh:starting:translate-y-(--swap-roll,var(--swap-default-roll)) motion-reduce:[--swap-roll:0px]'

const swapSlide =
  '[--swap-dir:1] rtl:[--swap-dir:-1] data-[side=start]:[--swap-side:-1] data-[side=end]:[--swap-side:1] data-[phase=out]:translate-x-[calc(var(--swap-slide,var(--swap-default-slide))*var(--swap-side)*var(--swap-dir))] data-fresh:starting:translate-x-[calc(var(--swap-slide,var(--swap-default-slide))*var(--swap-side)*var(--swap-dir))] motion-reduce:[--swap-slide:0px]'

const swapAlignment = {
  center: 'justify-center',
  start: 'justify-start',
  end: 'justify-end',
}

interface SwapItem {
  key: string
  node: ReactNode
  phase: 'in' | 'out'

  fresh: boolean

  back?: boolean

  side?: 1 | -1

  depth?: 'near' | 'far'

  returned?: boolean
}

function swapTo(
  items: readonly SwapItem[],
  key: string,
  node: ReactNode,

  trend?: 1 | -1,

  zoom?: 'in' | 'out',
): SwapItem[] {
  const returning = items.find((item) => item.key === key)
  const back = returning ? !returning.back : false
  const next = items.map((item): SwapItem => {
    if (item.key === key) return { ...item, phase: 'in', returned: true }
    const leaving = item.phase === 'in'
    const out: SwapItem = {
      ...item,
      phase: 'out',
      back: leaving ? back : item.back,
    }

    if (leaving && trend) out.side = trend === 1 ? -1 : 1
    else if (leaving) delete out.side

    if (leaving && zoom) out.depth = zoom === 'out' ? 'far' : 'near'
    else if (leaving) delete out.depth
    return out
  })
  if (!returning) {
    const fresh: SwapItem = { key, node, phase: 'in', fresh: true }
    if (trend) fresh.side = trend
    if (zoom) fresh.depth = zoom === 'out' ? 'near' : 'far'
    next.push(fresh)
  }
  return next
}

function dropLeft(items: readonly SwapItem[], left: readonly string[]): SwapItem[] {
  return items.filter((item) => item.phase === 'in' || !left.includes(item.key))
}

const SwapShowingContext = createContext(true)

function useSwapLeaving() {
  return !use(SwapShowingContext)
}

function SwapHeld({
  showing,
  wrap,
  children,
}: {
  showing: boolean
  wrap: boolean
  children: ReactNode
}) {
  const [held, setHeld] = useState(children)
  if (showing && held !== children) setHeld(children)
  return (
    <SwapShowingContext value={showing}>
      {heldParts(showing ? children : held, wrap)}
    </SwapShowingContext>
  )
}

function heldParts(children: ReactNode, wrap: boolean) {
  return flattenChildren(children).map((child, index) =>
    typeof child === 'string' || typeof child === 'number' ? (
      wrap ? (

        <span key={index} className='min-w-0'>
          {child}
        </span>
      ) : (

        <span key={index} data-cut className='min-w-0 truncate'>
          {child}
        </span>
      )
    ) : (
      child
    ),
  )
}

const swapIconClassName =
  'shrink-0 overflow-x-clip [--swap-default-roll:calc(var(--button-height,var(--control-height,2.25rem))*0.55)]'

function Swap({
  children,
  align = 'center',
  bleed = false,
  roll = false,
  slide,
  zoom,
  id: idProp,
  className,
  fill = false,
  block: blockProp = false,
  dock = false,
  wait = false,
}: {
  children?: ReactNode

  align?: keyof typeof swapAlignment

  bleed?: boolean

  roll?: boolean

  slide?: 1 | -1

  zoom?: 'in' | 'out'

  id?: string
  className?: string

  fill?: boolean

  block?: boolean

  dock?: boolean

  wait?: boolean
}) {
  const block = blockProp || dock
  const ref = useRef<HTMLSpanElement>(null)
  const refs = useMemo(() => mergeRefs(ref, markMounted), [])
  const id = idProp ?? contentKey(children)
  const [stored, setStored] = useState<{ id: string; items: SwapItem[] }>(() => ({
    id,
    items: [{ key: id, node: children, phase: 'in', fresh: false }],
  }))
  let { items } = stored
  if (stored.id !== id) {
    items = swapTo(items, id, children, slide, zoom)
    setStored({ id, items })
  }

  const leaving = items.filter((item) => item.phase === 'out').map((item) => item.key)
  useSettled(ref, leaving.length > 0 ? JSON.stringify(leaving) : '', () => {
    setStored((latest) => ({
      ...latest,
      items: dropLeft(latest.items, leaving),
    }))
  })

  const lastWidth = useLastWidth(ref)
  useLayoutEffect(() => {
    const element = ref.current
    const from = lastWidth.current
    if (!element || from === null || fill) return
    const padding = Number.parseFloat(getComputedStyle(element).paddingInlineStart) * 2
    for (const content of element.querySelectorAll<HTMLElement>(
      ':scope > [data-phase] > [data-slot=swap-content]',
    )) {
      const current = content.parentElement?.dataset.phase === 'in'

      if (current) content.style.maxWidth = ''
      else if (!content.style.maxWidth) {
        const held = Number.parseFloat(element.style.getPropertyValue('--swap-width'))
        const width = element.style.width && Number.isFinite(held) ? held : from
        content.style.maxWidth = `${Math.ceil(width - padding)}px`
      }
    }
    let to = 0
    withoutTransition(element, () => {
      releaseWidth(element)
      to = layoutWidth(element)
    })
    if (Math.abs(to - from) >= 0.5) animateWidth(element, from, to)
  }, [id, lastWidth, fill])

  const lastHeight = useLastHeight(ref, block)
  useLayoutEffect(() => {
    const element = ref.current
    const from = lastHeight.current
    if (!element || from === null || !block) return
    let to = 0

    withoutTransition(
      element,
      () => {
        element.style.height = ''
        to = element.offsetHeight
      },
      { properties: ['height'] },
    )
    if (Math.abs(to - from) < 0.5) return
    if (dock) {

      const content = element.querySelector<HTMLElement>(
        ':scope > [data-phase=in] > [data-slot=swap-content]',
      )
      if (!content) return
      withoutTransition(content, () => {
        content.style.transform = `translateY(${to - from}px)`
        content.getBoundingClientRect()
      })
      content.style.transform = ''

      const move = String(Number(element.dataset.docking ?? 0) + 1)
      element.dataset.docking = move
      void transitionsSettled(content, { property: 'transform' }).then(() => {
        if (element.dataset.docking === move) delete element.dataset.docking
      })
      return
    }

    element.dataset.resizingHeight = ''

    element.dataset.ownMove = ''
    void animateSize(element, 'height', from, to).then((latest) => {
      if (!latest) return
      element.style.height = ''
      delete element.dataset.resizingHeight
      delete element.dataset.ownMove
    })
  }, [id, lastHeight, block, dock])

  return (
    <span
      ref={refs}
      data-slot='swap'
      className={cn(

        'not-data-mounted:*:transition-none',

        '[--swap-shrink:initial] [--swap-width:initial]',
        fill ? 'flex w-full' : 'inline-flex',
        block && !dock
          ? 'transition-[width,height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] data-resizing-height:overflow-y-clip motion-reduce:transition-none'
          : 'transition-[width] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none',

        dock
          ? 'items-end data-docking:overflow-y-clip'
          : block
            ? 'items-start'
            : 'items-center',
        'relative min-w-0 [--swap-default-roll:0.75em] [--swap-default-slide:1rem]',
        bleed
          ? '-mx-(--swap-bleed) px-(--swap-bleed) [--swap-bleed:--spacing(2)] data-resizing:[mask-image:linear-gradient(to_right,transparent,black_var(--swap-bleed),black_calc(100%-var(--swap-bleed)),transparent)] data-resizing:[mask-repeat:repeat-y] data-resizing:[mask-clip:no-clip]'
          : '[--swap-bleed:0px]',
        swapAlignment[align],
        className,
      )}
    >
      {items.map((item) => {
        const current = item.key === id
        return (
          <span
            key={item.key}
            data-phase={item.phase}
            data-fresh={item.fresh ? '' : undefined}
            data-back={item.phase === 'out' && item.back ? '' : undefined}
            data-side={item.side ? (item.side === 1 ? 'end' : 'start') : undefined}
            data-depth={item.depth}
            data-returned={item.returned ? '' : undefined}
            data-own-move={item.phase === 'out' ? '' : undefined}
            aria-hidden={current ? undefined : true}

            inert={!current}
            className={cn(
              current
                ? fill
                  ? 'flex w-full min-w-0'
                  : 'inline-flex w-[calc(var(--swap-width)-var(--swap-bleed)*2)] min-w-0 shrink-[var(--swap-shrink,1)]'
                : dock
                  ? 'pointer-events-none absolute inset-x-0 bottom-0 flex items-end px-(--swap-bleed)'
                  : block
                    ? 'pointer-events-none absolute inset-x-0 top-0 flex items-start px-(--swap-bleed)'
                    : 'pointer-events-none absolute inset-0 flex items-center px-(--swap-bleed)',
              !current && swapAlignment[align],
              swapItemMotion,

              roll ? swapRoll : item.side ? swapSlide : swapWait,
              wait && swapWaitLonger,
              swapZoom,
            )}
          >
            <span
              data-slot='swap-content'
              className={cn(
                'inline-flex items-center gap-(--swap-gap)',
                fill ? 'w-full min-w-0' : current ? 'min-w-0' : 'w-max shrink-0',
                dock &&
                  'transition-transform duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none',
              )}
            >
              <SwapHeld showing={current} wrap={block}>
                {current ? children : item.node}
              </SwapHeld>
            </span>
          </span>
        )
      })}
    </span>
  )
}

interface SwapTextPart {
  key: number
  text: string
  phase: 'in' | 'out'

  fresh: boolean

  seeded: boolean
}

interface SwapTextView {
  text: string
  prefix: string
  suffix: string
  parts: SwapTextPart[]
  next: number
}

function nextView(view: SwapTextView, text: string): SwapTextView {
  const { prefix, suffix, was, now } = seam(view.text, text)

  if (prefix === view.prefix && suffix === view.suffix && view.parts.length > 0) {
    const parts = view.parts.map((part): SwapTextPart => ({
      ...part,
      phase: part.text === now ? 'in' : 'out',
    }))
    if (parts.some((part) => part.phase === 'in')) return { ...view, text, parts }
    parts.push({
      key: view.next,
      text: now,
      phase: 'in',
      fresh: true,
      seeded: false,
    })
    return { ...view, text, parts, next: view.next + 1 }
  }
  return {
    text,
    prefix,
    suffix,
    parts: [
      { key: view.next, text: was, phase: 'out', fresh: false, seeded: true },
      {
        key: view.next + 1,
        text: now,
        phase: 'in',
        fresh: true,
        seeded: false,
      },
    ],
    next: view.next + 2,
  }
}

const SwapTextTitleContext = createContext(true)

type SwapTextMove = { text: string; from: number; to: number }

function swapTextStack() {
  let lead: string | null = null
  let last: SwapTextMove | null = null
  return {

    join: (id: string) => {
      lead ??= id
    },
    leave: (id: string) => {
      if (lead === id) lead = null
    },

    move: (id: string, own: SwapTextMove): SwapTextMove => {
      if (lead === id) last = own
      return last?.text === own.text ? last : own
    },
  }
}

const SwapTextStackContext = createContext<ReturnType<typeof swapTextStack> | null>(null)

function SwapTextStack({ children }: { children: ReactNode }) {
  const [stack] = useState(swapTextStack)
  return <SwapTextStackContext value={stack}>{children}</SwapTextStackContext>
}

function currentPart(middle: Element | null): Element | null {
  return middle?.querySelector(':scope > [data-phase=in]') ?? null
}

function isTruncated(...elements: (Element | null | undefined)[]): boolean {
  return elements.some((element) => element && element.scrollWidth > element.clientWidth)
}

function SwapText({ text, className }: { text: string; className?: string }) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const prefixRef = useRef<HTMLSpanElement>(null)
  const middleRef = useRef<HTMLSpanElement>(null)
  const suffixRef = useRef<HTMLSpanElement>(null)
  const [stored, setStored] = useState<SwapTextView>(() => ({
    text,
    prefix: text,
    suffix: '',
    parts: [],
    next: 0,
  }))
  let view = stored
  if (stored.text !== text) {
    view = nextView(stored, text)
    setStored(view)
  }
  const split = view.parts.length > 0

  useSettled(middleRef, split ? text : '', () => {
    const truncated = isTruncated(prefixRef.current, currentPart(middleRef.current))
    setStored((latest) => {
      if (latest.text !== text) return latest
      return truncated
        ? { ...latest, prefix: text, suffix: '', parts: [] }
        : {
            ...latest,
            parts: latest.parts.filter((part) => part.phase === 'in'),
          }
    })
  })

  const [truncated, setTruncated] = useState(false)
  const titled = use(SwapTextTitleContext)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => {
      setTruncated(isTruncated(prefixRef.current, currentPart(middleRef.current)))
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [view])

  const self = useId()
  const stack = use(SwapTextStackContext)
  useLayoutEffect(() => {
    if (!stack) return
    stack.join(self)
    return () => stack.leave(self)
  }, [stack, self])

  const lastWidth = useLastWidth(rootRef)
  useLayoutEffect(() => {
    const middle = middleRef.current
    const total = lastWidth.current
    if (!middle || !prefixRef.current || !suffixRef.current || total === null) return
    const [prefix, suffix] = [prefixRef.current, suffixRef.current]
    let to = 0
    let from = 0
    withoutTransition(middle, () => {
      releaseWidth(middle)
      to = layoutWidth(middle)
      from = Math.max(0, total - layoutWidth(prefix) - layoutWidth(suffix))
    })
    if (stack) ({ from, to } = stack.move(self, { text, from, to }))
    if (Math.abs(to - from) >= 0.5) animateWidth(middle, from, to)
  }, [text, lastWidth, stack, self])

  return (
    <span
      ref={rootRef}

      dir='auto'
      data-slot='swap-text'
      title={truncated && titled ? text : undefined}
      data-cut={truncated ? 'cut' : 'whole'}
      className={cn('inline-flex min-w-0 items-center whitespace-pre', className)}
    >
      {/* Read as one piece of text: the pieces below would be read with a space at each seam. */}
      {split ? <span className='sr-only'>{text}</span> : null}
      <span
        ref={prefixRef}
        aria-hidden={split || undefined}
        className={cn('overflow-hidden text-ellipsis', split ? 'shrink-0' : 'min-w-0')}
      >
        {view.prefix}
      </span>
      <span
        ref={middleRef}
        aria-hidden={split || undefined}
        className='relative inline-flex min-w-0 self-stretch overflow-x-clip transition-[width] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none'
      >
        {view.parts.map((part) => (
          <span
            key={part.key}
            data-phase={part.phase}
            data-fresh={part.fresh ? '' : undefined}
            data-seeded={part.seeded ? '' : undefined}
            className={cn(
              part.phase === 'in'
                ? 'w-[var(--swap-width,auto)] min-w-0 shrink-[var(--swap-shrink,1)] overflow-hidden text-ellipsis'
                : 'pointer-events-none absolute inset-y-0 start-0 flex items-center',
              swapItemMotion,
              swapWait,
              'data-seeded:starting:opacity-100',
            )}
          >
            {part.text}
          </span>
        ))}
      </span>
      <span ref={suffixRef} aria-hidden={split || undefined} className='shrink-0'>
        {view.suffix}
      </span>
    </span>
  )
}

function SwapIcon({
  on,
  onIcon,
  slot,
  clip = false,
  children,
}: {
  on: boolean
  onIcon: ReactNode

  slot?: string

  clip?: boolean
  children: ReactNode
}) {
  return (
    <Swap roll className={cn(swapIconClassName, clip && 'overflow-y-clip')}>
      <span key={on ? 'on' : 'off'} data-slot={slot} className='flex'>
        {on ? onIcon : children}
      </span>
    </Swap>
  )
}

function useSwapFocus(root: RefObject<HTMLElement | null>, key: unknown) {

  const moving = useRef<boolean | null>(null)
  useLayoutEffect(() => {
    const asked = moving.current
    moving.current = null
    const active = document.activeElement
    const leaving =
      active !== null &&
      (root.current?.contains(active) ?? false) &&
      active.closest('[inert]') !== null
    if (!(asked ?? leaving)) return
    const targets = root.current?.querySelectorAll<HTMLElement>('[data-focus-target]')
    Array.from(targets ?? [])
      .find((target) => !target.closest('[inert]'))

      ?.focus({ preventScroll: true })
  }, [key, root])
  return useCallback(
    (follow?: boolean) => {
      moving.current = follow ?? root.current?.contains(document.activeElement) ?? false
    },
    [root],
  )
}

export { SwapTextStack, swapTextStack, SwapTextTitleContext, contentKey, fullPixels, dropLeft, flattenChildren, graphemes, nextView, seam, Swap, SwapIcon, swapIconClassName, swapTo, SwapText, useSwapFocus, useSwapLeaving }
export type { SwapItem, SwapTextView }

const buttonVariants = cva(

  "group/button relative inline-flex max-w-full shrink-0 touch-manipulation items-center justify-center gap-(--button-gap) overflow-clip rounded-[var(--control-radius,var(--radius-md))] border bg-clip-padding text-sm font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow,opacity,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden active:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:active:not-data-disabled:not-aria-[haspopup]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_var(--button-press-depth,1))] data-disabled:not-aria-disabled:pointer-events-none data-disabled:not-data-pending:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-offset-1 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:border-destructive/70 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {

      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground not-data-disabled:hover:bg-primary/80',
        outline:
          'border-border bg-background shadow-xs not-data-disabled:hover:bg-muted not-data-disabled:hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:not-data-disabled:hover:bg-input/50',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground not-data-disabled:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',

        ghost:
          'border-transparent not-data-disabled:hover:bg-foreground/5 not-data-disabled:hover:text-foreground aria-expanded:bg-foreground/5 aria-expanded:text-foreground dark:not-data-disabled:hover:bg-foreground/8 dark:aria-expanded:bg-foreground/8',

        destructive:
          'border-transparent bg-destructive/10 text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] not-data-disabled:hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:not-data-disabled:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'border-transparent text-primary underline-offset-4 not-data-disabled:hover:underline',

        quiet:
          'border-transparent font-normal text-muted-foreground underline-offset-4 not-data-disabled:hover:text-foreground not-data-disabled:hover:underline',
      },

      size: {
        default:
          'h-(--button-height) [--button-height:var(--control-height,2.25rem)] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1.5)]',

        xs: "h-(--button-height) [--button-height:var(--control-height-xs,1.5rem)] rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] px-[calc(var(--control-padding,0.625rem)*0.8)] text-xs [--button-gap:--spacing(1)] [&_svg:not([class*='size-'])]:size-3.5",
        sm: 'h-(--button-height) [--button-height:var(--control-height-sm,2rem)] rounded-[var(--control-radius-sm,min(var(--radius-md),_10px))] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1)]',
        lg: 'h-(--button-height) [--button-height:var(--control-height-lg,2.5rem)] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1.5)]',
        icon: 'size-(--button-height) [--button-height:var(--control-height,2.25rem)] [--button-press-depth:2.5]',
        'icon-xs':
          "size-(--button-height) [--button-height:var(--control-height-xs,1.5rem)] rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] [--button-press-depth:2.5] [&_svg:not([class*='size-'])]:size-3.5",
        'icon-sm':
          'size-(--button-height) [--button-height:var(--control-height-sm,2rem)] rounded-[var(--control-radius-sm,min(var(--radius-md),_10px))] [--button-press-depth:2.5]',
        'icon-lg':
          'size-(--button-height) [--button-height:var(--control-height-lg,2.5rem)] [--button-press-depth:2.5]',
      },

      floating: { true: 'shadow-md', false: '' },
    },

    compoundVariants: [
      { variant: 'quiet', className: '-mx-1 h-auto min-h-6 px-1' },

      { variant: 'outline', floating: true, className: 'dark:bg-background' },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
      floating: false,
    },
  },
)

function ButtonSlot({ side, children }: { side: 'start' | 'end'; children: ReactNode }) {
  return (
    <Swap align={side} roll className={swapIconClassName}>
      {children ? (
        <span
          className={cn(
            'flex',
            side === 'start' ? 'pe-(--button-gap)' : 'ps-(--button-gap)',
          )}
        >
          {children}
        </span>
      ) : null}
    </Swap>
  )
}

function isIcon(node: ReactNode, place: 'inline-start' | 'inline-end'): boolean {
  return (
    isValidElement(node) && (node.props as Record<string, unknown>)['data-icon'] === place
  )
}

function ButtonContent({
  iconOnly,
  busy,
  children,
}: {
  iconOnly: boolean
  busy: boolean
  children: ReactNode
}) {
  const spinning = useSpinner(busy)

  if (iconOnly) {
    return (
      <Swap roll className={swapIconClassName}>
        {spinning ? <Spinner /> : children}
      </Swap>
    )
  }
  const parts = flattenChildren(children)
  const last = parts.length - 1
  const start = isIcon(parts[0], 'inline-start') ? parts[0] : null
  const end = last > 0 && isIcon(parts[last], 'inline-end') ? parts[last] : null
  const label = parts.slice(start ? 1 : 0, end ? last : undefined)
  return (
    <>
      <ButtonSlot side='start'>{spinning ? <Spinner /> : start}</ButtonSlot>
      {label.every((part) => typeof part === 'string' || typeof part === 'number') ? (
        <SwapText text={label.join('')} />
      ) : (
        <Swap bleed className='[--swap-gap:var(--button-gap)]'>
          {label}
        </Swap>
      )}
      <ButtonSlot side='end'>{end}</ButtonSlot>
    </>
  )
}

function Button({
  className,
  variant = 'default',
  size = 'default',
  floating = false,
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: Omit<ComponentProps<typeof ButtonPrimitive>, 'className' | 'children'> & {
  className?: string
  children?: ReactNode
} & VariantProps<typeof buttonVariants> & {

    loading?: boolean
  }) {
  return (
    <ButtonPrimitive
      data-variant={variant}

      data-pending={loading ? '' : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled || loading}

      className={cn(buttonVariants({ variant, size, floating }), 'gap-0', className)}
      {...props}
    >
      {(state) => (
        <ButtonContent
          iconOnly={size?.startsWith('icon') ?? false}
          busy={loading || state.pending}
        >
          {children}
        </ButtonContent>
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }

export const gripClassName =
  'bg-muted-foreground/30 group-hover/grip:bg-muted-foreground/50 block shrink-0 rounded-full transition-[background-color,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-[background-color] motion-reduce:ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] forced-colors:bg-[CanvasText]!'

export function reducesMotion(element?: Element | null) {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (element ?? document.documentElement).closest("[data-motion='reduce']") != null
  )
}

export function watchReducedMotion(onChange: () => void, attributes: string[] = []) {
  const device = window.matchMedia('(prefers-reduced-motion: reduce)')
  device.addEventListener('change', onChange)
  const page = new MutationObserver(onChange)
  page.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion', ...attributes],
    subtree: true,
  })
  return () => {
    device.removeEventListener('change', onChange)
    page.disconnect()
  }
}

export function scrollerOf(element: Element): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight)
      return node
  }
  return null
}

const REVEAL_PEEK_PX = 32

export function hiddenSides(scrollLeft: number, max: number, rtl: boolean) {
  const left = rtl ? max + scrollLeft : scrollLeft

  return { left: left > 1, right: max - left > 1 }
}

export function followEdges(
  scroller: HTMLElement,
  content: Element | null = scroller.firstElementChild,
): () => void {

  const written = new Map<string, string>()
  const write = (property: string, value: string) => {
    if (written.get(property) === value) return
    written.set(property, value)
    scroller.style.setProperty(property, value)
  }

  let rtl = getComputedStyle(scroller).direction === 'rtl'

  let frame = 0
  const later = () => {
    if (frame === 0)
      frame = requestAnimationFrame(() => {
        frame = 0
        update()
      })
  }
  const reread = () => {
    rtl = getComputedStyle(scroller).direction === 'rtl'
    later()
  }
  const update = () => {

    const width = scroller.clientWidth
    const scrollTop = scroller.scrollTop
    const { left, right } = hiddenSides(
      scroller.scrollLeft,
      scroller.scrollWidth - width,
      rtl,
    )
    write('--scroller-width', `${width}px`)
    scroller.toggleAttribute('data-scrolled', scrollTop > 0)
    scroller.toggleAttribute('data-edge-start', rtl ? right : left)
    scroller.toggleAttribute('data-edge-end', rtl ? left : right)
  }
  update()
  scroller.addEventListener('scroll', later, { passive: true })
  const resized = new ResizeObserver(reread)
  resized.observe(scroller)
  if (content) resized.observe(content)
  const turned = new MutationObserver(reread)
  turned.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir'],
    subtree: true,
  })
  return () => {
    scroller.removeEventListener('scroll', later)
    cancelAnimationFrame(frame)
    resized.disconnect()
    turned.disconnect()
  }
}

export const scrollRegionRingClassName =
  'relative after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] has-[>[role=region]:focus-visible]:after:ring-3 has-[>[role=region]:focus-visible]:after:ring-ring/50 has-[>[role=region]:focus-visible]:after:ring-inset forced-colors:has-[>[role=region]:focus-visible]:after:outline-2 forced-colors:has-[>[role=region]:focus-visible]:after:-outline-offset-2'

export function overflows(box: {
  scrollWidth: number
  clientWidth: number
  scrollHeight: number
  clientHeight: number
}) {
  return box.scrollWidth - box.clientWidth > 1 || box.scrollHeight - box.clientHeight > 1
}

export function useScrollRegion(
  scrollerRef: RefObject<HTMLElement | null>,
  {
    contentRef,
    axis = 'y',
    labelledBy,
    refocus,
  }: {
    contentRef?: RefObject<HTMLElement | null>
    axis?: 'x' | 'y' | 'both'
    labelledBy: (scroller: HTMLElement) => string | null | undefined
    refocus?: (scroller: HTMLElement) => HTMLElement | null | undefined
  },
) {
  const [scrolls, setScrolls] = useState(false)
  const [labelId, setLabelId] = useState<string>()

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const measure = () => {
      const scrolls = overflows({
        scrollWidth: axis === 'y' ? scroller.clientWidth : scroller.scrollWidth,
        clientWidth: scroller.clientWidth,
        scrollHeight: axis === 'x' ? scroller.clientHeight : scroller.scrollHeight,
        clientHeight: scroller.clientHeight,
      })

      if (!scrolls && document.activeElement === scroller) {
        refocus?.(scroller)?.focus({ preventScroll: true })
      }
      setScrolls(scrolls)
      setLabelId(labelledBy(scroller) ?? undefined)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    const content = contentRef?.current ?? scroller.firstElementChild
    if (content) observer.observe(content)
    return () => observer.disconnect()
  }, [scrollerRef, contentRef, axis, labelledBy, refocus])

  return scrolls
    ? ({ role: 'region', 'aria-labelledby': labelId, tabIndex: 0 } as const)
    : undefined
}

const SETTLE_FRAMES = 4

export function topEdge(element: Element, gap = 0): number {
  const scroller = scrollerOf(element)
  return (
    (scroller ? scroller.getBoundingClientRect().top : 0) +
    topInset(element, scroller) +
    gap
  )
}

export function topInset(element: Element, scroller: Element | null): number {
  return (
    (Number.parseFloat(
      getComputedStyle(scroller ?? document.documentElement).scrollPaddingTop,
    ) || 0) + (Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0)
  )
}

export function holdAtEdge(element: Element, watch: Element, line: number) {
  const scroller = scrollerOf(element)
  whileHeightsMove(watch, scroller, () => {
    if (!element.isConnected) return false
    const over = element.getBoundingClientRect().top - line
    if (over < -0.5) (scroller ?? window).scrollBy({ top: over, behavior: 'instant' })
    return true
  })
}

function heightsMoving(watch: Element) {
  return runningTransitions(watch, { property: 'height', subtree: true }).length > 0
}

function whileHeightsMove(
  watch: Element,
  scroller: Element | null,
  step: () => boolean,
): { stop: () => void; stopped: Promise<void> } {
  const position = () => (scroller ? scroller.scrollTop : window.scrollY)
  let last = position()
  let quiet = 0
  let frame = 0
  let end = () => {}
  const stopped = new Promise<void>((resolve) => {
    end = resolve
  })
  const tick = () => {
    if (!step()) return end()
    const now = position()
    const moving = now !== last || heightsMoving(watch)
    last = now
    quiet = moving ? 0 : quiet + 1
    if (quiet < SETTLE_FRAMES) frame = requestAnimationFrame(tick)
    else end()
  }
  frame = requestAnimationFrame(tick)
  return {
    stop: () => {
      cancelAnimationFrame(frame)
      end()
    },
    stopped,
  }
}

export function revealBy(
  row: { left: number; right: number },
  item: { left: number; right: number },
) {
  const before = item.left - row.left - REVEAL_PEEK_PX
  const after = item.right - row.right + REVEAL_PEEK_PX
  const by = before < 0 ? before : after > 0 ? Math.min(after, before) : 0
  return Math.abs(by) < 1 ? 0 : by
}

export function bringIntoSightBy(
  list: { top: number; bottom: number },
  item: { top: number; bottom: number },
) {
  if (item.bottom <= list.top || item.top >= list.bottom)
    return (item.top + item.bottom) / 2 - (list.top + list.bottom) / 2
  return revealBy(
    { left: list.top, right: list.bottom },
    { left: item.top, right: item.bottom },
  )
}

export function revealBehavior(scroller: HTMLElement): ScrollBehavior {
  const reduced =
    reducesMotion(scroller) || roleDuration(scroller, 'morph', Number.NaN) === 0
  return reduced ? 'instant' : 'smooth'
}

export async function revealOnceStill(element: HTMLElement): Promise<void> {
  const boxes: Element[] = []
  for (let box: Element | null = element; box; box = box.parentElement) boxes.push(box)
  await Promise.all(boxes.map((box) => transitionsQuiet(box)))
  if (!element.isConnected) return
  element.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
    behavior: revealBehavior(element),
  })
}

function reveal(scroller: HTMLElement, item: Element | null, behavior: ScrollBehavior) {
  if (!item || scroller.scrollWidth <= scroller.clientWidth) return
  const left = revealBy(scroller.getBoundingClientRect(), item.getBoundingClientRect())
  if (left !== 0) scroller.scrollBy({ left, behavior })
}

export function revealInRow(
  scroller: HTMLElement,
  { item, picked }: { item: string; picked?: string },
): () => void {
  const pickedNow = new MutationObserver((records) => {
    for (const { target } of records) {
      if (
        target instanceof Element &&
        picked &&
        target.matches(item) &&
        target.hasAttribute(picked)
      ) {
        reveal(scroller, target, revealBehavior(scroller))
      }
    }
  })
  if (picked)
    pickedNow.observe(scroller, {
      attributes: true,
      attributeFilter: [picked],
      subtree: true,
    })
  const focused = (event: FocusEvent) => {
    if (event.target instanceof Element) {
      reveal(scroller, event.target.closest(item), revealBehavior(scroller))
    }
  }
  scroller.addEventListener('focusin', focused)
  if (picked) reveal(scroller, scroller.querySelector(`${item}[${picked}]`), 'instant')
  return () => {
    pickedNow.disconnect()
    scroller.removeEventListener('focusin', focused)
  }
}

export function scrollLinkedRange({
  top,
  view,
  max,
  from,
  to,
}: {

  top: number

  view: number

  max: number
  from: number
  to: number
}): { start: number; end: number } | null {
  if (max <= 0 || view <= 0) return null
  const start = Math.round(Math.min(max, Math.max(0, top - from * view)))
  const end = Math.round(Math.min(max, Math.max(0, top - to * view)))

  if (end - start < view * 0.1) return null
  return { start, end }
}

export function pixelSteps(
  from: { x: number; y: number },
  to: { x: number; y: number },
  ratio: number,
): {
  from: { x: number; y: number }
  to: { x: number; y: number }
  steps: number
} | null {
  const snap = (value: number) => Math.round(value * ratio) / ratio
  const start = { x: snap(from.x), y: snap(from.y) }
  const end = { x: snap(to.x), y: snap(to.y) }
  const steps = Math.round(
    Math.max(Math.abs(end.x - start.x), Math.abs(end.y - start.y)) * ratio,
  )
  return steps > 0 ? { from: start, to: end, steps } : null
}

function translationOf(element: HTMLElement, frame: Keyframe) {
  const probe = element.animate([frame], { fill: 'forwards' })
  const transform = getComputedStyle(element).transform
  probe.cancel()
  const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform)
  const slides =
    matrix.is2D && matrix.a === 1 && matrix.b === 0 && matrix.c === 0 && matrix.d === 1
  return slides ? { x: matrix.e, y: matrix.f } : null
}

function keyframesOf(
  element: HTMLElement,
  start: Keyframe,
  end: Keyframe,
  easing: string,
  ratio: number,
): Keyframe[] {
  const from = easing === 'linear' ? translationOf(element, start) : null
  const to = from ? translationOf(element, end) : null
  const stepped = from && to ? pixelSteps(from, to, ratio) : null
  if (!stepped) return [{ ...start, easing }, { ...end }]
  const at = ({ x, y }: { x: number; y: number }) => `translate(${x}px, ${y}px)`
  return [
    {
      ...start,
      transform: at(stepped.from),

      easing: `steps(${stepped.steps + 1}, jump-none)`,
    },
    { ...end, transform: at(stepped.to) },
  ]
}

function pageTop(element: HTMLElement) {
  let top = 0
  for (
    let at: HTMLElement | null = element;
    at;
    at = at.offsetParent as HTMLElement | null
  ) {
    top += at.offsetTop
  }
  return top
}

export function contentTop(element: HTMLElement, scroller: HTMLElement) {
  return pageTop(element) - pageTop(scroller) - scroller.clientTop
}

export function useScrollLinked(
  ref: RefObject<HTMLElement | null>,
  {
    from,
    to,
    range,
    pace = 'settle',
  }: {
    from: Keyframe
    to: Keyframe

    range: readonly [number, number]

    pace?: 'settle' | 'even'
  },
) {
  const [rangeFrom, rangeTo] = range
  const fromKey = JSON.stringify(from)
  const toKey = JSON.stringify(to)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ScrollTimeline === 'undefined') return
    const start = JSON.parse(fromKey) as Keyframe
    const end = JSON.parse(toKey) as Keyframe
    let animation: Animation | undefined
    let placed = ''
    let frame = 0
    let watched = 0
    let resolution: MediaQueryList | undefined

    const place = () => {

      const own = scrollerOf(element)
      const scroller = own ?? document.scrollingElement ?? document.documentElement
      const reduced = reducesMotion(element)
      const offsets = reduced
        ? null
        : scrollLinkedRange({
            top: own ? contentTop(element, own) : pageTop(element),
            view: scroller.clientHeight,
            max: scroller.scrollHeight - scroller.clientHeight,
            from: rangeFrom,
            to: rangeTo,
          })
      const easing =
        pace === 'even'
          ? 'linear'
          : getComputedStyle(element)
              .getPropertyValue('--motion-layout-fade-easing')
              .trim()

      const ratio = window.devicePixelRatio || 1
      if (ratio !== watched) {
        watched = ratio
        resolution?.removeEventListener('change', schedule)
        resolution = window.matchMedia(`(resolution: ${ratio}dppx)`)
        resolution.addEventListener('change', schedule)
      }

      const keyframes = reduced
        ? []
        : keyframesOf(element, start, end, easing || 'linear', ratio)
      const key = reduced
        ? 'reduced'
        : `${offsets && easing ? `${offsets.start} ${offsets.end}` : 'rest'} ${JSON.stringify(keyframes)}`
      const timeline = timelines.get(scroller)
      if (key === placed && (!offsets || animation?.timeline === timeline)) return
      placed = key
      animation?.cancel()
      animation = undefined
      if (reduced) return
      if (!offsets || !easing) {

        animation = element.animate([keyframes.at(-1) ?? end], {
          fill: 'forwards',
        })
        return
      }

      const rangeStart = `${offsets.start}px`
      const rangeEnd = `${offsets.end}px`
      animation = element.animate(keyframes, {
        timeline: timelineOf(scroller),
        rangeStart,
        rangeEnd,
        fill: 'both',
      })
    }

    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(place)
    }

    place()

    const resizes = new ResizeObserver(schedule)
    resizes.observe(element)
    resizes.observe(document.body)

    window.addEventListener('resize', schedule)

    const preferences = new MutationObserver(schedule)
    preferences.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-feel', 'data-motion'],
      subtree: true,
    })

    const variables = new MutationObserver(schedule)
    for (let above = element.parentElement; above; above = above.parentElement) {
      variables.observe(above, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      })
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', schedule)
    return () => {
      resizes.disconnect()
      window.removeEventListener('resize', schedule)
      preferences.disconnect()
      variables.disconnect()
      motion.removeEventListener('change', schedule)
      resolution?.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
      animation?.cancel()
    }
  }, [ref, fromKey, toKey, rangeFrom, rangeTo, pace])
}

const timelines = new WeakMap<Element, ScrollTimeline>()

function timelineOf(scroller: Element) {
  let timeline = timelines.get(scroller)
  if (!timeline) {
    timeline = new ScrollTimeline({ source: scroller, axis: 'block' })
    timelines.set(scroller, timeline)
  }
  return timeline
}

export const panelDimClassName =
  'fixed inset-0 isolate z-50 bg-black/15 supports-backdrop-filter:backdrop-blur-xs supports-[-webkit-touch-callout:none]:absolute supports-[-webkit-touch-callout:none]:min-h-dvh dark:bg-black/45'

export const panelOverlayClassName = cn(
  panelDimClassName,
  'transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-starting-style:opacity-0',
)

export const panelSheetBackdropClassName =
  '[--sheet-backdrop:--alpha(var(--color-black)/15%)] dark:[--sheet-backdrop:--alpha(var(--color-black)/45%)] supports-backdrop-filter:[*:has(>&[data-presentation=sheet])::backdrop]:backdrop-blur-xs'

export const panelSheetClearBackdropClassName = '[--sheet-backdrop:transparent]'

export const panelStackDimClassName =
  'before:pointer-events-none before:absolute before:inset-0 before:z-20 before:rounded-[inherit] before:bg-black/0 before:transition-colors before:duration-[var(--motion-enter-duration,500ms)] before:ease-[var(--motion-enter-fade-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] [[data-nested-open]>&]:before:bg-black/10 dark:[[data-nested-open]>&]:before:bg-black/40'

export const panelDialogClassName =
  'group/panel fixed inset-0 z-51 m-auto flex h-fit w-[calc(100%-(--spacing(8)))] max-w-md min-w-0 flex-col transition-[translate,scale,opacity] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] focus-visible:outline-hidden data-ending-style:translate-y-[calc(var(--dialog-rise,1rem)/2)] data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-nested-open:scale-(--dialog-recede-scale,0.95) data-starting-style:translate-y-[var(--dialog-rise,1rem)] data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-[opacity] motion-reduce:data-ending-style:translate-y-0! motion-reduce:data-ending-style:scale-100! motion-reduce:data-ending-style:opacity-0! motion-reduce:data-starting-style:translate-y-0! motion-reduce:data-starting-style:scale-100! motion-reduce:data-starting-style:opacity-0! max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:origin-bottom max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:top-full max-sm:after:h-24 max-sm:after:bg-background max-sm:has-data-[panel=footer]:after:bg-(--panel-footer) max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-ending-style:opacity-100 max-sm:data-starting-style:translate-y-full max-sm:data-starting-style:scale-100 max-sm:data-starting-style:opacity-100'

export const panelSheetClassName =
  'bg-background text-foreground relative flex w-full flex-col rounded-t-[var(--surface-radius-lg,var(--radius-2xl))] border-t text-sm shadow-xl after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-inherit forced-colors:outline'

export const popupSheetClassName =
  'data-[presentation=sheet]:max-h-[calc(100dvh-(--spacing(12)))] data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-160 data-[presentation=sheet]:self-center'

export const popupSheetPanelClassName = cn(
  panelSheetClassName,
  'pb-[env(safe-area-inset-bottom)]',
)

export function PanelHandle({ className }: { className?: string }) {
  return (
    <div
      data-panel='handle'
      aria-hidden
      className={cn('flex h-5 shrink-0 items-end justify-center', className)}
    >
      <span className={cn(gripClassName, 'h-1 w-10')} />
    </div>
  )
}

export const panelCloseClassName =
  'in-data-grow-covered:opacity-0 in-data-grow-covered:transition-none text-muted-foreground absolute end-[calc(var(--surface-padding-lg,1.25rem)_-_10px)] top-[calc(var(--surface-padding-lg,1.25rem)_-_10px)] group-has-data-[panel=handle]/panel-surface:top-[calc(var(--surface-padding-lg,1.25rem)_-_10px_+_--spacing(3))]'

export function PanelCloseIcon() {
  return (
    <XIcon
      aria-hidden
    />
  )
}

export function PanelSurface({
  closeButton,
  children,
}: {
  closeButton?: ReactNode
  children: ReactNode
}) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const scrollRegion = useScrollRegionLibPanel(innerRef)
  useFollowHeight(surfaceRef, innerRef)

  return (
    <div
      ref={surfaceRef}
      data-slot='panel-surface'
      data-close-button={closeButton ? '' : undefined}
      className={cn(
        'group/panel-surface bg-background text-foreground ring-foreground/10 @container relative overflow-clip rounded-[var(--surface-radius,var(--radius-xl))] text-sm shadow-xl ring-1 transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none forced-colors:outline max-sm:rounded-b-none',
        panelStackDimClassName,
        panelCloseRoomClassName,
      )}
    >
      {/*
       * As tall as the screen less a margin: past that, the body scrolls
       * between the header and the footer. On a screen under 28rem tall that
       * would leave the body a slit, so the whole dialog scrolls instead, as
       * it does when there is no body. The screen is the window, or for a
       * dialog laid out `inline`, the size container it sits in, such as a
       * preview's frame. A form around the parts takes no box, so they still
       * lay out here.
       */}
      <div
        ref={innerRef}
        {...scrollRegion}
        className='focus-visible:ring-ring/50 relative flex max-h-[calc(100cqh-(--spacing(8)))] scrollbar-thin flex-col overscroll-contain rounded-[inherit] focus-visible:ring-3 focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-inset max-sm:max-h-[calc(100cqh-(--spacing(12)))] max-sm:pb-[env(safe-area-inset-bottom)] not-has-data-[panel=body]:overflow-y-auto *:[form]:contents [@media(height<28rem)]:overflow-y-auto [@container_(height<28rem)]:overflow-y-auto'
      >
        {children}
        {closeButton}
      </div>
    </div>
  )
}

export const panelCloseRoomClassName =
  '[--panel-close-room:0px] data-close-button:[--panel-close-room:calc(var(--control-height-sm,2rem)-4px)]'

export const panelHeaderClassName =
  'flex shrink-0 flex-col gap-1.5 p-[var(--surface-padding-lg,1.25rem)] pe-[calc(var(--surface-padding-lg,1.25rem)+var(--panel-close-room,0px))] [[data-panel=handle]+&]:pt-2 [&:has(+[data-panel=body])]:pb-[calc(var(--surface-padding-lg,1.25rem)_-_--spacing(0.75))]'

export const panelTitleVariants = cva(
  'leading-snug font-medium text-balance wrap-anywhere',
  {
    variants: {
      size: {
        default: 'text-base',
        sm: 'text-sm',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

export const panelTitleClassName = panelTitleVariants()

export const panelDescriptionClassName =
  'text-muted-foreground *:[a]:hover:text-foreground text-sm text-pretty *:[a]:underline *:[a]:underline-offset-3'

export const panelBodyFrameClassName = cn(
  'flex min-h-0 flex-1 flex-col',
  scrollRegionRingClassName,
)

export const panelBodyClassName = cn(
  'scrollbar-thin pt-0.75 min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-hidden',
)

export const panelBodyContentClassName =
  'flex flex-col gap-[var(--surface-gap,1rem)] px-[var(--surface-padding-lg,1.25rem)] pb-[var(--surface-padding-lg,1.25rem)]'

export const panelFooterClassName =
  'relative flex shrink-0 flex-col-reverse gap-2 border-t bg-(--panel-footer) px-[var(--surface-padding-lg,1.25rem)] py-[var(--surface-padding,1rem)] transition-[translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] after:absolute after:inset-x-0 after:top-full after:h-[env(safe-area-inset-bottom)] after:bg-inherit motion-reduce:transition-none @xs:flex-row @xs:flex-wrap-reverse @xs:justify-end'

export const panelFooterTint =
  '[--panel-footer:color-mix(in_oklab,var(--muted)_50%,var(--background))]'

const panelOf = (scroller: HTMLElement) =>
  scroller.closest<HTMLElement>('[role=dialog], [role=alertdialog]')

const panelTitleOf = (scroller: HTMLElement) =>
  panelOf(scroller)?.getAttribute('aria-labelledby')

export function useScrollRegionLibPanel(
  scrollerRef: RefObject<HTMLElement | null>,
  contentRef?: RefObject<HTMLElement | null>,
) {
  return useScrollRegion(scrollerRef, {
    contentRef,
    labelledBy: panelTitleOf,
    refocus: panelOf,
  })
}

export function useFollowHeight(
  surfaceRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  follows = true,
) {
  useEffect(() => {
    const surface = surfaceRef.current
    const inner = innerRef.current
    if (!follows || !surface || !inner) return

    return followHeight(surface, inner, {
      moving: (from, to) => {
        inner.style.overflow = ''
        const footer =
          inner.scrollHeight > inner.clientHeight
            ? null
            : inner.querySelector<HTMLElement>(
                ':scope > [data-panel=footer], :scope > :is(form, [data-panel=parts]) > [data-panel=footer]',
              )
        if (!footer) return undefined
        return (start) => {

          if (start) inner.style.overflow = 'visible'
          footer.style.transition = start ? 'none' : ''
          footer.style.translate = start ? `0 ${from - to}px` : ''
        }
      },
      settled: () => {
        inner.style.overflow = ''
      },
    })
  }, [surfaceRef, innerRef, follows])
}

const cardVariants = cva(
  [
    'group/card relative flex min-w-0 flex-col gap-[var(--surface-gap,1rem)] py-[var(--surface-padding,1rem)] text-sm',

    'has-[>[data-slot=card-footer]:last-child]:pb-0 has-[>[data-slot=card-section]:first-child]:pt-0 has-[>[data-slot=card-section]:last-child]:pb-0',
  ],
  {
    variants: {
      variant: {
        default:
          'bg-card text-card-foreground rounded-[var(--surface-radius,var(--radius-xl))] border shadow-xs',

        plain: '',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

function Card({
  className,
  variant,
  render,
  ...props
}: Omit<PartProps<'div'>, 'className'> & {
  className?: string
} & VariantProps<typeof cardVariants>) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'card',
        className: cn(cardVariants({ variant }), className),
      },
      props,
    ),
    render,
  )
}

function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='card-header'
      className={cn(
        'grid auto-rows-min grid-cols-[minmax(0,1fr)] items-start gap-x-[var(--surface-gap,1rem)] gap-y-1.5 px-[var(--surface-padding,1rem)] has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] [.border-b]:pb-[var(--surface-padding,1rem)]',
        className,
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  render,
  ...props
}: Omit<PartProps<'h3'>, 'className'> & { className?: string }) {
  return renderElement(
    'h3',
    mergeProps(
      {
        'data-slot': 'card-title',
        className: cn(panelTitleClassName, className),
      },
      props,
    ),
    render,
  )
}

function CardDescription({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='card-description'
      className={cn(panelDescriptionClassName, className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='card-action'
      className={cn(
        'relative z-1 col-start-2 group-has-data-[slot=card-link]/card:pointer-events-none group-has-data-[slot=card-link]/card:[&_:is(a,button,input,select,textarea,[tabindex])]:pointer-events-auto row-span-2 row-start-1 flex items-center gap-1 self-start justify-self-end',
        className,
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='card-content'
      className={cn('min-w-0 px-[var(--surface-padding,1rem)]', className)}
      {...props}
    />
  )
}

function CardSection({
  className,
  render,
  ...props
}: Omit<PartProps<'div'>, 'className'> & { className?: string }) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'card-section',
        className: cn(

          'relative min-h-0 min-w-0 overflow-clip [[data-slot=card-header].border-b+&]:-mt-[var(--surface-gap,1rem)] first:rounded-t-[calc(var(--surface-radius,var(--radius-xl))-1px)] last:rounded-b-[calc(var(--surface-radius,var(--radius-xl))-1px)] [&>img,&>video]:size-full [&>img,&>video]:object-cover',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='card-footer'
      className={cn(
        'bg-muted/50 relative z-1 group-has-data-[slot=card-link]/card:pointer-events-none group-has-data-[slot=card-link]/card:[&_:is(a,button,input,select,textarea,[tabindex])]:pointer-events-auto flex [[data-slot=card-section]+&]:-mt-[var(--surface-gap,1rem)] min-w-0 items-center gap-2 border-t p-[var(--surface-padding,1rem)] last:rounded-b-[calc(var(--surface-radius,var(--radius-xl))-1px)]',
        className,
      )}
      {...props}
    />
  )
}

function CardLink({
  className,
  render,
  ...props
}: Omit<PartProps<'a'>, 'className'> & { className?: string }) {
  return renderElement(
    'a',
    mergeProps(
      {
        'data-slot': 'card-link',
        className: cn(

          'after:absolute after:-inset-px after:z-1 after:rounded-[var(--surface-radius,var(--radius-xl))] after:border after:border-transparent after:transition-[border-color,box-shadow] after:duration-[var(--motion-press-duration,400ms)] after:ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] hover:after:border-muted-foreground/50 focus-visible:outline-hidden focus-visible:after:ring-3 focus-visible:after:ring-ring/50',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

export { Card, cardVariants, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardLink, CardSection, CardTitle }

const fieldSizes = {
  sm: '[--field-height:calc(var(--control-height-sm,2rem)-2px)] [--field-text:var(--text-base)] [--field-leading:var(--text-base--line-height)] md:[--field-text:var(--text-sm)] md:[--field-leading:var(--text-sm--line-height)] [--field-aside-text:var(--text-sm)] [--field-aside-leading:var(--text-sm--line-height)]',
  default:
    '[--field-height:calc(var(--control-height,2.25rem)-2px)] [--field-text:var(--text-base)] [--field-leading:var(--text-base--line-height)] md:[--field-text:var(--text-sm)] md:[--field-leading:var(--text-sm--line-height)] [--field-aside-text:var(--text-sm)] [--field-aside-leading:var(--text-sm--line-height)]',
  lg: '[--field-height:calc(var(--control-height-lg,2.5rem)-2px)] [--field-text:var(--text-base)] [--field-leading:var(--text-base--line-height)] [--field-aside-text:var(--text-base)] [--field-aside-leading:var(--text-base--line-height)]',
}

const fieldTextClassName =
  'text-[length:var(--field-text,var(--text-base))]/[var(--field-leading,var(--text-base--line-height))] md:text-[length:var(--field-text,var(--text-sm))]/[var(--field-leading,var(--text-sm--line-height))]'

const fieldAsideTextClassName =
  'text-[length:var(--field-aside-text,var(--text-sm))]/[var(--field-aside-leading,var(--text-sm--line-height))]'

const inputBoxVariants = cva(
  "group/input relative flex min-w-0 items-center rounded-[var(--control-radius,var(--radius-md))] border border-input bg-transparent shadow-xs transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:has-focus-visible:border-destructive has-aria-invalid:has-focus-visible:ring-destructive/20 forced-colors:has-aria-invalid:outline-2 forced-colors:has-aria-invalid:outline-offset-1 forced-colors:has-aria-invalid:outline-dashed has-[:is(input:not([aria-hidden=true]),textarea,select):disabled]:pointer-events-none has-[:is(input:not([aria-hidden=true]),textarea,select):disabled]:opacity-50 has-[:is(input,textarea,select)[aria-disabled=true]]:opacity-50 dark:bg-input/30 dark:has-aria-invalid:border-destructive/70 dark:has-aria-invalid:has-focus-visible:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not(:is(button,[data-slot=button]):is([data-variant=default],[data-variant=destructive],[aria-pressed])_*)]:text-muted-foreground",
  {
    variants: { size: fieldSizes },
    defaultVariants: { size: 'default' },
  },
)

type InputBoxSize = NonNullable<VariantProps<typeof inputBoxVariants>['size']>

const inputControlClassName = cn(
  '[&::-webkit-search-cancel-button]:appearance-none h-(--field-height) w-full min-w-0 flex-1 bg-transparent px-[var(--control-padding,0.625rem)] focus-visible:outline-hidden placeholder:text-muted-foreground read-only:text-muted-foreground',
  fieldTextClassName,
)

const fieldFontVariants = cva('', {
  variants: { font: { sans: '', mono: 'font-mono' } },
  defaultVariants: { font: 'sans' },
})

type FieldFont = NonNullable<VariantProps<typeof fieldFontVariants>['font']>

function focusControl(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget
  const target = event.target as HTMLElement

  const inPopup = (element: Element) => {
    const popup = element.closest('[data-presentation]')
    return popup !== null && box.contains(popup)
  }
  if (target.closest('input, textarea, select, button, a, [data-slot*=scrub]')) return
  if (inPopup(target)) return

  const control = [
    ...box.querySelectorAll<HTMLElement>(
      ':is(input, textarea, select):not([type=hidden], [aria-hidden=true])',
    ),
  ].find((each) => !inPopup(each))
  if (!control) return
  event.preventDefault()
  control.focus()
}

function InputInvalidIcon({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      ref={markMounted}
      data-slot='input-invalid-icon'
      aria-hidden
      className={cn(

        'text-destructive hidden shrink-0 items-center pe-[var(--control-padding,0.625rem)] opacity-0 transition-[opacity,scale,display] transition-discrete duration-[var(--motion-exit-duration,400ms)] ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] group-has-aria-invalid/input:flex motion-safe:group-has-aria-invalid/input:scale-100 group-has-aria-invalid/input:opacity-100 group-has-aria-invalid/input:duration-[var(--motion-enter-duration,500ms)] group-has-aria-invalid/input:ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] in-aria-invalid:flex motion-safe:in-aria-invalid:scale-100 in-aria-invalid:opacity-100 in-aria-invalid:duration-[var(--motion-enter-duration,500ms)] in-aria-invalid:ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-mounted:starting:opacity-0 motion-safe:scale-95 motion-safe:data-mounted:starting:scale-95',
        className,
      )}
      {...props}
    >
      {/* Its own colour class, so the box's muted icon colour skips it. */}
      <CircleXIcon
        className='text-destructive'
        aria-hidden
      />
    </span>
  )
}

type InputControlProps = Omit<ComponentProps<typeof InputPrimitive>, 'className'> & {
  className?: string
  font?: FieldFont
}

function InputControl({ className, font, ...props }: InputControlProps) {
  return (
    <InputPrimitive
      className={cn(inputControlClassName, fieldFontVariants({ font }), className)}
      {...props}
    />
  )
}

function Input({
  className,
  size,
  ...props
}: Omit<InputControlProps, 'size'> & { size?: InputBoxSize }) {
  return (
    <InputGroupPrimitive
      onPointerDown={focusControl}
      className={cn(inputBoxVariants({ size }), 'cursor-text', className)}
    >
      <InputControl {...props} />
      <InputInvalidIcon />
    </InputGroupPrimitive>
  )
}

const fieldClearClassName =
  'data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-field-clear:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),scale_var(--motion-press-duration,400ms)_var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),box-shadow_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:data-field-clear:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),box-shadow_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-ending-style:data-field-clear:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]'

const searchLineClassName =
  'flex shrink-0 items-center gap-2 border-b px-[calc(var(--control-padding,0.625rem)+0.25rem)] has-focus-visible:border-ring'

const searchLineInputClassName = cn(inputControlClassName, 'h-[var(--control-height-lg,2.5rem)] px-0')

const searchLineIcon = (
  <SearchIcon
    aria-hidden
    className='text-muted-foreground size-4 shrink-0'
  />
)

export { fieldAsideTextClassName, fieldClearClassName, fieldFontVariants, fieldTextClassName, focusControl, Input, InputControl, InputInvalidIcon, inputBoxVariants, inputControlClassName, searchLineClassName, searchLineIcon, searchLineInputClassName }
export type { FieldFont, InputBoxSize }

const textareaRadiusClassName = 'rounded-[var(--control-radius-capped,var(--radius-md))]'

const textareaSizeClassName = cn(
  'max-h-64 min-h-20 w-full px-[var(--control-padding,0.625rem)] scrollbar-thin focus-visible:outline-hidden forced-colors:focus-visible:-outline-offset-2 group-has-aria-invalid/input:pe-9',
  fieldTextClassName,
)

const fieldPlaceholderClassName =
  'data-empty:before:text-muted-foreground data-empty:before:pointer-events-none data-empty:before:absolute data-empty:before:content-[attr(aria-placeholder)]'

const fieldLinesClassName = cn(
  textareaSizeClassName,
  'scrollbar-thin overflow-y-auto py-[calc((var(--field-height)-1lh)/2)]',
  fieldPlaceholderClassName,
  'data-empty:before:inset-x-[var(--control-padding,0.625rem)] data-empty:before:truncate',
)

const textareaControlClassName = cn(
  textareaSizeClassName,
  'resize-none bg-transparent py-2 placeholder:text-muted-foreground read-only:text-muted-foreground',
)

type TextareaProps = Omit<ComponentProps<typeof TextareaPrimitive>, 'className'> & {
  className?: string
  font?: FieldFont
}

function TextareaControl({
  className,
  autoResize = true,
  font,
  ...props
}: TextareaProps) {
  return (
    <TextareaPrimitive
      autoResize={autoResize}

      className={cn(
        textareaControlClassName,
        fieldFontVariants({ font }),
        autoResize && 'field-sizing-content',

        props.rows === 1 && 'min-h-0',
        className,
      )}
      {...props}
    />
  )
}

function Textarea({
  className,
  size,
  ...props
}: TextareaProps & { size?: InputBoxSize }) {
  return (
    <InputGroupPrimitive
      onPointerDown={focusControl}
      className={cn(
        inputBoxVariants({ size }),
        textareaRadiusClassName,
        'cursor-text items-stretch',
        className,
      )}
    >
      <TextareaControl {...props} />
      <InputInvalidIcon className='absolute end-0 top-2.5' />
    </InputGroupPrimitive>
  )
}

export { fieldLinesClassName, fieldPlaceholderClassName, Textarea, TextareaControl, textareaRadiusClassName, textareaSizeClassName }

export const choiceClassName =
  'relative inline-flex shrink-0 items-center outline-offset-2 after:absolute after:-inset-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden aria-invalid:ring-3 aria-invalid:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:ring-destructive/40 data-disabled:pointer-events-none data-disabled:opacity-50'

const choiceBoxLookClassName =
  'size-4 shrink-0 justify-center border border-muted-foreground/80 bg-background shadow-xs dark:bg-input/30'

const choiceBoxBaseClassName = `${choiceBoxLookClassName} transition-[background-color,border-color,box-shadow,opacity,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] not-data-checked:not-data-indeterminate:not-data-disabled:not-data-readonly:not-aria-invalid:hover:border-muted-foreground not-data-checked:not-data-indeterminate:not-data-disabled:not-data-readonly:[[data-choice-card]:hover:not(:has([aria-invalid=true]))_&]:border-muted-foreground aria-invalid:border-destructive active:duration-[calc(var(--motion-press-duration,400ms)*0.4)] data-pressing:duration-[calc(var(--motion-press-duration,400ms)*0.4)] [label:active_&]:duration-[calc(var(--motion-press-duration,400ms)*0.4)] [[data-slot=field]:has(>[data-slot=field-label]:active)_&]:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:not-data-readonly:active:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:not-data-readonly:data-pressing:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:[label:active:not(:has([data-disabled],[data-readonly]))_&]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:[[data-slot=field]:has(>[data-slot=field-label]:active):not(:has([data-disabled],[data-readonly]))_&]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)]`

export const choiceBoxClassName = `${choiceBoxBaseClassName} focus-visible:border-ring`

export const choiceCardBoxClassName = `${choiceBoxBaseClassName} focus-visible:outline-hidden forced-colors:aria-invalid:outline-0`

const choiceFilledClassName =
  'text-primary-foreground forced-colors:text-[HighlightText] data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary dark:data-checked:bg-primary dark:data-indeterminate:bg-primary forced-colors:data-checked:bg-[Highlight]! forced-colors:data-indeterminate:bg-[Highlight]!'

export const choiceCheckboxCornerClassName =
  'rounded-[min(calc(var(--control-radius-xs,min(var(--radius-md),_8px))/2),6px)]'

const choiceReadOnlyClassName =
  'data-readonly:bg-muted data-readonly:data-checked:border-muted-foreground/30 data-readonly:data-checked:bg-muted data-readonly:data-indeterminate:border-muted-foreground/30 data-readonly:data-indeterminate:bg-muted not-forced-colors:data-readonly:data-checked:text-foreground not-forced-colors:data-readonly:data-indeterminate:text-foreground'

export const choiceCheckboxClassName = `${choiceCheckboxCornerClassName} ${choiceFilledClassName} ${choiceReadOnlyClassName}`

export const choiceMarkBoxClassName = `inline-flex shrink-0 items-center rounded-full ${choiceBoxLookClassName} ${choiceFilledClassName} transition-[background-color,border-color] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]`

type PressHandlers<K, F> = {
  onKeyDown?: (event: K) => void
  onKeyUp?: (event: K) => void
  onBlur?: (event: F) => void
}

export function choicePressHandlers<
  K extends KeyboardEvent<Element>,
  F extends FocusEvent<Element>,
>({ onKeyDown, onKeyUp, onBlur }: PressHandlers<K, F>): Required<PressHandlers<K, F>> {
  return {
    onKeyDown: (event) => {
      if (event.key === ' ') event.currentTarget.setAttribute('data-pressing', '')
      onKeyDown?.(event)
    },
    onKeyUp: (event) => {
      event.currentTarget.removeAttribute('data-pressing')
      onKeyUp?.(event)
    },
    onBlur: (event) => {
      event.currentTarget.removeAttribute('data-pressing')
      onBlur?.(event)
    },
  }
}

export const choiceWipeClassName =
  'transition-[clip-path] duration-[var(--motion-draw-duration,600ms)] ease-[var(--motion-draw-easing,linear(0,_0.1061,_0.3018,_0.4922,_0.6466,_0.7613,_0.8422,_0.8975,_0.9342,_0.9582,_0.9737,_0.9836,_0.9898,_0.9937,_0.9961,_0.9976,_0.9985,_0.9991,_1,_1))] [clip-path:inset(0_100%_0_0)] motion-reduce:transition-none rtl:[clip-path:inset(0_0_0_100%)]'

export const choicePressingClassName =
  'transition-[scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-pressing:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:data-pressing:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)]'

export const choiceCardClassName =
  'relative flex min-w-0 flex-col gap-1 rounded-[var(--surface-radius,var(--radius-xl))] border bg-card p-[var(--surface-padding,1rem)] text-start text-sm shadow-xs outline-offset-2 transition-[background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] select-none not-has-data-checked:not-has-data-disabled:not-has-data-readonly:not-has-aria-invalid:hover:border-muted-foreground/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:outline-hidden has-data-checked:border-transparent has-data-checked:bg-muted has-data-checked:shadow-none has-data-checked:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))] forced-colors:has-data-checked:border-[Highlight] has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 forced-colors:has-aria-invalid:outline-2 forced-colors:has-aria-invalid:outline-dashed dark:has-aria-invalid:ring-destructive/40 has-data-disabled:cursor-not-allowed has-data-disabled:shadow-none has-data-disabled:*:opacity-50 has-data-readonly:cursor-default'

export const choiceCardCheckedClassName =
  'text-foreground forced-colors:text-[CanvasText] data-checked:border-transparent data-checked:bg-transparent data-checked:shadow-none dark:data-checked:bg-transparent data-indeterminate:border-transparent data-indeterminate:bg-transparent data-indeterminate:shadow-none dark:data-indeterminate:bg-transparent'

export const choiceCardMarkClassName = 'absolute inset-0 m-auto'

export const choiceCardTitleClassName = 'font-medium text-pretty'

export const choiceCardDescriptionClassName = 'text-muted-foreground text-pretty'

type ChoiceCard = {
  title: string

  description: string | undefined
  descriptionId: string
  describe: (described: boolean) => void
  control: Record<string, unknown>
}

export const ChoiceCardContext = createContext<ChoiceCard>({
  title: '',
  description: undefined,
  descriptionId: '',
  describe: () => {},
  control: {},
})

export function useChoiceCard(control: Record<string, unknown>): ChoiceCard {
  const id = useId()
  const [described, describe] = useState(false)
  return {
    title: `${id}-title`,
    description: described ? `${id}-description` : undefined,
    descriptionId: `${id}-description`,
    describe,
    control,
  }
}

export function useChoiceCardDescription() {
  const { descriptionId, describe } = use(ChoiceCardContext)
  useLayoutEffect(() => {
    describe(true)
    return () => describe(false)
  }, [describe])
  return descriptionId
}

type RatingProps = Omit<
  ComponentProps<typeof RatingPrimitive>,
  'className' | 'children' | 'step'
> & {
  className?: string

  step?: 0.5 | 1

  size?: 'default' | 'sm'
}

const defaultValueLabel = (value: number, max: number) => `${value} out of ${max} stars`

const ratingVariants = cva(
  'group/rating relative inline-flex w-[calc(var(--rating-max)*var(--rating-cell))] max-w-full',
  {
    variants: {
      size: {
        default: '[--rating-cell:var(--control-height-xs,1.5rem)] [--rating-star:1.25rem]',

        sm: '[--rating-cell:1.25rem] [--rating-star:1rem]',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

const cellClassName =
  'relative flex h-(--rating-cell) min-w-0 flex-1 items-center justify-center'

const starClassName =
  'flex size-full items-center justify-center [&_svg]:h-(--rating-star) [&_svg]:w-[min(var(--rating-star),100%)]'

const phosphorFill = { weight: 'fill' } as const

const emptyStarClassName = cn(
  choicePressingClassName,
  starClassName,
  'text-muted-foreground group-aria-invalid/rating:text-destructive',
)

const fillClassName =
  'text-primary pointer-events-none absolute inset-0 flex transition-[clip-path] duration-[var(--motion-draw-duration,600ms)] ease-[var(--motion-draw-easing,linear(0,_0.1061,_0.3018,_0.4922,_0.6466,_0.7613,_0.8422,_0.8975,_0.9342,_0.9582,_0.9737,_0.9836,_0.9898,_0.9937,_0.9961,_0.9976,_0.9985,_0.9991,_1,_1))] [clip-path:inset(0_calc(100%_-_var(--rating-reach))_0_0)] motion-reduce:transition-none rtl:[clip-path:inset(0_0_0_calc(100%_-_var(--rating-reach)))] forced-colors:text-[Highlight] [&_svg]:fill-current'

const PressContext = createContext<{
  pressed: number | null
  press: (index: number | null) => void
}>({ pressed: null, press: () => {} })

function EmptyStar({ pressing }: { pressing: boolean }) {
  return (
    <span data-pressing={pressing || undefined} className={emptyStarClassName}>
      <StarIcon
        aria-hidden
      />
    </span>
  )
}

function Fill({
  max,
  shown,
  pressed,
}: {
  max: number
  shown: number
  pressed: number | null
}) {
  return (
    <span
      aria-hidden
      data-rating-fill=''
      className={fillClassName}
      style={{ '--rating-reach': ratingFill(shown, max) } as CSSProperties}
    >
      {Array.from({ length: max }, (_, at) => (

        <span key={at} className={cellClassName}>
          <span
            data-pressing={pressed === at + 1 || undefined}
            className={cn(choicePressingClassName, starClassName)}
          >
            <StarIcon
              aria-hidden
              {...phosphorFill}
            />
          </span>
        </span>
      ))}
    </span>
  )
}

function RatingItem() {
  const { pressed, press } = use(PressContext)
  return (
    <RatingItemPrimitive
      onPointerDown={(event: PointerEvent<HTMLSpanElement>) => {
        if (event.button === 0) press(Number(event.currentTarget.dataset.index))
      }}
      onKeyDown={(event: KeyboardEvent<HTMLSpanElement>) => {
        if (event.key === ' ') press(Number(event.currentTarget.dataset.index))
      }}
      onKeyUp={() => press(null)}
      onBlur={() => press(null)}
      render={(props, { index }) => (
        <span {...props} data-index={index}>
          {props.children}
        </span>
      )}

      className={cn(
        cellClassName,
        '[&_[role=radio]]:rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] [&_[role=radio]]:focus-visible:ring-3 [&_[role=radio]]:focus-visible:ring-ring/50 [&_[role=radio]]:focus-visible:outline-hidden',
      )}
    >
      {({ index }) => <EmptyStar pressing={pressed === index} />}
    </RatingItemPrimitive>
  )
}

function Rating({
  className,
  max = 5,
  getValueLabel = defaultValueLabel,
  readOnly,
  size,
  style,
  render,
  onPointerLeave,
  onPointerUp,
  onPointerCancel,
  ...props
}: RatingProps) {
  const [pressed, press] = useState<number | null>(null)
  return (
    <PressContext value={{ pressed, press }}>
      <RatingPrimitive
        max={max}
        getValueLabel={getValueLabel}
        readOnly={readOnly}
        onPointerLeave={(event) => {
          press(null)
          onPointerLeave?.(event)
        }}
        onPointerUp={(event) => {
          press(null)
          onPointerUp?.(event)
        }}
        onPointerCancel={(event) => {
          press(null)
          onPointerCancel?.(event)
        }}
        style={(state) =>
          ({
            ...(typeof style === 'function' ? style(state) : style),
            '--rating-max': max,
          }) as CSSProperties
        }
        className={cn(
          ratingVariants({ size }),
          !readOnly &&
            'data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-dashed',
          className,
        )}

        render={(rootProps, state) => {
          const children = (
            <>
              {rootProps.children}
              <Fill
                max={max}
                shown={state.highlighted ?? state.value ?? 0}
                pressed={readOnly ? null : pressed}
              />
            </>
          )
          return renderElement('div', { ...rootProps, children }, render, state)
        }}
        {...props}
      >
        {/* Each star, which ui-sdk repeats along the row. A score that can't change is one image: its stars hold no radios, which a screen reader could still reach. */}
        {readOnly ? (
          <span aria-hidden className={cellClassName}>
            <EmptyStar pressing={false} />
          </span>
        ) : (
          <RatingItem />
        )}
      </RatingPrimitive>
    </PressContext>
  )
}

function ratingFill(value: number, max: number) {
  const score = Math.min(max, Math.max(0, value))
  const whole = Math.floor(score)
  const part = Math.round((score - whole) * 1000) / 1000
  const cell = `(100% / ${max})`
  if (part === 0) return `calc(${whole} * ${cell})`
  const star = `min(var(--rating-star), ${cell})`
  return `calc(${whole} * ${cell} + (${cell} - ${star}) / 2 + ${part} * ${star})`
}

export { Rating }
export { ratingFill }
export type { RatingProps }

export default Rating
