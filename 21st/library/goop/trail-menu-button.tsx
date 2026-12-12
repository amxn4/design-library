'use client';

// The menu button: the TRIGGER of a menu, with a workspace's tile and/or words and a trailing chevron. It is the
// trigger alone: a menu library's trigger goes around it (`<DropdownMenuTrigger asChild>`), which sets its `data-state`
// and `aria-expanded`; the menu it opens is not part of this component. Four looks on two axes:
//   shape rounded, a workspace switcher: the tile (the theme's solid square Avatar, imported) and the chevron; alone 28
//   px high, 10 px corners, 5 px before the tile and 8 px after the chevron, 6 px between, the accent wash on hover,
//   pressed and open; with its name (`MenuButtonLabel`) 8 px corners, 4 / 6 px, a paler wash, 13 px words at weight 550
//   on a 24 px line, and no wash while open;
//   shape pill (the default), the transparent pill: size md (the default) a page heading's 28 px trigger, 8 px either
//   side, 13 px words at 500 (`MenuButtonLabel`), the chevron 8 px after them; size sm a composer's 24 px trigger, 4 /
//   6 px, 12 px grey words at 500 written straight in the button, a 14 px icon before them (`MenuButtonIcon`) and the
//   chevron 5 px after. Each pill darkens its words onto its own wash on hover, pressed and open;
//   shape circle, the help trigger: a 24 px disc on the theme's grey, ringed 1 px with the control's soft shadow,
//   holding a 14 px icon alone (`MenuButtonIcon`, the pack's question mark) and no chevron; 6 % black over the disc on
//   hover, pressed and open (its own opaque grey in dark), the icon darkening; disabled fades the icon, never the disc.
//   One button draws both;
//   shape icon, the ellipsis trigger (28 px; size lg 32 px): a round icon-only button, transparent at rest, no chevron:
//   the theme's quiet round IconButton, composed (`IconButton variant="ghost" shape="pill"`); its own are the 32 px box
//   with its 13 px type and 16 px icon, and a 0.6 disabled fade where the IconButton's is 0.5.
// The size axis applies to the pill and the icon shape. The chevron and icons are the pack's outline icons, stroked in
// the text colour.
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ComponentProps, createContext, type ReactNode, useContext } from 'react';
import { titleWhenWordsCut, withWords } from '@/lib/goop/trail/button-kit';
import { ThemeGlyph as Glyph } from '@/lib/goop/trail/glyph';
import type { IconName } from '@/lib/goop/trail/glyph-ink';
import { boxInk } from '@/lib/goop/trail/icon-box';
import { tileLetters } from '@/lib/goop/trail/tile-letters';
import { TOUCH_BOX, TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';
import { Avatar } from '@/components/ui/goop/trail/avatar';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';

/** Words written straight in, on one line, free to shrink inside the button, cut with an ellipsis. */
const WORDS = 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap [&_br]:hidden';

/** One look of the button's two axes, every axis resolved. */
type Cell = { shape: 'pill' | 'rounded' | 'circle' | 'icon'; size: 'sm' | 'md' | 'lg' };

/** The button, by look. */
export const menuButtonVariants = cva(
  [
    'group/menu-button flex items-center shrink-0 min-w-0 whitespace-nowrap select-none',
    // It hugs its words wherever it is placed: a flex column, grid cell or card never stretches it (a full-width one is
    // the caller's `w-full`, which wins the merge), and it is never wider than its box, where its words cut with an
    // ellipsis (`MenuButtonLabel`'s, and the span around words written straight in).
    'w-fit max-w-full',
    'transition-[background-color,color] motion-enter hover:motion-press active:motion-press',
    'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
  ].join(' '),
  {
    variants: {
      shape: {
        // The workspace switcher: its tile alone; with a name beside it, the second frame (`has-…`).
        rounded: [
          'h-control-sm gap-1.5 overflow-hidden text-ellipsis text-secondary-foreground',
          'rounded-card ps-1 pe-2',
          'hover:bg-accent active:bg-accent data-[state=open]:bg-accent',
          'has-[>[data-slot=menu-button-label]]:rounded-lg has-[>[data-slot=menu-button-label]]:ps-1',
          'has-[>[data-slot=menu-button-label]]:pe-1.5',
          'has-[>[data-slot=menu-button-label]]:hover:bg-muted',
          'has-[>[data-slot=menu-button-label]]:active:bg-muted',
          'has-[>[data-slot=menu-button-label]]:data-[state=open]:bg-transparent',
          'disabled:opacity-disabled-soft',
        ].join(' '),
        // The see-through pill on its transparent hairline edge, its words at 500 on the normal line. Disabled, it takes
        // no wash under the pointer and still darkens its words (the 24 px pill's hover and press read disabled).
        pill: [
          'justify-center rounded-pill border-half border-transparent',
          'text-sm leading-auto font-medium text-center',
          'disabled:opacity-disabled-soft',
        ].join(' '),
        // The help trigger: the disc's grey and its 1 px ring (the control's drop under it); the wash is 6 % black over
        // the grey (accent-strong), in dark the button's own grey (secondary). Disabled, the glyph fades (MenuButtonIcon).
        circle: [
          'grid justify-center justify-items-center relative size-control-xs px-0.5 rounded-full',
          'border-half border-transparent text-sm font-medium text-secondary-foreground',
          'bg-muted shadow-lift',
          'hover:not-disabled:tinted-strong-muted active:not-disabled:tinted-strong-muted data-[state=open]:tinted-strong-muted',
          'hover:text-accent-foreground active:text-accent-foreground data-[state=open]:text-accent-foreground',
          // The dark ring and lift, both from tokens (the badge's): a 1 px ring in accent-strong over the dark shadow-xs.
          'dark:shadow-xs dark:ring dark:ring-accent-strong',
        ].join(' '),
        // The ellipsis trigger: the theme's IconButton draws it (`MenuButton` composes the atom; MENU_BUTTON_ICON below).
        icon: '',
      },
      // lg is the icon shape's 32 px (a pill or a switcher at lg draws its md look)
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      {
        shape: 'pill',
        size: ['md', 'lg'],
        class: [
          'h-control-sm px-2 text-secondary-foreground',
          'hover:not-disabled:bg-tint hover:text-accent-foreground',
          'active:not-disabled:bg-tint active:text-accent-foreground',
          'data-[state=open]:bg-tint data-[state=open]:text-accent-foreground',
        ].join(' '),
      },
      {
        shape: 'pill',
        size: 'sm',
        class: [
          'h-control-xs min-w-control-xs ps-1 pe-1.5 text-muted-foreground',
          'hover:not-disabled:bg-tint-strong hover:text-accent-foreground',
          'active:not-disabled:bg-tint-strong active:text-accent-foreground',
          'data-[state=open]:bg-tint-strong data-[state=open]:text-accent-foreground',
        ].join(' '),
      },
      // On a touch screen (lib/touch-kit.ts): the switcher and the pills grow to the touch size, as the Button does
      // (the switcher clips its words, so a tap area could not reach past it); the help disc keeps its box under a tap
      // area of the touch size, as the IconButton does. The icon shape is the IconButton's own.
      { shape: ['rounded', 'pill'], class: TOUCH_BOX },
      { shape: 'circle', class: TOUCH_HIT },
    ],
    defaultVariants: { shape: 'pill', size: 'md' },
  },
);

/**
 * The name beside the tile and the heading pill's words: their own type, by look. Always on one line: a line break a
 * caller writes in the words is hidden, and the words cut with the ellipsis.
 */
const menuButtonLabelVariants = cva('min-w-0 overflow-hidden text-ellipsis text-left [&_br]:hidden', {
  variants: {
    shape: {
      rounded: 'text-base leading-6 font-medium tracking-tight text-secondary-foreground',
      pill: 'text-base leading-auto font-medium',
      // the help disc and the ellipsis hold no words (an aria-label names them)
      circle: '',
      icon: '',
    },
    size: { sm: '', md: '', lg: '' },
  },
  // The 24 px pill's words are the button's own 12 px (written straight in it; a label there adds no type).
  compoundVariants: [{ shape: 'pill', size: 'sm', class: 'text-sm' }],
  defaultVariants: { shape: 'pill', size: 'md' },
});

/** The chevron: its distance from the words and its colour, by look. */
const menuButtonChevronVariants = cva('shrink-0 overflow-hidden', {
  variants: {
    shape: {
      // The tile's grey (a touch lighter beside the name).
      rounded: 'stroke-muted-foreground group-has-[>[data-slot=menu-button-label]]/menu-button:stroke-muted-foreground',
      pill: [
        'transition-[stroke] motion-enter',
        'group-hover/menu-button:motion-press group-active/menu-button:motion-press group-focus/menu-button:motion-press',
      ].join(' '),
      // the help disc and the ellipsis draw no chevron
      circle: '',
      icon: '',
    },
    size: { sm: '', md: '', lg: '' },
  },
  compoundVariants: [
    { shape: 'pill', size: ['md', 'lg'], class: 'ms-2 stroke-muted-foreground' },
    {
      shape: 'pill',
      size: 'sm',
      class: [
        'ms-1 stroke-muted-foreground',
        'group-hover/menu-button:stroke-accent-foreground group-active/menu-button:stroke-accent-foreground',
        'group-data-[state=open]/menu-button:stroke-accent-foreground',
      ].join(' '),
    },
  ],
  defaultVariants: { shape: 'pill', size: 'md' },
});

/**
 * The chevron's box and ink: 8 × 8 beside the tile, 8 × 9 in a pill (the same 7.38 × 4.35 px ink). The pack's 1.23 px
 * stroke is drawn at 1.45 so the chevron has the weight of a filled drawing at this size.
 */
const CHEVRON = {
  rounded: { box: { w: 8, h: 8 }, ink: { x: 0.48, y: 1.85, w: 7.38, h: 4.35, strokeWidth: 1.45 } },
  pill: { box: { w: 8, h: 9 }, ink: { x: 0.48, y: 2.35, w: 7.38, h: 4.35, strokeWidth: 1.45 } },
} as const;

/**
 * The ellipsis trigger's own classes over the composed IconButton's (ghost, pill, md): a 0.6 disabled fade (the
 * IconButton's is the theme's 0.5) and, at lg, the 32 px box and the 13 px type.
 */
const MENU_BUTTON_ICON = cva('disabled:opacity-disabled-soft', {
  variants: { size: { sm: '', md: '', lg: 'h-control-md min-w-control-md text-base' } },
  defaultVariants: { size: 'md' },
});

/**
 * The wordless shapes take their name by type: the help disc and the ellipsis hold a glyph alone, so an `aria-label`
 * is required there; the worded shapes are named by their words (or by an `aria-label` a caller adds).
 */
type MenuButtonName =
  | {
      /** `pill` (the default) and `rounded` hold words; `circle` (the help disc) and `icon` hold an icon alone. */
      shape: 'circle' | 'icon';
      /** The button's name for assistive technology: required on the help disc and the icon shape, which hold no words. */
      'aria-label': string;
    }
  | { shape?: 'pill' | 'rounded' | null };

/** The button's look, handed to its words so a caller writes the axes once. */
const MenuButtonContext = createContext<Cell>({ shape: 'pill', size: 'md' });

/** An icon's ink in its 14 px box, by look: the 24 px pill's cube, the help disc's question mark. */
const ICON_INK = {
  cube: { x: 1.75, y: 1.05, w: 10.5, h: 11.91 },
  // its filled mark weighs 1.14 times the pack's stroke at this ink, so 1.28 px
  question: { x: 4.42, y: 2.62, w: 5.2, h: 8.75, strokeWidth: 1.28 },
  // The ellipsis's dots in the 14 px box and in the 16 px one.
  dots: { x: 1.31, y: 5.69, w: 11.38, h: 2.63 },
  'dots-lg': { x: 1.5, y: 6.5, w: 13, h: 3 },
} as const;

/** The icon's box: 14 px, 16 px in the large ellipsis. */
const ICON_BOX = { md: { w: 14, h: 14 }, lg: { w: 16, h: 16 } } as const;

/**
 * The button a menu opens from, shown as words, a workspace's tile or an icon; use it as the trigger of a DropdownMenu.
 * A button that opens a menu: `shape="rounded"` a workspace switcher (a `MenuButtonAvatar`, and its name in a
 * `MenuButtonLabel` or an `aria-label` when the tile stands alone), `shape="pill"` (the default) words in a see-through
 * pill — `size="md"` (default, 28 px) a heading's words in a `MenuButtonLabel`, `size="sm"` (24 px) words written
 * straight in with an optional `MenuButtonIcon` before them; `shape="circle"` the 24 px help disc holding a
 * `MenuButtonIcon` alone, named by an `aria-label`, with no chevron; `shape="icon"` the round glyph-only trigger (the
 * theme's quiet IconButton, composed: a `MenuButtonIcon` alone, named by an `aria-label`, no chevron), 28 px or
 * `size="lg"` 32 px. The chevron is its own. Put a menu library's
 * trigger round it (`asChild` there): it sets `data-state` (the open look) and `aria-expanded`; `asChild` here renders
 * the look on the one child element.
 */
export function MenuButton({
  className,
  shape,
  size,
  asChild = false,
  children,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof menuButtonVariants> & MenuButtonName & { asChild?: boolean }) {
  const cell: Cell = { shape: shape ?? 'pill', size: size ?? 'md' };
  if (cell.shape === 'icon')
    return (
      <MenuButtonContext.Provider value={cell}>
        <IconButton
          variant="ghost"
          shape="pill"
          size="md"
          {...{ asChild: asChild }}
          data-slot="menu-button"
          data-shape={cell.shape}
          data-size={cell.size}
          aria-haspopup="menu"
          className={cn(MENU_BUTTON_ICON({ size: cell.size }), className)}
          {...(props as Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size'>)}
        >
          {children}
        </IconButton>
      </MenuButtonContext.Provider>
    );
  const classes = cn(menuButtonVariants(cell), className);
  const chevron =
    cell.shape === 'circle' ? null : (
      <Glyph
        data-slot="menu-button-indicator"
        aria-hidden="true"
        icon="chevron-down"
        box={CHEVRON[cell.shape === 'rounded' ? 'rounded' : 'pill'].box}
        ink={CHEVRON[cell.shape === 'rounded' ? 'rounded' : 'pill'].ink}
        className={menuButtonChevronVariants(cell)}
      />
    );
  return (
    <MenuButtonContext.Provider value={cell}>
      {asChild ? (
        <Slot.Root
          data-slot="menu-button"
          data-shape={cell.shape}
          data-size={cell.size}
          aria-haspopup="menu"
          className={classes}
          {...props}
          onPointerEnter={(event) => {
            titleWhenWordsCut(event.currentTarget);
            props.onPointerEnter?.(event as Parameters<NonNullable<typeof props.onPointerEnter>>[0]);
          }}
        >
          <Slot.Slottable>{children}</Slot.Slottable>
          {chevron}
        </Slot.Root>
      ) : (
        <button
          type="button"
          data-slot="menu-button"
          data-shape={cell.shape}
          data-size={cell.size}
          aria-haspopup="menu"
          className={classes}
          {...props}
          onPointerEnter={(event) => {
            titleWhenWordsCut(event.currentTarget);
            props.onPointerEnter?.(event);
          }}
        >
          {withWords(children, WORDS)}
          {chevron}
        </button>
      )}
    </MenuButtonContext.Provider>
  );
}

/** The props `MenuButton` takes, by name. */
export type MenuButtonProps = ComponentProps<typeof MenuButton>;

/**
 * The workspace's (or a person's) tile: the theme's solid square Avatar at 20 px, its initials or picture inside, its
 * own colour as `fill`. A picture of what the button names, so it is hidden from a screen reader. Initials (or a name)
 * written as its words keep 11 px; a pair too wide for the tile shows its first letter alone, by one static rule
 * (lib/tile-letters.ts), so a name draws the same letters on every tile and every render.
 */
export function MenuButtonAvatar({
  children,
  ...props
}: Omit<Extract<ComponentProps<typeof Avatar>, { variant: 'solid' }>, 'variant' | 'shape' | 'size'>) {
  return (
    <Avatar variant="solid" shape="square" size="sm" aria-hidden="true" {...props}>
      {typeof children === 'string' ? tileLetters(children) : children}
    </Avatar>
  );
}

/** The props `MenuButtonAvatar` takes, by name. */
export type MenuButtonAvatarProps = ComponentProps<typeof MenuButtonAvatar>;

/** The button's words where they carry their own type: a workspace's name, a heading. */
export function MenuButtonLabel({ className, ...props }: ComponentProps<'span'>) {
  const cell = useContext(MenuButtonContext);
  return <span data-slot="menu-button-label" className={cn(menuButtonLabelVariants(cell), className)} {...props} />;
}

/** The props `MenuButtonLabel` takes, by name. */
export type MenuButtonLabelProps = ComponentProps<typeof MenuButtonLabel>;

/**
 * An optional ink box in the 14 px box, in CSS px (`data-ink` on the part), for fine-tuning an icon's size. An
 * attribute JSX accepts but no exported type names, so your editor never offers it; read here and kept off the page.
 */
type Measured = { 'data-ink'?: { x: number; y: number; w: number; h: number; strokeWidth?: number } };

/**
 * An icon before the words: the pack's icon by its name (for example `box`), in a 14 px holder 6 px off them, in the
 * words' colour, darkening with them. Decorative: the words name the button. In the help disc (`shape="circle"`) it is
 * the button's only content, centred, in its own grey that darkens with the wash and fades when the button is disabled.
 * In the ellipsis (`shape="icon"`) it is the composed IconButton's icon (its colours), in a 14 px holder, 16 px at lg.
 * The chevron is the root's own, drawn after the words: never pass a chevron here.
 */
export function MenuButtonIcon({
  className,
  icon,
  ...rest
}: Omit<ComponentProps<'span'>, 'children'> & {
  /** Classes added to the glyph's holder; its box and ink are already set. */
  className?: string;
  /** A pack icon name. */
  icon: IconName;
}): ReactNode {
  const { 'data-ink': ink, ...props } = rest as typeof rest & Measured;
  const cell = useContext(MenuButtonContext);
  const disc = cell.shape === 'circle';
  if (cell.shape === 'icon') {
    const lg = cell.size === 'lg';
    return (
      <span
        data-slot="menu-button-icon"
        className={cn('flex items-center justify-center', lg ? 'size-4' : 'size-3.5', className)}
        {...props}
      >
        <IconButtonIcon
          icon={icon}
          box={lg ? ICON_BOX.lg : ICON_BOX.md}
          // a small icon (an arrow, a check) keeps the pack's own size in the box (lib/icon-box.ts)
          ink={ink ?? boxInk(icon, ICON_INK[lg ? 'dots-lg' : 'dots'], lg ? ICON_BOX.lg : ICON_BOX.md)}
          className={lg ? 'size-4' : undefined}
        />
      </span>
    );
  }
  return (
    <span
      data-slot="menu-button-icon"
      className={cn('flex items-center justify-center size-3.5', !disc && 'me-1.5', className)}
      {...props}
    >
      <Glyph
        aria-hidden="true"
        icon={icon}
        box={ICON_BOX.md}
        // a small icon keeps the pack's own size, unless the ink draws it smaller (the disc's question mark)
        ink={ink ?? boxInk(icon, disc ? ICON_INK.question : ICON_INK.cube, ICON_BOX.md)}
        className={cn(
          'shrink-0',
          disc && [
            'stroke-muted-foreground transition-[stroke] motion-enter group-disabled/menu-button:opacity-disabled-soft',
            'group-hover/menu-button:stroke-accent-foreground group-active/menu-button:stroke-accent-foreground',
            'group-data-[state=open]/menu-button:stroke-accent-foreground',
          ],
        )}
      />
    </span>
  );
}

/** The props `MenuButtonIcon` takes, by name. */
export type MenuButtonIconProps = ComponentProps<typeof MenuButtonIcon>;
