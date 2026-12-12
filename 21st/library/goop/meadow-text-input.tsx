'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { FIELD_SKIN } from '@/lib/goop/meadow/field-skin';
import '@/lib/goop/meadow/focus-modality';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

const FILLED = ['h-10 px-3', 'text-lg leading-5 font-normal placeholder:text-icon', FIELD_SKIN.input].join(' ');

/** A line with no edge to colour, invalid: its words and placeholder in the danger colour. */
const UNBOXED_INVALID =
  'aria-invalid:not-disabled:text-destructive aria-invalid:not-disabled:placeholder:text-destructive';

const BARE = [
  'h-5 px-0 rounded-sm bg-transparent text-foreground',
  'text-lg leading-5 font-normal placeholder:text-icon',
  UNBOXED_INVALID,
].join(' ');

const SEARCH_FRAME = [
  'ps-9 pe-3 rounded-lg border border-input bg-card text-foreground',
  'text-lg leading-5 font-normal placeholder:text-icon',
  '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
  'hover:not-disabled:not-aria-invalid:border-hairline-subtle',
  'transition-[border-color] motion-overlay',
  'aria-invalid:not-disabled:border-destructive',
].join(' ');

/** The field's classes by variant, for a caller that draws its own field. */
export const textInputVariants = cva(
  [
    // The box: its caller's width, the platform's look off.
    'block w-full min-w-0 appearance-none',
    'outline-none focus-keyboard:outline-solid focus-keyboard:outline-2 focus-keyboard:outline-offset-2',
    'focus-keyboard:outline-ring',
    // Disabled: the whole field fades to half and takes no words (the contract gives it the not-allowed pointer).
    'disabled:opacity-50',
    // On a touch screen the field grows to the touch size, its words still centred on their line.
    TOUCH_BOX,
  ].join(' '),
  {
    variants: {
      variant: {
        filled: FILLED,
        bare: BARE,
        // The other theme's form field: Meadow's filled field.
        default: FILLED,
        // The other theme's composer line with no box: the bare field.
        unstyled: BARE,
        ghost: [
          'h-5 ps-1 pe-5 rounded-md bg-transparent text-muted-foreground',
          'text-base leading-5 font-normal placeholder:text-muted-foreground',
          'hover:not-disabled:text-foreground focus:text-foreground',
          'transition-[color] motion-overlay focus-keyboard:outline-offset-0',
          UNBOXED_INVALID,
        ].join(' '),
        title: [
          'h-6 px-0 rounded-sm bg-transparent text-foreground',
          'text-lg leading-5 font-medium placeholder:text-icon',
          UNBOXED_INVALID,
        ].join(' '),
        // A record page's title type: 24 px semibold words on a 36 px line, a little tighter, no box.
        heading: [
          'h-9 px-0 rounded-sm bg-transparent text-foreground',
          'text-2xl leading-9 font-semibold tracking-tight placeholder:text-icon',
          UNBOXED_INVALID,
        ].join(' '),
        // The heading a step down: 20 px semibold words on a 28 px line, no box.
        'heading-sm': [
          'h-7 px-0 rounded-sm bg-transparent text-foreground',
          'text-xl leading-7 font-semibold tracking-tight placeholder:text-icon',
          UNBOXED_INVALID,
        ].join(' '),
        // The search bar's frame at its three heights (SearchInput's lg, md and sm), the words 36 px in, where the
        // caller's 16 px magnifier stands 12 px from the start.
        search: cn(SEARCH_FRAME, 'h-10'),
        'search-outline': cn(SEARCH_FRAME, 'h-9'),
        'search-raised': cn(SEARCH_FRAME, 'h-7'),
        // The compact time field: the platform's time field with no fill and no edge, 24 px high, 13 px medium words on
        // a 16 px line in the ink, same-width figures, as wide as its digits (7.3 figures at least); the placeholder in
        // the muted grey; invalid, its words red. Its picker's clock button is hidden: typing and the arrow keys stay.
        time: [
          'inline-flex w-auto min-w-[7.3ch] field-sizing-content h-6 p-0 bg-transparent',
          'text-base leading-4 font-medium tracking-[-0.025em] tabular-nums text-foreground',
          'placeholder:text-muted-foreground',
          '[&::-webkit-calendar-picker-indicator]:hidden',
          'aria-invalid:not-disabled:text-destructive',
        ].join(' '),
      },
      // The filled field's height (and the other theme's `default`, the same field); the other looks keep their own.
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { variant: ['filled', 'default'], size: 'sm', class: 'h-9' },
      { variant: ['filled', 'default'], size: 'lg', class: 'h-11' },
    ],
    defaultVariants: { variant: 'filled', size: 'md' },
  },
);

/** The looks whose height `size` sets. */
const SIZED: ReadonlySet<string> = new Set(['filled', 'default']);

/** The looks that render the platform's search field. */
const SEARCH_FIELDS: ReadonlySet<string> = new Set(['search-outline', 'search-raised']);

/** The outlined field's sizes, smallest first: 36, 40 and 44 px. */
export type TextInputSize = 'sm' | 'md' | 'lg';

/** The kinds of words the field takes: a single line of text, never a choice or a number spinner. */
export type TextInputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';

/**
 * A single-line field for free words, such as a task's title, a name or an email: the filled field
 * (`variant="filled"`, the default), or `variant="bare"`, the words alone with no box, for a row that rules itself (a
 * `Field orientation="inline"`, a draft's To and Subject). It is as wide as its caller; name it with a label pointing at
 * it or an `aria-label`, and drive it like any input (`value` / `defaultValue`, `onChange`, `placeholder`, `disabled`).
 * Marked invalid (`aria-invalid`, as a form marks a refused field) the filled field's inside edge turns the danger
 * colour, the bare field's words; disabled it fades to half and takes no focus or words. A keyboard focus draws the
 * theme's ring; a click shows the cursor alone.
 * On a touch screen it is at least 44 px high by itself (no prop).
 * The other theme's looks draw Meadow's nearest: `default` the filled field, `unstyled` the bare one, `ghost` a quiet
 * line of muted 13 px words that darken under the pointer and while typed in, `title` a card's title line (14 px medium,
 * no box), `heading` a page title line (24 px semibold) and `heading-sm` a step down (20 px), `search` the search bar's
 * 40 px frame with room for a magnifier before the words (`search-outline` 36 px and `search-raised` 28 px, each a
 * searchbox), and `time` the platform's compact time field as wide as its digits (it forces `type="time"`; `value` is
 * `HH:MM`). `size` sets the filled field's height: `sm` 36 px, `md` 40 px (the default), `lg` 44 px; the other looks keep
 * their own. A number is the platform's own `size` (a width in characters).
 * @compose
 * Its look is its own: a `className` places it (width, margin, flex or grid place), never restyles it. A key hint or an
 * action beside the field is the caller's, in a wrapper element round it.
 */
export function TextInput({
  className,
  variant,
  size,
  type,
  ...props
}: Omit<ComponentProps<'input'>, 'type' | 'size'> & {
  /** The input's own `type`; left out, `text` (`search` on the two framed search looks); `variant="time"` forces `time`. */
  type?: TextInputType;
  /**
   * The filled field's height: `sm` 36 px, `md` 40 px (the default) or `lg` 44 px; the other looks keep their own. A
   * number is the platform's own `size` (a width in characters).
   */
  size?: TextInputSize | number | undefined;
} & Omit<VariantProps<typeof textInputVariants>, 'size'>) {
  const resolved = variant ?? 'filled';
  const step = typeof size === 'number' ? undefined : size;
  return (
    <input
      // The time look is the platform's time field, the two framed search looks its search field; every other look a
      // text field unless the caller names its kind.
      type={resolved === 'time' ? 'time' : (type ?? (SEARCH_FIELDS.has(resolved) ? 'search' : 'text'))}
      data-slot="text-input"
      data-variant={resolved}
      data-size={SIZED.has(resolved) ? (step ?? 'md') : undefined}
      size={typeof size === 'number' ? size : undefined}
      className={cn(textInputVariants({ variant: resolved, size: step }), className)}
      {...props}
    />
  );
}

/** The props `TextInput` takes, by name. */
export type TextInputProps = ComponentProps<typeof TextInput>;
