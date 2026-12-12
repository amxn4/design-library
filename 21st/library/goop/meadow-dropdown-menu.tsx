'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Direction, DropdownMenu as MenuPrimitive } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  cloneElement,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Glyph, type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { SUB_SIDE_OFFSET } from '@/lib/goop/meadow/menu-sub';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { FLOATING_SURFACE } from '@/lib/goop/meadow/floating-surface';
import { cn, partType } from '@/lib/goop/meadow/utils';

const PANEL = [
  'z-50 flex flex-col min-w-0 py-0.75 overflow-x-hidden overflow-y-auto max-h-(--radix-dropdown-menu-content-available-height)',
  `rounded-lg bg-popover/90 backdrop-blur-sm ${FLOATING_SURFACE}`,
  'font-sans text-base leading-4 text-foreground cursor-default select-none outline-none',
  // Opening, it fades in on the theme's enter timing (only the fade under reduced motion); closing, it is gone at once.
  'transition-opacity motion-enter starting:opacity-0',
].join(' ');

const rowVariants = cva(
  [
    'group/row relative flex items-center shrink-0 mx-0.75 p-1.75 rounded-md text-left whitespace-nowrap',
    'cursor-pointer outline-none transition-colors motion-hover',
    'data-[disabled]:pointer-events-none data-[disabled]:cursor-default data-[disabled]:opacity-40',
    TOUCH_BOX,
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'data-[highlighted]:bg-highlight data-[highlighted]:text-accent-foreground',
        destructive:
          'text-destructive data-[highlighted]:bg-destructive-highlight dark:data-[highlighted]:bg-destructive/10',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

const ICON = [
  'flex items-center justify-center shrink-0 size-icon-md me-2 text-icon transition-colors motion-hover',
  'group-data-[highlighted]/row:text-current',
  'group-data-[variant=destructive]/row:text-destructive-icon',
  'group-data-[captioned]/row:self-start group-data-[captioned]/row:mt-0.5',
].join(' ');

/** A row's words: one line, cut with an ellipsis, 6 px clear of the row's end. */
const WORDS = 'min-w-0 pe-1.5 overflow-hidden text-ellipsis';
/** A captioned row's title: its own line over the caption, cut with an ellipsis. */
const TITLE = 'block overflow-hidden text-ellipsis';
const DESCRIPTION = 'block overflow-hidden text-ellipsis pt-px text-xs leading-3 text-muted-foreground';
/** A checkable row's words take the row's room, so its check stands at the row's end. */
const CHECK_WORDS = 'grow';
const HINT_ROOM = 'me-8.5';

const SHORTCUT = [
  'absolute end-1.25 top-1/2 -translate-y-1/2 flex items-center justify-end min-w-9 px-1',
  'text-sm leading-4 font-medium tracking-[1.2px] text-muted-foreground text-end',
  '[&>kbd]:font-sans',
  'group-data-[captioned]/row:top-1.75 group-data-[captioned]/row:translate-y-0',
  'group-data-[variant=destructive]/row:text-destructive-icon',
].join(' ');

const CHECK = 'flex shrink-0 ps-3 -me-px text-muted-foreground';
const CHECK_GLYPH = { box: { w: 14, h: 14 }, ink: { x: 2.51, y: 3.68, w: 8.98, h: 7.23, strokeWidth: 1.98 } } as const;

const CARET = 'flex shrink-0 ps-3 pe-1 -me-px text-icon';
const CARET_GLYPH = { box: { w: 8, h: 8 }, ink: { x: 1.6, y: 0.33, w: 4.47, h: 7.34 } } as const;

/** A sub menu's row keeps the lit row's wash while its sub menu is open. */
const ROW_OPEN = 'data-[state=open]:bg-highlight data-[state=open]:text-accent-foreground';

const LABEL = [
  'shrink-0 mx-0.75 px-2.25 pt-0.75 pb-1.25 first:pt-1.25',
  'text-sm leading-4 font-semibold text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis',
].join(' ');

/** A separator: a full-width hairline, 3 px from the rows on either side. */
const SEPARATOR = 'shrink-0 h-px my-0.75 bg-border';

/**
 * A menu of actions opened from its button. Radix's root, controlled (`open`, `onOpenChange`) or not (`defaultOpen`);
 * `modal` by default; `dir` the reading direction — left out, a Radix DirectionProvider's right to left, else the
 * trigger's own as the menu opens (a `dir="rtl"` page): a sub menu opens on the inline-end arrow (ArrowLeft, right to
 * left) to the inline end.
 */
export function DropdownMenu({ dir, ...props }: ComponentProps<typeof MenuPrimitive.Root>) {
  // the trigger's direction, read as the menu is asked for: set in the same event that opens it, so it opens mirrored
  const [page, setPage] = useState<Reading>('ltr');
  const [follow] = useState(() => (trigger: HTMLElement) => setPage(readingOf(trigger)));
  const provided = Direction.useDirection(undefined);
  return (
    <FollowContext value={follow}>
      <MenuPrimitive.Root dir={dir ?? (provided === 'rtl' ? 'rtl' : page)} {...props} />
    </FollowContext>
  );
}

/** A reading direction, as the primitive takes it. */
type Reading = 'ltr' | 'rtl';

/** An element's reading direction, as the page lays it out (its own `dir` or an ancestor's, or CSS `direction`). */
const readingOf = (element: HTMLElement): Reading => (getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr');

/** The root's ear for its trigger: the trigger hands it its reading direction as the menu is asked for. */
const FollowContext = createContext<((trigger: HTMLElement) => void) | null>(null);

/** The keys that open the menu from its trigger (the primitive's own): Enter, Space and ArrowDown. */
const OPENING_KEYS = ['Enter', ' ', 'ArrowDown'];

/** The props `DropdownMenu` takes, by name. */
export type DropdownMenuProps = ComponentProps<typeof DropdownMenu>;

/**
 * The button that opens the menu: put your own button inside with `asChild` (the theme's `Button` or `IconButton`),
 * which keeps that button's look; drawn bare, the trigger is an unstyled button carrying `dropdown-menu-trigger`.
 * Enter, Space and ArrowDown open the menu on its first row; Escape or a pick closes it and the focus comes back here.
 */
export function DropdownMenuTrigger({
  asChild = false,
  onKeyDown,
  onPointerDown,
  ...props
}: ComponentProps<typeof MenuPrimitive.Trigger>) {
  const follow = use(FollowContext);
  // run before the primitive's own handlers, in the event that opens the menu, so the open render carries the direction
  const heard = {
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (OPENING_KEYS.includes(event.key)) follow?.(event.currentTarget);
    },
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      follow?.(event.currentTarget);
    },
  };
  if (asChild) return <MenuPrimitive.Trigger asChild {...props} {...heard} />;
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} {...heard} />;
}

/** The props `DropdownMenuTrigger` takes, by name. */
export type DropdownMenuTriggerProps = ComponentProps<typeof DropdownMenuTrigger>;

/**
 * The menu's panel (`role="menu"`): below its trigger at its start, 6 px off, shifting and flipping to stay 8 px inside
 * the window (`collisionPadding`). It portals to the end of `<body>`, or into `container`. The arrow keys move the lit
 * row, Home and End jump to the ends, a letter jumps to the row it starts; Enter or Space picks the lit row and closes
 * the menu; Escape, Tab or a press outside closes it.
 */
export function DropdownMenuContent({
  className,
  container,
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof MenuPrimitive.Content> & {
  /** Where the panel is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
}) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(PANEL, className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

/** The props `DropdownMenuContent` takes, by name. */
export type DropdownMenuContentProps = ComponentProps<typeof DropdownMenuContent>;

/** The portal a menu's panel goes through (`DropdownMenuContent` and `DropdownMenuSubContent` write their own). */
export function DropdownMenuPortal(props: ComponentProps<typeof MenuPrimitive.Portal>) {
  return <MenuPrimitive.Portal {...props} />;
}

/** The props `DropdownMenuPortal` takes, by name. */
export type DropdownMenuPortalProps = ComponentProps<typeof DropdownMenuPortal>;

/**
 * A group of rows (`role="group"`; name it with `aria-label`, or a `DropdownMenuLabel` first inside it). It draws
 * nothing: its rows and label stand as they do in the panel, a label first in a group 6 px under a separator (8 px
 * under the panel's top when the group is first). The arrow keys, Home, End and type-ahead pass through it in the
 * panel's order.
 */
const GROUP = [
  'flex flex-col shrink-0',
  '[&:not(:first-child)>[data-slot=dropdown-menu-label]:first-child]:pt-0.75',
].join(' ');

/** A group of rows inside a menu's panel, as `role="group"`. */
export function DropdownMenuGroup({ className, ...props }: ComponentProps<typeof MenuPrimitive.Group>) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" className={cn(GROUP, className)} {...props} />;
}

/** The props `DropdownMenuGroup` takes, by name. */
export type DropdownMenuGroupProps = ComponentProps<typeof DropdownMenuGroup>;

/**
 * A row's key hint: put it last inside a `DropdownMenuItem`, after the row's words, the keys as characters (`⌘,`) or a
 * `kbd` each; drawn at the row's end. A hint, not a binding: the caller wires the keys. Its words are the row's own, so
 * a screen reader hears them once, in the row's name.
 */
export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="dropdown-menu-shortcut" className={cn(SHORTCUT, className)} {...props} />;
}

/** The props `DropdownMenuShortcut` takes, by name. */
export type DropdownMenuShortcutProps = ComponentProps<typeof DropdownMenuShortcut>;

/**
 * A row's caption: put it inside a row (`DropdownMenuItem`, a checkbox or radio row, a `DropdownMenuSubTrigger`), after
 * the row's words; drawn on its own line under them. The row stays one menu item: its words name it and the caption
 * describes it. On a disabled row it says why.
 */
export function DropdownMenuDescription({ className, ...props }: ComponentProps<'span'>) {
  // Hidden from the row's name (which is read from the row's content); the row's `aria-describedby` still reads it.
  return <span data-slot="dropdown-menu-description" aria-hidden className={cn(DESCRIPTION, className)} {...props} />;
}

/** The props `DropdownMenuDescription` takes, by name. */
export type DropdownMenuDescriptionProps = ComponentProps<typeof DropdownMenuDescription>;

const isShortcut = (child: ReactNode): child is ReactElement =>
  isValidElement(child) && partType(child) === DropdownMenuShortcut;
const isDescription = (child: ReactNode): child is ReactElement<{ id?: string }> =>
  isValidElement(child) && partType(child) === DropdownMenuDescription;

/** A row's children sorted into words, caption and key hint, and what the row says of itself when it has a caption. */
function useRow(children: ReactNode, describedBy: string | undefined) {
  const id = useId();
  const all = Children.toArray(children);
  const hints = all.filter(isShortcut);
  const caption = all.find(isDescription);
  const words = all.filter((child) => child !== caption && !isShortcut(child));
  const captionId = caption?.props.id ?? id;
  return {
    words,
    hints,
    caption: caption ? cloneElement(caption, { id: captionId }) : null,
    says: caption
      ? { 'data-captioned': '', 'aria-describedby': describedBy ? `${describedBy} ${captionId}` : captionId }
      : {},
  };
}

/** What every kind of row draws inside: its icon, its words (and their caption), then its key hint and its check. */
function RowBody({
  icon,
  indicator = false,
  caret = false,
  row,
}: {
  icon?: IconName;
  indicator?: boolean;
  caret?: boolean;
  row: ReturnType<typeof useRow>;
}) {
  const { words, hints, caption } = row;
  return (
    <>
      {icon ? (
        <span data-slot="dropdown-menu-item-icon" aria-hidden className={ICON}>
          <Glyph icon={icon} />
        </span>
      ) : null}
      <span
        data-slot="dropdown-menu-item-label"
        className={cn(WORDS, (indicator || caret) && CHECK_WORDS, hints.length > 0 && HINT_ROOM)}
      >
        {caption ? (
          <>
            <span className={TITLE}>{words}</span>
            {caption}
          </>
        ) : (
          words
        )}
      </span>
      {hints}
      {indicator ? (
        <MenuPrimitive.ItemIndicator data-slot="dropdown-menu-item-indicator" className={CHECK}>
          <ThemeGlyph icon="check" aria-hidden="true" box={CHECK_GLYPH.box} ink={CHECK_GLYPH.ink} />
        </MenuPrimitive.ItemIndicator>
      ) : null}
      {caret ? (
        <span data-slot="dropdown-menu-item-end-icon" aria-hidden className={CARET}>
          <ThemeGlyph
            icon="tabler-outline:player-play"
            aria-hidden="true"
            box={CARET_GLYPH.box}
            ink={CARET_GLYPH.ink}
            className="rtl:-scale-x-100"
          />
        </span>
      ) : null}
    </>
  );
}

/**
 * One row (`role="menuitem"`): its words are its children, after the pack icon `icon` names; a
 * `DropdownMenuShortcut` among them goes to its end. A pick (Enter, Space or a click) calls `onSelect` and closes the
 * menu; `disabled` takes it out of the keys and the pointer. `variant`: `default` (left out) the plain row;
 * `destructive` the row of an action that deletes or cannot be undone, its words and icon in the theme's red.
 */
export function DropdownMenuItem({
  className,
  icon,
  variant = 'default',
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.Item> &
  VariantProps<typeof rowVariants> & {
    /** A pack icon's name, drawn in the 16 px box before the row's words; left out, the row draws no icon. */
    icon?: IconName;
  }) {
  const row = useRow(children, props['aria-describedby']);
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(rowVariants({ variant }), className)}
      {...props}
      {...row.says}
    >
      <RowBody {...(icon ? { icon } : {})} row={row} />
    </MenuPrimitive.Item>
  );
}

/** The props `DropdownMenuItem` takes, by name. */
export type DropdownMenuItemProps = ComponentProps<typeof DropdownMenuItem>;

type RowProps = {
  /** A pack icon's name, drawn in the 16 px box before the row's words; left out, the row draws no icon. */
  icon?: IconName;
};

/**
 * A row that turns a setting on or off (`role="menuitemcheckbox"`): `checked`, `onCheckedChange`; `aria-checked` says
 * it, and the check stands at its end while it is on. A pick (Enter, Space or a click) turns it and closes the menu
 * (`onSelect` with `preventDefault()` keeps the menu open).
 */
export function DropdownMenuCheckboxItem({
  className,
  icon,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem> & RowProps) {
  const row = useRow(children, props['aria-describedby']);
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(rowVariants({ variant: 'default' }), className)}
      {...props}
      {...row.says}
    >
      <RowBody {...(icon ? { icon } : {})} indicator row={row} />
    </MenuPrimitive.CheckboxItem>
  );
}

/** The props `DropdownMenuCheckboxItem` takes, by name. */
export type DropdownMenuCheckboxItemProps = ComponentProps<typeof DropdownMenuCheckboxItem>;

/**
 * A choice of one among its rows (`role="group"`, named by its `aria-label`): `value`, `defaultValue`,
 * `onValueChange`. The arrows move among its rows as among any rows; a pick chooses the row and closes the menu.
 */
export function DropdownMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

/** The props `DropdownMenuRadioGroup` takes, by name. */
export type DropdownMenuRadioGroupProps = ComponentProps<typeof DropdownMenuRadioGroup>;

/**
 * One row of a `DropdownMenuRadioGroup` (`role="menuitemradio"`): its `value`; the chosen row says `aria-checked` and
 * carries the check at its end.
 */
export function DropdownMenuRadioItem({
  className,
  icon,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem> & RowProps) {
  const row = useRow(children, props['aria-describedby']);
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(rowVariants({ variant: 'default' }), className)}
      {...props}
      {...row.says}
    >
      <RowBody {...(icon ? { icon } : {})} indicator row={row} />
    </MenuPrimitive.RadioItem>
  );
}

/** The props `DropdownMenuRadioItem` takes, by name. */
export type DropdownMenuRadioItemProps = ComponentProps<typeof DropdownMenuRadioItem>;

/** A hairline between two groups of rows (`role="separator"`), the panel's full width. */
export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn(SEPARATOR, className)} {...props} />
  );
}

/** The props `DropdownMenuSeparator` takes, by name. */
export type DropdownMenuSeparatorProps = ComponentProps<typeof DropdownMenuSeparator>;

/**
 * A heading over a group of rows: 12 px semibold words in the muted grey, 12 px in from the panel's sides, one line cut
 * with an ellipsis. Not a row: the keys and the pointer pass over it.
 */
export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label data-slot="dropdown-menu-label" className={cn(LABEL, className)} {...props} />;
}

/** The props `DropdownMenuLabel` takes, by name. */
export type DropdownMenuLabelProps = ComponentProps<typeof DropdownMenuLabel>;

/**
 * A sub menu's own close, for Escape in its panel: the primitive's Escape closes the whole menu, the menu pattern one
 * level — the sub menu, the focus back on its row. Its row is held for that.
 */
const SubLayer = createContext<{ close: () => void; row: RefObject<HTMLElement | null> } | null>(null);

/** Hands a node to the caller's ref, a function or an object. */
function setRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
}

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
 * The row that opens a sub menu: the inline-end arrow, Enter or the pointer opens it; the filled caret at its end; it
 * keeps the grey wash while its sub menu is open.
 */
export function DropdownMenuSubTrigger({
  className,
  icon,
  ref,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger> & RowProps) {
  const row = useRow(children, props['aria-describedby']);
  const layer = use(SubLayer);
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      setRef(layer?.row, element);
      setRef(ref, element);
    },
    [layer, ref],
  );
  return (
    <MenuPrimitive.SubTrigger
      ref={attach}
      data-slot="dropdown-menu-sub-trigger"
      className={cn(rowVariants({ variant: 'default' }), ROW_OPEN, className)}
      {...props}
      {...row.says}
    >
      <RowBody {...(icon ? { icon } : {})} caret row={row} />
    </MenuPrimitive.SubTrigger>
  );
}

/** The props `DropdownMenuSubTrigger` takes, by name. */
export type DropdownMenuSubTriggerProps = ComponentProps<typeof DropdownMenuSubTrigger>;

/**
 * A sub menu's panel (`role="menu"`), the menu's own, beside its row and 4 px off the menu's panel (7 px off the row),
 * its first row level with that row (3 px up, the panel's own inset); near the window's edge it flips to the row's other
 * side and stays 8 px inside. It portals to the end of `<body>`, or into `container`. The inline-start arrow and Escape
 * close it, the focus back on its row; the next Escape closes the menu (`onEscapeKeyDown` runs first; preventing it
 * keeps the sub menu open).
 */
export function DropdownMenuSubContent({
  className,
  container,
  sideOffset = SUB_SIDE_OFFSET,
  alignOffset = -3,
  collisionPadding = 8,
  onEscapeKeyDown,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubContent> & {
  /** Where the panel is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
}) {
  const layer = use(SubLayer);
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className={cn(PANEL, className)}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event);
          if (event.defaultPrevented || !layer) return;
          // stops the primitive's own close of the whole menu
          event.preventDefault();
          layer.close();
        }}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

/** The props `DropdownMenuSubContent` takes, by name. */
export type DropdownMenuSubContentProps = ComponentProps<typeof DropdownMenuSubContent>;
