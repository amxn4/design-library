'use client';

// The form field: a control with its label and its description as one unit, in two layouts on one `orientation` axis:
//   horizontal  the settings ROW, the default: the label and a one-line description at the start, the control at the
//               end, 12 px apart and centred against each other, at least 60 px tall with 16 px padding (10.67 px, 8 px
//               apart at or below 640 px, `narrow`); a hairline under every row but its list's last, 16 px in from
//               either end;
//   vertical    the STACKED field: a 12 px grey label 8 px above its control, with no row box, hairline or role of its
//               own (for example the text input's time box, `variant="time"`); the column takes its container's width,
//               the two at its start.
// A row may hold a MEDIA part before its words (`media`, the caller's: for example the theme's surface IconTile) in a
// holder of its own, the row's 12 px gap after it, as Item's media; the tile keeps its colour when the field is
// disabled (only the words' column dims). A select row needs nothing extra: its trigger takes the wiring through the
// render function.
// Other rows, each the field holding the theme's components: a trailing TEXT button, reaching 6 px past the row's
// padding; a VALUE before its edit button (`FieldValue`), 12 px apart, the row stacking at or below 640 px as a text
// field's does; the PLAN-LOCKED row: its words at half opacity (`disabled`), a link in its description and the dimmed
// upgrade link at its end, both live, its words 2 px apart when the description holds a link.
// At or below 640 px a row holding a select, an avatar, a date field, a time picker or a segmented control stacks as a
// text field's does, the select's trigger, the date field and the time picker across the row; a compact preference
// select can stay a row (`stack`). A row whose control needs its whole width (a multi-select, a textarea) stacks at every
// width (`stack="always"`), by the same rules, inside its own padding and hairline. Beside its words a combobox, a
// multi-select, a date field or a time picker is a text field's 180 px; a select fits its value; a switch, a button and a
// segmented control hug.
// The control is the caller's (the theme's Switch, Select, TextInput, Button), never drawn here: the field writes the
// label, the words, the gaps and the hairline, and wires the control (its id, the description's id, disabled). The
// words' column dims to half when the field is disabled; the control dims itself.
import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, cloneElement, type ReactElement, type Ref, type ReactNode, useId } from 'react';
import { cn } from '@/lib/goop/trail/utils';

/** The row's box and its hairline (`::after`, 0.5 px in the border colour), or the stacked field's column. */
export const fieldVariants = cva('group/field flex cursor-default', {
  variants: {
    orientation: {
      horizontal: [
        // Its caller's width, whatever the caller lays it in (a flex caller would shrink it to its words).
        'w-full items-center justify-between relative min-h-15 p-4 gap-3',
        'max-narrow:gap-2 max-narrow:px-2.5',
        // A row holding a text field stacks at or below 640 px, its words above the field across the row; a switch's
        // row stays a row.
        // So does a row showing a value (its words above the value and its edit button).
        // So does a row holding a select (its words 8 px above the trigger, the trigger across the row, its narrow 200
        // px cap lifted to 100 %) or an avatar (its words above the picture, the picture at the start), unless the
        // caller keeps it a row (`stack={false}`: for preference rows whose capped trigger stays beside the words on a
        // phone).
        // So does a row holding a control as wide as its container (a Textarea, a Slider, a Calendar), so a typed note
        // never runs on one line across its row and out of its card, squeezing the row's words to a few letters a line.
        // So does a row holding a date field (the date picker's drawn trigger, never its chip), a time picker or a
        // segmented control, so a form's rows stack together on a phone with no `stack` of the caller's. The date field
        // is named by two attributes inside `:where()`: a `:has()` weighs as its heaviest selector, and a heavier rule
        // here would beat `stack="always"`'s (its field stopping at 180 px).
        'max-narrow:not-data-[stack=never]:has-[[data-slot=text-input],[data-slot=field-value],[data-slot=select-trigger],[data-slot=avatar],[data-slot=textarea],[data-slot=slider],[data-slot=calendar],:where([data-slot=date-picker-trigger][data-shape=field]),[data-slot=time-picker],[data-slot=segmented-control]]:flex-col',
        'max-narrow:not-data-[stack=never]:has-[[data-slot=text-input],[data-slot=field-value],[data-slot=select-trigger],[data-slot=avatar],[data-slot=textarea],[data-slot=slider],[data-slot=calendar],:where([data-slot=date-picker-trigger][data-shape=field]),[data-slot=time-picker],[data-slot=segmented-control]]:items-stretch',
        'max-narrow:not-data-[stack=never]:**:data-[slot=select-trigger]:max-inline-full',
        // Stacked, the text field's cap lifts to the row as the select's does, so a stacked text input never stops
        // short under a select that spans the row; beside its words the cap stands.
        'max-narrow:not-data-[stack=never]:**:data-[slot=text-input]:max-inline-full',
        // A control wider than its row (a long select value, a button's long words, a calendar) must never squeeze the
        // words to nothing or run past the card: the words keep at least 120 px and take the room the control leaves
        // (from no width of their own, so they grow to exactly what they need); where the words' minimum and the
        // control do not fit side by side, the control drops under the words, and a control wider than the row shrinks
        // to it (the control's holder, below), its words wrapping or cut inside.
        'flex-wrap *:data-[slot=field-content]:basis-0 *:data-[slot=field-content]:min-w-30',
        'has-[[data-slot=field-error]]:items-baseline',
        // A control with no width of its own (a textarea's words would be its width, a slider has none) gets the text
        // field's width in the row (180 px up to the 340 px pane step, the words taking the rest, never under 180 px
        // themselves); dropped under the words it fills the row, and stacked at or below 640 px too.
        'has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-content]:min-w-45',
        'has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-control]:grow',
        'has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-control]:basis-0',
        'has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-control]:min-w-45',
        // The pane-step cap holds only while the control sits beside the words, so a dropped textarea fills its row.
        // The row wraps below 372 px of content width (`--spacing(93)`: the words' 180 + the 12 px gap + the control's
        // 180), and there the cap lifts to the row: under 372 px the second term is the shortfall times 10,000, wider
        // than any row; at 372 px or more it is nothing, and the pane step stands.
        'has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-control]:max-w-[max(var(--spacing-pane-md),(--spacing(93)-100%)*10000)]',
        // The holder sets a row's textarea's width, so the textarea's own cap (a form column's, the text input's) lifts.
        '**:data-[slot=textarea]:max-inline-full',
        'max-narrow:not-data-[stack=never]:has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-control]:max-w-none',
        // A field-shaped control that would size itself by its words — a combobox's field (its room for the chevron
        // and the clear button), a multi-select's field (its chips), a time picker's field, a date field (the date
        // picker's drawn trigger, filling its holder with its calendar and day at its start) — is the text field's 180
        // px beside the words, so the fields down a column of rows start on one edge; dropped under the words it stays
        // 180 px, as a text field does, and stacked it spans the row. A select keeps fitting its value; a switch, a
        // button and a segmented control hug.
        'has-[[data-slot=combobox-input],[data-slot=multi-select-list],[data-slot=time-picker],:where([data-slot=date-picker-trigger][data-shape=field])]:*:data-[slot=field-control]:w-45',
        'max-narrow:not-data-[stack=never]:has-[[data-slot=combobox-input],[data-slot=multi-select-list],[data-slot=time-picker],:where([data-slot=date-picker-trigger][data-shape=field])]:*:data-[slot=field-control]:w-auto',
        '**:data-[slot=date-picker-trigger]:data-[shape=field]:w-full',
      ].join(' '),
      // The label 8 px above its control. The column takes its container's width, whatever the control (a label over a
      // field is a form's column); the label and a short control (such as the 62.5 px time box) stay at its start. A
      // caller that sets fields side by side on one line (a From and a To time) gives each its own width (`w-fit`).
      vertical: 'w-full flex-col gap-2',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/**
 * The row stacked at every width (`stack="always"`): the narrow stacking's classes (above) without their `max-narrow:`
 * gate — a column, its parts stretched, 8 px apart, a select's and a text field's cap lifted to the row, a wide
 * control's holder uncapped, a field-shaped control's 180 px holder (a combobox, a multi-select, a date field, a time
 * picker) across the row.
 */
const FIELD_STACKED = [
  'data-[stack=always]:flex-col data-[stack=always]:items-stretch data-[stack=always]:gap-2',
  'data-[stack=always]:has-[[data-slot=field-error]]:items-stretch',
  'data-[stack=always]:**:data-[slot=select-trigger]:max-inline-full',
  'data-[stack=always]:**:data-[slot=text-input]:max-inline-full',
  'data-[stack=always]:has-[[data-slot=textarea],[data-slot=slider],[data-slot=calendar]]:*:data-[slot=field-control]:max-w-none',
  'data-[stack=always]:*:data-[slot=field-control]:w-auto',
].join(' ');

/**
 * The hairline: under a row that is not its list's last (`auto`), or under every row (`always`, a row a caller sets
 * apart). A stacked field draws none.
 */
const FIELD_HAIRLINE = {
  auto: [
    'not-last:after:absolute not-last:after:inset-x-4 not-last:after:bottom-0 not-last:after:z-raised',
    'not-last:after:h-hairline not-last:after:bg-hairline-subtle',
  ].join(' '),
  always: [
    'after:absolute after:inset-x-4 after:bottom-0 after:z-raised',
    'after:h-hairline after:bg-hairline-subtle',
  ].join(' '),
  never: '',
} as const;

/** The row's 13 px medium label in the page's text colour, or the stacked field's 12 px grey one. */
const fieldLabelVariants = cva('leading-auto', {
  variants: {
    orientation: {
      horizontal: 'self-start text-base font-medium text-accent-foreground wrap-break-word',
      vertical: 'text-sm font-book text-muted-foreground',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/** What the field hands its control: the id its label points at, the description's id, and `disabled`. */
export type FieldControlProps = { id: string; 'aria-describedby'?: string; disabled?: boolean };

/** The row's own element's props, `ref` included: a `div`, or with `as="li"` an `li` (a settings list's item). */
type FieldRootProps = Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** `li` makes the row an item of its list (a settings list's `ul`); a `div` by default. */
  as?: 'div' | 'li';
  /** The row's element: the `div`, or the `li` with `as="li"`. */
  ref?: Ref<HTMLDivElement | HTMLLIElement>;
};

/**
 * A form row that ties one control to its label, its description and its error line, as a settings row or a stacked
 * form field.
 * A control with its label and description: `orientation="horizontal"` (the default) a settings row — the words at the
 * start, the control at the end, a hairline under every row but the last of its list (`separator` draws it always,
 * `separator={false}` never) — or `orientation="vertical"` a small label over its control, a column as wide as its
 * caller (a form's column; give it `className="w-fit"` to set fields side by side on one line, a From and a To time).
 * `label` names the control
 * (a click on it reaches the control), `description` is announced with it, `disabled` dims the words and disables the
 * control, `id` is the control's, `as="li"` makes a row its list's item, `media` (a row's: an IconTile) is shown before
 * the words. At or below 640 px a row holding a field — a text field, a value, a select, an avatar, a date field, a
 * time picker, a segmented control — stacks its words over it (a text field, a select, a date field or a time picker
 * then across the row); beside its words a date field or a time picker is a text field's width;
 * `stack={false}` keeps it a row at every width (a compact
 * choice beside its words), `stack` stacks any row there (a connect row's button under its words), `stack="always"`
 * stacks a row at every width, inside its own padding and hairline. At any width a row's
 * words keep 120 px at least: a control too wide to sit beside them drops under them, never wider than the row. A
 * control as wide as its caller — a Textarea, a Slider, a Calendar — is given the text field's width beside the words.
 * Use `orientation="vertical"` for a form (a sign-in, a dialog's or a sheet's fields): it has no padding or hairline of
 * its own. Use `stack="always"` for a control that needs the row's width (a MultiSelect, a Textarea, a long Select) in
 * a list of settings rows: it keeps the row's inset and hairline, where a vertical field would sit on the card's edge.
 * The child is the control (one of the theme's components, wired by the field) or a function given the wiring to spread
 * on a nested control (a SelectTrigger), or to return a `FieldValue` and the control after it (an address and its edit
 * button). A row whose control is a link (a plan's upgrade link) takes no `disabled` from the wiring: a link has none,
 * so `disabled` there dims the words alone.
 * @compose
 * Field is one piece: `label` and `description` are its props, with no label or description part to import, and a bare
 * Field is a settings row (`orientation="horizontal"`); a form's label over its control is `orientation="vertical"`.
 * A row's control is one line tall: the row centres its words against it, so a tall control (a RadioGroup, a column of
 * checkboxes) leaves the label floating at the row's middle, far from the first option on a wide page. Put a choice of
 * a few short options in a Select in the row; put options that need their own words (a size and its price) in
 * `orientation="vertical"` (the label over the group, the group named by `aria-label`), or under a heading of their
 * own. A vertical field has no inside of its own: in a list of rows give the row `stack="always"` instead; a group
 * that is no Field (a ChoiceGroup) is held in an `li` with `p-4 max-narrow:px-2.5`.
 */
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
  children,
  ref,
  ...props
}: FieldRootProps &
  VariantProps<typeof fieldVariants> & {
    /** The control's name, shown over or before it; a click on it reaches the control. */
    label: ReactNode;
    /** A grey line under the label, read out with the control; none by default. */
    description?: ReactNode;
    /**
     * The hairline under the row: `true` draws it always, `false` never; left out, it is drawn under every row
     * but not under the last of its siblings. A vertical field draws none, whatever it says.
     */
    separator?: boolean | undefined;
    /** Dims the words to half and disables the control the field wires (a link takes no `disabled`); off by default. */
    disabled?: boolean | undefined;
    /** What the row shows before its words — the theme's `IconTile` marking the row's subject. */
    media?: ReactNode;
    /**
     * Whether the row stacks its words above its control: `"always"` at every width (a MultiSelect, a Textarea or a
     * long Select in a settings list); `true` at or below 640 px; `false` never. Left out, a row holding a field stacks at or below 640 px
     * and any other stays a row.
     */
    stack?: boolean | 'always';
    /** The control (a Switch, TextInput, Select, Textarea or Slider) or a function given its wiring. */
    children: ReactElement<Partial<FieldControlProps>> | ((control: FieldControlProps) => ReactNode);
  }) {
  // An `li` takes every prop a `div` does; the handlers' and the ref's element is typed the div's, and is the `li` there.
  const Root = as as 'div';
  const own = useId();
  const resolved = orientation ?? 'horizontal';
  const line = resolved === 'vertical' || separator === false ? 'never' : separator ? 'always' : 'auto';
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
      data-disabled={disabled ? '' : undefined}
      data-stack={stack === false ? 'never' : stack === 'always' ? 'always' : stack ? 'narrow' : undefined}
      className={cn(
        fieldVariants({ orientation: resolved }),
        // A row its caller stacks (`stack`), whatever it holds: on a phone a column, its parts stretched, a button at
        // the start of its holder.
        stack === true && 'max-narrow:data-[stack=narrow]:flex-col max-narrow:data-[stack=narrow]:items-stretch',
        stack === 'always' && FIELD_STACKED,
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
          'flex flex-col flex-wrap min-w-0 gap-1 group-data-[disabled]/field:opacity-disabled',
          // A row's words take the room its control leaves. A stacked field's label never grows: stretched to a taller
          // neighbour in a row (a two-column form), its block would grow and push a short control to the field's foot;
          // the control stays 8 px under its label, with the room left under it.
          resolved === 'horizontal' && 'grow',
          // A description holding a link (the plan-locked row) stands 2 px under the label.
          'has-[>[data-slot=field-description]_[data-slot=link]]:gap-0.5',
          // So do the words of a row whose control is a link, or whose description holds an inline link or nothing.
          'group-has-[>[data-slot=field-control]>[data-slot=link]]/field:gap-0.5',
          // And with no description they keep its empty line, 2 px under the label: the words 17.5 px tall, the label
          // at their top, 1 px above the row's middle.
          'group-has-[>[data-slot=field-control]>[data-slot=link]]/field:not-has-[>[data-slot=field-description]]:after:block',
        )}
      >
        <label data-slot="field-label" htmlFor={wired.id} className={fieldLabelVariants({ orientation: resolved })}>
          {label}
        </label>
        {description && (
          <p
            data-slot="field-description"
            id={descriptionId}
            className="text-sm leading-3.5 font-book text-muted-foreground"
          >
            {description}
          </p>
        )}
      </div>
      <div
        data-slot="field-control"
        className={cn(
          // Never wider than its row: a control too wide for it shrinks to it once on a line of its own.
          'flex min-w-0 max-w-full has-[[role=switch]]:pe-1.5',
          // A text button at the row's end reaches 6 px past its padding, enabled or disabled (the row's state never
          // moves it); a button led by a mark or an icon stands at the padding, as a link does; a value stands 12 px
          // before its control, the two centred against each other. The holder reaches out, never the button: a button
          // pulled out by its own margin is wider than the holder its width makes, and a button no wider than its
          // holder would then cut its words by 6 px.
          'has-[>[data-slot=button]:not([data-leading])]:-me-1.5',
          // A locked row's upgrade link stays live (a tab stop), dimmed by its row to 0.6, its box at full opacity.
          'group-data-[disabled]/field:*:data-[slot=link]:opacity-disabled-soft',
          'has-[>[data-slot=field-value]]:gap-3 has-[>[data-slot=field-value]]:items-center',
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
 * The row's current value, shown before its control (an address before its edit button): 13 px at weight 450 in the
 * label's text colour. A child of the field's render function, beside the control.
 * @compose
 * A value with its edit button: `<Field label="Email">{(control) => (<><FieldValue>sam@example.com</FieldValue>
 * <IconButton … {...control}>…</IconButton></>)}</Field>`. A value alone (a read-only fact) takes the control's id:
 * `<FieldValue id={control.id}>`.
 */
export function FieldValue({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="field-value"
      className={cn('text-base leading-auto font-book text-accent-foreground', className)}
      {...props}
    />
  );
}

/** The props `FieldValue` takes, by name. */
export type FieldValueProps = ComponentProps<typeof FieldValue>;
