'use client';

import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/goop/meadow/utils';

/**
 * The label's words: 12/16 at weight 600 in the muted grey, breaking a long word rather than overflowing. A block as
 * wide as its words (`w-fit`, never past its column), at the start of a flex column it stands in: a native label is
 * inline and would sit on its parent's taller line, and a block stretched across a column would pass a press on the
 * empty room to the control.
 */
export const labelVariants = cva(
  'block w-fit max-w-full self-start text-sm leading-4 font-semibold text-muted-foreground wrap-break-word',
);

/**
 * The words that name one form control, tied to it so a press on them focuses it.
 * The words that name one control. Tie it to that control with `htmlFor` (the control's `id`), or wrap the control
 * in it. Its one look is the small grey label over a field; set it 8 px above its control (`gap-2` in a column).
 * `disabled` only DIMS the words — disable the control itself. Inside the theme's `Field`, use the field's own `label`
 * prop instead: the field draws and wires its label.
 */
export function Label({
  className,
  disabled,
  ...props
}: ComponentProps<'label'> & {
  /** Dims the words to half, as the field dims its words when disabled; the control is disabled by its caller. */
  disabled?: boolean;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the caller ties it to its control, by `htmlFor` or by wrapping it.
    <label
      data-slot="label"
      data-disabled={disabled ? '' : undefined}
      className={cn(labelVariants(), disabled && 'opacity-50', className)}
      {...props}
    />
  );
}

/** The props `Label` takes, by name. */
export type LabelProps = ComponentProps<typeof Label>;
