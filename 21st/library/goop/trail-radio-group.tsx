'use client';

// RadioGroup: one choice of a few — a named group in which exactly one option is chosen — built on the platform's own
// radio inputs, so the group is one tab stop, the arrow keys move the choice and wrap, Space chooses, a disabled option
// is skipped and the chosen value goes with its form, all as the browser does it: no key handler here. It is drawn in
// the classes the theme's checkbox uses for its box, made round as the switch is: the 14 px box with its grey hairline
// edge, the primary fill when chosen and a dot in the fill's own ink, the theme's disabled opacity once when disabled
// and its focus outline on a keyboard focus. No hover edge: the theme has no edge token stronger than the box's own
// for the pointer, so the option keeps its edge there.
import { cva } from 'class-variance-authority';
import {
  type ComponentProps,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { CHARACTER } from '@/lib/goop/trail/character';
import { INVALID } from '@/lib/goop/trail/invalid';
import { TOUCH_BOX, TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { setRef } from '@/lib/goop/trail/set-ref';
import { cn } from '@/lib/goop/trail/utils';

/**
 * The group's options as a column (the default) on the theme's gap, or as a row that wraps, the group as wide as its
 * caller: a column's rows stretch across it, so a row's whole width chooses its option. A row keeps its options twice the
 * theme's gap apart (its wrapped lines the theme's gap), wider than the gap between a box and its own words, so each
 * option's words read as its own box's. In a row each option starts from its narrowest (its longest word) and grows to
 * no more than its words' own width (`basis-0 grow max-w-max`): options that fit keep their own widths, packed at the
 * start, and options whose words are longer than their share of the row (a plan and its line) share the row and wrap
 * their words, rather than each taking a line of its own and stacking as a column.
 */
const radioGroupVariants = cva('group/radio-group flex w-full', {
  variants: {
    orientation: {
      vertical: ['flex-col', CHARACTER.gap],
      horizontal: 'flex-row flex-wrap gap-x-4 gap-y-2 *:max-w-max *:grow *:basis-0',
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

const RADIO = [
  // the box: the native input drawn as the checkbox's 14 px box with its 1 px grey edge, made round
  'appearance-none m-0 inline-flex shrink-0 relative size-3.5 rounded-full border border-border-strong align-middle',
  // beside its words: the box sits on the first line of a label in the body step, however many lines the words take
  'mt-0.5',
  // chosen: the primary fill and edge, and the 6 px dot (the box's `::after`, centred by its auto margins) in the
  // fill's own ink
  'checked:bg-primary checked:border-primary',
  'after:absolute after:inset-0 after:m-auto after:size-1.5 after:rounded-full after:bg-primary-foreground',
  // the dot is always drawn, half its size and see-through until its option is chosen, so it scales in with its
  // opacity over the base time and out over the fast one, on the theme's ease-out;
  // under reduced motion it comes and goes at once
  'after:scale-50 after:opacity-0 checked:after:scale-100 checked:after:opacity-100',
  'after:transition after:duration-fast after:ease-enter checked:after:duration-base motion-reduce:after:transition-none',
  // a keyboard focus: the theme's focus outline (CHARACTER.focus), one step off the box
  CHARACTER.focus,
  'focus-visible:outline-offset-1',
  // while its group is marked invalid (`aria-invalid`, as a FieldInvalid marks it) the circle's edge takes the danger
  // colour at its own 1 px, empty or chosen (a chosen one keeps its fill and dot inside it), none when disabled; the
  // focus outline already stands a step outside it.
  INVALID.option,
  // On a touch screen the circle keeps its 14 px under a square tap area of the touch size centred on it
  // (lib/touch-kit.ts): an option with no row of its own is pressed there; in a row the row is the larger target.
  TOUCH_HIT,
].join(' ');

/**
 * Disabled, dimmed ONCE, as the theme's checkbox dims its box: the theme's disabled opacity on the `data-disabled` the
 * option writes itself. Inside a row the row dims (box and words together) and the box adds nothing; a box with no row
 * of its own dims itself.
 */
const RADIO_ALONE_DISABLED = 'data-[disabled]:opacity-disabled';

const LABEL = [
  // the option's row: the box at the start, the words after it on the theme's gap, wrapping under themselves
  'flex items-start',
  CHARACTER.gap,
  'text-base text-secondary-foreground',
  // a row whose option is disabled dims, box and words once together, as the checkbox's box dims
  'has-disabled:opacity-disabled',
  // On a touch screen the row itself is the touch size high at least (lib/touch-kit.ts), 12 px above and below its
  // first line, so the circle and the words keep their place on that line; the rows keep their 8 px apart.
  TOUCH_BOX,
  'touch:py-3',
].join(' ');

/** What a group hands its options: the native name, the chosen value, and how to choose. */
interface RadioGroupState {
  name: string;
  value: string | undefined;
  choose: (value: string) => void;
  disabled: boolean;
  required: boolean;
}

const RadioGroupContext = createContext<RadioGroupState | null>(null);
/** Whether an option sits in a row that dims for it. */
const RadioGroupRowContext = createContext(false);

/** A group's own props beside the `div`'s. */
export interface RadioGroupProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** The chosen option's value, for a group its caller holds (with `onValueChange`). */
  value?: string;
  /** The option chosen at first render, for a group that holds its own choice. */
  defaultValue?: string;
  /** Called with the option's value whenever a person chooses one. */
  onValueChange?: (value: string) => void;
  /** The group's name, sent with the form; its own when left out. */
  name?: string;
  /** Every option off: none takes the focus, a click or a key. */
  disabled?: boolean;
  /** A form with this group cannot be sent until an option is chosen. */
  required?: boolean;
  /** The options as a column or a row that wraps. */
  orientation?: 'vertical' | 'horizontal';
}

/**
 * A named group of options of which exactly one is chosen; for a few short options that apply at once use
 * SegmentedControl.
 * A named group of options, exactly one chosen, each option's edge in the danger colour while marked aria-invalid. A
 * FieldInvalid marks it so. Name it (`aria-label`, `aria-labelledby` pointing at a heading, or a `Field` round it, whose
 * label names it) and hold one `RadioGroupLabel` per option, each wrapping its `RadioGroupItem` and its words. Drive it
 * uncontrolled (`defaultValue`) or controlled (`value` with `onValueChange`); `name` and `required` take part in the form,
 * and an uncontrolled group goes back to its `defaultValue` when its form is reset.
 * Keys are the platform's: Tab reaches the chosen option (the first when none is), the arrows move the choice and wrap,
 * Space chooses the focused option.
 * @compose
 * In a form, give the group a `Field orientation="vertical"` or a heading of its own, never a settings row.
 */
export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  name,
  disabled = false,
  required = false,
  orientation = 'vertical',
  className,
  children,
  ref,
  ...props
}: RadioGroupProps) {
  const own = useId();
  const [held, setHeld] = useState(defaultValue);
  // A form's reset fires no `change` on the radios, so an uncontrolled group listens for it and goes back to the choice
  // of its first render — the one the platform's radios return to — once the reset has settled (the event fires before
  // the platform puts the inputs back). The caller's own `ref` still reaches the group: merged with the one read here.
  const root = useRef<HTMLDivElement | null>(null);
  const initial = useRef(defaultValue);
  const controlled = value !== undefined;
  const merged = useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node;
      const theirs = setRef(ref, node);
      return () => {
        root.current = null;
        if (typeof theirs === 'function') theirs();
        else setRef(ref, null);
      };
    },
    [ref],
  );
  useEffect(() => {
    if (controlled) return;
    const form = root.current?.closest('form');
    if (!form) return;
    const reset = () => queueMicrotask(() => setHeld(initial.current));
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [controlled]);
  // A `Field` names its control with a `label` pointing at the control's id; a label names no `div`, so the group is
  // named by that label (`aria-labelledby`, the label given an id of its own where it has none), unless the caller
  // named it already.
  const id = props.id;
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || named || !id) return;
    const label = [...element.ownerDocument.querySelectorAll('label')].find((each) => each.htmlFor === id);
    if (!label) return;
    if (!label.id) label.id = `${id}-label`;
    element.setAttribute('aria-labelledby', label.id);
    return () => element.removeAttribute('aria-labelledby');
  }, [id, named]);
  const choose = (next: string) => {
    if (value === undefined) setHeld(next);
    onValueChange?.(next);
  };
  const state: RadioGroupState = {
    name: name ?? own,
    value: value ?? held,
    choose,
    disabled,
    required,
  };
  return (
    <RadioGroupContext.Provider value={state}>
      <div
        role="radiogroup"
        data-slot="radio-group"
        data-orientation={orientation}
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        aria-required={required || undefined}
        className={cn(radioGroupVariants({ orientation }), className)}
        ref={merged}
        {...props}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
}

/** An option's own props beside the input's: the group sets its type, name and checked state. */
export interface RadioGroupItemProps
  extends Omit<ComponentProps<'input'>, 'type' | 'name' | 'checked' | 'defaultChecked'> {
  /** The value the group reports and sends when this option is chosen. */
  value: string;
}

/**
 * One option's radio, inside a RadioGroupLabel with its words; value is what the group reports.
 *
 * A native radio drawn as the round box itself. Put it inside a `RadioGroupLabel` with its words, which
 * name it. Its state is styled on the platform's `:checked` and said in `data-state` (`checked` / `unchecked`).
 */
export function RadioGroupItem({ value, disabled, className, onChange, ...props }: RadioGroupItemProps) {
  const group = useContext(RadioGroupContext);
  const inRow = useContext(RadioGroupRowContext);
  // Outside a group the option is a plain radio: it mirrors its own choice for `data-state`.
  const [alone, setAlone] = useState(false);
  const on = group ? group.value === value : alone;
  const off = Boolean(disabled) || Boolean(group?.disabled);
  return (
    <input
      type="radio"
      data-slot="radio-group-item"
      data-state={on ? 'checked' : 'unchecked'}
      data-disabled={off ? '' : undefined}
      value={value}
      disabled={off}
      className={cn(RADIO, !inRow && RADIO_ALONE_DISABLED, className)}
      {...(group ? { name: group.name, checked: on, required: group.required } : {})}
      onChange={(event) => {
        if (group) group.choose(value);
        else setAlone(event.currentTarget.checked);
        onChange?.(event);
      }}
      {...props}
    />
  );
}

/**
 * One option's clickable row; put its RadioGroupItem in it first, then the option's words.
 *
 * A `label` wrapping its `RadioGroupItem` and its words, which name the option and choose it on a
 * click. The words wrap under themselves, never under the box; the row dims when its option is disabled. On a phone it
 * takes a press 4 px above and below it, half the gap between rows, drawn by nothing.
 */
export function RadioGroupLabel({ className, children, ...props }: ComponentProps<'label'>) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the label wraps its own RadioGroupItem, a native input
    <label data-slot="radio-group-label" className={cn(LABEL, className)} {...props}>
      <RadioGroupRowContext.Provider value={true}>{children}</RadioGroupRowContext.Provider>
    </label>
  );
}

/** The props `RadioGroupLabel` takes, by name. */
export type RadioGroupLabelProps = ComponentProps<typeof RadioGroupLabel>;
