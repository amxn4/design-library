"use client"

import { SegmentedControlIndicator, SegmentedControlItem as SegmentedControlItemPrimitive, SegmentedControl as SegmentedControlPrimitive } from "@ui-sdk/react/segmented-control"
import { type ComponentProps, createContext, type ReactNode, use, useEffect, useMemo, useRef, type Ref, type RefCallback, type RefObject, useLayoutEffect, useState, Children, cloneElement, Fragment, isValidElement, useCallback, useId } from "react"
import { cn } from "@/lib/utils"
import { XIcon } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"
import { mergeProps, type PartProps, renderElement } from "@ui-sdk/react/primitive"

// ---- inlined from registry/lib/grip.ts ----
/**
 * The bar a handle shows to say it can be dragged: the Drawer's, on top of
 * its sheet, and the Resizable's, on the line between panels. It darkens
 * while the pointer is over the handle, marked `group/grip`. A handle sets
 * its length and thickness, since it runs across or along.
 */
export const gripClassName =
  'bg-muted-foreground/30 group-hover/grip:bg-muted-foreground/50 block shrink-0 rounded-full transition-[background-color,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-[background-color] motion-reduce:ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] forced-colors:bg-[CanvasText]!'

// ---- inlined from registry/lib/refs.ts ----
/**
 * One ref callback that sets every ref given, so a part can measure its own
 * element and still pass it to a ref of the caller's. Each ref's cleanup, a
 * callback's own or the null an object ref is set back to, runs when the
 * element goes.
 */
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

/**
 * Marks an element as mounted a frame after it first paints, so `data-mounted:`
 * can hold back entrances that would otherwise play on page load. The mark is
 * off while the element is under `display: none` and back once it is drawn
 * again, since an element shown again takes its starting style anew: a Text
 * diff in a tab faded in every word each time the tab opened.
 */
export function markMounted(node: HTMLElement | null) {
  if (!node) return undefined
  hiding ??= new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (!(target instanceof HTMLElement) || !marked.has(target)) continue
      // Written only when it changes: a write of the same value is still a mutation, which a flow reads as a change inside its row.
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

/**
 * Styles the document now, so what was just set is where a transition starts
 * from, or the look an element is painted with before it moves. Returns the
 * style it read, which no caller needs.
 */
export function commitStyles(el: Element) {
  return getComputedStyle(el).transitionProperty
}

/** Whether a picture has loaded and can be drawn, as one from the cache already has when it mounts. */
export function imageLoaded(image: HTMLImageElement) {
  return image.complete && image.naturalWidth > 0
}

// ---- inlined from registry/lib/resize.ts ----
const runs = new WeakMap<object, number>()

/**
 * Starts a new run on `key`, and returns whether it is still the latest: a
 * change that comes mid-way starts another, and the older one must then leave
 * the size alone.
 */
export function startRun(key: object): () => boolean {
  const run = (runs.get(key) ?? 0) + 1
  runs.set(key, run)
  return () => runs.get(key) === run
}

const sizeRuns = new WeakMap<object, Partial<Record<Size, object>>>()

/**
 * Starts a new run of `element`'s `size`, and returns whether it is still the
 * latest. A newer run of the same size ends it, and so does `startRun(element)`,
 * which ends every size's run at once; a run of the other size doesn't, so a
 * box's width and height move together, as in a Swap that holds a block.
 */
export function startSizeRun(element: object, size: Size): () => boolean {
  const keys = sizeRuns.get(element) ?? {}
  sizeRuns.set(element, keys)
  keys[size] ??= {}
  const ownLatest = startRun(keys[size])
  const elementRun = runs.get(element) ?? 0
  return () => ownLatest() && (runs.get(element) ?? 0) === elementRun
}

/**
 * The id of a Web Animation a component plays in step with one of its CSS
 * transitions. Its duration comes from a role's variable or the transition's
 * own, so the feel re-times it too.
 */
export const FOLLOWS_TRANSITION = 'follows-transition'

/** A CSS time, such as a `--motion-press-duration` of `0.3s` or `300ms`, in ms; `fallback` when it is empty or not a time. */
export function cssTime(value: string, fallback: number) {
  const number = Number.parseFloat(value)
  if (!Number.isFinite(number)) return fallback
  return value.trim().endsWith('ms') ? number : number * 1000
}

/** A motion role's duration where `element` is, in ms, as the feel sets it; `fallback` outside a Kino theme. */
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

/** A computed CSS list split at its top-level commas: `linear(0, 1), ease` is two items. */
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

/**
 * How `property` moves in an element's computed transition: its duration in
 * ms and its easing, or null when it doesn't move, because it isn't listed or
 * has no duration (reduced motion, an instant open). A Web Animation played
 * on it with this timing follows the feel, as the transition would.
 */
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

/** The CSS transitions running on `element`, or inside it too with `subtree`, of one property, of several, or of any. */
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

/**
 * Resolves once the transitions running a frame from now (so the ones just
 * started exist) have ended or been turned round. Animations that aren't
 * transitions, such as a spinner's turn, don't count.
 */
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

/**
 * Resolves once no transition is left running, where `transitionsSettled`
 * resolves when the ones running now end or are turned round. A change that
 * comes mid-way turns them round into new ones, and this waits for those
 * too, so what leaves is let go only once it has finished leaving.
 */
export async function transitionsQuiet(
  element: Element,
  options?: { property?: string | readonly string[]; subtree?: boolean },
): Promise<void> {
  await transitionsSettled(element, options)
  while (runningTransitions(element, options).length > 0) {
    // oxlint-disable-next-line no-await-in-loop -- each wait is for the transitions that replaced the last
    await transitionsSettled(element, options)
  }
}

type Size = 'height' | 'width'

/** The size `element` is at now if it is moving, or `rest` if it isn't: a change mid-way goes on from where it is. */
export function sizeNow(element: HTMLElement, size: Size, rest: number): number {
  return runningTransitions(element, { property: size }).length > 0
    ? Number.parseFloat(getComputedStyle(element)[size])
    : rest
}

/**
 * Moves `element`'s height or width from `from` to `to` pixels on its own
 * transition. `write` sets the size (its style property unless given), and
 * `alongside` moves something with it: it is called with `true` while the
 * start is set with no transition, then `false` once things may move. It
 * resolves when the move has settled, with whether this run is still the
 * latest, so the caller can hand the size back to layout.
 */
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

/**
 * Makes `change` land at once: `element`'s transitions (or each one's, for
 * several) are off while it
 * runs, its style is read so the change is styled with none, and then its
 * inline `transition-property` is put back; its durations, delays and easings
 * are never touched. With `properties`, only those stop and the rest keep
 * running, such as a fade the change happens during, unless it transitions
 * `all`, which can't be split and stops whole. With
 * `subtree`, every element inside it stops too. Kept outside components: the
 * React Compiler drops the forced read written inside one, and then the
 * change animates.
 */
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
  // Reading one style styles the whole document, so every part, inside
  // too, takes the change, and drops a starting style, with none.
  for (const one of elements) commitStyles(one)
  for (const release of held) release()
}

function isList<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value)
}

/**
 * A transition list with each of `properties` replaced by a name nothing
 * animates. Each one keeps its place, so every other property keeps its own
 * duration.
 */
export function transitionsWithout(
  list: readonly string[],
  properties: readonly string[],
): string[] {
  return list.map((name) => (properties.includes(name) ? '--held' : name))
}

/**
 * Moves `surface` to `inner`'s height, or width, whenever that changes, on
 * the surface's own transition, then hands the size back to layout: a dialog
 * whose content grows, a list that filters, a number that gains a digit. A
 * change mid-way goes on from where it is. `moving` is called as each move
 * starts, with the sizes it moves between, and may return an `alongside` for
 * it (see `animateSize`); `settled` runs once a move has ended and no newer
 * one has started. Returns a function that stops following.
 */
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
    /** Whether this change takes the new size at once, with no move. */
    instant?: () => boolean
  } = {},
): () => void {
  // A width to the fraction of a pixel, as text has, so nothing jumps when layout takes it back.
  const measure = () =>
    size === 'height' ? inner.offsetHeight : inner.getBoundingClientRect().width
  const sides =
    size === 'height'
      ? (['borderTopWidth', 'borderBottomWidth', 'paddingTop', 'paddingBottom'] as const)
      : (['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight'] as const)
  // The surface's size for an inner one: with its own border and padding,
  // and no larger than its maximum, past which it doesn't move.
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
  // Under `display: none` it has no size to move from or to: a move under
  // way is dropped, and once drawn again it takes its size at once, rather
  // than growing from nothing each time a tab around it opens.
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
      // A move under way is dropped, and layout has the size.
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

/** `followSize` on the height. */
export function followHeight(
  surface: HTMLElement,
  inner: HTMLElement,
  options?: Parameters<typeof followSize>[3],
): () => void {
  return followSize(surface, inner, 'height', options)
}

/**
 * A copy of `element` no one can reach or read: no ids, hidden from screen
 * readers, inert, out of the flow and taking no pointer, with `style` on
 * top. For a copy that leaves in an item's place (`leaveAsCopies` in the
 * flow lib), or one that shows where a layout will land before it does.
 */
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

/** One hold per element, shared by everything that holds it. */
const holds = new WeakMap<HTMLElement, { frame: number; holders: number }>()

/**
 * Marks `element` `data-resizing` from each `hold()` until two frames after
 * the latest, so what changes meanwhile lands at once instead of gliding.
 * Holders of one element share the mark; the last to `stop()` clears it.
 */
export function holdResizing(element: HTMLElement) {
  const shared = holds.get(element) ?? { frame: 0, holders: 0 }
  holds.set(element, shared)
  shared.holders += 1
  let stopped = false
  return {
    hold() {
      element.dataset.resizing = ''
      cancelAnimationFrame(shared.frame)
      // Two frames: what places from a size measured by its own observer (ui-sdk's tab indicator) catches up a frame late.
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

/**
 * A ref that marks `element` `data-resizing` for two frames each time it changes
 * size, so what it places in `cqw` or `cqh`, which turn into pixels, moves at
 * once instead of gliding to the new size: a Slider's thumbs, a colour area's.
 */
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

/**
 * A panel that opens and closes on its height, on `layout`, its content
 * fading out on `exit` and in as it opens: the Accordion's and a
 * collapsible's. Set `--collapse-height` to the height ui-sdk gives it
 * (`--accordion-panel-height`, `--collapsible-panel-height`), and clip it.
 * With `data-instant` it opens, closes and grows at once, for a panel the app
 * moves on its own, such as a run's rows as the run starts and ends.
 */
export const collapseClassName =
  'h-(--collapse-height) transition-[height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] *:transition-opacity *:duration-[var(--motion-enter-duration,500ms)] *:ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-ending-style:h-0 data-ending-style:*:opacity-0 data-ending-style:*:duration-[var(--motion-exit-duration,400ms)] data-ending-style:*:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-starting-style:h-0 data-starting-style:*:opacity-0 data-instant:transition-none data-instant:*:transition-none motion-reduce:transition-none'

/**
 * Space above or below what a panel opens to, inside what it measures, so it
 * opens and closes with the panel and a closed panel takes none: the
 * Collapsible's and the Alert's `gap`.
 */
export const collapseGapClassNames = {
  none: '',
  before: 'pt-[var(--surface-gap,1rem)]',
  after: 'pb-[var(--surface-gap,1rem)]',
} as const

export type CollapseGap = keyof typeof collapseGapClassNames

/** Whether two lists of widths differ anywhere by half a pixel or more, or in length. */
export function widthsChanged(from: readonly number[], to: readonly number[]): boolean {
  return (
    from.length !== to.length ||
    from.some((width, index) => Math.abs(width - to[index]) >= 0.5)
  )
}

/** A table's columns, as the cells of its first row, in the header if it has one. */
export function columnCells(table: HTMLTableElement) {
  return [...((table.tHead?.rows[0] ?? table.rows[0])?.cells ?? [])]
}

/** The width of each of a table's columns now, in px. */
export function columnWidths(table: HTMLTableElement) {
  return columnCells(table).map((cell) => cell.getBoundingClientRect().width)
}

/**
 * The width of each cell in a row whose cells span `spans` columns, from
 * the columns' `widths`: each cell is as wide as the columns it spans.
 */
export function spanWidths(widths: readonly number[], spans: readonly number[]) {
  let column = 0
  return spans.map((span) => {
    const width = widths.slice(column, column + span).reduce((sum, next) => sum + next, 0)
    column += span
    return width
  })
}

/**
 * Moves a table's columns to their new widths on the header cells' own width
 * transition whenever rows come or go, then hands the widths back to layout:
 * the column whose widest value just left narrows, and the ones beside it
 * widen, in place of jumping. While they move the table is laid out fixed,
 * so a column can be narrower than what just came into it, and marked
 * `data-columns-moving`, for its cells to clip what they hold until it fits. The
 * columns are its first row's cells, in the header if it has one. Returns a
 * function that stops following.
 */
export function followColumns(table: HTMLTableElement): () => void {
  const widths = (row: HTMLTableCellElement[]) =>
    row.map((cell) => cell.getBoundingClientRect().width)
  const sum = (list: number[]) => list.reduce((total, next) => total + next, 0)
  const hold = (width: number | null) => {
    table.style.tableLayout = width === null ? '' : 'fixed'
    table.style.width = width === null ? '' : `${width}px`
    table.toggleAttribute('data-columns-moving', width !== null)
  }
  // The widths last laid out: once rows have changed, layout already has the new ones.
  let last = widths(columnCells(table))
  const sizes = new ResizeObserver(() => {
    if (!table.hasAttribute('data-columns-moving')) last = widths(columnCells(table))
  })
  const watch = () => {
    sizes.disconnect()
    for (const cell of columnCells(table)) sizes.observe(cell)
  }
  const changes = new MutationObserver((records) => {
    // Rows in the table's own sections, not copies of them in a layer.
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
    // Its narrower width: a table wider than its box grows to its columns.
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

/**
 * Keeps an open collapsing panel on its content's height. ui-sdk sizes the
 * panel while it opens and closes, then leaves it at `auto`, so content that
 * grows or shrinks after that would jump: this moves the panel to the new
 * height on its own transition, then hands it back to `auto`. Content that is
 * itself moving, such as a nested panel opening, is followed frame by frame
 * instead. `variable` is the height ui-sdk writes
 * (`--accordion-panel-height`). A column that changes width re-flows the
 * text, and the panel follows that at once. Returns a function that stops
 * following.
 */
export function followPanelContent(
  panel: HTMLElement,
  content: HTMLElement,
  variable: string,
): () => void {
  const write = (value: string) => panel.style.setProperty(variable, value)
  // The size the panel last followed, so steps too small to act on add up.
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
      // A move of the panel's own that is still running stops where it is.
      startRun(panel)
      write('auto')
      return
    }
    // The panel's own padding (the Accordion's room for a focus ring) sits around the content.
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
      // Closed meanwhile: the height is ui-sdk's again.
      if (!latest || !panel.hasAttribute('data-open')) return
      if (panel.style.getPropertyValue(variable) === `${target}px`) write('auto')
    })
  })
  observer.observe(content)
  return () => observer.disconnect()
}

// ---- inlined from registry/lib/reduce-motion.ts ----
/**
 * Whether motion should be reduced where `element` is: the device asks for
 * it, or the motion preference does (`data-motion='reduce'` on the element
 * or above it, as the `motion-reduce:` variant reads it). Without an
 * element, for the whole page.
 */
export function reducesMotion(element?: Element | null) {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (element ?? document.documentElement).closest("[data-motion='reduce']") != null
  )
}

/**
 * Calls `onChange` when motion may have stopped or started being reduced:
 * the device's setting changed, or `data-motion` changed anywhere on the
 * page, or another of `attributes`, such as `data-feel`. For
 * `useSyncExternalStore` with `reducesMotion`. Returns what stops it.
 */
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

// ---- inlined from registry/lib/scroll.ts ----
/*
 * What a box that scrolls shows about it: which sides hide content past
 * them, for a sticky column to draw its edge, as a wide Table does, and
 * it takes focus while its content is larger than it, so the keyboard can
 * scroll it, as a panel's body and a Table do. And what moves as the page
 * scrolls past it, as the Hero's product shot does.
 */

/**
 * The nearest box that scrolls `element` up and down, or `null` when it's
 * the page: one whose overflow scrolls and whose content is taller than it.
 */
export function scrollerOf(element: Element): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight)
      return node
  }
  return null
}

/** How much of the next item shows past one that scrolled into view, in pixels. */
const REVEAL_PEEK_PX = 32

/**
 * Which sides of a box scrolled `scrollLeft` of `max` hide content past
 * them. In right to left the browser counts `scrollLeft` from 0 down to
 * `-max`.
 */
export function hiddenSides(scrollLeft: number, max: number, rtl: boolean) {
  const left = rtl ? max + scrollLeft : scrollLeft
  // A scroll position can rest a fraction of a pixel short of its end.
  return { left: left > 1, right: max - left > 1 }
}

/**
 * Writes the visible width of `scroller` as `--scroller-width`, for what
 * must stay in view as it scrolls sideways (a caption), and marks it
 * `data-scrolled` while it is scrolled down from its top, for a sticky
 * header to show it, and `data-edge-start` and `data-edge-end` while
 * content is hidden past that side, for a sticky column to draw its edge.
 * It follows the scroll and any change of size of the box or of `content`.
 * Returns a function that stops following.
 */
export function followEdges(
  scroller: HTMLElement,
  content: Element | null = scroller.firstElementChild,
): () => void {
  // What was last written, so a scroll that changes nothing restyles nothing.
  const written = new Map<string, string>()
  const write = (property: string, value: string) => {
    if (written.get(property) === value) return
    written.set(property, value)
    scroller.style.setProperty(property, value)
  }
  // Read when the box is laid out again or a `dir` changes, never on a scroll,
  // where a style read would restyle the page each frame.
  let rtl = getComputedStyle(scroller).direction === 'rtl'
  // Read once a frame, after whatever else moves the scroll in it: a mark that
  // shows and goes again within the frame restyles the scroller twice for nothing.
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
    // Every read before any write, which would make the next read lay the page out again.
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

/**
 * The focus ring of a scroll region, for the box around it: drawn over the
 * region's content, which would cover a ring of its own, and inside the box,
 * which may clip what is outside. Forced colours draw it as an outline.
 */
export const scrollRegionRingClassName =
  'relative after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] has-[>[role=region]:focus-visible]:after:ring-3 has-[>[role=region]:focus-visible]:after:ring-ring/50 has-[>[role=region]:focus-visible]:after:ring-inset forced-colors:has-[>[role=region]:focus-visible]:after:outline-2 forced-colors:has-[>[role=region]:focus-visible]:after:-outline-offset-2'

/** Whether a box's content is larger than the box, by more than a rounding error, either way. */
export function overflows(box: {
  scrollWidth: number
  clientWidth: number
  scrollHeight: number
  clientHeight: number
}) {
  return box.scrollWidth - box.clientWidth > 1 || box.scrollHeight - box.clientHeight > 1
}

/**
 * The props of a box while its content is larger than it: it takes focus,
 * or the keyboard couldn't scroll it, as a region named by the element whose
 * id `labelledBy` finds. `axis` is the way it scrolls. When it stops
 * scrolling while focused, focus moves to what `refocus` finds, so it isn't
 * lost.
 */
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

  // Before the first paint, so it is there when a dialog picks what to focus.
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
      // It is about to lose its place in the tab order: focus stays nearby.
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

/** Frames with nothing moving before an element held at the top is let go. */
const SETTLE_FRAMES = 4

/**
 * The line an element held at the top of its scroller stops at, in the
 * viewport: the scroller's top, lowered by its `scroll-padding-top` (a sticky
 * header) and the element's `scroll-margin-top`, and `gap` more.
 */
export function topEdge(element: Element, gap = 0): number {
  const scroller = scrollerOf(element)
  return (
    (scroller ? scroller.getBoundingClientRect().top : 0) +
    topInset(element, scroller) +
    gap
  )
}

/**
 * How far below its scroller's top (the page's, without one) an element
 * scrolled to the top stops: the scroller's `scroll-padding-top`, for a
 * sticky header, and the element's `scroll-margin-top`, in pixels.
 */
export function topInset(element: Element, scroller: Element | null): number {
  return (
    (Number.parseFloat(
      getComputedStyle(scroller ?? document.documentElement).scrollPaddingTop,
    ) || 0) + (Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0)
  )
}

/**
 * Keeps `element` from rising past `line` while heights inside `watch` move,
 * as answers above it close: it rides up to the line and waits there while
 * its scroller scrolls under it. A scroll on its way to it goes on until the
 * element reaches the line. It lets go once nothing has moved for a few
 * frames. Kept outside components: the React Compiler drops the forced reads
 * written inside one.
 */
export function holdAtEdge(element: Element, watch: Element, line: number) {
  const scroller = scrollerOf(element)
  whileHeightsMove(watch, scroller, () => {
    if (!element.isConnected) return false
    const over = element.getBoundingClientRect().top - line
    if (over < -0.5) (scroller ?? window).scrollBy({ top: over, behavior: 'instant' })
    return true
  })
}

/** Whether a height transition runs on `watch` or inside it. */
function heightsMoving(watch: Element) {
  return runningTransitions(watch, { property: 'height', subtree: true }).length > 0
}

/**
 * Calls `step` once a frame, from the next, while heights inside `watch`
 * move or `scroller` (the page, when null) scrolls, and stops once nothing
 * has moved for a few frames, or when `step` returns false. A step sees each
 * frame of a height transition, so what it keeps in place never lags one.
 * Returns a function that stops it sooner, and when it has stopped.
 */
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

/**
 * How far to scroll a row so an item shows with 32px of its neighbour, in
 * pixels (negative scrolls left); 0 when it already does. An item wider
 * than the row keeps its own start in view.
 */
export function revealBy(
  row: { left: number; right: number },
  item: { left: number; right: number },
) {
  const before = item.left - row.left - REVEAL_PEEK_PX
  const after = item.right - row.right + REVEAL_PEEK_PX
  const by = before < 0 ? before : after > 0 ? Math.min(after, before) : 0
  return Math.abs(by) < 1 ? 0 : by
}

/**
 * How far to scroll a list down (negative scrolls up) to bring an item in
 * sight: as `revealBy` does when some of it shows, so an item in view stays
 * put and one an edge cuts moves just clear of it, and to the
 * list's middle when none of it shows.
 */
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

/**
 * The scroll jumps when motion is reduced, by the device or by the motion
 * preference (`data-motion='reduce'`, as the `motion-reduce:` variant reads
 * it), or when the morph role takes no time: `instant`, never `auto`, which
 * would take a `scroll-behavior: smooth` set on the scroller.
 */
export function revealBehavior(scroller: HTMLElement): ScrollBehavior {
  const reduced =
    reducesMotion(scroller) || roleDuration(scroller, 'morph', Number.NaN) === 0
  return reduced ? 'instant' : 'smooth'
}

/**
 * Scrolls `element` into sight once it and every box around it stop moving,
 * so an item that glides into a list, or into a column that is opening,
 * comes into view where it lands rather than where it is on the way.
 */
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

/**
 * For a row of items that outgrows its column, as the Tabs' list and a
 * range's two dates: scrolls the picked item (the one that gains `picked`, such as `data-active`) or the
 * focused one into view with a little of its neighbour, so the next can be
 * seen. Returns a function that stops following.
 */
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

/**
 * Where a scroll-linked move starts and ends, in px of scrolling: it starts
 * when the element's top is `from` of the way down the scroller's view (1 is
 * its bottom edge) and ends at `to`. A move that would start before the top
 * of the page starts there, so an element at the top of a page begins it from
 * its first state. Nothing, when the page can't scroll far enough for the
 * move to read as one.
 */
export function scrollLinkedRange({
  top,
  view,
  max,
  from,
  to,
}: {
  /** The element's top, in px from the start of the scroller's content. */
  top: number
  /** The scroller's visible height, in px. */
  view: number
  /** How far the scroller scrolls, in px. */
  max: number
  from: number
  to: number
}): { start: number; end: number } | null {
  if (max <= 0 || view <= 0) return null
  const start = Math.round(Math.min(max, Math.max(0, top - from * view)))
  const end = Math.round(Math.min(max, Math.max(0, top - to * view)))
  // Less than a tenth of a screen of scrolling would make it a jump.
  if (end - start < view * 0.1) return null
  return { start, end }
}

/**
 * A move that only slides, from `from` to `to` (each a translation in CSS
 * px), set on whole device pixels: both ends rounded to one at `ratio` device
 * pixels per CSS pixel, and how many steps of one device pixel the move takes
 * along its longer axis. A layer the compositor moves by a fraction of a
 * pixel is resampled and its text goes soft, so a slow drift steps from pixel
 * to pixel instead. Nothing when it doesn't move a whole pixel.
 */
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

/** Where `frame` would put `element`, when all it does is slide it; otherwise `null`. */
function translationOf(element: HTMLElement, frame: Keyframe) {
  const probe = element.animate([frame], { fill: 'forwards' })
  const transform = getComputedStyle(element).transform
  probe.cancel()
  const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform)
  const slides =
    matrix.is2D && matrix.a === 1 && matrix.b === 0 && matrix.c === 0 && matrix.d === 1
  return slides ? { x: matrix.e, y: matrix.f } : null
}

/** A move's keyframes, on whole device pixels when it only slides at the scroll's own rate. */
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
      // A level at each pixel from one end to the other, both ends included.
      easing: `steps(${stepped.steps + 1}, jump-none)`,
    },
    { ...end, transform: at(stepped.to) },
  ]
}

/** An element's top in the page, from layout alone, so a transform on it or above it doesn't move it. */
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

/**
 * An element's top in its scroller's content, in pixels from the content's
 * start, from layout alone: the scroll position and any transform, such as
 * an entrance's rise, leave it where it is.
 */
export function contentTop(element: HTMLElement, scroller: HTMLElement) {
  return pageTop(element) - pageTop(scroller) - scroller.clientTop
}

/**
 * Moves `ref`'s element from `from` to `to` as the page scrolls it into
 * view, on the scroll itself, off the main thread: a scroll timeline on the
 * element that actually scrolls it, never the nearest box that clips, which
 * would hold a `view()` timeline still. The move is placed again only when
 * where it starts or ends changes, and follows a feel or a reduced-motion
 * preference set after load. Where the page can't scroll far enough for the
 * move, the element rests at `to`. Where motion is reduced, or the browser has
 * no scroll timelines, nothing moves it: it rests where its own CSS puts it, so
 * a starting pose set in CSS for the first paint sits under
 * `motion-safe:supports-[animation-timeline:scroll()]:`. A move that only
 * slides, at the scroll's own rate, steps from one device pixel to the next,
 * so the text in it stays sharp wherever the scroll stops.
 */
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
    /** Where the element's top sits in the view, as a share down it, when the move starts and ends. */
    range: readonly [number, number]
    /**
     * How the move follows the scroll: `settle` on the `layout` role's curve
     * without its overshoot, quick at first and easing into place, or `even`,
     * at the scroll's own rate, for layers that drift at a depth.
     */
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
      // A box that scrolls it, or else the page.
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
      // A screen of another density, or a zoom, moves the device pixels the move steps on.
      const ratio = window.devicePixelRatio || 1
      if (ratio !== watched) {
        watched = ratio
        resolution?.removeEventListener('change', schedule)
        resolution = window.matchMedia(`(resolution: ${ratio}dppx)`)
        resolution.addEventListener('change', schedule)
      }
      // Read again each time, so a distance set in a variable above it follows a change.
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
        // Too little scroll for the move: it rests where it would end.
        animation = element.animate([keyframes.at(-1) ?? end], {
          fill: 'forwards',
        })
        return
      }
      // In scroll px, so content that grows below the element moves nothing.
      const rangeStart = `${offsets.start}px`
      const rangeEnd = `${offsets.end}px`
      animation = element.animate(keyframes, {
        timeline: timelineOf(scroller),
        rangeStart,
        rangeEnd,
        fill: 'both',
      })
    }
    // At most once a frame, however many changes arrive in it.
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(place)
    }

    place()
    // Where the move starts and ends shifts when anything changes size: the
    // window, the page or the element.
    const resizes = new ResizeObserver(schedule)
    resizes.observe(element)
    resizes.observe(document.body)
    // The view's own height changes without the page's size: a phone's
    // address bar, or a window made shorter.
    window.addEventListener('resize', schedule)
    // A feel or a reduced-motion preference can be set on any element above it.
    const preferences = new MutationObserver(schedule)
    preferences.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-feel', 'data-motion'],
      subtree: true,
    })
    // So can a variable the move reads, such as how far it goes. An observer of
    // its own: observing <html> again would replace the watch above.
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

/** One scroll timeline per scroller, shared by every move it drives. */
const timelines = new WeakMap<Element, ScrollTimeline>()

function timelineOf(scroller: Element) {
  let timeline = timelines.get(scroller)
  if (!timeline) {
    timeline = new ScrollTimeline({ source: scroller, axis: 'block' })
    timelines.set(scroller, timeline)
  }
  return timeline
}

// ---- inlined from registry/lib/panel.tsx ----
/*
 * What Dialog, Alert dialog, Drawer and a Popover shown as a sheet
 * share: the dim, a box that follows its content's height, the close
 * button, the handle, and the header, title, description, body and footer. Each component names its own parts with
 * `data-slot`; the parts the panel itself looks for carry `data-panel`
 * (`body`, `footer`, `handle`), so the same selectors work in all four. A
 * component that brings its own footer into a panel, as a command menu in a
 * dialog does, marks the element around it `data-panel=parts`.
 */

/**
 * The dim behind a panel. It blurs what is behind it where the browser can.
 * iOS: an absolute backdrop as tall as the screen covers the whole visible
 * viewport, a fixed one doesn't.
 */
export const panelDimClassName =
  'fixed inset-0 isolate z-50 bg-black/15 supports-backdrop-filter:backdrop-blur-xs supports-[-webkit-touch-callout:none]:absolute supports-[-webkit-touch-callout:none]:min-h-dvh dark:bg-black/45'

/** The dim behind a dialog, which fades in and out with it. A drawer's follows the drawer instead. */
export const panelOverlayClassName = cn(
  panelDimClassName,
  'transition-opacity duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-starting-style:opacity-0',
)

/**
 * The same dim and blur behind a popup ui-sdk shows as a sheet, such as a
 * Popover on a phone: ui-sdk paints the `::backdrop` of the sheet's host, its
 * parent, with `--sheet-backdrop`, and fades it in and out.
 */
export const panelSheetBackdropClassName =
  '[--sheet-backdrop:--alpha(var(--color-black)/15%)] dark:[--sheet-backdrop:--alpha(var(--color-black)/45%)] supports-backdrop-filter:[*:has(>&[data-presentation=sheet])::backdrop]:backdrop-blur-xs'

/**
 * No dim and no blur behind such a sheet, for a popup that brings its own
 * dim, such as a tour's cutout: ui-sdk paints its own dim when
 * `--sheet-backdrop` is unset, so it is set clear.
 */
export const panelSheetClearBackdropClassName = '[--sheet-backdrop:transparent]'

/**
 * The dim over a dialog's surface while another dialog opens on top of it
 * (ui-sdk marks the content around the surface `data-nested-open`). Only the
 * content's own surface dims: the dialog on top sits inside it. A drawer's
 * dim follows the drawer on top instead (`drawer.tsx`).
 */
export const panelStackDimClassName =
  'before:pointer-events-none before:absolute before:inset-0 before:z-20 before:rounded-[inherit] before:bg-black/0 before:transition-colors before:duration-[var(--motion-enter-duration,500ms)] before:ease-[var(--motion-enter-fade-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] [[data-nested-open]>&]:before:bg-black/10 dark:[[data-nested-open]>&]:before:bg-black/40'

/**
 * A dialog's box on the screen's top layer: it rises `--dialog-rise` into
 * the centre, and steps back while another dialog is open on top of it. On a
 * screen under `sm` it is a sheet that slides up from the bottom edge. A
 * strip under it, in the colour the sheet ends in, covers the gap, the ring
 * and the shadow when a spring overshoots. Laid out `inline`, it sits above
 * its own dim, which ui-sdk then renders after it: one step over the dim's
 * `z-50`. Holds a `PanelSurface`.
 */
export const panelDialogClassName =
  'group/panel fixed inset-0 z-51 m-auto flex h-fit w-[calc(100%-(--spacing(8)))] max-w-md min-w-0 flex-col transition-[translate,scale,opacity] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] focus-visible:outline-hidden data-ending-style:translate-y-[calc(var(--dialog-rise,1rem)/2)] data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-[var(--motion-exit-duration,400ms)] data-ending-style:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-nested-open:scale-(--dialog-recede-scale,0.95) data-starting-style:translate-y-[var(--dialog-rise,1rem)] data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-[opacity] motion-reduce:data-ending-style:translate-y-0! motion-reduce:data-ending-style:scale-100! motion-reduce:data-ending-style:opacity-0! motion-reduce:data-starting-style:translate-y-0! motion-reduce:data-starting-style:scale-100! motion-reduce:data-starting-style:opacity-0! max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:origin-bottom max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:top-full max-sm:after:h-24 max-sm:after:bg-background max-sm:has-data-[panel=footer]:after:bg-(--panel-footer) max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-ending-style:opacity-100 max-sm:data-starting-style:translate-y-full max-sm:data-starting-style:scale-100 max-sm:data-starting-style:opacity-100'

/**
 * A panel's box on the bottom edge, as wide as the screen up to 40rem, its
 * top corners rounded. A strip under it, in its colour, covers the gap when
 * a spring overshoots. Starts with a `PanelHandle`.
 */
export const panelSheetClassName =
  'bg-background text-foreground relative flex w-full flex-col rounded-t-[var(--surface-radius-lg,var(--radius-2xl))] border-t text-sm shadow-xl after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-inherit forced-colors:outline'

/**
 * A popup of ui-sdk's shown as a sheet, such as a Popover's or a Select's on
 * a phone: on its content, as wide as the screen up to 40rem and clear of the
 * screen's top. Beside `panelSheetBackdropClassName`.
 */
export const popupSheetClassName =
  'data-[presentation=sheet]:max-h-[calc(100dvh-(--spacing(12)))] data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-160 data-[presentation=sheet]:self-center'

/** The panel of such a sheet, clear of the safe area at its foot. Starts with a `PanelHandle`. */
export const popupSheetPanelClassName = cn(
  panelSheetClassName,
  'pb-[env(safe-area-inset-bottom)]',
)

/** The bar at the top of a sheet that says it can be dragged. */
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

/**
 * The close button's place: 10px nearer the corner than the content, lower
 * under a drawer's handle. It hides while a picture flies over the panel
 * (`data-grow-covered`), at once, and fades in once it lands.
 */
export const panelCloseClassName =
  'in-data-grow-covered:opacity-0 in-data-grow-covered:transition-none text-muted-foreground absolute end-[calc(var(--surface-padding-lg,1.25rem)_-_10px)] top-[calc(var(--surface-padding-lg,1.25rem)_-_10px)] group-has-data-[panel=handle]/panel-surface:top-[calc(var(--surface-padding-lg,1.25rem)_-_10px_+_--spacing(3))]'

export function PanelCloseIcon() {
  return (
    <XIcon
      aria-hidden
    />
  )
}

/**
 * A dialog's surface. When its content changes height while it is open, the
 * box resizes and the footer stays on its bottom edge. `closeButton` goes
 * inside what scrolls, so it leaves with the header when the whole dialog
 * scrolls.
 */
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

/**
 * The header ends 6px short of the close button, by the room its surface
 * keeps for one (`panelCloseRoomClassName`), and sits closer under a
 * drawer's handle. Above a body it gives back the ring's room the body keeps.
 */
/**
 * The room a surface's header leaves for its close button. Every surface sets
 * it, so a dialog opened inside another takes its own, never its parent's.
 */
export const panelCloseRoomClassName =
  '[--panel-close-room:0px] data-close-button:[--panel-close-room:calc(var(--control-height-sm,2rem)-4px)]'

export const panelHeaderClassName =
  'flex shrink-0 flex-col gap-1.5 p-[var(--surface-padding-lg,1.25rem)] pe-[calc(var(--surface-padding-lg,1.25rem)+var(--panel-close-room,0px))] [[data-panel=handle]+&]:pt-2 [&:has(+[data-panel=body])]:pb-[calc(var(--surface-padding-lg,1.25rem)_-_--spacing(0.75))]'

/** A long unbroken word breaks rather than run out of the panel. `sm` sits in a bar beside smaller text, such as a chat's header. */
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

/**
 * The box around what scrolls between the header and the footer. It draws
 * the scroller's ring, inside, while the scroller takes focus, because the
 * scroller would clip a ring of its own.
 */
export const panelBodyFrameClassName = cn(
  'flex min-h-0 flex-1 flex-col',
  scrollRegionRingClassName,
)

/**
 * What scrolls between the header and the footer, its edges fading while
 * there is more past them (`useScrollRegion`).
 * A scroller clips what pokes past its edge, so it keeps a ring's width (3px)
 * above its content, and the header above it gives that much back: a focused
 * control on the first row keeps its whole ring, and nothing moves.
 */
export const panelBodyClassName = cn(
  'scrollbar-thin pt-0.75 min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-hidden',
)

export const panelBodyContentClassName =
  'flex flex-col gap-[var(--surface-gap,1rem)] px-[var(--surface-padding-lg,1.25rem)] pb-[var(--surface-padding-lg,1.25rem)]'

/**
 * A solid tint, `--panel-footer`: while the box resizes, the footer passes
 * over the content. On the bottom edge it runs on under the home indicator.
 */
export const panelFooterClassName =
  'relative flex shrink-0 flex-col-reverse gap-2 border-t bg-(--panel-footer) px-[var(--surface-padding-lg,1.25rem)] py-[var(--surface-padding,1rem)] transition-[translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] after:absolute after:inset-x-0 after:top-full after:h-[env(safe-area-inset-bottom)] after:bg-inherit motion-reduce:transition-none @xs:flex-row @xs:flex-wrap-reverse @xs:justify-end'

/** The footer's tint, set on the panel. */
export const panelFooterTint =
  '[--panel-footer:color-mix(in_oklab,var(--muted)_50%,var(--background))]'

const panelOf = (scroller: HTMLElement) =>
  scroller.closest<HTMLElement>('[role=dialog], [role=alertdialog]')

const panelTitleOf = (scroller: HTMLElement) =>
  panelOf(scroller)?.getAttribute('aria-labelledby')

/**
 * The props of a panel's body while its content is taller than it: it takes
 * focus as a region named by the panel's title, and hands focus to the panel
 * when it stops scrolling.
 */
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

/** While `follows`, the surface moves to the inner box's height whenever that changes. */
export function useFollowHeight(
  surfaceRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  follows = true,
) {
  useEffect(() => {
    const surface = surfaceRef.current
    const inner = innerRef.current
    if (!follows || !surface || !inner) return
    // The footer is already laid out at the new bottom edge, so it starts at
    // the old one and moves with the edge; where the whole panel scrolls, the
    // footer is inside what scrolls and stays.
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
          // The old bottom edge can be outside what scrolls on a short screen.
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

// ---- inlined from registry/components/kino/card.tsx ----
/*
 * A surface on the page that groups related content. It has the edge of the
 * Checkbox and Radio cards and the Accordion's card, the corner of every
 * surface, and the Dialog's title and description. Its parts keep the sides'
 * padding, so a `CardSection` runs to the edges.
 *
 * A card that leads somewhere puts a `CardLink` in its title: the link's hit
 * area stretches over the whole card, the card's border darkens on hover as a
 * choice card's does, and it takes the controls' ring while the link has
 * focus. The link's name stays the title, never the whole card's text.
 */

const cardVariants = cva(
  [
    'group/card relative flex min-w-0 flex-col gap-[var(--surface-gap,1rem)] py-[var(--surface-padding,1rem)] text-sm',
    // A footer, and a section at either end, reach the card's edge.
    'has-[>[data-slot=card-footer]:last-child]:pb-0 has-[>[data-slot=card-section]:first-child]:pt-0 has-[>[data-slot=card-section]:last-child]:pb-0',
  ],
  {
    variants: {
      variant: {
        default:
          'bg-card text-card-foreground rounded-[var(--surface-radius,var(--radius-xl))] border shadow-xs',
        // No surface: the parts keep their padding, for a card inside a frame of its own, such as a tile in a row.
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

/** The title, the description and an action. With a `CardAction`, the action takes the end of the first row. */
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

/** An `<h3>`, as a card usually sits under a section's `<h2>`; `render` gives it the page's level. */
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

/**
 * Its controls sit above a `CardLink`'s stretched area and still take the
 * pointer; the rest of it, such as a status badge, still leads to the link.
 */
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

/**
 * What runs to the card's edges: a picture, a list of rows, a table. First or
 * last, it also takes the card's corner. Give a picture its shape with an
 * Aspect ratio inside it, or a class such as `aspect-video`; one inside fills it.
 */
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
          // Rows meet a header's border, with no gap. `min-h-0` lets an `aspect-*` hold a taller picture to its ratio. Inside the border, its corner is the card's less the border's width.
          'relative min-h-0 min-w-0 overflow-clip [[data-slot=card-header].border-b+&]:-mt-[var(--surface-gap,1rem)] first:rounded-t-[calc(var(--surface-radius,var(--radius-xl))-1px)] last:rounded-b-[calc(var(--surface-radius,var(--radius-xl))-1px)] [&>img,&>video]:size-full [&>img,&>video]:object-cover',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

/**
 * Tinted, under a border, as the Dialog's footer is. Last in the card, it
 * reaches the bottom edge, and it meets a section above it. In a linked card,
 * its controls sit above the link's stretched area, as a `CardAction`'s do.
 */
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

/**
 * The link a card leads to, around its title's text. Its hit area covers the
 * whole card; a `CardAction` and a `CardFooter` sit above it.
 */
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
          // Its hit area lies over the card's border box, and draws the card's hover
          // border and focus ring on it, on `press` as the choice cards do.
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
// ---- inlined from registry/lib/run-progress.ts ----
const registered = new Set<string>()

/**
 * Registers custom properties, so a transition can run them or so they
 * don't inherit. Once per page for each name.
 */
export function registerProperties(properties: readonly PropertyDefinition[]) {
  if (typeof CSS === 'undefined' || !('registerProperty' in CSS)) return
  for (const property of properties) {
    if (registered.has(property.name)) continue
    registered.add(property.name)
    try {
      CSS.registerProperty(property)
    } catch (error) {
      // A second copy of this file on the page has registered it already.
      if (!(error instanceof DOMException && error.name === 'InvalidModificationError')) {
        throw error
      }
    }
  }
}

/** Registers `name` as a number from 0 to 1 that a transition can run, resting at 1. */
export function registerProgress(name: string) {
  registerProperties([{ name, syntax: '<number>', inherits: false, initialValue: '1' }])
}

/** How far `element`'s progress `name` is, read from its transition; 1 once nothing runs it. */
export function progressOf(element: Element, name: string): number {
  const value = Number.parseFloat(getComputedStyle(element).getPropertyValue(name))
  return Number.isFinite(value) ? value : 1
}

/**
 * Runs `element`'s progress `name` from 0 to 1 on its own transition, and
 * calls `frame` with it every frame, then with 1 and `done`. A run started
 * later on the same element ends this one. With no transition, as under
 * reduced motion, it calls `frame` with 1 at once. Kept outside components:
 * the React Compiler drops a forced style read written inside one.
 */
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

/** Ends the run on `element`, if any, where it is. */
export function stopProgress(element: Element) {
  startRun(element)
}

// ---- inlined from registry/lib/highlight.ts ----
/** Where the highlight is in its life. The layer carries it as `data-highlight`. */
export type HighlightState = 'hidden' | 'shown' | 'fading'

/** What happened: it was sent to an item, sent to none, or finished fading. */
export type HighlightEvent = 'item' | 'none' | 'faded'

/**
 * What the layer does: appear in place, slide to the item, start to fade,
 * finish hiding, or nothing.
 */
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

/** The state after `event`, and what the layer does to get there. */
export function highlightStep(
  state: HighlightState,
  event: HighlightEvent,
): readonly [HighlightState, HighlightStep] {
  return STEPS[state][event]
}

type Box = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left' | 'width' | 'height'>

/**
 * Where the highlight goes, in px from each edge of its layer, and the item's
 * four corners (top left, top right, bottom right, bottom left), so it takes
 * the item's exact shape. A pill's 9999px is capped at half the item's
 * shorter side, so a corner never animates from it. `scale` is how much the
 * group is drawn larger or smaller than it is laid out, as in a dialog that
 * scales in: the boxes are measured as drawn, and the highlight is placed in
 * the group's own px.
 */
export function highlightBox(
  layer: Box,
  item: Box,
  corners: readonly string[],
  scale = 1,
  outset: Outset = NO_OUTSET,
) {
  const cap = Math.min(item.width, item.height) / scale / 2
  // A corner drawn past its item is the item's corner grown by the same distance.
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

/** How far past its item a highlight is drawn, in px: top, right, bottom and left. */
export type Outset = readonly [number, number, number, number]

const NO_OUTSET: Outset = [0, 0, 0, 0]

/** A computed `translate` (`Xpx Ypx`, `Xpx`, or `none`) as x and y in px. */
export function translateOf(translate: string): readonly [number, number] {
  const [x = 0, y = 0] = translate
    .split(' ')
    .map((value) => Number.parseFloat(value) || 0)
  return [x, y]
}

/**
 * A computed `clip-path: inset(…)` as its top, right, bottom and left in px,
 * however many of the four it writes out; null when it isn't an inset.
 */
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

/**
 * Whether two placements put the highlight in the same place and shape, to
 * half a pixel: a row whose corners change as picked rows join is a new shape.
 */
export function sameBox(
  a: ReturnType<typeof highlightBox>,
  b: ReturnType<typeof highlightBox>,
) {
  return (['left', 'top', 'bottom', 'right', 'tl', 'tr', 'br', 'bl'] as const).every(
    (edge) => Math.abs(a[edge] - b[edge]) < 0.5,
  )
}

/**
 * Every box whose size can move `item` inside `group` without changing the
 * size of the item or the group: its ancestors' siblings, up to the group.
 * One section closing as another opens moves the rows of both and leaves the
 * list as tall as it was (2026-11-19: the docs sidebar's current page tint
 * stayed where the Blocks section's first row had been).
 */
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

/** Whether `item` is sliding into a new place on a translate transition. */
/**
 * The `translate` transitions sliding `item` into a new place: its own, and
 * those of the boxes around it inside `within`, such as a list's row that
 * glides when the list changes (the `flow` lib) with the item inside it.
 * Boxes from `within` up move the highlight's layer too, so they don't count.
 */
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

/**
 * Where `item` is, or where it is going while it slides there on a
 * `translate` transition: its box with those transitions seeked to their
 * end and straight back, in one task, so nothing is drawn in between. That
 * reads the end whatever the translate is written in, such as a `calc()`
 * with percentages, which can't be added up from outside.
 */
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

// Written out whole, once per role, so Tailwind finds every class.
const highlightClasses = {
  layout:
    'pointer-events-none absolute inset-0 opacity-0 [clip-path:inset(var(--highlight-top)_var(--highlight-right)_var(--highlight-bottom)_var(--highlight-left)_round_var(--highlight-tl)_var(--highlight-tr)_var(--highlight-br)_var(--highlight-bl))] [transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-[highlight=shown]:opacity-100 motion-safe:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),clip-path_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-safe:data-[highlight=fading]:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),clip-path_var(--motion-layout-duration,650ms)_var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
  morph:
    'pointer-events-none absolute inset-0 opacity-0 [clip-path:inset(var(--highlight-top)_var(--highlight-right)_var(--highlight-bottom)_var(--highlight-left)_round_var(--highlight-tl)_var(--highlight-tr)_var(--highlight-br)_var(--highlight-bl))] [transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-[highlight=shown]:opacity-100 motion-safe:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),clip-path_var(--motion-morph-duration,700ms)_var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:data-[highlight=shown]:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-safe:data-[highlight=fading]:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),clip-path_var(--motion-morph-duration,700ms)_var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]',
}

/**
 * The layer's classes: it fades in on `enter` and out on `exit`, slides on
 * `layout`, and changes colour (a press, a destructive row) on `press`. Under
 * reduced motion it only fades. Give it a colour, and a `z-` that puts it
 * behind or over the items.
 */
export const highlightClassName = highlightClasses.layout

/**
 * `highlightClassName` for a highlight that marks the pick, as a segmented
 * control's thumb: it moves on `morph`, as the Tabs' pill does, where one
 * that follows the pointer moves on `layout`.
 */
export const pickClassName = highlightClasses.morph

/** The tint of a row under the highlight. */
export const rowTintClassName = 'bg-foreground/5 dark:bg-foreground/7'

/**
 * A pick outside a track sinks: a grey a step deeper than the highlight's
 * tint, so the two never read as one, as a pressed Toggle, a menu's picked
 * radio row, the Sidebar's current page and the picked row of rows Tabs. It
 * needs a second cue beside it, such as a medium label or full ink against a
 * muted one. `sunkColorClassName` sets the grey as `--sunk`, for a class
 * under a state (`aria-checked:bg-(--sunk)`); `sunkClassName` fills with it.
 */
export const sunkColorClassName =
  '[--sunk:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--sunk:color-mix(in_oklab,var(--foreground)_16%,transparent)]'

export const sunkClassName = `${sunkColorClassName} bg-(--sunk)`

/**
 * The layer over a group of rows, as the Table's and the Tree's: a faint
 * tint over the rows, under nothing else.
 */
export const rowHighlightClassName = `${highlightClassName} z-20 ${rowTintClassName}`

/**
 * `tintedRowTextClassName` for a link or a button that takes a tint of its
 * own under the pointer, as an Item outside a group does.
 */
export const hoveredRowTextClassName =
  '[&:is(a[href],button)]:hover:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))]'

/**
 * A picked row's tint, as the Tree's and the Listbox's: the muted colour, and
 * the system's own colours under forced colours. On the row, which carries
 * `data-selected` when picked.
 */
export const pickedRowClassName =
  '[&[data-selected]]:bg-muted forced-colors:[&[data-selected]]:bg-[Highlight] forced-colors:[&[data-selected]]:text-[HighlightText] forced-colors:[&[data-selected]]:forced-color-adjust-none forced-colors:[&[data-selected]]:**:text-[HighlightText]'

/**
 * Muted text in a tinted row (picked, or under the highlight) is darker, so
 * it keeps 4.5:1 on the tint. On the row, picked when its list says so:
 * `data-selected`, `aria-selected`, a radio row's `aria-checked` or
 * `aria-current`.
 */
export const tintedRowTextClassName =
  '[&:is([data-selected],[aria-selected=true],[aria-checked=true],[aria-current=true])]:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))] [&[data-glided]]:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))]'

export interface Highlight {
  /** Where it is in its life. */
  readonly state: () => HighlightState
  /**
   * Sends it to `item`, or with null fades it out where it is. `from` is the
   * box it first appears on before sliding to `item`, used only when it
   * appears.
   */
  move: (item: HTMLElement | null, from?: Box) => void
  /**
   * Hides it for a popup that opens: at once (`instant`) when the popup had
   * gone, or from where it is when the popup opens again while it closes.
   */
  reset: (instant: boolean) => void
  /**
   * The group changed under it, as a list does when it filters: it goes with
   * its item to the item's new place, sliding when the item slides there and
   * at once when the item was simply laid out there. It fades once its item
   * has gone.
   */
  refit: () => void
  /**
   * Puts it on `item` at once, shown, with nothing moving or fading: where a
   * pick already is when the page paints.
   */
  jump: (item: HTMLElement) => void
  /** The item it is on, or null. */
  item: () => HTMLElement | null
  stop: () => void
}

/**
 * The window's variables, as lengths that don't inherit. Inherited, every
 * element inside the layer, such as a chart axis's copy of each name, has
 * its style worked out again on each step of the highlight.
 */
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

/**
 * Drives `layer` through its states. The item under it gets `data-glided`,
 * so what's inside can follow, and its `data-variant` is copied to the layer
 * (a destructive menu row tints it). It follows its item when the item or
 * the group changes size, and fades when the item goes. Kept outside any
 * component: the React Compiler can drop the forced style read it makes.
 */
export function createHighlight(
  layer: HTMLElement,
  { outset = NO_OUTSET }: { outset?: Outset } = {},
): Highlight {
  registerHighlightProperties()
  let state: HighlightState = 'hidden'
  let item: HTMLElement | null = null
  // Where it was last sent, from each edge of the layer.
  let placed: ReturnType<typeof highlightBox> | null = null
  // The item it fades out over, followed until it has faded, so it fades
  // where that item is even as the group changes size under it.
  let fadingOver: HTMLElement | null = null

  const measure = (box: Box, of: HTMLElement) => {
    const style = getComputedStyle(of)
    const area = layer.getBoundingClientRect()
    // Its laid-out width, unrounded and untouched by a transform: `offsetWidth`
    // rounds to whole px, which would read a group at rest as scaled.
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
    // A glide that was following its moving item hands over from where it is
    // drawn: the transition to the new place starts there, not at the end of
    // the pursuit, which the variables already hold.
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

  // A glide that goes on while the group changes size under it (a branch
  // above opening): the same move, for the time it had left, toward where its
  // item is now, retargeted each frame without starting again.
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
      // The layer's own end and bottom edges moved: where it started stays put.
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
    // Chromium holds a clip-path animation at its start while its keyframes
    // change every frame, unless its start time is set.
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

  /**
   * Moves with `on` as `slide` carries it: from where the slide started it,
   * offset by the slide's first `translate`, to where it ends, at the
   * slide's own time, easing and rate. The insets move in px as the
   * translate does, so the highlight stays on the item every frame. False
   * when the slide can't be read, and the highlight moves its own way.
   */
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

  // The boxes around the item it is on, watched for a size change that moves it.
  let around: Element[] = []
  // A box stops being watched only once nothing it is watched for still needs it.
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
      // Where the item is drawn now, which is not yet where it is going
      // when it slides into a new place.
      place(from ?? next.getBoundingClientRect(), next)
      // Painted where it appears before it may slide.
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
    // With no fade to wait for (a feel or a test that takes no time), it has faded now.
    if (step === 'fade' && !fadingOut()) send('faded', null)
  }

  const fadingOut = () => runningTransitions(layer, { property: 'opacity' }).length > 0
  const gliding = () =>
    pursuit !== null || runningTransitions(layer, { property: 'clip-path' }).length > 0

  const faded = (event: TransitionEvent) => {
    if (event.target === layer && event.propertyName === 'opacity') send('faded', null)
  }

  let layerSize = [layer.offsetWidth, layer.offsetHeight]
  // A layer that changes size mid-glide (rows that leave shorten their table
  // at once) would move the edges its insets are measured from: the glide
  // goes on from where it is drawn, kept there against the new size.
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
    // A pursuit drawn over the variables would hide what this writes.
    stopPursuit()
    jump(() => {
      layer.style.setProperty('--highlight-top', `${drawn[0]}px`)
      layer.style.setProperty('--highlight-right', `${drawn[1] + wider}px`)
      layer.style.setProperty('--highlight-bottom', `${drawn[2] + taller}px`)
      layer.style.setProperty('--highlight-left', `${drawn[3]}px`)
    })
  }

  // Moves it at once, while a fade it is in keeps running.
  const jump = (write: () => void) =>
    withoutTransition(layer, write, {
      properties: ['clip-path', 'background-color'],
    })

  // Its item moved or changed size under it, not to a new item: on its way
  // there (a glide not yet done, or the item sliding to a new place), it turns
  // toward where the item is now, from where it is; at rest, it goes with the
  // item at once, since a transition restarted every frame (a branch above
  // closing) would hold it where it was until the move ends.
  const refit = (moving = false) => {
    const on = item ?? (state === 'fading' ? fadingOver : null)
    if (!on || state === 'hidden') return
    if (!on.isConnected) {
      if (item) send('none', null)
      return
    }
    // Fading over an item that moves, it goes on toward it if it was on its
    // way there, else with it at once: a transition started every frame
    // would hold it where it was.
    if (on !== item && !sliding(on, layer.parentElement)) {
      const next = measure(boxOf(on, layer.parentElement), on)
      if (placed && sameBox(placed, next)) return
      if (!(gliding() && pursue(on, 0, 0)))
        jump(() => place(boxOf(on, layer.parentElement), on))
      return
    }
    // Its item slides to a new place (a pinned row gliding up its list): it
    // goes with it, on the slide's own timing, so the two never part.
    const [slide] = slidesOf(on, layer.parentElement)
    if (on === item && slide && ride(on, slide)) return
    if (moving || sliding(on, layer.parentElement) || gliding()) {
      // A glide already following its moving item goes on following it.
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
    // Its item moved with the group while it glides there: the glide goes on.
    // Only when something moved: an item just observed reports its size at
    // once, and a pursuit started then would stand in for the glide.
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
  // The shape can change the item's corners without changing its size: the
  // highlight takes the new corners at once.
  const reshape = () => {
    if (!item || state === 'hidden' || !item.isConnected) return
    // A glide on its way keeps going; it takes the new corners where it lands.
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
  // The radius is a variable on the root's own style; watching style below
  // it would see the highlight's own writes.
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
    // Asked from outside when the items around may have changed, so it rewatches them.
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
      // Still on screen, it turns back from where it is. Out of sight, it hides
      // at once, so the next item it is sent to appears the way it did the
      // first time, in place of turning a fade round at full.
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

/**
 * Follows the row ui-sdk marks `data-highlighted` in a menu or a list, or the
 * row whose submenu is open. While the pointer is over `bounds` (the
 * popup, by default) the highlight stays where it is when no row is
 * highlighted, as when it crosses a separator or a label, or in the moment
 * between one submenu closing and the next opening, so it always slides on.
 * It fades once the pointer has left. A submenu's first highlight starts on
 * the row of the item that opened it. Over a popup kept mounted while
 * closed, it starts afresh on every open.
 */
/**
 * A popup's life as its rows' highlight sees it: `closing` once `data-open`
 * goes, `ending` while its exit runs, `closed` once that has ended.
 */
export type PopupPhase = 'closed' | 'open' | 'closing' | 'ending'

/**
 * The popup's next phase from its attributes now, and how its highlight
 * starts when it opens: `appear` after the popup had gone, `turn` (from where
 * it is) when it opens again before its close has ended. `endingChanged`: the
 * exit attribute came or went since the last look, which tells an exit
 * that ran between two looks (one with no transition) from one not yet begun.
 */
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

/** Whether a mutation added or removed an element, not just text. */
function elementsCameOrWent(record: MutationRecord) {
  return [...record.addedNodes, ...record.removedNodes].some(
    (node) => node instanceof Element,
  )
}

/** Whether a mutation added or removed rows, not just something inside one (a tick that mounts). */
function rowsCameOrWent(record: MutationRecord) {
  return [...record.addedNodes, ...record.removedNodes].some(
    (node) =>
      node instanceof Element &&
      (node.matches('[data-menu-row]') || node.querySelector('[data-menu-row]') !== null),
  )
}

/**
 * Whether the person's last move was a key rather than the pointer. A
 * highlight sent by a key jumps there: arrowing through a list many times a
 * day answers as fast as the key, while the pointer's glide shows where the
 * pointer went (Greg, 2026-11-28, from Emil Kowalski's "never animate
 * keyboard-triggered actions").
 */
let keyedLast = false
let watchingInput = false
function pressedKeyLast() {
  watchInput()
  return keyedLast
}

/** Starts telling keys from the pointer, once a page has a highlight, so the key that opens a menu counts. */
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
  // Before an area's own `pointerover`, which moves its highlight.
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

  // A submenu renders inside the list that opened it: its rows are its own highlight's.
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
      // Across a gap, a separator or a label the highlight holds; another
      // item in the list that took the highlight, such as a theme switcher's
      // icon, has a look of its own, so this one fades.
      if (!inside || ownRow(':scope [data-highlighted]')) highlight.move(null)
      return
    }
    if (first && opener) {
      // A submenu is placed a frame or two after it mounts; measured before
      // that, the item that opened it is in the wrong place.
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

  // A menu can stop pointer events while a submenu opens, which fires
  // `pointerleave` with the pointer still over it; the document still sees
  // every move. The box is the popup's, since a list that scrolls is
  // taller than what shows of it.
  const moved = (event: PointerEvent) => {
    const box = bounds.getBoundingClientRect()
    inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom
    if (!inside && phase === 'open' && !target()) highlight.move(null)
  }

  // Rows came or went, as in a list that filters: the highlight goes with its
  // row, or fades when no row is highlighted any more, wherever the pointer
  // is. Rows are looked at once every other observer has run, so a row that
  // is set sliding to its new place already is.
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

/**
 * What the pointer or focus is on, for `followPointer`: an item the
 * highlight lands on, something it doesn't (`none`: it leaves, as over a
 * disabled tab), or the space between items (`gap`: it stays where it is).
 */
export type HighlightTarget = HTMLElement | 'none' | 'gap'

/**
 * The item matching `selector` that `node` is in, inside `area`; a disabled
 * one is `none`. With `rows`, a row of the group that isn't an item, such as
 * an Item that doesn't act, is `none` too, and so is a disabled item that
 * lets the pointer through to its row.
 */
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

/**
 * Follows the pointer over the items of `area`, and with `focus`, the item
 * with visible focus; whichever moved last wins. Off them, it goes to the
 * `current` item (an open trigger), or fades. It stays where it is across a
 * gap. Touch moves nothing: there is no hover to show.
 */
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
  // The item whose popup just closed with focus still inside it: the popup
  // hands focus back once it has gone, so the highlight waits on the item
  // instead of fading and coming back.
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
    // A bar clears one trigger before it opens the next: wait a frame.
    frame = requestAnimationFrame(() => {
      // Only while focus is in the popup that is still closing.
      if (!target() && shown && document.activeElement?.closest('[data-ending-style]')) {
        held = shown
      }
      move(target())
    })
  }

  // Focus has gone somewhere, back to an item or not, or the pointer went down:
  // the item no longer waits.
  const release = () => {
    if (!held) return
    held = null
    // After the area's own focus handler, which may take the item.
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
    // What took focus may sit inside the item, as a row's checkbox does.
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
    // Focus moving to another item settles there on its own `focusin`.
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
  // Items came or went, as rows do in a table that sorts or grows: the
  // highlight goes with its item to the item's new place, once every other
  // observer has run, so an item set sliding there already is.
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
  // A pick changes a row's corners, as picked rows next to each other join
  // into one block: the highlight takes the shape its row has now.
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

/**
 * Keeps the highlight on the item that holds focus, as a date input's
 * segments do, whether focus came from a key or a press. It glides as a
 * press moves focus from item to item, jumps as a key does, and fades once
 * focus leaves them.
 */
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
    // Focus moving to another item settles there on its own `focusin`.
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

/**
 * Keeps the highlight on the picked item of a group that holds one choice,
 * as a segmented control's thumb: there when the page paints, sliding as
 * the pick changes and following its item at once when sizes change. It fades when
 * nothing is picked. `attributes` are the ones that change when the pick does, such as `data-checked`.
 * `outset` draws it past the item, as the edge under a pill's key.
 */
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
  // A pick made before the first frame, such as a saved value restored as the
  // page hydrates, is where the item starts: nothing moves on first paint.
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
  // Items that come or go change the boxes around the picked one.
  // Once every observer of the same change has run: a list that glides its
  // rows (the `flow` lib) has started their slides by then, and the
  // highlight goes with the picked one.
  let stopped = false
  const changed = new MutationObserver(() =>
    queueMicrotask(() => {
      if (stopped) return
      highlight.refit()
      sync()
    }),
  )
  // An item can also arrive already picked, as options that load late do.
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

// ---- inlined from registry/lib/pill.ts ----
/*
 * The look a row of choices shares, so the Tabs and the Segmented control
 * read as one family: a muted track, labels that darken on hover, a backdrop
 * that glides under the pointer, and a raised key that slides to the pick.
 * The key is a surface, never the primary colour, which stays for an action
 * and for a value, such as a Calendar's day.
 */

/**
 * The key's colours, as variables the track sets, so an item drawn before
 * the key is placed, or a group's own key, takes the same: its face, light
 * in light mode and a lighter grey than the track in dark, and its edge.
 */
const hoveredEdge =
  '[@media(hover:hover)]:has-[:is([data-selected],[data-checked],[aria-current=page]):hover]:[--pill-edge:color-mix(in_oklab,var(--foreground)_18%,transparent)]'

const pillKeyColors = `[--pill-key:var(--background)] dark:[--pill-key:color-mix(in_oklab,var(--foreground)_16%,var(--muted))] [--pill-edge:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--pill-edge:color-mix(in_oklab,var(--foreground)_14%,transparent)] ${hoveredEdge}`

/**
 * The key's colours for a row with no track, such as the Pagination's: an
 * outline Button's surface, its face opaque since it holds a copy of the
 * labels, and its edge the Button's border. Set them on the row.
 */
export const pillUntrackedKeyColors = `[--pill-key:var(--background)] dark:[--pill-key:color-mix(in_oklab,var(--input)_30%,var(--background))] [--pill-edge:color-mix(in_oklab,var(--foreground)_12%,transparent)] dark:[--pill-edge:var(--input)] ${hoveredEdge}`

/**
 * The track. Its 3px inset is shadcn's own: the pill covers it, so a spring
 * that overshoots at the first or last item still has room. Give it a
 * layout, with `pillRowClassName` inside.
 */
export const pillTrackClassName = `bg-muted overflow-hidden rounded-[var(--list-radius,var(--radius-lg))] ${pillKeyColors}`

/** The row of items, and the pill's copy of it, so every label sits exactly on its twin. */
export const pillRowClassName = 'gap-0.5 p-[3px]'

/**
 * An item: the control height less the track's inset on both sides, so the
 * track is as tall as a button. A track of another size, as a Toggle group's,
 * sets `--pill-height` to that size's control height. It clips what rolls in it up and down, such as
 * a tab's icon, as a Button does, so nothing it rolls adds to the row's
 * height, which a scroller would scroll and ui-sdk measures its indicator by. Its corner is the pill's, inside the
 * track's by about the inset, so its focus ring, the backdrop (which takes
 * the item's corners) and the pill share one shape.
 */
export const pillItemLayout =
  "inline-flex overflow-y-clip h-[calc(var(--pill-height,var(--control-height,2.25rem))_-_6px)] items-center justify-center gap-1.5 rounded-[max(0px,calc(var(--list-radius,var(--radius-lg))-2px))] px-[calc(var(--control-padding,0.625rem)_+_2px)] text-sm font-medium whitespace-nowrap select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

/**
 * An item's label colours and focus ring. A disabled item fades its label,
 * not itself, so its focus ring keeps its strength. Read-only items don't
 * answer hover. Forced colours drop the fade, so a disabled item there takes
 * the system's GrayText.
 */
export const pillItemClassName =
  'text-foreground/60 focus-visible:ring-ring/50 transition-[color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] not-data-disabled:not-data-readonly:hover:text-foreground focus-visible:ring-3 focus-visible:outline-hidden not-data-disabled:focus-visible:text-foreground data-disabled:text-foreground/30 forced-colors:data-disabled:text-[GrayText]'

/** The backdrop under the pointer: give it `highlightClassName`. */
export const pillBackdropClassName = 'bg-foreground/8 -z-10'

/**
 * The key: a raised light surface, and the labels it holds. It is opaque,
 * since it holds a copy of the labels over the real ones: in dark mode a
 * lighter grey than the track. Its colour reaches past its box, so a spring
 * that overshoots the first or last item keeps its round corners up to the
 * track's edge. Forced colours drop backgrounds and shadows, so there it
 * takes the system's highlight.
 */
export const pillClassName =
  'bg-(--pill-key) text-foreground shadow-[0_0_0_0.5rem_var(--pill-key)] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none'

/**
 * The key's edge: a layer under it, drawn past it by `pillEdgeOutset`, so it
 * shows as a hairline round the key and a pixel of fall below it, as a
 * small shadow would. A window that clips cuts a ring or a shadow, and a
 * filter would repaint every frame of the glide, so the edge is a layer of
 * its own on the same window. It darkens while the pointer is over the pick.
 */
export const pillEdgeClassName =
  'bg-(--pill-edge) shadow-[0_0_0_0.5rem_var(--pill-edge)] forced-colors:hidden'

/** How far the key's edge reaches past it, in px: a hairline, and a pixel more below. */
const pillEdgeOutset: Outset = [1, 1, 2, 1]

/**
 * Keeps a key and its edge on the picked item, as `followPick` does a
 * highlight: the key on the item, the edge `pillEdgeOutset` past it. For a
 * key drawn on `pickClassName` layers, as the Pagination's.
 */
export function followKey(
  area: HTMLElement,
  { key, edge }: { key: HTMLElement; edge: HTMLElement },
  options: { picked: () => HTMLElement | null; attributes: string[] },
) {
  const stopKey = followPick(area, key, options)
  const stopEdge = followPick(area, edge, { ...options, outset: pillEdgeOutset })
  return () => {
    stopKey()
    stopEdge()
  }
}

/*
 * A key whose window CSS places, as ui-sdk's Tabs and Segmented control
 * place their indicator: the indicator names its box as `--pill-window-top`,
 * `-left`, `-width` and `-height` (`[--pill-window-left:var(--active-tab-left,0px)]`),
 * and holds the edge and the key, each on these classes, with
 * `pillEdgeClassName` and `pillClassName`. Each window moves on `morph`;
 * give the indicator `group/pill-key`, and it moves at once while the
 * indicator says `data-activation-direction="none"`. The edge stays unseen
 * until the indicator is placed (`data-visible`), and reaches past the key
 * by the same lengths as `pillEdgeOutset`.
 */
const pillWindowMove =
  'absolute inset-0 transition-[clip-path] duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] group-data-[activation-direction=none]/pill-key:transition-none motion-reduce:transition-none'

/** The key's window, on the item. */
export const pillKeyWindowClassName = `${pillWindowMove} [clip-path:inset(var(--pill-window-top,0px)_calc(100%_-_var(--pill-window-left,0px)_-_var(--pill-window-width,0px))_calc(100%_-_var(--pill-window-top,0px)_-_var(--pill-window-height,100%))_var(--pill-window-left,0px)_round_max(0px,calc(var(--list-radius,var(--radius-lg))-2px)))]`

/** The edge's window: a pixel past the item, and two below it. */
export const pillEdgeWindowClassName = `${pillWindowMove} [clip-path:inset(calc(var(--pill-window-top,0px)_-_1px)_calc(100%_-_var(--pill-window-left,0px)_-_var(--pill-window-width,0px)_-_1px)_calc(100%_-_var(--pill-window-top,0px)_-_var(--pill-window-height,100%)_-_2px)_calc(var(--pill-window-left,0px)_-_1px)_round_calc(max(0px,calc(var(--list-radius,var(--radius-lg))-2px))_+_1px))] group-not-data-visible/pill-key:invisible`

/**
 * A pick that is a value, such as a Calendar's day, month or year: filled
 * in the primary colour, as a Checkbox's tick is. Its colour reaches past
 * its box as the key's does.
 */
export const pillFilledClassName =
  'bg-primary text-primary-foreground shadow-[0_0_0_0.5rem_var(--primary)] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none'

/**
 * A band's look, shared by every band across a run of picks (a Calendar's
 * week, a Time column's hours): the primary colour at 12%, 8% while the
 * range is still being picked, faded out when it covers nothing (`data-empty`).
 * It is as large as what it lies on and clipped to the run, so it grows and
 * shrinks on `layout` as an end moves; give it the clip.
 */
export const bandSurfaceClassName =
  'pointer-events-none absolute -z-10 rounded-[var(--control-radius,var(--radius-md))] bg-primary/12 transition-none duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] data-empty:opacity-0 data-empty:duration-[var(--motion-exit-duration,400ms)] data-preview:bg-primary/8'

// ---- inlined from registry/lib/swap.tsx ----
/*
 * Content that changes in place. The old content stays mounted until its exit
 * has played, the new content enters beside it, and the box follows the new
 * width. It moves on the `enter`, `exit` and `layout` roles.
 */

const componentIds = new WeakMap<object, number>()
let componentCount = 0

const LAZY = Symbol.for('react.lazy')

function typeName(type: unknown): string {
  if (typeof type === 'string') return type
  if (typeof type !== 'function' && (typeof type !== 'object' || type === null)) return ''
  // A Server Component hands a client component over in a new lazy wrapper on
  // every payload, so a wrapper's identity says nothing about what it holds.
  if ((type as { $$typeof?: symbol }).$$typeof === LAZY) return ''
  // By identity, because a production build renames components.
  let id = componentIds.get(type)
  if (id === undefined) {
    id = componentCount
    componentCount += 1
    componentIds.set(type, id)
  }
  return `#${id}`
}

const KEY_DEPTH = 8

/**
 * A string that changes when the content does: its text, which components its
 * elements are, their `key` and their plain props. Class names, styles and
 * handlers are left out, so rendering the same content again is no change.
 */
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

/**
 * Children as a flat list, with fragments opened. An element from inside a
 * fragment takes the fragment's key before its own, so the children of two
 * fragments in a mapped list never share a key.
 */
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

/** The text as the characters a reader sees, so an emoji or an accent is never cut in two. */
function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (part) => part.segment)
}

/** What two texts share at each end, and what differs between. */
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

/**
 * A width rounded up to the 1/64px layout works in. A computed width is
 * rounded to three decimals, which can be a hair under the real one, and
 * content held at that width wraps a line that fits (234.859px for 234.859375px).
 */
function fullPixels(width: number): number {
  return Math.ceil(width * 64 - 1e-6) / 64
}

/** The element's width as layout has it, which a scale on it or above it doesn't change. */
function layoutWidth(element: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(element).width) || 0
}

function releaseWidth(element: HTMLElement) {
  element.style.width = ''
  element.style.removeProperty('--swap-width')
  element.style.removeProperty('--swap-shrink')
  delete element.dataset.resizing
}

/**
 * Moves `element` from one width to another, then hands the width back to
 * layout. While it moves, `--swap-width` holds the content at its final
 * width, so nothing truncates or reflows on the way.
 */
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

/** The width the element had in the last frame, mid-transition or not. */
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

/** With `enabled`, the height the element had in the last frame, mid-transition or not. */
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

/** Calls `done` once every transition on `ref` and inside it has ended or been turned round. */
function useSettled(
  ref: RefObject<HTMLElement | null>,
  /** Waits again whenever this changes; nothing waits while it is empty. */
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
    // Transitions only: a spinner inside turns for as long as it shows.
    void transitionsSettled(element, { subtree: true }).then(() => {
      if (!cancelled) doneRef.current()
    })
    return () => {
      cancelled = true
    }
  }, [ref, pending])
}

// What changes only fades, with no scale or blur, so a swap costs one layer's
// opacity (Greg, 2026-11-30: lighter to draw, in Firefox most). A buyer's
// `--swap-roll`, on the box or anything above it, wins over the default each
// kind of box keeps in `--swap-default-roll`. With reduced motion nothing
// travels, so what leaves goes at once: two contents never fade over each
// other in one place. What leaves in the commit that moves its box, such as
// a row a flowing list puts elsewhere, is styled there for the first time,
// so it starts from shown.
const swapItemMotion =
  'transition-[opacity,translate] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] data-[phase=out]:opacity-0 data-[phase=out]:duration-[var(--motion-exit-duration,400ms)] data-[phase=out]:ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-fresh:starting:opacity-0 data-[phase=out]:starting:opacity-100 motion-reduce:data-[phase=out]:transition-none'

// What arrives waits for a fifth of the exit, so two labels never read at once.
// Under reduced motion what leaves goes at once, so there is nothing to wait for.
const swapWait =
  'motion-safe:data-[phase=in]:not-data-returned:delay-[calc(var(--motion-exit-duration,400ms)*0.2)]'

// What arrives waits until what leaves has mostly gone: content too large to
// read over itself, such as a form's steps, never shows two at once.
const swapWaitLonger =
  'motion-safe:data-[phase=in]:not-data-returned:delay-[calc(var(--motion-exit-duration,400ms)*0.6)]'

// Stepping out to a wider view, what leaves falls away and what arrives
// comes from nearer; stepping in, the reverse. `--swap-zoom` is the scale of
// the far end, and the near end is its inverse.
const swapZoom =
  'data-[depth=far]:data-[phase=out]:scale-(--swap-zoom,0.92) data-[depth=near]:data-[phase=out]:scale-[calc(1/var(--swap-zoom,0.92))] data-fresh:data-[depth=far]:starting:scale-(--swap-zoom,0.92) data-fresh:data-[depth=near]:starting:scale-[calc(1/var(--swap-zoom,0.92))] motion-reduce:[--swap-zoom:1]'

// What leaves goes up and what arrives comes from below; a change turned round
// goes back the way it came. Both move at once, like a counter.
const swapRoll =
  'data-[phase=out]:translate-y-[calc(var(--swap-roll,var(--swap-default-roll))*-1)] data-back:data-[phase=out]:translate-y-(--swap-roll,var(--swap-default-roll)) data-fresh:starting:translate-y-(--swap-roll,var(--swap-default-roll)) motion-reduce:[--swap-roll:0px]'

// Forward, what leaves goes towards the reading start and what arrives comes
// from the end, as the pages of a book; a change back goes the other way.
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
  /** Arrived after the first paint, so it may animate in. */
  fresh: boolean
  /** Leaves the way it came, because the change was turned round. */
  back?: boolean
  /**
   * With `slide`, which way it is offset at its far end: 1 towards the
   * reading end, -1 towards the start. What arrives starts there; what leaves
   * goes there.
   */
  side?: 1 | -1
  /**
   * With `zoom`, which way it is scaled at its far end: `near` larger, as if
   * closer, or `far` smaller.
   */
  depth?: 'near' | 'far'
  /** Came back while it was leaving, so it turns round at once with no wait. */
  returned?: boolean
}

/**
 * The items after the content changes to `key`. Content that comes back while
 * it leaves turns round, and what leaves then goes back the way it came.
 */
function swapTo(
  items: readonly SwapItem[],
  key: string,
  node: ReactNode,
  /** With `slide`, the way the change travels: 1 forward, -1 back. */
  trend?: 1 | -1,
  /** With `zoom`, whether the change steps `out` to a wider view or `in` to a closer one. */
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
    // What was showing leaves the way the change goes; what was already leaving keeps going.
    // A change with no slide never slides what leaves, however it once arrived.
    if (leaving && trend) out.side = trend === 1 ? -1 : 1
    else if (leaving) delete out.side
    // Stepping out, what leaves falls away and what arrives comes from nearer; stepping in, the reverse.
    // A change with no zoom never scales what leaves, however it once arrived.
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

/** The items once those in `left` have finished leaving; one that came back stays. */
function dropLeft(items: readonly SwapItem[], left: readonly string[]): SwapItem[] {
  return items.filter((item) => item.phase === 'in' || !left.includes(item.key))
}

/** False inside content that is leaving. */
const SwapShowingContext = createContext(true)

/**
 * Whether the content around it is leaving, so a part that registers itself
 * somewhere, such as one of ui-sdk's, can draw a still copy instead and leave
 * its place to the content that replaced it.
 */
function useSwapLeaving() {
  return !use(SwapShowingContext)
}

/**
 * Content as it last showed: what leaves keeps what it said at the end, as
 * content under one `id` (a line with a bar that grows) changes while it shows.
 * Text truncates on its line, or in a block, whose height follows its
 * content, wraps onto as many as it needs.
 */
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
        // oxlint-disable-next-line react/no-array-index-key -- the parts of one piece of content keep their order
        <span key={index} className='min-w-0'>
          {child}
        </span>
      ) : (
        // oxlint-disable-next-line react/no-array-index-key -- the parts of one piece of content keep their order
        // A label a `CutTooltip` around it can measure.
        <span key={index} data-cut className='min-w-0 truncate'>
          {child}
        </span>
      )
    ) : (
      child
    ),
  )
}

// An icon that changes rolls: the old one leaves upwards and the new one rises
// from below, fading as it goes. The travel is a share of the button's own
// height, the share Greg picked (about 20px for a default
// button at Balanced), so a small button's icon never leaves it empty. Outside
// a button it is a share of the control height.
const swapIconClassName =
  'shrink-0 overflow-x-clip [--swap-default-roll:calc(var(--button-height,var(--control-height,2.25rem))*0.55)]'

/**
 * A box whose content changes. When the children change (see `contentKey`),
 * the old ones fade out, the new ones fade in, and the box's width follows.
 * Content that comes back while it leaves turns round from where it is.
 * What changes fades, with no scale or blur. `--swap-roll` sets how far it rolls with `roll` and `--swap-slide` how far it
 * slides with `slide` and `--swap-zoom` how far it scales with `zoom`, on the box or anything above it; `--swap-gap` is the space between its parts.
 */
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
  /** Where content that is leaving sits in the box while the width changes. */
  align?: keyof typeof swapAlignment
  /**
   * Lets the box reach into its parent's padding, where content wider than
   * the box fades out while the width catches up, in place of a hard cut.
   */
  bleed?: boolean
  /** Rolls the content vertically, `--swap-roll` far, in place of fading it where it is. */
  roll?: boolean
  /**
   * Slides the content sideways, `--swap-slide` far, the way the change
   * travels: 1 forward, as to a next month, -1 back. Set it with each change.
   */
  slide?: 1 | -1
  /**
   * Scales the content the way the change goes, `--swap-zoom` far: `out` to
   * a wider view, as from days to months, or `in` to a closer one. Set it
   * with each change.
   */
  zoom?: 'in' | 'out'
  /**
   * What the content is, when it says so better than the content itself: a
   * line holding a progress bar is the same line while its value climbs, and
   * a month whose picked day moves is still that month. Content under one
   * `id` updates in place; a new `id` swaps it.
   */
  id?: string
  className?: string
  /** Takes its parent's width and stretches its content across it, such as a line with a bar that grows. */
  fill?: boolean
  /**
   * Holds a block of content, such as a month's grid: what leaves stays
   * where it was, from the top, and the box's height moves to the new
   * content's on `layout`, so what sits below follows instead of jumping.
   */
  block?: boolean
  /**
   * Holds a block that sits on the bottom edge of what holds it, such as a
   * chat's composer: the box takes the new content's height at once, what
   * leaves stays on the bottom edge, and what arrives rises or settles the
   * difference with a transform on `layout`. What sits above it, whose room
   * changes, is laid out once rather than on every frame of a height's move.
   */
  dock?: boolean
  /**
   * Holds what arrives until what leaves has mostly gone, sliding or not,
   * for content too large to read over itself, such as a form's steps.
   */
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
      // Content that leaves keeps the width it had, so text stays truncated
      // where it was and a row that wraps keeps its lines: the box's last
      // width at rest, or mid-move the width it was held at. Rounded up to
      // the whole pixel, since the box's width can fall a hair short of its
      // content's, and a row that wraps would break a line.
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

  // After the width, whose measuring would otherwise cut the height's move short.
  const lastHeight = useLastHeight(ref, block)
  useLayoutEffect(() => {
    const element = ref.current
    const from = lastHeight.current
    if (!element || from === null || !block) return
    let to = 0
    // Only the height stops to be measured: the width's move, just started, runs on.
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
      // The box is at its new height: the new content starts where the old top edge was, and moves the rest on the compositor.
      const content = element.querySelector<HTMLElement>(
        ':scope > [data-phase=in] > [data-slot=swap-content]',
      )
      if (!content) return
      withoutTransition(content, () => {
        content.style.transform = `translateY(${to - from}px)`
        content.getBoundingClientRect()
      })
      content.style.transform = ''
      // Clipped while it moves, so the content below the box's edge never makes what holds it scroll.
      const move = String(Number(element.dataset.docking ?? 0) + 1)
      element.dataset.docking = move
      void transitionsSettled(content, { property: 'transform' }).then(() => {
        if (element.dataset.docking === move) delete element.dataset.docking
      })
      return
    }
    // Clipped only while the height moves, so what leaves never shows past
    // the box as it shrinks, and a focus ring at its edge stays whole at rest.
    element.dataset.resizingHeight = ''
    // Its own move, kept when a list that flows puts the box's row back
    // elsewhere in the same commit (`registry/lib/flow.ts`).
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
        // Content that changes before the first paint has settled, such as an
        // icon that follows a saved theme once the page hydrates, takes its
        // place at once: nothing moves on load.
        'not-data-mounted:*:transition-none',
        // A box's width while it moves is its own: one inside another (a
        // button's icon in a moving label) never takes its parent's.
        '[--swap-shrink:initial] [--swap-width:initial]',
        fill ? 'flex w-full' : 'inline-flex',
        block && !dock
          ? 'transition-[width,height] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] data-resizing-height:overflow-y-clip motion-reduce:transition-none'
          : 'transition-[width] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none',
        // A block sits at the top, as what leaves it does, while the height moves; a dock sits on its bottom edge.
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
            // A control on its way out, such as a button, can't take focus.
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
              // An item keeps its slide when a change with none comes mid-way, so it turns from where it is.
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
  /** Arrived with a change, so it fades in. */
  fresh: boolean
  /** Put in already leaving, so it starts fully shown and fades out. */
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
  // Back across the same seam: the letters still leaving turn round.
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

/** Whether a `SwapText` cut short gives its whole text as a `title`: not inside a `CutTooltip`, which shows it. */
const SwapTextTitleContext = createContext(true)

type SwapTextMove = { text: string; from: number; to: number }

/** Who measures in a stack, and its last move. */
function swapTextStack() {
  let lead: string | null = null
  let last: SwapTextMove | null = null
  return {
    /** Leads the stack if no one does yet. */
    join: (id: string) => {
      lead ??= id
    },
    leave: (id: string) => {
      if (lead === id) lead = null
    },
    /** The lead's own move, or for the others, the lead's move to the same text. */
    move: (id: string, own: SwapTextMove): SwapTextMove => {
      if (lead === id) last = own
      return last?.text === own.text ? last : own
    },
  }
}

const SwapTextStackContext = createContext<ReturnType<typeof swapTextStack> | null>(null)

/** Copies of one text laid over each other: the first `SwapText` inside measures each change and the rest move with it. */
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

/**
 * Text that keeps what two values share. From "Save changes" to "Saved",
 * "Save" stays put, " changes" fades out and "d" fades in, and the width
 * between them follows. Text too long for its box truncates, with the whole
 * text as its `title`, or inside a `CutTooltip` in its tooltip: it says
 * whether it is cut with `data-cut`.
 */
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

  // Text that fits stays split once it has changed: joining it would re-kern
  // the seam and nudge the letters a fraction of a pixel.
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

  // The first in a stack to mount leads it; layout effects run in tree order.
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
      // Its own direction, so a label keeps its letter order in a page that reads the other way.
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

/**
 * An icon that rolls to `onIcon` when something turns on, such as a pressed
 * toggle or a picked tab, and back when it turns off.
 */
function SwapIcon({
  on,
  onIcon,
  slot,
  clip = false,
  children,
}: {
  on: boolean
  onIcon: ReactNode
  /**
   * The `data-slot` of the icon's box, such as `segmented-control-icon`, when
   * no part around it, such as ui-sdk's `ToggleIcon`, carries one.
   */
  slot?: string
  /**
   * Clips the roll at the icon's own box, for an icon with more beside it
   * than a control's edge, such as a line of text below in a taller row.
   */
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

/**
 * Focus that follows what a Swap brings in. Call the function it gives
 * before a change, then, once the change has rendered with a new `key`, the
 * first `[data-focus-target]` in `root` outside what is leaving (which is
 * inert) takes focus. With no argument it follows only when focus was inside
 * `root`, so it never pulls focus in from elsewhere. A change nobody called
 * it for, such as new data from the page, follows too when focus was on what
 * leaves, which would otherwise drop it to the page; `false` keeps it where
 * it is.
 */
function useSwapFocus(root: RefObject<HTMLElement | null>, key: unknown) {
  // Whether the next change follows, when it was asked; null to follow focus that is leaving.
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
      // It takes the place of what had focus, so nothing scrolls to it: a content still rising would scroll its column.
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
/*
 * One of a few options, picked from a row: ui-sdk's Segmented control, which
 * a form submits, drawn as the Tabs are, with the pill sliding to the pick.
 * A row wider than its column scrolls, as the Tabs' list does. `vertical`
 * stacks the options in a column, as the vertical Tabs do, labels read from
 * the start.
 */

const SEGMENT = '[data-slot=segmented-control-item]'

// The row and the pill's copy of it share this, so every label sits exactly on its twin.
const segmentedControlRow = cn(
  // The control's own `data-orientation`, and the pill's copy inside it.
  'flex w-max min-w-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col group-data-[orientation=vertical]/segmented-control:w-auto group-data-[orientation=vertical]/segmented-control:flex-col',
  pillRowClassName,
)

/** True inside the pill's copy of the row, where a segment is only its label. */
const SegmentedControlCopyContext = createContext(false)

/** The checked value, from ui-sdk's state, so the pill's copy of the row knows it. */
const SegmentedControlValueContext = createContext<string | null>(null)

/** Whether the segment around it is picked, for its icon. */
const SegmentedControlCheckedContext = createContext(false)

function SegmentedControl<Value extends string>({
  ref,
  className,
  children,
  orientation = 'horizontal',
  ...props
}: Omit<
  ComponentProps<typeof SegmentedControlPrimitive<Value>>,
  'className' | 'children' | 'orientation'
> & {
  className?: string
  children?: ReactNode
  /** A row, or a column read down its start edge. */
  orientation?: 'horizontal' | 'vertical'
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const groupRefs = useMemo(() => mergeRefs(markMounted, ref), [ref])
  const backdropRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    const group = backdropRef.current?.parentElement
    if (!scroller || !group || !backdropRef.current) return
    // Behind the segment under the pointer, or the one with visible focus.
    const stopHover = followPointer(group, backdropRef.current, {
      itemOf: itemMatching(group, SEGMENT),
      focus: true,
    })
    const stopRow = revealInRow(scroller, {
      item: SEGMENT,
      picked: 'data-checked',
    })
    return () => {
      stopHover()
      stopRow()
    }
  }, [])

  return (
    <div
      data-slot='segmented-control-track'
      className={cn(
        pillTrackClassName,
        // An invalid Field around it rings it, and adds a dashed outline in forced colours.
        'w-fit max-w-full group-data-invalid/field:ring-1 group-data-invalid/field:ring-destructive forced-colors:group-data-invalid/field:outline-2 forced-colors:group-data-invalid/field:outline-dashed',
        className,
      )}
    >
      <div
        ref={scrollerRef}
        data-slot='segmented-control-scroller'
        className={cn(
          'min-w-0',
          // A row wider than its column scrolls; a column grows down the page.
          orientation === 'horizontal' && 'scrollbar-thin overflow-x-auto',
        )}
      >
        <SegmentedControlPrimitive<Value>
          ref={groupRefs}
          orientation={orientation}
          className={cn(segmentedControlRow, 'group/segmented-control relative isolate')}
          {...props}
        >
          {(state) => (
            <SegmentedControlValueContext value={state.value}>
              {children}
              <span
                ref={backdropRef}
                aria-hidden
                data-slot='segmented-control-backdrop'
                className={cn(highlightClassName, pillBackdropClassName)}
              />
              {/*
               * The pill: as large as the row, and only its window moves, on `morph`. ui-sdk
               * measures the checked segment once the page runs: until then the window is
               * empty and the checked segment draws itself, and the first placement doesn't move.
               * Its end and bottom come from the segment's own size, as the Tabs' pill's do.
               */}
              <SegmentedControlIndicator
                // Whatever the row holds is copied here, so nothing in the copy may take focus.
                inert
                className='group/pill-key pointer-events-none absolute inset-0 z-10 [--pill-window-height:var(--segmented-control-indicator-height,100%)] [--pill-window-left:var(--segmented-control-indicator-left,0px)] [--pill-window-top:var(--segmented-control-indicator-top,0px)] [--pill-window-width:var(--segmented-control-indicator-width,0px)] group-data-disabled/segmented-control:opacity-50'
              >
                <span className={cn(pillEdgeWindowClassName, pillEdgeClassName)} />
                <span className={cn(pillKeyWindowClassName, pillClassName)}>
                  <span className={cn(segmentedControlRow, 'h-full')}>
                    <SegmentedControlCopyContext value={true}>
                      {children}
                    </SegmentedControlCopyContext>
                  </span>
                </span>
              </SegmentedControlIndicator>
            </SegmentedControlValueContext>
          )}
        </SegmentedControlPrimitive>
      </div>
    </div>
  )
}

const segmentLayout = cn(
  pillItemLayout,
  'shrink-0',
  // A column reads down its start edge, and a label longer than it wraps.
  'group-data-[orientation=vertical]/segmented-control:h-auto group-data-[orientation=vertical]/segmented-control:min-h-[calc(var(--control-height,2.25rem)_-_6px)] group-data-[orientation=vertical]/segmented-control:justify-start group-data-[orientation=vertical]/segmented-control:py-1.5 group-data-[orientation=vertical]/segmented-control:text-start group-data-[orientation=vertical]/segmented-control:whitespace-normal',
)

function SegmentedControlItem({
  className,
  children,
  ...props
}: Omit<
  ComponentProps<typeof SegmentedControlItemPrimitive>,
  'className' | 'children' | 'render'
> & {
  className?: string
  children?: ReactNode
}) {
  const checked = use(SegmentedControlValueContext) === props.value
  const content = (
    <SegmentedControlCheckedContext value={checked}>
      {children}
    </SegmentedControlCheckedContext>
  )
  if (use(SegmentedControlCopyContext)) {
    return <span className={cn(segmentLayout, className)}>{content}</span>
  }
  return (
    <SegmentedControlItemPrimitive
      className={cn(
        segmentLayout,
        pillItemClassName,
        // Until the page runs and the pill is placed, the pick draws itself.
        '[[data-slot=segmented-control]:not([data-mounted])>&]:data-checked:bg-(--pill-key) [[data-slot=segmented-control]:not([data-mounted])>&]:data-checked:text-foreground [[data-slot=segmented-control]:not([data-mounted])>&]:data-checked:outline-1 [[data-slot=segmented-control]:not([data-mounted])>&]:data-checked:-outline-offset-1 [[data-slot=segmented-control]:not([data-mounted])>&]:data-checked:outline-(--pill-edge)',
        className,
      )}
      {...props}
    >
      {content}
    </SegmentedControlItemPrimitive>
  )
}

/**
 * A segment's icon: `children`, and `checkedIcon` while the segment is
 * picked. It rolls to the other icon as a Tab's icon does. A segment whose
 * icon stays the same takes it as a plain child: rolling to itself shows
 * nothing change.
 */
function SegmentedControlIcon({
  checkedIcon,
  children,
}: {
  checkedIcon: ReactNode
  children: ReactNode
}) {
  return (
    <SwapIcon
      on={use(SegmentedControlCheckedContext)}
      onIcon={checkedIcon}
      slot='segmented-control-icon'
    >
      {children}
    </SwapIcon>
  )
}

export { SegmentedControl, SegmentedControlIcon, SegmentedControlItem }

export default SegmentedControl
