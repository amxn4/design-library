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
  cloneElement,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { titleWhenCut } from '@/lib/goop/meadow/cut-title';
import '@/lib/goop/meadow/focus-modality';
import { Glyph, type IconName, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn, partType } from '@/lib/goop/meadow/utils';

/** A value no row holds: cmdk activates the first row when its value is empty, and at rest no row should be active. */
const NO_ACTIVE_ROW = '\u0000';

/** The keyboard-focus mark the theme's modality runtime sets (lib/focus-modality.ts), read by `focus-keyboard:`. */
const FOCUS_MARK = 'data-focus-visible';

/** The popover's close, handed to its rows so a pick closes the panel. */
const ClosePopover = createContext<(() => void) | null>(null);

/** The root's `size`, read by its field, list, rows and captions. */
const Size = createContext<'md' | 'lg'>('md');

/**
 * The popover a filterable list opens in: Radix Popover's root, modal by default (the list holds the focus until it is
 * closed). `open` / `defaultOpen` / `onOpenChange` as Radix's.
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
 * What the panel is placed against when the opener is no trigger of its own, such as a field: put it inside with
 * `asChild`; it adds no element and no attribute.
 */
export function CommandPopoverAnchor(props: ComponentProps<typeof Popover.Anchor>) {
  return <Popover.Anchor {...props} />;
}

/** The props `CommandPopoverAnchor` takes, by name. */
export type CommandPopoverAnchorProps = ComponentProps<typeof CommandPopoverAnchor>;

/**
 * The trigger: put the theme's Button (or any button) inside with `asChild`. It writes no `data-slot` of its own, so
 * the button keeps its own look.
 */
export function CommandPopoverTrigger(props: ComponentProps<typeof Popover.Trigger>) {
  return <Popover.Trigger {...props} />;
}

/** The props `CommandPopoverTrigger` takes, by name. */
export type CommandPopoverTriggerProps = ComponentProps<typeof CommandPopoverTrigger>;

const PANEL = [
  'z-50 flex flex-col w-43 max-w-70 min-w-0 max-h-70.5 overflow-hidden outline-none',
  'origin-(--radix-popover-content-transform-origin)',
  'rounded-lg bg-linear-to-br from-popover/80 to-popover/90 backdrop-blur-sm shadow-lg ring-1 ring-input',
  'dark:from-popover/90 dark:to-popover/80',
  'font-sans text-base leading-4 text-foreground cursor-default select-none',
  'transition-opacity motion-enter starting:opacity-0',
].join(' ');

export function CommandPopoverContent({
  className,
  container,
  closeOnSelect = true,
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  onOpenAutoFocus,
  children,
  ...props
}: ComponentProps<typeof Popover.Content> & {
  /** Where the layer is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
  /** Whether a pick closes the popover; true by default. */
  closeOnSelect?: boolean;
}) {
  const close = use(ClosePopover);
  // The focus the panel gives its search field as it opens is the list's own, not one the keyboard moved: the field
  // shows its caret alone, whatever opened the list (the modality runtime marks it as it takes the focus).
  const opened = (event: Event) => {
    onOpenAutoFocus?.(event);
    if (event.defaultPrevented) return;
    const panel = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    const field = panel?.querySelector<HTMLInputElement>('[cmdk-input]');
    if (!field) return;
    event.preventDefault();
    field.focus();
    field.removeAttribute(FOCUS_MARK);
  };
  return (
    <Popover.Portal container={container}>
      <Popover.Content
        data-slot="command-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        onOpenAutoFocus={opened}
        className={cn(PANEL, className)}
        {...props}
      >
        <ClosePopover value={closeOnSelect ? close : null}>{children}</ClosePopover>
      </Popover.Content>
    </Popover.Portal>
  );
}

/** The props `CommandPopoverContent` takes, by name. */
export type CommandPopoverContentProps = ComponentProps<typeof CommandPopoverContent>;

/**
 * A list of actions or options narrowed by typing; for a short menu with no search use DropdownMenu, to pick a form
 * value Combobox. The block's root: cmdk's, no row active until a key, the pointer or a search makes one
 * (`defaultValue` opens on a row's value). Name it with `label` (the search field's name). It may be narrower than its
 * rows' words: its rows cut them. `size="lg"` is a search through things in a dialog: a taller field, a 520 px list and
 * roomier rows.
 */
export function Command({
  className,
  defaultValue = NO_ACTIVE_ROW,
  size = 'md',
  ...props
}: ComponentProps<typeof CommandPrimitive> & {
  /** `md` (the default) for a popover's list; `lg` for a search in a dialog. */
  size?: 'md' | 'lg';
}) {
  return (
    <Size value={size}>
      <CommandPrimitive
        data-slot="command"
        defaultValue={defaultValue}
        className={cn(
          'flex flex-col min-h-0 min-w-0 font-sans text-base leading-4 text-foreground outline-none',
          className,
        )}
        {...props}
      />
    </Size>
  );
}

/** The props `Command` takes, by name. */
export type CommandProps = ComponentProps<typeof Command>;

/** cmdk's combobox role and expanded flag, taken off the search field (left undefined, the element's type speaks). */
const UNSET_COMBOBOX = { role: undefined, 'aria-expanded': undefined } as const;

const FIELD_ROW = [
  'flex shrink-0 items-center border-b border-input',
  'bg-linear-to-br from-popover/80 to-popover/90 backdrop-blur-sm dark:from-popover/90 dark:to-popover/80',
].join(' ');

const FIELD = [
  'flex w-full min-w-0 p-3 bg-transparent appearance-none text-base leading-4 text-foreground placeholder:text-icon',
  'cursor-text select-text outline-solid outline-2 outline-offset-2 outline-transparent',
  'focus-keyboard:rounded-t-lg focus-keyboard:-outline-offset-2 focus-keyboard:outline-ring',
  '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
  TOUCH_BOX,
].join(' ');

const FIELD_LG = 'h-12 p-0 text-[16px] leading-6 font-normal';

/** The field's leading icon: 16 px in the icon grey, 12 px in, the words 8 px after it. */
const FIELD_ICON = 'flex shrink-0 ms-3 text-icon';

const FIELD_ICON_LG = 'flex shrink-0 me-2 text-foreground opacity-50';
const SEARCH_GLYPH = { box: { w: 20, h: 20 }, ink: { w: 16.67, h: 16.67, strokeWidth: 2 } } as const;

const FIELD_SHORTCUT = [
  'flex shrink-0 items-center justify-center h-5 min-w-5 me-2.5 p-1 rounded-md whitespace-nowrap cursor-default',
  'bg-accent-strong font-sans text-xs leading-none font-semibold tracking-wide text-icon-strong',
  'dark:bg-chip dark:text-muted-foreground',
].join(' ');

/**
 * The search field that filters the rows, shown by default in its row over the list; name it with the root's `label`
 * or an `aria-label` (a placeholder is no name).
 *
 * `icon` leads the field with a pack icon by name (a search's `search`); `shortcut` ends its row with the key that
 * opens the list, in a cap (it only says the key: bind it yourself).
 *
 * `visible={false}` keeps it for a screen reader alone (a menu typed into): typing still filters. cmdk writes
 * `type="text"`, `role="combobox"` and `aria-expanded`; this field is a search field (a `searchbox` by its type,
 * pointing at the active row) that opens nothing itself, so cmdk's input is laid onto one (`asChild`).
 */
export function CommandInput({
  className,
  visible = true,
  icon,
  shortcut,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input> & {
  /** The field's leading icon, a pack icon by name. */
  icon?: IconName;
  /** The key that opens the list, said in a cap at the field's end. */
  shortcut?: ReactNode;
  visible?: boolean;
}) {
  const field = useRef<HTMLInputElement>(null);
  const opening = useOpeningRow(field);
  const lg = use(Size) === 'lg';
  const input = (
    <CommandPrimitive.Input {...{ asChild: true }} {...props}>
      <input
        ref={field}
        data-slot="command-input"
        type="search"
        {...UNSET_COMBOBOX}
        {...(opening ? { 'aria-activedescendant': opening } : {})}
        className={cn(visible ? [FIELD, lg ? FIELD_LG : icon && 'ps-2'] : 'sr-only', className)}
      />
    </CommandPrimitive.Input>
  );
  if (!visible) return input;
  return (
    <div data-slot="command-input-row" className={cn(FIELD_ROW, lg && 'px-3')}>
      {icon === undefined ? null : (
        <span data-slot="command-input-icon" aria-hidden="true" className={lg ? FIELD_ICON_LG : FIELD_ICON}>
          {lg ? <ThemeGlyph icon={icon} box={SEARCH_GLYPH.box} ink={SEARCH_GLYPH.ink} /> : <Glyph icon={icon} />}
        </span>
      )}
      {input}
      {shortcut === undefined ? null : (
        <kbd data-slot="command-input-shortcut" className={cn(FIELD_SHORTCUT, lg && 'me-0')}>
          {shortcut}
        </kbd>
      )}
    </div>
  );
}

/** The props `CommandInput` takes, by name. */
export type CommandInputProps = ComponentProps<typeof CommandInput>;

/**
 * cmdk points its field at the active row only once a key, the pointer or a search has moved it; a row active as the
 * list opens (the first, or the root's `defaultValue`) is read off the list instead, until cmdk names one itself.
 */
function useOpeningRow(field: RefObject<HTMLInputElement | null>): string | undefined {
  const named = useCommandState((state) => state.selectedItemId);
  const value = useCommandState((state) => state.value);
  const count = useCommandState((state) => state.filtered.count);
  const [row, setRow] = useState<string>();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the rows register after the field mounts; their count changing re-reads the active one
  useLayoutEffect(() => {
    if (named || value === undefined) return;
    const active = field.current?.closest('[cmdk-root]')?.querySelector('[cmdk-item][aria-selected="true"]');
    setRow(active?.id || undefined);
  }, [field, named, value, count]);
  return named ? undefined : row;
}

const LIST = 'flex flex-col min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain';

/** The popover's list: its rows' 3 px frame, its own height capped. */
const LIST_MD = [
  'max-h-60.25 scroll-py-0.75',
  '[&>[cmdk-list-sizer]]:pb-0.75',
  '[&>[cmdk-list-sizer]>:first-child:not([cmdk-group]:has(>[cmdk-group-heading]))]:mt-0.75',
].join(' ');

const LIST_LG = 'h-130 p-1 scroll-py-1';

/**
 * The scrolling list of rows: 3 px below the last row, and above the first where no heading leads (a heading keeps its
 * own 8 px), at most 241 px high (the panel's 282 px less the field's row), scrolling inside past that. In a
 * `size="lg"` list it holds 520 px, 4 px round its rows.
 */
export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  const lg = use(Size) === 'lg';
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(LIST, lg ? LIST_LG : LIST_MD, className)}
      {...props}
    />
  );
}

/** The props `CommandList` takes, by name. */
export type CommandListProps = ComponentProps<typeof CommandList>;

/** The words shown while no row matches: a row's box and insets, in the muted grey. */
export function CommandEmpty({ className, ...props }: ComponentProps<typeof CommandPrimitive.Empty>) {
  const lg = use(Size) === 'lg';
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('mx-0.75 p-1.75 text-muted-foreground whitespace-nowrap', lg && 'mx-0 p-2', className)}
      {...props}
    />
  );
}

/** The props `CommandEmpty` takes, by name. */
export type CommandEmptyProps = ComponentProps<typeof CommandEmpty>;

/**
 * A group of rows under its `heading`: 12 px semibold words in the muted grey, 12 px in, 8 px under the field and 8 px
 * over the first row's frame (the row's wash 5 px under the words), cut on one line.
 */
const HEADING = [
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:mt-2 [&_[cmdk-group-heading]]:pb-2',
  '[&>[cmdk-group-heading]+[cmdk-group-items]]:-mt-0.75',
  '[&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground',
  '[&_[cmdk-group-heading]]:text-start [&_[cmdk-group-heading]]:whitespace-nowrap',
  '[&_[cmdk-group-heading]]:overflow-hidden [&_[cmdk-group-heading]]:text-ellipsis',
].join(' ');

/** A group of rows, under its `heading` when it has one. */
export function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
  return <CommandPrimitive.Group data-slot="command-group" className={cn(HEADING, className)} {...props} />;
}

/** The props `CommandGroup` takes, by name. */
export type CommandGroupProps = ComponentProps<typeof CommandGroup>;

/**
 * A hairline between groups, the panel's full width, in the field hairline's faint ink, 3 px from the rows on either
 * side; hidden while searching.
 */
export function CommandSeparator({ className, ...props }: ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('shrink-0 h-px my-0.75 bg-input', className)}
      {...props}
    />
  );
}

/** The props `CommandSeparator` takes, by name. */
export type CommandSeparatorProps = ComponentProps<typeof CommandSeparator>;

export function CommandShortcut({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        'flex items-baseline gap-0.75 text-sm leading-4 text-muted-foreground [&_kbd]:font-sans [&_kbd]:font-medium',
        className,
      )}
      {...props}
    />
  );
}

/** The props `CommandShortcut` takes, by name. */
export type CommandShortcutProps = ComponentProps<typeof CommandShortcut>;

/** A described row's second line: 11/12 words in the muted ink 1 px under the title; large, 12/16, 2 px under. */
const DESCRIPTION = 'block overflow-hidden text-ellipsis font-normal text-muted-foreground';

/**
 * A row's caption, a second line under its words: put it inside a `CommandItem`, after the words. The row stays one
 * option: its words name it, the caption describes it, and typing searches both.
 */
export function CommandDescription({ className, ...props }: ComponentProps<'span'>) {
  const lg = use(Size) === 'lg';
  // Hidden from the row's name (which is read from the row's content); the row's `aria-describedby` still reads it.
  return (
    <span
      data-slot="command-description"
      aria-hidden="true"
      className={cn(DESCRIPTION, lg ? 'pt-0.5 text-sm leading-4' : 'pt-px text-xs leading-3', className)}
      {...props}
    />
  );
}

/** The props `CommandDescription` takes, by name. */
export type CommandDescriptionProps = ComponentProps<typeof CommandDescription>;

const ROW = [
  'group/row relative flex items-center shrink-0 mx-0.75 p-1.75 rounded-md text-start whitespace-nowrap',
  'overflow-hidden text-ellipsis',
  'cursor-pointer outline-none transition-colors motion-hover',
  'data-[selected=true]:bg-accent-strong/60 dark:data-[selected=true]:bg-highlight',
  'data-[disabled=true]:pointer-events-none data-[disabled=true]:cursor-default data-[disabled=true]:opacity-50',
  TOUCH_BOX,
].join(' ');

const ICON = 'flex items-center justify-center shrink-0 text-icon';
/** A popover row's: the 16 px box, 8 px before the words. */
const ICON_MD = 'size-icon-md me-2';
/**
 * A large row's: a 30 px column for a thumbnail, 10 px before the words. A thumbnail taller than the row's two lines
 * (up to 38 px) reaches into the row's 8 px padding, so the row keeps its 50 px.
 */
const ICON_LG = 'w-7.5 -my-0.5 me-2.5';

/** A row's words: one line that takes the row's room, cut with an ellipsis, 6 px clear of what follows. */
const WORDS = 'min-w-0 grow pe-1.5 overflow-hidden text-ellipsis';

/**
 * The chosen row's check, the menu's and the select's: the pack's check, 14 px in the muted ink at a 1.98 px stroke,
 * 6 px after the words' room (12 px clear of the words), 1 px from the row's end.
 */
const CHECK = 'flex items-center justify-center shrink-0 size-icon-sm ms-1.5 -me-px text-muted-foreground';
const CHECK_GLYPH = { box: { w: 14, h: 14 }, ink: { x: 2.51, y: 3.68, w: 8.98, h: 7.23, strokeWidth: 1.98 } } as const;

/** The row's end: its key hint and a submenu row's caret, 6 px apart, 6 px after the words' room. */
const END = 'flex items-center shrink-0 gap-1.5 ms-1.5 text-icon';

/**
 * What Enter does on the active row, over the row's end: 12 px medium words and the Return key's cap, the words under
 * them fading out over 80 px into the row's fill.
 */
const ACTION = [
  'absolute inset-y-0 end-0 hidden items-center gap-2 ps-20 pe-3 text-sm font-medium text-foreground',
  'bg-linear-to-l rtl:bg-linear-to-r from-accent via-accent to-transparent dark:from-highlight dark:via-highlight',
  'group-data-[selected=true]/row:flex',
].join(' ');
const ACTION_KEY = [
  'flex items-center justify-center size-5 rounded-sm bg-accent-strong font-sans text-xs font-semibold',
  // in dark the cap's mark is the ink on the mid grey (5.6:1); the muted grey there read 3.05:1
  'text-muted-foreground dark:bg-dot dark:text-foreground',
].join(' ');

const isShortcut = (child: ReactNode): child is ReactElement =>
  isValidElement(child) && partType(child) === CommandShortcut;

const isDescription = (child: ReactNode): child is ReactElement<ComponentProps<'span'>> =>
  isValidElement(child) && partType(child) === CommandDescription;

/** The words a node draws, as one string. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/**
 * One row; picking it (Enter on the active row, or a click) calls `onSelect` with its value and closes the popover it
 * is in (unless that panel says `closeOnSelect={false}`).
 *
 * Its words are its children; a `CommandShortcut` among them goes to the row's end, and `submenu` adds the pack's
 * chevron there. `icon` draws a pack icon by name in a 16 px box before the words; `mark` sets the caller's own element
 * there instead (an avatar, a status's mark); `checked` marks a row of a choice (`aria-checked`) and draws the check at
 * the row's end on the chosen one, its place kept empty on the others. `disabled` takes it out of the keys and the
 * pointer.
 *
 * A `CommandDescription` among the children is the row's second line. `action` says what Enter does, at the row's end
 * while it is active. A row with either is valued by its first line's words unless you pass `value` (pass one when two
 * rows read alike).
 */
export function CommandItem({
  className,
  children,
  submenu = false,
  icon,
  mark,
  checked,
  action,
  onSelect,
  ...props
}: ComponentProps<typeof CommandPrimitive.Item> & {
  /** A row that opens more: the pack's chevron at its end. */
  submenu?: boolean | undefined;
  /** The row's icon before its words, a pack icon by name. */
  icon?: IconName | undefined;
  /** The caller's own element before the words, in place of `icon` (an avatar, a status's mark). */
  mark?: ReactNode | undefined;
  /** In a choice, whether this row is the chosen one (a check); left out, the row is no choice. */
  checked?: boolean;
  /** What Enter or a press does, at the row's end while it is the active row, with the Return key's cap. */
  action?: ReactNode;
}) {
  const close = use(ClosePopover);
  const lg = use(Size) === 'lg';
  const own = useId();
  const all = Children.toArray(children);
  const hints = all.filter(isShortcut);
  const caption = all.find(isDescription);
  const words = all.filter((child) => !isShortcut(child) && !isDescription(child));
  const captionId = caption ? (caption.props.id ?? `${own}caption`) : undefined;
  const actionId = action === undefined ? undefined : `${own}action`;
  // cmdk values a row by all it draws: a described or actioned row is valued by its words, and its caption is searched.
  const named = caption || actionId ? { value: props.value ?? textOf(words).trim() } : {};
  const searched = caption ? { keywords: props.keywords ?? [textOf(caption)] } : {};
  const describedBy = [props['aria-describedby'], captionId, actionId].filter(Boolean).join(' ');
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      onSelect={(value) => {
        onSelect?.(value);
        close?.();
      }}
      className={cn(ROW, lg && 'mx-0 p-2', className)}
      {...(checked === undefined ? {} : { 'aria-checked': checked })}
      {...props}
      {...named}
      {...searched}
      {...(describedBy ? { 'aria-describedby': describedBy } : {})}
    >
      {mark === undefined && icon === undefined ? null : (
        <span data-slot="command-item-icon" aria-hidden="true" className={cn(ICON, lg ? ICON_LG : ICON_MD)}>
          {mark ?? (icon === undefined ? null : <Glyph icon={icon} />)}
        </span>
      )}
      {caption ? (
        <span data-slot="command-item-label" className={WORDS}>
          <span
            data-slot="command-item-title"
            className={cn('block overflow-hidden text-ellipsis', lg && 'font-book')}
            onPointerEnter={titleWhenCut}
          >
            {words}
          </span>
          {cloneElement(caption, { id: captionId })}
        </span>
      ) : (
        <span data-slot="command-item-label" className={WORDS} onPointerEnter={titleWhenCut}>
          {words}
        </span>
      )}
      {checked === undefined ? null : (
        <span
          data-slot="command-item-indicator"
          data-state={checked ? 'checked' : 'unchecked'}
          aria-hidden="true"
          className={cn(CHECK, !checked && 'invisible')}
        >
          <ThemeGlyph icon="check" box={CHECK_GLYPH.box} ink={CHECK_GLYPH.ink} />
        </span>
      )}
      {hints.length > 0 || submenu ? (
        <span data-slot="command-item-end" className={END}>
          {hints}
          {submenu ? (
            <Glyph
              data-slot="command-item-end-icon"
              aria-hidden="true"
              icon="chevron-right"
              box={{ w: 14, h: 14 }}
              // it points to the row's end, so it turns in a right-to-left page
              className="rtl:-scale-x-100"
            />
          ) : null}
        </span>
      ) : null}
      {action === undefined ? null : (
        <span data-slot="command-item-action" aria-hidden="true" className={ACTION}>
          <span id={actionId}>{action}</span>
          <kbd className={ACTION_KEY}>↵</kbd>
        </span>
      )}
    </CommandPrimitive.Item>
  );
}

/** The props `CommandItem` takes, by name. */
export type CommandItemProps = ComponentProps<typeof CommandItem>;
