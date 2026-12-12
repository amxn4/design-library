'use client';

// Spinner: work under way whose end is unknown — the pack's loader icon (a ring of eight spokes) in a small box,
// turning once per the theme's turn for as long as it is shown and standing still where a person asks for reduced
// motion (the turn's variable is `none` there). It draws nothing of its own — the icon is the pack's, the turn the
// theme's one loop, played by its class word on the icon's own box, never on a shape inside it and never on the root
// (the root's box must not turn its own outline). It writes no ink: the icon strokes in the words' colour beside it.
// Each size is one of the theme's glyph boxes: 14 px (the button's glyph), 16 px (the alert's icon). In the
// theme's `Button` it stands before the words, 6 px off them, as the button's leading glyph does.
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { Glyph } from '@/lib/goop/trail/glyph';
import { cn } from '@/lib/goop/trail/utils';

/** The icon's box by size, CSS px: the same number is the root's box class below. */
const ICON_SIDE = { sm: 14, md: 16 } as const;

/**
 * The box the icon turns in, by size; inside the theme's button it stands 6 px off the words, as the button's leading
 * glyph does: its end margin one plain class reading the spinner's own variable, given inside the button, so a
 * caller's plain `me-*` replaces it.
 */
const spinnerVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center',
    'me-(--spinner-end) [--spinner-end:0] in-data-[slot=button]:[--spinner-end:--spacing(1.5)]',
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
  /** What a reader hears while the work runs; a caller's `aria-label` wins over it. */
  label?: string;
}

/**
 * A sign that work is under way and its end is unknown, inside a button or a loading view; for a known end use
 * Progress.
 * A sign that work is under way and its end is unknown: the loader icon turning, said to a reader as a `status` named
 * by `label`. `size` sm (14 px) or md (16 px, the default). Beside words that already say the work runs,
 * pass `aria-hidden` so it is not said twice. A busy button is the theme's button with `loading`
 * (`<Button loading>Save</Button>`), which draws the spinner over its words itself. A `className` overrides its spacing:
 * a plain `me-*` takes the place of its gap before the button's words.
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
