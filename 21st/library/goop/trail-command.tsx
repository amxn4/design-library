'use client';

import { Command as CommandPrimitive, useCommandState } from 'cmdk';
import { Popover } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { titleWhenCut } from '@/lib/goop/trail/cut-title';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { boxInk } from '@/lib/goop/trail/icon-box';
import { TYPED_TEXT } from '@/lib/goop/trail/field-text';
import { MenuGlide } from '@/lib/goop/trail/menu-glide';
import { setRef } from '@/lib/goop/trail/set-ref';
import { Boxed, useBox } from '@/lib/goop/trail/use-box';
import { cn, partType } from '@/lib/goop/trail/utils';
import { menuSkin } from '@/components/ui/goop/trail/dropdown-menu';

/** A value no row holds: cmdk activates the first row when its value is empty, and at rest no row should be active. */
const NO_ACTIVE_ROW = '\u0000';

/** The popover's close, handed to its rows so a pick closes the menu. */
const ClosePopover = createContext<(() => void) | null>(null);

/**
 * Whether the panel round the list is a held picture (`data-still`): its list then rests with each row's own wash until a
 * person reaches a row or presses a key (lib/menu-glide.tsx, `held`).
 */
const StillPanel = createContext(false);

/**
 * The popover a filterable list opens in: Radix Popover's root, modal by default (a menu holds the focus until it is
 * closed). `open`/`defaultOpen`/`onOpenChange` as Radix's.
 */
export function CommandPopover({
  open,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  ...props
}: ComponentProps<typeof Popover.Root>) {
  const [inner, setInner] = useState(defaultOpen);
  const change = (next: boolean) => {
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };
  return (
    <ClosePopover value={() => change(false)}>
      <Popover.Root open={open ?? inner} onOpenChange={change} modal={modal} {...props} />
    </ClosePopover>
  );
}

/** The props `CommandPopover` takes, by name. */
export type CommandPopoverProps = ComponentProps<typeof CommandPopover>;

/**
 * What the panel is placed against when the opener is no trigger of its own, such as a select's trigger.
 *
 * The select's trigger keeps its own grammar: put it inside with `asChild`; it adds no element and no attribute.
 */
export function CommandPopoverAnchor(props: ComponentProps<typeof Popover.Anchor>) {
  return <Popover.Anchor {...props} />;
}

/** The props `CommandPopoverAnchor` takes, by name. */
export type CommandPopoverAnchorProps = ComponentProps<typeof CommandPopoverAnchor>;

/**
 * The trigger: put the theme's MenuButton (or any button) inside with `asChild`. It writes no `data-slot` of its own,
 * so the button keeps its own (the menu button's look reads it).
 */
export function CommandPopoverTrigger(props: ComponentProps<typeof Popover.Trigger>) {
  return <Popover.Trigger {...props} />;
}

/** The props `CommandPopoverTrigger` takes, by name. */
export type CommandPopoverTriggerProps = ComponentProps<typeof CommandPopoverTrigger>;

/** The panel (the menu look, shared with the dropdown menu). */
const PANEL = menuSkin.panel;

/**
 * The live panel's open and close, as the popover's: from 0.96 with its opacity on the base step and the enter curve,
 * and back out on the fast step and the exit curve, from the side nearest its trigger (the placement's
 * transform-origin), on transitions, so a close while it is still opening (a quick pick, Escape) leaves from where it
 * is, never jumping back to full first; while leaving it ignores the pointer. The theme's travel, with no distance set
 * (nothing moves), is played beside the close only so the primitive keeps the panel until it has gone (an animation on
 * the opacity or the scale would stop their transitions). The list inside never moves as it filters. Under reduced
 * motion both steps are cut to nothing and the travel to none: it comes and goes at once.
 */
const MOTION = [
  'origin-(--radix-popover-content-transform-origin)',
  'transition-[opacity,scale] duration-base ease-enter starting:opacity-0 starting:scale-96',
  'data-[state=closed]:opacity-0 data-[state=closed]:scale-96 data-[state=closed]:duration-fast data-[state=closed]:ease-exit',
  'data-[state=closed]:animate-(--animate-travel)',
  'data-[state=closed]:pointer-events-none',
].join(' ');

/** A held picture (`data-still`) does not move: it fades in where it rests, on the theme's enter. */
const STILL = 'transition-[opacity] motion-enter starting:opacity-0';

/**
 * A static preview's handlers stop Radix's own (focus, flip, dismissal). Written outside the panel's render: a closure
 * written inside it shares the render's scope, its children with it, and Radix's focus scope keeps these callbacks in a
 * timer after the panel has gone.
 */
const hold = (event: Event) => event.preventDefault();

/**
 * A frozen preview (`data-still` on the panel), for static documentation pictures: it takes no focus as it opens, never
 * flips, and only its trigger closes it (not Escape in its field). An attribute JSX accepts but no exported type names,
 * so your editor never offers it; read here and kept off the page. The palette's and the select's panels pass it on.
 */
type Held = { 'data-still'?: boolean };

/**
 * The panel, a dialog named by its aria-label, under its trigger at its start.
 *
 * Placed 4 px off the trigger, shifting and flipping to stay 8 px inside the window (`collisionPadding`), it portals to
 * the end of `<body>`, or into `container`. `closeOnSelect={false}` keeps it open after a pick (a list set in several
 * picks); a pick closes it by default.
 */
export function CommandPopoverContent({
  className,
  container,
  closeOnSelect = true,
  side = 'bottom',
  align = 'start',
  sideOffset = 4,
  collisionPadding = 8,
  children,
  ...rest
}: ComponentProps<typeof Popover.Content> & {
  /** Where the layer is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
  /** Whether a pick closes the popover; true by default. */
  closeOnSelect?: boolean;
}) {
  const { 'data-still': still = false, ...props } = rest as typeof rest & Held;
  const close = use(ClosePopover);
  // Radix's focus scope returns focus from a timer that still holds the panel's props after it unmounts; the children
  // (which may hold nodes of the page they are drawn in) are read through a box emptied as the panel goes, so that
  // timer keeps nothing of the page alive.
  const box = useBox(children);
  return (
    <Popover.Portal container={container}>
      <Popover.Content
        data-slot="command-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(PANEL, still ? STILL : MOTION, className)}
        {...(still
          ? {
              avoidCollisions: false,
              onOpenAutoFocus: hold,
              onFocusOutside: hold,
              onPointerDownOutside: hold,
              onEscapeKeyDown: hold,
            }
          : {})}
        {...props}
      >
        <ClosePopover value={closeOnSelect ? close : null}>
          <StillPanel value={still}>
            <Boxed box={box} />
          </StillPanel>
        </ClosePopover>
      </Popover.Content>
    </Popover.Portal>
  );
}

/** The props `CommandPopoverContent` takes, by name. */
export type CommandPopoverContentProps = ComponentProps<typeof CommandPopoverContent>;

/**
 * A list of actions or options narrowed by typing; for a short menu with no search use DropdownMenu, and to pick a form
 * value use Select. The block's root: cmdk's, no row active until a key, the pointer or a search makes one.
 */
export function Command({
  className,
  defaultValue = NO_ACTIVE_ROW,
  ...props
}: ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      defaultValue={defaultValue}
      // It may be narrower than its rows' words (in a grid's or a flex row's cell): its rows cut them.
      className={cn('flex flex-col min-h-0 min-w-0 outline-none', className)}
      {...props}
    />
  );
}

/** The props `Command` takes, by name. */
export type CommandProps = ComponentProps<typeof Command>;

/** cmdk's combobox role and expanded flag, taken off the search field (left undefined, the element's type speaks). */
const UNSET_COMBOBOX = { role: undefined, 'aria-expanded': undefined } as const;

/**
 * The list's own search row, left as it is: 36 px high (the touch size on a touch screen), its words 14 px in from the
 * start, a hairline under it, a grey placeholder and the theme's 1 px keyboard ring inside its box. A `className` of
 * the caller's replaces it whole (a palette's or a select's field draws its own row round the field).
 */
const SEARCH_ROW = [
  'w-full h-9 touch:h-control-touch ps-3.5 pe-3 border-b-half border-b-border text-base leading-auto',
  'bg-transparent outline-none appearance-none cursor-text caret-primary',
  '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
  'data-[focus-visible]:outline-solid data-[focus-visible]:outline-1 data-[focus-visible]:-outline-offset-1 data-[focus-visible]:outline-ring',
  'text-secondary-foreground placeholder:text-muted-foreground',
  'transition-[color] duration-fast ease-in-out',
].join(' ');

/**
 * The search field that filters the rows, shown by default; name it with `aria-label` (a placeholder is no name).
 *
 * `visible={false}` keeps it for a screen reader alone (a menu typed into): typing still filters. cmdk writes `type="text"`, `role="combobox"` and `aria-expanded`; this field is a search field
 * (a `searchbox` by its type, pointing at the active row) that opens nothing itself, so cmdk's input is laid onto one
 * (`asChild`: the element's own attributes win, on every render; its role is the one its type implies).
 */
export function CommandInput({
  className,
  visible = true,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input> & {
  visible?: boolean;
}) {
  const [field, opening] = useOpeningRow();
  return (
    <CommandPrimitive.Input {...{ asChild: true }} {...props}>
      <input
        ref={field}
        data-slot="command-input"
        type="search"
        {...UNSET_COMBOBOX}
        {...(opening ? { 'aria-activedescendant': opening } : {})}
        // Its typed words are 16 px on a phone (lib/field-text.ts), shown or hidden, so the page never zooms into it as
        // it takes focus.
        className={cn(TYPED_TEXT, visible && className === undefined && SEARCH_ROW, !visible && 'sr-only', className)}
      />
    </CommandPrimitive.Input>
  );
}

/** The props `CommandInput` takes, by name. */
export type CommandInputProps = ComponentProps<typeof CommandInput>;

/**
 * cmdk points its field at the active row only once a key, the pointer or a search has moved it; a row active as the
 * list opens (the select's chosen value) is read off the list instead, until cmdk names one itself. Returns the field's
 * own ref (the list is found from it) and that row's id.
 */
function useOpeningRow(): [field: RefObject<HTMLInputElement | null>, opening: string | undefined] {
  const field = useRef<HTMLInputElement>(null);
  const named = useCommandState((state) => state.selectedItemId);
  const value = useCommandState((state) => state.value);
  const count = useCommandState((state) => state.filtered.count);
  const [row, setRow] = useState<string>();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the rows register after the field mounts; their count changing re-reads the active one
  useLayoutEffect(() => {
    if (named || value === undefined) return;
    const active = field.current?.closest('[cmdk-root]')?.querySelector('[cmdk-item][aria-selected="true"]');
    setRow(active?.id || undefined);
  }, [named, value, count]);
  return [field, named ? undefined : row];
}

/**
 * The scrolling list of rows.
 *
 * The listbox around cmdk's sizer, which holds the rows 6 px from either end. A live list draws the menus' one
 * travelling wash (lib/menu-glide.tsx, `menuSkin.glide`) on its active row, under the rows, after the sizer (so the
 * sizer holds the rows alone, as cmdk orders them); a held picture (`data-still` on its panel) keeps each row's own
 * until a person reaches a row or presses a key, and glides from then on.
 */
export function CommandList({ className, ref, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  const held = use(StillPanel);
  const [list, setList] = useState<HTMLDivElement | null>(null);
  // one callback for the list's life (a new one each render would hand the element over again on every render)
  const hold = useCallback(
    (node: HTMLDivElement | null) => {
      setList(node);
      return setRef(ref, node);
    },
    [ref],
  );
  return (
    <>
      <CommandPrimitive.List
        ref={hold}
        data-slot="command-list"
        data-glide={held ? undefined : ''}
        className={cn(
          'flex flex-col min-h-0 min-w-43.5 overflow-x-hidden overflow-y-auto',
          '[&>[cmdk-list-sizer]:not(:has(>[cmdk-empty]))]:py-1.5',
          'data-[glide]:relative data-[glide]:isolate',
          className,
        )}
        {...props}
      />
      {list
        ? createPortal(
            <MenuGlide source="listbox" data-slot="command-highlight" className={menuSkin.glide.wash} held={held} />,
            list,
          )
        : null}
    </>
  );
}

/** The props `CommandList` takes, by name. */
export type CommandListProps = ComponentProps<typeof CommandList>;

/**
 * The words shown while no row matches.
 *
 * Its 42 px box runs 1 px past the list (`-mb-px`), so the panel stays 42 px tall, not 43.
 */
export function CommandEmpty({ className, children, ...props }: ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('flex items-center justify-center h-10.5 -mb-px px-3.5 pt-0.5 pb-1', className)}
      {...props}
    >
      <span className="flex items-center w-full">
        <span className="text-base leading-auto font-book text-subtle-foreground text-start">{children}</span>
      </span>
    </CommandPrimitive.Empty>
  );
}

/** The props `CommandEmpty` takes, by name. */
export type CommandEmptyProps = ComponentProps<typeof CommandEmpty>;

/**
 * A group of rows under its heading: 30 px, 14 px in and 8 px above and below its 12 px words at weight 500 on their
 * normal line height, in grey, cut on one line.
 */
export function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        '[&_[cmdk-group-heading]]:h-7.5 [&_[cmdk-group-heading]]:px-3.5 [&_[cmdk-group-heading]]:py-2',
        '[&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:leading-auto [&_[cmdk-group-heading]]:font-medium',
        '[&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:text-start [&_[cmdk-group-heading]]:whitespace-nowrap',
        '[&_[cmdk-group-heading]]:overflow-hidden [&_[cmdk-group-heading]]:text-ellipsis',
        className,
      )}
      {...props}
    />
  );
}

/** The props `CommandGroup` takes, by name. */
export type CommandGroupProps = ComponentProps<typeof CommandGroup>;

/**
 * A hairline between groups, hidden while searching.
 *
 * 6 px above and below a 0.5 px line in the border colour.
 */
export function CommandSeparator({ className, ...props }: ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator data-slot="command-separator" className={cn(menuSkin.separator, className)} {...props}>
      <div data-slot="command-separator-line" className={menuSkin.separatorLine} />
    </CommandPrimitive.Separator>
  );
}

/** The props `CommandSeparator` takes, by name. */
export type CommandSeparatorProps = ComponentProps<typeof CommandSeparator>;

export function CommandShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="command-shortcut" className={cn(menuSkin.shortcut, className)} {...props} />;
}

/** The props `CommandShortcut` takes, by name. */
export type CommandShortcutProps = ComponentProps<typeof CommandShortcut>;

/**
 * The submenu row's caret: the pack's play triangle, filled in the current colour, at the end of a 16 × 7.5 px box, its
 * ink 5 × 5.5 px.
 */
const CARET = menuSkin.caret;

/**
 * The chosen row's check mark: the pack's check in a 16 px box, its ink 10 × 8 px, 1 px before the row's end, in the
 * dark text colour; it changes in place with a short fade.
 */
const CHECK = menuSkin.check;

const isShortcut = (child: ReactNode): child is ReactElement =>
  isValidElement(child) && partType(child) === CommandShortcut;

/** A row's `icon`: the pack icon 14 px in its 16 px box, as a menu row's (dropdown-menu.tsx); a small icon at its own size. */
const ROW_ICON_INK = { x: 1, y: 1, w: 14, h: 14 } as const;
/** The row's 16 px icon box. */
const ROW_ICON_BOX = { w: 16, h: 16 } as const;

/**
 * One row; picking it calls onSelect and closes the popover.
 *
 * Its words are its children; a `CommandShortcut` among them goes to the row's end, and `submenu` adds the filled caret
 * there. Picking it (Enter on the active row, or a click) calls `onSelect` and closes the popover it is in (unless that
 * panel says `closeOnSelect={false}`). `icon` draws a pack icon by name in a 16 px box before the words, as a menu row's;
 * `mark` sets the caller's own element there instead (an avatar, a status's mark); `checked` marks a row of a choice
 * (`aria-checked`) and draws the check mark after the words on the chosen one, its place kept empty on the others.
 */
export function CommandItem({
  className,
  children,
  submenu = false,
  icon,
  mark,
  checked,
  onSelect,
  ...props
}: ComponentProps<typeof CommandPrimitive.Item> & {
  /** A row that opens more: the caret at its end. */
  submenu?: boolean;
  /** The row's icon before its words, a pack icon by name, as a menu row's `icon`. */
  icon?: IconName;
  /** The caller's own element before the words, in place of `icon` (an avatar, a status's mark). */
  mark?: ReactNode;
  /** In a choice, whether this row is the chosen one (a check mark); left out, the row is no choice. */
  checked?: boolean;
}) {
  const close = use(ClosePopover);
  const all = Children.toArray(children);
  const hints = all.filter(isShortcut);
  const words = all.filter((child) => !isShortcut(child));
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      onSelect={(value) => {
        onSelect?.(value);
        close?.();
      }}
      className={cn(menuSkin.row, 'data-[disabled=true]:pointer-events-none', className)}
      {...(checked === undefined ? {} : { 'aria-checked': checked })}
      {...props}
    >
      <span
        data-slot="command-item-highlight"
        aria-hidden="true"
        className={cn(
          menuSkin.highlight,
          'group-data-[selected=true]/row:bg-tint group-not-data-[selected=true]/row:invisible',
          menuSkin.glide.row,
        )}
      />
      <span
        data-slot="command-item-content"
        className={cn(menuSkin.content, 'group-data-[selected=true]/row:text-foreground')}
      >
        {mark === undefined && icon === undefined ? null : (
          <span data-slot="command-item-icon" aria-hidden="true" className={menuSkin.icon}>
            {mark ??
              (icon === undefined ? null : (
                <Glyph
                  icon={icon}
                  box={ROW_ICON_BOX}
                  ink={boxInk(icon, ROW_ICON_INK, ROW_ICON_BOX)}
                  className="shrink-0 stroke-muted-foreground"
                />
              ))}
          </span>
        )}
        <span data-slot="command-item-label" className={menuSkin.label}>
          <span data-slot="command-item-text" className={menuSkin.text} onPointerEnter={titleWhenCut}>
            {words}
          </span>
        </span>
        {checked === undefined ? null : checked ? (
          // one check on every row of a choice, unseen on the rows not chosen: its place is kept (a list as wide as its
          // rows never widens when a pick draws the check), and a pick changes it in place (the same element, React
          // keeps it across both branches), the old row's fading out as the new row's fades in (the select holds its
          // list open after a pick, so the change is seen)
          <Glyph
            data-slot="command-item-indicator"
            data-state="checked"
            aria-hidden="true"
            icon="check"
            box={CHECK.box}
            ink={CHECK.ink}
            className={cn(CHECK.className, CHECK.fade)}
          />
        ) : (
          <Glyph
            data-slot="command-item-check-slot"
            data-state="unchecked"
            aria-hidden="true"
            icon="check"
            box={CHECK.box}
            ink={CHECK.ink}
            className={cn(CHECK.className, CHECK.fade)}
          />
        )}
        {hints.length > 0 || submenu ? (
          <span data-slot="command-item-end" className={menuSkin.end}>
            {hints}
            {submenu ? (
              <Glyph
                data-slot="command-item-end-icon"
                aria-hidden="true"
                icon="player-play"
                filled
                box={CARET.box}
                ink={CARET.ink}
                // it points to the row's end, so it turns in a right-to-left page, as the menus' carets do
                className={cn(CARET.className, 'rtl:-scale-x-100')}
              />
            ) : null}
          </span>
        ) : null}
      </span>
    </CommandPrimitive.Item>
  );
}

/** The props `CommandItem` takes, by name. */
export type CommandItemProps = ComponentProps<typeof CommandItem>;
