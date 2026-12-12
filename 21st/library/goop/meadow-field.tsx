'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, cloneElement, type ReactElement, type ReactNode, type Ref, useId } from 'react';
import { cn } from '@/lib/goop/meadow/utils';

export const fieldVariants = cva('group/field flex cursor-default text-base leading-4', {
  variants: {
    orientation: {
      horizontal: [
        // Its caller's width, whatever the caller lays it in; the words and the control on the row's top line, 12 px
        // apart; a control too wide to sit beside the words drops 20 px under them.
        'w-full items-start justify-between flex-wrap gap-x-3 gap-y-5',
        'not-data-[stack=never]:has-[[data-slot=select-trigger],[data-slot=text-input],[data-slot=textarea],[data-slot=slider],[data-slot=calendar],[data-slot=date-picker-trigger],[data-slot=time-picker],[data-slot=toggle-group],[data-slot=segmented-control],[data-slot=combobox-input]]:flex-col',
        'not-data-[stack=never]:has-[[data-slot=select-trigger],[data-slot=text-input],[data-slot=textarea],[data-slot=slider],[data-slot=calendar],[data-slot=date-picker-trigger],[data-slot=time-picker],[data-slot=toggle-group],[data-slot=segmented-control],[data-slot=combobox-input]]:items-stretch',
        'not-data-[stack=never]:has-[[data-slot=select-trigger],[data-slot=text-input],[data-slot=textarea],[data-slot=slider],[data-slot=calendar],[data-slot=date-picker-trigger],[data-slot=time-picker],[data-slot=toggle-group],[data-slot=segmented-control],[data-slot=combobox-input]]:*:data-[slot=field-content]:max-w-none',
        // A value before its edit button, or an avatar, stays beside its words, and stacks at or below 640 px.
        'max-sm:not-data-[stack=never]:has-[[data-slot=field-value],[data-slot=avatar]]:flex-col',
        'max-sm:not-data-[stack=never]:has-[[data-slot=field-value],[data-slot=avatar]]:items-stretch',
        // The words never shrink to nothing beside a wide control: at least 120 px, growing into what it leaves.
        '*:data-[slot=field-content]:basis-0 *:data-[slot=field-content]:min-w-30',
      ].join(' '),
      // The label 8 px above its control; the column takes its container's width, the two at its start.
      vertical: 'w-full flex-col gap-2',
      inline: [
        'w-full min-h-10 items-center gap-2 px-4 text-lg leading-5',
        'not-data-[disabled]:hover:bg-background/80 dark:not-data-[disabled]:hover:bg-secondary/30',
        '*:data-[slot=field-content]:w-14.5 *:data-[slot=field-content]:shrink-0',
        '*:data-[slot=field-content]:self-stretch *:data-[slot=field-content]:justify-center',
        '*:data-[slot=field-control]:grow *:data-[slot=field-control]:basis-0',
      ].join(' '),
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/** The row stacked by its caller: `true` at or below 640 px, `"always"` at every width. */
const FIELD_STACK = {
  narrow: 'max-sm:data-[stack=narrow]:flex-col max-sm:data-[stack=narrow]:items-stretch',
  always: [
    'data-[stack=always]:flex-col data-[stack=always]:items-stretch',
    'data-[stack=always]:*:data-[slot=field-content]:max-w-none',
  ].join(' '),
} as const;

/**
 * The hairline in the input grey, 32 px under the row's last line and 32 px before the next row; an inline row's own,
 * straight under it. In dark an inline row stands on the sheet grey (#3a3a3a), where the input grey's dark step (white
 * at 6 %, made for the dark page) does not read: there its rule is the theme's hairline (the ink at 12 %), as the tab
 * bar's divider is on the dark page.
 */
const FIELD_HAIRLINE = {
  auto: 'not-last:pb-8 not-last:mb-8 not-last:border-b not-last:border-input',
  always: 'pb-8 mb-8 border-b border-input',
  never: '',
  inline: 'border-b border-input dark:border-hairline',
} as const;

/**
 * The row's 16 px semibold title in the text colour, the stacked field's 12 px grey label (the Label's look), or the
 * inline row's 14 px grey word, filling its column so a press anywhere on it reaches the control.
 */
const fieldLabelVariants = cva('self-start select-text wrap-break-word', {
  variants: {
    orientation: {
      horizontal: 'text-[16px] leading-6.5 font-semibold text-foreground',
      vertical: 'text-sm leading-4 font-semibold text-muted-foreground',
      inline: 'self-stretch grow flex items-center text-lg leading-5 font-regular text-muted-foreground select-none',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

const FIELD_LABEL_DANGER = 'text-destructive dark:text-hue-red-fill';

/** The field's tones: `default`, or `danger` (the red title of a section that deletes or ends something). */
export type FieldTone = 'default' | 'danger';

/** What the field hands its control: the id its label points at, the description's id, and `disabled`. */
export type FieldControlProps = { id: string; 'aria-describedby'?: string; disabled?: boolean };

/** The row's own element's props, `ref` included: a `div`, or with `as="li"` an `li` (a settings list's item). */
type FieldRootProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** `li` makes the row an item of its list (a settings list's `ul`); a `div` by default. */
  as?: 'div' | 'li';
  /** The row's element: the `div`, or the `li` with `as="li"`. */
  ref?: Ref<HTMLDivElement | HTMLLIElement>;
};

export function Field({
  as = 'div',
  className,
  label,
  description,
  orientation,
  separator,
  disabled,
  id,
  media,
  stack,
  tone = 'default',
  children,
  ref,
  ...props
}: FieldRootProps &
  VariantProps<typeof fieldVariants> & {
    /** The control's name, shown over or before it; a press on it reaches the control. */
    label: ReactNode;
    /** A grey line under the label, read out with the control; none by default. */
    description?: ReactNode | undefined;
    /**
     * The hairline under the row: `true` draws it always, `false` never; left out, it is drawn under every row
     * but not under the last of its siblings (an inline row draws it under the last too). A vertical field draws none,
     * whatever it says.
     */
    separator?: boolean | undefined;
    /** Dims the words to half and disables the control the field wires; off by default. */
    disabled?: boolean | undefined;
    /** What the row shows before its words (an icon tile marking the row's subject). */
    media?: ReactNode | undefined;
    /**
     * Whether the row stacks its words above its control: `"always"` at every width; `true` any row at or below 640
     * px; `false` never (a field-shaped control stays beside its words). Left out, a row holding a field-shaped
     * control stacks at every width and any other stays a row.
     */
    stack?: boolean | 'always' | undefined;
    /** `default`; `danger` draws the title in the destructive red (a section that deletes or ends something). */
    tone?: FieldTone | undefined;
    /** The control (a Switch, TextInput, Select, Textarea or Slider) or a function given its wiring. */
    children: ReactElement<Partial<FieldControlProps>> | ((control: FieldControlProps) => ReactNode);
  }) {
  // An `li` takes every prop a `div` does; the handlers' and the ref's element is typed the div's, and is the `li` there.
  const Root = as as 'div';
  const own = useId();
  const resolved = orientation ?? 'horizontal';
  const line =
    resolved === 'vertical' || separator === false
      ? 'never'
      : resolved === 'inline'
        ? 'inline'
        : separator
          ? 'always'
          : 'auto';
  const descriptionId = description ? `${own}-description` : undefined;
  const wiring = (given: Partial<FieldControlProps>): FieldControlProps => {
    const describedBy = [given['aria-describedby'], descriptionId].filter(Boolean).join(' ');
    return {
      id: given.id ?? id ?? own,
      ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      ...((given.disabled ?? disabled) ? { disabled: true } : {}),
    };
  };
  const wired = wiring(typeof children === 'function' ? {} : children.props);
  return (
    <Root
      ref={ref as Ref<HTMLDivElement>}
      data-slot="field"
      data-orientation={resolved}
      data-tone={tone === 'default' ? undefined : tone}
      data-disabled={disabled ? '' : undefined}
      data-stack={stack === false ? 'never' : stack === 'always' ? 'always' : stack ? 'narrow' : undefined}
      className={cn(
        fieldVariants({ orientation: resolved }),
        resolved === 'horizontal' && FIELD_STACK.narrow,
        resolved === 'horizontal' && FIELD_STACK.always,
        FIELD_HAIRLINE[line],
        className,
      )}
      {...props}
    >
      {media !== undefined && (
        <div data-slot="field-media" className="relative flex">
          {media}
        </div>
      )}
      <div
        data-slot="field-content"
        className={cn(
          'flex flex-col min-w-0 group-data-[disabled]/field:opacity-50',
          resolved === 'horizontal' && 'grow max-w-128',
          // Beside a media part the room past that column stays after the words, so the media and its words keep
          // together at the row's start and the control at its end (the row's even spread would set the words midway).
          resolved === 'horizontal' && media !== undefined && 'me-auto',
        )}
      >
        <label
          data-slot="field-label"
          htmlFor={wired.id}
          className={cn(fieldLabelVariants({ orientation: resolved }), tone === 'danger' && FIELD_LABEL_DANGER)}
        >
          {label}
        </label>
        {description && (
          <p
            data-slot="field-description"
            id={descriptionId}
            className={cn(
              'mt-1 text-lg leading-5 font-regular text-muted-foreground select-text wrap-break-word',
              // the draft row has no room for a line under its 58 px label: read with the control, never drawn
              resolved === 'inline' && 'sr-only',
            )}
          >
            {description}
          </p>
        )}
      </div>
      <div
        data-slot="field-control"
        className={cn(
          // Never wider than its row: a control too wide for it shrinks to it once on a line of its own.
          'flex min-w-0 max-w-full',
          resolved !== 'vertical' && '*:data-[slot=select-trigger]:w-fit',
          // There the bordered select at its default size (md) is the text field's box: 40 px, 12 px in, 14/20 words;
          // its sm and lg, and the quiet, filled, pill and chip looks, keep their own.
          resolved === 'vertical' && [
            '*:data-[slot=select-trigger]:data-[shape=field]:data-[size=md]:not-data-[variant=ghost]:not-data-[variant=filled]:h-10',
            '*:data-[slot=select-trigger]:data-[shape=field]:data-[size=md]:not-data-[variant=ghost]:not-data-[variant=filled]:px-3',
            '*:data-[slot=select-trigger]:data-[shape=field]:data-[size=md]:not-data-[variant=ghost]:not-data-[variant=filled]:text-lg',
            '*:data-[slot=select-trigger]:data-[shape=field]:data-[size=md]:not-data-[variant=ghost]:not-data-[variant=filled]:leading-5',
          ],
          // A value is centred with its edit button; alone (a review step), centred in a holder as tall as the title's
          // 26 px line, so it stands on that line as a switch beside its words does.
          'has-[>[data-slot=field-value]]:gap-3 has-[>[data-slot=field-value]]:items-center',
          'has-[>[data-slot=field-value]]:min-h-6.5',
          resolved === 'inline' &&
            'relative *:data-[slot=select-trigger]:static *:data-[slot=select-trigger]:after:absolute *:data-[slot=select-trigger]:after:inset-0',
        )}
      >
        {typeof children === 'function' ? children(wired) : cloneElement(children, wired)}
      </div>
    </Root>
  );
}

/** The props `Field` takes, by name. */
export type FieldProps = ComponentProps<typeof Field>;

/**
 * The row's current value, shown before its control (an address before its edit button): 13/16 words at the regular
 * weight in the text colour. A child of the field's render function, beside the control.
 * @compose
 * A value with its edit button: `<Field label="Email">{(control) => (<><FieldValue>sam@example.com</FieldValue>
 * <IconButton aria-label="Change email" {...control}>…</IconButton></>)}</Field>`. A value alone (a review step, a
 * read-only fact) takes the control's id: `{(control) => <FieldValue id={control.id}>Rowan Hale</FieldValue>}`.
 */
export function FieldValue({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="field-value"
      className={cn('text-base leading-4 font-regular text-foreground wrap-break-word', className)}
      {...props}
    />
  );
}

/** The props `FieldValue` takes, by name. */
export type FieldValueProps = ComponentProps<typeof FieldValue>;
