'use client';

// Checkbox: the 14 px box with its check, a native checkbox drawn as the box itself (its own appearance off), the check
// the icon pack's own `check` laid over it in a holder of the box's size. One look, no axis: the same box in a member
// row and in a popover's list. The row around it (its position at the row's start, the 8 px gap before the row's words,
// the hint layer that hover opens) belongs to the row (a checkbox row), never the box.
//
// Keyboard focus draws the theme's focus outline one step off the box, as the radio's does; a pointer press draws none
// (it is written on `:focus-visible` alone). Checked uses the accent the theme's switch uses when checked, disabled the
// theme's disabled opacity (the box and its mark faded together), and indeterminate (mixed, which a table's select-all
// needs) the checked fill with the pack's minus in place of the check. The check is the box's ink
// (`primary-foreground`, never shown unchecked). The hover border applies only to an unchecked box; a checked box keeps
// its checked border (the sticky state wins); a disabled box ignores the pointer.
import { type ComponentProps, useCallback, useLayoutEffect, useRef } from 'react';
import { useCheckedState } from '@/lib/goop/trail/checked-state';
import { CHARACTER } from '@/lib/goop/trail/character';
import { ThemeGlyph as Glyph } from '@/lib/goop/trail/glyph';
import { INVALID } from '@/lib/goop/trail/invalid';
import { TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';

/** The box and its `::before`, on the native input. */
const CHECKBOX = [
  // The box: the native input drawn as a 14 px square; the marks after it read its state (`peer/checkbox`).
  'peer/checkbox appearance-none m-0 inline-flex items-center justify-center shrink-0 relative size-3.5 p-0.5 rounded-xs',
  'border border-border-strong text-primary-foreground align-middle',
  // the hit area (the box's `::before`), reaching 4 px into the row round the box on every side — at most half the gap
  // between two boxes stacked in a list (25 px rows, boxes 11 px apart), so the box under the pointer is the one that
  // reacts: the next box's area never reaches over this one, nor the box's over the words beside it (a checklist step's
  // title that opens the step)
  'before:absolute before:-inset-x-1 before:-inset-y-1',
  // On a touch screen the box keeps its 14 px and that hit area becomes a square of the touch size centred on it
  // (lib/touch-kit.ts).
  TOUCH_HIT,
  // Hover and press: the border turns from grey to the accent — the theme's hover accent (`primary-hover`) in light, the
  // accent itself (`primary`) in dark, where the darker hover accent would read under 3:1 on the page — on an unchecked
  // box only (Tailwind orders `hover:` after `checked:`), and never on a box marked invalid, whose danger
  // border stays on hover.
  'hover:not-checked:not-aria-[checked=mixed]:not-data-[disabled]:not-aria-invalid:border-primary-hover',
  'dark:hover:not-checked:not-aria-[checked=mixed]:not-data-[disabled]:not-aria-invalid:border-primary',
  'active:not-checked:not-aria-[checked=mixed]:not-data-[disabled]:not-aria-invalid:border-primary-hover',
  'dark:active:not-checked:not-aria-[checked=mixed]:not-data-[disabled]:not-aria-invalid:border-primary',
  // Checked: the accent fill and border the theme's switch uses when checked; the check over it is the pack's (`CHECK`).
  'checked:bg-primary checked:border-primary',
  // Mixed: the checked accent fill and border with the pack's minus over it (`MIXED`, below) in place of the check,
  // which stays hidden. Drawn on the box's own `aria-checked="mixed"`, an attribute, so server-rendered markup (and any
  // copy of the page) shows it too: the platform's mixed state is a property only.
  'aria-[checked=mixed]:bg-primary aria-[checked=mixed]:border-primary',
  // Disabled: the holder fades the box and its mark together (`HOLDER`); the hover and press border above is
  // `not-data-disabled:` on the `data-disabled` the box writes itself, so none shows through the dimming.
  // Marked invalid (`aria-invalid`): the border in the danger colour at its own 1 px, empty or ticked (a ticked box
  // keeps its accent fill inside the red border), none when disabled; the focus outline stands a step outside it.
  INVALID.box,
  // Keyboard focus: the theme's focus outline (CHARACTER.focus), one step off the box, as the radio's. Only on
  // `:focus-visible`, so a pointer press checks the box without a ring.
  CHARACTER.focus,
  'focus-visible:outline-offset-1',
].join(' ');

/**
 * The holder: the native input holds no element, so the box and its marks (the check, the mixed dash) stand in one
 * element, the row's single item. It is exactly the box (an inline box of the box's size, middle-aligned), so a row's
 * gap falls after the box and its marks both. Disabled, it fades the box and its mark together at the theme's disabled
 * opacity, as one picture. It is the element a caller's `className` styles and a sibling label follows, so it repeats
 * the box's `data-state` and `data-disabled` for a label's `peer-data-[state=checked]:` or `peer-data-[disabled]:`.
 */
const HOLDER = 'relative inline-flex shrink-0 align-middle has-data-[disabled]:opacity-disabled';

/**
 * The check: the pack's `check`, its ink 8 by 6 px with a 2 px stroke, centred in the 14 px box, in the box's ink, over
 * the box at the holder's start corner, never the pointer's target. It is always there, so it can draw on and fade out:
 * checked, it is opaque at once and its stroke draws along its own path over the enter time, from its short end
 * through the turn to its far end, as a pen draws a check (a dash as long as the stroke, its offset run down to none);
 * unchecked again, it fades over the exit time and the stroke is undrawn only after, so a check left mid-fade by a
 * second click is whole at once. Hidden while the box is mixed; under reduced motion it comes at once, whole, and still
 * fades out (the theme keeps fades there).
 * The owner, 23 Nov: a straight wipe across the glyph showed most of the check in its first two frames and read as a
 * pop beside the old drawn check; drawn along the stroke it keeps that check's pace.
 */
const CHECK = [
  'absolute top-0 start-0 size-3.5 text-primary-foreground pointer-events-none',
  'opacity-0 peer-checked/checkbox:opacity-100 peer-aria-[checked=mixed]/checkbox:opacity-0',
  'transition-opacity ease-enter [transition-duration:var(--transition-exit-duration)]',
  'peer-checked/checkbox:[transition-duration:var(--duration-instant)]',
  // The stroke: the pack's check is 21.2 long in its 24 grid; a dash of 22 covers it whole, and unchecked the gap after
  // it covers the whole path (the dash ends before the path starts, so no cap of it shows).
  '[&_path]:[stroke-dasharray:22_24] [&_path]:[stroke-dashoffset:23] peer-checked/checkbox:[&_path]:[stroke-dashoffset:0]',
  '[&_path]:transition-[stroke-dashoffset] [&_path]:ease-standard',
  '[&_path]:[transition-duration:var(--duration-instant)] [&_path]:[transition-delay:var(--transition-exit-duration)]',
  'peer-checked/checkbox:[&_path]:[transition-duration:var(--transition-enter-duration)]',
  'peer-checked/checkbox:[&_path]:[transition-delay:var(--duration-instant)]',
  // Under reduced motion the stroke is whole the moment the box is checked (no draw); the fade out stays, the stroke
  // undrawn only after it, as above.
  'motion-reduce:peer-checked/checkbox:[&_path]:transition-none',
].join(' ');
const CHECK_INK = { x: 3, y: 4, w: 8, h: 6, strokeWidth: 2 } as const;

/**
 * The mixed box's dash: the pack's minus, its ink 8 px wide at the centre of a 14 px square, in the box's ink, drawn
 * only while the box is mixed. Laid over the box at the holder's start corner (the box's own place, a margin the caller
 * sets after the box leaving it there), above the box's fill, and never the pointer's target.
 */
const MIXED = 'absolute top-0 start-0 size-3.5 text-primary-foreground pointer-events-none';
const BOX = { w: 14, h: 14 } as const;
const MIXED_INK = { x: 3, y: 3, w: 8, h: 8 } as const;

/**
 * A box a person ticks to turn one option on or off; for one of several options use RadioGroup, for a setting that
 * applies at once Switch.
 * A box a person checks or unchecks, its border in the danger colour while marked aria-invalid: one choice of several,
 * or a row picked for an action on many. A native checkbox drawn as a 14 px box with a 3 px corner and a grey hairline
 * border, the accent fill and a check when checked; a FieldInvalid marks it invalid, empty or ticked. Give it a name
 * (`aria-label`, or a label the row draws) and drive it like any checkbox (`checked` / `defaultChecked`, `onChange` or
 * `onCheckedChange`, `disabled`, `name`, `value`). Its state is styled on the platform's `:checked` and reported in
 * `data-state` (`checked` / `unchecked`), so a form's reset puts it back too. Controlled by `checked` with no
 * `defaultChecked`, its default is the controlled value, so its markup, a hydrated page and a reset draw that value.
 * Keys: Space checks it (the platform's own). `indeterminate` shows it mixed (the accent fill with a dash, announced as
 * mixed: `aria-checked="mixed"`, `data-state="indeterminate"`) for a box that stands for a group only some of which is
 * checked (a table's select-all); a press on it calls `onCheckedChange` as any press does, and the caller says what it
 * now is. The box stands in a holder with its check (and its dash), one item in a row with a gap, and stays the same
 * focused box as it turns mixed and back. `className` lands on that holder (a margin, `peer`): the holder repeats the
 * box's `data-state` and `data-disabled`, so a sibling label can read them (`peer-data-[state=checked]:`,
 * `peer-data-[disabled]:`); every other prop (`id`, `name`, `aria-*`, `data-*`, a `ref`) is the native input's.
 */
export function Checkbox({
  className,
  checked,
  defaultChecked,
  indeterminate,
  onChange,
  onCheckedChange,
  ref,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & {
  /** Called after `onChange` with the box's new state, as the theme's switch and toggles report theirs. */
  onCheckedChange?: (checked: boolean) => void;
  /** Mixed: the box stands for a group only some of which is checked; the caller clears it when that changes. */
  indeterminate?: boolean;
}) {
  // The native `checked` is a property, never an attribute: the state is mirrored for a caller's `data-state` selector.
  // A controlled box given no default takes the value it is held at as its default (the `checked` attribute), so its
  // markup, a hydrated page and a form's reset draw that value, never unchecked.
  const state = useCheckedState(ref, checked, defaultChecked ?? checked);
  // The platform's mixed state is a property alone (no attribute sets it), and a press clears it: it is written back
  // after every render, so a box the caller still holds mixed stays mixed.
  // A controlled box's default (its `checked` attribute, which markup and a copy of the page carry) is written before
  // paint too, so a box whose held value changes on the first render's effects never draws the old one.
  const input = useRef<HTMLInputElement | null>(null);
  const mixed = indeterminate === true;
  useLayoutEffect(() => {
    if (!input.current) return;
    input.current.indeterminate = mixed;
    if (checked !== undefined) input.current.defaultChecked = defaultChecked ?? checked;
  });
  const { ref: mirror } = state;
  const merged = useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      return mirror(node);
    },
    [mirror],
  );
  const said = mixed ? 'indeterminate' : state.on ? 'checked' : 'unchecked';
  const disabled = props.disabled ? '' : undefined;
  const box = (
    <input
      ref={merged}
      type="checkbox"
      data-slot="checkbox"
      data-state={said}
      data-disabled={disabled}
      aria-checked={mixed ? 'mixed' : undefined}
      className={CHECKBOX}
      checked={state.on}
      onChange={(event) => {
        state.set(event.currentTarget.checked);
        onChange?.(event);
        onCheckedChange?.(event.currentTarget.checked);
      }}
      {...props}
    />
  );
  // The same tree in every state, the dash shown or not, so turning mixed on or off keeps the same input (and its focus).
  return (
    <span data-slot="checkbox-holder" data-state={said} data-disabled={disabled} className={cn(HOLDER, className)}>
      {box}
      <span aria-hidden="true" data-slot="checkbox-check" className={CHECK}>
        <Glyph icon="check" box={BOX} ink={CHECK_INK} className="block size-full" />
      </span>
      {mixed && (
        <Glyph icon="minus" box={BOX} ink={MIXED_INK} aria-hidden="true" data-slot="checkbox-mixed" className={MIXED} />
      )}
    </span>
  );
}

/** The props `Checkbox` takes, by name. */
export type CheckboxProps = ComponentProps<typeof Checkbox>;
