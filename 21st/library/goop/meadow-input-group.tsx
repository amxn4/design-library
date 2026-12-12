'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  type ChangeEvent,
  type ComponentProps,
  createContext,
  Fragment,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import '@/lib/goop/meadow/focus-modality';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';
import { Button, ButtonIcon } from '@/components/ui/goop/meadow/button';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';
import type { TextInputType } from '@/components/ui/goop/meadow/text-input';

const INPUT_GROUP = 'group/input-group relative isolate flex w-full min-w-0 text-base leading-4';

/**
 * The field: the accent fill, 44 px high, 8 px corners, 12 px each side of 14 px words on a 20 px line in the text
 * colour, the placeholder in the quiet grey. Beside a start action its words start 36 px in, beside an end action they
 * stop 44 px short of the end (a holder with nothing in it, such as an end whose clear button hides, takes no room).
 */
const INPUT_GROUP_INPUT = [
  'block w-full min-w-0 appearance-none ps-3 pe-3 rounded-lg bg-accent text-foreground',
  'text-lg leading-5 font-normal placeholder:text-icon select-text',
  'group-has-[>[data-slot=input-group-addon][data-side=start]>*]/input-group:ps-9',
  'group-has-[>[data-slot=input-group-addon][data-side=end]>*]/input-group:pe-11',
  // The fill steps to the stronger accent under the pointer, on the theme's overlay timing.
  'hover:not-disabled:bg-accent-strong',
  // In dark, on a table's row each fill takes the next step up: the boxed row turns the accent grey (#2e2e2e) under the
  // pointer, where the field at rest would vanish (the owner, 2 Dec), so at rest it is the stronger accent (#3a3a3a, the
  // number input's) and under the pointer the secondary grey (#454545).
  'dark:in-data-[slot=table-row]:bg-accent-strong dark:in-data-[slot=table-row]:hover:not-disabled:bg-secondary',
  'transition-[background-color,box-shadow] motion-overlay',
  'outline-none focus-keyboard:outline-solid focus-keyboard:outline-2 focus-keyboard:outline-offset-2',
  'focus-keyboard:outline-ring',
  // Invalid: a one-pixel inside edge in the danger colour; disabled: the field fades to half.
  'aria-invalid:not-disabled:inset-ring aria-invalid:not-disabled:inset-ring-destructive',
  'disabled:opacity-50',
].join(' ');

export type InputGroupSize = 'sm' | 'md' | 'lg';

/** The field's height by the group's size, its words centred: 8 px over and under them at sm, 12 px at md and lg. */
const INPUT_GROUP_INPUT_SIZE: Readonly<Record<InputGroupSize, string>> = {
  sm: 'h-9 py-2',
  md: 'h-control-xl py-3',
  lg: 'h-control-xl py-3',
};

/**
 * A holder as tall as the field over one of its ends, its one action centred: 40 px wide at the start, 44 px at the end.
 * A press elsewhere in it reaches the field. It stands one layer over the field (`z-1`), so a faded field (disabled, at
 * half opacity, which paints in the positioned layer in the code's order) never covers a start action written before
 * it.
 */
export const inputGroupAddonVariants = cva(
  'pointer-events-none absolute inset-y-0 z-1 flex items-center justify-center',
  {
    variants: { side: { start: 'start-0 w-10', end: 'end-0 w-11' } },
    defaultVariants: { side: 'start' },
  },
);

/**
 * The joined action, written over the theme's 20 px quiet IconButton (its `xs`, which keeps the icon grey and takes the
 * firmer grey under the pointer, its keyboard ring the quiet 2 px one round 6 px corners, and the disabled fade): no
 * wash in any state, under the pointer a 5 % growth, pressed a shrink to 90 %. On a touch screen a 44 px square takes
 * the tap, the box unmoved.
 */
const INPUT_GROUP_ICON_BUTTON = [
  'pointer-events-auto rounded-md transition-[color,scale]',
  'not-disabled:hover:bg-transparent not-disabled:active:bg-transparent data-[state=open]:bg-transparent aria-pressed:bg-transparent',
  'not-disabled:hover:scale-105 not-disabled:active:scale-90',
  TOUCH_HIT,
].join(' ');

const ICON_BOX = { w: 20, h: 20 } as const;
const ICON_INK = { x: 2, y: 2, w: 16, h: 16 } as const;

/** What the row hands its parts: the field, whether it holds words, and the wiring a Field gives the row. */
interface GroupState {
  size: InputGroupSize;
  field: RefObject<HTMLInputElement | null>;
  filled: boolean;
  setFilled: (filled: boolean) => void;
  insets: Insets;
  setInset: (side: AddonSide, width: number | undefined) => void;
  wiring: {
    id?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: ComponentProps<'input'>['aria-invalid'];
    disabled?: boolean;
  };
}

const GroupContext = createContext<GroupState | null>(null);

/** A holder's side. */
type AddonSide = 'start' | 'end';
/** The room the field's words leave for a holder as wide as what it holds, px, by side. */
type Insets = Partial<Record<AddonSide, number>>;

/** What an InputGroup takes. */
export type InputGroupProps = Omit<ComponentProps<'div'>, 'aria-invalid'> & {
  /** The field's id, handed to the InputGroupInput (a Field's label points at it). */
  id?: string | undefined;
  /** What describes the field, handed to the InputGroupInput (a Field's description). */
  'aria-describedby'?: string | undefined;
  /** Marks the field invalid: its inside edge turns the danger colour. */
  'aria-invalid'?: ComponentProps<'input'>['aria-invalid'] | undefined;
  /** Disables the field and every button in the group; they fade to half. */
  disabled?: boolean | undefined;
  /** The field's height: `sm` 36 px, `md` 44 px (the default) or `lg`, the same 44 px. */
  size?: InputGroupSize | undefined;
};

/**
 * A text field with an action joined to it inside its fill: a picker at its start, a clear button at its end. Put one
 * `InputGroupInput` in it and an `InputGroupAddon` (`side="start"` or `"end"`) for each action, holding an
 * `InputGroupIconButton` (named by its `aria-label`) or, at the end, an `InputGroupClear`. The field is 44 px high on
 * the accent fill, as wide as its caller; its words make room for each action. Enter or Space presses an action; the
 * clear button shows only while the field holds words, empties it and gives the focus back. The id, description,
 * `aria-invalid` and `disabled` given to the group reach the field, and `disabled` every button too. `className`
 * places the row (width, margin), never restyles it; the field's own props go on InputGroupInput. `size` sets the
 * field's height: `sm` 36 px, `md` (the default) and `lg` 44 px.
 */
export function InputGroup({
  className,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  disabled,
  size = 'md',
  children,
  ...props
}: InputGroupProps) {
  const resolved = size;
  const field = useRef<HTMLInputElement | null>(null);
  const [filled, setFilled] = useState(false);
  const [insets, setInsets] = useState<Insets>({});
  const setInset = useCallbackRef((side: AddonSide, width: number | undefined) =>
    setInsets((last) => (last[side] === width ? last : { ...last, [side]: width })),
  );
  const wiring = {
    ...(id !== undefined ? { id } : {}),
    ...(describedBy !== undefined ? { 'aria-describedby': describedBy } : {}),
    ...(invalid !== undefined ? { 'aria-invalid': invalid } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
  };
  return (
    <GroupContext.Provider value={{ size: resolved, field, filled, setFilled, insets, setInset, wiring }}>
      <div
        data-slot="input-group"
        data-size={resolved}
        data-disabled={disabled ? '' : undefined}
        className={cn(INPUT_GROUP, className)}
        {...props}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
}

/** The caller's ref and the group's own, both set to the field. */
function bothRefs(own: RefObject<HTMLInputElement | null> | undefined, theirs: Ref<HTMLInputElement> | undefined) {
  return (node: HTMLInputElement | null) => {
    if (own) own.current = node;
    if (typeof theirs === 'function') theirs(node);
    else if (theirs) theirs.current = node;
  };
}

/** The kinds of words the field takes: the text input's. */
export type InputGroupInputType = TextInputType;

/**
 * The field inside the group: drive it like any input (`value` / `defaultValue`, `onChange`, `placeholder`); name it
 * with a label pointing at it or an `aria-label`. Its own props win over what the group hands it.
 */
export function InputGroupInput({
  className,
  type,
  ref,
  onChange,
  value,
  defaultValue,
  style,
  ...props
}: Omit<ComponentProps<'input'>, 'size' | 'type'> & {
  /** The input's own `type`; left out, `text`. */
  type?: InputGroupInputType;
}) {
  const group = use(GroupContext);
  const setFilled = group?.setFilled;
  const words = value !== undefined ? String(value) : undefined;
  // The group learns whether the field holds words: a controlled value as it is given, else what is typed.
  const [seen, setSeen] = useState<string | undefined>(undefined);
  const holdsWords = words !== undefined ? words !== '' : String(seen ?? defaultValue ?? '') !== '';
  useLayoutEffect(() => {
    setFilled?.(holdsWords);
  }, [holdsWords, setFilled]);
  return (
    <input
      type={type ?? 'text'}
      data-slot="input-group-input"
      {...group?.wiring}
      ref={bothRefs(group?.field, ref)}
      className={cn(INPUT_GROUP_INPUT, INPUT_GROUP_INPUT_SIZE[group?.size ?? 'md'], className)}
      value={value}
      defaultValue={defaultValue}
      style={insetStyle(group?.insets, style)}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        setSeen(event.target.value);
        onChange?.(event);
      }}
      {...props}
    />
  );
}

/** What an InputGroupAddon takes. */
export type InputGroupAddonProps = ComponentProps<'div'> & VariantProps<typeof inputGroupAddonVariants>;

/**
 * A holder for one action at the start or the end of the field (`side`), laid over the field's fill and as tall as
 * it; the field's words make room for it. A press on the holder outside its action reaches the field.
 */
export function InputGroupAddon({ className, side, ref, ...props }: InputGroupAddonProps) {
  const resolved = side ?? 'start';
  const group = use(GroupContext);
  const setInset = group?.setInset;
  const holder = useRef<HTMLDivElement | null>(null);
  // A holder with a text or a button in it reports its width, so the field's words make room for exactly it; any
  // other holder keeps its fixed width and the field's own room. Read before the first paint.
  useLayoutEffect(() => {
    const element = holder.current;
    if (!element || !setInset) return;
    const read = () => {
      const sized = element.querySelector(
        ':scope > [data-slot=input-group-text], :scope > [data-slot=input-group-button]',
      );
      const width = sized ? Math.ceil(element.getBoundingClientRect().width) : 0;
      setInset(resolved, width > 0 ? width : undefined);
    };
    read();
    if (typeof ResizeObserver === 'undefined') return () => setInset(resolved, undefined);
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => {
      observer.disconnect();
      setInset(resolved, undefined);
    };
    // the observer reads every later change of the holder's width (its words, a result shown, a font that loads)
  }, [resolved, setInset]);
  return (
    <div
      ref={(element) => {
        holder.current = element;
        if (typeof ref === 'function') ref(element);
        else if (ref) ref.current = element;
      }}
      data-slot="input-group-addon"
      data-side={resolved}
      className={cn(inputGroupAddonVariants({ side: resolved }), ADDON_SIZED[resolved], className)}
      {...props}
    />
  );
}

/**
 * A holder with a text or a button in it is as wide as what it holds: 12 px from the field's edge to a text (the
 * words' own inset), 8 px to a button (centring its 28 px on the 44 px field), 4 px between it and the words, 4 px
 * between a text and a button side by side.
 */
const ADDON_SIZED: Readonly<Record<AddonSide, string>> = {
  start: [
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:w-auto',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:justify-start',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:gap-1',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:ps-2',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:pe-1',
    'has-[>[data-slot=input-group-text]:first-child]:ps-3',
  ].join(' '),
  end: [
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:w-auto',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:justify-end',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:gap-1',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:ps-1',
    'has-[>[data-slot=input-group-text],>[data-slot=input-group-button]]:pe-2',
    'has-[>[data-slot=input-group-text]:last-child]:pe-3',
  ].join(' '),
};

/** The field's padding beside a holder as wide as what it holds, over the caller's own style. */
function insetStyle(insets: Insets | undefined, style: ComponentProps<'input'>['style']) {
  if (insets?.start === undefined && insets?.end === undefined) return style;
  return {
    ...(insets.start !== undefined ? { paddingInlineStart: insets.start } : {}),
    ...(insets.end !== undefined ? { paddingInlineEnd: insets.end } : {}),
    ...style,
  };
}

/** A setter that keeps its identity across renders, calling the latest function given. */
function useCallbackRef<A extends unknown[]>(fn: (...args: A) => void) {
  const latest = useRef(fn);
  latest.current = fn;
  return useRef((...args: A) => latest.current(...args)).current;
}

/**
 * A pack icon in a holder: by its own name, in the joined action's 20 px box (its ink 16 px), in the icon grey.
 * Decorative: the field's label names the field.
 */
export function InputGroupIcon({
  className,
  icon,
  ...props
}: Omit<ComponentProps<typeof ThemeGlyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** The pack icon's own name. */
  icon: IconName;
}) {
  return (
    <ThemeGlyph
      data-slot="input-group-icon"
      aria-hidden="true"
      icon={icon}
      box={ICON_BOX}
      ink={ICON_INK}
      className={cn('block shrink-0 text-icon', className)}
      {...props}
    />
  );
}

/** The props `InputGroupIcon` takes, by name. */
export type InputGroupIconProps = ComponentProps<typeof InputGroupIcon>;

/**
 * A short text in a holder — "https://" before a web address, "kg" after a weight, "@" before a handle — the field's
 * 14/20 words in the muted grey, never wrapped. A press on it reaches the field.
 */
export function InputGroupText({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="input-group-text"
      className={cn('whitespace-nowrap text-lg leading-5 text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `InputGroupText` takes, by name. */
export type InputGroupTextProps = ComponentProps<typeof InputGroupText>;

/** The longest a button's result shows, ms. */
const RESULT_FOR = 2000;

/** A result a button in a holder shows: the value on the clipboard, its work done, or a copy that failed. */
type AddonResult = 'copied' | 'done' | 'failed';

/** The pack glyph of each result: the check for one that worked, the alert triangle for a copy that failed. */
const RESULT_GLYPH: Readonly<Record<AddonResult, IconName>> = {
  copied: 'check',
  done: 'check',
  failed: 'triangle-alert',
};

/** A promise, or any value with its `then`. */
const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function';

/** What a button in a holder takes to say its result in place: a copy, or its work done. */
type AddonResultProps = {
  /**
   * Copies on a press: `true` copies the field's value as it is at the press, a text copies that text. The button then
   * shows the check and "Copied" (`doneLabel`), or the alert triangle and "Couldn’t copy" (`failedLabel`) when there is
   * no clipboard or the browser refused it, for 2 s.
   */
  copy?: boolean | string | undefined;
  /**
   * The words once the press has done its work, shown with the check for 2 s: "Copied" by default on a `copy` button;
   * on another button your own word ("Applied"), shown once its `onClick`'s promise resolves (at once when it returns
   * no promise). Left out on a button that does not copy, the button never changes.
   */
  doneLabel?: string | undefined;
  /** The words when a copy found no clipboard or the browser refused it (default "Couldn’t copy"). */
  failedLabel?: string | undefined;
  /** Called with the copied text once it is on the clipboard (never when the copy failed). */
  onCopy?: ((value: string) => void) | undefined;
  /**
   * The press, and with `doneLabel` its work: a promise it returns that resolves shows `doneLabel`, while one that
   * resolves to `false` or rejects shows nothing, nor does a press whose handler calls `event.preventDefault()`.
   */
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => unknown) | undefined;
};

/**
 * A button's result, by what it does: a `copy` button copies and says "Copied"; a button with `doneLabel` says it once
 * its press's work is done; any other shows nothing (`kind` null). The result shows for 2 s; `said` is the polite
 * status's words.
 */
function useAddonResult({
  copy,
  doneLabel,
  failedLabel = 'Couldn’t copy',
  onCopy,
  onClick,
  held,
}: AddonResultProps & { held?: AddonResult | undefined }) {
  const group = use(GroupContext);
  const copying = copy !== undefined && copy !== false;
  const kind = copying ? 'copy' : doneLabel !== undefined ? 'done' : null;
  const done = doneLabel ?? 'Copied';
  const [pressed, setState] = useState<AddonResult | 'idle'>('idle');
  // a picture's held result (the gallery's cell) stands in for the pressed one
  const state = held ?? pressed;
  // each result counted, so a repeated result changes the status's words and is read again
  const [presses, setPresses] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current !== undefined) clearTimeout(timer.current);
    };
  }, []);
  const show = (result: AddonResult): boolean => {
    if (!mounted.current) return false;
    if (timer.current !== undefined) clearTimeout(timer.current);
    setState(result);
    setPresses((count) => count + 1);
    timer.current = setTimeout(() => setState('idle'), RESULT_FOR);
    return true;
  };
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    const out = onClick?.(event);
    if (event.defaultPrevented || kind === null) return;
    if (kind === 'copy') {
      const clipboard = globalThis.navigator?.clipboard as Clipboard | undefined;
      if (typeof clipboard?.writeText !== 'function') {
        show('failed');
        return;
      }
      const value = typeof copy === 'string' ? copy : (group?.field.current?.value ?? '');
      clipboard.writeText(value).then(
        () => {
          if (show('copied')) onCopy?.(value);
        },
        () => show('failed'),
      );
      return;
    }
    // a rejection is left as it was: it reaches the page's report of unhandled ones, as on any button
    if (isThenable(out))
      void out.then((value) => {
        if (value !== false) show('done');
      });
    else if (out !== false) show('done');
  };
  const words: Readonly<Record<AddonResult, string>> = { copied: done, done, failed: failedLabel };
  // one no-break space after the words on every other result, so a repeated result is read again
  const said = state === 'idle' ? '' : words[state] + (presses % 2 === 1 ? ' ' : '');
  return { group, kind, state, words, said, press };
}

/** What an InputGroupButton takes: a Button's props (its look the group's), and the result it says in place. */
export type InputGroupButtonProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size' | 'onClick' | 'onCopy'> &
  AddonResultProps;

/**
 * A button of words in an end holder ("Apply", "Copy"): the theme's 28 px outline button, 8 px from the field's end,
 * the field's words stopping 4 px before it. A tab stop after the field; a pointer press keeps the focus in the field.
 * Disabled with the group. It says what a press did in place: `copy` copies the field's value (or a given text) and
 * shows the check and "Copied"; `doneLabel="Applied"` shows the check and "Applied" once the promise its `onClick`
 * returns resolves. Either shows for 2 s and is said once in a polite status. `loading` while its work runs: the
 * theme's busy button (the spinner over its words, the width kept, busy, no press, the focus kept), `loadingLabel`
 * what a reader hears (default "Loading").
 */
export function InputGroupButton({
  className,
  disabled,
  onMouseDown,
  copy,
  doneLabel,
  failedLabel,
  onCopy,
  onClick,
  children,
  ...props
}: InputGroupButtonProps) {
  const { group, kind, state, words, said, press } = useAddonResult({
    copy,
    doneLabel,
    failedLabel,
    onCopy,
    onClick,
  });
  let shown: ReactNode = children ?? (kind === 'copy' ? 'Copy' : null);
  if (state !== 'idle')
    shown = (
      <>
        <ButtonIcon icon={RESULT_GLYPH[state]} />
        {words[state]}
      </>
    );
  return (
    <>
      <Button
        data-slot="input-group-button"
        variant="outline"
        size="md"
        disabled={disabled ?? group?.wiring.disabled}
        className={cn('pointer-events-auto', className)}
        onMouseDown={(event: MouseEvent<HTMLButtonElement>) => {
          onMouseDown?.(event);
          if (!event.defaultPrevented) event.preventDefault();
        }}
        onClick={press}
        {...(kind === null ? {} : { 'data-state': state })}
        {...props}
      >
        {shown}
      </Button>
      {kind === null ? null : (
        <span data-slot="input-group-button-status" role="status" aria-live="polite" className="sr-only">
          {said}
        </span>
      )}
    </>
  );
}

/**
 * A preview attribute JSX accepts but no exported type names, so your editor never offers it; read here and kept off
 * the page. `data-held`: a result held shown, a picture of it (the gallery's cell).
 */
type Held = { 'data-held'?: AddonResult };

/** What an InputGroupIconButton takes: an IconButton's props (its look the group's), and the result it says. */
export type InputGroupIconButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'variant' | 'shape' | 'size' | 'children' | 'onClick' | 'onCopy'
> &
  AddonResultProps & {
    /** The pack icon's own name. */
    icon: IconName;
    /** The button's name: an icon-only button has no words to be named by. */
    'aria-label': string;
    /** With `asChild`: the one element (a link) that becomes the button, the icon drawn in it. */
    children?: ReactNode;
  };

/**
 * The action joined to the field: a 20 px button showing one pack icon in the icon grey, named by its `aria-label`,
 * the name shown as a tooltip on hover and keyboard focus (`tooltip` other words or `false`, `tooltipKeys` a
 * shortcut's keys). Enter and Space press it; it never submits a form unless you pass `type="submit"`. It is disabled
 * with its group. With `copy` it copies the field's value (or a given text) and its icon turns to the check for 2 s
 * (the alert triangle when the copy failed), the result said in a polite status while its name stays the same;
 * `doneLabel` does the same once its `onClick`'s promise resolves. `loading`: the spinner in the icon's box, busy, no
 * press. `asChild` draws it on the one child (a link), the icon inside it.
 */
export function InputGroupIconButton({
  className,
  icon,
  disabled,
  asChild = false,
  copy,
  doneLabel,
  failedLabel,
  onCopy,
  onClick,
  children,
  ...rest
}: InputGroupIconButtonProps) {
  const { 'data-held': held, ...props } = rest as typeof rest & Held;
  const { group, kind, state, said, press } = useAddonResult({ copy, doneLabel, failedLabel, onCopy, onClick, held });
  const glyph = (
    <IconButtonIcon
      data-slot="input-group-icon"
      icon={state === 'idle' ? icon : RESULT_GLYPH[state]}
      box={ICON_BOX}
      ink={ICON_INK}
    />
  );
  return (
    <>
      <IconButton
        data-slot="input-group-icon-button"
        variant="ghost"
        size="xs"
        {...{ asChild: asChild }}
        disabled={disabled ?? group?.wiring.disabled}
        className={cn(INPUT_GROUP_ICON_BUTTON, className)}
        onClick={press}
        {...(kind === null ? {} : { 'data-state': state })}
        {...props}
      >
        {/* with `asChild` the one child becomes the button, the icon drawn after what it holds */}
        {asChild
          ? [<Slot.Slottable key="child">{children}</Slot.Slottable>, <Fragment key="icon">{glyph}</Fragment>]
          : glyph}
      </IconButton>
      {kind === null ? null : (
        <span data-slot="input-group-icon-button-status" role="status" aria-live="polite" className="sr-only">
          {said}
        </span>
      )}
    </>
  );
}

/** The native value setter, so clearing reaches React's own `onChange` as typing does. */
function emptyField(input: HTMLInputElement) {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  set?.call(input, '');
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** What an InputGroupClear takes: the joined action's props, its icon and name its own. */
export type InputGroupClearProps = Omit<
  InputGroupIconButtonProps,
  'icon' | 'aria-label' | 'copy' | 'doneLabel' | 'failedLabel' | 'onCopy'
> & {
  /** The button's name, read by a screen reader and shown in its tooltip; `Clear` by default. */
  'aria-label'?: string;
  /** Called after the field is emptied (its `onChange` has had the empty value already). */
  onClear?: () => void;
};

/**
 * The clear button at the field's end, in an `InputGroupAddon side="end"`: the second pack's cross in a ring, in
 * the icon grey, shown only while the field holds words. A press (or Enter or Space) empties the field through its
 * `onChange`, calls `onClear` and puts the focus back in the field. Its name shows as a tooltip, as the joined
 * action's; `loading` holds it busy, taking no press.
 */
export function InputGroupClear({ 'aria-label': label = 'Clear', onClear, onClick, ...props }: InputGroupClearProps) {
  const group = use(GroupContext);
  if (group && !group.filled) return null;
  return (
    <InputGroupIconButton
      data-slot="input-group-clear"
      icon="tabler-outline:circle-x"
      aria-label={label}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        const input = group?.field.current;
        if (event.defaultPrevented || !input) return;
        emptyField(input);
        onClear?.();
        input.focus();
      }}
      {...props}
    />
  );
}
