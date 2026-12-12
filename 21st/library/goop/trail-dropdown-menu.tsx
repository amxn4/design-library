'use client';

// DropdownMenu: the menu a button opens, on Radix's menu (roles, roving focus, typeahead, checkbox and radio rows,
// submenus), wearing the theme's menu look. The look's classes are `menuSkin`, below: the filterable list
// (`command.tsx`) draws its panel and rows from the same table, so the two look the same. Behaviour: Radix's.
// Motion: an open list draws ONE wash that glides to the lit row (the pointer's and the keys' alike) on the theme's
// fast step and enter ease, fades in where the pointer first lands and out when no row is lit, and stays on a row whose
// submenu is open, that row's words dark; a held key moves it at once, and under reduced motion it only fades
// (lib/menu-glide.tsx). A held picture keeps each row's own wash until a person reaches a row or presses a key in it,
// and glides from then on.
import { Direction, DropdownMenu as MenuPrimitive, Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { withCutTitle } from '@/lib/goop/trail/cut-title';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { boxInk } from '@/lib/goop/trail/icon-box';
import { MenuGlide } from '@/lib/goop/trail/menu-glide';
import { setRef } from '@/lib/goop/trail/set-ref';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { Boxed, useBox } from '@/lib/goop/trail/use-box';
import { cn, partType } from '@/lib/goop/trail/utils';

/** The panel: a column on the floating fill inside a hairline edge, the 12 px corner and the soft drop. */
const PANEL =
  'z-menu flex flex-col max-w-pane-lg outline-none rounded-xl border-half border-border bg-popover shadow-md text-base text-secondary-foreground cursor-default';
/**
 * A row: 32 px, 14 px in and 18 px out, on one line. It is as wide as its list and never wider: in a list narrower than
 * its words (the filterable list in a narrow column) its words end in an ellipsis, never past the list's edge. On a
 * touch screen it grows to the touch size (lib/touch-kit.ts): rows stand edge to edge, so a tap area would cover the
 * next row; its wash grows with it.
 */
const ROW = [
  'group/row relative isolate flex items-center shrink-0 h-8 min-w-0 ps-3.5 pe-4.5 text-ellipsis select-none whitespace-nowrap outline-none',
  TOUCH_BOX,
].join(' ');
/** The wash behind an active row, 6 px in from either side (its colour on each primitive's hook). */
const HIGHLIGHT = 'absolute z-under inset-x-1.5 inset-y-0 rounded-lg';
/**
 * A live menu's one travelling wash (lib/menu-glide.tsx): the row wash's corner, the plain grey and the red row's
 * tenth of the destructive fill. In a live list each row's own wash stays unseen (`GLIDING`): the travelling one is
 * drawn instead; a held picture (`still`) keeps each row's own wash until a person reaches a row or presses a key.
 */
const GLIDE = 'rounded-lg bg-tint data-[tone=destructive]:bg-destructive/10';
const GLIDING = 'in-data-[glide]:invisible';
/**
 * A row's own wash while its row is not lit: unseen too (it paints nothing then), so a held picture's rows change
 * nothing but the lit row's wash when the picture starts to glide.
 */
const UNLIT = 'group-not-data-[highlighted]/row:invisible';
/**
 * The words of a row that opens a submenu, while it is open: dark, as the wash that stays on the row (the focus is in
 * the submenu, so the row is no longer highlighted).
 */
const SUB_OPEN_WORDS = 'group-data-[state=open]/row:text-foreground';
/** A row's content: its icon, words and end, 8 px apart. */
const CONTENT =
  'flex items-center grow max-w-87.5 gap-2 overflow-hidden text-base leading-auto font-book text-ellipsis';
/** The 16 px box of a row's leading icon. */
const ICON = 'flex items-center justify-center shrink-0 size-4 min-w-4';
const LABEL = 'flex items-baseline grow min-w-0 gap-1';
/** The words themselves, cut with an ellipsis. */
const TEXT = 'min-w-0 max-w-full overflow-hidden text-ellipsis';
/** A row's end: its key hint and its caret, 6 px apart. */
const END = 'flex items-center min-h-4 gap-1.5';
/** A separator: 6 px over and under its line. */
const SEPARATOR = 'h-3 py-1.5';
/** The separator's hairline in the edge colour. */
const SEPARATOR_LINE = 'border-b-(length:--spacing-hairline) border-b-border';
const SHORTCUT =
  'flex items-baseline gap-0.5 [&>kbd]:block [&>kbd]:font-sans [&>kbd]:text-xs [&>kbd]:font-medium [&>kbd]:text-muted-foreground [&>kbd]:text-center [&>span]:text-xs [&>span]:leading-6 [&>span]:font-book [&>span]:text-muted-foreground';
/** A chosen row's check: in the dark ink, 1 px before the row's end. */
const CHECK = 'shrink-0 me-px text-foreground';
/**
 * A check changing: it fades in where it stands as its row is chosen (the enter timing) and out where it stood as the
 * row is left (the exit timing); it never slides from row to row. Under reduced motion the fades stay.
 */
const CHECK_FADE =
  'transition-[opacity] motion-enter data-[state=unchecked]:opacity-0 data-[state=unchecked]:motion-exit';
/**
 * A check its primitive draws only while chosen: it starts unseen, so it fades in, and the theme's linger (which moves
 * and fades nothing) keeps it on the page while it fades out; under reduced motion no linger, so it goes at once.
 */
const CHECK_PRESENT = 'starting:opacity-0 data-[state=unchecked]:animate-(--animate-linger)';
/** A row that opens more: its caret in the faint ink. */
const CARET = 'shrink-0 text-subtle-foreground';
/**
 * The red row (`variant="destructive"`): its words and icon in the theme's red for words and marks on the page, kept
 * red while active, and its wash the destructive fill at a tenth, under the pointer and the keys alike.
 */
const DESTRUCTIVE = {
  highlight: 'group-data-[highlighted]/row:bg-destructive/10',
  content: 'text-hue-red group-data-[highlighted]/row:text-hue-red',
  icon: 'stroke-hue-red',
} as const;
/**
 * A sub panel's lift: raised by its edge and its list's top inset (half a pixel and 6 px), so its first row stands
 * level with the row that opened it rather than one inset below it.
 */
const SUB_ALIGN = -6.5;
/**
 * A sub panel's inset from the window's edge: the theme's 8 px, as the context menu's panel keeps.
 */
const SUB_INSET = 8;
/**
 * A submenu with no room beside its row (a phone's window holds no menu and submenu side by side): the primitive flips
 * it to the side with more room but never slides it, so it slides itself back by however much it overruns that side's
 * room (the primitive's measure, inside the inset), over its parent; where it fits, it does not move.
 */
const SUB_FIT =
  'data-[side=right]:translate-x-[min(0%,calc(var(--radix-dropdown-menu-content-available-width)-100%))] data-[side=left]:translate-x-[max(0%,calc(100%-var(--radix-dropdown-menu-content-available-width)))]';

/**
 * The theme's internal skin table, not a component: the classes of the panel, a row and its parts, the separator and the
 * key hint, shared by this menu and the filterable list (`command.tsx`), each adding its own primitive's state hooks.
 * Change a look here and both move.
 */
export const menuSkin = {
  panel: PANEL,
  row: ROW,
  highlight: HIGHLIGHT,
  content: CONTENT,
  icon: ICON,
  label: LABEL,
  text: TEXT,
  end: END,
  separator: SEPARATOR,
  separatorLine: SEPARATOR_LINE,
  shortcut: SHORTCUT,
  /**
   * The pack's check in a 16 px box, its ink 10 × 8 px; `fade` its change in place (`data-state` checked or
   * unchecked), `present` added where its primitive mounts it only while chosen.
   */
  check: {
    box: { w: 16, h: 16 },
    ink: { x: 3, y: 4, w: 10, h: 8 },
    className: CHECK,
    fade: CHECK_FADE,
    present: CHECK_PRESENT,
  },
  /** The pack's play triangle, filled, at the end of a 16 × 7.5 px box. */
  caret: { box: { w: 16, h: 7.5 }, ink: { x: 10.875, y: 1.25, w: 5, h: 5.5 }, className: CARET },
  /** The red row's wash, words and icon stroke, each in place of the plain row's. */
  destructive: DESTRUCTIVE,
  /** A live list's travelling wash, and a row's own wash hidden under it (lib/menu-glide.tsx). */
  glide: { wash: GLIDE, row: GLIDING, unlit: UNLIT, subOpen: SUB_OPEN_WORDS },
  /** A sub panel's `alignOffset`, in px: its first row level with its row. */
  subAlign: SUB_ALIGN,
  /** A sub panel's `collisionPadding`, in px: its inset from the window's edge. */
  subInset: SUB_INSET,
} as const;

/**
 * The ink of a row's leading icon: 14 px in its 16 px box. A small icon (an arrow, a check) keeps the pack's own
 * size in the box instead (lib/icon-box.ts).
 */
const ROW_ICON_INK = { x: 1, y: 1, w: 14, h: 14 } as const;
const ROW_ICON_BOX = { w: 16, h: 16 } as const;

/**
 * The layer's open and close: it scales in from 0.96 with its opacity on the base step and the enter curve, and back
 * out on the fast step and the exit curve, from the side nearest the button or row that opened it (the placement's
 * transform-origin). Both are transitions (its first style, `starting:`, is where it opens from), so a close that comes
 * while it is still opening (a quick pick, Escape) leaves from where it is, never jumping back to full first, and a
 * reopen while it leaves turns back from where it is. The theme's linger, which moves and fades nothing, is played beside
 * the close only so the primitive keeps the panel until it has gone. While leaving it ignores the pointer, so a press
 * during its exit reaches what is under it. Under reduced motion both steps are cut to nothing and the linger to none:
 * it comes and goes at once. A frozen preview (`data-still`) does not move: it is drawn where it rests.
 */
const MOTION = [
  'origin-(--radix-dropdown-menu-content-transform-origin)',
  'transition-[opacity,scale] duration-base ease-enter starting:opacity-0 starting:scale-96',
  'data-[state=closed]:opacity-0 data-[state=closed]:scale-96 data-[state=closed]:duration-fast data-[state=closed]:ease-exit',
  'data-[state=closed]:animate-(--animate-linger)',
  'data-[state=closed]:pointer-events-none',
].join(' ');

/**
 * A static preview's handlers stop Radix's own (focus, flip, dismissal); written outside the render (see the panel).
 */
const hold = (event: Event) => event.preventDefault();

/** A reading direction, as the primitive takes it. */
type Reading = 'ltr' | 'rtl';

/** The trigger's reading direction: its nearest `dir` (as the `rtl:` words read it), else its computed direction. */
function readingOf(target: HTMLElement): Reading {
  const named = target.closest('[dir]')?.getAttribute('dir');
  if (named === 'rtl' || named === 'ltr') return named;
  return target.ownerDocument.defaultView?.getComputedStyle(target).direction === 'rtl' ? 'rtl' : 'ltr';
}

/** The root's hand for the trigger's reading direction, read in the event that opens the menu. */
const ReadDirection = createContext<((reading: Reading) => void) | null>(null);

/** The keys with which the trigger opens the menu (the primitive's). */
const OPEN_KEYS = ['Enter', ' ', 'ArrowDown'];

/**
 * A menu of actions; for a value, use Select. The menu's root: Radix's, controlled (`open`, `onOpenChange`) or not
 * (`defaultOpen`); `modal` by default. Its keys and sides follow the reading direction: `dir` when given, else a
 * DirectionProvider's `rtl`, else the trigger's own (its nearest `dir`, else its computed direction), read as the menu
 * opens, so a right-to-left page opens a sub menu with the inline-end arrow (ArrowLeft there), beside its row on the left.
 */
export function DropdownMenu({ dir, ...props }: ComponentProps<typeof MenuPrimitive.Root>) {
  // the primitive reads only its prop and a provider; a page's own `dir` reaches it from the trigger, read at the opening
  const provided = Direction.useDirection(undefined);
  const [page, setPage] = useState<Reading | undefined>(undefined);
  return (
    <ReadDirection value={setPage}>
      <MenuPrimitive.Root {...props} dir={(dir ?? (provided === 'rtl' ? provided : page)) as 'ltr' | 'rtl'} />
    </ReadDirection>
  );
}

/** The props `DropdownMenu` takes, by name. */
export type DropdownMenuProps = ComponentProps<typeof DropdownMenu>;

/**
 * The button that opens the menu: put the theme's `MenuButton` (or any button) inside with `asChild`, which keeps the
 * child's own slot (its look reads it); drawn bare, the trigger's own button carries `dropdown-menu-trigger`. A press,
 * Enter, Space or ArrowDown opens it, its reading direction read then, in the same update.
 */
export function DropdownMenuTrigger({
  asChild = false,
  onPointerDown,
  onKeyDown,
  ...props
}: ComponentProps<typeof MenuPrimitive.Trigger>) {
  const read = use(ReadDirection);
  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      read?.(readingOf(event.currentTarget));
    },
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (OPEN_KEYS.includes(event.key)) read?.(readingOf(event.currentTarget));
    },
  };
  if (asChild) return <MenuPrimitive.Trigger asChild {...props} {...handlers} />;
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} {...handlers} />;
}

/** The props `DropdownMenuTrigger` takes, by name. */
export type DropdownMenuTriggerProps = ComponentProps<typeof DropdownMenuTrigger>;

/** The portal a menu's content goes through (`DropdownMenuContent` writes its own). */
export function DropdownMenuPortal(props: ComponentProps<typeof MenuPrimitive.Portal>) {
  return <MenuPrimitive.Portal {...props} />;
}

/** The props `DropdownMenuPortal` takes, by name. */
export type DropdownMenuPortalProps = ComponentProps<typeof DropdownMenuPortal>;

type LayerProps = {
  /** Where the layer is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
  /**
   * A preview prop: held open as a static picture, with no focus taken, no flip, and no dismissal except by its
   * trigger. @internal: not part of the public API.
   */
  still?: boolean;
};

/**
 * A frozen preview (`data-still` on the panel), for static documentation pictures, as the theme's other layers take it:
 * the same hold as `still`. An attribute JSX accepts but no exported type names; read here and kept off the page.
 */
type Held = { 'data-still'?: boolean };

/**
 * The list inside a panel: its box, and the scroller that holds the rows 6 px from either end. It draws one travelling
 * wash after its rows (lib/menu-glide.tsx), under them; a held picture's (`glide` false) rests until a person reaches a
 * row or presses a key, its list saying `data-glide` (and positioned) only from then on.
 */
function MenuList({ box, glide }: { box: RefObject<ReactNode>; glide: boolean }) {
  return (
    <div data-slot="dropdown-menu-list" className="flex flex-col min-h-0 min-w-43.5 overflow-hidden">
      <div
        data-slot="dropdown-menu-viewport"
        data-glide={glide ? '' : undefined}
        className="flex flex-col min-h-0 py-1.5 overflow-x-hidden overflow-y-auto data-[glide]:relative data-[glide]:isolate"
      >
        <Boxed box={box} />
        <MenuGlide data-slot="dropdown-menu-highlight" className={GLIDE} held={!glide} />
      </div>
    </div>
  );
}

/**
 * The menu's panel (`role="menu"`), placed below its trigger at its start, 4 px off, shifting and flipping to stay 8 px
 * inside the window (`collisionPadding`); it portals to the end of `<body>`,
 * or into `container`. Escape, a pick or a press outside closes it and the focus goes back to the trigger.
 */
export function DropdownMenuContent({
  className,
  container,
  still: stillProp = false,
  side = 'bottom',
  align = 'start',
  sideOffset = 4,
  collisionPadding = 8,
  children,
  ...rest
}: ComponentProps<typeof MenuPrimitive.Content> & LayerProps) {
  const { 'data-still': stillAttribute = false, ...props } = rest as typeof rest & Held;
  const still = stillProp || stillAttribute;
  const box = useBox(children);
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(PANEL, !still && MOTION, className)}
        {...(still
          ? {
              avoidCollisions: false,
              onOpenAutoFocus: hold,
              onCloseAutoFocus: hold,
              onFocusOutside: hold,
              onPointerDownOutside: hold,
              onEscapeKeyDown: hold,
            }
          : {})}
        {...props}
      >
        <MenuList box={box} glide={!still} />
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  );
}

/** The props `DropdownMenuContent` takes, by name. */
export type DropdownMenuContentProps = ComponentProps<typeof DropdownMenuContent>;

/** A group of rows (`role="group"`), named by a `DropdownMenuLabel` inside it. */
export function DropdownMenuGroup(props: ComponentProps<typeof MenuPrimitive.Group>) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

/** The props `DropdownMenuGroup` takes, by name. */
export type DropdownMenuGroupProps = ComponentProps<typeof DropdownMenuGroup>;

/**
 * A heading over a group of rows: 12 px words at 500 in the grey, 14 px in, on one line cut with an ellipsis; while cut,
 * its whole words are its `title` under the pointer.
 */
export function DropdownMenuLabel({ className, onPointerEnter, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return (
    <MenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn(
        'h-7.5 px-3.5 py-2 text-sm leading-auto font-medium text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis',
        className,
      )}
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `DropdownMenuLabel` takes, by name. */
export type DropdownMenuLabelProps = ComponentProps<typeof DropdownMenuLabel>;

/** A row's key hint: `<kbd>` keys and `<span>` words between them, written among the row's children; drawn at its end. */
export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="dropdown-menu-shortcut" className={cn(SHORTCUT, className)} {...props} />;
}

/** The props `DropdownMenuShortcut` takes, by name. */
export type DropdownMenuShortcutProps = ComponentProps<typeof DropdownMenuShortcut>;

const isShortcut = (child: ReactNode): child is ReactElement =>
  isValidElement(child) && partType(child) === DropdownMenuShortcut;

/** What every kind of row draws inside: the wash, then its icon, words, check and end. */
function RowBody({
  icon,
  indicator = false,
  caret = false,
  destructive = false,
  children,
}: {
  icon?: IconName | undefined;
  indicator?: boolean;
  caret?: boolean;
  destructive?: boolean;
  children: ReactNode;
}) {
  const all = Children.toArray(children);
  const hints = all.filter(isShortcut);
  const words = all.filter((child) => !isShortcut(child));
  return (
    <>
      <span
        data-slot="dropdown-menu-item-highlight"
        aria-hidden="true"
        className={cn(
          HIGHLIGHT,
          destructive ? DESTRUCTIVE.highlight : 'group-data-[highlighted]/row:bg-tint',
          GLIDING,
          UNLIT,
        )}
      />
      <span
        data-slot="dropdown-menu-item-content"
        className={cn(
          CONTENT,
          destructive ? DESTRUCTIVE.content : 'group-data-[highlighted]/row:text-foreground',
          caret && SUB_OPEN_WORDS,
        )}
      >
        {icon === undefined ? null : (
          <span data-slot="dropdown-menu-item-icon" aria-hidden="true" className={ICON}>
            <Glyph
              icon={icon}
              box={ROW_ICON_BOX}
              ink={boxInk(icon, ROW_ICON_INK, ROW_ICON_BOX)}
              className={cn('shrink-0', destructive ? DESTRUCTIVE.icon : 'stroke-muted-foreground')}
            />
          </span>
        )}
        <span data-slot="dropdown-menu-item-label" className={LABEL}>
          <span data-slot="dropdown-menu-item-text" className={TEXT}>
            {words}
          </span>
        </span>
        {hints.length > 0 || caret ? (
          <span data-slot="dropdown-menu-item-end" className={END}>
            {hints}
            {caret ? (
              <Glyph
                data-slot="dropdown-menu-item-end-icon"
                aria-hidden="true"
                icon="player-play"
                filled
                box={menuSkin.caret.box}
                ink={menuSkin.caret.ink}
                className={cn(CARET, 'rtl:-scale-x-100')}
              />
            ) : null}
          </span>
        ) : null}
        {indicator ? (
          <MenuPrimitive.ItemIndicator {...{ asChild: true }}>
            <Glyph
              data-slot="dropdown-menu-item-indicator"
              aria-hidden="true"
              icon="check"
              box={menuSkin.check.box}
              ink={menuSkin.check.ink}
              className={cn(CHECK, CHECK_FADE, CHECK_PRESENT)}
            />
          </MenuPrimitive.ItemIndicator>
        ) : null}
      </span>
    </>
  );
}

/** A row's own classes: the skin's; disabled, it fades as the theme's buttons do and shows not-allowed (the row picks nothing). */
const rowClass = (className?: string) => cn(ROW, 'data-[disabled]:opacity-disabled-soft', className);
/**
 * A row on a link (`asChild`): the panel's ink, no underline and the menu's own arrow, as every other row, whatever
 * the page's own link look (a browser's blue, underlined link where no reset stylesheet stands).
 */
const LINK_ROW = 'text-inherit no-underline cursor-default';

type RowProps = {
  /** A pack icon's name, in the 16 px box before the row's words. */
  icon?: IconName | undefined;
};

type ItemVariant = {
  /**
   * `destructive`: the row that deletes or cannot be undone — its words, icon and wash in the theme's red. Left out,
   * the plain row.
   */
  variant?: 'default' | 'destructive';
};

/**
 * One row (`role="menuitem"`): its words are its children, a `DropdownMenuShortcut` among them goes to its end. A pick
 * (Enter, Space or a click) calls `onSelect` and closes the menu; `disabled` takes it out of the keys and the pointer;
 * `variant="destructive"` makes it the red row of an action that deletes. `asChild` makes the row your own element (a
 * link, `<a href>` or a router's): the row's look, keys and pick on it, its words that element's children.
 */
export function DropdownMenuItem({
  className,
  icon,
  variant = 'default',
  asChild = false,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.Item> &
  RowProps &
  ItemVariant & {
    /**
     * The row on your own single element (`<a href="/notes">Notes</a>`, a router's link): a real link, so a click with
     * Cmd, Ctrl or the middle button opens it in a new tab, with the row's look, keys and pick.
     */
    asChild?: boolean;
  }) {
  const destructive = variant === 'destructive';
  const body = (words: ReactNode) => (
    <RowBody icon={icon} destructive={destructive}>
      {words}
    </RowBody>
  );
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={rowClass(cn(asChild && LINK_ROW, className))}
      {...{ asChild: asChild }}
      {...props}
    >
      {asChild ? <Slot.Slottable child={children}>{body}</Slot.Slottable> : body(children)}
    </MenuPrimitive.Item>
  );
}

/** The props `DropdownMenuItem` takes, by name. */
export type DropdownMenuItemProps = ComponentProps<typeof DropdownMenuItem>;

/** A row that turns a setting on or off (`role="menuitemcheckbox"`): `checked`, `onCheckedChange`; the check at its end. */
export function DropdownMenuCheckboxItem({
  className,
  icon,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem> & RowProps) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={rowClass(className)} {...props}>
      <RowBody icon={icon} indicator>
        {children}
      </RowBody>
    </MenuPrimitive.CheckboxItem>
  );
}

/** The props `DropdownMenuCheckboxItem` takes, by name. */
export type DropdownMenuCheckboxItemProps = ComponentProps<typeof DropdownMenuCheckboxItem>;

/**
 * A choice of one among its rows: `value`, `defaultValue`, `onValueChange`. The check changes in place: it fades out on
 * the row that was chosen and in on the row chosen next, never sliding between them.
 */
export function DropdownMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

/** The props `DropdownMenuRadioGroup` takes, by name. */
export type DropdownMenuRadioGroupProps = ComponentProps<typeof DropdownMenuRadioGroup>;

/** One row of a `DropdownMenuRadioGroup` (`role="menuitemradio"`): its `value`; the check at the chosen row's end. */
export function DropdownMenuRadioItem({
  className,
  icon,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem> & RowProps) {
  return (
    <MenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={rowClass(className)} {...props}>
      <RowBody icon={icon} indicator>
        {children}
      </RowBody>
    </MenuPrimitive.RadioItem>
  );
}

/** The props `DropdownMenuRadioItem` takes, by name. */
export type DropdownMenuRadioItemProps = ComponentProps<typeof DropdownMenuRadioItem>;

/** A line between groups of rows (`role="separator"`). */
export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn(SEPARATOR, className)} {...props}>
      <div data-slot="dropdown-menu-separator-line" className={SEPARATOR_LINE} />
    </MenuPrimitive.Separator>
  );
}

/** The props `DropdownMenuSeparator` takes, by name. */
export type DropdownMenuSeparatorProps = ComponentProps<typeof DropdownMenuSeparator>;

/**
 * A sub menu's own close, for Escape in its panel: the primitive's Escape closes the whole menu, the menu pattern one
 * level — the sub menu, the focus back on its row. Its row is held for that.
 */
const SubLayer = createContext<{ close: () => void; row: RefObject<HTMLElement | null> } | null>(null);

/**
 * A sub menu's root: `open`, `defaultOpen`, `onOpenChange` as the menu's. Escape in its panel closes it alone, the focus
 * back on its row; the next Escape closes the menu.
 */
export function DropdownMenuSub({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<typeof MenuPrimitive.Sub>) {
  const [own, setOwn] = useState(defaultOpen);
  const row = useRef<HTMLElement | null>(null);
  const controlled = openProp !== undefined;
  const change = useCallback(
    (next: boolean) => {
      if (!controlled) setOwn(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const layer = useMemo(
    () => ({
      close: () => {
        change(false);
        row.current?.focus();
      },
      row,
    }),
    [change],
  );
  return (
    <SubLayer value={layer}>
      <MenuPrimitive.Sub open={controlled ? openProp : own} onOpenChange={change} {...props} />
    </SubLayer>
  );
}

/** The props `DropdownMenuSub` takes, by name. */
export type DropdownMenuSubProps = ComponentProps<typeof DropdownMenuSub>;

/**
 * The row that opens a sub menu: the inline-end arrow (ArrowRight, ArrowLeft right to left), Enter or the pointer opens
 * it; the caret at its end.
 */
export function DropdownMenuSubTrigger({
  className,
  icon,
  ref,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger> & RowProps) {
  const layer = use(SubLayer);
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      if (layer) setRef(layer.row, element);
      return setRef(ref, element);
    },
    [layer, ref],
  );
  return (
    <MenuPrimitive.SubTrigger
      ref={attach}
      data-slot="dropdown-menu-sub-trigger"
      className={rowClass(className)}
      {...props}
    >
      <RowBody icon={icon} caret>
        {children}
      </RowBody>
    </MenuPrimitive.SubTrigger>
  );
}

/** The props `DropdownMenuSubTrigger` takes, by name. */
export type DropdownMenuSubTriggerProps = ComponentProps<typeof DropdownMenuSubTrigger>;

/**
 * A sub menu's panel (`role="menu"`), the menu's skin, beside its row, its first row level with it (flipped to the
 * row's other side near the window's edge, still level). With no room on either side (a phone), it slides back over
 * its parent and stays 8 px inside the window. The inline-start arrow and Escape close it, the focus back on its row
 * (`onEscapeKeyDown` runs first; preventing it keeps the sub menu open).
 */
export function DropdownMenuSubContent({
  className,
  container,
  alignOffset = menuSkin.subAlign,
  collisionPadding = menuSkin.subInset,
  onEscapeKeyDown,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubContent> & Pick<LayerProps, 'container'>) {
  const box = useBox(children);
  const layer = use(SubLayer);
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className={cn(PANEL, SUB_FIT, MOTION, className)}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event);
          if (event.defaultPrevented || !layer) return;
          // stops the primitive's own close of the whole menu
          event.preventDefault();
          layer.close();
        }}
        {...props}
      >
        <MenuList box={box} glide />
      </MenuPrimitive.SubContent>
    </MenuPrimitive.Portal>
  );
}

/** The props `DropdownMenuSubContent` takes, by name. */
export type DropdownMenuSubContentProps = ComponentProps<typeof DropdownMenuSubContent>;
