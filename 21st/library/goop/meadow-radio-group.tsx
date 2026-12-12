'use client';

import { cva } from 'class-variance-authority';
import {
  type ComponentProps,
  createContext,
  type Ref,
  type RefCallback,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

const radioGroupVariants = cva('group/radio-group flex w-full gap-1.5 text-base leading-4', {
  variants: {
    orientation: {
      vertical: 'flex-col',
      horizontal: 'flex-row flex-wrap *:grow',
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

const RADIO = [
  // the circle: the native input drawn as a 20 px ring with a 2 px light grey edge, clear inside, its dot centred in it
  'peer appearance-none m-0 inline-flex items-center justify-center shrink-0 size-5 rounded-full border-2 border-icon',
  'bg-transparent cursor-pointer disabled:cursor-not-allowed',
  // chosen (the `data-state` the option writes itself): the edge and the inside fill with the accent blue, the token
  // a checked checkbox fills with (the owner, 2 Dec)
  'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
  // the 8 px dot (the circle's `::after`, a flex item centred in it) in the accent's ink, the checked checkbox's tick
  // colour, always drawn, scaled to nothing until its option is chosen
  'after:size-2 after:rounded-full after:bg-primary-foreground',
  'after:scale-0 data-[state=checked]:after:scale-100',
  'transition-colors duration-slow ease-standard',
  'after:transition-transform after:duration-slow after:ease-standard',
  'motion-reduce:transition-none motion-reduce:after:transition-none',
  // while its group is marked invalid (`aria-invalid`) the circle's edge takes the danger colour at its own 2 px, empty
  // or chosen (a chosen one keeps its fill and dot inside it); none when disabled
  'group-aria-invalid/radio-group:enabled:border-destructive',
].join(' ');

/**
 * Inside a row the circle draws no outline of its own: its keyboard focus rings the WHOLE ROW, drawn by the circle
 * itself as its `::before` laid over the row (the row is the positioned box it sits in) — Meadow's 2 px ring just
 * inside the row's 8 px corners, so nothing round the row can cut it. The circle draws it, not the row, because the
 * focus is the circle's: a ring the row drew on a descendant's focus would hang on `:has()`, which a focus held from
 * outside the row never reaches. It takes no press: the row's own words and fill stay the target.
 */
const RADIO_IN_ROW = [
  'outline-none',
  'before:pointer-events-none before:absolute before:inset-0 before:rounded-lg',
  'focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-ring',
].join(' ');
/**
 * A circle with no row of its own draws Meadow's 2 px ring a step off itself on a keyboard focus, dims itself when
 * disabled (Meadow's disabled controls fade to half: the theme has no disabled opacity token), and on a touch screen
 * keeps its 20 px under a square tap area of the touch size centred on it (lib/touch-kit.ts; its `::before`, placed
 * against the circle, so the circle is positioned there). In a row the row is the larger target.
 */
const RADIO_ALONE = [
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
  'disabled:opacity-50',
  'touch:relative',
  TOUCH_HIT,
].join(' ');

const LABEL = [
  // the option's row: the circle at the start, the words 10 px after it, 12 px in on every side, 44 px high at least
  // (its words may wrap in a narrow column), 8 px corners
  'relative flex items-center gap-2.5 min-h-control-touch p-3 rounded-lg cursor-pointer select-none',
  'text-lg leading-5 font-medium text-foreground',
  // the light grey fill, the stronger grey once chosen; the pointer over an enabled row takes the stronger grey too
  // (the theme's filled-control hover: the accent fill's next step, as the small icon button's)
  'bg-accent has-data-[state=checked]:bg-accent-strong has-enabled:hover:bg-accent-strong',
  'transition-colors duration-slow ease-standard motion-reduce:transition-none',
  'has-focus-visible:scale-102 has-focus-visible:bg-accent-strong',
  // a row whose option is disabled dims once, circle and words together, and keeps no hand
  'has-disabled:opacity-50 has-disabled:cursor-not-allowed',
].join(' ');

/**
 * The option's description: a box pushed to the row's end holding its words. The box takes only the room the option's
 * words leave (`basis-0 grow`), never more than its own words' width (`max-w-max`, the rest going to its start margin),
 * so in a narrow column it wraps and the option's words never do.
 */
const DESCRIPTION = 'flex ms-auto grow basis-0 max-w-max';
const DESCRIPTION_TEXT = 'text-sm leading-4 font-medium text-muted-foreground select-text';

const CONTENT = 'flex flex-col';
const DESCRIPTION_STACKED = 'flex mt-0.5 mb-1';
const DESCRIPTION_STACKED_TEXT = 'text-sm leading-4 font-regular text-muted-foreground select-text';
/**
 * The row's picture: a 36 px box pushed to the row's end (the row then stands 60 px), the picture in it filling it; at
 * least the row's 10 px gap from the words.
 */
const MEDIA = 'flex ms-auto size-9 shrink-0 *:size-full';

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
/** Whether a description sits in a RadioGroupContent column, under the option's words. */
const RadioGroupContentContext = createContext(false);

/** Hands a node to a caller's ref, a callback or an object, and returns the callback's cleanup where it gives one. */
function setRef<T>(ref: Ref<T> | undefined, node: T | null): ReturnType<RefCallback<T>> | undefined {
  if (typeof ref === 'function') return ref(node);
  if (ref) ref.current = node;
  return undefined;
}

/** A group's own props beside the `div`'s. */
export interface RadioGroupProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** The chosen option's value, for a group its caller holds (with `onValueChange`). */
  value?: string;
  /** The option chosen at first render, for a group that holds its own choice. */
  defaultValue?: string;
  /** Called with the option's value whenever a person chooses one. */
  onValueChange?: (value: string) => void;
  /** The native group's name, sent with the form; a name of its own when left out, so two groups never share one. */
  name?: string;
  /** Every option off: none takes the focus, a click or a key. */
  disabled?: boolean;
  /** A form with this group cannot be sent until an option is chosen. */
  required?: boolean;
  /** The options as a column (`vertical`, the default) or rows side by side that wrap (`horizontal`). */
  orientation?: 'vertical' | 'horizontal';
}

/**
 * A named group of options of which exactly one is chosen, each option a whole row a press anywhere on chooses.
 * Name it (`aria-label`, or `aria-labelledby` pointing at a heading) and hold one `RadioGroupLabel` per option, each
 * wrapping its `RadioGroupItem`, its words and, where it helps, a `RadioGroupDescription`. Drive it uncontrolled
 * (`defaultValue`) or controlled (`value` with `onValueChange`); `name` and `required` take part in the form, and an
 * uncontrolled group goes back to its `defaultValue` when its form is reset. Marked `aria-invalid`, every option's
 * edge takes the danger colour.
 * Keys are the platform's: Tab reaches the chosen option (the first when none is), the arrows move the choice and wrap,
 * Space chooses the focused option.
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
  // A `label` pointing at the group's id names no `div`, so the group is named by that label (`aria-labelledby`, the
  // label given an id of its own where it has none), unless the caller named it already.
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
  /** The value the group reports, and sends with the form, when this option is chosen. */
  value: string;
}

/**
 * One option's radio, inside a RadioGroupLabel with its words; value is what the group reports.
 *
 * A native radio drawn as the 20 px circle itself. Put it first inside a `RadioGroupLabel`, whose words name it. Its
 * state is said in the `data-state` it writes (`checked` / `unchecked`), which its look and its row's are styled on.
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
      className={cn(RADIO, inRow ? RADIO_IN_ROW : RADIO_ALONE, className)}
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
 * One option's row; put its RadioGroupItem in it first, then the option's words, then an optional
 * RadioGroupDescription.
 *
 * A `label` wrapping its `RadioGroupItem` and its words, which name the option and choose it on a press anywhere on
 * the row. The row is 44 px high, filled light grey, the stronger grey once chosen; it dims when its option is
 * disabled. Its words wrap in a narrow column and the row grows with them.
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

/**
 * An option's short description: small muted words. Last in its RadioGroupLabel, it is pushed to the row's end; inside
 * a RadioGroupContent, it stands under the option's words.
 *
 * It is part of the row's words, so a screen reader reads it with the option's name.
 */
export function RadioGroupDescription({ className, children, ...props }: ComponentProps<'span'>) {
  const stacked = useContext(RadioGroupContentContext);
  if (stacked)
    return (
      <span data-slot="radio-group-description" className={cn(DESCRIPTION_STACKED, className)} {...props}>
        <span data-slot="radio-group-description-text" className={DESCRIPTION_STACKED_TEXT}>
          {children}
        </span>
      </span>
    );
  return (
    <span data-slot="radio-group-description" className={cn(DESCRIPTION, className)} {...props}>
      <span data-slot="radio-group-description-text" className={DESCRIPTION_TEXT}>
        {children}
      </span>
    </span>
  );
}

/**
 * A stacked option's words: the option's name with, under it, an optional RadioGroupDescription; put it straight after
 * the RadioGroupItem in its RadioGroupLabel, in place of bare words.
 *
 * The row grows to hold the two lines (66 px with a description, 44 px without), and its circle stays centred on it.
 */
export function RadioGroupContent({ className, children, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="radio-group-content" className={cn(CONTENT, className)} {...props}>
      <RadioGroupContentContext.Provider value={true}>{children}</RadioGroupContentContext.Provider>
    </span>
  );
}

/** The props `RadioGroupContent` takes, by name. */
export type RadioGroupContentProps = ComponentProps<typeof RadioGroupContent>;

/**
 * An option's picture, last in its RadioGroupLabel: a 36 px box at the row's end that the picture inside it fills (an
 * `img` with an empty `alt` where the option's words already name it).
 *
 * The row stands 60 px to hold it; a press on the picture chooses the option, as anywhere on the row.
 */
export function RadioGroupMedia({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="radio-group-media" className={cn(MEDIA, className)} {...props} />;
}

/** The props `RadioGroupMedia` takes, by name. */
export type RadioGroupMediaProps = ComponentProps<typeof RadioGroupMedia>;
