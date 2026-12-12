'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import { cutUnderAPixel, titleWhenCut } from '@/lib/goop/meadow/cut-title';
import '@/lib/goop/meadow/focus-modality';
import { type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX, TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn, partType } from '@/lib/goop/meadow/utils';
import { Avatar } from '@/components/ui/goop/meadow/avatar';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';

/** Words written straight in, on one line, free to shrink inside the button, cut with an ellipsis. */
const WORDS = 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap [&_br]:hidden';

/** One look of the button's two axes, every axis resolved, and whether a name stands beside a tile. */
type Cell = { shape: 'pill' | 'rounded' | 'circle' | 'icon' | 'chevron'; size: 'sm' | 'md' | 'lg'; named: boolean };

/** The button, by look. */
export const menuButtonVariants = cva(
  [
    'group/menu-button relative flex items-center shrink-0 min-w-0 whitespace-nowrap select-none cursor-pointer',
    'text-base leading-4 font-medium',
    // It hugs its words wherever it is placed and is never wider than its box, where its words cut with an ellipsis.
    'w-fit max-w-full',
    'transition-[color,background-color,transform] motion-overlay',
    'outline-none focus-keyboard:ring-2 focus-keyboard:ring-ring-quiet',
    'not-disabled:active:transform-[scale(0.98)] motion-reduce:not-disabled:active:transform-none',
    'disabled:cursor-default disabled:opacity-50',
  ].join(' '),
  {
    variants: {
      shape: {
        // The tile alone; with its name the button takes the NAMED look below.
        rounded: [
          'justify-center size-9 rounded-lg text-icon',
          'not-disabled:hover:bg-accent not-disabled:active:bg-accent data-[state=open]:bg-accent',
          'not-disabled:hover:text-muted-foreground not-disabled:active:text-muted-foreground',
          'data-[state=open]:text-muted-foreground',
        ].join(' '),
        pill: [
          'justify-center text-muted-foreground',
          'not-disabled:not-data-[state=open]:hover:bg-accent not-disabled:hover:text-accent-foreground',
          'not-disabled:not-data-[state=open]:active:bg-accent not-disabled:active:text-accent-foreground',
          'data-[state=open]:bg-accent-strong data-[state=open]:text-accent-foreground',
        ].join(' '),
        // The help disc: the quiet grey, the stronger grey under the pointer, pressed and open, the glyph darkening.
        circle: [
          'justify-center size-6 rounded-full bg-muted text-muted-foreground',
          'not-disabled:hover:bg-accent-strong not-disabled:active:bg-accent-strong data-[state=open]:bg-accent-strong',
          'not-disabled:hover:text-accent-foreground not-disabled:active:text-accent-foreground',
          'data-[state=open]:text-accent-foreground',
        ].join(' '),
        // The ellipsis: the theme's IconButton draws it (`MenuButton` composes the atom; MENU_BUTTON_ICON below).
        icon: '',
        chevron: [
          'justify-center size-6 max-w-none rounded-none font-normal text-icon focus-keyboard:rounded-md',
          'not-disabled:hover:text-foreground not-disabled:active:text-foreground data-[state=open]:text-foreground',
        ].join(' '),
      },
      // lg is the icon shape's 36 px (a pill or a switcher at lg draws its md look).
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { shape: 'pill', size: ['md', 'lg'], class: 'h-control-sm min-w-control-sm px-2 rounded-lg' },
      { shape: 'pill', size: 'sm', class: 'h-control-xs min-w-control-xs ps-1 pe-1.5 rounded-md text-sm leading-4' },
      // On a touch screen (lib/touch-kit.ts): the pills grow to the touch size, as the Button does; the tile and the
      // help disc keep their box under a tap area of the touch size, as the IconButton does.
      { shape: 'pill', class: TOUCH_BOX },
      { shape: ['rounded', 'circle', 'chevron'], class: TOUCH_HIT },
    ],
    defaultVariants: { shape: 'pill', size: 'md' },
  },
);

const NAMED = [
  'size-auto h-control-sm justify-start gap-1.5 rounded-none text-foreground',
  'not-disabled:hover:bg-transparent not-disabled:active:bg-transparent data-[state=open]:bg-transparent',
  'not-disabled:hover:text-foreground not-disabled:active:text-foreground data-[state=open]:text-foreground',
  TOUCH_BOX,
].join(' ');

/**
 * The name beside the tile and the pill's words: their own type, by look. Always on one line: a line break a caller
 * writes in the words is hidden, and the words cut with the ellipsis.
 */
const menuButtonLabelVariants = cva('min-w-0 overflow-hidden text-ellipsis text-left [&_br]:hidden', {
  variants: {
    shape: {
      rounded: 'text-base leading-4 font-medium text-foreground',
      pill: '',
      // the help disc, the ellipsis and the chevron hold no words (an aria-label names them)
      circle: '',
      icon: '',
      chevron: '',
    },
    size: { sm: '', md: '', lg: '' },
  },
  defaultVariants: { shape: 'pill', size: 'md' },
});

const MENU_BUTTON_ICON = cva('text-base leading-4 font-medium disabled:cursor-default', {
  variants: {
    size: {
      sm: '',
      md: '',
      lg: [
        'text-muted-foreground',
        'not-disabled:hover:text-accent-foreground not-disabled:active:text-accent-foreground',
        'data-[state=open]:text-accent-foreground',
      ].join(' '),
    },
  },
  defaultVariants: { size: 'md' },
});

/**
 * The wordless shapes take their name by type: the help disc, the ellipsis and the chevron hold a glyph alone, so an
 * `aria-label` is required there; the worded shapes are named by their words (or by an `aria-label` a caller adds).
 */
type MenuButtonName =
  | {
      /** `pill` (the default) and `rounded` hold words; `circle`, `icon` and `chevron` hold a glyph alone. */
      shape: 'circle' | 'icon' | 'chevron';
      /** The button's name for assistive technology: required on the shapes that hold no words. */
      'aria-label': string;
    }
  | { shape?: 'pill' | 'rounded' | null };

/** The button's look, handed to its parts so a caller writes the axes once. */
const MenuButtonContext = createContext<Cell>({ shape: 'pill', size: 'md', named: false });

/** Whether a `MenuButtonLabel` stands among the children (with `asChild`, among the one child's). */
function hasLabel(children: ReactNode, asChild: boolean): boolean {
  const own =
    asChild && isValidElement(children)
      ? (children as ReactElement<{ children?: ReactNode }>).props.children
      : children;
  return Children.toArray(own).some((child) => isValidElement(child) && partType(child) === MenuButtonLabel);
}

/**
 * Words written straight in, wrapped in one span each run so they cut with an ellipsis (Meadow's own, the smallest
 * version of Trail's helper): a run of strings, numbers and line breaks becomes one span; elements are kept as they are.
 */
function withWords(children: ReactNode): ReactNode {
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const close = () => {
    if (run.some((word) => (typeof word === 'string' || typeof word === 'number') && String(word).trim() !== ''))
      out.push(
        <span key={`words-${out.length}`} className={WORDS}>
          {run}
        </span>,
      );
    else out.push(...run);
    run = [];
  };
  for (const child of Children.toArray(children)) {
    if (typeof child === 'string' || typeof child === 'number' || (isValidElement(child) && child.type === 'br'))
      run.push(child);
    else {
      close();
      out.push(child);
    }
  }
  close();
  return out;
}

/**
 * On the pointer's arrival: words cut with an ellipsis show in full as the button's title (lib/cut-title.ts, cuts under
 * a pixel too); whole words take it off. The words that cut are the first cut among those that end in an ellipsis, else
 * the first of those; a button holding none is left as it is.
 */
function titleWhenWordsCut(event: PointerEvent<HTMLElement>) {
  const words = Array.from(event.currentTarget.querySelectorAll('*')).filter(
    (element) => getComputedStyle(element).textOverflow === 'ellipsis',
  );
  const cutter = words.find((element) => element.scrollWidth > element.clientWidth || cutUnderAPixel(element));
  if (cutter ?? words[0]) titleWhenCut(event, cutter ?? words[0]);
}

/**
 * The button a menu opens from, shown as words, a workspace's tile or an icon; use it as the trigger of a DropdownMenu.
 * `shape="pill"` (the default) quiet words, `size="md"` (default, 28 px) with an optional `MenuButtonIcon` before
 * them, `size="sm"` 24 px; `shape="rounded"` a workspace switcher (a `MenuButtonAvatar`, and its name in a
 * `MenuButtonLabel`, which adds the chevron, or an `aria-label` when the tile stands alone); `shape="circle"` the 24 px
 * help disc holding a `MenuButtonIcon` alone, named by an `aria-label`; `shape="icon"` the glyph-only trigger (the
 * theme's quiet IconButton, composed: a `MenuButtonIcon` alone, named by an `aria-label`), 28 px or `size="lg"` 36 px;
 * `shape="chevron"` a 24 px chevron for the options beside a count (no children; it draws its chevron, named by an
 * `aria-label`).
 * Put a menu library's trigger round it (`asChild` there): it sets `data-state` (the open look) and `aria-expanded`;
 * `asChild` here renders the look on the one child element.
 */
export function MenuButton({
  className,
  shape,
  size,
  asChild = false,
  children,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof menuButtonVariants> & MenuButtonName & { asChild?: boolean }) {
  const named = shape === 'rounded' && hasLabel(children, asChild);
  const cell: Cell = { shape: shape ?? 'pill', size: size ?? 'md', named };
  if (cell.shape === 'icon')
    return (
      <MenuButtonContext.Provider value={cell}>
        <IconButton
          variant="ghost"
          shape="rounded"
          size={cell.size === 'lg' ? 'lg' : 'md'}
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
  const classes = cn(menuButtonVariants(cell), named && NAMED, className);
  const chevron = named ? (
    <ThemeGlyph
      data-slot="menu-button-indicator"
      aria-hidden="true"
      icon="chevron-down"
      box={{ w: 12, h: 12 }}
      ink={{ x: 2.25, y: 3.85, w: 7.5, h: 4.16, strokeWidth: 1.5 }}
      className="shrink-0 text-icon"
    />
  ) : cell.shape === 'chevron' ? (
    <ThemeGlyph
      data-slot="menu-button-indicator"
      aria-hidden="true"
      icon="chevron-down"
      box={{ w: 16, h: 16 }}
      ink={{ x: 3.25, y: 5.39, w: 9.5, h: 5.05, strokeWidth: 1.5 }}
      className="shrink-0"
    />
  ) : null;
  const onPointerEnter = (event: Parameters<NonNullable<typeof props.onPointerEnter>>[0]) => {
    titleWhenWordsCut(event);
    props.onPointerEnter?.(event);
  };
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
          onPointerEnter={onPointerEnter}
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
          onPointerEnter={onPointerEnter}
        >
          {withWords(children)}
          {chevron}
        </button>
      )}
    </MenuButtonContext.Provider>
  );
}

/** The props `MenuButton` takes, by name. */
export type MenuButtonProps = ComponentProps<typeof MenuButton>;

/**
 * The workspace's (or a person's) tile: the theme's solid square Avatar, 24 px alone in the switcher (its letters 12 px
 * bold), 18 px beside its name (one initial there, bold), its initials or picture inside, its own colour as `fill` (or one taken from `name`). A
 * picture of what the button names, so it is hidden from a screen reader.
 */
export function MenuButtonAvatar({
  children,
  className,
  ...props
}: Omit<Extract<ComponentProps<typeof Avatar>, { variant: 'solid' }>, 'variant' | 'shape' | 'size'>) {
  const { named } = useContext(MenuButtonContext);
  return (
    <Avatar
      variant="solid"
      shape="square"
      size={named ? 'xs' : 'md'}
      aria-hidden="true"
      className={cn(named ? 'mx-px font-bold' : 'text-sm leading-0 font-bold', className)}
      {...props}
    >
      {children}
    </Avatar>
  );
}

/** The props `MenuButtonAvatar` takes, by name. */
export type MenuButtonAvatarProps = ComponentProps<typeof MenuButtonAvatar>;

/** The button's words where they carry their own type: a workspace's name beside its tile, a pill's words. */
export function MenuButtonLabel({ className, ...props }: ComponentProps<'span'>) {
  const cell = useContext(MenuButtonContext);
  return <span data-slot="menu-button-label" className={cn(menuButtonLabelVariants(cell), className)} {...props} />;
}

/** The props `MenuButtonLabel` takes, by name. */
export type MenuButtonLabelProps = ComponentProps<typeof MenuButtonLabel>;

/**
 * An icon before the words: the pack's icon by its name (for example `sliders-horizontal`), in the words' colour,
 * darkening with them — 16 px and 6 px off them in the 28 px pill, 14 px and 4 px off them in the 24 px one.
 * Decorative: the words name the button. In the help disc (`shape="circle"`) it is the button's only content, a 14 px
 * icon centred. In the ellipsis (`shape="icon"`) it is the composed IconButton's icon (its colours), 16 px.
 */
export function MenuButtonIcon({
  className,
  icon,
  ...props
}: Omit<ComponentProps<'span'>, 'children'> & {
  /** Classes added to the glyph's holder; its box is already set. */
  className?: string;
  /** A pack icon name. */
  icon: IconName;
}): ReactNode {
  const cell = useContext(MenuButtonContext);
  if (cell.shape === 'icon')
    return (
      <span
        data-slot="menu-button-icon"
        className={cn('flex items-center justify-center size-4', className)}
        {...props}
      >
        <IconButtonIcon icon={icon} box={{ w: 16, h: 16 }} />
      </span>
    );
  const small = cell.shape === 'circle' || cell.size === 'sm';
  return (
    <span
      data-slot="menu-button-icon"
      className={cn(
        'flex items-center justify-center shrink-0',
        small ? 'size-3.5' : 'size-4',
        cell.shape === 'circle' ? null : small ? 'me-1' : 'me-1.5',
        className,
      )}
      {...props}
    >
      <ThemeGlyph
        aria-hidden="true"
        icon={icon}
        box={small ? { w: 14, h: 14 } : { w: 16, h: 16 }}
        className="shrink-0"
      />
    </span>
  );
}

/** The props `MenuButtonIcon` takes, by name. */
export type MenuButtonIconProps = ComponentProps<typeof MenuButtonIcon>;
