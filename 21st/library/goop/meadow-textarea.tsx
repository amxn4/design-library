'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, useId, useState } from 'react';
import '@/lib/goop/meadow/focus-modality';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

const BARE = [
  'px-4 py-4 rounded-lg bg-transparent text-foreground',
  'text-lg font-normal placeholder:text-icon',
  'hover:not-disabled:bg-background/80 dark:hover:not-disabled:bg-secondary/30',
  'focus-keyboard:-outline-offset-2',
  'aria-invalid:not-disabled:inset-ring aria-invalid:not-disabled:inset-ring-destructive',
].join(' ');

/** The field's classes by variant, for a caller that draws its own field. */
export const textareaVariants = cva(
  [
    // The box: its caller's width, the platform's look off, no resize grip.
    'block w-full min-w-0 appearance-none resize-none',
    // The growth: one row to start and as many as its words take. While its placeholder shows it keeps its `rows`
    // (a native textarea would otherwise size to its placeholder's words), and typed words grow it again.
    'field-sizing-content placeholder-shown:field-sizing-fixed',
    // Focus, as the text input's: none on a click (the cursor shows where the words go); a keyboard focus alone
    // (`focus-keyboard:`, the theme's focus-modality runtime) draws a 2 px outline 2 px off the box in the ring colour.
    'outline-none focus-keyboard:outline-solid focus-keyboard:outline-2 focus-keyboard:outline-offset-2',
    'focus-keyboard:outline-ring',
    // Disabled: the whole field fades to half and takes no words (the contract gives it the not-allowed pointer).
    'disabled:opacity-50',
    // On a touch screen the field is at least the touch size (one row already stands taller) and grows with its words.
    TOUCH_BOX,
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'px-3 py-4 rounded-lg bg-muted text-foreground',
          'text-lg font-normal placeholder:text-icon',
          // In dark on a table's row, the stronger accent step, as the text input's (the owner, 2 Dec).
          'dark:in-data-[slot=table-row]:bg-accent-strong',
          'inset-ring inset-ring-tint',
          'hover:not-disabled:not-aria-invalid:inset-ring-hairline-subtle',
          'transition-[box-shadow] motion-overlay',
          // Invalid (`aria-invalid`): the inside edge in the danger colour, under the pointer too; a disabled field
          // shows none.
          'aria-invalid:not-disabled:inset-ring-destructive',
        ].join(' '),
        bare: BARE,
        // The other theme's composer line with no box: the bare field.
        unstyled: BARE,
        dialog: [
          'ps-1 pe-5 py-0 rounded-md bg-transparent text-muted-foreground',
          'text-base font-normal placeholder:text-muted-foreground',
          'hover:not-disabled:text-foreground focus:text-foreground',
          'transition-[color] motion-overlay focus-keyboard:outline-offset-0',
          'aria-invalid:not-disabled:inset-ring aria-invalid:not-disabled:inset-ring-destructive',
        ].join(' '),
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

const COUNTER = [
  'pointer-events-none absolute bottom-2 end-3 text-sm text-icon select-none',
  'data-[over]:text-destructive peer-disabled:opacity-50',
].join(' ');

/**
 * A multi-line field for free words, such as a task's notes, a description, a comment or a message, that grows by rows
 * as a person types: the filled field (`variant="default"`, the default), the text input's skin, so it sits beside a
 * TextInput in a form; or `variant="bare"`, plain words 16 px in with no fill or box, for a sheet that frames them (a
 * drafted message; `variant="unstyled"`, the other theme's name for a bare line, draws the same); or `variant="dialog"`, a record's notes under its name line in a card or dialog: 13 px words in the
 * muted grey, 4 px in, that take the text colour under the pointer and while typed in (one row stands 20 px). Enter
 * starts a new line; it never submits a form. It is as wide as its caller; name
 * it with a label pointing at it or an `aria-label`, and drive it like any textarea (`value` / `defaultValue`,
 * `onChange`, `placeholder`, `disabled`). It starts one row tall (`rows` 1, 53 px) and grows with its words; a caller's
 * `rows` sets its height while its placeholder shows. Marked invalid (`aria-invalid`) its inside edge turns the danger
 * colour; disabled it fades to half and takes no focus or words. A keyboard focus draws the theme's ring; a click shows
 * the cursor alone. `counter` with a `maxLength` shows how many characters are written against the limit ("80/2000")
 * in the field's foot corner, said politely to a screen reader; past the limit the count turns the danger colour and
 * the field reads invalid, while the words may still run on (the limit is the counter's, not a stop). Without `counter`,
 * `maxLength` is the platform's own stop.
 * @compose
 * Its look is its own: a `className` places it (width, margin, flex or grid place), never restyles it; with `counter`
 * it places the field and its count together. An action beside the field is the caller's, in a wrapper element round it.
 */
export function Textarea({
  className,
  variant,
  rows = 1,
  counter = false,
  ...props
}: ComponentProps<'textarea'> &
  VariantProps<typeof textareaVariants> & {
    /** Shows the count of characters written against `maxLength` in the field's foot corner; false by default. */
    counter?: boolean;
  }) {
  const resolved = variant ?? 'default';
  if (counter) return <CountedTextarea className={className} variant={resolved} rows={rows} {...props} />;
  return (
    <textarea
      rows={rows}
      data-slot="textarea"
      data-variant={resolved}
      className={cn(textareaVariants({ variant: resolved }), className)}
      {...props}
    />
  );
}

/** The field with its counter: a box round the two that the caller's `className` places. */
function CountedTextarea({
  className,
  variant,
  rows,
  maxLength,
  value,
  defaultValue,
  onChange,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: Omit<ComponentProps<'textarea'>, 'rows'> & {
  variant: NonNullable<VariantProps<typeof textareaVariants>['variant']>;
  rows: number;
}) {
  const id = useId();
  const counterId = `${id}-counter`;
  const [own, setOwn] = useState(() => String(defaultValue ?? ''));
  const count = (value === undefined ? own : String(value)).length;
  const over = maxLength !== undefined && count > maxLength;
  return (
    <div data-slot="textarea-frame" className={cn('relative block w-full min-w-0', className)}>
      <textarea
        rows={rows}
        data-slot="textarea"
        data-variant={variant}
        className={cn(textareaVariants({ variant }), 'peer pb-7')}
        value={value}
        defaultValue={defaultValue}
        aria-describedby={describedBy ? `${describedBy} ${counterId}` : counterId}
        aria-invalid={invalid ?? (over ? true : undefined)}
        onChange={(event) => {
          setOwn(event.currentTarget.value);
          onChange?.(event);
        }}
        {...props}
      />
      <span
        id={counterId}
        data-slot="textarea-counter"
        data-over={over ? '' : undefined}
        aria-live="polite"
        className={COUNTER}
      >
        {maxLength === undefined ? count : `${count}/${maxLength}`}
      </span>
    </div>
  );
}

/** The props `Textarea` takes, by name. */
export type TextareaProps = ComponentProps<typeof Textarea>;
