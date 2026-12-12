'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import '@/lib/goop/meadow/focus-modality';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { useNameTip } from '@/lib/goop/meadow/name-tip';
import { InRailColumn, InSidebarRail } from '@/lib/goop/meadow/sidebar-rail';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn } from '@/lib/goop/meadow/utils';
import { ShortcutKey } from '@/components/ui/goop/meadow/shortcut-key';
import { Spinner } from '@/components/ui/goop/meadow/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/goop/meadow/tooltip';

/** The button's look by its axes. */
export const iconButtonVariants = cva(
  [
    // `peer/icon-button`: a caption after it (IconButtonCaption) fades with it when it is disabled.
    'peer/icon-button relative flex shrink-0 items-center justify-center select-none',
    // On a touch screen its box stays as drawn and a tap area of the touch size (44 px) centres on it, painting nothing
    // (lib/touch-kit.ts); a caller standing two closer than that cuts the squares where they meet (`--touch-cut-*`).
    TOUCH_HIT,
    'text-muted-foreground transition-[color,background-color,scale] motion-overlay',
    'outline-none focus-keyboard:ring-2 focus-keyboard:ring-ring-quiet',
    'not-disabled:active:scale-98',
    'disabled:opacity-50',
  ].join(' '),
  {
    variants: {
      variant: {
        ghost: [
          'bg-transparent',
          'not-disabled:hover:bg-accent not-disabled:active:bg-accent data-[state=open]:bg-accent aria-pressed:bg-accent',
        ].join(' '),
        // The plain, filled, outline, primary and overlay looks are written on their own rows below, after the sizes,
        // so their inks and washes win at every size.
        plain: '',
        filled: '',
        outline: '',
        primary: '',
        overlay: '',
      },
      shape: {
        rounded: '',
        pill: 'rounded-full',
        // a split pill's leading half: round at its start, square where it meets the trailing half
        'pill-start': 'rounded-s-full',
        // its trailing half, the mirror
        'pill-end': 'rounded-e-full',
      },
      size: {
        xs: [
          'size-5 text-icon',
          'not-disabled:hover:text-icon-strong not-disabled:active:text-icon-strong',
          'data-[state=open]:text-icon-strong aria-pressed:text-icon-strong',
          'not-disabled:hover:bg-accent-strong not-disabled:active:bg-accent-strong data-[state=open]:bg-accent-strong aria-pressed:bg-accent-strong',
        ].join(' '),
        sm: [
          'size-6',
          'not-disabled:hover:text-accent-foreground not-disabled:active:text-accent-foreground',
          'data-[state=open]:text-accent-foreground aria-pressed:text-accent-foreground',
        ].join(' '),
        md: [
          'size-7',
          'not-disabled:hover:text-accent-foreground not-disabled:active:text-accent-foreground',
          'data-[state=open]:text-accent-foreground aria-pressed:text-accent-foreground',
        ].join(' '),
        lg: [
          'size-9 text-icon',
          'not-disabled:hover:text-muted-foreground not-disabled:active:text-muted-foreground',
          'data-[state=open]:text-muted-foreground aria-pressed:text-muted-foreground',
        ].join(' '),
        xl: 'size-10',
      },
    },
    compoundVariants: [
      { shape: 'rounded', size: ['xs', 'sm'], class: 'rounded-md' },
      { shape: 'rounded', size: ['md', 'lg'], class: 'rounded-lg' },
      { shape: 'rounded', size: 'xl', class: 'rounded-xl' },
      {
        variant: 'plain',
        class: [
          'bg-transparent text-icon',
          'not-disabled:hover:bg-transparent not-disabled:active:bg-transparent data-[state=open]:bg-transparent aria-pressed:bg-transparent',
          'not-disabled:hover:text-foreground not-disabled:active:text-foreground data-[state=open]:text-foreground aria-pressed:text-foreground',
        ].join(' '),
      },
      { variant: 'plain', shape: 'rounded', class: 'rounded-none focus-keyboard:rounded-md' },
      {
        variant: 'filled',
        class: [
          'bg-accent text-foreground dark:bg-secondary *:data-[slot=icon-button-icon]:opacity-60',
          'not-disabled:hover:bg-dot not-disabled:hover:text-foreground not-disabled:hover:scale-105',
          'not-disabled:hover:*:data-[slot=icon-button-icon]:opacity-80',
          'not-disabled:active:bg-dot not-disabled:active:text-foreground not-disabled:active:scale-95',
          'not-disabled:active:*:data-[slot=icon-button-icon]:opacity-80',
          'data-[state=open]:bg-dot data-[state=open]:text-foreground data-[state=open]:*:data-[slot=icon-button-icon]:opacity-80 aria-pressed:bg-dot aria-pressed:text-foreground aria-pressed:*:data-[slot=icon-button-icon]:opacity-80',
        ].join(' '),
      },
      // The other theme's outline, as Meadow's outline Button draws its standing action: the card fill inside a 1 px
      // edge of the action grey (#afafaf), the icon in the text colour; under the pointer, pressed, open or held on,
      // the page's own ground (#fafafa). In dark the accent fill (#2e2e2e) and the strong white ink, the secondary grey
      // (#454545) under the pointer. Each state is named, so no size's own wash or ink shows through.
      {
        variant: 'outline',
        class: [
          'border border-action-edge bg-card text-foreground dark:bg-accent dark:text-foreground-strong',
          'not-disabled:hover:bg-background not-disabled:active:bg-background data-[state=open]:bg-background aria-pressed:bg-background',
          'not-disabled:hover:text-foreground not-disabled:active:text-foreground data-[state=open]:text-foreground aria-pressed:text-foreground',
          'not-disabled:hover:dark:bg-secondary not-disabled:active:dark:bg-secondary data-[state=open]:dark:bg-secondary aria-pressed:dark:bg-secondary',
          'not-disabled:hover:dark:text-foreground-strong not-disabled:active:dark:text-foreground-strong data-[state=open]:dark:text-foreground-strong aria-pressed:dark:text-foreground-strong',
        ].join(' '),
      },
      {
        variant: 'primary',
        class: [
          'bg-primary text-primary-foreground not-disabled:active:scale-100',
          'not-disabled:hover:bg-primary not-disabled:active:bg-primary data-[state=open]:bg-primary aria-pressed:bg-primary',
          'not-disabled:hover:text-primary-foreground not-disabled:active:text-primary-foreground data-[state=open]:text-primary-foreground aria-pressed:text-primary-foreground',
        ].join(' '),
      },
      // The other theme's overlay, a media player's quiet button on the caller's dark surface: no fill, the white ink
      // at 75 % in both modes; the white tint (8 %) under the pointer, pressed, open, held on and on a keyboard focus.
      {
        variant: 'overlay',
        class: [
          'bg-transparent text-primary-foreground/75 focus-keyboard:bg-tint-on-fill',
          'not-disabled:hover:bg-tint-on-fill not-disabled:active:bg-tint-on-fill data-[state=open]:bg-tint-on-fill aria-pressed:bg-tint-on-fill',
          'not-disabled:hover:text-primary-foreground/75 not-disabled:active:text-primary-foreground/75 data-[state=open]:text-primary-foreground/75 aria-pressed:text-primary-foreground/75',
        ].join(' '),
      },
      // The split pill's outline halves draw no edge where they meet: side by side they read as one pill.
      { variant: 'outline', shape: 'pill-start', class: 'border-e-0' },
      { variant: 'outline', shape: 'pill-end', class: 'border-s-0' },
    ],
    defaultVariants: { variant: 'ghost', shape: 'rounded', size: 'md' },
  },
);

type IconButtonSize = NonNullable<VariantProps<typeof iconButtonVariants>['size']>;

// The icon's box by the button's size: what `IconButtonIcon` draws at unless the caller sizes it.
const ICON_BOX: Record<IconButtonSize, number> = { xs: 16, sm: 16, md: 16, lg: 22, xl: 20 };

const ICON_INK: Partial<Record<IconButtonSize, { w: number; h: number; strokeWidth: number }>> = {
  xl: { w: 12, h: 12, strokeWidth: 2 },
};

const IconButtonContext = createContext<IconButtonSize>('md');

/**
 * A busy button's classes: what it holds stays laid out but unseen (the button keeps its box), the spinner shows in the
 * icon's place, and the busy cursor stands in for the hand. With `asChild` the child keeps its icon.
 */
const BUSY = 'cursor-progress [&>:not([data-slot=icon-button-spinner])]:invisible';
const BUSY_CHILD = 'cursor-progress';

/** A busy button's marks: busy, and taking no press, for a reader and for a caller's styles (`data-loading`). */
const BUSY_MARKS = { 'aria-busy': true, 'aria-disabled': true, 'data-loading': '' } as const;

/** Every class word that answers the pointer's hover or press: taken off a busy button, which holds its rest look. */
const PRESS_WORD = /(^|:)(hover|active):/;
const atRest = (classes: string) =>
  classes
    .split(' ')
    .filter((word) => !PRESS_WORD.test(word))
    .join(' ');

/** A shortcut's keys after the tooltip's words, 4 px apart. */
const TIP_KEYS = 'flex items-center gap-1';

/** Whether children hold words: a run of text, or a plain element (a `span`); an icon part is none. */
const holdsWords = (children: ReactNode): boolean =>
  Children.toArray(children).some((child) =>
    typeof child === 'string' || typeof child === 'number'
      ? String(child).trim() !== ''
      : isValidElement(child) && typeof child.type === 'string',
  );

/**
 * A preview attribute JSX accepts but no exported type names, so your editor never offers it; read here and kept off
 * the page. `data-tooltip-still`: the tooltip held shown and still, a picture of it (the gallery's cell), portalled into
 * `data-tooltip-container` when one is given.
 */
type Preview = { 'data-tooltip-still'?: boolean; 'data-tooltip-container'?: HTMLElement | null };

/** A held picture's handlers stop Radix's own (dismissal); written outside the render. */
const hold = (event: Event) => event.preventDefault();

/**
 * A button whose one visible label is a pack icon, for toolbars, rows and headers, with a spoken name; with words use
 * Button. Its icon is an `IconButtonIcon`, its name the required `aria-label`. Enter and
 * Space press it; it takes the keyboard focus ring and the disabled fade by itself. `asChild` draws the same look on
 * the one child (a link, a menu's trigger), which then carries the name. `variant` ghost (the default), plain or filled
 * are Meadow's own; the other theme's outline, primary and overlay draw Meadow's nearest look, and its `shape`
 * pill-start and pill-end the two halves of a split pill.
 * Its name shows as a tooltip under the mouse (after 400 ms) and on a keyboard focus (at once), never on touch or while
 * the menu it opens is open, above the button: `tooltip="Other words"` shows other words, `tooltipKeys={['⌘', 'K']}`
 * adds a shortcut's keys after them, `tooltip={false}` shows none (for another side, wrap it in your own Tooltip). A
 * screen reader hears the name once. On a touch screen it keeps its box and takes a 44 px tap area by itself, centred
 * on it.
 * `loading` while its action runs: the Spinner takes the icon's place in the same box, the button keeps its look at
 * rest and the keyboard focus, and takes no press until `loading` is false (`aria-busy`, `aria-disabled`; its name gains
 * `loadingLabel`, default "Loading").
 */
export function IconButton({
  className,
  variant,
  shape,
  size,
  asChild = false,
  tooltip,
  tooltipKeys,
  loading = false,
  loadingLabel = 'Loading',
  onClick,
  onKeyDown,
  ...rest
}: ComponentProps<'button'> &
  VariantProps<typeof iconButtonVariants> & {
    /** The button's name: a glyph-only control has no words to be named by. */
    'aria-label': string;
    /** Render the button's look on the one child element instead of a `button` (a link, a menu's trigger). */
    asChild?: boolean;
    /**
     * The tooltip: the button's `aria-label` when left out; other words; `false` for none. A button that shows words of
     * its own shows none.
     */
    tooltip?: string | false;
    /** A shortcut's keys after the tooltip's words (`['⌘', 'K']`). */
    tooltipKeys?: readonly string[];
    /**
     * The button's action is running: the spinner in the icon's place, and no press reaches `onClick`; it keeps the
     * focus.
     */
    loading?: boolean;
    /** What a reader hears after the button's name while `loading`. */
    loadingLabel?: string;
  }) {
  const {
    'data-tooltip-still': still = false,
    'data-tooltip-container': container,
    ...props
  } = rest as typeof rest & Preview;
  // in a rail, unsized, it is the rail's 36 px control (the owner's 3 Dec review: the rail's search drew 28 px)
  const collapsedRail = useContext(InSidebarRail);
  const railColumn = useContext(InRailColumn);
  const sized: IconButtonSize | undefined = size ?? (collapsedRail || railColumn ? 'lg' : undefined);
  const drawn = cn(iconButtonVariants({ variant, shape, size: sized }), className);
  const classes = loading ? atRest(cn(drawn, asChild ? BUSY_CHILD : BUSY)) : drawn;
  // Busy: a press (the pointer's, a key's, a form's Enter) is stopped before the caller's handler.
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
  const busy = loading ? { ...BUSY_MARKS, 'aria-label': `${props['aria-label']}, ${loadingLabel}` } : {};
  const held =
    asChild && isValidElement(props.children)
      ? (props.children as ReactElement<{ children?: ReactNode }>).props.children
      : props.children;
  const tip = useNameTip({
    name: props['aria-label'],
    words: tooltip === false ? undefined : tooltip,
    keys: tooltipKeys,
    off: tooltip === false || holdsWords(held),
  });
  const button = asChild ? (
    <Slot.Root data-slot="icon-button" className={classes} {...on} {...props} {...busy} />
  ) : (
    <button data-slot="icon-button" type="button" className={classes} {...on} {...props} {...busy}>
      {props.children}
      {loading ? (
        <span data-slot="icon-button-spinner" className="absolute inset-0 flex items-center justify-center">
          <Spinner size="md" aria-hidden="true" />
        </span>
      ) : null}
    </button>
  );
  return (
    <IconButtonContext.Provider value={sized ?? 'md'}>
      {!tip.drawn ? (
        button
      ) : (
        <Tooltip {...(still ? { open: true } : {})}>
          {/* the tooltip's state is not written on the button: a caller's (a menu's trigger) still is */}
          <TooltipTrigger {...{ asChild: true }} data-state={undefined} {...tip.trigger}>
            {button}
          </TooltipTrigger>
          <TooltipContent
            {...tip.content}
            {...(container !== undefined ? { container } : {})}
            {...(still ? { avoidCollisions: false, onEscapeKeyDown: hold, onPointerDownOutside: hold } : {})}
          >
            {tip.words}
            {tooltipKeys?.length ? (
              <span className={TIP_KEYS}>
                {tooltipKeys.map((key) => (
                  <ShortcutKey key={key}>{key}</ShortcutKey>
                ))}
              </span>
            ) : null}
          </TooltipContent>
        </Tooltip>
      )}
    </IconButtonContext.Provider>
  );
}

/** The props `IconButton` takes, by name. */
export type IconButtonProps = ComponentProps<typeof IconButton>;

/**
 * The single icon inside an IconButton; name the button with aria-label, not the icon.
 *
 * The pack's icon by its own name, in a 16 px box (22 px on the `lg` button, 20 px on the `xl` one, where it draws 12 px
 * across with 2 px strokes). Decorative: the button carries the name.
 */
export function IconButtonIcon({
  className,
  icon,
  box,
  ink,
  ...props
}: Omit<ComponentProps<typeof ThemeGlyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /** The glyph's box in CSS px, `{ w, h }`: 16 by 16 (22 by 22 on `lg`, 20 by 20 on `xl`) unless the caller sizes it. */
  box?: { w: number; h: number };
  /** The icon's ink box inside its glyph box. A sizing detail, @internal. */
  ink?: ComponentProps<typeof ThemeGlyph>['ink'];
}) {
  const size = useContext(IconButtonContext);
  const side = ICON_BOX[size];
  const drawn = ink ?? ICON_INK[size];
  return (
    <ThemeGlyph
      data-slot="icon-button-icon"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      box={box ?? { w: side, h: side }}
      {...(drawn !== undefined ? { ink: drawn } : {})}
      className={cn('block shrink-0', className)}
      {...props}
    />
  );
}

/** The props `IconButtonIcon` takes, by name. */
export type IconButtonIconProps = ComponentProps<typeof IconButtonIcon>;

/**
 * The small caption under an icon button: the key that does the same (`ESC` under a close), 11 px bold and spaced out
 * a little, in the icon grey; placed right after a disabled button, it fades with it. It is silent to a screen reader (`aria-hidden`): the button carries its own name, and its
 * key in `aria-keyshortcuts`.
 * @compose
 * Stand the button and its caption in a column, 6 px apart:
 * `<div className="flex flex-col items-center gap-1.5"><IconButton variant="filled" size="xl" shape="pill"
 * aria-label="Close" aria-keyshortcuts="Escape" onClick={onClose}><IconButtonIcon icon="x" /></IconButton>
 * <IconButtonCaption>ESC</IconButtonCaption></div>`. The Escape key itself is the layer's (a dialog or a sheet closes
 * on it): the caption only says so.
 */
export function IconButtonCaption({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="icon-button-caption"
      aria-hidden="true"
      className={cn(
        'text-xs leading-3.5 font-bold tracking-wider text-icon peer-disabled/icon-button:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

/** The props `IconButtonCaption` takes, by name. */
export type IconButtonCaptionProps = ComponentProps<typeof IconButtonCaption>;
