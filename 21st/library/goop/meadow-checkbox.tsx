'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ThemeGlyph as Glyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

/**
 * The holder: the box's 16 px square, the one element a row lays out (`className` lands here). It repeats the input's
 * `data-state` and `data-disabled` for a sibling label's `peer-data-[state=checked]:`. Disabled, the box and its marks
 * fade together (no disabled opacity token in the theme yet: Tailwind's half).
 */
const HOLDER =
  'group/checkbox relative inline-flex shrink-0 size-icon-md align-middle select-none has-disabled:opacity-50';

/**
 * The input: the native checkbox over the whole box, never painted, the pointer's target (the hand; not-allowed when
 * disabled, the base layer's). On a touch screen its `::before` grows the tap area to the touch size (lib/touch-kit.ts).
 */
const INPUT = [
  'peer absolute inset-0 z-10 m-0 size-full appearance-none opacity-0 cursor-pointer disabled:cursor-not-allowed',
  TOUCH_HIT,
].join(' ');

const OUTLINE_REST = [
  'block size-icon-md pointer-events-none text-muted-foreground transition-[color] motion-overlay',
  'peer-aria-invalid:peer-enabled:text-destructive peer-aria-invalid:peer-enabled:relative',
  'peer-aria-invalid:peer-enabled:z-1',
].join(' ');
const outlineVariants = cva(OUTLINE_REST, {
  variants: {
    variant: {
      default: 'peer-data-[state=checked]:text-primary peer-data-[state=indeterminate]:text-primary',
      done: 'peer-data-[state=checked]:text-transparent peer-data-[state=indeterminate]:text-transparent',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The box: a rounded square of the box's size over the outline, holding the marks, clear until checked or mixed, then
 * the accent; its ink (the muted one, the accent's ink once filled) is the marks'. The done to-do's box (`variant="done"`)
 * stays clear, its ink the accent once checked or mixed. It carries the keyboard ring (the input under it is never
 * painted): the theme's ring, 2 px, 1 px off the box.
 */
const FILL_REST = [
  'absolute inset-0 rounded-md pointer-events-none text-muted-foreground',
  'transition-[color,background-color] motion-overlay',
];
const FILL_RING = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring';
const fillVariants = cva([...FILL_REST, FILL_RING], {
  variants: {
    variant: {
      default: [
        'peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground',
        'peer-data-[state=indeterminate]:bg-primary peer-data-[state=indeterminate]:text-primary-foreground',
      ],
      done: 'peer-data-[state=checked]:text-primary peer-data-[state=indeterminate]:text-primary',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The checked look: `default` fills the box with the accent under the accent's ink; `done` is a done to-do, the
 * outline giving way to the accent mark alone.
 */
export type CheckboxVariant = NonNullable<VariantProps<typeof fillVariants>['variant']>;

export type CheckboxTint = 'cyan' | 'green' | 'orange' | 'pink' | 'red';

/** Each tint's checked and mixed edge and fill: written on those states alone, so a box at rest shows none. */
const TINTS: Readonly<Record<CheckboxTint, { edge: string; fill: string }>> = {
  cyan: {
    edge: 'peer-data-[state=checked]:text-cyan-fill peer-data-[state=indeterminate]:text-cyan-fill',
    fill: 'peer-data-[state=checked]:bg-cyan-fill peer-data-[state=indeterminate]:bg-cyan-fill',
  },
  green: {
    edge: 'peer-data-[state=checked]:text-success-fill peer-data-[state=indeterminate]:text-success-fill',
    fill: 'peer-data-[state=checked]:bg-success-fill peer-data-[state=indeterminate]:bg-success-fill',
  },
  orange: {
    edge: 'peer-data-[state=checked]:text-orange-fill peer-data-[state=indeterminate]:text-orange-fill',
    fill: 'peer-data-[state=checked]:bg-orange-fill peer-data-[state=indeterminate]:bg-orange-fill',
  },
  pink: {
    edge: 'peer-data-[state=checked]:text-pink-fill peer-data-[state=indeterminate]:text-pink-fill',
    fill: 'peer-data-[state=checked]:bg-pink-fill peer-data-[state=indeterminate]:bg-pink-fill',
  },
  red: {
    edge: 'peer-data-[state=checked]:text-destructive peer-data-[state=indeterminate]:text-destructive',
    fill: 'peer-data-[state=checked]:bg-destructive peer-data-[state=indeterminate]:bg-destructive',
  },
};

/** The white check on a tinted box, checked or mixed: the accent's own ink, white in both modes. */
const TINT_INK = [
  'peer-data-[state=checked]:text-primary-foreground',
  'peer-data-[state=indeterminate]:text-primary-foreground',
].join(' ');

/** A tinted box's edge and fill classes. */
const tinted = (tint: CheckboxTint) => ({
  edge: [OUTLINE_REST, TINTS[tint].edge].join(' '),
  fill: [...FILL_REST, TINTS[tint].fill, TINT_INK, FILL_RING].join(' '),
});

const CHECK = [
  'absolute inset-0 flex items-center justify-center scale-70 opacity-0 transition-opacity motion-overlay',
  'group-hover/checkbox:group-has-[input:enabled]/checkbox:opacity-100 group-data-[state=checked]/checkbox:opacity-100',
].join(' ');

/** The mixed box's dash: the pack's `minus` at the check's width, centred, in place of the check. */
const MIXED = 'absolute inset-0 flex items-center justify-center scale-70';

const BOX = { w: 16, h: 16 } as const;
const OUTLINE_INK = { x: 0, y: 0, w: 16, h: 16 } as const;
const CHECK_INK = { x: 1.95, y: 3.55, w: 12.1, h: 8.9, strokeWidth: 1.7 } as const;
const MIXED_INK = { x: 1.95, y: 7.15, w: 12.1, h: 1.7, strokeWidth: 1.7 } as const;

/**
 * A round box a person ticks to mark one thing done or chosen: a to-do, a row picked for an action on many. A native
 * checkbox under a 16 px squircle outline in the muted ink; under the pointer a faint check previews the tick, and
 * checked, the box fills with the accent and shows its check. `variant="done"` is a done to-do: checked, the outline
 * gives way to the check alone in the accent. Give it a name (`aria-label`, or a label the row draws) and drive it
 * like any checkbox (`checked` / `defaultChecked`, `onChange` or `onCheckedChange`, `disabled`, `name`, `value`).
 * Keys: Space checks it (the platform's own). `indeterminate` shows it mixed (the accent fill with a dash; on `done`,
 * the dash alone; announced as mixed: `aria-checked="mixed"`, `data-state="indeterminate"`), for a box that stands for a group only
 * some of which is checked; a press on it calls `onCheckedChange` as any press does, and the caller says what it now
 * is. `className` lands on the holder (a margin, `peer`), which repeats the box's `data-state` (`checked` /
 * `unchecked` / `indeterminate`) and `data-disabled`; every other prop (`id`, `name`, `aria-*`, `data-*`, a `ref`)
 * is the native input's. `tint` (`cyan`, `green`, `orange`, `pink`, `red`) fills the checked or mixed box with that
 * colour under a white check, for a list whose rows each wear their own (a calendar's, a project's); at rest the
 * box is the muted outline as any other, and the holder says it as `data-tint`; a tint takes the variant's place.
 */
export function Checkbox({
  className,
  checked,
  defaultChecked,
  indeterminate,
  onChange,
  onCheckedChange,
  tint,
  variant = 'default',
  ref,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & {
  /** Called after `onChange` with the box's new state, as the theme's switch and toggles report theirs. */
  onCheckedChange?: (checked: boolean) => void;
  /** Mixed: the box stands for a group only some of which is checked; the caller clears it when that changes. */
  indeterminate?: boolean;
  /** A filled box in this colour, for a row that wears its own: shown only checked or mixed, under a white check. */
  tint?: CheckboxTint;
  /** The checked look: `default` fills the box; `done` is a done to-do, the accent mark alone, no outline. */
  variant?: CheckboxVariant;
}) {
  // The platform's `checked` is a property, never an attribute: it is mirrored in `data-state`, which the marks read
  // (`peer-data-[state=checked]:`), so a click, a controlling prop and a form's reset all draw.
  const [own, setOwn] = useState(Boolean(defaultChecked));
  const on = checked ?? own;
  const input = useRef<HTMLInputElement | null>(null);
  const mixed = indeterminate === true;
  // The mixed state is a property alone, and a press clears it: written back after every render, so a box the caller
  // still holds mixed stays mixed.
  useLayoutEffect(() => {
    if (input.current) input.current.indeterminate = mixed;
  });
  // A form's reset fires no `change`: the mirror re-reads the input once the reset has put it back.
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const reread = () =>
      queueMicrotask(() => {
        if (input.current) setOwn(input.current.checked);
      });
    form.addEventListener('reset', reread);
    return () => form.removeEventListener('reset', reread);
  }, []);
  const merged = useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      if (typeof ref === 'function') return ref(node);
      if (ref) ref.current = node;
      return undefined;
    },
    [ref],
  );
  const said = mixed ? 'indeterminate' : on ? 'checked' : 'unchecked';
  const disabled = props.disabled ? '' : undefined;
  const look = tint ? tinted(tint) : { edge: outlineVariants({ variant }), fill: fillVariants({ variant }) };
  return (
    <span
      data-slot="checkbox"
      data-state={said}
      data-disabled={disabled}
      data-tint={tint}
      data-variant={tint ? undefined : variant}
      className={cn(HOLDER, className)}
    >
      <input
        ref={merged}
        type="checkbox"
        data-slot="checkbox-input"
        data-state={said}
        aria-checked={mixed ? 'mixed' : undefined}
        className={INPUT}
        {...(checked === undefined ? { defaultChecked } : { checked })}
        onChange={(event) => {
          setOwn(event.currentTarget.checked);
          onChange?.(event);
          onCheckedChange?.(event.currentTarget.checked);
        }}
        {...props}
      />
      <span aria-hidden="true" data-slot="checkbox-edge" className={look.edge}>
        <Glyph data-slot="checkbox-edge-icon" icon="squircle" box={BOX} ink={OUTLINE_INK} className="block" />
      </span>
      <span aria-hidden="true" data-slot="checkbox-box" className={look.fill}>
        {mixed ? (
          <span data-slot="checkbox-line" className={MIXED}>
            <Glyph icon="minus" box={BOX} ink={MIXED_INK} className="block" />
          </span>
        ) : (
          <span data-slot="checkbox-indicator" className={CHECK}>
            <Glyph data-slot="checkbox-icon" icon="check" box={BOX} ink={CHECK_INK} className="block" />
          </span>
        )}
      </span>
    </span>
  );
}

/** The props `Checkbox` takes, by name. */
export type CheckboxProps = ComponentProps<typeof Checkbox>;
