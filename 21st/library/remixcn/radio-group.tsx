// RemixCN Radio Group: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and Base UI (MIT, Copyright (c) 2019 Material-UI SAS).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { Fragment, css, on, ref } from 'remix/component'
import type { Handle, Props, RemixElement } from 'remix/component'

import { disabledState, invalidState, mergeStyles } from '#remixcn/lib/styles.ts'
import type { Styles } from '#remixcn/lib/styles.ts'

export interface RadioGroupProps extends Omit<Props<'div'>, 'role'> {
  /** The form field name of every radio. Without one, the radios share a generated name and still form one group. */
  name?: string
  /** The selected value, for a group the caller controls. */
  value?: string
  /** The value selected at first, and again after a form reset. */
  defaultValue?: string
  disabled?: boolean
  /**
   * Keeps the selection as it is: clicks, labels, Space and the arrow keys
   * select nothing and fire no `change` event. The arrow keys still move focus
   * between the radios, the group is announced as read-only, and the form
   * submits the selected value as usual. `disabled` wins when both are set.
   */
  readOnly?: boolean
  /** Blocks form submission until a radio is selected. */
  required?: boolean
  /** The id of the form the radios belong to, when the group sits outside it. */
  form?: string
}

export interface RadioGroupItemProps extends Omit<
  Props<'input'>,
  'type' | 'role' | 'children' | 'value' | 'checked' | 'defaultChecked'
> {
  /** The value the form submits while this radio is selected. */
  value: string
}

interface RadioGroupContext {
  name: string
  value?: string
  defaultValue?: string
  disabled?: boolean
  readOnly?: boolean
  /** Whether the selected radio's stand-in holds the read-only group's one tab stop, or every stand-in takes Tab. */
  selectionTakesTab?: boolean
  required?: boolean
  form?: string
}

// One column that may shrink below its content, so long labels reflow on narrow screens.
const groupStyles = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'calc(var(--spacing) * 3)',
  width: '100%',
})

const itemSelector = 'input[data-slot="radio-group-item"]'

function radiosOf(group: HTMLElement) {
  return [...group.querySelectorAll<HTMLInputElement>(itemSelector)].filter(
    (radio) => radio.closest('[data-slot="radio-group"]') === group,
  )
}

// Browsers ignore `readonly` on a radio, so a read-only radio cancels the
// click that a press, a label or Space sends it, where no caller can stop it:
// the browser then puts the old selection back and fires no change event.
const keepSelection = on<HTMLInputElement, 'click'>('click', (event) => event.preventDefault())

const steps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

// The browser's arrow keys select the radio they move to, so a read-only
// radio moves focus itself, through its group's radios that can take it,
// wrapping at the ends, with left and right mirrored in right-to-left text.
const moveFocusOnly = on<HTMLInputElement, 'keydown'>('keydown', (event) => {
  let step = steps[event.key]
  let radio = event.currentTarget
  let group = radio.closest<HTMLElement>('[data-slot="radio-group"]')
  if (step === undefined || !group) return

  event.preventDefault()
  if (event.altKey || event.ctrlKey || event.metaKey) return

  let horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
  if (horizontal && getComputedStyle(radio).direction === 'rtl') step = -step
  let radios = radiosOf(group).filter(
    (item) =>
      !item.matches(':disabled') &&
      !item.closest('[inert]') &&
      item.getClientRects().length > 0 &&
      getComputedStyle(item).visibility === 'visible',
  )
  let index = radios.indexOf(radio)
  radios[(index + step + radios.length) % radios.length]?.focus()
})

// Nothing cancels those clicks and keys before the browser runs the
// component, so a read-only radio starts as a stand-in: a button with the
// radio role and the radio's id, which takes focus and its label but has
// nothing to change. The selected one sits beside a hidden input that submits
// the group's value, and holds the group's one tab stop. Once the browser runs
// the component, it renders the native radios in their place and hands them
// the focus. Outside a client entry the stand-ins stay.
const standInKeys = new Set(['id', 'class', 'style', 'title', 'lang', 'dir', 'hidden', 'inert'])

function standInProps(props: object) {
  return Object.fromEntries(
    Object.entries(props).filter(([key]) => standInKeys.has(key) || /^(aria|data)-/.test(key)),
  ) as Props<'button'>
}

// The selected stand-in holds the group's one tab stop only when the group
// sees an enabled, shown radio with the selected value among its children,
// through host elements and fragments. Otherwise, such as when the selected
// radio is disabled, every stand-in takes Tab, so the group never drops out of
// the tab order before the browser runs it.
function isElement(node: unknown): node is RemixElement {
  return typeof node === 'object' && node !== null && '$rmx' in node
}

function hasEnabledItem(node: unknown, value: string): boolean {
  if (Array.isArray(node)) return node.some((child) => hasEnabledItem(child, value))
  if (!isElement(node)) return false
  if (node.type === RadioGroupItem) {
    let props = node.props as RadioGroupItemProps
    return props.value === value && !props.disabled && !props.hidden && !props.inert
  }
  if (typeof node.type === 'string' || node.type === Fragment) return hasEnabledItem(node.props.children, value)
  return false
}

// A selected stand-in looks like a selected radio, also in forced colors,
// where the system draws no radio for a button.
const standInState: Styles = {
  padding: 0,
  '&:where([aria-checked="true"])': { backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' },
  '@media (forced-colors: active)': { '&:where(button)': { appearance: 'none', borderColor: 'CanvasText' } },
}

/**
 * A group of native radios with one name. The browser groups them: arrow
 * keys move the selection, Tab enters at the selected radio, and forms submit
 * and reset the value without JavaScript.
 */
export function RadioGroup(handle: Handle<RadioGroupProps, RadioGroupContext>) {
  // A click unchecks the selected radio before anyone decides. Remix restores
  // only the clicked radio of a controlled group, so when the owner keeps the
  // old value, the group checks the radio of its current value again. A
  // microtask leaves room for an owner that accepts the change to render first.
  function restoreControlledValue(group: HTMLElement) {
    queueMicrotask(() => {
      let { value } = handle.props
      if (value === undefined) return

      for (let radio of group.querySelectorAll<HTMLInputElement>('input[data-slot="radio-group-item"]')) {
        if (radio.closest('[data-slot="radio-group"]') === group) radio.checked = radio.value === value
      }
    })
  }

  return () => {
    let { name, value, defaultValue, disabled, readOnly, required, form, mix, children, ...props } = handle.props
    let readOnlyNow = Boolean(readOnly) && !disabled
    let selected = value ?? defaultValue
    handle.context.set({
      name: name ?? `radio-group-${handle.id}`,
      value,
      defaultValue,
      disabled,
      readOnly: readOnlyNow,
      selectionTakesTab: readOnlyNow && selected !== undefined && hasEnabledItem(children, selected),
      required,
      form,
    })

    return (
      <div
        {...props}
        role="radiogroup"
        data-slot="radio-group"
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnlyNow ? '' : undefined}
        aria-readonly={readOnlyNow ? 'true' : undefined}
        aria-required={required ? 'true' : undefined}
        mix={[groupStyles, mix, on('change', (event) => restoreControlledValue(event.currentTarget))]}
      >
        {children}
      </div>
    )
  }
}

const itemRootStyles = css({
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: 0,
  verticalAlign: 'middle',
})

const itemStyles = css(
  mergeStyles(
    {
      gridArea: '1 / 1',
      appearance: 'none',
      width: '1rem',
      height: '1rem',
      margin: 0,
      border: '1px solid var(--input)',
      borderRadius: '9999px',
      backgroundColor: 'light-dark(transparent, color-mix(in oklch, var(--input) 30%, transparent))',
      '&:checked': { backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' },
    },
    invalidState,
    disabledState,
    // Forced colors draw the system's own radio.
    { '@media (forced-colors: active)': { appearance: 'auto' } },
    standInState,
  ),
)

const indicatorStyles = css({
  gridArea: '1 / 1',
  display: 'none',
  width: '0.5rem',
  height: '0.5rem',
  borderRadius: '9999px',
  pointerEvents: 'none',
  backgroundColor: 'var(--primary-foreground)',
  ':where(input:checked, [aria-checked="true"]) ~ &': { display: 'block' },
  ':where(input:disabled) ~ &': { opacity: 0.5 },
  // Forced colors paint every background with the canvas, so a stand-in's dot
  // is a border, which they keep in the text color.
  '@media (forced-colors: active)': {
    ':where(input) ~ &': { display: 'none' },
    boxSizing: 'border-box',
    border: '0.25rem solid CanvasText',
  },
})

/** One native radio of a Radio Group, with shadcn's dot. */
export function RadioGroupItem(handle: Handle<RadioGroupItemProps>) {
  let running = false
  let root: HTMLElement | undefined

  async function run() {
    if (running || handle.signal.aborted) return
    running = true
    let standIn = root?.querySelector('button[data-slot="radio-group-item"]')
    if (!standIn) return

    let focused = standIn === document.activeElement
    await handle.update()
    if (focused) root?.querySelector<HTMLInputElement>('input[data-slot="radio-group-item"]')?.focus()
  }

  return () => {
    let group = handle.context.get(RadioGroup) as RadioGroupContext | undefined
    let { value, mix, ...props } = handle.props
    let controlled = group?.value !== undefined
    // Regression: an uncontrolled radio lost its default and its choice on every render after the first, since Remix clears `checked` when a render passes it as undefined; https://github.com/janhesters/remixcn/pull/352#pullrequestreview-6167296087
    let checkedState = controlled
      ? { checked: group?.value === value }
      : group?.defaultValue === value
        ? { defaultChecked: true }
        : {}
    let disabled = group?.disabled || props.disabled
    let readOnlyNow = Boolean(group?.readOnly) && !disabled
    let standIn = readOnlyNow && !running
    let selected = controlled ? group?.value : group?.defaultValue
    let checked = selected === value
    let name = group?.name ?? props.name
    let form = group?.form ?? props.form
    if (!running) handle.queueTask(run)

    return (
      <span
        data-slot="radio-group-item-root"
        hidden={props.hidden}
        mix={[itemRootStyles, ref((node) => (root = node))]}
      >
        {standIn ? (
          <button
            {...standInProps(props)}
            type="button"
            role="radio"
            data-slot="radio-group-item"
            data-readonly=""
            aria-checked={checked ? 'true' : 'false'}
            tabIndex={checked || !group?.selectionTakesTab ? 0 : -1}
            mix={[itemStyles, mix as Props<'button'>['mix']]}
          />
        ) : (
          <input
            {...props}
            type="radio"
            data-slot="radio-group-item"
            name={name}
            value={value}
            form={form}
            {...checkedState}
            data-readonly={readOnlyNow ? '' : undefined}
            disabled={disabled}
            required={group?.required || props.required}
            mix={[itemStyles, readOnlyNow && keepSelection, readOnlyNow && moveFocusOnly, mix]}
          />
        )}
        <span data-slot="radio-group-indicator" aria-hidden="true" mix={indicatorStyles} />
        {standIn && checked && name != null ? (
          <input type="hidden" data-slot="radio-group-read-only-value" name={name} value={value} form={form} />
        ) : null}
      </span>
    )
  }
}
