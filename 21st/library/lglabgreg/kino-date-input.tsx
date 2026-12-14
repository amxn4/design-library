"use client"

import { DateInput as DateInputPrimitive, DateInputSegment, type DateInputSegmentData } from "@ui-sdk/react/date-input"
import { type ComponentProps, type Ref, type RefCallback, useMemo, useRef, createContext, type SubmitEvent, type RefObject, useCallback, useContext, useEffect, useId, useLayoutEffect, useState, type PointerEvent, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Label as LabelPrimitive } from "@ui-sdk/react/label"
import { Field as FieldPrimitive, FieldDescription as FieldDescriptionPrimitive, FieldError as FieldErrorPrimitive, FieldGroup as FieldGroupPrimitive, FieldLabel as FieldLabelPrimitive, FieldLegend as FieldLegendPrimitive, FieldSet as FieldSetPrimitive } from "@ui-sdk/react/field"
import { CircleXIcon, SearchIcon } from "lucide-react"
import { InputGroup as InputGroupPrimitive, Input as InputPrimitive } from "@ui-sdk/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import { numberFormatter as madeOnce } from "@ui-sdk/core/number"
import * as plain from "@ui-sdk/core/date"

const labelClassName =
  'flex items-center gap-2 text-sm leading-5 font-medium select-none group-data-disabled/field:opacity-50 peer-disabled:opacity-50 has-disabled:opacity-50'

function Label({
  className,
  ...props
}: Omit<ComponentProps<typeof LabelPrimitive>, 'className'> & { className?: string }) {
  return <LabelPrimitive className={cn(labelClassName, className)} {...props} />
}

export { Label, labelClassName }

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

const noChange = () => () => {}

export function useClientValue<T>(read: () => T, onServer: T): T {
  return useSyncExternalStore(noChange, read, () => onServer)
}

const optionsOf = new WeakMap<Intl.NumberFormat, Intl.NumberFormatOptions | undefined>()

export function numberFormatter(
  locale: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): Intl.NumberFormat {

  const tag =
    typeof locale === 'string' || locale === undefined
      ? locale
      : Intl.NumberFormat.supportedLocalesOf(locale)[0]
  if (format && DURATION in format) return durationFormatter(tag, format)
  const formatter = madeOnce(tag, format)
  if (!optionsOf.has(formatter)) optionsOf.set(formatter, format)
  return formatter
}

export function formatOptionsOf(
  formatter: Intl.NumberFormat,
): Intl.NumberFormatOptions | undefined {
  return optionsOf.get(formatter)
}

const DURATION = Symbol.for('kino.duration')

export function durationFormat(): Intl.NumberFormatOptions {
  return {
    style: 'unit',
    unit: 'second',
    unitDisplay: 'narrow',
    maximumFractionDigits: 0,
    [DURATION]: true,
  } as Intl.NumberFormatOptions
}

const SPANS = [
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
] as const

export function durationSpans(seconds: number): [unit: string, size: number][] {
  let left = Math.round(Math.abs(seconds))
  const spans: [string, number][] = []
  for (const [unit, size] of SPANS) {
    const count = Math.floor(left / size)
    left -= count * size
    if (count > 0) spans.push([unit, count])
  }
  return spans.length > 0 ? spans : [['second', 0]]
}

const durations = new Map<string, Intl.NumberFormat>()

function durationFormatter(
  tag: string | undefined,
  format: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${tag}|${format.signDisplay ?? 'auto'}`
  const made = durations.get(key)
  if (made) return made
  const sign = madeOnce(tag, { signDisplay: format.signDisplay })
  const unit = (name: string) =>
    madeOnce(tag, { style: 'unit', unit: name, unitDisplay: 'narrow' })
  const formatToParts = (value: number | bigint): Intl.NumberFormatPart[] => {
    const seconds = Math.round(Number(value))
    const signs = sign
      .formatToParts(Math.sign(seconds))
      .filter((part) => part.type === 'minusSign' || part.type === 'plusSign')
    const spans = durationSpans(seconds).flatMap(([name, count], at) => [
      ...(at > 0 ? [{ type: 'literal' as const, value: ' ' }] : []),
      ...unit(name).formatToParts(count),
    ])
    return [...signs, ...spans]
  }
  const formatter = {
    format: (value: number | bigint) =>
      formatToParts(value)
        .map((part) => part.value)
        .join(''),
    formatToParts,
    resolvedOptions: () => ({
      ...unit('second').resolvedOptions(),
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      signDisplay: format.signDisplay ?? 'auto',
    }),
  } as unknown as Intl.NumberFormat
  optionsOf.set(formatter, format)
  durations.set(key, formatter)
  return formatter
}

export function formatCharacterCount(length: number, limit?: number, locale?: string) {
  const numbers = numberFormatter(locale)
  if (limit !== undefined)
    return `${numbers.format(length)} of ${numbers.format(limit)} characters`
  return `${numbers.format(length)} ${length === 1 ? 'character' : 'characters'}`
}

const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

export function formatFileSize(bytes: number, locale?: string) {
  if (bytes < 1000) {
    return numberFormatter(locale, {
      style: 'unit',
      unit: 'byte',
      unitDisplay: 'narrow',
    })
      .format(bytes)
      .replace(/(\d)B$/, '$1 B')
  }
  let size = bytes / 1000
  let unit = 0

  const digits = (value: number) => (value < 9.95 ? 1 : 0)
  const rounded = (value: number) => Number(value.toFixed(digits(value)))
  while (rounded(size) >= 1000 && unit < UNITS.length - 1) {
    size /= 1000
    unit += 1
  }
  return numberFormatter(locale, {
    style: 'unit',
    unit: UNITS[unit],
    unitDisplay: 'short',
    maximumFractionDigits: digits(size),
  }).format(size)
}

export function formatClock(seconds: number, locale?: string) {
  const whole = Math.floor(Math.abs(seconds))
  const two = numberFormatter(locale, {
    minimumIntegerDigits: 2,
    useGrouping: false,
  })
  const one = numberFormatter(locale, { useGrouping: false })
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const clock = [
    ...(hours > 0 ? [one.format(hours), two.format(minutes)] : [one.format(minutes)]),
    two.format(whole % 60),
  ].join(':')
  return seconds <= -1 ? `-${clock}` : clock
}

export function spokenTime(seconds: number, locale?: string) {
  const spans = durationSpans(Math.floor(Math.abs(seconds))).map(([unit, count]) =>
    numberFormatter(locale, {
      style: 'unit',
      unit,
      unitDisplay: 'long',
    }).format(count),
  )
  return new Intl.ListFormat(locale, { type: 'unit', style: 'long' }).format(spans)
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface DateFields {
  year: number | null
  month: number | null
  day: number | null
}

export const EMPTY_DATE: DateFields = { year: null, month: null, day: null }

const ISO_MONTH = /^(\d{4})-(\d{2})$/

const pad = (value: number, length: number) => String(value).padStart(length, '0')

export function daysInMonth(month: number, year: number | null): number {

  return plain.daysInMonth(year ?? 2000, month)
}

export function toISODate(fields: DateFields): string | null {
  const { year, month, day } = fields
  if (year === null || month === null || day === null) return null
  return plain.isoDate(year, month, day) ?? null
}

export function fromISODate(value: string | null | undefined): DateFields {
  return plain.dateParts(value) ?? EMPTY_DATE
}

export function isISODate(value: unknown): value is string {
  return plain.isISODate(value)
}

export function isISOMonth(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = ISO_MONTH.exec(value)
  return (
    match !== null &&
    Number(match[1]) >= 1 &&
    Number(match[2]) >= 1 &&
    Number(match[2]) <= 12
  )
}

export function addDays(value: string, count: number): string {
  return plain.addDays(value, count)
}

export function daysBetween(from: string, to: string): number {
  return plain.daysBetween(from, to)
}

export function weekday(value: string): Weekday {
  return plain.weekday(value) as Weekday
}

export function monthOf(value: string): string {
  return value.slice(0, 7)
}

export function monthParts(month: string): { year: number; month: number } {
  if (!isISOMonth(month)) throw new RangeError(`Not a yyyy-mm month: ${String(month)}`)
  return { year: Number(month.slice(0, 4)), month: Number(month.slice(5, 7)) }
}

export function shiftMonth(month: string, count: number): string {
  return monthOf(plain.addMonths(firstOfMonth(month), count))
}

export function monthsBetween(from: string, to: string): number {
  const a = monthParts(from)
  const b = monthParts(to)
  return (b.year - a.year) * 12 + (b.month - a.month)
}

export function addMonths(value: string, count: number): string {
  return plain.addMonths(value, count)
}

export function addYears(value: string, count: number): string {
  return plain.addYears(value, count)
}

export function firstOfMonth(month: string): string {
  monthParts(month)
  return `${month}-01`
}

export function lastOfMonth(month: string): string {
  return plain.endOfMonth(firstOfMonth(month))
}

export function startOfWeek(value: string, first: Weekday): string {
  return plain.startOfWeek(value, first)
}

export function endOfWeek(value: string, first: Weekday): string {
  return plain.endOfWeek(value, first)
}

export function weekOfYear(value: string, first: Weekday): number {

  const fewest = first === 1 ? 4 : 1
  const start = startOfWeek(value, first)
  const year = fromISODate(addDays(start, 7 - fewest)).year ?? 1
  const opening = startOfWeek(`${pad(year, 4)}-01-01`, first)
  const firstWeek =
    fromISODate(addDays(opening, 7 - fewest)).year === year
      ? opening
      : addDays(opening, 7)
  return daysBetween(firstWeek, start) / 7 + 1
}

export function monthGrid(
  month: string,
  first: Weekday,
  { fixedWeeks = false }: { fixedWeeks?: boolean } = {},
): string[][] {
  return plain.monthGrid(firstOfMonth(month), {
    weekStartsOn: first,
    fixedWeeks,
  })
}

export function clampDate(
  value: string,
  min?: string | null,
  max?: string | null,
): string {
  return plain.clampDate(value, min, max)
}

const zoneFormats = new Map<string, Intl.DateTimeFormat>()

function zoneFormatter(part: 'date' | 'time', timeZone: string | undefined) {
  const key = `${part}|${timeZone ?? ''}`
  let format = zoneFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(
      'en-US',
      part === 'date'
        ? {
            timeZone,
            calendar: 'gregory',
            numberingSystem: 'latn',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }
        : {
            timeZone,
            numberingSystem: 'latn',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23',
          },
    )
    zoneFormats.set(key, format)
  }
  return format
}

export function today(timeZone?: string, now: number = Date.now()): string {
  const parts = zoneFormatter('date', timeZone).formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return `${pad(value('year'), 4)}-${pad(value('month'), 2)}-${pad(value('day'), 2)}`
}

export function daysAgoInline(days: number): string {
  const day = new Date()
  day.setDate(day.getDate() - days)
  return [
    String(day.getFullYear()).padStart(4, '0'),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-')
}

export function browserLocale(): string {
  return new Intl.DateTimeFormat().resolvedOptions().locale
}

export function useToday(timeZone?: string): string | null {
  return useClientValue<string | null>(() => today(timeZone), null)
}

let minute = 0

function watchMinutes(change: () => void) {
  const tick = () => {
    minute = Date.now()
    change()
  }
  tick()
  const timer = setInterval(tick, 60_000)
  return () => clearInterval(timer)
}

export function useNow(): number | null {
  return useSyncExternalStore(
    watchMinutes,
    () => minute || null,
    () => null,
  )
}

export function parseDate(
  text: string,
  locale?: string,
  today?: string,
): string | undefined {
  return plain.parseDate(text, locale, today ? { referenceDate: today } : undefined)
}

export function datePlaceholder(locale?: string): string {
  return plain.datePattern(locale).placeholder
}

export function useLocale(locale: string | undefined): string {
  const browser = useClientValue(browserLocale, 'en-US')
  return locale ?? browser
}

const SUNDAY_REGIONS = new Set(
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'.split(
    ' ',
  ),
)
const SATURDAY_REGIONS = new Set('AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' '))
const FRIDAY_REGIONS = new Set(['MV'])

const FW_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

type WeekInfoLocale = Intl.Locale & {
  getWeekInfo?: () => { firstDay?: number }
  weekInfo?: { firstDay?: number }
}

export function tableWeekStart(locale: string): Weekday {
  const tag = new Intl.Locale(locale)
  const named = /-u(?:-[a-z0-9]{2,8})*?-fw-([a-z]{3})(?:-|$)/i.exec(tag.toString())?.[1]
  const day = FW_DAYS.indexOf(named?.toLowerCase() ?? '')
  if (day >= 0) return day as Weekday
  const region = tag.maximize().region ?? ''
  if (SUNDAY_REGIONS.has(region)) return 0
  if (SATURDAY_REGIONS.has(region)) return 6
  if (FRIDAY_REGIONS.has(region)) return 5
  return 1
}

export function weekStart(locale?: string): Weekday {
  let tag: WeekInfoLocale
  try {
    tag = new Intl.Locale(locale ?? browserLocale())
  } catch {
    return 1
  }

  const first = (tag.getWeekInfo?.() ?? tag.weekInfo)?.firstDay
  if (first !== undefined && first >= 1 && first <= 7) return (first % 7) as Weekday
  return tableWeekStart(tag.toString())
}

const formats = new Map<string, Intl.DateTimeFormat>()

function formatter(locale: string | undefined, options: Intl.DateTimeFormatOptions) {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`
  let format = formats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      ...options,
      calendar: 'gregory',
      timeZone: 'UTC',
    })
    formats.set(key, format)
  }
  return format
}

function instant(value: string): number {
  const { date, time } = splitDateTime(value)
  if (date === null) throw new RangeError(`Not a date: ${value}`)
  const parts = time === null ? null : timeParts(time)
  const seconds = parts ? parts.hours * 3600 + parts.minutes * 60 + parts.seconds : 0
  const { year, month, day } = fromISODate(date)

  const at = new Date(0)
  at.setUTCFullYear(year ?? 1, (month ?? 1) - 1, day ?? 1)
  return at.getTime() + seconds * 1000
}

export function formatDate(
  date: string,
  locale: string | undefined,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
): string {
  return formatter(locale, options).format(instant(date))
}

export function formatDateRange(
  start: string,
  end: string,
  locale: string | undefined,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
): string {

  return formatter(locale, options)
    .formatRange(instant(start), instant(end))
    .replace(/[\u2009\u202f]/g, ' ')
}

export function formatDateToParts(
  date: string,
  locale: string | undefined,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
): Intl.DateTimeFormatPart[] {
  return formatter(locale, options).formatToParts(instant(date))
}

export function monthNames(locale?: string, width: 'short' | 'long' = 'short'): string[] {
  return Array.from(
    { length: 12 },
    (_, index) =>
      formatDateToParts(`2000-${pad(index + 1, 2)}-01`, locale, {
        year: 'numeric',
        month: width,
        day: '2-digit',
        numberingSystem: 'latn',
      }).find((part) => part.type === 'month')?.value ?? String(index + 1),
  )
}

export function weekdayNames(
  locale: string | undefined,
  first: Weekday,
  width: 'narrow' | 'short' | 'long' = 'short',
): string[] {

  return Array.from({ length: 7 }, (_, index) =>
    formatDate(`2023-01-0${((first + index) % 7) + 1}`, locale, {
      weekday: width,
    }),
  )
}

export function monthLabel(
  month: string,
  locale?: string,
  width: 'long' | 'short' | 'narrow' = 'long',
): string {
  return formatDate(`${month}-01`, locale, {
    month: width,
    year: 'numeric',
    numberingSystem: 'latn',
  })
}

export function dayLabel(date: string, locale?: string): string {
  return formatDate(date, locale, { day: 'numeric', numberingSystem: 'latn' })
}

export function yearLabel(year: number, locale?: string): string {
  return formatDate(`${yearMonth(year, 1)}-01`, locale, {
    year: 'numeric',
    numberingSystem: 'latn',
  })
}

export function monthName(
  month: string,
  locale?: string,
  width: 'short' | 'long' = 'short',
): string {
  return formatDate(`${month}-01`, locale, { month: width })
}

export function yearMonth(year: number, month: number): string {
  const value = `${pad(year, 4)}-${pad(month, 2)}`
  if (!isISOMonth(value)) throw new RangeError(`Not a month: ${year}, ${month}`)
  return value
}

export function yearPage(year: number, size: number): number {
  return year - ((((year - 1) % size) + size) % size)
}

export type DateMatcher =
  | string
  | { from: string; to: string }
  | { weekday: readonly Weekday[] }
  | { before: string }
  | { after: string }
  | ((date: string) => boolean)

export type DateMatchers = DateMatcher | readonly DateMatcher[]

export function matchesDate(
  date: string,
  matchers: DateMatchers | null | undefined,
): boolean {
  if (!matchers) return false
  const list: readonly DateMatcher[] = Array.isArray(matchers) ? matchers : [matchers]
  return list.some((matcher) => {
    if (typeof matcher === 'string') return date === matcher
    if (typeof matcher === 'function') return matcher(date)
    if ('from' in matcher) return date >= matcher.from && date <= matcher.to
    if ('weekday' in matcher) return matcher.weekday.includes(weekday(date))
    if ('before' in matcher) return date < matcher.before
    return date > matcher.after
  })
}

export type DateRange = readonly [start: string, end: string]

export interface RangeRules {
  minDays?: number
  maxDays?: number

  allowUnavailable?: boolean
  unavailable?: DateMatchers | null
}

export function orderRange(a: string, b: string): DateRange {
  return a <= b ? [a, b] : [b, a]
}

export function rangeLength([start, end]: DateRange): number {
  return daysBetween(start, end) + 1
}

export function isAllowedRange(range: DateRange, rules: RangeRules): boolean {
  const [start, end] = range
  if (start > end) return false
  const length = rangeLength(range)
  if (rules.minDays !== undefined && length < rules.minDays) return false
  if (rules.maxDays !== undefined && length > rules.maxDays) return false
  if (matchesDate(start, rules.unavailable) || matchesDate(end, rules.unavailable))
    return false
  if (!rules.allowUnavailable && rules.unavailable) {
    for (let day = addDays(start, 1); day < end; day = addDays(day, 1)) {
      if (matchesDate(day, rules.unavailable)) return false
    }
  }
  return true
}

export type DateGranularity = 'year' | 'month' | 'day'

export type TimeGranularity = 'hour' | 'minute' | 'second'

export type Granularity = DateGranularity | TimeGranularity

const ISO_YEAR = /^\d{4}$/

export function isISOYear(value: unknown): value is string {
  return typeof value === 'string' && ISO_YEAR.test(value) && Number(value) >= 1
}

export function dateGranularity(granularity: Granularity): DateGranularity {
  return granularity === 'year' || granularity === 'month' ? granularity : 'day'
}

export function timeGranularity(granularity: Granularity): TimeGranularity | null {
  return granularity === 'hour' || granularity === 'minute' || granularity === 'second'
    ? granularity
    : null
}

export function toDateValue(
  fields: DateFields,
  granularity: DateGranularity,
): string | null {
  if (granularity === 'day') return toISODate(fields)
  const { year, month } = fields
  if (year === null || year < 1 || year > 9999) return null
  if (granularity === 'year') return pad(year, 4)
  if (month === null || month < 1 || month > 12) return null
  return yearMonth(year, month)
}

export function fromDateValue(value: string | null | undefined): DateFields {
  if (isISOYear(value)) return { year: Number(value), month: null, day: null }
  if (isISOMonth(value)) {
    const { year, month } = monthParts(value)
    return { year, month, day: null }
  }
  return fromISODate(value)
}

export function granularityOf(value: unknown): DateGranularity | null {
  if (isISOYear(value)) return 'year'
  if (isISOMonth(value)) return 'month'
  return isISODate(value) ? 'day' : null
}

export function dateSpan(value: string): DateRange | null {
  if (isISOYear(value)) return [`${value}-01-01`, `${value}-12-31`]
  if (isISOMonth(value)) return [firstOfMonth(value), lastOfMonth(value)]
  return isISODate(value) ? [value, value] : null
}

const ISO_TIME = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/

export function timeParts(
  value: string | null | undefined,
): { hours: number; minutes: number; seconds: number } | null {
  const match = value ? ISO_TIME.exec(value) : null
  if (!match) return null
  const [hours, minutes, seconds] = [match[1], match[2], match[3] ?? '0'].map(Number)
  if (hours > 23 || minutes > 59 || seconds > 59) return null
  return { hours, minutes, seconds }
}

export function isISOTime(value: unknown): value is string {
  return typeof value === 'string' && timeParts(value) !== null
}

export function timeValue(
  hours: number,
  minutes: number,
  seconds: number,
  granularity: TimeGranularity = 'minute',
): string | null {
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  if (seconds < 0 || seconds > 59) return null
  const time = `${pad(hours, 2)}:${pad(granularity === 'hour' ? 0 : minutes, 2)}`
  return granularity === 'second' ? `${time}:${pad(seconds, 2)}` : time
}

export const DAY_MINUTES = 1440

export function minuteOfDay(value: string | null | undefined): number | null {
  const time = timeParts(value)
  return time ? time.hours * 60 + time.minutes : null
}

export function timeOfMinute(minute: number): string | null {
  return Number.isInteger(minute)
    ? timeValue(Math.floor(minute / 60), minute % 60, 0)
    : null
}

function secondsOf(value: string): number | null {
  const time = timeParts(value)
  return time ? time.hours * 3600 + time.minutes * 60 + time.seconds : null
}

export function timeOutOfRange(
  value: string | null,
  min?: string,
  max?: string,
): boolean {
  const time = value === null ? null : secondsOf(value)
  if (time === null) return false
  const from = min === undefined ? null : secondsOf(min)
  const to = max === undefined ? null : secondsOf(max)
  if (from !== null && to !== null && from > to) return time < from && time > to
  return (from !== null && time < from) || (to !== null && time > to)
}

export function currentTime(timeZone?: string, now: number = Date.now()): string {
  const parts = zoneFormatter('time', timeZone).formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return `${pad(value('hour'), 2)}:${pad(value('minute'), 2)}:${pad(value('second'), 2)}`
}

export type HourCycle = 12 | 24

export function localeHourCycle(locale?: string): HourCycle {
  const cycle = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
  }).resolvedOptions().hourCycle
  return cycle === 'h11' || cycle === 'h12' ? 12 : 24
}

export function dayPeriodNames(locale?: string): [string, string] {
  const name = (time: string, fallback: string) =>
    formatDateToParts(`2000-01-01T${time}`, locale, {
      hour: 'numeric',
      hourCycle: 'h12',
    }).find((part) => part.type === 'dayPeriod')?.value ?? fallback
  return [name('01:00', 'AM'), name('13:00', 'PM')]
}

export function formatTime(
  value: string,
  locale: string | undefined,
  hourCycle: HourCycle,
): string {
  const time = timeParts(value)
  if (!time) return value
  return formatDate(`2000-01-01T${value}`, locale, {

    hour: hourCycle === 12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    ...(time.seconds ? { second: '2-digit' } : {}),
    hourCycle: hourCycle === 12 ? 'h12' : 'h23',
  })
}

export function formatClockLibDates(
  value: string,
  locale: string | undefined,
  hourCycle: HourCycle = localeHourCycle(locale),
): string {
  const time = timeParts(value)
  if (hourCycle === 24 || !time || time.minutes !== 0 || time.seconds !== 0) {
    return formatTime(value, locale, hourCycle)
  }
  return formatDate(`2000-01-01T${value}`, locale, {
    hour: 'numeric',
    hourCycle: 'h12',
  })
}

export function splitDateTime(value: string | null | undefined): {
  date: string | null
  time: string | null
} {
  if (!value) return { date: null, time: null }
  const at = value.indexOf('T')
  const date = at === -1 ? value : value.slice(0, at)
  const time = at === -1 ? '' : value.slice(at + 1)
  return {
    date: isISODate(date) ? date : null,
    time: isISOTime(time) ? time : null,
  }
}

export function joinDateTime(date: string | null, time: string | null): string | null {
  if (date === null && time === null) return null
  return `${date ?? ''}T${time ?? ''}`
}

export function isISODateTime(value: string | null | undefined): boolean {
  if (!value?.includes('T')) return false
  const { date, time } = splitDateTime(value)
  return date !== null && time !== null
}

export function formatValue(
  value: string,
  locale: string | undefined,
  hourCycle?: HourCycle,
): string | null {
  if (isISOYear(value)) return yearLabel(Number(value), locale)
  if (isISOMonth(value)) return monthLabel(value, locale)
  if (isISODate(value)) return formatDate(value, locale, { dateStyle: 'medium' })
  if (!isISODateTime(value)) return null
  const seconds = timeParts(splitDateTime(value).time)?.seconds
  return formatDate(value, locale, {
    dateStyle: 'medium',
    timeStyle: seconds ? 'medium' : 'short',
    ...(hourCycle ? { hourCycle: hourCycle === 12 ? 'h12' : 'h23' } : {}),
  })
}

function momentsOf(value: string): [string, string] | null {
  if (isISODateTime(value)) {
    const { date, time } = splitDateTime(value)
    const parts = timeParts(time)
    if (!parts || date === null) return null
    const at = `${date}T${timeValue(parts.hours, parts.minutes, parts.seconds, 'second')}`
    return [at, at]
  }
  const span = dateSpan(value)
  return span && [`${span[0]}T00:00:00`, `${span[1]}T23:59:59`]
}

export function outsideBounds(
  value: string | null,
  min?: string | null,
  max?: string | null,
): boolean {
  const own = value === null ? null : momentsOf(value)
  if (!own) return false
  const low = min ? momentsOf(min) : null
  const high = max ? momentsOf(max) : null
  return (low !== null && own[1] < low[0]) || (high !== null && own[0] > high[1])
}

export function boundDay(
  value: string | null | undefined,
  side: 'start' | 'end',
): string | undefined {
  if (!value) return undefined
  const day = splitDateTime(value).date
  const span = isISODateTime(value) && day ? dateSpan(day) : dateSpan(value)
  return span ? span[side === 'start' ? 0 : 1] : undefined
}

function instantTime(instant: string | number): number {
  const time = typeof instant === 'number' ? instant : Date.parse(instant)
  if (Number.isNaN(time)) throw new RangeError(`Not an instant: ${instant}`)
  return time
}

export function isoInstant(time: number): string {
  return new Date(instantTime(time)).toISOString()
}

export function compareInstants(a: string | number, b: string | number): number {
  return instantTime(a) - instantTime(b)
}

export function wallClock(instant: string | number, timeZone?: string): string {
  const time = instantTime(instant)
  return `${today(timeZone, time)}T${currentTime(timeZone, time)}`
}

export function dayOf(instant: string | number, timeZone?: string): string {
  return today(timeZone, instantTime(instant))
}

export function timeOf(instant: string | number, timeZone?: string): string {
  return wallClock(instant, timeZone).slice(11, 16)
}

export function instantAfter(instant: number, minutes: number): number {
  return instant + minutes * MINUTE_MS
}

export interface DayGroup<Item> {
  day: string
  items: Item[]
}

export function byDay<Item extends { at: string | number }>(
  items: readonly Item[],
  timeZone?: string,
): DayGroup<Item>[] {
  const groups = new Map<string, DayGroup<Item>>()
  for (const item of items) {
    const day = dayOf(item.at, timeZone)
    const group = groups.get(day)
    if (group) group.items.push(item)
    else groups.set(day, { day, items: [item] })
  }
  return [...groups.values()]
}

export function zonedInstant(dateTime: string, timeZone?: string): number {
  const wanted = instant(dateTime)
  const offset = (at: number) => instant(wallClock(at, timeZone)) - at

  const before = wanted - offset(wanted - HALF_DAY_MS)
  const after = wanted - offset(wanted + HALF_DAY_MS)
  const read = [before, after].filter((at) => at + offset(at) === wanted)
  return read.length > 0 ? Math.max(...read) : before
}

const HALF_DAY_MS = 43_200_000

export type DateTimeRange = readonly [start: string, end: string]

export type TimeMatcher =
  | string
  | { from: string; to: string }
  | { before: string }
  | { after: string }
  | ((dateTime: string) => boolean)

export type TimeMatchers = TimeMatcher | readonly TimeMatcher[]

function toMinute(dateTime: string): string {
  return dateTime.slice(0, 16)
}

function matcherList(matchers: TimeMatchers | null | undefined): readonly TimeMatcher[] {
  if (!matchers) return []
  return typeof matchers === 'object' && Array.isArray(matchers)
    ? (matchers as readonly TimeMatcher[])
    : [matchers as TimeMatcher]
}

export function addMinutes(dateTime: string, minutes: number): string {
  return toMinute(isoInstant(instant(dateTime) + minutes * MINUTE_MS))
}

function wallMinutes(from: string, to: string): number {
  return Math.round((instant(to) - instant(from)) / MINUTE_MS)
}

function matchesMoment(dateTime: string, matcher: TimeMatcher): boolean {
  const at = toMinute(dateTime)
  if (typeof matcher === 'function') return matcher(at)
  if (typeof matcher === 'string') {
    return isISOTime(matcher)
      ? at.slice(11) === matcher.slice(0, 5)
      : at === toMinute(matcher)
  }
  if ('before' in matcher) return at < toMinute(matcher.before)
  if ('after' in matcher) return at > toMinute(matcher.after)
  if (isISOTime(matcher.from)) {
    const minute = minuteOfDay(at.slice(11)) ?? 0
    const from = minuteOfDay(matcher.from) ?? 0
    const to = minuteOfDay(matcher.to) ?? 0
    return from <= to ? minute >= from && minute < to : minute >= from || minute < to
  }
  return at >= toMinute(matcher.from) && at < toMinute(matcher.to)
}

function holdsTaken(
  start: string,
  end: string,
  matchers: readonly TimeMatcher[],
): boolean {
  const from = toMinute(start)
  const to = toMinute(end)
  if (from >= to) return false
  const minutes = wallMinutes(from, to)
  return matchers.some((matcher) => {
    if (typeof matcher === 'function') {
      for (let minute = 0; minute < minutes; minute += 1) {
        if (matcher(addMinutes(from, minute))) return true
      }
      return false
    }
    if (typeof matcher === 'object' && 'before' in matcher) {
      return from < toMinute(matcher.before)
    }
    if (typeof matcher === 'object' && 'after' in matcher) {

      return to > addMinutes(toMinute(matcher.after), 1)
    }

    const daily =
      typeof matcher === 'string' ? isISOTime(matcher) : isISOTime(matcher.from)
    if (daily) {
      if (minutes >= DAY_MINUTES) return true
      const begins = typeof matcher === 'string' ? matcher : matcher.from
      const first = `${from.slice(0, 10)}T${begins.slice(0, 5)}`
      const next = addMinutes(first, DAY_MINUTES)
      return (
        matchesMoment(from, matcher) || [first, next].some((at) => at >= from && at < to)
      )
    }
    if (typeof matcher === 'string') {
      const at = toMinute(matcher)
      return at >= from && at < to
    }
    return toMinute(matcher.from) < to && from < toMinute(matcher.to)
  })
}

export function matchesTime(
  dateTime: string,
  matchers: TimeMatchers | null | undefined,
  side: 'start' | 'end' = 'start',
): boolean {
  const list = matcherList(matchers)
  if (side === 'start') return list.some((matcher) => matchesMoment(dateTime, matcher))
  return holdsTaken(addMinutes(dateTime, -1), dateTime, list)
}

export type SlotState = 'open' | 'taken' | 'outside'

export interface TimeSlot {
  time: string
  state: SlotState
}

export interface SlotRules {

  step: number

  from?: string
  to?: string

  min?: string | null
  max?: string | null

  unavailable?: TimeMatchers | null

  side?: 'start' | 'end'

  after?: string | null

  include?: readonly string[]

  timeZone?: string
}

function isSlotStep(step: number): boolean {
  if (!Number.isInteger(step) || step < 1) return false
  return step <= 60 ? 60 % step === 0 : DAY_MINUTES % step === 0
}

export function daySlots(date: string, rules: SlotRules): TimeSlot[] {
  if (!isSlotStep(rules.step)) {
    throw new RangeError(`A slot step divides the hour or the day: ${rules.step}`)
  }
  const first = minuteOfDay(rules.from) ?? 0
  const last = minuteOfDay(rules.to) ?? DAY_MINUTES - 1
  const minutes = new Set<number>()
  for (let minute = first; minute <= last; minute += rules.step) minutes.add(minute)
  for (const time of rules.include ?? []) {
    const minute = minuteOfDay(time)
    if (minute !== null) minutes.add(minute)
  }
  const unavailable = matcherList(rules.unavailable)
  const after = rules.after ? toMinute(rules.after) : null
  const side = rules.side ?? 'start'

  let reach = after
  let blocked = false
  const slots: TimeSlot[] = []
  for (const minute of [...minutes].toSorted((a, b) => a - b)) {
    const time = timeOfMinute(minute) ?? '00:00'
    const at = `${date}T${time}`
    if (
      rules.timeZone &&
      toMinute(wallClock(zonedInstant(at, rules.timeZone), rules.timeZone)) !== at
    ) {
      continue
    }
    slots.push({ time, state: slotState(at) })
  }
  return slots

  function slotState(at: string): SlotState {
    if (outsideBounds(at, rules.min, rules.max)) return 'outside'
    if (after === null || reach === null) {
      return matchesTime(at, unavailable, side) ? 'taken' : 'open'
    }
    if (at <= after || blocked) return 'outside'
    blocked = holdsTaken(reach, at, unavailable)
    reach = at
    if (!blocked) return 'open'
    return matchesTime(at, unavailable, 'end') ? 'taken' : 'outside'
  }
}

export function snapTime(
  time: string,
  step: number,
  to: 'floor' | 'ceil' | 'nearest' = 'nearest',
): string {
  const minute = minuteOfDay(time)
  if (minute === null || !isSlotStep(step)) return time
  const round = to === 'floor' ? Math.floor : to === 'ceil' ? Math.ceil : Math.round
  const snapped = Math.min(round(minute / step) * step, DAY_MINUTES - step)
  return timeOfMinute(snapped) ?? time
}

export function rangeMinutes([start, end]: DateTimeRange, timeZone?: string): number {
  if (!timeZone) return wallMinutes(start, end)
  return Math.round(
    (zonedInstant(end, timeZone) - zonedInstant(start, timeZone)) / MINUTE_MS,
  )
}

export function orderDateTimeRange(a: string, b: string): DateTimeRange {
  return toMinute(a) <= toMinute(b) ? [a, b] : [b, a]
}

export function isAllowedDateTimeRange(
  range: DateTimeRange,
  rules: {
    minMinutes?: number
    maxMinutes?: number
    min?: string | null
    max?: string | null
    unavailable?: TimeMatchers | null
    timeZone?: string
  },
): boolean {
  const [start, end] = range
  if (toMinute(end) <= toMinute(start)) return false
  if (
    outsideBounds(start, rules.min, rules.max) ||
    outsideBounds(end, rules.min, rules.max)
  )
    return false
  const length = rangeMinutes(range, rules.timeZone)
  if (rules.minMinutes !== undefined && length < rules.minMinutes) return false
  if (rules.maxMinutes !== undefined && length > rules.maxMinutes) return false
  return !holdsTaken(start, end, matcherList(rules.unavailable))
}

const relativeFormats = new Map<string, Intl.RelativeTimeFormat>()

function relativeFormatter(locale: string | undefined, style: 'long' | 'narrow') {
  const key = `${locale ?? ''}|${style}`
  let format = relativeFormats.get(key)
  if (!format) {
    format = new Intl.RelativeTimeFormat(locale, { style, numeric: 'auto' })
    relativeFormats.set(key, format)
  }
  return format
}

function capitalise(text: string, locale: string | undefined): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
}

export function dayHeading(date: string, now: string, locale?: string): string {
  const ago = daysBetween(date, now)
  if (ago <= 1) {
    const words = relativeFormatter(locale, 'long')
    return capitalise(words.format(-Math.max(0, ago), 'day'), locale)
  }
  if (ago < 7) return capitalise(formatDate(date, locale, { weekday: 'long' }), locale)
  return dayAndMonth(date, now, locale)
}

export function dayAndMonth(date: string, now: string, locale?: string): string {
  return formatDate(date, locale, {
    day: 'numeric',
    month: 'short',
    ...(date.slice(0, 4) === now.slice(0, 4) ? {} : { year: 'numeric' }),
  })
}

export function nearDay(date: string, now: string, locale?: string): string | null {
  const ahead = -daysBetween(date, now)
  if (Math.abs(ahead) > 1) return null
  return relativeFormatter(locale, 'long').format(ahead, 'day')
}

export function timeAgo(
  instant: string | number,
  now: number,
  locale?: string,
): string | null {
  const seconds = Math.max(0, (now - instantTime(instant)) / 1000)
  const words = relativeFormatter(locale, 'narrow')
  if (seconds < 60) return words.format(0, 'second')
  if (seconds < 3600) return words.format(-Math.floor(seconds / 60), 'minute')
  if (seconds < 86_400) return words.format(-Math.floor(seconds / 3600), 'hour')
  return null
}

export function shortAge(
  instant: string | number,
  now: number,
  locale?: string,
  timeZone?: string,
): string {
  const seconds = Math.max(0, (now - instantTime(instant)) / 1000)
  if (seconds < 60) return relativeFormatter(locale, 'narrow').format(0, 'second')
  const unit = (value: number, of: 'minute' | 'hour') =>
    numberFormatter(locale, {
      style: 'unit',
      unit: of,
      unitDisplay: 'narrow',
    }).format(value)
  if (seconds < 3600) return unit(Math.floor(seconds / 60), 'minute')
  if (seconds < 86_400) return unit(Math.floor(seconds / 3600), 'hour')
  const day = dayOf(instant, timeZone)
  const on = today(timeZone, now)
  if (daysBetween(day, on) < 7) return formatDate(day, locale, { weekday: 'short' })
  return dayAndMonth(day, on, locale)
}

export function agoOrDate(
  instant: string | number,
  now: number,
  locale?: string,
  timeZone?: string,
): string {
  const ago = timeAgo(instant, now, locale)
  if (ago) return ago
  const day = dayOf(instant, timeZone)
  const on = today(timeZone, now)
  if (daysBetween(day, on) <= 1) return dayHeading(day, on, locale)
  return dayAndMonth(day, on, locale)
}

export function clockTime(
  instant: string | number,
  locale?: string,
  timeZone?: string,
): string {
  return formatTime(timeOf(instant, timeZone), locale, localeHourCycle(locale))
}

export function instantLabel(
  instant: string | number,
  locale?: string,
  timeZone?: string,
): string {
  return formatDate(wallClock(instant, timeZone).slice(0, 16), locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export type TimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'

export interface ReadTime {
  time: number
  instant: boolean
}

const ZONED = /(?:Z|[+-]\d{2}:?\d{2})$/i
const SECOND_MS = 1000
const MINUTE_MS = 60_000
const HOUR_MS = 3_600_000

export function readTime(value: unknown): ReadTime | null {
  if (typeof value === 'number')
    return Number.isFinite(value) ? { time: value, instant: true } : null
  if (value instanceof Date) {
    const time = value.getTime()
    return Number.isNaN(time) ? null : { time, instant: true }
  }
  if (typeof value !== 'string') return null
  const text: string = value
  const day = text.slice(0, 10)
  if (isISOMonth(text)) return { time: instant(firstOfMonth(text)), instant: false }
  if (isISODate(text)) return { time: instant(text), instant: false }
  if (ZONED.test(text)) {
    const time = Date.parse(text)
    return Number.isNaN(time) || !isISODate(day) ? null : { time, instant: true }
  }
  const { date, time } = splitDateTime(text)
  if (date === null || time === null) return null
  const parts = timeParts(time)
  if (!parts) return null
  return { time: instant(`${date}T${time.slice(0, 8)}`), instant: false }
}

interface WallFields {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

const wallFormats = new Map<string, Intl.DateTimeFormat>()

function wallFields(time: number, timeZone: string): WallFields {
  if (timeZone === 'UTC') {
    const at = new Date(time)
    return {
      year: at.getUTCFullYear(),
      month: at.getUTCMonth() + 1,
      day: at.getUTCDate(),
      hour: at.getUTCHours(),
      minute: at.getUTCMinutes(),
      second: at.getUTCSeconds(),
    }
  }
  let format = wallFormats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hourCycle: 'h23',
    })
    wallFormats.set(timeZone, format)
  }
  const fields: Record<string, number> = {}
  for (const part of format.formatToParts(time)) fields[part.type] = Number(part.value)
  return {
    year: fields.year ?? 1970,
    month: fields.month ?? 1,
    day: fields.day ?? 1,

    hour: (fields.hour ?? 0) % 24,
    minute: fields.minute ?? 0,
    second: fields.second ?? 0,
  }
}

function wallTime({ year, month, day, hour, minute, second }: WallFields): number {
  const at = new Date(0)
  at.setUTCFullYear(year, month - 1, day)
  at.setUTCHours(hour, minute, second, 0)
  return at.getTime()
}

function offsetMs(time: number, timeZone: string): number {
  if (timeZone === 'UTC') return 0
  const whole = Math.floor(time / SECOND_MS) * SECOND_MS
  return wallTime(wallFields(whole, timeZone)) - whole
}

function zonedTime(fields: WallFields, timeZone: string): number {
  const wall = wallTime(fields)
  if (timeZone === 'UTC') return wall
  const first = wall - offsetMs(wall, timeZone)
  const second = wall - offsetMs(first, timeZone)
  if (first === second) return first

  const earlier = Math.min(first, second)
  return wallTime(wallFields(earlier, timeZone)) === wall
    ? earlier
    : Math.max(first, second)
}

export function browserTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'
}

export function zoneOffset(zone: string, at: number = Date.now()): number | null {
  try {
    return Math.round(offsetMs(at, zone) / MINUTE_MS)
  } catch {
    return null
  }
}

export function offsetLabel(minutes: number): string {
  if (minutes === 0) return 'GMT'
  const whole = Math.abs(minutes)
  const hours = Math.floor(whole / 60)
  const rest = whole % 60
  return `GMT${minutes < 0 ? '−' : '+'}${hours}${rest ? `:${String(rest).padStart(2, '0')}` : ''}`
}

const nameFormats = new Map<string, Intl.DateTimeFormat>()

export function zoneName(
  zone: string,
  at: number = Date.now(),
  locale?: string,
  style: 'long' | 'generic' = 'long',
): string | null {
  const read = (timeZoneName: 'long' | 'longGeneric' | 'longOffset') => {
    const key = `${locale ?? ''}|${zone}|${timeZoneName}`
    let format = nameFormats.get(key)
    if (!format) {
      format = new Intl.DateTimeFormat(locale, {
        timeZone: zone,
        timeZoneName,
      })
      nameFormats.set(key, format)
    }
    return format.formatToParts(at).find((part) => part.type === 'timeZoneName')?.value
  }
  try {
    const name = read(style === 'long' ? 'long' : 'longGeneric')

    if (!name || name === read('longOffset') || /^(GMT|UTC)[+−-]\d/.test(name))
      return null
    return name
  } catch {
    return null
  }
}

export function zoneCity(zone: string): string {
  return (zone.split('/').at(-1) ?? zone).replaceAll('_', ' ')
}

export function useTimeZone(timeZone: string | undefined): string {
  const browser = useClientValue(browserTimeZone, 'UTC')
  return timeZone ?? browser
}

export interface TimeInterval {
  unit: TimeUnit
  step: number
}

const DAY_LENGTH = 24 * HOUR_MS
const UNIT_MS: Record<TimeUnit, number> = {
  second: SECOND_MS,
  minute: MINUTE_MS,
  hour: HOUR_MS,
  day: DAY_LENGTH,
  week: 7 * DAY_LENGTH,

  month: (365.2425 / 12) * DAY_LENGTH,
  year: 365.2425 * DAY_LENGTH,
}

const INTERVALS: readonly TimeInterval[] = [
  { unit: 'second', step: 1 },
  { unit: 'second', step: 5 },
  { unit: 'second', step: 15 },
  { unit: 'second', step: 30 },
  { unit: 'minute', step: 1 },
  { unit: 'minute', step: 5 },
  { unit: 'minute', step: 15 },
  { unit: 'minute', step: 30 },
  { unit: 'hour', step: 1 },
  { unit: 'hour', step: 3 },
  { unit: 'hour', step: 6 },
  { unit: 'hour', step: 12 },
  { unit: 'day', step: 1 },
  { unit: 'day', step: 2 },
  { unit: 'week', step: 1 },
  { unit: 'month', step: 1 },
  { unit: 'month', step: 3 },
  { unit: 'year', step: 1 },
]

const intervalLength = ({ unit, step }: TimeInterval) => UNIT_MS[unit] * step

export function timeIntervals(span: number, most = 40): TimeInterval[] {
  const years: TimeInterval[] = []
  for (let power = 1; power <= 1e4; power *= 10) {
    for (const share of [1, 2, 5]) {
      if (power * share > 1) years.push({ unit: 'year', step: power * share })
    }
  }
  return [...INTERVALS, ...years]
    .filter((interval) => {
      const count = span / intervalLength(interval)
      return count <= most && count >= 0.5
    })
    .toReversed()
}

function floorFields(fields: WallFields, unit: TimeUnit, firstDay: Weekday): WallFields {
  const { year, month, day } = fields
  switch (unit) {
    case 'second':
      return fields
    case 'minute':
      return { ...fields, second: 0 }
    case 'hour':
      return { ...fields, minute: 0, second: 0 }
    case 'day':
      return { year, month, day, hour: 0, minute: 0, second: 0 }
    case 'week': {
      const date = startOfWeek(toISODate({ year, month, day }) ?? '1970-01-01', firstDay)
      const parts = fromISODate(date)
      return {
        year: parts.year ?? year,
        month: parts.month ?? month,
        day: parts.day ?? day,
        hour: 0,
        minute: 0,
        second: 0,
      }
    }
    case 'month':
      return { year, month, day: 1, hour: 0, minute: 0, second: 0 }
    case 'year':
      return { year, month: 1, day: 1, hour: 0, minute: 0, second: 0 }
  }
}

function nextFields(fields: WallFields, unit: TimeUnit): WallFields {
  switch (unit) {
    case 'second':
    case 'minute':
    case 'hour':
      return fields
    case 'day':
    case 'week': {
      const date = addDays(toISODate(fields) ?? '1970-01-01', unit === 'day' ? 1 : 7)
      const parts = fromISODate(date)
      return {
        ...fields,
        year: parts.year ?? fields.year,
        month: parts.month ?? fields.month,
        day: parts.day ?? fields.day,
      }
    }
    case 'month':
      return fields.month === 12
        ? { ...fields, year: fields.year + 1, month: 1 }
        : { ...fields, month: fields.month + 1 }
    case 'year':
      return { ...fields, year: fields.year + 1 }
  }
}

function marks(fields: WallFields, { unit, step }: TimeInterval): boolean {
  if (step === 1) return true
  switch (unit) {
    case 'second':
      return fields.second % step === 0
    case 'minute':
      return fields.minute % step === 0
    case 'hour':
      return fields.hour % step === 0
    case 'day':
      return (fields.day - 1) % step === 0
    case 'week':
      return true
    case 'month':
      return (fields.month - 1) % step === 0
    case 'year':
      return fields.year % step === 0
  }
}

export function timeTicks(
  domain: readonly [number, number],
  interval: TimeInterval,
  timeZone: string,
  firstDay: Weekday = 1,
): number[] {
  const [low, high] = domain
  if (!(high >= low) || !Number.isFinite(low) || !Number.isFinite(high)) return []
  const { unit } = interval
  const ticks: number[] = []

  const limit = 1000
  if (unit === 'second' || unit === 'minute') {

    const length = UNIT_MS[unit] * interval.step
    const offset = offsetMs(low, timeZone)
    for (
      let time = Math.ceil((low + offset) / length) * length - offset;
      time <= high && ticks.length < limit;
      time += length
    ) {
      ticks.push(time)
    }
    return ticks
  }
  if (unit === 'hour') {

    let time = zonedTime(
      floorFields(wallFields(low, timeZone), 'hour', firstDay),
      timeZone,
    )
    if (time > low) time -= HOUR_MS
    for (; time <= high && ticks.length < limit; time += HOUR_MS) {
      if (time >= low && marks(wallFields(time, timeZone), interval)) ticks.push(time)
    }
    return ticks
  }
  let fields = floorFields(wallFields(low, timeZone), unit, firstDay)
  for (let count = 0; count < limit * interval.step * 31; count += 1) {
    const time = zonedTime(fields, timeZone)
    if (time > high || ticks.length >= limit) break
    if (time >= low && marks(fields, interval)) ticks.push(time)
    fields = nextFields(fields, unit)
  }
  return ticks
}

function boundaryOf(time: number, timeZone: string): TimeUnit {
  const { month, day, hour, minute, second } = wallFields(time, timeZone)
  if (time % SECOND_MS !== 0 || second !== 0) return 'second'
  if (minute !== 0) return 'minute'

  if (hour !== 0 && wallFields(time - 1, timeZone).day === day) return 'hour'
  if (day !== 1) return 'day'
  if (month !== 1) return 'month'
  return 'year'
}

export function timeUnitOf(
  times: readonly number[],
  timeZone: string,
): Exclude<TimeUnit, 'week'> {
  const order = ['second', 'minute', 'hour', 'day', 'month', 'year'] as const
  let finest = order.length - 1
  for (const time of times) {
    finest = Math.min(
      finest,
      order.indexOf(boundaryOf(time, timeZone) as (typeof order)[number]),
    )
    if (finest === 0) break
  }
  return order[finest]!
}

const instantFormats = new Map<string, Intl.DateTimeFormat>()

export function formatInstant(
  time: string | number,
  locale: Intl.LocalesArgument,
  options: Omit<Intl.DateTimeFormatOptions, 'timeZone'>,
  timeZone: string,
): string {
  const key = `${String(locale ?? '')}|${timeZone}|${JSON.stringify(options)}`
  let format = instantFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      ...options,
      calendar: 'gregory',
      timeZone,
    })
    instantFormats.set(key, format)
  }
  return format.format(instantTime(time))
}

const TICK_FORMATS: Record<Exclude<TimeUnit, 'week'>, Intl.DateTimeFormatOptions> = {
  second: { hour: 'numeric', minute: '2-digit', second: '2-digit' },
  minute: { hour: 'numeric', minute: '2-digit' },
  hour: { hour: 'numeric', minute: '2-digit' },
  day: { day: 'numeric', month: 'short' },
  month: { month: 'short' },
  year: { year: 'numeric' },
}

export function timeTickLabel(
  time: number,
  locale: Intl.LocalesArgument,
  timeZone: string,
): string {
  const unit = boundaryOf(time, timeZone)
  return formatInstant(
    time,
    locale,
    TICK_FORMATS[unit as Exclude<TimeUnit, 'week'>],
    timeZone,
  )
}

export function timeLabel(
  time: number,
  unit: Exclude<TimeUnit, 'week'>,
  locale: Intl.LocalesArgument,
  timeZone: string,
  oneDay = false,
): string {
  const date: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }
  const clock: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    ...(unit === 'second' ? { second: '2-digit' } : {}),
  }
  const options: Intl.DateTimeFormatOptions =
    unit === 'year'
      ? { year: 'numeric' }
      : unit === 'month'
        ? { month: 'short', year: 'numeric' }
        : unit === 'day'
          ? date
          : oneDay
            ? clock
            : { ...date, ...clock }
  return formatInstant(time, locale, options, timeZone)
}

export function onOneDay(times: readonly number[], timeZone: string): boolean {
  const [first] = times
  if (first === undefined) return true
  const day = (time: number) => {
    const { year, month, day } = wallFields(time, timeZone)
    return `${year}-${month}-${day}`
  }
  const firstDay = day(first)
  return times.every((time) => day(time) === firstDay)
}

export function unitLength(unit: TimeUnit): number {
  return UNIT_MS[unit]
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

type SegmentPart = (props: ComponentProps<typeof DateInputSegment>) => ReactNode

const segmentClassName =
  'relative inline-grid h-[var(--control-height-xs,1.5rem)] min-w-6 place-items-center px-(--segment-padding,0.375rem) tabular-nums'

function segmentSizes(segment: DateInputSegmentData, locale: string): string[] {
  if (segment.type === 'dayPeriod') return dayPeriodNames(locale)
  return ['0'.repeat(String(segment.max).length)]
}

type Trend = 1 | -1

function segmentTrends(
  from: Record<string, number | null>,
  to: Record<string, number | null>,
  last: Record<string, Trend>,
  { whole, step }: { whole: Trend | null; step: Trend | null },
): Record<string, Trend> {
  const changed = Object.keys(to).filter((key) => (from[key] ?? null) !== to[key])
  const trends = { ...last }
  for (const key of changed) {
    const own: Trend = (to[key] ?? 0) >= (from[key] ?? 0) ? 1 : -1
    trends[key] =
      changed.length > 1 ? (whole ?? own) : changed.length === 1 ? (step ?? own) : own
  }
  return trends
}

function valueTrend(from: string | null, to: string | null): Trend | null {
  if (from === null || to === null || from === to) return null
  return to > from ? 1 : -1
}

const LATIN_LETTER: Record<string, string> = { day: 'd', month: 'm', year: 'y' }

function segmentPlaceholder(type: string, locale: string): string {
  const latin = LATIN_LETTER[type]
  if (!latin) return '––'
  let letter = latin
  try {
    const name = new Intl.DisplayNames(locale, { type: 'dateTimeField' }).of(type)
    const code = name?.codePointAt(0)
    const first = code === undefined ? undefined : String.fromCodePoint(code)
    if (first && first.toLocaleUpperCase(locale) !== first.toLocaleLowerCase(locale)) {
      letter = first.toLocaleLowerCase(locale)
    }
  } catch {
    // An engine without dateTimeField names keeps the Latin letters.
  }
  return letter.repeat(type === 'year' ? 4 : 2)
}

function SegmentFace({
  segment,
  locale,
  trend,
  placeholderClassName,
}: {
  segment: DateInputSegmentData
  locale: string
  trend: Trend
  placeholderClassName: string
}) {
  const placeholder = segmentPlaceholder(segment.type, locale)
  return (
    <>
      {/* Its characters stand apart, split as the roll splits them into columns, so a name's width matches theirs without kerning. */}
      {[...segmentSizes(segment, locale), placeholder].map((size) => (
        <span key={size} aria-hidden className='invisible col-start-1 row-start-1 flex'>
          {size.split('').map((char, index) => (

            <span key={index}>{char}</span>
          ))}
        </span>
      ))}
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 flex items-center justify-center whitespace-nowrap',
          placeholderClassName,

          segment.text
            ? 'opacity-0 transition-opacity duration-[calc(var(--motion-exit-duration,400ms)*0.4)] ease-[var(--motion-exit-easing,linear(0,_0.2531,_0.5773,_0.7868,_0.8991,_0.9541,_0.9797,_0.9912,_0.9963,_0.9984,_0.9993,_1,_1))]'
            : 'transition-opacity delay-[calc(var(--motion-exit-duration,400ms)*0.8)] duration-[var(--motion-enter-duration,500ms)] ease-[var(--motion-enter-easing,linear(0,_0.1316,_0.3585,_0.5628,_0.7162,_0.8217,_0.8906,_0.934,_0.9607,_0.9769,_0.9865,_0.9922,_0.9955,_0.9974,_0.9985,_0.9992,_1))]',
        )}
      >
        {placeholder}
      </span>
      <Roll
        value={segment.text}
        trend={trend}
        typed
        className='col-start-1 row-start-1'
      />
    </>
  )
}

function localeDirection(locale: string): 'ltr' | 'rtl' {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => { direction?: string }
      textInfo?: { direction?: string }
    }
    return (info.getTextInfo?.() ?? info.textInfo)?.direction === 'rtl' ? 'rtl' : 'ltr'
  } catch {
    return 'ltr'
  }
}

function segmentsOnScreen<Segment extends { type: string }>(
  segments: readonly Segment[],
  rtl: boolean,
): Segment[] {
  const last = segments.at(-1)
  if (!rtl || last?.type !== 'dayPeriod') return [...segments]
  const gap = segments.at(-2)?.type === 'literal' ? 1 : 0
  const time = segments.slice(0, segments.length - 1 - gap)
  return [last, ...segments.slice(time.length, segments.length - 1), ...time]
}

const STEP_KEYS: Record<string, Trend> = {
  ArrowUp: 1,
  PageUp: 1,
  ArrowDown: -1,
  PageDown: -1,
}

function SegmentRow({
  segments,
  Segment,
  value,
  locale,
  compact,
}: {
  segments: DateInputSegmentData[]
  Segment: SegmentPart

  value: string | null
  locale: string
  compact?: boolean
}) {
  const numbers = Object.fromEntries(
    segments.map((segment) => [segment.key, segment.value]),
  )

  const [step, setStep] = useState<Trend | null>(null)
  const [seen, setSeen] = useState({
    numbers,
    value,
    trends: {} as Record<string, Trend>,
  })
  let trends = seen.trends
  if (segments.some((segment) => seen.numbers[segment.key] !== segment.value)) {
    trends = segmentTrends(seen.numbers, numbers, seen.trends, {
      whole: valueTrend(seen.value, value),
      step,
    })
    setSeen({ numbers, value, trends })
    if (step !== null) setStep(null)
  } else if (seen.value !== value) setSeen({ ...seen, value })
  const trendOf = (segment: DateInputSegmentData) => trends[segment.key] ?? 1
  const shown = segmentsOnScreen(segments, localeDirection(locale) === 'rtl')

  const lead = shown.find((segment) => segment.editable)?.key
  const segmentAt = (key: string) =>
    cn(segmentClassName, key === lead && 'justify-items-start')
  const onKeyDownCapture = (event: { key: string }) =>
    setStep(STEP_KEYS[event.key] ?? null)

  const scrollerRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || !compact) return
    return revealInRow(scroller, { item: '[data-segment]' })
  }, [compact])

  useEffect(() => {
    const row = rowRef.current
    if (!row || !layerRef.current) return
    return followFocus(row, layerRef.current, (node) => {
      const segment =
        node instanceof Element ? node.closest<HTMLElement>('[data-segment]') : null
      return segment && row.contains(segment) ? segment : null
    })
  }, [])

  const content = (
    <>
      {shown.map((segment) =>
        segment.editable ? (
          <span
            key={segment.key}
            data-segment={segment.type}
            className={cn(
              segmentAt(segment.key),
              'rounded-[var(--control-radius-xs,min(var(--radius-md),_8px))] has-[input:read-only]:text-muted-foreground',
            )}
          >
            <SegmentFace
              segment={segment}
              locale={locale}
              trend={trendOf(segment)}
              placeholderClassName='text-muted-foreground'
            />
            <Segment
              segment={segment}
              className='absolute inset-0 size-full cursor-text rounded-[inherit] bg-transparent text-center text-transparent forced-color-adjust-none caret-transparent selection:bg-transparent placeholder:text-transparent focus-visible:outline-hidden'
            />
          </span>
        ) : (

          <Segment
            key={segment.key}
            segment={segment}
            className='whitespace-pre text-muted-foreground'
          />
        ),
      )}
      {/* The highlight carries a copy of the row in its own colours, so what it covers reads at full contrast as it glides. */}
      <span
        ref={layerRef}
        aria-hidden
        data-segment-highlight=''
        className={cn(
          highlightClassName,
          'flex items-center bg-primary text-primary-foreground forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
        )}
      >
        {shown.map((segment) =>
          segment.editable ? (
            <span key={segment.key} className={segmentAt(segment.key)}>
              <SegmentFace
                segment={segment}
                locale={locale}
                trend={trendOf(segment)}
                placeholderClassName='text-primary-foreground forced-colors:text-[HighlightText]'
              />
            </span>
          ) : (
            <span
              key={segment.key}
              className={cn(
                'whitespace-pre text-primary-foreground forced-colors:text-[HighlightText]',
              )}
            >
              {segment.text}
            </span>
          ),
        )}
      </span>
    </>
  )

  return compact ? (

    <div
      ref={scrollerRef}
      dir='ltr'
      className='scrollbar-none flex min-w-0 overflow-x-auto [--segment-padding:0.25rem]'
    >
      <div
        ref={rowRef}
        onKeyDownCapture={onKeyDownCapture}
        className='relative flex w-max shrink-0 items-center'
      >
        {content}
      </div>
    </div>
  ) : (
    <div
      ref={rowRef}
      dir='ltr'
      onKeyDownCapture={onKeyDownCapture}
      className='relative flex min-w-0 items-center'
    >
      {content}
    </div>
  )
}

const segmentRowPadding = 'ps-[calc(var(--control-padding,0.625rem)-0.375rem)]'

function segmentedBoxClassName(size?: InputBoxSize) {
  return cn(
    inputBoxVariants({ size }),

    'min-h-[calc(var(--field-height)+2px)] cursor-text',
    fieldTextClassName,

    'aria-invalid:border-destructive aria-invalid:has-focus-visible:border-destructive aria-invalid:has-focus-visible:ring-destructive/20 forced-colors:aria-invalid:outline-2 forced-colors:aria-invalid:outline-offset-1 forced-colors:aria-invalid:outline-dashed dark:aria-invalid:border-destructive/70 dark:aria-invalid:has-focus-visible:ring-destructive/40',
    segmentRowPadding,
  )
}

function SegmentedBody(props: ComponentProps<typeof SegmentRow>) {
  return (
    <>
      <SegmentRow {...props} />
      <InputInvalidIcon className='ms-auto' />
    </>
  )
}

export { segmentedBoxClassName, SegmentedBody, SegmentRow, segmentsOnScreen, segmentPlaceholder, segmentTrends, valueTrend }

function DateInput({
  locale,
  className,
  size,
  ...props
}: Omit<ComponentProps<typeof DateInputPrimitive>, 'className' | 'children'> & {
  className?: string
  size?: InputBoxSize
}) {
  const resolved = useLocale(locale)
  const time = props.granularity !== undefined && props.granularity !== 'day'
  return (
    <DateInputPrimitive
      locale={resolved}
      className={cn(segmentedBoxClassName(size), className)}

      render={(own: ComponentProps<'div'>, state: { disabled: boolean }) => (
        <div {...own} aria-disabled={state.disabled || undefined} />
      )}
      {...props}
    >
      {(state) => (
        <SegmentedBody
          segments={state.segments}
          value={state.value}
          Segment={DateInputSegment}
          locale={resolved}
          compact={time}
        />
      )}
    </DateInputPrimitive>
  )
}

export { DateInput }

export default DateInput
