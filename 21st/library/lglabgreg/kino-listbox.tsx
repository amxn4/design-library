"use client"

import { Listbox as ListboxPrimitive, ListboxGroup as ListboxGroupPrimitive, ListboxGroupLabel as ListboxGroupLabelPrimitive, ListboxItem as ListboxItemPrimitive, ListboxItemIcon as ListboxItemIconPrimitive, ListboxItemIndicator as ListboxItemIndicatorPrimitive, type ListboxProps, ListboxSeparator as ListboxSeparatorPrimitive } from "@ui-sdk/react/listbox"
import { cva, type VariantProps } from "class-variance-authority"
import { type ComponentProps, createContext, type ReactNode, use, useEffect, useId, useLayoutEffect, useRef, useState, type Ref, type RefCallback, type CSSProperties, Children, cloneElement, Fragment, isValidElement, type RefObject, useCallback, useMemo, type SubmitEvent, useContext } from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { AvatarFallback as AvatarFallbackPrimitive, AvatarImage as AvatarImagePrimitive, Avatar as AvatarPrimitive } from "@ui-sdk/react/avatar"
import { mergeProps, type PartProps, renderElement } from "@ui-sdk/react/primitive"
import { Label as LabelPrimitive } from "@ui-sdk/react/label"
import { Field as FieldPrimitive, FieldDescription as FieldDescriptionPrimitive, FieldError as FieldErrorPrimitive, FieldGroup as FieldGroupPrimitive, FieldLabel as FieldLabelPrimitive, FieldLegend as FieldLegendPrimitive, FieldSet as FieldSetPrimitive } from "@ui-sdk/react/field"
import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator"
import { CheckIcon } from "lucide-react"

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

const badgeVariants = cva(

  "inline-flex h-5 max-w-full min-w-5 shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] border px-[calc(var(--control-padding,0.625rem)*0.6)] text-xs leading-none font-medium whitespace-nowrap tabular-nums transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  {
    variants: {

      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/80',

        secondary: 'border-transparent bg-current/8 [a]:hover:bg-current/14',
        outline: 'border-current/20 [a]:hover:bg-current/8',

        destructive:
          'border-transparent bg-destructive/10 text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20 dark:[a]:hover:bg-destructive/30',

        success:
          'border-transparent bg-[oklch(0.58_0.14_152)]/10 dark:bg-[oklch(0.72_0.16_152)]/10 text-[oklch(0.46_0.11_152)] dark:text-[oklch(0.8_0.13_152)] focus-visible:ring-[oklch(0.58_0.14_152)]/20 dark:focus-visible:ring-[oklch(0.72_0.16_152)]/20 dark:bg-[oklch(0.58_0.14_152)]/20 dark:dark:bg-[oklch(0.72_0.16_152)]/20 dark:focus-visible:ring-[oklch(0.58_0.14_152)]/40 dark:dark:focus-visible:ring-[oklch(0.72_0.16_152)]/40 [a]:hover:bg-success/20 dark:[a]:hover:bg-success/30',
        warning:
          'border-transparent bg-[oklch(0.8_0.15_75)]/10 dark:bg-[oklch(0.8_0.15_75)]/10 text-[oklch(0.54_0.155_45)] dark:text-[oklch(0.86_0.12_80)] focus-visible:ring-[oklch(0.8_0.15_75)]/20 dark:focus-visible:ring-[oklch(0.8_0.15_75)]/20 dark:bg-[oklch(0.8_0.15_75)]/20 dark:dark:bg-[oklch(0.8_0.15_75)]/20 dark:focus-visible:ring-[oklch(0.8_0.15_75)]/40 dark:dark:focus-visible:ring-[oklch(0.8_0.15_75)]/40 [a]:hover:bg-warning/20 dark:[a]:hover:bg-warning/30',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({
  className,
  variant,
  render,
  children,
  ...props
}: Omit<PartProps<'span'>, 'className' | 'children'> & {
  className?: string
  children?: ReactNode
} & VariantProps<typeof badgeVariants>) {
  return renderElement(
    'span',
    mergeProps(
      {
        'data-slot': 'badge',
        'data-variant': variant ?? 'default',
        className: cn(badgeVariants({ variant }), className),
        children: <Label>{children}</Label>,
      },
      props,
    ),
    render,
  )
}

function Label({ children }: { children: ReactNode }) {
  const parts = flattenChildren(children)
  if (parts.length === 0) return children
  if (parts.every((part) => typeof part === 'string' || typeof part === 'number'))
    return <SwapText text={parts.join('')} />
  return <Swap className='[--swap-gap:--spacing(1)]'>{parts}</Swap>
}

export { Badge, badgeVariants }

const labelClassName =
  'flex items-center gap-2 text-sm leading-5 font-medium select-none group-data-disabled/field:opacity-50 peer-disabled:opacity-50 has-disabled:opacity-50'

function LabelKinoLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof LabelPrimitive>, 'className'> & { className?: string }) {
  return <LabelPrimitive className={cn(labelClassName, className)} {...props} />
}

export { LabelKinoLabel, labelClassName }

export function settle<Value>(
  action: (() => Value | Promise<Value>) | undefined,
  finish: (ok: boolean, waited: boolean, reason?: unknown, value?: Value) => void,
) {
  let result: Value | Promise<Value> | undefined
  try {
    result = action?.()
  } catch (error) {
    finish(false, false, error)
    return
  }
  if (result instanceof Promise) {
    result.then(
      (value) => finish(true, true, undefined, value),
      (error: unknown) => finish(false, true, error),
    )
  } else finish(true, false, undefined, result)
}

export function useLatestRequest() {
  const run = useRef(0)
  return useMemo(
    () => ({
      request: <Value extends unknown>(action: () => Value | Promise<Value>) => {
        run.current += 1
        const mine = run.current
        return new Promise<{ ok: boolean; value?: Value } | null>((resolve) => {
          settle(action, (ok, _waited, _reason, value) =>
            resolve(run.current === mine ? { ok, value } : null),
          )
        })
      },

      drop: () => {
        run.current += 1
      },
    }),
    [],
  )
}

type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>

type FormStatus = 'idle' | 'saving' | 'saved' | 'failed'

interface FormSubmission {
  status: FormStatus

  saved: { values: FormValues; count: number } | null

  revision: number

  problem: string | null

  formId: string

  formRef: RefObject<HTMLFormElement | null>

  reset: () => void
}

const FormSubmissionContext = createContext<FormSubmission | null>(null)

function useFormSubmission() {
  return useContext(FormSubmissionContext)
}

type FormErrors = Record<string, string | string[]>

function isFormErrors(value: unknown): value is FormErrors {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0 &&
    Object.values(value).every(
      (message) =>
        typeof message === 'string' ||
        (Array.isArray(message) && message.every((line) => typeof line === 'string')),
    )
  )
}

const FormErrorsContext = createContext<{
  errors: FormErrors | undefined
  clear: (name: string) => void
} | null>(null)

function messageOf(message: FormErrors[string] | undefined): string | null {
  const text = Array.isArray(message) ? message.join(' ') : message
  return text ? text : null
}

function firstProblem(
  errors: FormErrors,
  names: readonly string[],
  cleared: ReadonlySet<string>,
): string | null {
  for (const name of names)
    if (!cleared.has(name) && Object.hasOwn(errors, name)) {
      const message = messageOf(errors[name])
      if (message) return message
    }
  return null
}

function takesMany(form: HTMLFormElement, name: string) {
  const controls = [...form.elements].filter(
    (control) => control.getAttribute('name') === name,
  )
  if (
    controls.some((control) =>
      control.matches('select[multiple], input[multiple], [data-many]'),
    )
  )
    return true
  return controls.filter((control) => !control.matches('input[type=radio]')).length > 1
}

function formValues(form: HTMLFormElement, data = new FormData(form)): FormValues {
  const values: FormValues = {}
  for (const name of new Set(data.keys())) {
    const all = data.getAll(name)
    values[name] = all.length === 1 && !takesMany(form, name) ? all[0] : all
  }
  return values
}

function Form({
  onFormSubmit,
  onSubmit,
  errors,
  id: idProp,
  ref,
  children,
  ...props
}: ComponentProps<'form'> & {

  onFormSubmit?: (values: FormValues, event: SubmitEvent<HTMLFormElement>) => unknown

  errors?: FormErrors
}) {
  const [refused, setRefused] = useState<FormErrors | null>(null)

  const [order, setOrder] = useState<readonly string[]>([])
  const [cleared, setCleared] = useState<ReadonlySet<string>>(() => new Set())
  const [status, setStatus] = useState<FormStatus>('idle')
  const [saved, setSaved] = useState<FormSubmission['saved']>(null)
  const [revision, setRevision] = useState(0)
  const saving = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const ownId = useId()
  const formId = idProp ?? ownId
  const problem = refused ? firstProblem(refused, order, cleared) : null
  const submission = useMemo<FormSubmission>(
    () => ({
      status,
      problem,
      saved,
      revision,
      formId,
      formRef,
      reset: () => {
        setRefused(null)
        setRevision((last) => last + 1)
        setStatus('idle')
      },
    }),
    [status, problem, saved, revision, formId],
  )

  const [given, setGiven] = useState(errors)
  if (errors !== given) {
    setGiven(errors)
    setCleared(new Set())
  }
  const shown = refused ?? errors
  const fieldErrors = useMemo(
    () => ({
      errors: shown
        ? Object.fromEntries(Object.entries(shown).filter(([name]) => !cleared.has(name)))
        : undefined,
      clear: (name: string) =>
        setCleared((last) => (last.has(name) ? last : new Set(last).add(name))),
    }),
    [shown, cleared],
  )

  useEffect(() => {
    if (!refused) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
  }, [refused])

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    onSubmit?.(event)
    if (!onFormSubmit || event.defaultPrevented) return
    event.preventDefault()
    if (saving.current) return
    const values = formValues(event.currentTarget)
    saving.current = true
    setRefused(null)
    setCleared(new Set())
    setStatus('saving')
    settle(
      () => onFormSubmit(values, event),
      (ok, _waited, reason, result) => {
        saving.current = false
        if (ok && isFormErrors(result)) {

          setRefused({ ...result })
          setOrder(
            [...(formRef.current?.elements ?? [])].flatMap(
              (control) => control.getAttribute('name') ?? [],
            ),
          )
          setStatus('idle')
          return
        }
        setStatus(ok ? 'saved' : 'failed')
        if (ok) setSaved((last) => ({ values, count: (last?.count ?? 0) + 1 }))
        // The form shows that it failed; the reason still reaches the console and error tracking.
        else reportError(reason)
      },
    )
  }
  const refs = useMemo(() => mergeRefs(formRef, ref), [ref])

  return (
    <form data-slot='form' id={formId} ref={refs} onSubmit={submit} {...props}>
      <FormSubmissionContext value={submission}>
        <FormErrorsContext value={fieldErrors}>{children}</FormErrorsContext>
      </FormSubmissionContext>
    </form>
  )
}

const RefusedContext = createContext<string | null>(null)

function checkedControl(field: HTMLElement) {
  const own = (control: Element) => control.closest('[data-slot=field]') === field
  return (
    [
      ...field.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        '[data-field-check]',
      ),
    ].find(own) ??
    [
      ...field.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >('input:not([type=hidden]), select, textarea'),
    ].find(own)
  )
}

function sentValues(field: HTMLElement) {
  const own = (control: Element) => control.closest('[data-slot=field]') === field
  const check = [...field.querySelectorAll<HTMLInputElement>('[data-field-check]')].find(
    own,
  )
  if (check) return check.value === '' ? [] : [check.value]
  return [
    ...field.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type=hidden]), select, textarea',
    ),
  ]
    .filter(own)
    .filter(
      (control) =>
        !(control instanceof HTMLInputElement) ||
        (control.type !== 'checkbox' && control.type !== 'radio') ||
        control.checked,
    )
    .map((control) => control.value)
}

function runCheck(
  field: HTMLElement,
  validate: (value: string, values: string[]) => string | null | undefined,
) {
  const control = checkedControl(field)
  if (!control) return
  const values = sentValues(field)
  control.setCustomValidity(
    control.dataset.fieldCheck || (validate(values[0] ?? '', values) ?? ''),
  )

  if (control.getAttribute('aria-invalid') !== 'true')
    control.setAttribute('aria-invalid', 'false')
}

function Field({
  className,
  name,
  invalid,
  validate,
  ref,
  ...props
}: Omit<ComponentProps<typeof FieldPrimitive>, 'className'> & {
  className?: string

  validate?: (value: string, values: string[]) => string | null | undefined
}) {
  const revision = useContext(FormSubmissionContext)?.revision ?? 0
  const formErrors = useContext(FormErrorsContext)
  const given = name ? formErrors?.errors?.[name] : undefined
  const refused = messageOf(given)

  const root = useRef<HTMLDivElement>(null)
  const check = useRef(validate)
  const clear = useRef(() => {})
  useLayoutEffect(() => {
    check.current = validate
    clear.current = () => {
      if (name && refused) formErrors?.clear(name)
    }
    if (root.current && validate) runCheck(root.current, validate)
  })

  useEffect(() => {
    const field = root.current
    if (!field) return undefined
    const onEdit = () => {
      clear.current()
      if (check.current) runCheck(field, check.current)
    }
    field.addEventListener('input', onEdit, true)
    field.addEventListener('change', onEdit, true)
    return () => {
      field.removeEventListener('input', onEdit, true)
      field.removeEventListener('change', onEdit, true)
    }
  }, [revision])
  const refs = useMemo(() => mergeRefs(root, ref), [ref])

  return (
    <RefusedContext value={refused}>
      <FieldPrimitive

        key={revision}
        ref={refs}
        name={name}
        invalid={refused ? true : invalid}
        className={cn(
          "group/field grid min-w-0 grid-cols-1 content-start [grid-template-areas:'label'_'control'_'detail'_'message']",
          className,
        )}
        {...props}
      />
    </RefusedContext>
  )
}

function FieldLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldLabelPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldLabelPrimitive
      className={cn(labelClassName, 'w-fit pb-2 [grid-area:label]', className)}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldDescriptionPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldDescriptionPrimitive
      className={cn(

        'text-muted-foreground self-start pt-1.5 text-xs leading-5 transition-[opacity,translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] [grid-area:message] group-[:not(:has([data-slot=field-error]:not([data-ending-style])))]/field:delay-[calc(var(--motion-exit-duration,400ms)*0.35)] group-has-[[data-slot=field-error]:not([data-ending-style])]/field:pointer-events-none group-has-[[data-slot=field-error]:not([data-ending-style])]/field:opacity-0 group-has-[[data-slot=field-error]:not([data-ending-style])]/field:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] group-has-[[data-slot=field-message][data-measured]]/field:h-0 motion-safe:group-has-[[data-slot=field-error]:not([data-ending-style])]/field:-translate-y-(--field-message-roll,0.5rem)',
        className,
      )}
      {...props}
    />
  )
}

function trackMessageHeight(message: HTMLElement) {
  const field = message.parentElement
  if (!field) return undefined
  const measure = () => {
    const shown =
      message.querySelector<HTMLElement>(
        '[data-slot=field-error]:not([data-ending-style])',
      ) ?? field.querySelector<HTMLElement>(':scope > [data-slot=field-description]')
    message.style.height = `${shown?.scrollHeight ?? 0}px`
  }

  withoutTransition(message, () => {
    measure()
    message.dataset.measured = ''
  })

  const texts = {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['data-ending-style'],
  }
  const watch = () => {
    mutations.disconnect()
    mutations.observe(field, { childList: true })
    mutations.observe(message, texts)
    const description = field.querySelector(':scope > [data-slot=field-description]')
    if (description) mutations.observe(description, texts)
  }
  const mutations = new MutationObserver(() => {
    watch()
    measure()
  })
  watch()
  let width = field.offsetWidth
  const sizes = new ResizeObserver(() => {
    if (field.offsetWidth === width) return
    const laidOut = width > 0
    width = field.offsetWidth

    if (laidOut) measure()
    else withoutTransition(message, measure)
  })
  sizes.observe(field)
  return () => {
    mutations.disconnect()
    sizes.disconnect()
    delete message.dataset.measured
  }
}

const fieldErrorExitClassName =
  'text-destructive pt-1.5 transition-[opacity,translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] not-data-ending-style:delay-[calc(var(--motion-exit-duration,400ms)*0.35)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] motion-safe:data-ending-style:translate-y-(--field-message-roll,0.5rem)'

const fieldErrorClassName = cn(
  fieldErrorExitClassName,
  'group-data-mounted/field-message:starting:opacity-0 motion-safe:group-data-mounted/field-message:starting:translate-y-(--field-message-roll,0.5rem)',
)

function playExit(copy: HTMLElement, done: () => void) {
  const shown = [
    ...(copy.parentElement?.querySelectorAll('[data-slot=field-error]') ?? []),
  ].some(
    (error) =>
      error !== copy &&
      !error.hasAttribute('data-ending-style') &&
      error.textContent === copy.textContent,
  )
  if (shown) return done()

  commitStyles(copy)
  copy.style.removeProperty('opacity')
  copy.style.removeProperty('translate')
  copy.setAttribute('data-ending-style', '')
  if (copy.getAnimations().length === 0) done()
}

type ErrorLook = { text: string; opacity: string; translate: string }

function ShownError({
  ref,
  onLeave,
  ...props
}: ComponentProps<'div'> & { onLeave: (look: ErrorLook) => void }) {
  const own = useRef<HTMLDivElement>(null)
  const leave = useRef(onLeave)
  useLayoutEffect(() => {
    leave.current = onLeave
  })
  useLayoutEffect(() => {
    const element = own.current
    return () => {

      const style = element?.isConnected ? getComputedStyle(element) : null
      leave.current({
        text: element?.textContent ?? '',
        opacity: style?.opacity ?? '1',
        translate: style?.translate ?? 'none',
      })
    }
  }, [])
  const refs = useMemo(() => mergeRefs(own, ref), [ref])
  return <div ref={refs} {...props} />
}

function FieldError({
  className,
  children,
  match,
  ...props
}: Omit<ComponentProps<typeof FieldErrorPrimitive>, 'className'> & {

  className?: string
}) {
  const refused = useContext(RefusedContext)
  const text = refused ?? children

  const given = text != null && text !== false && text !== ''

  const [leaving, setLeaving] = useState<(ErrorLook & { key: number }) | null>(null)
  const leaves = useRef(0)

  const messageRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(
    () => (messageRef.current ? trackMessageHeight(messageRef.current) : undefined),
    [],
  )
  const lineRef = useMemo(() => mergeRefs(messageRef, markMounted), [])
  const leaveRef = useCallback((copy: HTMLDivElement | null) => {
    if (copy) playExit(copy, () => setLeaving(null))
  }, [])

  return (
    <div
      ref={lineRef}
      data-slot='field-message'

      aria-live='polite'
      className={cn(
        'group/field-message grid items-start overflow-hidden text-xs leading-5 transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] [grid-area:message] *:[grid-area:1/1] motion-reduce:transition-none',
        className,
      )}
    >
      {leaving ? (
        <div
          key={leaving.key}
          ref={leaveRef}
          aria-hidden
          data-slot='field-error'
          className={cn(fieldErrorExitClassName, 'pointer-events-none')}
          style={{ opacity: leaving.opacity, translate: leaving.translate }}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget) setLeaving(null)
          }}
        >
          {leaving.text}
        </div>
      ) : null}
      <FieldErrorPrimitive
        match={match ?? (given ? true : undefined)}
        className={fieldErrorClassName}
        render={(errorProps) => (
          <ShownError
            {...errorProps}
            onLeave={(look) => {

              if (!look.text || Number(look.opacity) < 0.05) return
              if (!messageRef.current?.isConnected) return
              leaves.current += 1
              setLeaving({ ...look, key: leaves.current })
            }}
          />
        )}
        {...props}

        {...(given ? { children: text } : {})}
      />
    </div>
  )
}

function FieldSet({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldSetPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldSetPrimitive
      className={cn(
        'm-0 flex min-w-0 flex-col gap-[var(--surface-gap,1rem)] border-0 p-0',
        className,
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldLegendPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldLegendPrimitive
      className={cn(
        'mb-1 text-base leading-6 font-medium data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

function FieldGroup({
  className,
  ...props
}: Omit<ComponentProps<typeof FieldGroupPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <FieldGroupPrimitive
      className={cn('flex min-w-0 flex-col gap-[var(--surface-gap,1rem)]', className)}
      {...props}
    />
  )
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, Form, useFormSubmission }
export { firstProblem, formValues, isFormErrors }
export type { FormErrors, FormStatus, FormSubmission, FormValues }

const separatorVariants = cva('bg-border forced-colors:bg-[CanvasText] shrink-0', {
  variants: {
    orientation: {
      horizontal: 'h-px w-full',

      vertical: 'w-px self-stretch',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
})

function Separator({
  className,
  orientation = 'horizontal',
  ...props
}: Omit<ComponentProps<typeof SeparatorPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <SeparatorPrimitive
      orientation={orientation}
      className={cn(separatorVariants({ orientation }), className)}
      {...props}
    />
  )
}

export { Separator, separatorVariants }

function MenuHighlight({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      data-slot='menu-highlight'
      className={cn(
        highlightClassName,
        'bg-accent data-[variant=destructive]:bg-destructive/10 dark:data-[variant=destructive]:bg-destructive/20 forced-colors:bg-[Highlight]! forced-colors:forced-color-adjust-none',
        className,
      )}
      {...props}
    />
  )
}

const menuGutterClassName =
  '[--menu-gutter:0px] has-[>[data-menu-row]>[data-menu-indicator]:last-child,>[data-menu-row]>[data-menu-indicator]+:not(svg,[data-menu-icon]),>*>[data-menu-row]>[data-menu-indicator]:last-child,>*>[data-menu-row]>[data-menu-indicator]+:not(svg,[data-menu-icon]),>*>*>[data-menu-row]>[data-menu-indicator]:last-child,>*>*>[data-menu-row]>[data-menu-indicator]+:not(svg,[data-menu-icon])]:[--menu-gutter:1.5rem]'

const menuInset =
  'not-has-[>:is(svg,[data-menu-icon]):not([data-menu-chevron])]:ps-[calc(var(--control-padding,0.625rem)+var(--menu-gutter,0px))]'

const menuRowVariants = cva(

  "relative flex min-h-[var(--control-height-sm,2rem)] cursor-default items-center gap-2 has-[>[data-row-picture]]:gap-3 rounded-[var(--item-radius,max(0px,_calc(var(--radius-md)_-_2px)))] px-[var(--control-padding,0.625rem)] py-1 text-start text-sm [overflow-wrap:anywhere] select-none focus:outline-hidden data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:**:text-[HighlightText]",
  {
    variants: {
      variant: {
        default:
          '[&>:is(svg,[data-menu-icon])]:text-muted-foreground data-highlighted:text-accent-foreground',

        destructive:
          'text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] [&>:is(svg,[data-menu-icon])]:text-current [&_[data-menu-shortcut]]:text-current',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const menuIndicatorClassName =
  'grid place-items-center transition-[opacity,scale] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:scale-100 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100'

const listIndicatorClassName =
  'grid place-items-center opacity-0 transition-[opacity,scale] duration-[var(--motion-exit-duration,400ms)] ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-safe:scale-95 [&:is([data-selected],[data-checked])]:opacity-100 [&:is([data-selected],[data-checked])]:duration-[var(--motion-enter-duration,500ms)] [&:is([data-selected],[data-checked])]:ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] motion-safe:[&:is([data-selected],[data-checked])]:scale-100'

const menuIndicatorSlot =
  'grid h-lh w-4 shrink-0 place-items-center group-has-[>:is(svg,[data-menu-icon])]/menu-row:order-last group-has-[>:is(svg,[data-menu-icon])]/menu-row:ms-auto'

function MenuTick() {
  return (
    <CheckIcon
      aria-hidden
      className='text-foreground forced-colors:text-current'
    />
  )
}

const menuPickedRowClassName = cn(
  tintedRowTextClassName,
  sunkColorClassName,
  'aria-checked:bg-(--sunk) aria-[current=true]:bg-(--sunk)',
  'aria-checked:font-medium aria-[current=true]:font-medium aria-checked:[&_.text-muted-foreground]:font-normal aria-[current=true]:[&_.text-muted-foreground]:font-normal',
  'forced-colors:aria-checked:outline-1 forced-colors:aria-checked:-outline-offset-1 forced-colors:aria-checked:outline-[CanvasText] forced-colors:aria-[current=true]:outline-1 forced-colors:aria-[current=true]:-outline-offset-1 forced-colors:aria-[current=true]:outline-[CanvasText]',
  'transition-[background-color] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
)

const menuLabelInset =
  'px-[var(--control-padding,0.625rem)] ps-[calc(var(--control-padding,0.625rem)+var(--menu-gutter,0px))]'

const menuLabelClassName = cn(
  'text-muted-foreground pt-2 pb-1 text-xs font-medium',
  menuLabelInset,
)

const menuNoticeClassName =
  'text-muted-foreground flex items-center justify-center gap-2 px-[var(--control-padding,0.625rem)] text-center text-sm [overflow-wrap:anywhere] not-empty:min-h-20 not-empty:flex-1 not-empty:py-4'

const menuSeparatorClassName = cn(separatorVariants(), '-mx-1 my-1 w-auto')

const rowAsideClassName =
  'text-muted-foreground in-data-highlighted:text-accent-foreground/80 forced-colors:in-data-highlighted:text-[HighlightText]'

const menuShortcutClassName = cn(
  rowAsideClassName,
  'ms-auto shrink-0 ps-4 text-xs whitespace-nowrap tabular-nums',
)

function RowShortcut({ className, children, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-menu-shortcut=''
      className={cn(menuShortcutClassName, className)}
      {...props}
    >
      {/* Keys read left to right in a right-to-left list too. */}
      <span dir='ltr'>{children}</span>
    </span>
  )
}

const rowPictureFrameClassName =
  "bg-muted relative shrink-0 overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-foreground/10 after:ring-inset after:content-['']"

function RowPicture({ className, alt = '', ...props }: ComponentProps<'img'>) {
  return (
    <span
      data-row-picture=''
      className={cn(
        rowPictureFrameClassName,

        'aspect-4/5 h-11 rounded-[max(0px,calc(var(--item-radius,max(0px,_calc(var(--radius-md)_-_2px)))-0.25rem))]',
        className,
      )}
    >
      {/* oxlint-disable-next-line next/no-img-element -- a registry part works in any React project, not only Next.js. */}
      <img
        alt={alt}
        loading='lazy'
        decoding='async'
        draggable={false}
        className='size-full object-cover'
        {...props}
      />
    </span>
  )
}

function RowLines({
  description,
  children,
}: {
  description?: ReactNode
  children: ReactNode
}) {
  if (description === undefined) return children
  return (
    <span data-row-lines='' className='flex min-w-0 flex-col'>
      {/* Joins the description to the text in the row's name. */}
      {children} <span className={cn(rowAsideClassName, 'text-xs')}>{description}</span>
    </span>
  )
}

export { MenuHighlight, MenuTick, RowLines, RowPicture, RowShortcut, rowAsideClassName, rowPictureFrameClassName, listIndicatorClassName, menuIndicatorClassName, menuIndicatorSlot, menuInset, menuGutterClassName, menuLabelClassName, menuNoticeClassName, menuPickedRowClassName, menuRowVariants, menuSeparatorClassName, menuShortcutClassName }

const EmptyContext = createContext<{
  slot: HTMLElement | null
  empty: boolean
}>({
  slot: null,
  empty: false,
})

const optionSelector = '[role=option]'

const VariantContext = createContext<'default' | 'slots'>('default')

const listboxVariants = cva(
  'relative flex min-w-0 flex-col overflow-hidden text-sm has-[[role=listbox][data-disabled]]:opacity-50',
  {
    variants: {
      variant: {

        default:
          'rounded-[var(--list-radius,var(--radius-lg))] border border-input bg-transparent shadow-xs transition-[border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] has-focus-visible:border-ring has-aria-invalid:border-destructive dark:bg-input/30 dark:has-aria-invalid:border-destructive/70 forced-colors:has-aria-invalid:outline-2 forced-colors:has-aria-invalid:outline-offset-1 forced-colors:has-aria-invalid:outline-dashed',
        slots: '',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const listVariants = cva(
  'group/menu flex min-w-0 flex-col focus-visible:outline-hidden',
  {
    variants: {
      variant: {

        default: cn('p-1', menuGutterClassName),

        slots: 'relative',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const listItemVariants = cva('', {
  variants: {
    variant: {
      default: cn(
        'group/menu-row transition-[color,background-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] forced-colors:[&[data-selected]]:focus-visible:outline-[CanvasText]',
        pickedRowClassName,
        '[&[data-selected]:has(+[data-selected])]:rounded-b-none [[data-selected]+&[data-selected]]:rounded-t-none',
        tintedRowTextClassName,
      ),

      slots:
        'transition-[color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] my-px h-[calc(var(--control-height,2.25rem)-2px)] min-h-0 justify-center rounded-[var(--control-radius-capped,var(--radius-md))] py-0 tabular-nums data-disabled:opacity-100 focus-visible:z-20 focus-visible:data-[selected]:text-primary-foreground focus-visible:data-band-start:text-primary-foreground data-taken:text-muted-foreground data-taken:line-through data-outside:text-foreground/30 forced-colors:data-outside:text-[GrayText]',
    },
  },
  defaultVariants: { variant: 'default' },
})

function Listbox<Value = string, Multiple extends boolean | undefined = false>({
  className,
  children,
  activation = 'manual',
  variant = 'default',
  ...props
}: ListboxProps<Value, Multiple> & {
  className?: string
  children?: ReactNode

  variant?: 'default' | 'slots'
}) {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null)
  const [empty, setEmpty] = useState(false)
  const emptyId = useId()
  const areaRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const list = contentRef.current?.querySelector('[role=listbox]')
    if (!list) return
    const count = () => setEmpty(!list.querySelector(optionSelector))
    count()
    const rows = new MutationObserver(count)
    rows.observe(list, { subtree: true, childList: true })
    return () => rows.disconnect()
  }, [])

  useEffect(() => {
    const area = areaRef.current
    const content = contentRef.current
    const layer = layerRef.current
    if (!area || !content || !layer) return

    const stopHeight = followHeight(area, content)
    const stopHighlight = followPointer(area, layer, {
      itemOf: itemMatching(area, optionSelector),
      focus: true,
    })
    return () => {
      stopHighlight()
      stopHeight()
    }
  }, [])

  return (
    <div
      data-listbox-box=''

      className={cn(listboxVariants({ variant }), className)}
    >
      <div className='scrollbar-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain'>
        <div
          ref={areaRef}
          className='group/listbox relative isolate overflow-clip transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none'
        >
          <div ref={contentRef}>
            <ListboxPrimitive<Value, Multiple>
              activation={activation}
              aria-describedby={empty ? emptyId : undefined}
              className={listVariants({ variant })}
              {...(props as ListboxProps<Value, Multiple>)}
            >
              <VariantContext value={variant}>
                <EmptyContext value={{ slot, empty }}>{children}</EmptyContext>
              </VariantContext>
            </ListboxPrimitive>
            {/* Mounted from the start, so what it says when the list empties is heard. */}
            <div
              ref={setSlot}
              id={emptyId}
              role='status'
              data-listbox-notice=''
              className={menuNoticeClassName}
            />
          </div>
          <span
            ref={layerRef}
            aria-hidden
            data-listbox-highlight=''
            className={rowHighlightClassName}
          />
        </div>
      </div>
    </div>
  )
}

function ListboxItem<Value = string>({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof ListboxItemPrimitive<Value>>, 'className' | 'children'> & {
  className?: string
  children?: ReactNode
}) {
  const variant = use(VariantContext)
  return (
    <ListboxItemPrimitive<Value>
      data-menu-row=''
      className={cn(
        menuRowVariants(),

        'focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:ring-inset focus-visible:outline-hidden',
        listItemVariants({ variant }),
        className,
      )}
      {...props}
    >
      {/* Picked shows by more than its tint: the Select's tick, in a slot kept for it. */}
      {variant === 'default' && (
        <span data-menu-indicator='' className={menuIndicatorSlot}>
          <ListboxItemIndicatorPrimitive keepMounted className={listIndicatorClassName}>
            <MenuTick />
          </ListboxItemIndicatorPrimitive>
        </span>
      )}
      {children}
    </ListboxItemPrimitive>
  )
}

function ListboxItemIcon({
  className,
  ...props
}: Omit<ComponentProps<typeof ListboxItemIconPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <ListboxItemIconPrimitive
      className={cn(
        "flex shrink-0 items-center [&_svg:not([class*='text-'])]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function ListboxGroup({
  className,
  ...props
}: Omit<ComponentProps<typeof ListboxGroupPrimitive>, 'className'> & {
  className?: string
}) {
  return <ListboxGroupPrimitive className={cn('flex flex-col', className)} {...props} />
}

function ListboxGroupLabel({
  className,
  ...props
}: Omit<ComponentProps<typeof ListboxGroupLabelPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <ListboxGroupLabelPrimitive
      className={cn(menuLabelClassName, className)}
      {...props}
    />
  )
}

function ListboxSeparator({
  className,
  ...props
}: Omit<ComponentProps<typeof ListboxSeparatorPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <ListboxSeparatorPrimitive
      className={cn(menuSeparatorClassName, className)}
      {...props}
    />
  )
}

function ListboxEmpty({ className, ...props }: ComponentProps<'span'>) {
  const { slot, empty } = use(EmptyContext)

  if (!slot) {
    return (
      <span
        role='none'
        data-listbox-empty=''
        className={cn(
          menuNoticeClassName,
          'hidden group-[:not(:has([role=option]))]/menu:flex',
          className,
        )}
        {...props}
      />
    )
  }
  if (!empty) return null
  return createPortal(
    <span data-listbox-empty='' className={className} {...props} />,
    slot,
  )
}

export { Listbox, ListboxEmpty, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIcon, ListboxSeparator }

export default Listbox
