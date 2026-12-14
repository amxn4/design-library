"use client"

import { CheckIcon, XIcon, CircleCheckIcon, CircleAlertIcon, TriangleAlertIcon, InfoIcon, OctagonXIcon } from "lucide-react"
import { type ComponentProps, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode, useCallback, useEffect, useId, useRef, useState, type Ref, type RefCallback, type RefObject, useLayoutEffect, Children, cloneElement, createContext, Fragment, isValidElement, use, useMemo, useSyncExternalStore, type CSSProperties, type ComponentType, type MouseEventHandler, type ReactElement } from "react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { mergeProps, type PartProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { prepareAnnouncements, announce as say, ariaKeyshortcuts, isComposing, type ChangeDetails } from "@ui-sdk/core"
import { shortcuts } from "@ui-sdk/core/shortcuts"
import { createTooltipController, Tooltip as TooltipPrimitive, TooltipContent as TooltipContentPrimitive, type TooltipController, TooltipShortcut as TooltipShortcutPrimitive, TooltipTrigger as TooltipTriggerPrimitive } from "@ui-sdk/react/tooltip"

export const gripClassName =
  'bg-muted-foreground/30 group-hover/grip:bg-muted-foreground/50 block shrink-0 rounded-full transition-[background-color,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-[background-color] motion-reduce:ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] forced-colors:bg-[CanvasText]!'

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

if (typeof document !== 'undefined') prepareAnnouncements(document)

let waiting: string[] | null = null

function announce(text: string) {
  if (!text) return
  if (waiting) {
    waiting.push(text)
    return
  }
  const said = (waiting = [text])
  queueMicrotask(() => {
    waiting = null
    say(joinSaid(said))
  })
}

function joinSaid(said: readonly string[]) {
  return [...new Set(said)].reduce((message, next) =>
    /[.!?…]$/.test(message) ? `${message} ${next}` : `${message}. ${next}`,
  )
}

export { announce, joinSaid }

const noChange = () => () => {}

export function useClientValue<T>(read: () => T, onServer: T): T {
  return useSyncExternalStore(noChange, read, () => onServer)
}

export type KeyName = string

const ALIASES: Record<string, KeyName> = {
  '⌘': 'Meta',
  cmd: 'Meta',
  command: 'Meta',
  meta: 'Meta',
  '⌃': 'Control',
  ctrl: 'Control',
  control: 'Control',
  '⌥': 'Alt',
  alt: 'Alt',
  opt: 'Alt',
  option: 'Alt',
  '⇧': 'Shift',
  shift: 'Shift',
  mod: 'Mod',
  '↵': 'Enter',
  '⏎': 'Enter',
  enter: 'Enter',
  return: 'Enter',
  '⎋': 'Escape',
  esc: 'Escape',
  escape: 'Escape',
  '⌫': 'Backspace',
  backspace: 'Backspace',
  '⌦': 'Delete',
  del: 'Delete',
  delete: 'Delete',
  '⇥': 'Tab',
  tab: 'Tab',
  '↑': 'ArrowUp',
  up: 'ArrowUp',
  arrowup: 'ArrowUp',
  '↓': 'ArrowDown',
  down: 'ArrowDown',
  arrowdown: 'ArrowDown',
  '←': 'ArrowLeft',
  left: 'ArrowLeft',
  arrowleft: 'ArrowLeft',
  '→': 'ArrowRight',
  right: 'ArrowRight',
  arrowright: 'ArrowRight',
  '␣': ' ',
  space: ' ',
  pgup: 'PageUp',
  pageup: 'PageUp',
  'page up': 'PageUp',
  pgdn: 'PageDown',
  pagedown: 'PageDown',
  'page down': 'PageDown',
  home: 'Home',
  end: 'End',
}

export function keyFromLabel(label: string): KeyName {
  const trimmed = label.trim()
  const alias = ALIASES[trimmed.toLowerCase()]
  if (alias) return alias
  if (/^f\d{1,2}$/i.test(trimmed)) return trimmed.toUpperCase()
  return trimmed.length === 1 ? trimmed.toLowerCase() : trimmed
}

export function resolveKey(key: KeyName, apple: boolean): KeyName {
  if (key === 'Mod') return apple ? 'Meta' : 'Control'
  return key
}

export function keyLabel(key: KeyName, apple: boolean): string {
  const resolved = resolveKey(key, apple)
  const labels: Record<string, [mac: string, other: string]> = {
    Meta: ['⌘', 'Win'],
    Control: ['⌃', 'Ctrl'],
    Alt: ['⌥', 'Alt'],
    Shift: ['⇧', 'Shift'],
    Enter: ['↵', 'Enter'],
    Escape: ['Esc', 'Esc'],
    Backspace: ['⌫', 'Backspace'],
    Delete: ['⌦', 'Del'],
    Tab: ['⇥', 'Tab'],
    ArrowUp: ['↑', '↑'],
    ArrowDown: ['↓', '↓'],
    ArrowLeft: ['←', '←'],
    ArrowRight: ['→', '→'],
    ' ': ['Space', 'Space'],
    PageUp: ['Page Up', 'Page Up'],
    PageDown: ['Page Down', 'Page Down'],
  }
  const label = labels[resolved]
  if (label) return label[apple ? 0 : 1]
  return resolved.length === 1 ? resolved.toUpperCase() : resolved
}

export function keyWord(key: KeyName, apple: boolean): string {
  const resolved = resolveKey(key, apple)
  const words: Record<string, string> = {
    Meta: apple ? 'Command' : 'Windows',
    Control: 'Control',
    Alt: apple ? 'Option' : 'Alt',
    Shift: 'Shift',
    Enter: apple ? 'Return' : 'Enter',
    Escape: 'Escape',
    Backspace: apple ? 'Delete' : 'Backspace',
    Delete: 'Forward delete',
    Tab: 'Tab',
    ArrowUp: 'Up arrow',
    ArrowDown: 'Down arrow',
    ArrowLeft: 'Left arrow',
    ArrowRight: 'Right arrow',
    ' ': 'Space',
    PageUp: 'Page up',
    PageDown: 'Page down',
    '/': 'Slash',
    '\\': 'Backslash',
    '?': 'Question mark',
    ',': 'Comma',
    '.': 'Period',
    '+': 'Plus',
    '-': 'Minus',
    '[': 'Left bracket',
    ']': 'Right bracket',
  }
  return words[resolved] ?? (resolved.length === 1 ? resolved.toUpperCase() : resolved)
}

export function spokenLabel(label: string): string | undefined {
  if (/^[\p{L}\p{N} ]+$/u.test(label)) return undefined
  return keyWord(keyFromLabel(label), true)
}

const NAMED = new Set([
  'Meta',
  'Control',
  'Alt',
  'Shift',
  'Enter',
  'Escape',
  'Backspace',
  'Delete',
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
])

export function eventKeys({ key, code }: Pick<KeyboardEvent, 'key' | 'code'>): KeyName[] {
  if (NAMED.has(key) || /^F\d{1,2}$/.test(key)) return [key]
  const names = new Set<KeyName>()
  if (key.length === 1) names.add(key.toLowerCase())
  const letter = /^Key([A-Z])$/.exec(code)
  if (letter) names.add(letter[1].toLowerCase())
  const digit = /^Digit(\d)$/.exec(code)
  if (digit) names.add(digit[1])
  return [...names]
}

const MODIFIERS = new Set(['Meta', 'Control', 'Alt', 'Shift'])

export function onlyTypes(
  {
    key,
    ctrlKey,
    metaKey,
    altKey,
  }: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>,
  inField: boolean,
) {

  return (
    inField &&
    !MODIFIERS.has(key) &&
    !ctrlKey &&
    !metaKey &&
    (!altKey || key.length === 1 || key === 'Dead')
  )
}

export function useShortcut(
  keys: string | null | undefined,
  onPress: (event: KeyboardEvent) => void,
  layer?: Element | null,
  when?: () => boolean,
) {
  const press = useRef(onPress)
  const holds = useRef(when)
  useEffect(() => {
    press.current = onPress
    holds.current = when
  })
  useEffect(() => {
    if (!keys) return undefined
    return shortcuts.register(keys, (event) => press.current(event), {
      layer: layer ?? undefined,
      when: () => holds.current?.() ?? true,
    })
  }, [keys, layer])
}

export function useAriaKeyshortcuts(
  keys: string | null | undefined,
): RefCallback<Element> {
  return useCallback(
    (element: Element | null) => {
      if (!element || !keys) return undefined
      element.setAttribute('aria-keyshortcuts', ariaKeyshortcuts(keys))
      return () => element.removeAttribute('aria-keyshortcuts')
    },
    [keys],
  )
}

export type EscapeEvent = Pick<
  KeyboardEvent,
  'key' | 'defaultPrevented' | 'preventDefault' | 'stopPropagation'
> & {
  nativeEvent: Pick<Event, 'stopImmediatePropagation'> & {
    isComposing?: boolean
    keyCode?: number
  }
}

export function takeEscape(event: EscapeEvent, mine: boolean): boolean {
  if (event.key !== 'Escape' || event.defaultPrevented || isComposing(event) || !mine)
    return false
  event.preventDefault()
  event.stopPropagation()
  event.nativeEvent.stopImmediatePropagation()
  return true
}

export function shortcutKeys(keys: string): KeyName[] {
  return keys.split('+').map(keyFromLabel)
}

function inField(target: EventTarget | null) {
  return (
    target instanceof Element &&
    target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    ) !== null
  )
}

const held = new Map<KeyName, Set<string>>()
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

function release() {
  if (held.size === 0) return
  held.clear()
  notify()
}

function onKeyDown(event: KeyboardEvent) {
  if (event.repeat || onlyTypes(event, inField(event.target))) return
  for (const name of eventKeys(event)) {
    const codes = held.get(name) ?? new Set()
    codes.add(event.code)
    held.set(name, codes)
  }
  notify()
}

function onKeyUp(event: KeyboardEvent) {

  if (event.key === 'Meta') return release()
  let changed = false
  for (const [name, codes] of held) {
    if (!codes.delete(event.code)) continue
    changed = true
    if (codes.size === 0) held.delete(name)
  }
  if (changed) notify()
}

function onVisibility() {
  if (document.hidden) release()
}

export function subscribeToHeldKeys(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', onVisibility)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    window.removeEventListener('keydown', onKeyDown, true)
    window.removeEventListener('keyup', onKeyUp, true)
    window.removeEventListener('blur', release)
    document.removeEventListener('visibilitychange', onVisibility)
    held.clear()
  }
}

export function isHeld(key: KeyName) {
  return held.has(key)
}

export function isApplePlatform(platform: string) {
  return /mac|iphone|ipad|ipod/i.test(platform)
}

const MODIFIER_ORDER = {
  apple: ['Control', 'Alt', 'Shift', 'Meta'],
  other: ['Meta', 'Control', 'Alt', 'Shift'],
} as const

export function orderKeys<T>(keys: { key: KeyName; item: T }[], apple: boolean): T[] {
  const order: readonly string[] = MODIFIER_ORDER[apple ? 'apple' : 'other']
  const rank = (key: KeyName) => {
    const index = order.indexOf(resolveKey(key, apple))
    return index === -1 ? order.length : index
  }
  return keys
    .map((entry, index) => ({ ...entry, index }))
    .sort((a, b) => rank(a.key) - rank(b.key) || a.index - b.index)
    .map(({ item }) => item)
}

function readPlatform() {
  const agent = navigator as Navigator & {
    userAgentData?: { platform?: string }
  }
  return isApplePlatform(agent.userAgentData?.platform ?? navigator.platform)
}

export function useApplePlatform() {
  return useClientValue(readPlatform, false)
}

export interface KbdKeyProps {

  name?: KeyName
  children?: ReactNode
}

export function useKbdKey({ name, children }: KbdKeyProps) {
  const apple = useApplePlatform()
  const text = typeof children === 'string' ? children : undefined
  const key = resolveKey(name ?? (text === undefined ? '' : keyFromLabel(text)), apple)
  const held = useSyncExternalStore(
    subscribeToHeldKeys,
    () => key !== '' && isHeld(key),
    () => false,
  )

  const drawn =
    children === undefined || MODIFIERS.has(key) ? keyLabel(key, apple) : children
  const spoken =
    typeof drawn === 'string' ? spokenLabel(drawn) : key ? keyWord(key, apple) : undefined
  const label = spoken ? (
    <>
      <span aria-hidden className='inline-flex items-center'>
        {drawn}
      </span>
      <span className='sr-only'>{spoken}</span>
    </>
  ) : (
    drawn
  )
  return { key, held, apple, label }
}

export function useOrderedKeys(children: ReactNode) {
  const apple = useApplePlatform()
  const keys = Children.toArray(children).map((item) => {
    if (!isValidElement<KbdKeyProps>(item)) return { key: '', item }
    const { name, children: label } = item.props
    return {
      key: name ?? (typeof label === 'string' ? keyFromLabel(label) : ''),
      item,
    }
  })
  return { apple, keys: orderKeys(keys, apple) }
}

function Kbd({
  className,
  name,
  children,
  ...props
}: Omit<ComponentProps<'kbd'>, 'children'> & KbdKeyProps) {
  const { held, label } = useKbdKey({ name, children })
  return (
    <kbd
      data-slot='kbd'
      data-held={held ? '' : undefined}
      className={cn(

        'relative inline-flex h-[1.75em] min-w-[1.75em] shrink-0 items-center justify-center gap-[0.25em] rounded-[min(calc(var(--control-radius-xs,min(var(--radius-md),_8px))/2),0.875em)] border border-current/20 px-[0.45em] align-middle font-sans text-[length:max(0.6875rem,0.8em)] leading-none font-medium whitespace-nowrap tabular-nums shadow-[0_1px_0_0_color-mix(in_oklab,currentColor_25%,transparent)] select-none',

        'transition-[box-shadow,translate] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-held:translate-y-(--kbd-sink,1px) data-held:shadow-none data-held:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-reduce:data-held:translate-y-0',
        'forced-colors:border-[CanvasText] forced-colors:data-held:bg-[Highlight] forced-colors:data-held:text-[HighlightText] forced-colors:data-held:forced-color-adjust-none',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-[1.1em]',
        className,
      )}
      {...props}
    >
      {label}
    </kbd>
  )
}

function KbdGroup({
  keys: shortcut,
  className,
  children,
  ...props
}: ComponentProps<'kbd'> & {

  keys?: string
}) {
  const { keys } = useOrderedKeys(
    children ??
      (shortcut
        ? shortcutKeys(shortcut).map((key) => <Kbd key={key} name={key} />)
        : null),
  )
  return (
    <kbd
      data-slot='kbd-group'
      className={cn('inline-flex items-center align-middle', className)}
      {...props}
    >
      {/* Keys read left to right in any language; `dir` on the kbd would flip its margin. */}
      <span dir='ltr' className='inline-flex items-center gap-[0.2em]'>
        {keys}
      </span>
    </kbd>
  )
}

export { Kbd, KbdGroup }

export const HOVER_DELAY = 200

export const POPUP_COLLISION_PADDING = 8

export type PopupPresentation = 'popover' | 'sheet' | 'auto'

export function popupPresentation<P extends PopupPresentation>(
  presentation: P,
  reduced: boolean,
): P | 'popover' {
  return presentation === 'auto' && reduced ? 'popover' : presentation
}

export function usePopupPresentation<P extends PopupPresentation>(presentation: P) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null)
  return [usePopupPresentationAt(presentation, trigger), setTrigger] as const
}

export function usePopupPresentationAt<P extends PopupPresentation>(
  presentation: P,
  element: HTMLElement | null,
) {
  const reduced = useSyncExternalStore(
    watchReducedMotion,
    () => reducesMotion(element),
    () => false,
  )
  return popupPresentation(presentation, reduced)
}

export type PhysicalSide = 'top' | 'bottom' | 'left' | 'right'

export type PopupSide = PhysicalSide | 'inline-start' | 'inline-end'
export type ReadingDirection = 'ltr' | 'rtl'

export function physicalSide(
  side: PopupSide | undefined,
  direction: ReadingDirection,
): PhysicalSide {
  if (side === 'inline-end') return direction === 'rtl' ? 'left' : 'right'
  if (side === 'inline-start') return direction === 'rtl' ? 'right' : 'left'
  return side ?? 'top'
}

export interface ScreenBox {
  left: number
  top: number
  width: number
  height: number
}

export function anchorStrip(
  side: PhysicalSide,
  box: ScreenBox,
  anchor: number,
  anchorLength: number,
): ScreenBox {
  if (side === 'top' || side === 'bottom') {
    const left = Math.max(box.left, box.left + anchor - anchorLength / 2)
    const right = Math.min(box.left + box.width, box.left + anchor + anchorLength / 2)
    const top = side === 'bottom' ? box.top : box.top + box.height
    return { left, top, width: Math.max(0, right - left), height: 0 }
  }
  const top = Math.max(box.top, box.top + anchor - anchorLength / 2)
  const bottom = Math.min(box.top + box.height, box.top + anchor + anchorLength / 2)
  const left = side === 'right' ? box.left : box.left + box.width
  return { left, top, width: 0, height: Math.max(0, bottom - top) }
}

const ANCHOR = 'var(--arrow-offset, 50%)'

export function popupGrowInset(side: PhysicalSide): string {
  if (side === 'top' || side === 'bottom') {
    const left = `max(0px, calc(${ANCHOR} - var(--anchor-width) / 2))`
    const right = `max(0px, calc(100% - ${ANCHOR} - var(--anchor-width) / 2))`
    return side === 'bottom' ? `0px ${right} 100% ${left}` : `100% ${right} 0px ${left}`
  }
  const top = `max(0px, calc(${ANCHOR} - var(--anchor-height) / 2))`
  const bottom = `max(0px, calc(100% - ${ANCHOR} - var(--anchor-height) / 2))`
  return side === 'right' ? `${top} 100% ${bottom} 0px` : `${top} 0px ${bottom} 100%`
}

export function popupGrowFrom(side: PhysicalSide): string {
  return `inset(${popupGrowInset(side)} round var(--control-radius-capped,var(--radius-md)))`
}

export const popupSurfaceClassName =
  'bg-popover text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-hidden forced-colors:outline forced-colors:outline-solid'

export const popupPlacedClassName =
  '[--field-text:initial] [--field-leading:initial] [--field-aside-text:initial] [--field-aside-leading:initial] group/popup isolate overflow-visible bg-transparent text-inherit outline-hidden [--popup-available-height:var(--available-height)] [--popup-available-width:var(--available-width)] data-[side=bottom]:[--popup-grow-from:inset(0px_max(0px,calc(100%_-_var(--arrow-offset,50%)_-_var(--anchor-width)_/_2))_100%_max(0px,calc(var(--arrow-offset,50%)_-_var(--anchor-width)_/_2))_round_var(--control-radius-capped,var(--radius-md)))] data-[side=top]:[--popup-grow-from:inset(100%_max(0px,calc(100%_-_var(--arrow-offset,50%)_-_var(--anchor-width)_/_2))_0px_max(0px,calc(var(--arrow-offset,50%)_-_var(--anchor-width)_/_2))_round_var(--control-radius-capped,var(--radius-md)))] data-[side=right]:[--popup-grow-from:inset(max(0px,calc(var(--arrow-offset,50%)_-_var(--anchor-height)_/_2))_100%_max(0px,calc(100%_-_var(--arrow-offset,50%)_-_var(--anchor-height)_/_2))_0px_round_var(--control-radius-capped,var(--radius-md)))] data-[side=left]:[--popup-grow-from:inset(max(0px,calc(var(--arrow-offset,50%)_-_var(--anchor-height)_/_2))_0px_max(0px,calc(100%_-_var(--arrow-offset,50%)_-_var(--anchor-height)_/_2))_100%_round_var(--control-radius-capped,var(--radius-md)))]'

export const popupGrowBoxClassName =
  '[--popup-grow-to:inset(-2rem_round_calc(var(--surface-radius,var(--radius-xl))+2rem))] [clip-path:var(--popup-grow-to)] transition-[clip-path,opacity] duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] group-data-starting-style/popup:[clip-path:var(--popup-grow-from)] group-data-ending-style/popup:opacity-0 group-data-ending-style/popup:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] group-data-ending-style/popup:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-opacity motion-reduce:group-data-starting-style/popup:opacity-0 motion-reduce:group-data-starting-style/popup:[clip-path:var(--popup-grow-to)]'

export const popupGrowClassName =
  '[--popup-grow-to:inset(-2rem_round_calc(var(--surface-radius,var(--radius-xl))+2rem))] [clip-path:var(--popup-grow-to)] transition-[clip-path,opacity] duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] data-starting-style:[clip-path:var(--popup-grow-from)] data-ending-style:[clip-path:var(--popup-grow-from)] data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-opacity motion-reduce:data-starting-style:opacity-0 motion-reduce:data-starting-style:[clip-path:var(--popup-grow-to)] motion-reduce:data-ending-style:opacity-0 motion-reduce:data-ending-style:[clip-path:var(--popup-grow-to)]'

export const popupGrowContentClassName =
  'transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] group-data-open/popup:delay-[calc(var(--motion-morph-duration,700ms)*0.15)] group-data-starting-style/popup:opacity-0 group-data-ending-style/popup:opacity-0 group-data-ending-style/popup:duration-[calc(var(--motion-exit-duration,400ms)*0.4)]'

export const popupPlacedContentClassName =
  'transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] group-data-open/popup:delay-[calc(var(--motion-morph-duration,700ms)*0.15)] group-data-starting-style/popup:opacity-0'

export function usePopupClose(popup: HTMLElement | null) {
  const [settled, setSettled] = useState(false)
  useEffect(() => (popup ? watchPopupClose(popup, setSettled) : undefined), [popup])
  return { settled }
}

export function watchPopupClose(
  popup: HTMLElement,
  onSettled?: (settled: boolean) => void,
) {
  let held: HTMLElement[] = []
  const update = () => {
    const ending = popup.hasAttribute('data-ending-style')
    if (ending && held.length === 0) held = holdGrowing(popup)
    if (!ending) {
      for (const target of held) target.style.clipPath = ''
      held = []
    }
    onSettled?.(!ending && popup.hasAttribute('data-closed'))
  }
  update()
  const watch = new MutationObserver(update)
  watch.observe(popup, {
    attributes: true,
    attributeFilter: ['data-ending-style', 'data-closed'],
  })
  return () => {
    watch.disconnect()
    for (const target of held) target.style.clipPath = ''
  }
}

function holdGrowing(popup: HTMLElement) {
  const held: HTMLElement[] = []
  for (const glide of popup.getAnimations({ subtree: true })) {
    const target = glide.effect instanceof KeyframeEffect ? glide.effect.target : null
    if (
      glide instanceof CSSTransition &&
      glide.transitionProperty === 'clip-path' &&
      target instanceof HTMLElement
    ) {
      target.style.clipPath = getComputedStyle(target).clipPath
      held.push(target)
    }
  }
  return held
}

export function HeldAsItCloses({
  open,
  settled,
  children,
}: {
  open: boolean
  settled: boolean
  children: ReactNode
}) {
  const [held, setHeld] = useState<{ children: ReactNode } | null>(null)
  const [wasOpen, setWasOpen] = useState(open)
  const [lastOpen, setLastOpen] = useState(children)
  if (open && lastOpen !== children) setLastOpen(children)
  if (wasOpen !== open) {
    setWasOpen(open)
    setHeld(open ? null : { children: lastOpen })
  } else if (held && settled) setHeld(null)
  if (open || !held || settled) return children
  return held.children
}

export const GLIDE_GROUP_CLOSE_DELAY = 150

export const GLIDE_MEMORY_MS = 400

export type GlidePhase = 'waiting' | 'rest' | 'open' | 'slide' | 'close'

export type GlideCue =
  | {
      kind: 'measured'

      instant: boolean

      scrolled: boolean

      resized: boolean

      remembered: 'slide' | 'grow' | null
    }
  | { kind: 'ending' }
  | { kind: 'settled' }

export type GlideStep =
  | 'snap'
  | 'grow'
  | 'grow-again'
  | 'slide'
  | 'slide-again'
  | 'move'
  | 'fold'
  | 'rest'
  | 'stay'

export function glideNext(
  phase: GlidePhase,
  cue: GlideCue,
): readonly [GlidePhase, GlideStep] {

  if (cue.kind === 'ending')
    return phase === 'close' ? ['close', 'stay'] : ['close', 'fold']
  if (cue.kind === 'settled') {
    return phase === 'open' || phase === 'slide' ? ['rest', 'rest'] : [phase, 'stay']
  }
  if (phase === 'waiting') {

    if (cue.remembered === 'slide') return ['slide', 'slide-again']
    if (cue.remembered === 'grow') return ['open', 'grow-again']
    return cue.instant ? ['rest', 'snap'] : ['open', 'grow']
  }
  if (cue.instant) return ['rest', 'snap']

  if (cue.scrolled && phase !== 'close') return [phase, 'stay']

  if (!cue.resized && phase !== 'close') return [phase, 'move']
  return ['slide', 'slide']
}

export function insetBox(clip: string, frame: ScreenBox): ScreenBox | null {
  if (!clip.startsWith('inset(')) return null
  const end = clip.includes(' round') ? clip.indexOf(' round') : clip.lastIndexOf(')')
  const values = clip
    .slice('inset('.length, end)
    .trim()
    .split(/\s+/)
    .map((value) => Number.parseFloat(value))
  if (values.length === 0 || values.length > 4 || values.some(Number.isNaN)) return null
  const [top, right = top, bottom = top, left = right] = values
  return {
    left: frame.left + left,
    top: frame.top + top,
    width: frame.width - left - right,
    height: frame.height - top - bottom,
  }
}

export function rideOffset(
  current: readonly [number, number],
  from: ScreenBox,
  to: ScreenBox,
  direction: ReadingDirection,
): [number, number] {
  const dx =
    direction === 'rtl'
      ? from.left + from.width - (to.left + to.width)
      : from.left - to.left
  return [current[0] + dx, current[1] + from.top - to.top]
}

interface GlideMemory {
  box: ScreenBox | null
  strip: ScreenBox | null

  closedAt: number
}

const GlideMemoryContext = createContext<GlideMemory | null>(null)

export function GlideGroupMemory({ children }: { children: ReactNode }) {
  const [memory] = useState<GlideMemory>(() => ({ box: null, strip: null, closedAt: 0 }))
  return <GlideMemoryContext value={memory}>{children}</GlideMemoryContext>
}

export interface GlideGroup<Handle, Content> {
  handle: Handle
  setContent: (id: string, content: Content | null) => void
}

export function useGlideGroup<Handle, Content>(createHandle: () => Handle) {
  const [contents, setContents] = useState<Record<string, Content>>({})
  const [group] = useState<GlideGroup<Handle, Content>>(() => ({
    handle: createHandle(),
    setContent: (id, content) =>
      setContents((previous) => {
        if (content) return { ...previous, [id]: content }
        const rest = { ...previous }
        delete rest[id]
        return rest
      }),
  }))
  return { group, contentOf: (payload: unknown) => contents[String(payload)] }
}

export function useGlideGroupItem<Handle, Content>(
  group: GlideGroup<Handle, Content> | null,
  id: string | null,
  content: Content,
) {
  useLayoutEffect(() => {
    if (group && id) group.setContent(id, content)
  })
  useLayoutEffect(() => {
    if (group && id) return () => group.setContent(id, null)
  }, [group, id])
}

function cssPixels(element: HTMLElement, name: string) {
  return Number.parseFloat(element.style.getPropertyValue(name))
}

function writeBox(
  popup: HTMLElement,
  name: 'glide' | 'strip',
  popupBox: ScreenBox,
  box: ScreenBox,
) {
  popup.style.setProperty(`--${name}-t`, `${box.top - popupBox.top}px`)
  popup.style.setProperty(`--${name}-l`, `${box.left - popupBox.left}px`)
  popup.style.setProperty(
    `--${name}-r`,
    `${popupBox.left + popupBox.width - (box.left + box.width)}px`,
  )
  popup.style.setProperty(
    `--${name}-b`,
    `${popupBox.top + popupBox.height - (box.top + box.height)}px`,
  )
}

function readBox(
  popup: HTMLElement,
  name: 'glide' | 'strip',
  popupBox: ScreenBox,
): ScreenBox {
  const t = cssPixels(popup, `--${name}-t`) || 0
  const r = cssPixels(popup, `--${name}-r`) || 0
  const b = cssPixels(popup, `--${name}-b`) || 0
  const l = cssPixels(popup, `--${name}-l`) || 0
  return {
    left: popupBox.left + l,
    top: popupBox.top + t,
    width: popupBox.width - l - r,
    height: popupBox.height - t - b,
  }
}

function watchScroll() {
  let at = Number.NEGATIVE_INFINITY
  const note = () => {
    at = performance.now()
  }
  window.addEventListener('scroll', note, { capture: true, passive: true })
  return {
    followed: (from: ScreenBox | null, to: ScreenBox) =>
      from !== null &&
      from.width === to.width &&
      from.height === to.height &&
      performance.now() - at < 100,
    stop: () => window.removeEventListener('scroll', note, { capture: true }),
  }
}

const boxOf = (element: Element): ScreenBox => {
  const rect = element.getBoundingClientRect()
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
}

type Shift = readonly [number, number]

const shiftOf = (popup: HTMLElement): Shift => {
  const now = getComputedStyle(popup).translate
  if (now === 'none') return [0, 0]
  const [x = '0', y = '0'] = now.split(' ')
  return [Number.parseFloat(x), Number.parseFloat(y)]
}

const moved = (box: ScreenBox, [x, y]: Shift, sign: 1 | -1 = 1): ScreenBox => ({
  ...box,
  left: box.left + x * sign,
  top: box.top + y * sign,
})

const placeOf = (popup: HTMLElement, shift: Shift) => moved(boxOf(popup), shift, -1)

export type GlideInstant = (parts: { popup: HTMLElement; first: boolean }) => boolean

interface GlideOptions {

  reopen: 'slide' | 'grow'
  instant: GlideInstant
}

const popupInstant: GlideInstant = ({ popup, first }) =>
  first && popup.hasAttribute('data-instant')

function trackGlide(
  content: HTMLElement,
  memory: GlideMemory | null,
  { reopen, instant }: GlideOptions,
) {
  const popup = content.parentElement
  if (!popup) return
  let phase: GlidePhase = 'waiting'
  let last = ''
  let popupBox: ScreenBox | null = null
  const scroll = watchScroll()
  const direction = () => getComputedStyle(popup).direction as ReadingDirection

  const enter = (next: GlidePhase) => {
    phase = next
    popup.dataset.glide = next
  }

  const setHeld = ([x, y]: Shift) =>
    withoutTransition(
      popup,
      () => {
        popup.style.translate = x === 0 && y === 0 ? '' : `${x}px ${y}px`
      },
      { properties: ['translate'] },
    )
  const heldOf = (): Shift => {
    const [x = '0', y = '0'] = popup.style.translate.split(' ')
    return [Number.parseFloat(x) || 0, Number.parseFloat(y) || 0]
  }

  const glideHome = ([x, y]: Shift) => {
    const [heldX, heldY] = heldOf()
    if (heldX !== 0 || heldY !== 0) setHeld([0, 0])
    const from = [x + heldX, y + heldY]
    if (from[0] === 0 && from[1] === 0) return
    const timing = transitionTiming(getComputedStyle(popup), 'translate')
    if (!timing) return
    const glide = popup.animate(
      [{ translate: `${from[0]}px ${from[1]}px` }, { translate: '0px 0px' }],
      {
        ...timing,
        composite: 'add',
        id: FOLLOWS_TRANSITION,
      },
    )

    glide.startTime = document.timeline.currentTime
  }

  const settle = () => {
    for (const animation of popup.getAnimations()) {
      if (animation.id === FOLLOWS_TRANSITION) animation.cancel()
    }
    setHeld([0, 0])
  }

  const stripOf = (box: ScreenBox) => {
    const side = physicalSide(popup.dataset.side as PopupSide | undefined, direction())
    const across = side === 'top' || side === 'bottom'
    const anchor = cssPixels(popup, '--arrow-offset')
    const anchorLength = cssPixels(popup, across ? '--anchor-width' : '--anchor-height')
    const length = across ? box.width : box.height
    return anchorStrip(
      side,
      box,
      Number.isNaN(anchor) ? length / 2 : anchor,
      Number.isNaN(anchorLength) ? length : anchorLength,
    )
  }

  const play = (next: 'open' | 'slide', from: ScreenBox | null, box: ScreenBox) => {
    enter('rest')
    if (from) writeBox(popup, 'glide', box, from)
    commitStyles(content)
    enter(next)
    writeBox(popup, 'glide', box, box)
  }

  const hold = () => {
    if (!popupBox) return
    const shift = shiftOf(popup)
    const box = placeOf(popup, shift)
    if (box.width === 0 || (box.left === popupBox.left && box.top === popupBox.top)) {
      return
    }
    const [x, y] = rideOffset(heldOf(), popupBox, box, direction())
    setHeld([x, y])
    popupBox = box
  }

  const fold = () => {
    const [next, step] = glideNext(phase, { kind: 'ending' })
    if (popupBox) {

      popup.style.width = `${popupBox.width}px`
      popup.style.height = `${popupBox.height}px`

      if (step === 'fold') writeBox(popup, 'strip', popupBox, stripOf(popupBox))
    }
    hold()
    enter(next)
    if (memory && popupBox) {
      memory.strip = readBox(popup, 'strip', popupBox)
      memory.closedAt = Number.POSITIVE_INFINITY
    }
    last = ''
  }

  const remembered = (): 'slide' | 'grow' | null => {
    if (!memory || performance.now() - memory.closedAt >= GLIDE_MEMORY_MS) return null
    return (reopen === 'slide' ? memory.box : memory.strip) ? reopen : null
  }

  const reset = () => {
    if (phase === 'waiting') return
    if (memory && popupBox) memory.closedAt = performance.now()
    phase = 'waiting'
    delete popup.dataset.glide
    popup.style.width = ''
    popup.style.height = ''
    settle()
    popupBox = null
    last = ''
  }

  const waiting = () => popup.hidden || !popup.dataset.side

  const write = () => {
    if (popup.hidden) {
      reset()
      return
    }
    if (waiting()) return
    if (popup.hasAttribute('data-ending-style')) {

      fold()
      return
    }
    popup.style.width = ''
    popup.style.height = ''
    const shift = shiftOf(popup)
    const box = placeOf(popup, shift)
    if (box.width === 0) return
    const key = `${box.left},${box.top},${box.width},${box.height}`
    if (key === last) return
    last = key
    const strip = stripOf(box)
    writeBox(popup, 'strip', box, strip)
    const [next, step] = glideNext(phase, {
      kind: 'measured',
      instant: instant({ popup, first: phase === 'waiting' }),
      scrolled: scroll.followed(popupBox, box),

      resized:
        popupBox !== null &&
        (Math.abs(popupBox.width - box.width) >= 1 ||
          Math.abs(popupBox.height - box.height) >= 1),
      remembered: phase === 'waiting' ? remembered() : null,
    })
    if (step === 'snap') {
      enter(next)
      writeBox(popup, 'glide', box, box)
      settle()
    } else if (step === 'grow') {
      settle()
      play('open', strip, box)
    } else if (step === 'grow-again' && memory?.strip) {
      settle()
      play('open', memory.strip, box)
    } else if (step === 'slide-again' && memory?.box) {
      const from = rideOffset([0, 0], memory.box, box, direction())
      play('slide', moved(memory.box, from, -1), box)
      glideHome(from)
    } else if (step === 'slide' || step === 'move') {
      const move = popupBox ? rideOffset([0, 0], popupBox, box, direction()) : null
      if (step === 'slide') {

        const shown = popupBox
          ? insetBox(getComputedStyle(content).clipPath, moved(popupBox, shift))
          : null
        const start: Shift = move ? [shift[0] + move[0], shift[1] + move[1]] : shift
        play('slide', shown && moved(shown, start, -1), box)
      }
      if (move) glideHome(move)
    }
    popupBox = box
    if (memory) memory.box = box
  }

  const settled = (event: TransitionEvent) => {
    if (event.propertyName !== 'clip-path' || event.target !== content) return
    const [next] = glideNext(phase, { kind: 'settled' })
    enter(next)
  }

  const placing = () =>
    [
      'left',
      'top',
      'transform',
      'opacity',
      '--anchor-width',
      '--anchor-height',
      '--viewport-width',
      '--viewport-height',
    ]
      .map((name) => popup.style.getPropertyValue(name))
      .join()
  let seen = placing()
  const placedMoved = () => {
    const now = placing()
    if (now === seen) return
    seen = now
    write()
  }

  write()
  const resize = new ResizeObserver(write)
  resize.observe(popup)
  const style = new MutationObserver(placedMoved)
  style.observe(popup, { attributes: true, attributeFilter: ['style'] })
  const change = new MutationObserver(write)
  change.observe(popup, {
    attributes: true,
    attributeFilter: ['data-ending-style', 'data-side', 'hidden'],
  })
  content.addEventListener('transitionend', settled)
  return () => {
    resize.disconnect()
    style.disconnect()
    change.disconnect()
    content.removeEventListener('transitionend', settled)
    scroll.stop()
    if (memory && popupBox) memory.closedAt = performance.now()
  }
}

const glideTiming =
  'transition-none group-data-[glide=open]/popup:transition-[clip-path] group-data-[glide=open]/popup:duration-[var(--motion-morph-duration,700ms)] group-data-[glide=open]/popup:ease-[var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] group-data-[glide=slide]/popup:transition-[clip-path] group-data-[glide=slide]/popup:duration-[var(--motion-layout-duration,650ms)] group-data-[glide=slide]/popup:ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] group-data-[glide=close]/popup:transition-[clip-path] group-data-[glide=close]/popup:duration-[var(--motion-exit-duration,400ms)] group-data-[glide=close]/popup:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-none! not-group-data-glide/popup:invisible'

const glideClipClassName =
  '[clip-path:var(--clip-box)] group-data-[glide=close]/popup:[clip-path:var(--clip-strip)] motion-reduce:group-data-[glide=close]/popup:[clip-path:var(--clip-box)]'

function glideInset(name: 'glide' | 'strip', offset: string, shrink: string) {
  const edge = (key: string) => `calc(var(--${name}-${key}) + ${offset} + ${shrink})`
  return `inset(${edge('t')} ${edge('r')} ${edge('b')} ${edge('l')} round max(0px, calc(var(--glide-radius) - ${shrink})))`
}

function glideClip(offset: string, shrink = '0px') {
  return {
    '--clip-box': glideInset('glide', offset, shrink),
    '--clip-strip': glideInset('strip', offset, shrink),
  } as CSSProperties
}

export const glidePopupClassName =
  'group/popup relative isolate [transition:opacity_calc(var(--motion-exit-duration,400ms)*0.6)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),translate_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:[transition-property:opacity,--held] data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0 data-instant:[transition-property:--held,translate] motion-reduce:data-instant:transition-none'

export function GlideSurface({
  fill,
  ring,
  shadow = false,
}: {
  fill: string
  ring?: string
  shadow?: boolean
}) {
  const layer = cn('absolute inset-0', glideClipClassName, glideTiming)
  return (
    <span
      aria-hidden
      className={cn(

        'pointer-events-none absolute -inset-[100vmax] -z-10',

        shadow && 'drop-shadow-lg will-change-[filter]',
      )}
    >
      {ring ? (
        <>
          <span className={cn(layer, ring)} style={glideClip('100vmax')} />
          <span className={cn(layer, fill)} style={glideClip('100vmax', '1px')} />
        </>
      ) : (
        <span className={cn(layer, fill)} style={glideClip('100vmax')} />
      )}
    </span>
  )
}

export function GlideContent({
  children,
  reopen = 'slide',
  instant = popupInstant,
}: { children?: ReactNode } & Partial<GlideOptions>) {
  const memory = use(GlideMemoryContext)

  const track = useCallback(
    (element: HTMLDivElement | null) =>
      element ? trackGlide(element, memory, { reopen, instant }) : undefined,
    [memory, reopen, instant],
  )
  return (
    <div
      ref={track}
      className={cn(glideClipClassName, glideTiming)}
      style={glideClip('0px')}
    >
      {children}
    </div>
  )
}

export function GlideClip({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 *:pointer-events-auto',
        glideClipClassName,
        glideTiming,
      )}
      style={glideClip('0px')}
    >
      {children}
    </div>
  )
}

export const popupCardClassName = cn(
  glidePopupClassName,
  'text-popover-foreground max-w-(--available-width) text-sm [--glide-radius:var(--surface-radius,var(--radius-xl))] [--popup-available-height:var(--available-height)]',
)

export function PopupCardSurface() {
  return (
    <GlideSurface
      fill='bg-popover'
      ring='bg-foreground/10 forced-colors:bg-[CanvasText]'
      shadow
    />
  )
}

export const tooltipBoxClassName = cn(
  glidePopupClassName,
  '[--glide-radius:var(--control-radius-capped,var(--radius-md))]',
)

export function TooltipSurface() {
  return (
    <GlideSurface
      fill='bg-foreground forced-colors:bg-[Canvas]'
      ring='bg-foreground forced-colors:bg-[CanvasText]'
    />
  )
}

export const tooltipLabelClassName = cn(
  'text-background max-w-64 px-2 py-1 text-xs leading-snug text-pretty forced-colors:text-[CanvasText]',
  popupGrowContentClassName,
  'group-data-instant/popup:transition-none',
)

type MenuRowChange = ChangeDetails<'item-press' | 'imperative'>

interface MenuRowProps {
  disabled?: boolean
  children?: ReactNode
}

interface RowAttributes {
  id?: string
  onClick?: MouseEventHandler<HTMLElement>
  [data: `data-${string}`]: unknown
  [aria: `aria-${string}`]: unknown
}

interface MenuForm {
  Item: ComponentType<
    MenuRowProps &
      RowAttributes & {
        ref?: Ref<HTMLDivElement>
        destructive?: boolean
        onSelect?: (event: Event) => unknown
        render?: ReactElement
      }
  >
  CheckboxItem: ComponentType<
    MenuRowProps &
      RowAttributes & {

        value: string
        checked?: boolean
        onCheckedChange?: (checked: boolean, details: MenuRowChange) => void
      }
  >
  Group: ComponentType<{ 'aria-label'?: string; children?: ReactNode }>
  Separator: ComponentType
  Icon: ComponentType<{ children?: ReactNode }>
}

const MenuFormContext = createContext<MenuForm | null>(null)

const RowIconContext = createContext(false)

function MenuRowContent({
  form,
  label,
  children,
}: {
  form: MenuForm
  label: string | undefined
  children: RowChildren
}) {
  const own = rowChildren(children)
  if (!label) return own
  return (
    <>
      <RowIcon form={form}>{own}</RowIcon>
      {label}
    </>
  )
}

function RowIcon({ form, children }: { form: MenuForm; children: ReactNode }) {
  if (use(RowIconContext)) return children
  return (
    <form.Icon>
      <RowIconContext value>{children}</RowIconContext>
    </form.Icon>
  )
}

type RowChildren = ReactNode | ((state: never) => ReactNode)

function rowChildren(children: RowChildren): ReactNode {
  return typeof children === 'function' ? null : children
}

function rowAttributes(props: object): RowAttributes {
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name]) =>
        name === 'id' ||
        name === 'onClick' ||
        name.startsWith('data-') ||
        name.startsWith('aria-'),
    ),
  )
}

interface HeldStore {
  get: (key: string) => unknown
  set: (key: string, value: unknown) => void
  subscribe: (listener: () => void) => () => void
}

const HeldStateContext = createContext<{ store: HeldStore; item: string } | null>(null)

function createHeldStore(): HeldStore {
  const values = new Map<string, unknown>()
  const listeners = new Set<() => void>()
  return {
    get: (key) => values.get(key),
    set: (key, value) => {
      values.set(key, value)
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

const noSubscribe = () => () => {}

function useHeldState<Value>(
  name: string,
  initial: Value,
): { value: Value; set: (value: Value) => void; held: boolean } {
  const context = use(HeldStateContext)
  const [own, setOwn] = useState(initial)
  const key = context ? `${context.item}/${name}` : ''
  const stored = useSyncExternalStore(
    context?.store.subscribe ?? noSubscribe,
    () => context?.store.get(key),
    () => undefined,
  )
  if (!context) return { value: own, set: setOwn, held: false }
  return {
    value: stored === undefined ? initial : (stored as Value),
    set: (value) => context.store.set(key, value),
    held: true,
  }
}

export { createHeldStore, HeldStateContext, MenuFormContext, MenuRowContent, RowIcon, rowAttributes, rowChildren, useHeldState }
export type { HeldStore, MenuForm, MenuRowChange }

type TooltipContentProps = Omit<
  ComponentProps<typeof TooltipContentPrimitive>,
  'className' | 'children'
> & {
  className?: string
  children?: ReactNode
}

const RepeatsContext = createContext<((repeats: boolean) => void) | null>(null)

interface Group {
  glide: GlideGroup<TooltipController<string>, TooltipContentProps>
  repeats: (id: string, repeats: boolean) => void

  disable: (id: string, disabled: boolean) => void

  shortcut: (id: string, shortcut: string | undefined) => void
}

const GroupContext = createContext<Group | null>(null)
const ItemContext = createContext<{ id: string; shortcut?: string } | null>(null)

function TooltipGroup({ children }: { children: ReactNode }) {
  const { group, contentOf } = useGlideGroup<
    TooltipController<string>,
    TooltipContentProps
  >(() => createTooltipController<string>())
  const [shown, setShown] = useState<string | null>(null)
  const [labelled, setLabelled] = useState(false)
  const [repeating, setRepeating] = useState<ReadonlySet<string>>(new Set())
  const [shortcuts, setShortcuts] = useState<ReadonlyMap<string, string>>(new Map())
  const [off] = useState(() => new Set<string>())
  const value = useMemo<Group>(
    () => ({
      glide: group,
      disable: (id, disabled) => {
        if (disabled) off.add(id)
        else off.delete(id)
        if (disabled && group.handle.getPayload() === id) group.handle.close()
      },
      shortcut: (id, shortcut) =>
        setShortcuts((previous) => {
          if (previous.get(id) === shortcut) return previous
          const next = new Map(previous)
          if (shortcut) next.set(id, shortcut)
          else next.delete(id)
          return next
        }),
      repeats: (id, repeats) =>
        setRepeating((previous) => {
          if (previous.has(id) === repeats) return previous
          const next = new Set(previous)
          if (repeats) next.add(id)
          else next.delete(id)
          return next
        }),
    }),
    [group, off],
  )

  const content = shown === null ? undefined : contentOf(shown)
  const { side, align, sideOffset, alignOffset } = content ?? {}
  return (
    <GroupContext value={value}>
      <GlideGroupMemory>
        {children}
        <TooltipPrimitive
          controller={group.handle}
          delay={HOVER_DELAY}
          closeDelay={GLIDE_GROUP_CLOSE_DELAY}

          onOpenChange={(open, details) => {
            if (open && off.has(group.handle.getPayload() ?? '')) details.cancel()
          }}
          onPayloadChange={(payload, details) => {
            if (typeof payload === 'string' && off.has(payload)) {
              details.cancel()
              group.handle.close()
              return
            }
            if (typeof payload === 'string') setLabelled(true)
            setShown(typeof payload === 'string' ? payload : null)
          }}
          type={shown !== null && repeating.has(shown) ? 'label' : undefined}
          shortcut={shown === null ? undefined : shortcuts.get(shown)}
        >
          {/* One popup for many triggers has no one name an agent could find
              it by, so the agent bridge leaves it out. Its first label mounts a
              fresh box, so ui-sdk places it with the label in it. */}
          <TooltipBox<string>
            key={labelled ? 'label' : 'rest'}
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            data-agent-hidden
          >
            {({ payload }) => {
              const shownContent = payload ? contentOf(payload) : undefined
              return shownContent ? (
                <TooltipInside className={shownContent.className}>
                  {shownContent.children}
                </TooltipInside>
              ) : null
            }}
          </TooltipBox>
        </TooltipPrimitive>
      </GlideGroupMemory>
    </GroupContext>
  )
}

function Tooltip(props: ComponentProps<typeof TooltipPrimitive>) {
  if (use(MenuFormContext)) return props.children
  return <TooltipRoot {...props} />
}

function TooltipRoot({
  children,
  delay = HOVER_DELAY,
  type,
  disabled = false,
  shortcut,
  open: openProp,
  onOpenChange,
  ...props
}: ComponentProps<typeof TooltipPrimitive>) {
  const group = use(GroupContext)
  const id = useId()
  const [repeats, setRepeats] = useState(false)

  const [ownOpen, setOwnOpen] = useState(props.defaultOpen ?? false)

  if (disabled && ownOpen) setOwnOpen(false)
  useEffect(() => {
    if (!group) return
    group.disable(id, disabled)
    return () => group.disable(id, false)
  }, [group, id, disabled])
  useEffect(() => {
    if (!group) return
    group.shortcut(id, shortcut)
    return () => group.shortcut(id, undefined)
  }, [group, id, shortcut])
  const item = useMemo(() => ({ id, shortcut }), [id, shortcut])
  if (group) return <ItemContext value={item}>{children}</ItemContext>
  return (
    <TooltipPrimitive
      delay={delay}
      type={type ?? (repeats ? 'label' : undefined)}
      disabled={disabled}
      shortcut={shortcut}
      {...props}
      open={(openProp ?? ownOpen) && !disabled}
      onOpenChange={(open, details) => {
        onOpenChange?.(open, details)
        if (!details.canceled) setOwnOpen(open)
      }}
    >
      <RepeatsContext value={setRepeats}>{children}</RepeatsContext>
    </TooltipPrimitive>
  )
}

function watchRepeats(trigger: HTMLElement, report: (repeats: boolean) => void) {
  const check = () => {
    const by =
      trigger.getAttribute('aria-describedby') ?? trigger.getAttribute('aria-labelledby')
    const label = by ? trigger.ownerDocument.getElementById(by) : null
    if (label) report(repeatsName(trigger.getAttribute('aria-label'), label.textContent))
  }
  check()
  const observer = new MutationObserver(check)
  observer.observe(trigger, {
    attributes: true,
    attributeFilter: ['aria-label', 'aria-describedby', 'aria-labelledby'],
  })
  return () => observer.disconnect()
}

function TooltipTrigger(props: ComponentProps<typeof TooltipTriggerPrimitive>) {
  if (use(MenuFormContext)) return <TriggerRow {...props} />
  return <TooltipTriggerRoot {...props} />
}

function TriggerRow({
  render,
  children,
  ...props
}: ComponentProps<typeof TooltipTriggerPrimitive>) {

  const own = typeof children === 'function' ? null : children
  if (!isValidElement<Record<string, unknown>>(render)) return own
  return cloneElement(render, mergeProps(props, render.props), own)
}

function TooltipTriggerRoot({
  ref,
  ...props
}: ComponentProps<typeof TooltipTriggerPrimitive>) {
  const group = use(GroupContext)
  const item = use(ItemContext)
  const id = item?.id
  const setRepeats = use(RepeatsContext)
  const watch = useMemo(() => {
    const report =
      group && id ? (repeats: boolean) => group.repeats(id, repeats) : setRepeats
    if (!report) return undefined
    return (trigger: HTMLElement | null) =>
      trigger ? watchRepeats(trigger, report) : undefined
  }, [group, id, setRepeats])
  const own = useMemo(() => mergeRefs(ref, watch), [ref, watch])
  return (
    <TooltipTriggerPrimitive
      ref={own}
      {...(group && id
        ? {
            controller: group.glide.handle,
            payload: id,

            'aria-keyshortcuts': item?.shortcut
              ? ariaKeyshortcuts(item.shortcut)
              : undefined,
          }
        : {})}
      {...props}
    />
  )
}

function TooltipContent(props: TooltipContentProps) {
  if (use(MenuFormContext)) return null
  return <TooltipContentRoot {...props} />
}

function TooltipContentRoot(props: TooltipContentProps) {
  const group = use(GroupContext)
  const id = use(ItemContext)?.id ?? null

  useGlideGroupItem(group?.glide ?? null, id, props)
  if (group && id) return null
  return <TooltipLabel {...props} />
}

function TooltipBox<Payload>({
  side = 'top',
  align = 'center',
  sideOffset = 6,
  className,
  ...props
}: Omit<ComponentProps<typeof TooltipContentPrimitive<Payload>>, 'className'> & {
  className?: string
}) {
  return (
    <TooltipContentPrimitive<Payload>
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={POPUP_COLLISION_PADDING}
      arrowPadding={0}
      className={cn(tooltipBoxClassName, className)}
      {...props}
    />
  )
}

function TooltipLabel({ className, children, ...props }: TooltipContentProps) {
  return (
    <TooltipBox {...props}>
      <TooltipInside className={className}>{children}</TooltipInside>
    </TooltipBox>
  )
}

function TooltipInside({
  className,
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  return (
    <>
      <TooltipSurface />
      <GlideContent>
        <div className={cn(tooltipLabelClassName, className)}>{children}</div>
      </GlideContent>
    </>
  )
}

function TooltipShortcut({
  className,
  children = ({ text }) => (text ? <Kbd>{text}</Kbd> : null),
  ...props
}: Omit<ComponentProps<typeof TooltipShortcutPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <TooltipShortcutPrimitive
      className={cn(
        'text-background/70 ms-2 font-sans tracking-wide forced-colors:text-[CanvasText]',
        className,
      )}
      {...props}
    >
      {children}
    </TooltipShortcutPrimitive>
  )
}

function repeatsName(name: string | null | undefined, label: string | null | undefined) {
  if (!name || !label) return false
  const words = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase()
  return words(name) === words(label)
}

export { Tooltip, TooltipContent, TooltipGroup, TooltipShortcut, TooltipTrigger, repeatsName }
export type { TooltipContentProps }

const cutLabels = '[data-cut]'

const said = '[data-cut=cut], [data-cut=whole]'

function isCut(label: {
  dataset: DOMStringMap
  scrollWidth: number
  clientWidth: number
  scrollHeight: number
  clientHeight: number
}) {
  const said = label.dataset.cut
  if (said === 'cut') return true
  if (said === 'whole') return false
  return overflows(label)
}

function cutsAcross(
  part: { scrollWidth: number; clientWidth: number },
  style: { display: string; clipPath: string },
) {
  if (style.display === 'inline' || style.display === 'contents') return false
  if (style.clipPath === 'inset(50%)') return false
  return part.scrollWidth - part.clientWidth > 1
}

function cutLines(
  owner: HTMLElement,
  selector = cutLabels,
  { hidden: keepHidden = false }: { hidden?: boolean } = {},
): readonly string[] {

  const labels = [
    ...(owner.matches(selector) ? [owner] : []),
    ...owner.querySelectorAll<HTMLElement>(selector),
  ].filter((label) => {
    const hidden = label.closest('[aria-hidden=true]')
    return (
      !label.closest('[data-slot=badge]') &&
      (keepHidden || !(hidden && owner.contains(hidden)))
    )
  })

  const cut = (label: HTMLElement) =>
    isCut(label) ||
    (!label.matches(said) &&
      [...label.querySelectorAll<HTMLElement>('*')].some(
        (part) => !part.closest(said) && cutsAcross(part, getComputedStyle(part)),
      ))
  if (!labels.some(cut)) return []
  return labels.map((label) => label.textContent?.trim() ?? '').filter(Boolean)
}

function useCut(
  owner: HTMLElement | null,
  selector = cutLabels,
  { hidden = false }: { hidden?: boolean } = {},
): readonly string[] {
  const [lines, setLines] = useState<readonly string[]>([])
  useEffect(() => {
    if (!owner) return
    const sizes = new ResizeObserver(() => measure())
    const watch = () => {
      sizes.disconnect()
      sizes.observe(owner)
      for (const label of owner.querySelectorAll(selector)) sizes.observe(label)
    }
    const measure = () => {
      const next = cutLines(owner, selector, { hidden })
      setLines((current) => (sameLines(current, next) ? current : next))
    }
    const changes = new MutationObserver(() => {
      watch()
      measure()
    })
    changes.observe(owner, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-cut'],
    })
    watch()
    measure()
    return () => {
      sizes.disconnect()
      changes.disconnect()
    }
  }, [owner, selector, hidden])
  return lines
}

function sameLines(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((line, index) => line === b[index])
}

function CutLines({ lines }: { lines: readonly string[] }) {
  return lines.map((line, index) => (

    <span key={index} dir='auto' className='block wrap-anywhere'>
      {line}
    </span>
  ))
}

function CutTooltip({
  render,
  labels = cutLabels,
  text,
  disabled = false,
  side,
  align,
}: {
  render: ReactElement

  labels?: string

  text?: string

  disabled?: boolean
} & Pick<TooltipContentProps, 'side' | 'align'>) {
  const [owner, setOwner] = useState<HTMLElement | null>(null)

  const hidden = text !== undefined
  const cut = useCut(owner, labels, { hidden })
  const lines = cut.length > 0 && text !== undefined ? [text] : cut

  const [said, setSaid] = useState(lines)
  if (lines.length > 0 && !sameLines(said, lines)) setSaid(lines)
  return (
    <SwapTextTitleContext value={false}>
      <Tooltip
        disabled={disabled || lines.length === 0}

        onOpenChange={(open, details) => {
          if (open && owner && cutLines(owner, labels, { hidden }).length === 0)
            details.cancel()
        }}
      >
        <TooltipTrigger ref={setOwner} render={undescribed(render)} />
        <TooltipContent side={side} align={align}>
          <CutLines lines={lines.length > 0 ? lines : said} />
        </TooltipContent>
      </Tooltip>
    </SwapTextTitleContext>
  )
}

function undescribed(render: ReactElement): RenderProp {
  return (props) => {
    const own = { ...props }
    delete own['aria-describedby']
    return cloneElement(render, mergeProps(own, render.props as Record<string, unknown>))
  }
}

export { CutLines, CutTooltip, cutLines, cutsAcross, isCut, undescribed, useCut }

const iconTileShapeClassName =
  'size-(--icon-tile-size) rounded-[min(calc(var(--icon-tile-size)*var(--mark-radius-share,0.25)),var(--control-radius,var(--radius-md)))]'

const iconTileVariants = cva(

  `relative inline-flex [--icon-tile-tint:12%] dark:[--icon-tile-tint:18%] shrink-0 items-center justify-center overflow-hidden text-xs leading-none font-medium tabular-nums transition-[color,background-color] duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-fade-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] select-none forced-colors:bg-[Canvas]! forced-colors:text-[CanvasText]! [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-tile-icon) ${iconTileShapeClassName}`,
  {
    variants: {
      tone: {

        neutral:
          '[--icon-tile-color:var(--foreground)] [--icon-tile-tint:6%] dark:[--icon-tile-tint:10%]',
        primary:
          '[--icon-tile-color:var(--primary)] [--icon-tile-on:var(--primary-foreground)]',
        success:
          '[--icon-tile-color:var(--success)] [--icon-tile-ink:var(--success-foreground)]',
        warning:
          '[--icon-tile-color:var(--warning)] [--icon-tile-ink:var(--warning-foreground)]',
        destructive: '[--icon-tile-color:var(--destructive)]',

        custom: '',
      },
      weight: {

        subtle:
          'bg-[color-mix(in_oklab,var(--icon-tile-color)_calc(var(--icon-tile-tint,12%)*0.5),transparent)] text-foreground/70',

        soft: 'bg-[color-mix(in_oklab,var(--icon-tile-color)_var(--icon-tile-tint,12%),transparent)] text-(--icon-tile-ink,oklch(from_var(--icon-tile-color)_min(l,0.55)_c_h)) dark:text-(--icon-tile-ink,oklch(from_var(--icon-tile-color)_max(l,0.75)_c_h))',

        solid:
          'bg-(--icon-tile-color) text-(--icon-tile-on,oklch(from_var(--icon-tile-color)_clamp(0.18,(0.68-l)*1000,1)_0_0)) forced-colors:bg-[Highlight]! forced-colors:text-[HighlightText]!',
      },
      size: {
        xs: '[--icon-tile-icon:0.875rem] [--icon-tile-size:var(--control-height-xs,1.5rem)]',
        sm: '[--icon-tile-icon:1rem] [--icon-tile-size:var(--control-height-sm,2rem)]',
        md: '[--icon-tile-icon:1.125rem] [--icon-tile-size:var(--control-height,2.25rem)] text-sm',
        lg: '[--icon-tile-icon:1.25rem] [--icon-tile-size:var(--control-height-lg,2.5rem)] text-sm',
        xl: '[--icon-tile-icon:1.5rem] [--icon-tile-size:calc(var(--control-height-lg,2.5rem)+0.5rem)] text-base',
      },
    },
    compoundVariants: [

      {
        tone: 'neutral',
        weight: 'solid',
        className: '[--icon-tile-on:var(--background)]',
      },
    ],
    defaultVariants: { tone: 'neutral', weight: 'soft', size: 'sm' },
  },
)

function IconTile({
  className,
  tone,
  weight,
  size,
  color,
  label,
  style,
  render,
  children,
  ...props
}: Omit<PartProps<'span'>, 'className' | 'children' | 'color' | 'style'> & {
  className?: string
  children?: ReactNode

  color?: string

  label?: string
  style?: CSSProperties
} & Omit<VariantProps<typeof iconTileVariants>, 'tone'> & {
    tone?: Exclude<VariantProps<typeof iconTileVariants>['tone'], 'custom'>
  }) {
  return renderElement(
    'span',
    mergeProps(
      {
        'data-slot': 'icon-tile',
        'data-tone': color ? 'custom' : (tone ?? 'neutral'),
        'data-weight': weight ?? 'soft',
        className: cn(
          iconTileVariants({ tone: color ? 'custom' : tone, weight, size }),
          className,
        ),
        style: color
          ? ({
              '--icon-tile-color': color,
              ...style,
            } as CSSProperties)
          : style,
        ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }),
        children,
      },
      props,
    ),
    render,
  )
}

export { IconTile, iconTileShapeClassName, iconTileVariants }

type NoticeType = 'info' | 'success' | 'warning' | 'error' | 'loading'

const NOTICE_INLINE_ICONS: Record<NoticeType, ReactNode> = {
  loading: <Spinner key='loading' className='text-muted-foreground' />,
  success: (
    <CircleCheckIcon
      key='success'
      className='text-[oklch(0.58_0.14_152)] dark:text-[oklch(0.72_0.16_152)]'
      aria-hidden
    />
  ),
  error: (
    <CircleAlertIcon
      key='error'
      className='text-destructive'
      aria-hidden
    />
  ),
  warning: (
    <TriangleAlertIcon
      key='warning'
      className='text-[oklch(0.54_0.155_45)] dark:text-[oklch(0.86_0.12_80)]'
      aria-hidden
    />
  ),
  info: (
    <InfoIcon
      key='info'
      className='text-muted-foreground'
      aria-hidden
    />
  ),
}

const NOTICE_ICONS: Record<NoticeType, ReactNode> = {
  loading: <Spinner key='loading' />,
  success: (
    <CheckIcon
      key='success'
      aria-hidden
    />
  ),
  error: (
    <OctagonXIcon
      key='error'
      aria-hidden
    />
  ),
  warning: (
    <TriangleAlertIcon
      key='warning'
      aria-hidden
    />
  ),
  info: (
    <InfoIcon
      key='info'
      aria-hidden
    />
  ),
}

const NOTICE_TONES = {
  loading: 'neutral',
  info: 'neutral',
  success: 'success',
  warning: 'warning',
  error: 'destructive',
} as const satisfies Record<NoticeType, 'neutral' | 'success' | 'warning' | 'destructive'>

function isNoticeType(type: string | undefined): type is NoticeType {
  return type !== undefined && Object.hasOwn(NOTICE_ICONS, type)
}

function noticeIcon(type: string | undefined, icon: ReactNode): ReactNode {
  if (icon !== undefined) return icon
  return isNoticeType(type) ? NOTICE_INLINE_ICONS[type] : undefined
}

function NoticeGlyph({
  type,
  icon,
  className,
  ...props
}: ComponentProps<'span'> & { type?: string; icon?: ReactNode }) {
  const shown = noticeIcon(type, icon)
  if (shown === undefined || shown === null || shown === false) return null
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-5 shrink-0 items-center [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <Swap roll>{shown}</Swap>
    </span>
  )
}

function NoticeIcon({
  type,
  icon,
  className,
  ...props
}: ComponentProps<'span'> & { type?: string; icon?: ReactNode }) {
  const shown =
    icon !== undefined ? icon : isNoticeType(type) ? NOTICE_ICONS[type] : undefined
  if (shown === undefined || shown === null || shown === false) return null
  return (

    <span
      aria-hidden
      className={cn('flex h-5 shrink-0 items-center', className)}
      {...props}
    >
      <IconTile size='xs' tone={isNoticeType(type) ? NOTICE_TONES[type] : 'neutral'}>
        <Swap roll>{shown}</Swap>
      </IconTile>
    </span>
  )
}

const noticeTextClassName = 'flex min-w-0 flex-1 flex-col gap-0.5 py-px'

const noticeTitleClassName = 'text-sm leading-5 font-medium wrap-break-word'

const noticeDescriptionClassName =
  'text-muted-foreground text-sm leading-5 wrap-break-word'

const noticeActionsClassName = 'mt-2 flex flex-wrap gap-2'

export { isNoticeType, NoticeGlyph, NoticeIcon, noticeIcon, noticeActionsClassName, noticeDescriptionClassName, noticeTextClassName, noticeTitleClassName, NoticeType }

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

type ButtonProps = ComponentProps<typeof Button>
type ConfirmSize = NonNullable<ButtonProps['size']>

type ConfirmStatus = 'rest' | 'asking' | 'working' | 'done' | 'failed'

type ConfirmEvent = 'press' | 'cancel' | 'confirm' | 'succeed' | 'fail' | 'end'

const textSize = {
  default: 'default',
  xs: 'xs',
  sm: 'sm',
  lg: 'lg',
  icon: 'default',
  'icon-xs': 'xs',
  'icon-sm': 'sm',
  'icon-lg': 'lg',
} as const satisfies Record<ConfirmSize, ConfirmSize>

const resultSize = {
  default: 'h-[var(--control-height,2.25rem)] text-sm',
  xs: 'h-[var(--control-height-xs,1.5rem)] text-xs',
  sm: 'h-[var(--control-height-sm,2rem)] text-sm',
  lg: 'h-[var(--control-height-lg,2.5rem)] text-sm',
}

function ConfirmButton({
  onConfirm,
  onUndo,
  question = 'Delete?',
  confirmSentence,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  doneLabel = 'Deleted',
  failedLabel = 'Couldn’t delete',
  undoLabel = 'Undo',
  undoneLabel = 'Restored',
  undoFailedLabel = 'Couldn’t undo',
  retryLabel = 'Try again',
  timeout = 5000,
  over = false,
  variant = 'outline',
  size = 'default',
  className,
  children,
  ...props
}: Omit<ButtonProps, 'onClick' | 'loading' | 'render'> & {

  onConfirm: () => unknown

  onUndo?: () => unknown

  question?: string

  confirmSentence?: string

  confirmLabel?: string
  cancelLabel?: string
  doneLabel?: string
  failedLabel?: string
  undoLabel?: string

  undoneLabel?: string
  undoFailedLabel?: string
  retryLabel?: string

  timeout?: number

  over?: boolean
}) {
  const [status, setStatus] = useState<ConfirmStatus>('rest')
  const [undoing, setUndoing] = useState(false)
  const [undoFailed, setUndoFailed] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const questionId = useId()
  const rootRef = useRef<HTMLSpanElement>(null)

  const followFocus = useSwapFocus(rootRef, status)
  const run = useRef(0)

  const go = useCallback(
    (event: ConfirmEvent, follow?: boolean) => {
      followFocus(follow)
      setStatus((current) => confirmStatus(current, event))
    },
    [followFocus],
  )

  useEffect(() => {
    if (status !== 'asking') return
    const press = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) go('cancel', false)
    }
    document.addEventListener('pointerdown', press, true)
    return () => document.removeEventListener('pointerdown', press, true)
  }, [status, go])

  const resting = status === 'done' || status === 'failed'
  const paused = hovered || focused || undoing
  useEffect(() => {
    if (!resting || paused || !Number.isFinite(timeout)) return
    const timer = setTimeout(() => go('end'), timeout)
    return () => clearTimeout(timer)
  }, [resting, paused, timeout, go])

  useEffect(() => () => void (run.current += 1), [])

  const confirm = (event: MouseEvent) => {

    if (event.detail > 1) return
    const id = ++run.current
    go('confirm', true)
    const finish = (ok: boolean) => {
      if (run.current !== id) return
      setUndoFailed(false)
      go(ok ? 'succeed' : 'fail')
      announce(ok ? doneLabel : failedLabel)
    }
    settle(onConfirm, finish)
  }

  const undo = () => {
    setUndoing(true)
    settle(onUndo, (ok) => {
      setUndoing(false)
      setUndoFailed(!ok)
      announce(ok ? undoneLabel : undoFailedLabel)
      if (ok) go('end')
    })
  }

  const keyDown = (event: KeyboardEvent) => {

    if (event.repeat && (event.key === 'Enter' || event.key === ' '))
      event.preventDefault()
    if (event.key === 'Escape' && status === 'asking') {
      event.preventDefault()
      event.stopPropagation()
      go('cancel', true)
    }
  }

  const blur = (event: FocusEvent) => {
    const to = event.relatedTarget as Node | null
    if (rootRef.current?.contains(to)) return
    setFocused(false)

    if (to && status === 'asking') go('cancel', false)
  }

  const shownSize = textSize[size ?? 'default']

  let view: ReactNode
  if (status === 'rest') {
    view = (
      <Button
        data-focus-target=''
        variant={variant}
        size={size}
        onClick={() => go('press', true)}

        focusableWhenDisabled
        {...props}
      >
        {children}
      </Button>
    )
  } else if (status === 'asking' || status === 'working') {
    view = (
      <span
        role='group'
        aria-labelledby={questionId}

        className={cn(
          'inline-flex min-w-0 items-center gap-x-1.5 gap-y-2',
          over ? 'flex-nowrap' : 'flex-wrap',
        )}
      >
        <span
          id={questionId}
          className={cn(

            'min-w-0 flex-[1_1_auto] pe-0.5 font-medium',
            over ? 'whitespace-nowrap' : 'break-words text-pretty',
            shownSize === 'xs' ? 'text-xs' : 'text-sm',
          )}
        >
          {question}
        </span>
        <span className='flex shrink-0 items-center gap-1.5'>
          <Button
            data-focus-target={status === 'asking' ? '' : undefined}
            variant='ghost'
            size={shownSize}
            disabled={status === 'working'}
            onClick={(event) => {

              if (event.detail <= 1) go('cancel', true)
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            data-focus-target={status === 'working' ? '' : undefined}
            variant='destructive'
            size={shownSize}
            loading={status === 'working'}
            data-agent-confirm={confirmSentence ?? question}
            onClick={confirm}
          >
            {confirmLabel}
          </Button>
        </span>
      </span>
    )
  } else {
    const done = status === 'done'
    view = (
      <span className='inline-flex min-w-0 items-center gap-1.5'>
        <CutTooltip
          render={
            <span
              data-focus-target={done && !onUndo ? '' : undefined}
              tabIndex={-1}
              className={cn(
                'inline-flex min-w-0 items-center gap-1.5 rounded-[var(--control-radius,var(--radius-md))] px-[var(--control-padding,0.625rem)] font-medium focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden [&_svg]:size-4 [&_svg]:shrink-0',
                resultSize[shownSize],
              )}
            >
              {done && !undoFailed ? (
                <CheckIcon
                  aria-hidden
                />
              ) : (
                noticeIcon('error', undefined)
              )}
              <span data-cut className='min-w-0 truncate'>
                {done ? (undoFailed ? undoFailedLabel : doneLabel) : failedLabel}
              </span>
            </span>
          }
        />
        {done && onUndo ? (
          <Button
            data-focus-target=''
            variant='ghost'
            size={shownSize}
            loading={undoing}
            onClick={undo}
          >
            {undoLabel}
          </Button>
        ) : null}
        {done ? null : (
          <Button
            data-focus-target=''
            variant='ghost'
            size={shownSize}

            data-agent-confirm={confirmSentence ?? question}
            onClick={confirm}
          >
            {retryLabel}
          </Button>
        )}
      </span>
    )
  }

  return (

    <span
      ref={rootRef}
      data-slot='confirm-button'
      data-status={status}
      className={cn('inline-flex max-w-full min-w-0', over && 'relative', className)}
      onKeyDown={keyDown}

      onMouseDown={(event) => {
        if (status === 'asking' && !(event.target as Element).closest('button')) {
          event.preventDefault()
        }
      }}

      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={blur}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {over ? (

        <span aria-hidden className={cn(buttonVariants({ variant, size }), 'invisible')}>
          {children}
        </span>
      ) : null}
      {/* A block, so a question that wraps onto a second line grows the height on `layout` too. */}
      <Swap
        align={over ? 'end' : 'start'}
        block
        id={viewOf(status)}
        className={cn(
          over ? 'absolute end-0 top-0 rounded-[var(--control-radius,var(--radius-md))]' : 'max-w-full',
          over &&
            status !== 'rest' &&
            'z-1 bg-(--confirm-button-surface,var(--background))',
        )}
      >
        {view}
      </Swap>
    </span>
  )
}

function confirmStatus(status: ConfirmStatus, event: ConfirmEvent): ConfirmStatus {
  switch (event) {
    case 'press':
      return status === 'rest' ? 'asking' : status
    case 'cancel':
      return status === 'asking' ? 'rest' : status
    case 'confirm':
      return status === 'asking' || status === 'failed' ? 'working' : status
    case 'succeed':
      return status === 'working' ? 'done' : status
    case 'fail':
      return status === 'working' ? 'failed' : status
    case 'end':
      return status === 'done' || status === 'failed' ? 'rest' : status
  }
}

function viewOf(status: ConfirmStatus) {
  return status === 'working' ? 'asking' : status
}

const confirmAskingGroupClassName = 'group/confirm-asking'

const hiddenWhileAskingClassName =
  'group-has-[[data-slot=confirm-button]:not([data-status=rest])]/confirm-asking:invisible'

export { ConfirmButton, confirmAskingGroupClassName, confirmStatus, hiddenWhileAskingClassName, viewOf }
export type { ConfirmEvent, ConfirmStatus }

export default ConfirmButton
