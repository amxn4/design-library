"use client"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { mergeProps, type PartProps, renderElement } from "@ui-sdk/react/primitive"
import { type ComponentProps, type CSSProperties, createContext, type ReactNode, useContext, useEffect, useLayoutEffect, useRef, useState, type Ref, type RefCallback, Children, cloneElement, Fragment, isValidElement, type RefObject, use, useCallback, useId, useMemo, type FocusEvent, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { prepareAnnouncements, announce as say } from "@ui-sdk/core"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon, OctagonXIcon } from "lucide-react"

// ---- inlined from registry/lib/announce.ts ----
/*
 * Tells a screen reader what changed, for parts whose changes it can't see
 * happen, such as a chip or a file joining a list. It speaks through ui-sdk's
 * live regions, one pair per page, which ui-sdk's own components share.
 */

// Some screen readers hear only a region that was in the page before its words.
if (typeof document !== 'undefined') prepareAnnouncements(document)

let waiting: string[] | null = null

/**
 * Says `text` politely. What is said in one go, such as several uploads
 * ending in one render, is read as one message, so a later one doesn't cut an
 * earlier one off, and the same words twice in it are read once.
 */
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

/** Messages as one: each once, in order, a full stop between them unless one already ends a sentence. */
function joinSaid(said: readonly string[]) {
  return [...new Set(said)].reduce((message, next) =>
    /[.!?…]$/.test(message) ? `${message} ${next}` : `${message}. ${next}`,
  )
}

export { announce, joinSaid }
// ---- inlined from registry/components/kino/spinner.tsx ----
function Spinner({ className, ...props }: ComponentProps<'svg'>) {
  return (
    <svg
      data-slot='spinner'
      role='img'
      aria-label='Loading'
      viewBox='0 0 16 16'
      fill='none'
      // `h-4 w-4`, not `size-4`: a parent sizes its icons with
      // `[&_svg:not([class*='size-'])]`, which a `size-` class here would opt out of.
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

/** The spinner is hidden, or shown since a time from `performance.now()`. */
type SpinnerState = { phase: 'hidden' } | { phase: 'shown'; since: number }

/**
 * How long until the spinner should change to match `loading`, in ms, or null
 * when it already matches: it shows only once loading has lasted, and then
 * stays long enough to be read, so a fast request never flashes one.
 */
function spinnerWait(state: SpinnerState, loading: boolean, now: number): number | null {
  if (state.phase === 'hidden') return loading ? SPINNER_DELAY_MS : null
  return loading ? null : Math.max(0, SPINNER_MIN_MS - (now - state.since))
}

/**
 * Whether to show a spinner while `loading`: after 200ms, then for at least
 * 300ms. Loading from the first render shows it at once, since no action
 * waits on it and a late spinner would move the page after load.
 */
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
// ---- inlined from registry/components/kino/button.tsx ----
const buttonVariants = cva(
  // The press is quicker on the way down than on the way back, so a short tap
  // still shows. A button that opens a popup stays still, so the popup doesn't
  // open from a moving anchor.
  "group/button relative inline-flex max-w-full shrink-0 touch-manipulation items-center justify-center gap-(--button-gap) overflow-clip rounded-[var(--control-radius,var(--radius-md))] border bg-clip-padding text-sm font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow,opacity,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden active:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:active:not-data-disabled:not-aria-[haspopup]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_var(--button-press-depth,1))] data-disabled:not-aria-disabled:pointer-events-none data-disabled:not-data-pending:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-offset-1 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:border-destructive/70 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      // Each variant names its own border colour, so the classes also work on a
      // link, without `cn()` to drop one of two.
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground not-data-disabled:hover:bg-primary/80',
        outline:
          'border-border bg-background shadow-xs not-data-disabled:hover:bg-muted not-data-disabled:hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:not-data-disabled:hover:bg-input/50',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground not-data-disabled:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        // A ghost's hover darkens whatever it sits on, so it shows on a tinted surface too, such as a Kanban column.
        ghost:
          'border-transparent not-data-disabled:hover:bg-foreground/5 not-data-disabled:hover:text-foreground aria-expanded:bg-foreground/5 aria-expanded:text-foreground dark:not-data-disabled:hover:bg-foreground/8 dark:aria-expanded:bg-foreground/8',
        // The destructive colour on its own tint reads at 4:1 in light mode;
        // a fifth of the foreground mixed in takes the text past 4.5:1.
        destructive:
          'border-transparent bg-destructive/10 text-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)] not-data-disabled:hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:not-data-disabled:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'border-transparent text-primary underline-offset-4 not-data-disabled:hover:underline',
        // A link in a form's small print, such as Forgot password: muted words at regular weight
        // that take the text colour on hover, with no box, as tall as its line and a 24px target.
        quiet:
          'border-transparent font-normal text-muted-foreground underline-offset-4 not-data-disabled:hover:text-foreground not-data-disabled:hover:underline',
      },
      // The padding stays the same with or without an icon, so an icon that
      // arrives moves the label by its own width and nothing snaps. A small
      // target shrinks further when pressed, or the press can't be seen.
      size: {
        default:
          'h-(--button-height) [--button-height:var(--control-height,2.25rem)] px-[var(--control-padding,0.625rem)] [--button-gap:--spacing(1.5)]',
        // An xs button's sides are four fifths of a control's: 8px at Balanced.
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
      // A button that floats over content, such as a list's "Show 3 new events": a shadow lifts it off what it covers.
      floating: { true: 'shadow-md', false: '' },
    },
    // No box: its words sit on the line's edge, whatever the size, with room either side for the focus ring.
    compoundVariants: [
      { variant: 'quiet', className: '-mx-1 h-auto min-h-6 px-1' },
      // Opaque in dark mode too, so what it floats over doesn't show through.
      { variant: 'outline', floating: true, className: 'dark:bg-background' },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
      floating: false,
    },
  },
)

/** Where an icon or the spinner sits beside the label. Empty, it takes no room. */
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
  // An icon button has nowhere to make room: its icon gives way to the spinner.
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

/**
 * ui-sdk's Button: a promise returned from `onClick` keeps it pending, and
 * `loading` shows the same state when the caller owns it. Either way the
 * spinner shows only once it lasts 200ms, and then for at least 300ms.
 */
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
    /** Blocks presses at once and keeps focus, as a pending press does. */
    loading?: boolean
  }) {
  return (
    <ButtonPrimitive
      data-variant={variant}
      // ui-sdk has no prop for a pending state the caller owns, so `loading` writes its attributes.
      data-pending={loading ? '' : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled || loading}
      // The slots carry the gap, so an empty one takes no room.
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
// ---- inlined from registry/components/kino/description-list.tsx ----
/*
 * Pairs of a label and its value. As a table lines its columns up, text
 * starts and amounts end: `align='start'` sets the labels in one column and
 * starts every value on one line after it, and `align='end'` puts the values
 * on the end edge, as a receipt lines its amounts up over a total. In a
 * narrow column, under 18rem, each value goes under its label. Each row is as
 * tall as a control of the list's `size`, a small one by default, so an
 * action beside a value never makes its row taller than the rest, and a
 * row that holds an Inline edit of that size is as tall as the others.
 */

/** Above and below a row's text, so one line makes a row as tall as a control of the list's size. */
const rowPadding = 'py-[calc((var(--description-list-row)-1lh)/2)]'

const descriptionListVariants = cva(
  [
    'group/description-list @container/description-list grid w-full min-w-0 gap-x-4 text-sm',
    // The first and last rows' padding sits outside, so the text lines up with what's around it.
    '-my-[calc((var(--description-list-row)-1lh)/2)]',
  ],
  {
    variants: {
      /** How tall each row stands: as a control of this size. `lg`, for key facts, sets its values at `text-base`. */
      size: {
        sm: '[--description-list-row:var(--control-height-sm,2rem)]',
        default: '[--description-list-row:var(--control-height,2.25rem)]',
        lg: '[--description-list-row:var(--control-height-lg,2.5rem)] text-base',
      },
      /** Where the values sit: on one line after the labels, or on the end edge. */
      align: {
        // The labels' column is as wide as the widest label, up to half the list.
        start: 'grid-cols-[fit-content(50%)_minmax(0,1fr)]',
        end: 'grid-cols-1',
      },
      /** A line above each row, as a spec sheet rules its facts. The rows' padding then sits inside the lines. */
      ruled: {
        true: 'my-0 *:border-t',
        false: '',
      },
    },
    defaultVariants: { size: 'sm', align: 'start', ruled: false },
  },
)

function DescriptionList({
  className,
  size,
  align,
  ruled,
  ...props
}: ComponentProps<'dl'> & VariantProps<typeof descriptionListVariants>) {
  return (
    <dl
      data-slot='description-list'
      data-size={size ?? 'sm'}
      data-align={align ?? 'start'}
      className={cn(descriptionListVariants({ size, align, ruled }), className)}
      {...props}
    />
  )
}

const descriptionListItemVariants = cva(
  [
    'group/description-list-item col-span-full grid min-w-0 grid-cols-1 gap-x-4 gap-y-0.5',
    rowPadding,
    // A row that holds an Inline edit is as tall as its box, which pads its own value; the label keeps the padding.
    '@2xs/description-list:has-data-inline-edit:py-0',
    // At the start, every row shares the list's columns, so the values line up.
    '@2xs/description-list:group-data-[align=start]/description-list:grid-cols-subgrid',
    // At the end, the label keeps a share of the row, and the value takes what it needs of the rest.
    '@2xs/description-list:group-data-[align=end]/description-list:grid-cols-[minmax(min(6rem,33%),1fr)_minmax(0,auto)]',
  ],
  {
    variants: {
      variant: {
        default: '',
        /** The sum of the rows above it, under a line. */
        total: [
          'mt-[calc((var(--description-list-row)-1lh)/2)] border-t font-medium',
          'forced-colors:border-[CanvasText]',
        ],
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

/** A label and its value. */
function DescriptionListItem({
  className,
  variant,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof descriptionListItemVariants>) {
  return (
    <div
      data-slot='description-list-item'
      data-variant={variant ?? 'default'}
      className={cn(descriptionListItemVariants({ variant }), className)}
      {...props}
    />
  )
}

/**
 * The label: muted, except a total's. A long one wraps. Beside `lg` values it
 * stays `text-sm`, on their line's height, so the two sit on one line.
 */
function DescriptionListTerm({ className, ...props }: ComponentProps<'dt'>) {
  return (
    <dt
      data-slot='description-list-term'
      className={cn(
        'text-muted-foreground min-w-0 text-pretty wrap-anywhere group-data-[variant=total]/description-list-item:text-foreground',
        'group-data-[size=lg]/description-list:text-sm/6',
        // Beside an Inline edit's box, centred on it; stacked above one, close to it as to any value.
        '@2xs/description-list:group-has-data-inline-edit/description-list-item:py-[calc((var(--description-list-row)-1lh)/2)]',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The value, and its actions after it. A long unbroken word, such as an ID or
 * a URL, breaks rather than run out of the row.
 */
function DescriptionListDetails({ className, ...props }: ComponentProps<'dd'>) {
  return (
    <dd
      data-slot='description-list-details'
      className={cn(
        // A block, so its text flows, wraps and truncates as text; with an action, a row.
        'text-foreground min-w-0 tabular-nums wrap-anywhere',
        // Elements in the text, such as a badge, sit on the line's top, so they never make it taller.
        '*:align-top',
        'has-data-[slot=description-list-action]:flex has-data-[slot=description-list-action]:items-start has-data-[slot=description-list-action]:gap-2',
        '@2xs/description-list:group-data-[align=end]/description-list:justify-end @2xs/description-list:group-data-[align=end]/description-list:text-end',
        className,
      )}
      {...props}
    />
  )
}

const descriptionListActionVariants = cva(
  [
    // At the row's end, so a value that changes width never moves it; on the end edge, right after the value.
    'ms-auto flex shrink-0 items-center gap-1 -my-[calc((var(--control-height-xs,1.5rem)-1lh)/2)] @2xs/description-list:group-data-[align=end]/description-list:ms-0',
    // Beside an Inline edit, centred on its box.
    'group-has-data-inline-edit/description-list-item:my-[calc((var(--description-list-row)-var(--control-height-xs,1.5rem))/2)]',
  ],
  {
    variants: {
      /**
       * Shown while the pointer is over its row or something in the row has
       * focus, and always on a touch screen, which has no pointer to rest.
       */
      reveal: {
        true: 'opacity-0 transition-opacity duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] group-hover/description-list-item:opacity-100 group-focus-within/description-list-item:opacity-100 pointer-coarse:opacity-100',
        false: '',
      },
    },
    defaultVariants: { reveal: false },
  },
)

/**
 * Buttons beside a value, such as Copy or Edit: an `xs` button takes no more
 * than a line's height, so its row stays as tall as the others. `reveal`
 * keeps them out of the way until the row is pointed at or reached.
 */
function DescriptionListAction({
  className,
  reveal,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof descriptionListActionVariants>) {
  return (
    <div
      data-slot='description-list-action'
      className={cn(descriptionListActionVariants({ reveal }), className)}
      {...props}
    />
  )
}

/**
 * The value beside an action. An action makes the details a row, so a value
 * made of text and elements goes in here to flow as one, and to truncate.
 */
function DescriptionListValue({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot='description-list-value'
      className={cn('min-w-0 wrap-anywhere', className)}
      {...props}
    />
  )
}

export { DescriptionList, DescriptionListAction, DescriptionListDetails, DescriptionListItem, DescriptionListTerm, DescriptionListValue, descriptionListActionVariants, descriptionListItemVariants, descriptionListVariants }
// ---- inlined from registry/lib/grip.ts ----
/**
 * The bar a handle shows to say it can be dragged: the Drawer's, on top of
 * its sheet, and the Resizable's, on the line between panels. It darkens
 * while the pointer is over the handle, marked `group/grip`. A handle sets
 * its length and thickness, since it runs across or along.
 */
export const gripClassName =
  'bg-muted-foreground/30 group-hover/grip:bg-muted-foreground/50 block shrink-0 rounded-full transition-[background-color,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] motion-reduce:transition-[background-color] motion-reduce:ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] forced-colors:bg-[CanvasText]!'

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
// ---- inlined from registry/components/kino/icon-tile.tsx ----
/*
 * An icon, a number or a short glyph on a square of colour: a step on a rail,
 * a feature, a row's kind, an empty state, a status. It never has an outline:
 * weight comes from the background alone. Every weight is worked out from one
 * colour, `--icon-tile-color`, which a tone sets and `color` overrides, so a
 * brand's own colour takes the same tint and fill as the tones do. The corner
 * is a share of its side, `--mark-radius-share`, so a tile keeps its shape at
 * every size and turns round with the Round shape.
 */

/**
 * A tile's size and corner, for a part that only takes its shape, such as a
 * logo's card: the corner is a share of the side, `--mark-radius-share`, and
 * never rounder than a control's, so it follows the Shape and the Radius.
 */
const iconTileShapeClassName =
  'size-(--icon-tile-size) rounded-[min(calc(var(--icon-tile-size)*var(--mark-radius-share,0.25)),var(--control-radius,var(--radius-md)))]'

const iconTileVariants = cva(
  // Colours fade on `morph`, so a step that changes status changes colour in place, and nothing changes size.
  `relative inline-flex [--icon-tile-tint:12%] dark:[--icon-tile-tint:18%] shrink-0 items-center justify-center overflow-hidden text-xs leading-none font-medium tabular-nums transition-[color,background-color] duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-fade-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] select-none forced-colors:bg-[Canvas]! forced-colors:text-[CanvasText]! [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-tile-icon) ${iconTileShapeClassName}`,
  {
    variants: {
      tone: {
        // The text colour at a lighter share, so its tint sits as the muted surfaces do.
        neutral:
          '[--icon-tile-color:var(--foreground)] [--icon-tile-tint:6%] dark:[--icon-tile-tint:10%]',
        primary:
          '[--icon-tile-color:var(--primary)] [--icon-tile-on:var(--primary-foreground)]',
        success:
          '[--icon-tile-color:var(--success)] [--icon-tile-ink:var(--success-foreground)]',
        warning:
          '[--icon-tile-color:var(--warning)] [--icon-tile-ink:var(--warning-foreground)]',
        destructive: '[--icon-tile-color:var(--destructive)]',
        // `color` sets the variables itself.
        custom: '',
      },
      weight: {
        // The lightest tint and a quieter icon: what hasn't happened yet, or doesn't count.
        subtle:
          'bg-[color-mix(in_oklab,var(--icon-tile-color)_calc(var(--icon-tile-tint,12%)*0.5),transparent)] text-foreground/70',
        // The colour's tint, with the icon in its ink: the colour itself, kept dark enough in
        // light mode and light enough in dark to read on its tint, so any colour holds 3:1.
        soft: 'bg-[color-mix(in_oklab,var(--icon-tile-color)_var(--icon-tile-tint,12%),transparent)] text-(--icon-tile-ink,oklch(from_var(--icon-tile-color)_min(l,0.55)_c_h)) dark:text-(--icon-tile-ink,oklch(from_var(--icon-tile-color)_max(l,0.75)_c_h))',
        // The colour itself, for the one tile that matters now. A colour with no `--icon-tile-on`
        // takes white or near black, whichever its lightness can carry.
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
      // Neutral's fill is the text colour, so its tile is as dark as a primary button.
      {
        tone: 'neutral',
        weight: 'solid',
        className: '[--icon-tile-on:var(--background)]',
      },
    ],
    defaultVariants: { tone: 'neutral', weight: 'soft', size: 'sm' },
  },
)

/** Decorative unless it has a `label`: the words beside it say what it shows. */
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
  /** Any CSS colour, in place of the tone's. A soft tile keeps its icon dark enough, or light enough in dark mode, to read on the tint. */
  color?: string
  /** What it means, where nothing beside it says so, such as a status alone in a row. */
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
// ---- inlined from registry/lib/choice.ts ----
/**
 * What Checkbox, Radio and Switch share, so a choice answers the same way
 * whichever control makes it: the hit area, focus, invalid, disabled and a
 * held press, and the wipe that draws a box's mark.
 */

/**
 * Every choice control: a hit area 4px past its edge, the focus ring, the
 * invalid ring with a dashed outline where forced colours drop it, and the
 * disabled fade.
 */
export const choiceClassName =
  'relative inline-flex shrink-0 items-center outline-offset-2 after:absolute after:-inset-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden aria-invalid:ring-3 aria-invalid:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:ring-destructive/40 data-disabled:pointer-events-none data-disabled:opacity-50'

/** How a 16px box looks at rest: its border, surface and shadow, in either theme. */
const choiceBoxLookClassName =
  'size-4 shrink-0 justify-center border border-muted-foreground/80 bg-background shadow-xs dark:bg-input/30'

/**
 * The 16px box a Checkbox or Radio is drawn in. While held (by the pointer,
 * by Space, or by its label or its card) it shrinks by three times the feel's
 * press scale, since a press the size of a button's would be lost on a box
 * this small; it eases down quickly and back on the press role. A card's box
 * also takes the card's hover. An invalid box keeps its colour under hover. Read-only and disabled boxes take no hover or
 * press.
 */
const choiceBoxBaseClassName = `${choiceBoxLookClassName} transition-[background-color,border-color,box-shadow,opacity,scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1)),var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] not-data-checked:not-data-indeterminate:not-data-disabled:not-data-readonly:not-aria-invalid:hover:border-muted-foreground not-data-checked:not-data-indeterminate:not-data-disabled:not-data-readonly:[[data-choice-card]:hover:not(:has([aria-invalid=true]))_&]:border-muted-foreground aria-invalid:border-destructive active:duration-[calc(var(--motion-press-duration,400ms)*0.4)] data-pressing:duration-[calc(var(--motion-press-duration,400ms)*0.4)] [label:active_&]:duration-[calc(var(--motion-press-duration,400ms)*0.4)] [[data-slot=field]:has(>[data-slot=field-label]:active)_&]:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:not-data-readonly:active:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:not-data-readonly:data-pressing:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:[label:active:not(:has([data-disabled],[data-readonly]))_&]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)] motion-safe:[[data-slot=field]:has(>[data-slot=field-label]:active):not(:has([data-disabled],[data-readonly]))_&]:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)]`

/** A Checkbox's or Radio's box, whose border takes the focus colour. */
export const choiceBoxClassName = `${choiceBoxBaseClassName} focus-visible:border-ring`

/**
 * The box a choice card's indicator is drawn in: the card draws the focus
 * ring and, in forced colours, the invalid outline, so the box keeps its
 * border and draws neither outline of its own.
 */
export const choiceCardBoxClassName = `${choiceBoxBaseClassName} focus-visible:outline-hidden forced-colors:aria-invalid:outline-0`

/** The primary fill of a box that is ticked or mixed, kept in forced colours, and the ink of the mark on it. */
const choiceFilledClassName =
  'text-primary-foreground forced-colors:text-[HighlightText] data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary dark:data-checked:bg-primary dark:data-indeterminate:bg-primary forced-colors:data-checked:bg-[Highlight]! forced-colors:data-indeterminate:bg-[Highlight]!'

/** A Checkbox's corner, small whatever the shape. */
export const choiceCheckboxCornerClassName =
  'rounded-[min(calc(var(--control-radius-xs,min(var(--radius-md),_8px))/2),6px)]'

/**
 * A read-only box fills grey, ticked or not, with its mark in the text
 * colour, so it reads as a state no one can change here. An unticked one
 * keeps its border at rest strength, so the box still stands out at 3:1. Forced colours keep
 * the fill they give every ticked box.
 */
const choiceReadOnlyClassName =
  'data-readonly:bg-muted data-readonly:data-checked:border-muted-foreground/30 data-readonly:data-checked:bg-muted data-readonly:data-indeterminate:border-muted-foreground/30 data-readonly:data-indeterminate:bg-muted not-forced-colors:data-readonly:data-checked:text-foreground not-forced-colors:data-readonly:data-indeterminate:text-foreground'

/**
 * A Checkbox's box: its corner, filled with the primary colour while ticked
 * or mixed, and grey when it is read-only.
 */
export const choiceCheckboxClassName = `${choiceCheckboxCornerClassName} ${choiceFilledClassName} ${choiceReadOnlyClassName}`

/**
 * A mark that shows a state but takes no press, such as a rule a password has
 * met: a Checkbox's box at rest and its fill, round so it never reads as a box
 * to tick. Mark it `group/checkbox` and `data-checked` for a `CheckboxMark`
 * inside.
 */
export const choiceMarkBoxClassName = `inline-flex shrink-0 items-center rounded-full ${choiceBoxLookClassName} ${choiceFilledClassName} transition-[background-color,border-color] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]`

type PressHandlers<K, F> = {
  onKeyDown?: (event: K) => void
  onKeyUp?: (event: K) => void
  onBlur?: (event: F) => void
}

/**
 * Marks a choice `data-pressing` while Space is held on it, which CSS can't
 * see, so a key press shows the same way a pointer's does. Each handler also
 * calls the one passed in.
 */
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

/** A mark that wipes in along the reading direction on the draw role, and is simply there under reduced motion. */
export const choiceWipeClassName =
  'transition-[clip-path] duration-[var(--motion-draw-duration,600ms)] ease-[var(--motion-draw-easing,linear(0,_0.1061,_0.3018,_0.4922,_0.6466,_0.7613,_0.8422,_0.8975,_0.9342,_0.9582,_0.9737,_0.9836,_0.9898,_0.9937,_0.9961,_0.9976,_0.9985,_0.9991,_1,_1))] [clip-path:inset(0_100%_0_0)] motion-reduce:transition-none rtl:[clip-path:inset(0_0_0_100%)]'

/**
 * A part marked `data-pressing` while held, such as a Rating's star, which
 * holds no box of its own: it shrinks as a held box does, by three times the
 * feel's press scale, quickly on the way down and back on the press role.
 */
export const choicePressingClassName =
  'transition-[scale] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] data-pressing:duration-[calc(var(--motion-press-duration,400ms)*0.4)] motion-safe:data-pressing:scale-[calc(1_-_(1_-_var(--motion-press-scale,0.97))_*_3)]'

/**
 * A card that is the choice itself, as in Radio cards and Checkbox cards: the
 * whole card takes the press, the focus ring and the invalid ring. Picked, its
 * surface fades to grey on the press role and its border and shadow go, so
 * the grey and the indicator's check carry the pick (in forced colours, the
 * border takes the system highlight). Muted text darkens on a picked card to
 * keep 4.5:1 on the grey. Disabled, its content fades and it takes no press.
 */
export const choiceCardClassName =
  'relative flex min-w-0 flex-col gap-1 rounded-[var(--surface-radius,var(--radius-xl))] border bg-card p-[var(--surface-padding,1rem)] text-start text-sm shadow-xs outline-offset-2 transition-[background-color,border-color,box-shadow] duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] select-none not-has-data-checked:not-has-data-disabled:not-has-data-readonly:not-has-aria-invalid:hover:border-muted-foreground/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:outline-hidden has-data-checked:border-transparent has-data-checked:bg-muted has-data-checked:shadow-none has-data-checked:[--muted-foreground:color-mix(in_oklab,var(--foreground)_70%,var(--background))] forced-colors:has-data-checked:border-[Highlight] has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 forced-colors:has-aria-invalid:outline-2 forced-colors:has-aria-invalid:outline-dashed dark:has-aria-invalid:ring-destructive/40 has-data-disabled:cursor-not-allowed has-data-disabled:shadow-none has-data-disabled:*:opacity-50 has-data-readonly:cursor-default'

/**
 * A card's indicator: the box at rest, and once picked no box at all, only
 * its check, in the text colour, which wipes in on the draw role
 * (`CheckboxMark`). Mark it `group/checkbox`.
 */
export const choiceCardCheckedClassName =
  'text-foreground forced-colors:text-[CanvasText] data-checked:border-transparent data-checked:bg-transparent data-checked:shadow-none dark:data-checked:bg-transparent data-indeterminate:border-transparent data-indeterminate:bg-transparent data-indeterminate:shadow-none dark:data-indeterminate:bg-transparent'

/** Where the check sits in a card's indicator, which gives it its ink. */
export const choiceCardMarkClassName = 'absolute inset-0 m-auto'

/** A card's title: the choice's name. */
export const choiceCardTitleClassName = 'font-medium text-pretty'

/** A card's description, under its title. */
export const choiceCardDescriptionClassName = 'text-muted-foreground text-pretty'

type ChoiceCard = {
  title: string
  /** The description's id, or undefined while the card has no description. */
  description: string | undefined
  descriptionId: string
  describe: (described: boolean) => void
  control: Record<string, unknown>
}

/**
 * What a card hands its indicator, which is the choice's control: the ids of
 * the title and description that name and describe it, and the props the
 * card was given. A card is described only while its description is there.
 */
export const ChoiceCardContext = createContext<ChoiceCard>({
  title: '',
  description: undefined,
  descriptionId: '',
  describe: () => {},
  control: {},
})

/** A card's context, for the card to hand down. */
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

/** The description's id, telling the card it is described while it is there. */
export function useChoiceCardDescription() {
  const { descriptionId, describe } = use(ChoiceCardContext)
  useLayoutEffect(() => {
    describe(true)
    return () => describe(false)
  }, [describe])
  return descriptionId
}

// ---- inlined from registry/lib/step.tsx ----
/*
 * What a step's mark looks like by its status, shared by the Timeline and the
 * Stepper so a step reads the same in both: an Icon tile, soft when done,
 * solid primary when current, subtle while upcoming or skipped and soft
 * destructive on an error, never outlined, with a glyph that says the status
 * so it isn't told by colour alone. Each reads `data-status` on the step that
 * carries `group/step`, and waits `--step-wait` before it changes, so a mark
 * lights once the line reaching it has filled. Nothing changes size.
 */

type StepStatus = 'complete' | 'current' | 'upcoming' | 'error' | 'skipped'

/** What a step's status reads as, before its title; the current one is `aria-current='step'` instead. */
const stepStatusText: Partial<Record<StepStatus, string>> = {
  complete: 'Completed',
  upcoming: 'Upcoming',
  error: 'Error',
  skipped: 'Skipped',
}

/** Its colours move on `morph` after `--step-wait`; one that arrives grows into place on `enter` (`starting:` in the component). */
const stepMarkerTransition =
  '[transition:background-color_var(--motion-morph-duration,700ms)_var(--motion-morph-fade-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))_var(--step-wait,0s),color_var(--motion-morph-duration,700ms)_var(--motion-morph-fade-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))_var(--step-wait,0s),scale_var(--motion-enter-duration,500ms)_var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))] motion-reduce:[transition-property:background-color,color]'

/** How a step's Icon tile looks by its status. */
const stepTileLook = {
  none: { tone: 'neutral', weight: 'soft' },
  complete: { tone: 'neutral', weight: 'soft' },
  current: { tone: 'primary', weight: 'solid' },
  upcoming: { tone: 'neutral', weight: 'subtle' },
  error: { tone: 'destructive', weight: 'soft' },
  skipped: { tone: 'neutral', weight: 'subtle' },
} as const satisfies Record<
  StepStatus | 'none',
  {
    tone: 'neutral' | 'primary' | 'destructive'
    weight: 'subtle' | 'soft' | 'solid'
  }
>

const glyphLayerClassName =
  'col-start-1 row-start-1 flex items-center justify-center transition-opacity duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] [transition-delay:var(--step-wait,0s)]'

/** The Checkbox's tick, and the other glyphs drawn the same way. */
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox='0 0 14 14'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      className='size-3.5 overflow-visible'
    >
      {children}
    </svg>
  )
}

/**
 * A step's mark by its status: `children` (a number, or a dot) while it is
 * current or upcoming, the Checkbox's tick, wiped in on `draw`, once it is
 * done, a cross in an octagon on an error and a dash when skipped. Decorative:
 * the step's title and status text say what it is.
 */
function StepMark({
  status,
  className,
  children,
}: {
  status: StepStatus | undefined
  className?: string
  children: ReactNode
}) {
  return (
    <IconTile
      {...stepTileLook[status ?? 'none']}
      size='xs'
      className={cn('grid', stepMarkerTransition, className)}
    >
      <span
        className={cn(
          glyphLayerClassName,
          'group-data-[status=complete]/step:opacity-0 group-data-[status=error]/step:opacity-0 group-data-[status=skipped]/step:opacity-0',
        )}
      >
        {children}
      </span>
      <span className={glyphLayerClassName}>
        <Glyph>
          <path
            d='M3 7.4 5.8 10.2 11 4.2'
            className={cn(
              choiceWipeClassName,
              '[transition-delay:var(--step-wait,0s)] group-data-[status=complete]/step:[clip-path:inset(0_0_0_0)]!',
            )}
          />
        </Glyph>
      </span>
      <span
        className={cn(
          glyphLayerClassName,
          'opacity-0 group-data-[status=error]/step:opacity-100',
        )}
      >
        <OctagonXIcon
          aria-hidden
        />
      </span>
      <span
        className={cn(
          glyphLayerClassName,
          'opacity-0 group-data-[status=skipped]/step:opacity-100',
        )}
      >
        <Glyph>
          <path d='M4 7h6' />
        </Glyph>
      </span>
    </IconTile>
  )
}

/** The hairline between two steps, and the fill that draws along it once the first is done. */
const stepLineClassName = 'bg-border pointer-events-none forced-colors:bg-[CanvasText]'
const stepLineFillClassName =
  'bg-primary absolute inset-0 transition-[scale] duration-[var(--motion-draw-duration,600ms)] ease-[var(--motion-draw-easing,linear(0,_0.1061,_0.3018,_0.4922,_0.6466,_0.7613,_0.8422,_0.8975,_0.9342,_0.9582,_0.9737,_0.9836,_0.9898,_0.9937,_0.9961,_0.9976,_0.9985,_0.9991,_1,_1))] motion-reduce:transition-none forced-colors:bg-[Highlight]'

/**
 * A line on `draw` looks arrived about halfway through the role's duration,
 * which runs on to when its spring is at rest, so what follows it starts then.
 */
const STEP_ARRIVAL = 0.5

/**
 * How a step joins a move from step `from` to step `to`, in fractions of the
 * `draw` role's duration, so a move of any length takes as long as one step:
 * each line between the two fills (or, going back, empties from the far end)
 * in its share of the time, starting as the one before it arrives, and each
 * marker on the way changes once the line reaching it has arrived (or, going
 * back, the line out of it has gone). A step outside the move, and every
 * step when nothing moved, waits for nothing.
 */
function stepTiming(
  step: number,
  from: number,
  to: number,
): { lineDelay: number; lineSpan: number; markerWait: number } {
  const count = Math.abs(to - from)
  if (count === 0) return { lineDelay: 0, lineSpan: 1, markerWait: 0 }
  const lineSpan = 1 / count
  const turn = STEP_ARRIVAL / count
  const low = Math.min(from, to)
  const high = Math.max(from, to)
  const lineMoves = step >= low && step < high
  if (to > from) {
    return {
      lineDelay: lineMoves ? (step - from) * turn : 0,
      lineSpan: lineMoves ? lineSpan : 1,
      markerWait: step > from && step <= to ? (step - from) * turn : 0,
    }
  }
  return {
    lineDelay: lineMoves ? (from - 1 - step) * turn : 0,
    lineSpan: lineMoves ? lineSpan : 1,
    markerWait: step >= to && step < from ? (from - step) * turn : 0,
  }
}

export { StepMark, stepLineClassName, stepLineFillClassName, stepMarkerTransition, stepStatusText, stepTileLook, stepTiming }
export type { StepStatus }
/** A Stepper's step is never skipped: a wizard's steps are each done, current or to come. */
type StepperStatus = Exclude<StepStatus, 'skipped'>

/*
 * Where a person is in a flow of steps, such as a checkout or a setup: each
 * step a marker on a line, with its title beside it. The markers and lines
 * are the Timeline's: a done step's tile takes a tick that wipes in, the
 * current one is solid, an upcoming one is faint and an error takes the
 * destructive colour with a mark of its own.
 *
 * When the current step moves, the line out of each step passed fills along
 * its length on `draw` (or empties, going back) and each marker on the way
 * changes once the line reaching it has arrived, so the current step lights
 * in its turn. A move of several steps takes as long as one.
 *
 * A horizontal stepper puts each title beside its marker; in a box narrower
 * than 42rem the titles go under the markers, so every one stays readable,
 * and below 28rem only the current step's description shows, a size smaller.
 */

type StepperOrientation = 'horizontal' | 'vertical'

interface StepperContextValue {
  value: number
  from: number
  orientation: StepperOrientation
  linear: boolean
  select: (step: number) => void
}

const StepperContext = createContext<StepperContextValue | null>(null)

function useStepper() {
  const context = useContext(StepperContext)
  if (!context) throw new Error('Stepper parts go inside a Stepper.')
  return context
}

interface StepperItemContextValue {
  step: number
  status: StepperStatus
  setHasTrigger: (has: boolean) => void
}

const StepperItemContext = createContext<StepperItemContextValue | null>(null)

function useStepperItem() {
  const context = useContext(StepperItemContext)
  if (!context) throw new Error('A step’s parts go inside a StepperItem.')
  return context
}

/**
 * `value` is the current step, counted from 0: the steps before it are
 * complete and the ones after it upcoming, and one past the last marks every
 * step complete. `className` is for the list itself, as `<ol>`'s;
 * `containerClassName` for the box around it. Name it with `aria-label` or
 * `aria-labelledby`.
 */
function Stepper({
  className,
  containerClassName,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  orientation = 'horizontal',
  linear = true,
  ref,
  ...props
}: Omit<ComponentProps<'ol'>, 'defaultValue'> & {
  containerClassName?: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  orientation?: StepperOrientation
  /**
   * In a linear flow a `StepperTrigger` goes back to a step already reached
   * but not on to an upcoming one; `false` lets every step be picked.
   */
  linear?: boolean
}) {
  const [own, setOwn] = useState(defaultValue)
  const value = valueProp ?? own
  // The step it last moved from, so the lines and markers between the two
  // take their turns. A move that starts while the last still runs takes no
  // turns, so everything turns back from where it is.
  const [move, setMove] = useState({ from: value, to: value })
  const [busy, setBusy] = useState(false)
  if (move.to !== value) setMove({ from: busy ? value : move.to, to: value })
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const element = list.current
    if (!element) return
    const running = new Map<EventTarget, Set<string>>()
    const run = (event: TransitionEvent) => {
      if (!(event.target instanceof Element)) return
      if (!event.target.closest('[data-slot=stepper-line],[data-slot=stepper-marker]'))
        return
      const properties = running.get(event.target) ?? new Set<string>()
      properties.add(event.propertyName)
      running.set(event.target, properties)
      setBusy(true)
    }
    const end = (event: TransitionEvent) => {
      const properties = running.get(event.target as EventTarget)
      properties?.delete(event.propertyName)
      if (properties?.size === 0) running.delete(event.target as EventTarget)
      if (running.size === 0) setBusy(false)
    }
    element.addEventListener('transitionrun', run)
    element.addEventListener('transitionend', end)
    element.addEventListener('transitioncancel', end)
    return () => {
      element.removeEventListener('transitionrun', run)
      element.removeEventListener('transitionend', end)
      element.removeEventListener('transitioncancel', end)
    }
  }, [])

  const select = (step: number) => {
    if (step === value) return
    setOwn(step)
    onValueChange?.(step)
  }

  return (
    <StepperContext.Provider
      value={{ value, from: move.from, orientation, linear, select }}
    >
      <div
        data-slot='stepper'
        className={cn(
          // Horizontal reads its own width, so it fills its parent's.
          orientation === 'horizontal' && '@container/stepper w-full',
          containerClassName,
        )}
      >
        <ol
          ref={mergeRefs(list, ref)}
          data-slot='stepper-list'
          data-orientation={orientation}
          className={cn(
            'group/stepper flex [--stepper-gap:var(--control-padding,0.625rem)] [--stepper-marker:var(--control-height-xs,1.5rem)]',
            orientation === 'horizontal'
              ? 'items-start gap-(--stepper-gap)'
              : 'flex-col gap-(--stepper-gap) [--stepper-gap:var(--surface-gap,1rem)]',
            className,
          )}
          {...props}
        />
      </div>
    </StepperContext.Provider>
  )
}

/** Its colours wait (`--stepper-wait`) and its line fills (`--stepper-line-*`) in its turn of a move, as fractions of `draw`. */
function timingStyle(step: number, from: number, to: number) {
  const timing = stepTiming(step, from, to)
  return {
    '--stepper-wait': timing.markerWait,
    '--stepper-line-delay': timing.lineDelay,
    '--stepper-line-span': timing.lineSpan,
  } as CSSProperties
}

/**
 * One step, numbered by `step` from 0. Its status follows the Stepper's
 * `value`; `status` sets it instead, such as `error` on a step that needs
 * another look. Hold the marker and content in a `StepperTrigger` to make the
 * step one a person can go to, or put them straight in for a stepper that
 * only shows where they are.
 */
function StepperItem({
  className,
  step,
  status: statusProp,
  style,
  render,
  children,
  ...props
}: Omit<PartProps<'li'>, 'className' | 'style'> & {
  className?: string
  style?: CSSProperties
  step: number
  status?: StepperStatus
}) {
  const { value, from, orientation } = useStepper()
  const status: StepperStatus =
    statusProp ?? (step < value ? 'complete' : step === value ? 'current' : 'upcoming')
  const [hasTrigger, setHasTrigger] = useState(false)
  const horizontal = orientation === 'horizontal'
  const element = renderElement(
    'li',
    mergeProps(
      {
        'data-slot': 'stepper-item',
        'data-status': status,
        'data-passed': step < value ? '' : undefined,
        'data-current': step === value ? '' : undefined,
        // A trigger carries it instead, where a screen reader meets it.
        'aria-current': step === value && !hasTrigger ? 'step' : undefined,
        style: { ...timingStyle(step, from, value), ...style },
        className: cn(
          'group/step relative flex min-w-0 motion-safe:[--step-wait:calc(var(--motion-draw-duration,600ms)*var(--stepper-wait))]',
          horizontal
            ? 'flex-1 basis-0 flex-col items-center gap-y-1.5 text-center @2xl/stepper:flex-row @2xl/stepper:items-start @2xl/stepper:gap-x-[var(--control-padding,0.625rem)] @2xl/stepper:text-start @2xl/stepper:last:flex-none'
            : 'items-start gap-x-[var(--control-padding,0.625rem)]',
          className,
        ),
        children: (
          <>
            {children}
            <StepperLine passed={step < value} horizontal={horizontal} />
          </>
        ),
      },
      props,
    ),
    render,
  )
  return (
    <StepperItemContext.Provider value={{ step, status, setHasTrigger }}>
      {element}
    </StepperItemContext.Provider>
  )
}

/**
 * The line to the next step, 4px clear of both markers. Once its step is
 * passed it fills from the start on `draw`, in its turn of a move.
 */
function StepperLine({ passed, horizontal }: { passed: boolean; horizontal: boolean }) {
  return (
    <span
      aria-hidden
      data-slot='stepper-line'
      data-passed={passed || undefined}
      className={cn(
        stepLineClassName,
        'group-last/step:hidden',
        horizontal
          ? // Under the titles, it runs from this marker's centre to the next
            // one's, across the gap between the steps; beside them, it takes
            // the room left after this title.
            'absolute start-[calc(50%+var(--stepper-marker)/2+0.25rem)] top-[calc(var(--stepper-marker)/2-0.5px)] h-px w-[calc(100%+var(--stepper-gap)-var(--stepper-marker)-0.5rem)] @2xl/stepper:relative @2xl/stepper:start-auto @2xl/stepper:top-auto @2xl/stepper:mt-[calc(var(--stepper-marker)/2-0.5px)] @2xl/stepper:w-auto @2xl/stepper:min-w-4 @2xl/stepper:flex-1'
          : 'absolute start-[calc(var(--stepper-marker)/2-0.5px)] top-[calc(var(--stepper-marker)+0.25rem)] -bottom-[calc(var(--stepper-gap)-0.25rem)] w-px',
      )}
    >
      <span
        className={cn(
          stepLineFillClassName,
          'delay-[calc(var(--motion-draw-duration,600ms)*var(--stepper-line-delay))] duration-[calc(var(--motion-draw-duration,600ms)*var(--stepper-line-span))]',
          horizontal
            ? 'origin-left scale-x-0 rtl:origin-right [[data-passed]>&]:scale-x-100'
            : 'origin-top scale-y-0 [[data-passed]>&]:scale-y-100',
        )}
      />
    </span>
  )
}

/**
 * The step's mark: its number, or the icon given as its children. A done
 * step shows the Checkbox's tick, which wipes in on `draw`, and an error a
 * cross in an octagon, so neither leans on colour alone. Decorative: the title
 * and the status a screen reader hears say what it is.
 */
function StepperMarker({
  className,
  render,
  children,
  ...props
}: Omit<PartProps<'span'>, 'className' | 'children'> & {
  className?: string
  children?: ReactNode
}) {
  const { step, status } = useStepperItem()
  return renderElement(
    'span',
    mergeProps(
      {
        'data-slot': 'stepper-marker',
        'aria-hidden': true,
        className: cn(
          'relative z-10 flex size-(--stepper-marker) shrink-0 items-center justify-center',
          className,
        ),
        children: <StepMark status={status}>{children ?? step + 1}</StepMark>,
      },
      props,
    ),
    render,
  )
}

/**
 * Makes a step one a person can go to: a `<button>`, or a link with
 * `render={<a href='…' />}`. It picks its step
 * (`onValueChange`); in a `linear` stepper an upcoming step's trigger is
 * disabled, so it leaves the tab order.
 */
function StepperTrigger({
  className,
  disabled,
  onClick,
  ...props
}: Omit<ComponentProps<typeof ButtonPrimitive>, 'className'> & {
  className?: string
}) {
  const { value, linear, select, orientation } = useStepper()
  const { step, setHasTrigger } = useStepperItem()
  useLayoutEffect(() => {
    setHasTrigger(true)
    return () => setHasTrigger(false)
  }, [setHasTrigger])
  return (
    <ButtonPrimitive
      data-slot='stepper-trigger'
      aria-current={step === value ? 'step' : undefined}
      disabled={disabled ?? (linear && step > value)}
      onClick={(event, details) => {
        onClick?.(event, details)
        select(step)
      }}
      className={cn(
        // Its backdrop reaches 4px past the marker and title, where it can't
        // move them, and over a line that runs under a title below its marker.
        'relative z-10 -m-1 flex min-w-0 rounded-[var(--control-radius-capped,var(--radius-md))] p-1 transition-colors duration-[var(--motion-press-duration,400ms)] ease-[var(--motion-press-fade-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))] outline-offset-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden not-data-disabled:hover:bg-accent/70 not-data-disabled:active:bg-accent data-disabled:cursor-default',
        orientation === 'horizontal'
          ? 'flex-col items-center gap-y-1.5 text-center @2xl/stepper:flex-row @2xl/stepper:items-start @2xl/stepper:gap-x-[var(--control-padding,0.625rem)] @2xl/stepper:text-start'
          : 'items-start gap-x-[var(--control-padding,0.625rem)] text-start',
        className,
      )}
      {...props}
    />
  )
}

/** The title and any description, its first line level with the marker beside it. */
function StepperContent({
  className,
  render,
  children,
  ...props
}: Omit<PartProps<'div'>, 'className'> & { className?: string }) {
  const { status } = useStepperItem()
  const { orientation } = useStepper()
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'stepper-content',
        className: cn(
          'flex min-w-0 flex-col gap-0.5',
          orientation === 'horizontal'
            ? 'max-w-full @2xl/stepper:py-[calc((var(--stepper-marker)-1.25rem)/2)]'
            : 'py-[calc((var(--stepper-marker)-1.25rem)/2)]',
          className,
        ),
        children: (
          <>
            {stepStatusText[status] ? (
              <span className='sr-only'>{stepStatusText[status]}: </span>
            ) : null}
            {children}
          </>
        ),
      },
      props,
    ),
    render,
  )
}

/**
 * Muted while upcoming, destructive on an error. A word too long for its
 * column is hyphenated, and breaks only where it can't be, rather than run
 * out of the box. Under the markers of a narrow horizontal stepper it is a
 * size smaller.
 */
function StepperTitle({
  className,
  render,
  ...props
}: Omit<PartProps<'div'>, 'className'> & { className?: string }) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'stepper-title',
        className: cn(
          'text-sm leading-5 font-medium wrap-break-word hyphens-auto transition-colors @max-md/stepper:group-data-[orientation=horizontal]/stepper:text-xs @max-md/stepper:group-data-[orientation=horizontal]/stepper:leading-4 duration-[var(--motion-morph-duration,700ms)] ease-[var(--motion-morph-fade-easing,linear(0,_0.0721,_0.2191,_0.3786,_0.5232,_0.6435,_0.7385,_0.8109,_0.8649,_0.9044,_0.9328,_0.9532,_0.9675,_0.9776,_0.9846,_0.9894,_0.9928,_0.9951,_0.9967,_0.9977,_0.9985,_0.999,_1))] [transition-delay:var(--step-wait,0s)] group-data-[status=error]/step:text-destructive group-data-[status=upcoming]/step:text-muted-foreground',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

/**
 * A line under the title: what the step asks for, or that it's optional.
 * Under the markers of a narrow horizontal stepper the columns are too narrow
 * for every one, so only the current step's shows, a size smaller, and a
 * screen reader reads the rest.
 */
function StepperDescription({
  className,
  render,
  ...props
}: Omit<PartProps<'div'>, 'className'> & { className?: string }) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'stepper-description',
        className: cn(
          'text-muted-foreground text-sm leading-5 text-pretty wrap-break-word hyphens-auto @max-md/stepper:group-data-[orientation=horizontal]/stepper:text-xs @max-md/stepper:group-data-[orientation=horizontal]/stepper:leading-4 @max-md/stepper:group-data-[orientation=horizontal]/stepper:not-group-data-current/step:sr-only',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

export { Stepper, StepperContent, StepperDescription, StepperItem, StepperMarker, StepperTitle, StepperTrigger }
export type { StepperOrientation, StepperStatus }

export default Stepper
