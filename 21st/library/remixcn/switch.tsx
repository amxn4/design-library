// RemixCN Switch: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and Base UI (MIT, Copyright (c) 2019 Material-UI SAS).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { css, on, ref } from 'remix/component'
import type { Handle, Props } from 'remix/component'

import { disabledState, invalidState, mergeStyles, transition } from '#remixcn/lib/styles.ts'
import type { Styles } from '#remixcn/lib/styles.ts'
import { uncheckedEntry } from '#remixcn/lib/unchecked-value.ts'

export type SwitchSize = 'sm' | 'default'

export interface SwitchProps extends Omit<
  Props<'input'>,
  'type' | 'role' | 'children' | 'size' | 'readonly' | 'readOnly'
> {
  size?: SwitchSize
  /**
   * Keeps the switch's state as it is: clicks, its label and Space change
   * nothing and fire no `change` event. It stays focusable, is announced as
   * read-only, and the form submits its value as usual. `disabled` wins when
   * both are set.
   */
  readOnly?: boolean
  /**
   * The value the form submits under `name` while the switch is off, as
   * Base UI's `uncheckedValue` does. A native switch submits nothing then, so
   * without it your action can't tell an off switch from a missing one. An
   * empty string is a value too. The switch's state when the form submits
   * decides, and the usual rules apply: a disabled or unnamed switch submits
   * nothing either way. It needs the component running in the browser, apart
   * from a read-only switch, whose state can't change.
   */
  uncheckedValue?: string
}

// shadcn's track is 32px by 18.4px with a 16px thumb, or 24px by 14px with a 12px thumb.
const sizes: Record<SwitchSize, { width: string; height: string; thumb: string }> = {
  default: { width: '2rem', height: '1.15rem', thumb: '1rem' },
  sm: { width: '1.5rem', height: '0.875rem', thumb: '0.75rem' },
}

const rootStyles = css({
  display: 'inline-grid',
  alignItems: 'center',
  flexShrink: 0,
  verticalAlign: 'middle',
})

// Browsers ignore `readonly` on a checkbox, so a read-only switch cancels the
// click that its own press, its label and Space all send: the browser then
// puts the old state back and fires no change or input event.
const keepState = on<HTMLInputElement, 'click'>('click', (event) => event.preventDefault())

// Nothing cancels those clicks before the browser runs the component, so a
// read-only switch starts as a stand-in: a button with the switch role and
// the switch's id, which takes focus and its label but has nothing to change,
// beside a hidden input that submits the switch's value, or its unchecked
// value while it's off. Once the browser runs the component, it renders the
// native switch in its place and hands it the focus. Outside a client entry
// the stand-in stays.
// A required stand-in that would send its unchecked value takes no part in
// validation, so an empty required field without a name keeps the form from
// submitting, as the native switch would while unchecked. It covers the
// stand-in unseen, so the browser's message points there, and takes no
// pointer or Tab stop. It accepts no text, and no key turns it valid the way
// Space would check a box, so it stays invalid as long as the stand-in shows.
const missingValueStyles = css({
  gridArea: '1 / 1',
  width: 0,
  height: 0,
  minWidth: '100%',
  minHeight: '100%',
  margin: 0,
  padding: 0,
  border: 0,
  opacity: 0,
  pointerEvents: 'none',
})

const standInKeys = new Set(['id', 'class', 'style', 'title', 'lang', 'dir', 'tabIndex', 'hidden', 'inert'])

function standInProps(props: object) {
  return Object.fromEntries(
    Object.entries(props).filter(([key]) => standInKeys.has(key) || /^(aria|data)-/.test(key)),
  ) as Props<'button'>
}

// A stand-in that is on looks like a checked track, also in forced colors.
const standInState: Styles = {
  padding: 0,
  '&:where([aria-checked="true"])': { backgroundColor: 'var(--primary)' },
  '@media (forced-colors: active)': { '&:where([aria-checked="true"])': { borderColor: 'Highlight' } },
}

// The input is the track. It stays a native checkbox with the switch role, so
// labels, Space, forms, reset and validation work without JavaScript.
function trackStyles(size: SwitchSize) {
  return css(
    mergeStyles(
      {
        gridArea: '1 / 1',
        appearance: 'none',
        width: sizes[size].width,
        height: sizes[size].height,
        margin: 0,
        border: '1px solid transparent',
        borderRadius: '9999px',
        backgroundColor: 'light-dark(var(--input), color-mix(in oklch, var(--input) 80%, transparent))',
        '&:checked': { backgroundColor: 'var(--primary)' },
      },
      invalidState,
      disabledState,
      transition('background-color'),
      // Forced colors drop the fill, so the track keeps a border, highlighted once
      // checked, and the thumb's position shows the state.
      { '@media (forced-colors: active)': { borderColor: 'CanvasText', '&:checked': { borderColor: 'Highlight' } } },
      standInState,
    ),
  )
}

function thumbStyles(size: SwitchSize) {
  return css(
    mergeStyles(
      {
        gridArea: '1 / 1',
        justifySelf: 'start',
        width: sizes[size].thumb,
        height: sizes[size].thumb,
        marginInlineStart: '1px',
        borderRadius: '9999px',
        pointerEvents: 'none',
        backgroundColor: 'light-dark(var(--background), var(--foreground))',
        ':where(input:checked, [aria-checked="true"]) ~ &': {
          translate: 'calc(100% - 2px) 0',
          backgroundColor: 'light-dark(var(--background), var(--primary-foreground))',
        },
        ':where(input:checked, [aria-checked="true"]) ~ &:dir(rtl)': { translate: 'calc(2px - 100%) 0' },
        ':where(input:disabled) ~ &': { opacity: 0.5 },
        '@media (forced-colors: active)': { border: '1px solid CanvasText' },
      },
      transition('translate'),
    ),
  )
}

const tracks = { default: trackStyles('default'), sm: trackStyles('sm') }
const thumbs = { default: thumbStyles('default'), sm: thumbStyles('sm') }

/** A native checkbox with the switch role, drawn as shadcn's track and thumb. */
export function Switch(handle: Handle<SwitchProps>) {
  let running = false
  let root: HTMLElement | undefined

  async function run() {
    if (running || handle.signal.aborted) return
    running = true
    let standIn = root?.querySelector('button[data-slot="switch"]')
    if (!standIn) return

    let focused = standIn === document.activeElement
    await handle.update()
    if (focused) root?.querySelector<HTMLInputElement>('input[data-slot="switch"]')?.focus()
  }

  return () => {
    let { size = 'default', readOnly, uncheckedValue, mix, ...props } = handle.props
    let readOnlyNow = Boolean(readOnly) && !props.disabled
    let standIn = readOnlyNow && !running
    let checked = Boolean(props.checked ?? props.defaultChecked)
    let standInValue = checked ? (props.value ?? props.defaultValue ?? 'on') : uncheckedValue
    if (!running) handle.queueTask(run)

    return (
      <span
        data-slot="switch-root"
        data-size={size}
        hidden={props.hidden}
        mix={[rootStyles, ref((node) => (root = node))]}
      >
        {standIn ? (
          <button
            {...standInProps(props)}
            type="button"
            role="switch"
            data-slot="switch"
            data-size={size}
            data-readonly=""
            aria-checked={checked ? 'true' : 'false'}
            aria-readonly="true"
            mix={[tracks[size], mix as Props<'button'>['mix']]}
          />
        ) : (
          <input
            {...props}
            type="checkbox"
            role="switch"
            data-slot="switch"
            data-size={size}
            data-readonly={readOnlyNow ? '' : undefined}
            aria-readonly={readOnlyNow ? 'true' : undefined}
            mix={[tracks[size], uncheckedEntry(uncheckedValue), readOnlyNow && keepState, mix]}
          />
        )}
        <span data-slot="switch-thumb" aria-hidden="true" mix={thumbs[size]} />
        {standIn && standInValue !== undefined && props.name != null ? (
          <input
            type="hidden"
            data-slot="switch-read-only-value"
            name={props.name}
            value={standInValue}
            form={props.form}
          />
        ) : null}
        {standIn && !checked && props.required && uncheckedValue !== undefined ? (
          <input
            type="text"
            data-slot="switch-read-only-required"
            required
            maxLength={0}
            inputMode="none"
            autocomplete="off"
            tabIndex={-1}
            aria-hidden="true"
            form={props.form}
            mix={missingValueStyles}
          />
        ) : null}
      </span>
    )
  }
}
