'use client';

// The number field: a field that holds a number — an amount, a quantity, a percentage — and behaves as one. It wears
// the text input's outlined field (its 32 px frame, hairline edge, corners, ring and words), the frame drawn round the
// typed digits and the words beside them (a currency sign, a unit), which read with the digits as one thing: the digits
// as wide as their words, a sign directly before them and a unit directly after; the digits are a plain text field,
// never the platform's number field, so it draws no spin buttons and a wheel over it moves nothing. A value is read and
// written in the reader's language (a decimal comma or point, its grouping), held as a number or null. With `stepper` it
// draws a − and a + button inside the frame, at its two ends, the digits between them.
import { cva, type VariantProps } from 'class-variance-authority';
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { FIELD_DARK_FILL } from '@/lib/goop/trail/field-fill';
import { TYPED_TEXT } from '@/lib/goop/trail/field-text';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { setRef } from '@/lib/goop/trail/set-ref';
import { cn } from '@/lib/goop/trail/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';

/**
 * The frame: the text input's outlined field (`TextInput variant="default"`) drawn round the digits and the words beside
 * them — its width set by `WIDTH` below, 32 px tall with 8 px corners, 12 px inside, the hairline edge on the
 * surface fill (in dark the framed fields' one dark fill), firmer under the pointer, the theme's 1 px ring a pixel inside the edge while the digits hold the focus
 * (a click's too, as the text input's). Disabled, its words take the muted ink and the not-allowed cursor, nothing dimmed. The
 * digits and the words beside them sit at the frame's start, or at its end in a column of amounts (`numeric`).
 */
const FRAME = [
  'flex items-center gap-1.5 h-control-md px-3 py-1.5 rounded-lg overflow-clip',
  'border-half border-input bg-background text-accent-foreground text-base leading-auto cursor-text',
  // In dark, the framed fields' one fill (lib/field-fill.ts), as the text input's beside it.
  FIELD_DARK_FILL,
  // On a phone the digits and the words beside them take the 16 px step (lib/field-text.ts), so the page never zooms
  // into the focused field.
  TYPED_TEXT,
  // On a touch screen the frame is at least the touch size (lib/touch-kit.ts), the digits centred in it as ever; a press
  // anywhere on it puts the caret in the field.
  TOUCH_BOX,
  'transition-[border] motion-enter hover:motion-press active:motion-press',
  'hover:not-data-[disabled]:border-input-hover active:not-data-[disabled]:border-input-hover',
  'focus-within:outline-solid focus-within:outline-1 focus-within:-outline-offset-1 focus-within:outline-ring',
  'data-[disabled]:text-muted-foreground data-[numeric]:justify-end',
  // While the digits are marked invalid (`aria-invalid`: a number outside the range, words that are not a number, a
  // FieldInvalid's error), the frame's border takes the danger colour at its own width, on hover too, none when
  // disabled; when focused, the ring stands just outside it.
  'has-aria-invalid:not-data-[disabled]:border-destructive has-aria-invalid:focus-within:outline-offset-0',
].join(' ');

const WIDTH = {
  fill: [
    'w-full max-w-pane-md min-w-[max(--spacing(17),min(--spacing(45),max(100%,(1px-100%)*10000)))]',
    'in-data-[slot=table-cell]:max-w-none',
  ].join(' '),
  fixed: 'w-45 min-w-45 max-w-45 shrink-0',
} as const;

/**
 * With `stepper`: the frame 4 px inside its edge, where the 24 px buttons stand (the password field's reveal button's
 * inset), so the digits keep their 6 px gap from them; its least width (in place of the 68 px above) holds the two
 * buttons, the gaps and four digits, 104 px. On a touch screen the frame has no padding: each button's own box grows
 * to the touch size (`STEP_TOUCH`) and fills the frame's height at its end, the digits 6 px from it. The frame clips
 * at its outer edge there, not inside its hairline: the 44 px buttons stand over the hairline at top and bottom, and
 * a tap there is theirs, not lost to the frame (nothing of them stands past the frame).
 */
const STEPPER_FRAME = 'px-1 touch:p-0 touch:[overflow-clip-margin:1px]';
/**
 * A button on a touch screen: its own box the touch size, 44 by 44 px, its tap area that box (the icon buttons' grown
 * look, as a code block's copy button), so a thumb meets the whole button and nothing past it.
 */
const STEP_TOUCH = 'touch:h-control-touch touch:min-w-control-touch touch:before:hidden';
const STEPPER_FILL = 'min-w-[max(--spacing(26),min(--spacing(45),max(100%,(1px-100%)*10000)))]';
/** The glyph box of the buttons' − and + (the search field's and the password field's 16 px). */
const STEP_GLYPH = { w: 16, h: 16 };
/** A held button: its first repeat after this many milliseconds, then one step every `REPEAT_EVERY`. */
const REPEAT_AFTER = 400;
const REPEAT_EVERY = 60;

/**
 * The digits' box: as wide as the words in the field (or its placeholder), so a sign or a unit stands the same small
 * gap from them whether the field is empty or holds a number; it shrinks with the frame, the field then scrolling its
 * words. An unseen twin of the words gives the box its width and height, and the field is laid over the twin in the
 * box's one grid cell, so the field's own width never widens it. The grid lays it, never a `position`: a record's row
 * makes its controls `relative` to raise them over its stretched trigger (lib/row-controls.ts), and a field laid
 * `absolute` fell under the twin there, its words below the buttons' centre line (a stock table's stepper, 27 Nov).
 */
const DIGITS = 'grid min-w-0 tabular-nums';
/**
 * The field: over the twin, as wide and as high as the box by its least size and nothing of its own, so its own size
 * never grows the box; same-width numerals, the placeholder in the text input's grey.
 */
const CONTROL =
  'col-start-1 row-start-1 w-0 min-w-full h-0 min-h-full outline-none tabular-nums placeholder:text-subtle-foreground';
/** The field's unseen twin: its words on one line, never read out, never shown, a pixel of room for the caret. */
const TWIN = 'col-start-1 row-start-1 block invisible overflow-hidden whitespace-pre pe-px';

/**
 * The words beside the digits (a currency sign, "%", "kg"): never wrapped, at the side they name, in the theme's muted
 * ink (a field's secondary words) beside a number, and in the placeholder's grey while the field is empty, so they read
 * with what the field shows.
 */
export const numberInputAddonVariants = cva(
  'shrink-0 whitespace-nowrap select-none text-muted-foreground in-data-[empty]:text-subtle-foreground',
  {
    variants: {
      side: {
        start: 'order-first',
        end: 'order-last',
      },
    },
    defaultVariants: { side: 'start' },
  },
);

/** The most decimals a value is written with, typed or stepped: enough for any amount, never a float's noise. */
const MAX_DECIMALS = 10;

/** How a language writes and reads numbers: each built once per language and currency. */
interface NumberWords {
  /** The value as it reads at rest: grouped, the currency's decimals with a currency. */
  show: (value: number) => string;
  /** The value as it is edited under a caller's own format: ungrouped, the decimals it has. */
  edit: (value: number) => string;
  /** The words a person typed as a number; null for nothing typed, NaN for words that are no number. */
  read: (text: string) => number;
  /** With a currency: its sign and the side the language writes it on, and the amount said with its currency. */
  money?: { sign: string; side: 'start' | 'end'; spoken: (value: number) => string };
}

const cache = new Map<string, NumberWords>();

/** The number words of a language (the reader's when `locale` is left out) and, with `currency`, of its amounts. */
function numberWords(locale: string | undefined, currency: string | undefined): NumberWords {
  const key = `${locale ?? ''}|${currency ?? ''}`;
  const known = cache.get(key);
  if (known) return known;
  const grouped = new Intl.NumberFormat(locale, { maximumFractionDigits: MAX_DECIMALS });
  const plain = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: MAX_DECIMALS });
  const sample = grouped.formatToParts(-12345.6);
  const group = sample.find((part) => part.type === 'group')?.value ?? '';
  const decimal = sample.find((part) => part.type === 'decimal')?.value ?? '.';
  // The language's own digits (another script's) read as the digits they are.
  const digits = new Map<string, string>();
  for (let digit = 0; digit <= 9; digit++) digits.set(plain.format(digit), String(digit));
  let money: NumberWords['money'];
  let show = (value: number) => grouped.format(value);
  if (currency) {
    const amount = new Intl.NumberFormat(locale, { style: 'currency', currency });
    const parts = amount.formatToParts(1);
    const at = parts.findIndex((part) => part.type === 'currency');
    const sign = parts[at]?.value ?? currency;
    money = {
      sign,
      side: at <= parts.findIndex((part) => part.type === 'integer') ? 'start' : 'end',
      spoken: (value) => amount.format(value),
    };
    // The amount without its sign (the sign is the frame's word beside the digits) or the space that parted them.
    show = (value) =>
      amount
        .formatToParts(value)
        .filter((part) => part.type !== 'currency' && !(part.type === 'literal' && part.value.trim() === ''))
        .map((part) => part.value)
        .join('')
        .trim();
  }
  const read = (text: string): number => {
    let rest = text.replace(/\s/g, '');
    if (money) rest = rest.replace(money.sign.replace(/\s/g, ''), '');
    if (rest === '') return Number.NaN;
    let sign = 1;
    if (/^[-−]/.test(rest)) sign = -1;
    if (/^[-+−]/.test(rest)) rest = rest.slice(1);
    let number = '';
    let point = false;
    const chars = [...rest];
    const isDigit = (char: string) => digits.has(char) || (char >= '0' && char <= '9');
    // A point or comma group mark that ends the words with anything but three digits after it was meant as the
    // decimal mark: a Dutch reader's "84.20" is 84.2, never 8420; "1.234" still groups.
    const meantAsPoint = (at: number) => {
      if (point || (group !== '.' && group !== ',')) return false;
      const after = chars.slice(at + 1);
      return after.every(isDigit) && after.length !== 3;
    };
    for (const [at, char] of chars.entries()) {
      const digit = digits.get(char) ?? (char >= '0' && char <= '9' ? char : undefined);
      if (digit !== undefined) number += digit;
      else if (char === group && meantAsPoint(at)) {
        point = true;
        number += '.';
      } else if (char === group || ((char === "'" || char === '’') && (group === "'" || group === '’'))) {
        // a group mark is no part of the number
      } else if (char === decimal || char === '.' || char === ',') {
        // the language's decimal mark, or a point or a comma that is not its group mark (the other mark a person types)
        if (point) return Number.NaN;
        point = true;
        number += '.';
      } else return Number.NaN;
    }
    return /\d/.test(number) ? sign * Number(number) : Number.NaN;
  };
  const words: NumberWords = { show, edit: (value) => plain.format(value), read, ...(money ? { money } : {}) };
  cache.set(key, words);
  return words;
}

/** How many decimals a number is written with: a step of 0.25 has two. */
function decimalsOf(value: number): number {
  if (Number.isInteger(value)) return 0;
  const [, fraction = ''] = String(value).split('.');
  return Math.min(fraction.replace(/e.*$/, '').length, MAX_DECIMALS);
}

/** The value as typed: a number, null for an empty field, NaN for words that are no number. */
type Reading = number | null;

/** What a NumberInput takes. */
export type NumberInputProps = Omit<
  ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'children'
> & {
  /** The number, controlled: `null` for an empty field. */
  value?: number | null | undefined;
  /** The number at first, uncontrolled (empty if left out). */
  defaultValue?: number | null | undefined;
  /**
   * Called with each number typed in range or stepped, `null` when emptied.
   * A number kept outside `min`–`max` is brought to its nearer end first.
   */
  onValueChange?: ((value: number | null) => void) | undefined;
  /** The lowest number; a lower one is marked invalid, then raised to it. */
  min?: number | undefined;
  /** The highest number; a higher one is marked invalid, then lowered to it. */
  max?: number | undefined;
  /**
   * How far an arrow key or a stepper button moves the number; Shift, PageUp and PageDown move ten. A step
   * lands on the grid from `min` (or 0): a case of 12 is `step={12}`.
   */
  step?: number | undefined;
  /**
   * Draws a − and a + button at the frame's ends, each moving the number one step and repeating while held.
   */
  stepper?: boolean | undefined;
  /** Brings a typed number to the nearest step when it is kept. */
  snap?: boolean | undefined;
  /** The − button's spoken name. */
  decreaseLabel?: string | undefined;
  /** The + button's spoken name. */
  increaseLabel?: string | undefined;
  /**
   * An amount in this currency, an ISO 4217 code (`"EUR"`). The digits stand at
   * the field's end, the sign on the side the language writes it; the decimals and grouping show at rest.
   */
  currency?: string | undefined;
  /** The language of the numbers (a BCP 47 tag); the reader's own if left out. */
  locale?: string | undefined;
  /**
   * How the number reads at rest and when spoken ("60%"); grouped digits by default. With a format
   * of the caller's, the field shows the plain number while it holds the focus.
   */
  format?: ((value: number) => string) | undefined;
  /**
   * Lays the digits at the field's end, for a column of amounts. It matches
   * a `numeric` table column's figures.
   */
  numeric?: boolean | undefined;
  /**
   * `fill`: its container's width, 68 to 340 px (a table cell's whole width).
   * `fixed`: 180 px at every width.
   */
  width?: 'fill' | 'fixed' | undefined;
  /** Words beside the digits: `NumberInputAddon` parts (a unit, a sign). */
  children?: ReactNode;
};

/**
 * A field for a number, an amount or a quantity, typed in the reader's language or stepped with the arrow keys.
 * A field for a number, an amount or a quantity, its edge in the danger colour while out of range or aria-invalid (as
 * FieldInvalid marks it). It is typed in the reader's language and stepped with the arrow keys. It
 * reads a decimal comma or point as the language writes it, its value a number or `null` for an empty field (`value` /
 * `defaultValue` / `onValueChange`). The
 * arrow keys step it by `step` (Shift ten steps), PageUp and PageDown ten steps, Home and End jump to `min` and `max`
 * where they are set; a typed number outside them is marked invalid (`aria-invalid`) and brought inside when the field is
 * left. `currency` makes it an amount: its sign directly before or after the digits, as the language writes it, and the
 * currency's decimals at rest. `NumberInputAddon` children add words beside the digits ("%", "kg"). The number and its
 * words read as one, at the field's start; `numeric` lays them at its end, for a column of amounts. It works as a `Field`'s control, `name`
 * sends the number in a form, and it takes `disabled`, `readOnly`, `required`, `placeholder` and every input prop but
 * `type`; `className` reaches the frame, `ref` the field. Name it with a label pointing at it or an `aria-label`.
 * On a touch screen it is at least 44 px high by itself (no prop). On a phone its words are 16 px.
 * @compose
 * It is as wide as its container, up to 340 px: in a table cell, a grid track or a box with a width it takes that width
 * down to 68 px, so in a 96 px column it is 96 px and never covers the next column; beside a Field row's words it is the
 * text field's 180 px. Give its column the room the number needs; write no width class. `width="fixed"` keeps it 180 px
 * at every width (a form's column of equal fields).
 * For a quantity bought in packs, `stepper step={12} min={0} snap` draws − and + that move one case of 12 and bring a
 * typed 13 to 12, so write no buttons of your own beside it.
 * An editable quantity in a table row is the field straight in its cell, named by its row (`aria-label="Order quantity
 * of …"`).
 */
export function NumberInput({
  className,
  children,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  stepper = false,
  snap = false,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  currency,
  locale,
  format,
  numeric,
  width = 'fill',
  placeholder,
  name,
  form,
  disabled,
  readOnly,
  ref,
  inputMode = 'decimal',
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  'aria-invalid': ariaInvalid,
  ...props
}: NumberInputProps) {
  const words = useMemo(() => numberWords(locale, currency), [locale, currency]);
  const [own, setOwn] = useState<number | null>(defaultValue ?? null);
  const controlled = value !== undefined;
  const current = controlled ? value : own;
  /** The words in the field while it holds the focus; null at rest, when the field shows the value written. */
  const [draft, setDraft] = useState<string | null>(null);
  const field = useRef<HTMLInputElement | null>(null);
  /** A focus that came with the whole value selected (a Tab) selects the edited words again. */
  const reselect = useRef(false);

  const setField = useCallback(
    (element: HTMLInputElement | null) => {
      field.current = element;
      return setRef(ref, element);
    },
    [ref],
  );
  useLayoutEffect(() => {
    if (!reselect.current) return;
    reselect.current = false;
    field.current?.select();
  });

  const outside = (number: number) => (min !== undefined && number < min) || (max !== undefined && number > max);
  const within = (number: number) => {
    const raised = min === undefined ? number : Math.max(number, min);
    return max === undefined ? raised : Math.min(raised, max);
  };
  const read = (text: string): Reading => (text.trim() === '' ? null : words.read(text));
  const typed: Reading = draft === null ? current : read(draft);
  const invalid = typed !== null && (Number.isNaN(typed) || outside(typed));
  const shown = format ?? words.show;
  const take = (next: number | null) => {
    if (!controlled) setOwn(next);
    if (next !== current) onValueChange?.(next);
  };

  /** The number a key moves to from `from`: the next step on the grid from `min` (or 0), inside the range. */
  const stepped = (from: number | null, steps: number): number => {
    if (from === null) return within(0);
    const origin = min ?? 0;
    const places = Math.max(decimalsOf(step), decimalsOf(origin));
    const at = (from - origin) / step;
    const index = steps > 0 ? Math.floor(at + 1e-9) + steps : Math.ceil(at - 1e-9) + steps;
    return within(Number((origin + index * step).toFixed(places)));
  };

  /** With `snap`, a number brought to the nearest step on the grid from `min` (or 0), a step back where that passes max. */
  const snapped = (number: number): number => {
    if (!snap) return number;
    const origin = min ?? 0;
    const places = Math.max(decimalsOf(step), decimalsOf(origin));
    let index = Math.round((number - origin) / step);
    if (max !== undefined && origin + index * step > max + 1e-9) index -= 1;
    return Number((origin + index * step).toFixed(places));
  };

  /** The typed words kept: a number outside the range brought inside, words that are no number put back. */
  const commit = (): number | null => {
    if (draft === null) return current;
    const reading = read(draft);
    const next = reading === null ? null : Number.isNaN(reading) ? current : within(snapped(reading));
    take(next);
    return next;
  };

  /** The number a key or a stepper button steps from: the typed one while it is a number, else the value. */
  const from = typed !== null && !Number.isNaN(typed) ? typed : current;

  /** The number a key moves to, or undefined for a key the field leaves to the browser. */
  const keyed = (event: KeyboardEvent<HTMLInputElement>): number | undefined => {
    const many = event.shiftKey ? 10 : 1;
    switch (event.key) {
      case 'ArrowUp':
        return stepped(from, many);
      case 'ArrowDown':
        return stepped(from, -many);
      case 'PageUp':
        return stepped(from, 10);
      case 'PageDown':
        return stepped(from, -10);
      case 'Home':
        return min;
      case 'End':
        return max;
      default:
        return undefined;
    }
  };

  const still = disabled || readOnly;
  const lowest = still || (from !== null && min !== undefined && from <= min);
  const highest = still || (from !== null && max !== undefined && from >= max);
  /** One step by a button: taken, and written into the field while it holds the focus; whether the number moved. */
  const nudge = (direction: 1 | -1): boolean => {
    if (still) return false;
    const next = stepped(from, direction);
    take(next);
    if (draft !== null) setDraft(editing(next));
    return next !== from;
  };
  /** The latest `nudge`, for a held button's timer, which outlives the render that started it. */
  const nudging = useRef(nudge);
  useLayoutEffect(() => {
    nudging.current = nudge;
  });
  /** A held button's timer, and whether it has stepped (the click that ends the hold then adds nothing). */
  const hold = useRef<{ timer?: ReturnType<typeof setTimeout>; repeated: boolean; stop?: (() => void) | undefined }>({
    repeated: false,
  });
  const letGo = useCallback(() => {
    clearTimeout(hold.current.timer);
    hold.current.stop?.();
    hold.current.stop = undefined;
  }, []);
  useEffect(() => letGo, [letGo]);
  const fieldId = useId();
  const controlId = props.id ?? fieldId;
  const stepButton = (direction: 1 | -1) => (
    <IconButton
      variant="ghost"
      shape="rounded"
      size="sm"
      tabIndex={-1}
      tooltip={false}
      aria-label={direction > 0 ? increaseLabel : decreaseLabel}
      aria-controls={controlId}
      data-step={direction > 0 ? 'up' : 'down'}
      disabled={direction > 0 ? highest : lowest}
      className={cn(STEP_TOUCH, direction > 0 ? cn('order-last', !numeric && 'ms-auto') : 'order-first me-auto')}
      // A press keeps the focus where it is: the field's caret stays, and a phone opens no keyboard under the thumb.
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        letGo();
        hold.current.repeated = false;
        const tick = () => {
          hold.current.repeated = true;
          if (nudging.current(direction)) hold.current.timer = setTimeout(tick, REPEAT_EVERY);
        };
        hold.current.timer = setTimeout(tick, REPEAT_AFTER);
        // Let go anywhere: a button turned off at its end hears no pointer of its own.
        const view = event.currentTarget.ownerDocument.defaultView;
        view?.addEventListener('pointerup', letGo);
        view?.addEventListener('pointercancel', letGo);
        hold.current.stop = () => {
          view?.removeEventListener('pointerup', letGo);
          view?.removeEventListener('pointercancel', letGo);
        };
      }}
      onPointerLeave={letGo}
      onClick={() => {
        if (hold.current.repeated) {
          hold.current.repeated = false;
          return;
        }
        nudge(direction);
      }}
    >
      <IconButtonIcon icon={direction > 0 ? 'plus' : 'minus'} box={STEP_GLYPH} />
    </IconButton>
  );

  /**
   * The words the field holds while it has the focus: the value as it reads at rest, so focusing it moves nothing (the
   * reader reads the grouping and the decimals back); a caller's own `format`, which may not read back, is put aside for
   * the plain number.
   */
  const editing = (number: number | null) => (number === null ? '' : format ? words.edit(number) : words.show(number));
  /** The words in the field: the typed ones while it holds the focus, else the value written. */
  const text = draft ?? (current === null ? '' : shown(current));
  /** The words the digits' box is as wide as: the longer of the words and the value written, so no focus resizes it. */
  const widest = current !== null && shown(current).length > text.length ? shown(current) : text;
  const spoken = typed !== null && !Number.isNaN(typed) ? typed : current;
  const sign = words.money ? (
    <NumberInputAddon side={words.money.side} aria-hidden="true">
      {words.money.sign}
    </NumberInputAddon>
  ) : null;

  // A press on the frame or the words beside the digits puts the caret in the field, as a press inside a text field
  // does (the frame is the field's box).
  const pressFrame = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === field.current || disabled || event.defaultPrevented) return;
    event.preventDefault();
    field.current?.focus();
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a press on the frame only moves the focus to the field inside it, which answers every key
    <div
      data-slot="number-input"
      data-disabled={disabled ? '' : undefined}
      data-numeric={numeric ? '' : undefined}
      data-empty={text === '' ? '' : undefined}
      data-stepper={stepper ? '' : undefined}
      className={cn(
        FRAME,
        WIDTH[width],
        stepper && STEPPER_FRAME,
        stepper && width === 'fill' && STEPPER_FILL,
        className,
      )}
      onMouseDown={pressFrame}
    >
      {stepper && stepButton(-1)}
      {sign}
      {children}
      <span data-slot="number-input-frame" className={DIGITS}>
        <span aria-hidden="true" className={TWIN}>
          {widest || placeholder || ' '}
        </span>
        <input
          type="text"
          role="spinbutton"
          data-slot="number-input-control"
          inputMode={inputMode}
          autoComplete="off"
          aria-valuenow={spoken ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={
            spoken === null ? undefined : words.money && !format ? words.money.spoken(spoken) : format?.(spoken)
          }
          aria-invalid={invalid || ariaInvalid === true || ariaInvalid === 'true' ? true : undefined}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={placeholder}
          className={CONTROL}
          id={stepper ? controlId : undefined}
          {...props}
          ref={setField}
          value={text}
          onFocus={(event) => {
            const element = event.currentTarget;
            reselect.current =
              element.value !== '' && element.selectionStart === 0 && element.selectionEnd === element.value.length;
            setDraft(editing(current));
            onFocus?.(event);
          }}
          onChange={(event) => {
            const text = event.currentTarget.value;
            setDraft(text);
            const reading = read(text);
            if (reading === null || !(Number.isNaN(reading) || outside(reading))) take(reading);
            onChange?.(event);
          }}
          onBlur={(event) => {
            commit();
            setDraft(null);
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || disabled || readOnly) return;
            if (event.key === 'Enter') {
              const kept = commit();
              setDraft(editing(kept));
              return;
            }
            const next = keyed(event);
            if (next === undefined) return;
            event.preventDefault();
            take(next);
            setDraft(editing(next));
          }}
        />
      </span>
      {stepper && stepButton(1)}
      {name !== undefined && <input type="hidden" name={name} form={form} value={current ?? ''} disabled={disabled} />}
    </div>
  );
}

/**
 * Words beside a NumberInput's digits, inside its frame: a unit ("kg", "%") or a sign, in the muted ink.
 * `side="start"` (the default) before the digits, `side="end"` after them. A `currency` draws its own sign.
 */
export function NumberInputAddon({
  className,
  side,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof numberInputAddonVariants>) {
  const resolved = side ?? 'start';
  return (
    <span
      data-slot="number-input-addon"
      data-side={resolved}
      className={cn(numberInputAddonVariants({ side: resolved }), className)}
      {...props}
    />
  );
}

/** The props `NumberInputAddon` takes, by name. */
export type NumberInputAddonProps = ComponentProps<typeof NumberInputAddon>;
