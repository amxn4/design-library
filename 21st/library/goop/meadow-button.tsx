'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  Fragment,
  isValidElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useContext,
} from 'react';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';
import { Spinner } from '@/components/ui/goop/meadow/spinner';

const CHIP_DROP =
  'shadow-[0px_0px_0px_1px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_1px_1px_-0.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_3px_3px_-1.5px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_6px_6px_-3px_color-mix(in_srgb,var(--scrim)_24.5%,transparent),_0px_12px_12px_-6px_color-mix(in_srgb,var(--scrim)_16.3%,transparent),_0px_24px_24px_-12px_color-mix(in_srgb,var(--scrim)_16.3%,transparent)]';

/** The button's classes by variant and size, for a caller that draws its own button. */
export const buttonVariants = cva(
  [
    'group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap',
    // It never grows past its box: its words cut with an ellipsis there (`WORDS`, below), so long words never carry it
    // past a narrow column or card (the Try it sweep, 30 Nov: 223 px past a 320 px stage).
    'max-w-full',
    'cursor-pointer select-none font-medium text-base leading-4',
    'transition-[background-color,color,border-color,transform] motion-press',
    'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    // Disabled: no press, no hover wash, the arrow, and the whole button faded.
    'disabled:cursor-default disabled:opacity-50',
    // On a touch screen the button grows to the touch size, high and wide at least, its words centred.
    TOUCH_BOX,
    'touch:min-w-control-touch',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground',
        // The dark action over the outline one on the notes home: the strongest ink as its fill (white in dark) under
        // the opposite words; under the pointer and pressed the whole button at 90 %, its opacity alone on the 150 ms
        // curve (the press's shrink is not eased).
        inverse: [
          'bg-foreground-strong text-foreground-strong-ink',
          'transition-opacity motion-overlay',
          'hover:not-disabled:opacity-90 active:not-disabled:opacity-90',
        ].join(' '),
        outline: [
          'bg-card text-foreground dark:text-foreground-strong transition-opacity',
          'hover:not-disabled:bg-background active:not-disabled:bg-background',
          'dark:bg-accent',
          'dark:hover:not-disabled:bg-secondary dark:active:not-disabled:bg-secondary',
        ].join(' '),
        ghost: [
          'text-muted-foreground',
          'hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground',
          'active:not-disabled:bg-accent active:not-disabled:text-accent-foreground',
        ].join(' '),
        subtle: 'bg-accent-strong text-accent-foreground',
        // The settings page's grey action: the accent grey under the dark words, a step deeper under the pointer; in
        // dark the secondary grey, lighter under the pointer.
        secondary: [
          'bg-accent text-foreground',
          'hover:not-disabled:bg-accent-strong active:not-disabled:bg-accent-strong',
          'dark:bg-secondary',
          'dark:hover:not-disabled:tinted-strong-secondary dark:active:not-disabled:tinted-strong-secondary',
        ].join(' '),
        // The red action that deletes: the destructive fill under white words, its lighter red under the pointer.
        destructive: [
          'bg-destructive text-primary-foreground',
          'hover:not-disabled:bg-destructive-icon active:not-disabled:bg-destructive-icon',
        ].join(' '),
        // A row's green action: the deeper success green at 90 % under white words, 80 % under the pointer.
        success: [
          'bg-success-strong/90 text-primary-foreground',
          'hover:not-disabled:bg-success-strong/80 active:not-disabled:bg-success-strong/80',
        ].join(' '),
        // A text action: the accent blue words (and their icon) on no fill; nothing changes under the pointer.
        link: 'text-primary',
        // The raised share chip: the white card fill (the secondary grey in dark) under the ink, the layered drop, its
        // mark 6 px before the words; under the pointer it lifts a pixel on the 150 ms curve, as it presses in.
        chip: [
          'gap-1.5 bg-secondary text-secondary-foreground',
          CHIP_DROP,
          'motion-overlay hover:not-disabled:transform-[translateY(-1px)] motion-reduce:hover:not-disabled:transform-none',
        ].join(' '),
        nav: [
          'w-full justify-start text-start text-muted-foreground transition-none',
          'hover:not-disabled:bg-muted active:not-disabled:bg-muted',
        ].join(' '),
        text: 'text-muted-foreground hover:not-disabled:text-accent-foreground active:not-disabled:text-accent-foreground',
      },
      size: {
        sm: 'h-control-sm px-2.5 rounded-lg',
        md: 'h-control-sm px-2.5 rounded-lg',
        row: 'h-control-md px-2 gap-1 rounded-lg text-sm',
        page: 'h-control-lg px-4 rounded-lg font-semibold',
        lg: 'py-3 px-4 rounded-xl font-semibold',
        xl: 'py-3 px-4 rounded-xl font-semibold',
        inline: 'gap-1 font-semibold',
      },
      shape: {
        pill: 'rounded-full',
        rounded: '',
      },
    },
    compoundVariants: [
      {
        variant: [
          'inverse',
          'outline',
          'ghost',
          'subtle',
          'secondary',
          'destructive',
          'success',
          'link',
          'chip',
          'text',
        ],
        class: 'active:not-disabled:transform-[scale(0.98)] motion-reduce:active:not-disabled:transform-none',
      },
      // The filled button's words sit 6 px from its top and bottom (the same 28 px); the ghost and the selected look
      // are at least as wide as they are high and clip what overflows.
      { variant: 'primary', size: ['sm', 'md', 'inline'], class: 'py-1.5' },
      // The inline size is the text action's (no box, the words flush on their line): a look with a fill at rest keeps
      // the 28 px md box there, as a fill tight round its words reads as a smear, not a button (the Try it sweep, 1 Dec:
      // the filled button at inline shrank from 99×28 to 80×16). The text action, the quiet look and the bare word, with
      // no fill at rest, stay flush; the nav row draws its own box at every size.
      {
        variant: ['primary', 'inverse', 'outline', 'subtle', 'secondary', 'destructive', 'success', 'chip'],
        size: 'inline',
        class: 'h-control-sm px-2.5 rounded-lg font-medium',
      },
      { variant: ['ghost', 'subtle'], class: 'min-w-control-sm overflow-hidden' },
      { variant: 'outline', size: ['page', 'lg', 'xl'], class: 'border border-action-edge' },
      {
        variant: 'outline',
        size: ['sm', 'md', 'row', 'inline'],
        class: [
          'border border-action-edge [&:not(:is([data-slot=button-group],[data-slot=split-button])>*)]:border-0',
          CHIP_DROP,
          '[:is([data-slot=button-group],[data-slot=split-button])>&]:shadow-none',
        ].join(' '),
      },
      { variant: 'chip', size: ['sm', 'md', 'inline'], class: 'px-2 font-book' },
      {
        variant: 'nav',
        class: [
          'h-control-sm py-0 px-2 has-[>[data-slot=button-icon]]:ps-1.5 gap-0 rounded-md',
          'text-base leading-4 font-book focus-visible:-outline-offset-2',
        ].join(' '),
      },
      { variant: 'text', class: 'h-auto min-w-0 p-0 rounded-none text-base leading-4 font-medium' },
    ],
    defaultVariants: { variant: 'primary', size: 'md', shape: 'rounded' },
  },
);

/**
 * A button with words that runs an action, in several looks and sizes, on a page, in a row or in a sidebar; for an icon
 * alone use IconButton. Its words, and where they carry a count, a `ButtonLabel` holding the words and a `ButtonEnd`.
 * `variant`
 * primary (the default) for the main action, inverse for a solid dark one (white in dark), outline for a standing one
 * (a grey edge at the page and lg sizes, the raised chip's drop at the smaller ones: a dialog's Cancel, a toolbar),
 * ghost for a quiet one, subtle for the selected one of a row of filters, secondary for a settings page's grey action,
 * destructive for one that deletes, success for a row's green action (connect), link for a text action in the accent
 * blue, chip for a raised chip of a row of them (share to email, copy a link), nav for a sidebar's button row (the
 * sidebar's 28 px row at every size: the caller's width, grey words from the start, the muted wash under the pointer),
 * text for a bare word that acts (a count that opens its list: grey words, no fill, no inset, no height of its own);
 * `size` md (28 px, the default), row
 * (32 px, a list row's action), page (36 px, a page's own action, as a settings section draws it), lg (40 px; the
 * outline's 1 px edge makes it 42) or inline (no box: the words flush on their line, for the link beside a field's
 * label; a look with a fill at rest keeps the 28 px md box there); sm draws md and xl draws lg, so code written for the other theme keeps a real button. `shape` rounded (the
 * size's own corner, the default) or pill (a full round end). It is a `type="button"` unless you say otherwise, so it never submits a form by accident. With `asChild` it
 * draws its look on its one child (a link).
 * @compose
 * The button is as wide as its words wherever it stands; an action that fills its row takes the caller's class,
 * `className="w-full"`, and a settings section's pair of actions one width each, `className="w-32"`. A full-width pair,
 * the main one dark, stacks 12 px apart: `<div className="flex flex-col gap-3"><Button variant="inverse" size="lg">Start
 * a recording</Button><Button variant="outline" size="lg">Add a file</Button></div>`. `loading` while its action
 * runs: the theme's Spinner turns over its words, which stay laid out unseen so the button keeps its width; it keeps
 * its fill (not the disabled fade) and the keyboard focus, and takes no press until `loading` is false again
 * (`aria-busy`, `aria-disabled`); `loadingLabel` is what a reader hears beside its words (default "Loading"). With
 * `asChild` it marks the child busy and stops its presses; the child draws its own spinner. On a touch screen it is at least 44 px high and wide by
 * itself, no prop. A leading icon is the pack's `Glyph` before the words — the text action's
 * `<Button variant="link" size="inline"><Glyph icon="tabler-outline:circle-plus" aria-hidden="true" />Create</Button>` —
 * 4 px from them at the row and inline sizes.
 *
 * Raised chips stand in a wrapping row 6 px apart, each leading with the caller's own mark (a `ButtonIcon`, drawn in the
 * icon grey on a chip, or an element of your own in 16 px): `<div className="flex flex-wrap gap-1.5"><Button
 * variant="chip"><ButtonIcon icon="mail" />Email</Button></div>`.
 */
export function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  type,
  loading = false,
  loadingLabel = 'Loading',
  onClick,
  onKeyDown,
  children,
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the button's look on the one child element instead of a `button` (a link, a menu's trigger). */
    asChild?: boolean;
    /**
     * The button's action is running: a spinner over its words (the width kept), and no press reaches `onClick` or
     * submits; it keeps the focus.
     */
    loading?: boolean;
    /** What a reader hears beside the button's words while `loading` (default "Loading"). */
    loadingLabel?: string;
  }) {
  const look = cn(buttonVariants({ variant, size, shape }), className);
  const classes = loading ? atRest(cn(look, asChild ? BUSY_CHILD : BUSY)) : look;
  // Busy: a press (the pointer's, a key's, a form's Enter) is stopped before the caller's handler and before a submit
  // button submits; Enter and Space are stopped at the key too.
  const on = {
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      if (loading) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    },
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (loading && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
      onKeyDown?.(event);
    },
  };
  const busy = loading ? BUSY_MARKS : {};
  return (
    <ButtonLookContext.Provider value={{ size: size ?? 'md', variant: variant ?? 'primary' }}>
      {asChild ? (
        <Slot.Root data-slot="button" className={classes} {...on} {...props} {...busy}>
          {children}
        </Slot.Root>
      ) : (
        <button data-slot="button" type={type ?? 'button'} className={classes} {...on} {...props} {...busy}>
          {heldWords(children)}
          {loading ? (
            <span data-slot="button-spinner" className="absolute inset-0 flex items-center justify-center">
              <Spinner label={loadingLabel} className="me-0" />
            </span>
          ) : null}
        </button>
      )}
    </ButtonLookContext.Provider>
  );
}

/**
 * A busy button's classes: its own words and icon stay laid out but unseen (so the button keeps its width), the
 * spinner shows over them, centred, and the busy cursor stands in for the hand. With `asChild` the child keeps its
 * words (the button draws no spinner in a child it does not own).
 */
const BUSY = 'relative cursor-progress [&>:not([data-slot=button-spinner])]:opacity-0';
const BUSY_CHILD = 'cursor-progress';

/** A busy button's marks: busy, and taking no press, for a reader and for a caller's styles (`data-loading`). */
const BUSY_MARKS = { 'aria-busy': true, 'aria-disabled': true, 'data-loading': '' } as const;

/**
 * Every class word that answers the pointer's hover or press (the caller's too), taken out of a busy button's classes,
 * so its fill, wash, lift and press hold their rest look.
 */
const PRESS_WORD = /(^|:)(hover|active):/;
const atRest = (classes: string) =>
  classes
    .split(' ')
    .filter((word) => !PRESS_WORD.test(word))
    .join(' ');

/**
 * The button's words on one line, free to shrink below their length inside it, cut with an ellipsis where they would
 * leave it: a bare run of words is held in a span of these classes (`heldWords`), a `ButtonLabel` carries them itself.
 */
const WORDS = 'min-w-0 truncate';

/**
 * The children with each run of bare words (strings and numbers, a fragment's too) held in one span that cuts them
 * (`WORDS`), so long words end in an ellipsis inside the button, and a busy button's class hides them as it hides an
 * icon; a run stays one span, so a gapped button spaces it as before. A run of white space alone stays bare.
 */
function heldWords(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const close = () => {
    if (run.some((word) => String(word).trim() !== ''))
      out.push(
        <span key={`words-${out.length}`} className={WORDS}>
          {run}
        </span>,
      );
    else out.push(...run);
    run = [];
  };
  const walk = (nodes: ReactNode) => {
    for (const child of Children.toArray(nodes)) {
      if (typeof child === 'string' || typeof child === 'number') run.push(child);
      else if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) walk(child.props.children);
      else {
        close();
        out.push(child);
      }
    }
  };
  walk(children);
  close();
  return out;
}

type Look = { [Axis in 'size' | 'variant']: NonNullable<VariantProps<typeof buttonVariants>[Axis]> };

/** The button's look, for its icon: the row and inline sizes and the chip space their icon by their own gap. */
const ButtonLookContext = createContext<Look>({ size: 'md', variant: 'primary' });

/** The props `Button` takes, by name. */
export type ButtonProps = ComponentProps<typeof Button>;

export function ButtonLabel({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="button-label" className={cn(WORDS, className)} {...props} />;
}

/** The props `ButtonLabel` takes, by name. */
export type ButtonLabelProps = ComponentProps<typeof ButtonLabel>;

/** The button's trailing run inside its `ButtonLabel`: a count after the words, smaller and grey. */
export function ButtonEnd({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="button-end"
      className={cn('ms-1 text-xs leading-3.5 tracking-tight text-muted-foreground', className)}
      {...props}
    />
  );
}

/** The props `ButtonEnd` takes, by name. */
export type ButtonEndProps = ComponentProps<typeof ButtonEnd>;

/**
 * A pack icon in the button, before its words: the 16 px glyph the text action leads with, in the words' ink, 4 px
 * before them (the row and inline sizes' own gap; at the other sizes its own margin; on a chip, its 6 px gap and the
 * icon grey). Decorative: the words name the button. A `className` overrides its spacing (a `me-*` of your own), as after the words (`ms-1`).
 */
export function ButtonIcon({
  className,
  icon,
  box,
  ink,
  ...props
}: Omit<ComponentProps<typeof ThemeGlyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /** The glyph's box in CSS px, `{ w, h }`: 16 by 16 unless the caller sizes it. A sizing detail, @internal. */
  box?: { w: number; h: number };
  /** The icon's ink box inside its glyph box. A sizing detail, @internal. */
  ink?: ComponentProps<typeof ThemeGlyph>['ink'];
}) {
  const { size, variant } = useContext(ButtonLookContext);
  const chip = variant === 'chip';
  // the nav row's glyph: centred in its 28 px slot, 6 px off the words, in the icon grey (the sidebar row's own)
  const nav = variant === 'nav';
  const gapped = chip || nav || size === 'row' || size === 'inline';
  return (
    <ThemeGlyph
      data-slot="button-icon"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      box={box ?? ICON_BOX}
      {...(ink !== undefined ? { ink } : {})}
      className={cn('block shrink-0', !gapped && 'me-1', nav && 'me-1.5', (chip || nav) && 'text-icon', className)}
      {...props}
    />
  );
}

/** The props `ButtonIcon` takes, by name. */
export type ButtonIconProps = ComponentProps<typeof ButtonIcon>;

/** The icon's box: the 16 px glyph the text action's plus is drawn at. */
const ICON_BOX = { w: 16, h: 16 } as const;
