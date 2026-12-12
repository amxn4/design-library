import { createContext, useContext, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn, moveFocus } from '../lib/utils';
import { toggleClass } from './toggle';

export type ToggleGroupVariant = 'segmented' | 'chips';

interface Ctx {
  multiple: boolean;
  variant: ToggleGroupVariant;
  isOn: (v: string) => boolean;
  toggle: (v: string) => void;
  /** The one item in the tab order: the focused one, else the pressed one (single), else the first. */
  stop: string | undefined;
  focusItem: (v: string) => void;
}
const GroupCtx = createContext<Ctx | null>(null);

type Props = (
  | { type: 'single'; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
) & {
  /** Required: names the group ("Text alignment"). */
  label: string;
  /** 'segmented' (default): buttons on one quiet track, for a view or an alignment. 'chips': separate pills that wrap, for a filter or
   *  a set of options (room type, amenities); an on chip is the soft accent with an accent ring, in light and dark alike. */
  variant?: ToggleGroupVariant;
  className?: string;
  children: ReactNode;
};

const asList = (v: string | string[] | undefined) => (v === undefined || v === '' ? [] : Array.isArray(v) ? v : [v]);

/**
 * A row of toggles that belong together. `type="single"` picks one (alignment, view) and is a radio group;
 * `type="multiple"` allows any number (bold, italic) and is a group of pressed buttons. One tab stop; the arrow keys,
 * Home and End move between the buttons. `variant="chips"` draws them as wrapping filter chips instead of a segmented track.
 */
export function ToggleGroup(props: Props) {
  const { label, className, children, type, variant = 'segmented' } = props;
  const multiple = type === 'multiple';
  const [own, setOwn] = useState<string[]>(asList(props.defaultValue));
  const on = props.value !== undefined ? asList(props.value) : own;
  const root = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState<string>();
  const [focused, setFocused] = useState<string>();
  // The first enabled item is the tab stop until something is pressed or focused.
  useLayoutEffect(() => { setFirst(root.current?.querySelector<HTMLElement>('[data-kh-toggle-item]:not(:disabled)')?.dataset.khValue); });
  const toggle = (v: string) => {
    const next = multiple ? (on.includes(v) ? on.filter((x) => x !== v) : [...on, v]) : on[0] === v ? [] : [v];
    setOwn(next);
    if (multiple) (props.onValueChange as ((v: string[]) => void) | undefined)?.(next);
    else (props.onValueChange as ((v: string) => void) | undefined)?.(next[0] ?? '');
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!root.current || !(e.target as HTMLElement).matches('[data-kh-toggle-item]')) return;
    if (moveFocus(root.current, e.target as HTMLElement, e.key, 'horizontal', '[data-kh-toggle-item]')) e.preventDefault();
  };
  return (
    <GroupCtx.Provider value={{ multiple, variant, isOn: (v) => on.includes(v), toggle, stop: focused ?? (multiple ? undefined : on[0]) ?? first, focusItem: setFocused }}>
      <div
        ref={root}
        role={multiple ? 'group' : 'radiogroup'}
        aria-label={label}
        onKeyDown={onKeyDown}
        data-kh-variant={variant}
        className={cn(variant === 'chips' ? 'flex flex-wrap items-center gap-2' : 'inline-flex items-center gap-1 rounded-kh-lg bg-kh-surface-2 p-1', className)}
      >
        {children}
      </div>
    </GroupCtx.Provider>
  );
}

/** A chip: a pill with a hairline ring when off; on, the soft accent fill with an accent ring, a non-colour cue (the ring's
 *  weight) beside the fill. Never the ink inverted: a near-white pill glares in dark mode (KB-353). */
const chipClass =
  'rounded-full px-3.5 ring-1 ring-inset ring-kh-line-strong hover:bg-kh-surface-2 ' +
  'data-[state=on]:bg-kh-accent-soft data-[state=on]:text-kh-ink data-[state=on]:ring-2 data-[state=on]:ring-kh-accent ' +
  'data-[state=on]:hover:bg-kh-accent-soft';

/** One button in a ToggleGroup. An icon-only item needs an aria-label. */
export function ToggleGroupItem({ value, className, disabled, children, ...rest }: { value: string; disabled?: boolean; children: ReactNode; className?: string; 'aria-label'?: string }) {
  const ctx = useContext(GroupCtx);
  if (!ctx) throw new Error('ToggleGroupItem must sit inside a ToggleGroup');
  const pressed = ctx.isOn(value);
  const aria = ctx.multiple ? { 'aria-pressed': pressed } : { role: 'radio' as const, 'aria-checked': pressed };
  // One tab stop for the whole group (APG roving tabindex). Before the first layout pass every item stays tabbable.
  const tabIndex = ctx.stop === undefined ? undefined : ctx.stop === value ? 0 : -1;
  return (
    <button
      type="button"
      data-kh-toggle-item=""
      data-kh-value={value}
      onFocus={() => ctx.focusItem(value)}
      data-state={pressed ? 'on' : 'off'}
      tabIndex={tabIndex}
      disabled={disabled}
      onClick={() => ctx.toggle(value)}
      className={cn(toggleClass, 'min-h-9', ctx.variant === 'chips' ? chipClass : 'data-[state=on]:bg-(--kh-selected) data-[state=on]:shadow-kh-1', className)}
      {...aria}
      {...rest}
    >
      {children}
    </button>
  );
}
