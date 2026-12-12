'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Toggle as TogglePrimitive } from 'radix-ui';
import { type ComponentProps, createContext, useContext, useState } from 'react';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX, TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';

/**
 * Pressed in dark, every look: the highlight grey, one step off the card. The selected grey is the card's own #3a3a3a
 * in dark, so a pressed toggle on a card read unpressed (the owner, 5 Dec); on the page it reads further off still.
 */
const PRESSED_DARK = 'dark:aria-pressed:bg-highlight';

const QUIET = [
  'transition-[color,background-color] motion-hover',
  'hover:not-disabled:not-aria-pressed:bg-muted hover:not-disabled:not-aria-pressed:text-muted-foreground',
  'dark:hover:not-disabled:not-aria-pressed:bg-tint-strong',
  'aria-pressed:bg-accent-strong aria-pressed:text-accent-foreground',
  PRESSED_DARK,
].join(' ');

const RAISED =
  'shadow-[0px_0px_0px_1px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_1px_1px_-0.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_3px_3px_-1.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_6px_6px_-3px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_12px_12px_-6px_color-mix(in_srgb,var(--scrim)_16.3%,transparent),_0px_24px_24px_-12px_color-mix(in_srgb,var(--scrim)_16.3%,transparent)]';

/** The toggle's classes by look, for a caller that draws its own toggle. */
export const toggleButtonVariants = cva(
  [
    'relative flex shrink-0 items-center justify-center cursor-pointer select-none',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    // Disabled: the arrow, no hover wash, the whole toggle faded.
    'disabled:cursor-default disabled:opacity-50',
  ].join(' '),
  {
    variants: {
      variant: {
        default: `text-foreground ${QUIET}`,
        muted: `text-icon ${QUIET}`,
        chip: [
          'whitespace-nowrap rounded-lg font-medium text-base leading-4 text-muted-foreground',
          'transition-[background-color,color,transform] motion-press',
          'hover:not-disabled:not-aria-pressed:bg-accent hover:not-disabled:not-aria-pressed:text-accent-foreground',
          'active:not-disabled:not-aria-pressed:bg-accent active:not-disabled:not-aria-pressed:text-accent-foreground',
          'active:not-disabled:transform-[scale(0.98)] motion-reduce:active:not-disabled:transform-none',
          'aria-pressed:bg-accent-strong aria-pressed:text-accent-foreground',
          PRESSED_DARK,
        ].join(' '),
        // The raised share chip's skin (Button's chip): the white card fill (the secondary grey in dark) under the ink,
        // its ring and drop, 8 px corners; under the pointer it lifts a pixel on the 150 ms curve and presses in to 98 %.
        // Pressed: the selected grey and its dark ink, no drop, no lift.
        outline: [
          'rounded-lg bg-secondary text-secondary-foreground',
          RAISED,
          'transition-[background-color,color,box-shadow,transform] motion-overlay',
          'hover:not-disabled:not-aria-pressed:transform-[translateY(-1px)]',
          'active:not-disabled:transform-[scale(0.98)]',
          'motion-reduce:hover:not-disabled:transform-none motion-reduce:active:not-disabled:transform-none',
          'aria-pressed:bg-accent-strong aria-pressed:text-accent-foreground aria-pressed:shadow-none',
          PRESSED_DARK,
        ].join(' '),
      },
      // Each look's box by size (the rows below): md the 28 px box, lg one control step up, 32 px.
      size: { md: '', lg: '' },
      // The quiet toggle's box: its own 6 px corners (pill, the default) or round (circle). The chip and the raised
      // look keep their own corners at every shape.
      shape: { pill: '', circle: '' },
    },
    compoundVariants: [
      {
        variant: ['default', 'muted'],
        shape: 'pill',
        size: 'md',
        class: 'h-7 min-w-7 px-1.5 gap-1.5 rounded-md whitespace-nowrap',
      },
      {
        variant: ['default', 'muted'],
        shape: 'pill',
        size: 'lg',
        class: 'h-8 min-w-8 px-2 gap-1.5 rounded-md whitespace-nowrap',
      },
      // The round box holding an initial: the same box, round, its initial at the button's 13 px medium type.
      {
        variant: ['default', 'muted'],
        shape: 'circle',
        size: 'md',
        class: 'size-7 rounded-full font-medium text-base leading-4',
      },
      {
        variant: ['default', 'muted'],
        shape: 'circle',
        size: 'lg',
        class: 'size-8 rounded-full font-medium text-base leading-4',
      },
      // The raised square: the quiet toggle's box, widening for words as it does.
      { variant: 'outline', size: 'md', class: 'h-7 min-w-7 px-1.5 gap-1.5 whitespace-nowrap' },
      { variant: 'outline', size: 'lg', class: 'h-8 min-w-8 px-2 gap-1.5 whitespace-nowrap' },
      { variant: 'chip', size: 'md', class: 'h-control-sm min-w-control-sm px-2.5 gap-1.5' },
      { variant: 'chip', size: 'lg', class: 'h-control-md min-w-control-md px-3 gap-1.5' },
      // On a touch screen the chip grows to the touch size, high and wide at least, as the filter pills do; the square
      // and round toggles keep their box under a tap area of the touch size.
      { variant: 'chip', class: `${TOUCH_BOX} touch:min-w-control-touch` },
      { variant: ['default', 'muted', 'outline'], class: TOUCH_HIT },
    ],
    defaultVariants: { variant: 'default', size: 'md', shape: 'pill' },
  },
);

/** Whether the toggle round an icon is pressed; null outside a ToggleButton (a caller's own toggle). */
const TogglePressed = createContext<boolean | null>(null);

/**
 * A button that stays pressed until it is pressed again: a view switch in a toolbar, a filter that holds. It holds one
 * `ToggleButtonIcon` (name it with `aria-label`), or words. `variant` default (the dark icon), muted (the grey one), chip
 * (a filter pill holding a short name, 28 px) or outline (the raised white square); `size` md (28 px, the default) or
 * lg (32 px); `shape="circle"` the round box holding an initial. With `asChild` your own element is the toggle.
 * Driven like Radix's Toggle: `pressed` / `defaultPressed` / `onPressedChange`, `disabled`; it reports its state in
 * `aria-pressed` and `data-state` (`on` / `off`). Click, Space and Enter flip it; disabled, none do. It never submits a
 * form. On a touch screen its tap area is 44 px by itself, no prop.
 */
export function ToggleButton({
  className,
  variant,
  size,
  shape,
  pressed,
  defaultPressed = false,
  onPressedChange,
  asChild,
  ...props
}: ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleButtonVariants>) {
  // The pressed state is read here too, so the icon inside can follow it (`ToggleButtonIcon pressedIcon`): the caller's
  // `pressed` when it holds it, else the toggle's own, started at `defaultPressed`.
  const [own, setOwn] = useState(defaultPressed);
  const on = pressed ?? own;
  return (
    <TogglePressed.Provider value={on}>
      <TogglePrimitive.Root
        data-slot="toggle-button"
        type="button"
        className={cn(toggleButtonVariants({ variant, size, shape }), className)}
        pressed={on}
        onPressedChange={(next) => {
          if (pressed === undefined) setOwn(next);
          onPressedChange?.(next);
        }}
        {...(asChild === undefined ? {} : { asChild })}
        {...props}
      />
    </TogglePressed.Provider>
  );
}

/** The props `ToggleButton` takes, by name. */
export type ToggleButtonProps = ComponentProps<typeof ToggleButton>;

/**
 * The toggle's icon: the pack's icon by its own name, in a 16 px box, in the toggle's own colour (it follows hover and
 * pressed). Decorative: the toggle carries the name. With `pressedIcon` it follows the toggle: `icon` while unpressed,
 * `pressedIcon` while pressed, swapped at once (hidden notes shown: `icon="eye-off" pressedIcon="eye"`); outside a
 * toggle, `icon` alone.
 */
export function ToggleButtonIcon({
  className,
  icon,
  pressedIcon,
  ink,
  ...props
}: Omit<ComponentProps<typeof ThemeGlyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /** The pack icon drawn instead while the toggle is pressed; none by default. */
  pressedIcon?: IconName;
  /** The icon's ink box inside its glyph box. A sizing detail, @internal. */
  ink?: ComponentProps<typeof ThemeGlyph>['ink'];
}) {
  const pressed = useContext(TogglePressed);
  return (
    <ThemeGlyph
      data-slot="toggle-button-icon"
      aria-hidden="true"
      icon={pressedIcon !== undefined && pressed === true ? pressedIcon : icon}
      box={{ w: 16, h: 16 }}
      {...(ink !== undefined ? { ink } : {})}
      className={cn('block shrink-0 overflow-hidden', className)}
      {...props}
    />
  );
}

/** The props `ToggleButtonIcon` takes, by name. */
export type ToggleButtonIconProps = ComponentProps<typeof ToggleButtonIcon>;
