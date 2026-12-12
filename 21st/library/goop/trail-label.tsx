'use client';

// Label: the short line of words that names ONE control: a native `<label>`, so a click on the words reaches the
// control and assistive technology reads them as its name. One look, the one the theme's form field draws for its own
// label: the settings row's 13 px medium label in the page's text colour. It draws no icon and holds no state;
// `disabled` only dims the words, with the field's own class for dimmed words.
import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The label's words: 13 px at weight 500 in the page's text colour, breaking a long word rather than overflowing,
 * set at the start of a flex column it stands in (the row's placement of its label). It keeps the font's own line
 * height, written after the size step so the class merge keeps it. It is a block box: a
 * native label is inline, and alone it would sit on its parent's taller line, below its words' box. It is as wide as
 * its words (`w-fit`, never past its column): a block in a plain column would stretch to the column, so a click on the
 * empty room would still reach the control.
 */
export const labelVariants = cva(
  'block w-fit max-w-full self-start text-base leading-auto font-medium text-accent-foreground wrap-break-word',
);

/**
 * The words that name one form control, tied to it so a press on them focuses it.
 * The words that name one control. Tie it to that control with `htmlFor` (the control's `id`), or wrap the control
 * in it. Its one look is a settings row's label.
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
      className={cn(labelVariants(), disabled && 'opacity-disabled', className)}
      {...props}
    />
  );
}

/** The props `Label` takes, by name. */
export type LabelProps = ComponentProps<typeof Label>;
