"use client"

import { MinusIcon, PlusIcon, MoveVerticalIcon, MoveHorizontalIcon, CircleXIcon, SearchIcon } from "lucide-react"
import { NumberInputControl as NumberInputControlPrimitive, NumberInputDecrement as NumberInputDecrementPrimitive, NumberInputGroup as NumberInputGroupPrimitive, NumberInputIncrement as NumberInputIncrementPrimitive, NumberInput as NumberInputPrimitive, NumberInputScrubAreaCursor as NumberInputScrubAreaCursorPrimitive, NumberInputScrubArea as NumberInputScrubAreaPrimitive, type NumberInputValueChangeReason } from "@ui-sdk/react/number-input"
import { type ComponentProps, createContext, type ReactNode, type TransitionEvent, use, useLayoutEffect, useMemo, useRef, useState, type Ref, type RefCallback, type SubmitEvent, type RefObject, useCallback, useContext, useEffect, useId, type PointerEvent, type CSSProperties } from "react"
import { cn } from "@/lib/utils"
import { Label as LabelPrimitive } from "@ui-sdk/react/label"
import { Field as FieldPrimitive, FieldDescription as FieldDescriptionPrimitive, FieldError as FieldErrorPrimitive, FieldGroup as FieldGroupPrimitive, FieldLabel as FieldLabelPrimitive, FieldLegend as FieldLegendPrimitive, FieldSet as FieldSetPrimitive } from "@ui-sdk/react/field"
import { InputGroup as InputGroupPrimitive, Input as InputPrimitive } from "@ui-sdk/react/input"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from registry/components/kino/label.tsx ----
const labelClassName =
  'flex items-center gap-2 text-sm leading-5 font-medium select-none group-data-disabled/field:opacity-50 peer-disabled:opacity-50 has-disabled:opacity-50'

/** Names any control by its `htmlFor` or by holding it, and a press on it reaches the control. */
function Label({
  className,
  ...props
}: Omit<ComponentProps<typeof LabelPrimitive>, 'className'> & { className?: string }) {
  return <LabelPrimitive className={cn(labelClassName, className)} {...props} />
}

export { Label, labelClassName }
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

// ---- inlined from registry/lib/settle.ts ----
/**
 * Runs `action` and calls `finish` with whether it worked, at once or when its
 * promise settles, and whether it had to wait for one: an action that answers
 * at once has nothing to show while it runs. A throw is a failure, and its
 * reason goes to `finish` too; a success passes on what the action gave back.
 * The Confirm button's action, the Inline edit's save, the Form's submit, the
 * Sign in block's requests and the Sign up block's resend share it.
 */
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

/**
 * Requests of which only the latest counts: `request` runs an action and
 * resolves with whether it worked and what it gave back, or with null once
 * a later request or `drop` has replaced it, such as when the person has
 * moved on. The Sign in blocks' flows share it.
 */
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
      /** Drops whatever is running: its answer is never used. */
      drop: () => {
        run.current += 1
      },
    }),
    [],
  )
}

// ---- inlined from registry/components/kino/field.tsx ----
/** What a form sends, by name: one entry's value, or every value when a name has several. */
type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>

/** Where the form's last submit is: sent and waiting, done, or turned down. */
type FormStatus = 'idle' | 'saving' | 'saved' | 'failed'

interface FormSubmission {
  status: FormStatus
  /** The values the last successful submit sent, and how many have succeeded. */
  saved: { values: FormValues; count: number } | null
  /** Rises with each `reset`, and every Field remounts on it. */
  revision: number
  /**
   * Why the last submit was turned down, for a part that says so, such as
   * the Save bar: the message of the first field it turned down that still
   * shows one, in the form's order. `null` once each is edited, and when
   * nothing was turned down, as after a throw. A turned-down submit leaves
   * `status` at `idle`: nothing broke, the fields say why.
   */
  problem: string | null
  /** The form element's `id`, for a part outside it that submits it, such as the Save bar's Save. */
  formId: string
  /** The form element, for a part that reads what it holds, such as the Save bar. */
  formRef: RefObject<HTMLFormElement | null>
  /**
   * Puts every Field back to its default value. Keep each control's
   * `defaultValue` on what was last saved, so this discards only what changed
   * since.
   */
  reset: () => void
}

const FormSubmissionContext = createContext<FormSubmission | null>(null)

/** The Form's submit and reset, for a part that saves it, such as the Save bar; `null` outside a Form. */
function useFormSubmission() {
  return useContext(FormSubmissionContext)
}

/** What a server turned down, by field name: each field shows its message. */
type FormErrors = Record<string, string | string[]>

/** Whether what a submit gave back is errors by field, and holds at least one. */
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

/** The errors a Field shows from its Form, and how a Field takes its own back once it is edited. */
const FormErrorsContext = createContext<{
  errors: FormErrors | undefined
  clear: (name: string) => void
} | null>(null)

/** What a field shows for its entry in a Form's errors: its lines as one, or `null` for none. */
function messageOf(message: FormErrors[string] | undefined): string | null {
  const text = Array.isArray(message) ? message.join(' ') : message
  return text ? text : null
}

/**
 * The message of the first field in `errors` that still shows one, by the
 * order of `names`, the form's controls' names. A name no control has and an
 * empty message mark no field, so they never lead. `null` once each field is
 * cleared.
 */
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

/**
 * Whether `name` takes a list in `form`, whatever it holds now: several
 * controls send under it (radios aside, which send one), or one that sends
 * several, such as a multiple select or a control's list of values.
 */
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

/**
 * What `form` sends, by name: a name that takes a list gives every value it
 * sends, even one, and any other its value.
 */
function formValues(form: HTMLFormElement, data = new FormData(form)): FormValues {
  const values: FormValues = {}
  for (const name of new Set(data.keys())) {
    const all = data.getAll(name)
    values[name] = all.length === 1 && !takesMany(form, name) ? all[0] : all
  }
  return values
}

/*
 * A native form, as ui-sdk's forms are: the browser checks each control
 * before a submit, and its Fields show why one fails. `onFormSubmit` takes
 * what the form sends and may return a promise: the form is saving until it
 * settles, and a second submit meanwhile is ignored. What it gives back may
 * be errors by field, which those fields show, and the first takes focus, as
 * a server turns down a value.
 */
function Form({
  onFormSubmit,
  onSubmit,
  errors,
  id: idProp,
  ref,
  children,
  ...props
}: ComponentProps<'form'> & {
  /** Runs with the form's values once every field is valid. A promise keeps the form saving until it settles; a rejection or a throw means it failed. Errors by field, such as `{ email: '…' }`, turn the submit down: they show on those fields, and the first still shown is `problem` until each is edited. */
  onFormSubmit?: (values: FormValues, event: SubmitEvent<HTMLFormElement>) => unknown
  /** Errors by field, such as a server's, shown on those fields until each is edited. */
  errors?: FormErrors
}) {
  const [refused, setRefused] = useState<FormErrors | null>(null)
  // The form's controls' names as the submit was turned down, for the order its fields' messages lead in.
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

  // Errors given from outside show until a field is edited, and again when new ones come.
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

  // The first field a submit turned down takes focus, as one the browser turns down does.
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
          // Turned down: nothing was saved, and each field says why.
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

/** The message a Field's Form gives it, from errors by field, for its FieldError to show. */
const RefusedContext = createContext<string | null>(null)

/**
 * The control a Field checks, outside any Field inside it: the input that
 * holds a control's check (`FieldCheck`), or else its first native control.
 */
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

/**
 * What a Field's controls send, outside any Field inside it: the value of the
 * input that holds a control's check, or else every native control's, with
 * a checkbox or radio only while it is on.
 */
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

/**
 * Sets the control's check: a control's own message, as a Phone input's for
 * a number it can't read, first, then what `validate` says of its values.
 */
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
  // Chrome reads a failing check as invalid; until the Field shows it, the control says it isn't.
  if (control.getAttribute('aria-invalid') !== 'true')
    control.setAttribute('aria-invalid', 'false')
}

/*
 * A field is a grid of rows: the label, the control, a detail row that is
 * empty unless a part such as a Password strength sits there, and a message
 * line under it, where the description and the error take turns. The error
 * rolls in as the description rolls out. A field with no description keeps
 * no line for an error: the line opens on `layout` as one arrives and closes
 * as it goes, so fields sit as close as their gap (Greg, 2026-11-17).
 */
function Field({
  className,
  name,
  invalid,
  validate,
  ref,
  ...props
}: Omit<ComponentProps<typeof FieldPrimitive>, 'className'> & {
  className?: string
  /**
   * Checks the control's value, as the browser checks `required`: a message
   * turns it down, and `null` passes. It shows once a submit has tried, and
   * follows the value from then on. `value` is what the control sends, empty
   * while it sends nothing; `values` is every value it sends, such as each
   * box ticked in a Checkbox group.
   */
  validate?: (value: string, values: string[]) => string | null | undefined
}) {
  const revision = useContext(FormSubmissionContext)?.revision ?? 0
  const formErrors = useContext(FormErrorsContext)
  const given = name ? formErrors?.errors?.[name] : undefined
  const refused = messageOf(given)

  // The check runs before the browser reads the control's validity: on each
  // edit, ahead of the Field's own listener, and after each render, so a
  // check that reads other state is up to date when the form submits.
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
  // On the element a Form's reset remounts too, by `revision`.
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
        // A Form's reset remounts it, so its control takes its default value again.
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
        // Once the message line measures itself, it sizes the row, and the
        // description only draws into it. It comes back after the error has
        // mostly gone, and leaves quickly when an error comes.
        'text-muted-foreground self-start pt-1.5 text-xs leading-5 transition-[opacity,translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] [grid-area:message] group-[:not(:has([data-slot=field-error]:not([data-ending-style])))]/field:delay-[calc(var(--motion-exit-duration,400ms)*0.35)] group-has-[[data-slot=field-error]:not([data-ending-style])]/field:pointer-events-none group-has-[[data-slot=field-error]:not([data-ending-style])]/field:opacity-0 group-has-[[data-slot=field-error]:not([data-ending-style])]/field:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] group-has-[[data-slot=field-message][data-measured]]/field:h-0 motion-safe:group-has-[[data-slot=field-error]:not([data-ending-style])]/field:-translate-y-(--field-message-roll,0.5rem)',
        className,
      )}
      {...props}
    />
  )
}

/*
 * The message line is as tall as what it shows: the error while there is
 * one, otherwise the description, or nothing. It moves to a new height on
 * the `layout` role, so an error makes room smoothly. Kept
 * outside the component: the React Compiler can drop side effects written
 * inside one.
 */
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

  // The first height is set at once, so nothing moves on first paint.
  withoutTransition(message, () => {
    measure()
    message.dataset.measured = ''
  })

  // Only what the line shows is watched: the error and the description, and
  // the field's own children coming and going. A control that changes as it
  // works, such as a list of uploads, never makes it measure.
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
    // A field laid out for the first time, such as one that skipped layout off screen
    // (`content-visibility: auto`), takes its height at once: there was nothing to move from.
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

/** The error's look, and how it rolls out: the copy that plays its exit has only this. */
const fieldErrorExitClassName =
  'text-destructive pt-1.5 transition-[opacity,translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] not-data-ending-style:delay-[calc(var(--motion-exit-duration,400ms)*0.35)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--motion-exit-duration,400ms)*0.5)] motion-safe:data-ending-style:translate-y-(--field-message-roll,0.5rem)'

/** The error's look, and how it rolls in and out; one already there when the page loads is simply there. */
const fieldErrorClassName = cn(
  fieldErrorExitClassName,
  'group-data-mounted/field-message:starting:opacity-0 motion-safe:group-data-mounted/field-message:starting:translate-y-(--field-message-roll,0.5rem)',
)

/**
 * Plays a leaving error's exit on its copy: the copy arrives where the error
 * was, even halfway in, and then takes its ending style, so the move turns
 * back from there.
 * Calls `done` at once when there is nothing to play: no exit runs, or the
 * same error is still shown, as when React's StrictMode remounts it.
 */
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
  // Reading its style commits the look it arrives with, for the exit to start from.
  commitStyles(copy)
  copy.style.removeProperty('opacity')
  copy.style.removeProperty('translate')
  copy.setAttribute('data-ending-style', '')
  if (copy.getAnimations().length === 0) done()
}

/** Where a leaving error was, for its copy to start from. */
type ErrorLook = { text: string; opacity: string; translate: string }

/** The error while ui-sdk shows it: as it goes, it hands its words and its look to the copy that plays its exit. */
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
      // Still in the page here, so its style is where its move had got to.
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
  /** Goes to the message line the error sits in. */
  className?: string
}) {
  const refused = useContext(RefusedContext)
  const text = refused ?? children
  // An error given as children shows while it is given.
  const given = text != null && text !== false && text !== ''

  // ui-sdk takes an error out of the page as it goes; a copy of its words,
  // hidden from screen readers, plays its way out in its place.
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
      // There before an error arrives, so a screen reader reads it out as it does.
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
              // One that never showed, still waiting to come in, just goes.
              if (!look.text || Number(look.opacity) < 0.05) return
              if (!messageRef.current?.isConnected) return
              leaves.current += 1
              setLeaving({ ...look, key: leaves.current })
            }}
          />
        )}
        {...props}
        // Without children, ui-sdk shows the browser's own message.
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

/** Stacks the fields of a set at the surface's gap; the set is what names and disables them. */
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
// ---- inlined from registry/components/kino/input.tsx ----
/*
 * A field's size, as variables its box sets and every part inside reads:
 * `--field-height` is the control's height inside the box's 1px borders, so
 * a field stands as tall as a Button of the same size; `--field-text` and
 * `--field-leading` are the value's text, and `--field-aside-text` and
 * `--field-aside-leading` the text beside it, such as a unit. Below `md`
 * the value is 16px, so a phone doesn't zoom in on it. The buttons in a box
 * keep their own size, as its icons do.
 */
const fieldSizes = {
  sm: '[--field-height:calc(var(--control-height-sm,2rem)-2px)] [--field-text:var(--text-base)] [--field-leading:var(--text-base--line-height)] md:[--field-text:var(--text-sm)] md:[--field-leading:var(--text-sm--line-height)] [--field-aside-text:var(--text-sm)] [--field-aside-leading:var(--text-sm--line-height)]',
  default:
    '[--field-height:calc(var(--control-height,2.25rem)-2px)] [--field-text:var(--text-base)] [--field-leading:var(--text-base--line-height)] md:[--field-text:var(--text-sm)] md:[--field-leading:var(--text-sm--line-height)] [--field-aside-text:var(--text-sm)] [--field-aside-leading:var(--text-sm--line-height)]',
  lg: '[--field-height:calc(var(--control-height-lg,2.5rem)-2px)] [--field-text:var(--text-base)] [--field-leading:var(--text-base--line-height)] [--field-aside-text:var(--text-base)] [--field-aside-leading:var(--text-base--line-height)]',
}

/** The value's text at its box's size, and at the default size with no box around it. */
const fieldTextClassName =
  'text-[length:var(--field-text,var(--text-base))]/[var(--field-leading,var(--text-base--line-height))] md:text-[length:var(--field-text,var(--text-sm))]/[var(--field-leading,var(--text-sm--line-height))]'

/** Text beside the value, such as a unit or a message, at its box's size. */
const fieldAsideTextClassName =
  'text-[length:var(--field-aside-text,var(--text-sm))]/[var(--field-aside-leading,var(--text-sm--line-height))]'

/*
 * The box every text control sits in: Input, Textarea, Input group, Number
 * input, Native select and the OTP input's slots. It reads its state from
 * the control inside it, so it works in a Field or on its own; a hidden
 * input that only holds a form's value, such as a File input's, isn't it.
 */
const inputBoxVariants = cva(
  "group/input relative flex min-w-0 items-center rounded-[var(--control-radius,var(--radius-md))] border border-input bg-transparent shadow-xs transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:has-focus-visible:border-destructive has-aria-invalid:has-focus-visible:ring-destructive/20 forced-colors:has-aria-invalid:outline-2 forced-colors:has-aria-invalid:outline-offset-1 forced-colors:has-aria-invalid:outline-dashed has-[:is(input:not([aria-hidden=true]),textarea,select):disabled]:pointer-events-none has-[:is(input:not([aria-hidden=true]),textarea,select):disabled]:opacity-50 has-[:is(input,textarea,select)[aria-disabled=true]]:opacity-50 dark:bg-input/30 dark:has-aria-invalid:border-destructive/70 dark:has-aria-invalid:has-focus-visible:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not(:is(button,[data-slot=button]):is([data-variant=default],[data-variant=destructive],[aria-pressed])_*)]:text-muted-foreground",
  {
    variants: { size: fieldSizes },
    defaultVariants: { size: 'default' },
  },
)

/** A box's size: `lg` stands as tall as a large Button, with its value at `text-base`. */
type InputBoxSize = NonNullable<VariantProps<typeof inputBoxVariants>['size']>

/**
 * The text inside a box, at the control's height. A search box hides the
 * browser's own clear button, which only some browsers draw and none lets us
 * style: a clear button is an `InputGroupButton`, as in the docs.
 */
const inputControlClassName = cn(
  '[&::-webkit-search-cancel-button]:appearance-none h-(--field-height) w-full min-w-0 flex-1 bg-transparent px-[var(--control-padding,0.625rem)] focus-visible:outline-hidden placeholder:text-muted-foreground read-only:text-muted-foreground',
  fieldTextClassName,
)

/** The value's face: `mono` for keys, codes and IDs. Its size stays the field's. */
const fieldFontVariants = cva('', {
  variants: { font: { sans: '', mono: 'font-mono' } },
  defaultVariants: { font: 'sans' },
})

/** A control's face, which `Input`, `Textarea` and the Input group's controls take. */
type FieldFont = NonNullable<VariantProps<typeof fieldFontVariants>['font']>

/**
 * A press on a box, outside its value and its buttons, puts the caret in the
 * value as the press starts, so a focused value never blurs and comes back.
 */
function focusControl(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget
  const target = event.target as HTMLElement
  // A popup opened from a part in the box, such as a currency picker's list,
  // sits inside it in the page: a press there isn't on the box.
  const inPopup = (element: Element) => {
    const popup = element.closest('[data-presentation]')
    return popup !== null && box.contains(popup)
  }
  if (target.closest('input, textarea, select, button, a, [data-slot*=scrub]')) return
  if (inPopup(target)) return
  // Not a part's own hidden input, such as a Combobox's or a field's form value.
  const control = [
    ...box.querySelectorAll<HTMLElement>(
      ':is(input, textarea, select):not([type=hidden], [aria-hidden=true])',
    ),
  ].find((each) => !inPopup(each))
  if (!control) return
  event.preventDefault()
  control.focus()
}

/**
 * The mark an invalid control shows, so an error isn't told by colour alone:
 * in a box whose control is invalid, or inside an invalid control, such as a
 * select's trigger.
 */
function InputInvalidIcon({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      ref={markMounted}
      data-slot='input-invalid-icon'
      aria-hidden
      className={cn(
        // It scales in on `enter` and out on `exit`, and turns back from
        // where it is; one that is invalid on page load is simply there.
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

/** ui-sdk's `<input>` alone, at the control's height, for a box of your own. */
function InputControl({ className, font, ...props }: InputControlProps) {
  return (
    <InputPrimitive
      className={cn(inputControlClassName, fieldFontVariants({ font }), className)}
      {...props}
    />
  )
}

/**
 * The box the input sits in, with its invalid mark; the props go to the
 * input, `className` and `size` to the box. `size` is the box's, never the
 * HTML attribute that sets an input's width in letters.
 */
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

/*
 * A field's Clear button, a ghost icon Button marked `data-field-clear`: it
 * fades in on `enter` and out on `exit` where it is, and turns back from
 * where it is; a press still answers on `press`. Scoped to its attribute, so
 * it wins over the Button's own transition. With less motion it doesn't
 * scale, so only the fade and colours move.
 */
const fieldClearClassName =
  'data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-field-clear:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),scale_var(--motion-press-duration,400ms)_var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),box-shadow_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:data-field-clear:[transition:opacity_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1)),color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),background-color_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),box-shadow_var(--motion-press-duration,400ms)_var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-ending-style:data-field-clear:[transition:opacity_var(--motion-exit-duration,400ms)_var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]'

/*
 * A search pinned above a popup's rows, as one line: its icon, then the text
 * at the large control's height, with a rule under it that takes the ring's
 * colour while the text has focus. The Command and the menus' search.
 */
const searchLineClassName =
  'flex shrink-0 items-center gap-2 border-b px-[calc(var(--control-padding,0.625rem)+0.25rem)] has-focus-visible:border-ring'

const searchLineInputClassName = cn(inputControlClassName, 'h-[var(--control-height-lg,2.5rem)] px-0')

/** The search line's icon. */
const searchLineIcon = (
  <SearchIcon
    aria-hidden
    className='text-muted-foreground size-4 shrink-0'
  />
)

export { fieldAsideTextClassName, fieldClearClassName, fieldFontVariants, fieldTextClassName, focusControl, Input, InputControl, InputInvalidIcon, inputBoxVariants, inputControlClassName, searchLineClassName, searchLineIcon, searchLineInputClassName }
export type { FieldFont, InputBoxSize }
// ---- inlined from registry/lib/roll.tsx ----
/*
 * Text that rolls when it changes, like an odometer: each character that
 * differs leaves one way and its replacement arrives from the other, up when
 * the value grew, at full strength so it reads while it moves. Under reduced
 * motion the old character goes at once and the new one fades in, so two
 * never show over each other. It is drawn for the eye only: give screen
 * readers the value beside it.
 */

const SLOTS = 3

/**
 * One character's place. Its three slots take turns: one character arriving
 * and up to two leaving. A character still arriving when the value changes
 * again leaves from where it got to, because it stays the same element.
 */
export interface RollColumn {
  id: number
  chars: string[]
  keys: number[]
  /** Which way each slot leaves, fixed when it starts to: 1 up, -1 down. */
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

/** Columns at rest, for a value that hasn't changed yet. Columns run from the value's end. */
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
  /** Above 0 when the value grew, below 0 when it shrank. */
  trend?: number
  /**
   * The value is typed: when it carries the last one on (a digit typed or
   * deleted at the end), it lines up from the start, so only that digit moves.
   */
  typed?: boolean
  /** How many characters come after the place the value lines up on, such as a number's decimals. */
  tail?: number
  /** The same for the value before. */
  wasTail?: number
  /** A digit that becomes another stays in its slot and spins to it. */
  spin?: boolean
}

/**
 * The columns once the value has changed: each column whose character differs
 * turns to its next slot. Places line up from the end, or `tail` characters
 * before it, so units stay over units and the decimal point stays where it
 * is. A typed value that carries the last one on lines up from the start.
 */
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
  // The column the old value lined up on, past its last one if it was shorter.
  const last = shown.length > 0 ? shown[shown.length - 1] : -1
  const anchor = shown[wasTail] ?? last + 1 + (wasTail - shown.length)
  // Where the value's last character goes; columns before it empty out.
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

/**
 * A digit's value and the code of its numbering system's zero, such as 7 and
 * the code of `0`, or of `٠` in Arabic-Indic. Null for anything else.
 */
export function digitOf(char: string): { value: number; zero: number } | null {
  if (!DIGIT.test(char)) return null
  const code = char.codePointAt(0) ?? 0
  let zero = code
  // A numbering system's digits are ten code points in a row, from its zero.
  while (code - zero < 9 && DIGIT.test(String.fromCodePoint(zero - 1))) zero -= 1
  return { value: code - zero, zero }
}

/** How many copies of the ten digits a spinning strip holds, so a spin either way stays on it. */
const SPIN_COPIES = 3

const wrap = (digits: number) => ((digits % 10) + 10) % 10

/**
 * Where a spinning strip goes, in digits from its top, to show `digit` from
 * `from`: forward through the digits after it when the value grew, back
 * through those before it when it shrank, round past 9 or 0 as a counter does.
 */
export function spinTarget(from: number, digit: number, trend: number): number {
  const at = wrap(from)
  const steps = trend >= 0 ? wrap(digit - at) : -wrap(at - digit)
  return Math.abs(steps) < 1e-6 ? from : from + steps
}

/** Where a strip is now, in digits from its top, part way through a spin or at rest. */
function spinNow(strip: HTMLElement): number {
  const step = (strip.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0
  const y = Number.parseFloat(getComputedStyle(strip).translate.split(' ')[1] ?? '0')
  return step > 0 && Number.isFinite(y) ? -y / step : 10
}

/**
 * Spins a strip to `digit`. It first moves, with no transition, to the same
 * place in its middle copy, which looks the same, so a spin cut short goes
 * on from where it is and never runs off the strip. Kept outside the
 * component: the React Compiler drops a forced reflow written inside one.
 */
function spinTo(strip: HTMLElement, digit: number, trend: number) {
  const now = spinNow(strip)
  const from = 10 + wrap(now)
  if (Math.abs(from - now) > 1e-3) {
    withoutTransition(strip, () => strip.style.setProperty('--roll-spin', String(from)))
  }
  strip.style.setProperty('--roll-spin', String(spinTarget(from, digit, trend)))
}

const columnWidthsLibRoll = new WeakMap<Element, number>()

/** What a column's width moves on: its grid track as it fills or empties, its width as its character changes width. */
const COLUMN_SIZES = ['grid-template-columns', 'width']

/**
 * Glides each column whose character became one of another width, such as K
 * to M or one currency sign to another, from its old width to its new one,
 * so what follows slides over rather than jumps. A column that fills or
 * empties glides on its own grid track instead. Each column is marked
 * `data-moving` while its width moves, the only time its character can be
 * wider than it. Kept outside the component: the React Compiler drops a
 * forced reflow written inside one.
 */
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
    // The run is kept on the sizer: one on the column would end the width glide's.
    const latest = startRun(sizer)
    column.dataset.moving = ''
    void transitionsQuiet(column, { property: COLUMN_SIZES }).then(() => {
      if (latest()) delete column.dataset.moving
    })
  }
}

/** A digit drawn as a strip of its numbering system's digits, which spins to the next one. */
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
    // Clipped to its own line, so a digit arriving or leaving shows none of its neighbours.
    <span className='relative inline-block [clip-path:inset(0_-1em)]'>
      <span className='invisible'>{char}</span>
      <span
        ref={ref}
        style={{ '--roll-spin': start } as CSSProperties}
        className='absolute inset-x-0 top-0 flex translate-y-[calc(var(--roll-spin)*-1lh)] flex-col transition-[translate] duration-[var(--motion-layout-duration,650ms)] ease-[var(--motion-layout-easing,linear(0,_0.0832,_0.2471,_0.4185,_0.5681,_0.6879,_0.7789,_0.8458,_0.8937,_0.9275,_0.9509,_0.967,_0.978,_0.9853,_0.9903,_0.9936,_0.9958,_0.9972,_0.9982,_0.9988,_0.9992,_1))] motion-reduce:transition-none'
      >
        {Array.from({ length: 10 * SPIN_COPIES }, (_, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- the strip's digits never move
          <span key={index}>{String.fromCodePoint(zero + (index % 10))}</span>
        ))}
      </span>
    </span>
  )
}

/**
 * How a column's width moves as a character arrives: it grows from nothing
 * when the column was empty, shrinks to nothing when the column empties, and
 * otherwise stays as wide as what arrives.
 */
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
    // Once every move has landed, the starting styles go, so a roll shown
    // again after it was hidden (a tab panel) doesn't play its arrival again.
    let current = true
    void transitionsQuiet(element, { subtree: true }).then(() => {
      if (current) setState((now) => (now === state ? { ...now, settled: true } : now))
    })
    return () => {
      current = false
    }
  }, [state])
  // Whether what last arrived is still on its way in.
  const arriving = state.rolled && !state.settled

  return (
    // Digits read left to right in every language, so the row doesn't flip in RTL.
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
        // The clip keeps a character on its way in out of the line's measured height.
        'inline-flex overflow-y-clip whitespace-pre select-none [clip-path:inset(0_-1em)]',
        className,
      )}
      {...props}
    >
      {state.columns
        .map((column) => {
          const shown = column.chars[column.arriving]
          // What holds the column open: its character, or the one leaving while it closes.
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
                // A column that fills or empties glides open or shut, so the rest slide over rather than jump.
                // It clips at its sides only while it moves, so a character in one still opening never shows
                // over its neighbour. At rest it doesn't: tight tracking puts a digit's ink at its box's edge,
                // and a clip there cut the last pixel off where text renders a little wider, as on Windows.
                // Its character fades as well, the way the room for it opens or closes.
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
                    // At rest, on first paint and once it has landed: nothing moves until the value changes.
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
/*
 * A number input whose digits roll when the value is stepped: by the
 * buttons, the arrow keys, the wheel, a scrub or an agent. Typing never rolls.
 */

/** The digits are still, or rolling up (`1`) or down (`-1`). */
type RollState = { phase: 'still' } | { phase: 'rolling'; trend: 1 | -1 }

const STILL: RollState = { phase: 'still' }

const STEP_REASONS = new Set<NumberInputValueChangeReason>([
  'increment-press',
  'decrement-press',
  'step-key',
  'wheel',
  'scrub',
  'imperative',
])

/** Whether a change of this reason, from `prev` to `next`, rolls the digits, and which way. */
function rollOf(
  reason: NumberInputValueChangeReason,
  next: number | null,
  prev: number | null,
): RollState {
  return isStep(reason) ? rollTo(next, prev) : STILL
}

/**
 * Whether a change of this reason stepped the value, by a button, a key, the
 * wheel, a scrub, or an agent or a controller setting it, rather than typing,
 * pasting or a form's reset.
 */
function isStep(reason: NumberInputValueChangeReason) {
  return STEP_REASONS.has(reason)
}

/** The roll from `prev` to `next`: none when either is empty or they are the same. */
function rollTo(next: number | null, prev: number | null): RollState {
  if (next === null || prev === null || next === prev) return STILL
  return { phase: 'rolling', trend: next > prev ? 1 : -1 }
}

/** The roll, the input's text the copy shows (null until it has been read), and how the copy says it has landed. */
const RollContext = createContext<{
  roll: RollState
  text: string | null
  settle: () => void
}>({
  roll: STILL,
  text: null,
  settle: () => {},
})

function NumberInput({
  className,
  onValueChange,
  onInput,
  onBlur,
  onKeyUp,
  ref,
  ...props
}: Omit<ComponentProps<typeof NumberInputPrimitive>, 'className'> & {
  className?: string
}) {
  const [roll, setRoll] = useState<RollState>(STILL)
  // The value it showed last. A parent that owns the value may change it on its own, as a pager's Next does: that rolls too.
  const [shown, setShown] = useState<number | null>(
    props.value === undefined ? (props.defaultValue ?? null) : props.value,
  )
  if (props.value !== undefined && props.value !== shown) {
    setShown(props.value)
    setRoll(rollTo(props.value, shown))
  }

  // The input's text, which ui-sdk writes itself, read once it has: after
  // ui-sdk's own effects on every render, and after a keystroke or a blur
  // reaches the root. The copy that rolls shows it.
  const root = useRef<HTMLDivElement>(null)
  const refs = useMemo(() => mergeRefs(root, ref), [ref])
  // Null until the first read, so the copy starts with the text and nothing rolls in on load.
  const [text, setText] = useState<string | null>(null)
  const readText = () => {
    const input = root.current?.querySelector<HTMLInputElement>(
      '[data-slot=number-input-control]',
    )
    if (input && input.value !== text) setText(input.value)
  }
  useLayoutEffect(readText)

  return (
    <RollContext value={{ roll, text, settle: () => setRoll(STILL) }}>
      <NumberInputPrimitive
        ref={refs}
        className={cn('flex min-w-0 flex-col', className)}
        onValueChange={(value, details) => {
          onValueChange?.(value, details)
          if (details.canceled) return
          setShown(value)
          setRoll(rollOf(details.reason, value, shown))
        }}
        onInput={(event) => {
          onInput?.(event)
          readText()
        }}
        onBlur={(event) => {
          onBlur?.(event)
          readText()
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event)
          readText()
        }}
        {...props}
      />
    </RollContext>
  )
}

function NumberInputGroup({
  className,
  size,
  ...props
}: Omit<ComponentProps<typeof NumberInputGroupPrimitive>, 'className'> & {
  className?: string
  size?: InputBoxSize
}) {
  return (
    <NumberInputGroupPrimitive
      className={cn(inputBoxVariants({ size }), 'w-full overflow-hidden', className)}
      {...props}
    />
  )
}

const stepperClassName =
  'flex size-(--field-height) shrink-0 items-center justify-center text-muted-foreground transition-[color,background-color] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] select-none hover:bg-muted hover:text-foreground data-disabled:opacity-50 data-disabled:hover:bg-transparent'

function NumberInputDecrement({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof NumberInputDecrementPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <NumberInputDecrementPrimitive
      aria-label='Decrease'
      className={cn(stepperClassName, 'border-e border-input', className)}
      {...props}
    >
      {children ?? (
        <MinusIcon
          aria-hidden
        />
      )}
    </NumberInputDecrementPrimitive>
  )
}

function NumberInputIncrement({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof NumberInputIncrementPrimitive>, 'className'> & {
  className?: string
}) {
  return (
    <NumberInputIncrementPrimitive
      aria-label='Increase'
      className={cn(stepperClassName, 'border-s border-input', className)}
      {...props}
    >
      {children ?? (
        <PlusIcon
          aria-hidden
        />
      )}
    </NumberInputIncrementPrimitive>
  )
}

type NumberInputControlProps = Omit<
  ComponentProps<typeof NumberInputControlPrimitive>,
  'className'
> & { className?: string }

/**
 * ui-sdk's number `<input>`, with a copy of its text drawn over it that
 * rolls while the value is stepped. `className` sets where the text sits and
 * its padding, on the input and the copy alike. For a field of your own
 * around it, such as the Money input.
 */
function RollingInput({
  decimal,
  className,
  ...props
}: NumberInputControlProps & {
  /** The locale's decimal point, so digits line up on it when a step adds decimals: 1,280 to 1,281.00 rolls one digit. */
  decimal?: string
}) {
  const { roll, text, settle } = use(RollContext)
  const rolling = roll.phase === 'rolling'
  const settleWhenStill = (event: TransitionEvent<HTMLSpanElement>) => {
    const moving = runningTransitions(event.currentTarget, { subtree: true }).some(
      (transition) => transition.playState === 'running',
    )
    if (!moving) settle()
  }
  return (
    // While the digits roll, the input's own text hides under a copy that rolls.
    <span className='relative flex min-w-0 flex-1'>
      <NumberInputControlPrimitive
        className={cn(
          inputControlClassName,
          'tabular-nums',
          className,
          rolling && 'text-transparent caret-transparent',
        )}
        {...props}
      />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center overflow-hidden px-[var(--control-padding,0.625rem)] tabular-nums',
          fieldTextClassName,
          className,
          !rolling && 'invisible',
        )}
        // The input shows again once every digit has landed, however long the feel takes.
        onTransitionEnd={settleWhenStill}
        onTransitionCancel={settleWhenStill}
      >
        {/* A full-width line, so the copy sits where the input's text-align puts its text. */}
        <span className='w-full'>
          {text === null ? null : (
            <Roll
              value={text}
              tail={rollTail(text, decimal)}
              trend={rolling ? roll.trend : 1}
            />
          )}
        </span>
      </span>
    </span>
  )
}

/** How many characters come after the decimal point, the place a value's digits line up on; 0 without one. */
function rollTail(value: string, decimal: string | undefined) {
  const at = decimal ? value.lastIndexOf(decimal) : -1
  return at === -1 ? 0 : value.length - at
}

/** The number input's text box, centred, with the invalid mark at its end. `className` goes to the box around them. */
function NumberInputControl({ className, ...props }: NumberInputControlProps) {
  return (
    <span className={cn('flex min-w-0 flex-1 items-center', className)}>
      <RollingInput className='text-center' {...props} />
      <InputInvalidIcon />
    </span>
  )
}

/**
 * An area, such as the field's label, that changes the value when dragged
 * sideways, or up and down with `orientation`. While it drags, the pointer is
 * locked and hidden, so the area draws its own cursor where the pointer would be.
 */
function NumberInputScrubArea({
  className,
  children,
  orientation = 'horizontal',
  ...props
}: Omit<
  ComponentProps<typeof NumberInputScrubAreaPrimitive>,
  'className' | 'children'
> & {
  className?: string
  children?: ReactNode
}) {
  const vertical = orientation === 'vertical'
  return (
    <NumberInputScrubAreaPrimitive
      orientation={orientation}
      className={cn(
        'w-fit',
        vertical ? 'cursor-ns-resize' : 'cursor-ew-resize',
        className,
      )}
      {...props}
    >
      {children}
      <NumberInputScrubAreaCursorPrimitive
        // ui-sdk places it at the pointer from its corner, so the icon is centred on it. An outline in the background colour keeps it readable over any content.
        className='text-foreground z-50 -ms-2.5 -mt-2.5 drop-shadow-[0_0_1px_var(--background)] [&_svg]:size-5'
      >
        {vertical ? (
          <MoveVerticalIcon
            aria-hidden
          />
        ) : (
          <MoveHorizontalIcon
            aria-hidden
          />
        )}
      </NumberInputScrubAreaCursorPrimitive>
    </NumberInputScrubAreaPrimitive>
  )
}

export { isStep, NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement, NumberInputScrubArea, RollingInput, rollOf, rollTail }

export default NumberInput
