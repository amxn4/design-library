'use client';

import { cva } from 'class-variance-authority';
import {
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useId,
  useRef,
  useState,
} from 'react';
import '@/lib/goop/meadow/focus-modality';
import { ThemeGlyph as Glyph } from '@/lib/goop/meadow/glyph';
import { cn } from '@/lib/goop/meadow/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';
import type { TextInput, TextInputType } from '@/components/ui/goop/meadow/text-input';

/** The search field's sizes, smallest first. */
export type SearchInputSize = 'sm' | 'md' | 'lg';

/** The bar: its container's width, positioned for the magnifier and the clear button. */
const searchInputVariants = cva('relative w-full', {
  variants: { size: { sm: '', md: '', lg: '' } },
  defaultVariants: { size: 'md' },
});

/**
 * The field is the frame: the card's fill in a 1 px edge of the field tint (firmer under the pointer, the danger colour
 * when invalid), 8 px corners, the text input's 14 px words on a 20 px line and its quiet placeholder grey. Its start
 * leaves room for the magnifier; its end, while the clear button shows (`data-filled`), for that button.
 */
const searchInputFieldVariants = cva(
  [
    'block w-full min-w-0 appearance-none rounded-lg border border-input bg-card text-foreground',
    'text-lg leading-5 font-normal placeholder:text-icon',
    '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
    'hover:not-disabled:not-aria-invalid:border-hairline-subtle',
    'transition-[border-color] motion-overlay',
    // A keyboard focus alone draws the theme's ring 2 px off the edge, as the text input's; a click shows the cursor.
    'outline-none focus-keyboard:outline-solid focus-keyboard:outline-2 focus-keyboard:outline-offset-2',
    'focus-keyboard:outline-ring',
    'aria-invalid:not-disabled:border-destructive',
    'disabled:opacity-50',
    // On a touch screen the bar grows to the touch size (the kit's TOUCH_BOX word, written out: a derived part reads
    // no shared helper's literals), its icons still centred on it.
    'touch:min-h-control-touch',
  ].join(' '),
  {
    variants: {
      size: {
        sm: 'h-7 ps-9 pe-3 data-[filled]:pe-8',
        md: 'h-9 ps-9 pe-3 data-[filled]:pe-9',
        lg: 'h-10 ps-9 pe-3 data-[filled]:pe-9',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The magnifier: 16 px, centred on the bar's height, in the icon grey; the pointer passes through it to the field. */
const searchInputIconVariants = cva('pointer-events-none absolute top-1/2 -translate-y-1/2 text-icon', {
  variants: { size: { sm: 'start-3', md: 'start-3', lg: 'start-3' } },
  defaultVariants: { size: 'md' },
});

/**
 * The clear button: the icon button's 20 px one, centred on the bar's height at its end. On a touch screen an invisible
 * square of the touch size, centred on it, takes the tap (the kit's TOUCH_HIT less its cut, which a control inside a
 * field never needs: it is the nearer one there).
 */
const searchInputClearVariants = cva(
  [
    'absolute top-1/2 -translate-y-1/2',
    'touch:before:absolute touch:before:top-1/2 touch:before:size-control-touch touch:before:-translate-1/2',
    // physical: `left: 50%` with the `-50%` shift above centres the square in either reading direction
    'touch:before:left-1/2',
  ].join(' '),
  {
    variants: { size: { sm: 'end-1', md: 'end-2', lg: 'end-2' } },
    defaultVariants: { size: 'md' },
  },
);

/** What a SearchInput takes beside a text input's own props. */
export type SearchInputProps = Omit<ComponentProps<typeof TextInput>, 'variant' | 'size' | 'type'> & {
  /** The field's name, read by a screen reader and never shown (required). */
  label: ReactNode;
  /** The bar: `md` (the default) 36 px for a toolbar or a list's header, `sm` 28 px for a sidebar, `lg` 40 px. */
  size?: SearchInputSize;
  /** Called after the clear button or Escape empties the field (its `onChange` has had the empty value already). */
  onClear?: () => void;
  /** The clear button's name, read by a screen reader; `Clear search` by default. */
  clearLabel?: string;
  /** The input's own `type` (the other theme's prop, one component API); left out, `search`. */
  type?: TextInputType;
};

/** The native value setter, so clearing reaches React's own `onChange` as typing does. */
function emptyField(input: HTMLInputElement) {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  set?.call(input, '');
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** The caller's ref and the bar's own, both set to the field. */
function bothRefs(own: { current: HTMLInputElement | null }, theirs: Ref<HTMLInputElement> | undefined) {
  return (node: HTMLInputElement | null) => {
    own.current = node;
    if (typeof theirs === 'function') theirs(node);
    else if (theirs) theirs.current = node;
  };
}

/**
 * A search field with the magnifier at its start, for narrowing a list or a page. Its label is read by a screen reader,
 * never shown; `size="md"` (the default) a 36 px bar, `size="sm"` 28 px, `size="lg"` 40 px. Drive it like any input
 * (`placeholder`, `value` / `defaultValue`, `onChange`, `disabled`, `id`); `className` reaches the bar. While it holds
 * words a clear button stands at its end: it, or Escape, empties the field through `onChange` and then calls `onClear`,
 * the focus staying in the field (an empty field lets Escape through, so a dialog round it still closes). It is as wide
 * as its caller. On a touch screen the bar is at least 44 px high and the clear button a 44 px tap target.
 */
export function SearchInput({
  className,
  label,
  id,
  size,
  ref,
  onClear,
  clearLabel = 'Clear search',
  onChange,
  onKeyDown,
  value,
  defaultValue,
  disabled,
  type = 'search',
  ...props
}: SearchInputProps) {
  const own = useId();
  const fieldId = id ?? own;
  const resolved = size ?? 'md';
  const field = useRef<HTMLInputElement | null>(null);
  const [typed, setTyped] = useState(() => String(defaultValue ?? '') !== '');
  const filled = !disabled && (value !== undefined ? String(value) !== '' : typed);

  function clear() {
    const input = field.current;
    if (!input) return;
    emptyField(input);
    onClear?.();
    input.focus();
  }

  return (
    <div
      data-slot="search-input"
      data-size={resolved}
      className={cn(searchInputVariants({ size: resolved }), className)}
    >
      <Glyph
        data-slot="search-input-icon"
        icon="search"
        box={{ w: 16, h: 16 }}
        className={searchInputIconVariants({ size: resolved })}
      />
      <span data-slot="search-input-label-box" className="sr-only">
        <label data-slot="search-input-label" htmlFor={fieldId}>
          {label}
        </label>
      </span>
      <input
        ref={bothRefs(field, ref)}
        type={type}
        id={fieldId}
        data-slot="search-input-control"
        data-filled={filled ? '' : undefined}
        className={searchInputFieldVariants({ size: resolved })}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setTyped(event.target.value !== '');
          onChange?.(event);
        }}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event);
          if (disabled || event.defaultPrevented || event.key !== 'Escape' || event.currentTarget.value === '') return;
          event.preventDefault();
          event.stopPropagation();
          clear();
        }}
        {...props}
      />
      {filled ? (
        <IconButton
          size="xs"
          aria-label={clearLabel}
          className={searchInputClearVariants({ size: resolved })}
          onClick={clear}
        >
          <IconButtonIcon icon="x" />
        </IconButton>
      ) : null}
    </div>
  );
}
