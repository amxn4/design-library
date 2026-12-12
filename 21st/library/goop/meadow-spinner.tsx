'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { Glyph } from '@/lib/goop/meadow/glyph';
import { cn } from '@/lib/goop/meadow/utils';

/** The icon's box by size, CSS px: the same number is the root's box class below. */
const ICON_SIDE = { sm: 14, md: 16 } as const;

/**
 * The box the icon turns in, by size; inside the theme's button it stands 4 px off the words: its end margin one plain
 * class reading the spinner's own variable, given inside the button, so a caller's plain `me-*` replaces it.
 */
const spinnerVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center',
    'me-(--spinner-end) [--spinner-end:0] in-data-[slot=button]:[--spinner-end:--spacing(1)]',
  ].join(' '),
  {
    variants: {
      size: { sm: 'size-3.5', md: 'size-4' },
    },
    defaultVariants: { size: 'md' },
  },
);

/** What a Spinner takes beside a span's own props. */
export interface SpinnerProps extends Omit<ComponentProps<'span'>, 'children'>, VariantProps<typeof spinnerVariants> {
  /** What a reader hears while the work runs (default "Loading"); a caller's `aria-label` wins over it. */
  label?: string;
}

/**
 * A sign that work is under way and its end is unknown: the loader icon turning, said to a reader as a `status` named
 * by `label`. `size` sm (14 px) or md (16 px, the default). It takes the colour of the words round it (`text-muted-
 * foreground` on a parent for the quiet grey). Beside words that already say the work runs, pass `aria-hidden` so it
 * is not said twice. In a busy button, put it before the words (`<Button disabled aria-busy><Spinner label="Saving" />
 * Saving</Button>`): it stands 4 px off them. A `className` overrides its spacing: a plain `me-*` takes the place of
 * its gap before the button's words.
 */
export function Spinner({ size, label = 'Loading', className, ...props }: SpinnerProps) {
  const side = ICON_SIDE[size ?? 'md'];
  return (
    <span
      data-slot="spinner"
      data-size={size ?? 'md'}
      role="status"
      aria-label={label}
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    >
      <Glyph
        data-slot="spinner-icon"
        aria-hidden="true"
        icon="loader"
        box={{ w: side, h: side }}
        className="animate-(--animate-turn)"
      />
    </span>
  );
}
