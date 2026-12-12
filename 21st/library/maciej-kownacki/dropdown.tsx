'use client'

import * as React from 'react'
import { DropdownMenu as DropdownPrimitive } from 'radix-ui'
import { NavArrowRight } from 'iconoir-react'
import { cn } from '@/lib/utils'
import { KbdGroup } from '@/registry/satin/ui/kbd'
import { useSatinLabels } from '@/registry/satin/ui/labels'
import { trackPointerModality } from '@/registry/satin/ui/pointer-modality'

// Rings after a mouse press: see pointer-modality.tsx.
trackPointerModality()

/**
 * DropdownMenu, 1:1 with the uiKit `DropdownMenu` (654:19150) and `DropdownMenu/Item`
 * (653:19165) sets. A 255px popover surface (max 520), 4px padding, radius-xl,
 * border/subtle, the shadcn `sm` shadow. Items are at least 32px high, 12px in, 6px top and
 * bottom, radius-lg, with an 8px gap between a 16px leading icon (text/muted), the content and
 * a trailing check (status green) when selected. An optional `shortcut` shows its keys (Kbd sm)
 * before the check. Hover, keyboard highlight and selected fill
 * bg/selected.
 *
 * Groups: `DropdownMenuGroup`. Content: a 14px medium label (20px line). `stacked` puts the
 * description under it, 2px apart, at 13px / 18px in text/muted; `inline` puts it on the same
 * baseline 12px after the label, at 13px, truncated. Groups have a 24px header in 12px
 * text/muted, in line with the rows' labels (past a checkbox or icon), and are 4px apart with a
 * border/default rule between them. Items are 4px apart. A row's `renderLabel` draws its label another
 * way, as a Badge for example.
 *
 * Submenus: `DropdownMenuSub` holds a `DropdownMenuSubTrigger` row (ending in a chevron) and a
 * `DropdownMenuSubContent` panel, which opens beside the row on hover, → or Enter and fades in
 * from 4px on the side it opens. Checkable rows: `DropdownMenuCheckboxItem` (a leading checkbox,
 * the menu stays open) and `DropdownMenuRadioItem`s in a `DropdownMenuRadioGroup` (the selected
 * check on the right, like `selected`).
 *
 * Built on the Radix DropdownMenu: arrow keys, typeahead, Escape, focus return, and the pointer's
 * safe triangle on the way from a submenu row to its panel. Right to left (read from the
 * trigger, or `dir`), ← opens a submenu and → closes it, and submenus open on the left.
 *
 * Other props on DropdownMenu, `ref` included, go to the menu's panel (the Radix Content).
 */
/** The popover surface menus share: radius-xl, border/subtle, bg/popover, and a shadow that is tight in Light and wide and soft in Dark (effect/shadow-float-contact, effect/shadow-float). */
/** @internal Shared by Satin's own components; not part of the public API and may change in any release. */
export const menuSurfaceClass = cn(
  'sa:rounded-xl sa:border sa:border-border-subtle sa:bg-bg-popover',
  'sa:[box-shadow:0_1px_3px_0_var(--sa-effect-shadow-float-contact),0_1px_2px_-1px_var(--sa-effect-shadow-float-contact),0_2px_20px_0_var(--sa-effect-shadow-float)]',
)
/** A group of rows, with a border/default rule under every group but the last. A border, not a 0.5px-high fill, so every rule snaps to the same device pixel and none comes out lighter. */
/** @internal Shared by Satin's own components; not part of the public API and may change in any release. */
export const menuGroupClass = 'sa:flex sa:flex-col sa:gap-1 sa:not-last:after:block sa:not-last:after:border-t sa:not-last:after:border-border-default'
/**
 * The 24px group header: 12px medium text/muted, as in the Command menu, in line with the rows'
 * labels (or their avatars), its text nearer the rows below than the edge above (in a Dropdown,
 * 12px over it and 8px under it).
 */
// text/muted: a group's name is read to find a row, so it needs 4.5:1 (subtle is 2.6:1).
// The start inset follows the rows after it: past a leading checkbox or 16px icon (12 + 16 + 8),
// a 20px icon (12 + 20 + 8), or both a checkbox and an icon (12 + 16 + 8 + 16 + 8). Rows led by
// a picture (an Avatar or an img) are people or things, not actions: the header starts at the
// picture's edge instead.
export const menuGroupLabelClass = cn(
  'sa:flex sa:h-6 sa:items-center sa:px-3 sa:pt-1 sa:text-xs sa:leading-3 sa:font-medium sa:tracking-normal sa:text-text-muted',
  'sa:[&:has(~[role=menuitemcheckbox])]:ps-9 sa:[&:has(~*_[data-slot=menu-item-icon])]:ps-9',
  'sa:[&:has(~*_[data-slot=menu-item-icon][data-large])]:ps-10 sa:[&:has(~[role=menuitemcheckbox]_[data-slot=menu-item-icon])]:ps-15',
  'sa:[&:has(~*_[data-slot=menu-item-icon]>:is([data-slot=avatar],img))]:ps-3!',
)

export interface DropdownMenuProps
  extends Omit<
    React.ComponentProps<typeof DropdownPrimitive.Content>,
    'children' | 'asChild' | 'side' | 'align' | 'sideOffset' | 'onFocusOutside'
  > {
  /** The element that opens the menu. Rendered with `asChild`, so pass a Button. */
  trigger: React.ReactNode
  /**
   * `DropdownMenuItem`s, optionally inside `DropdownMenuGroup`s; also `DropdownMenuSub`s,
   * `DropdownMenuCheckboxItem`s and `DropdownMenuRadioGroup`s.
   */
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Modal menus block the rest of the page while open. */
  modal?: boolean
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  /** Portal target, for the menu and its submenus. Defaults to `document.body`. */
  container?: HTMLElement | null
  /** Accessible name for the menu, when the trigger's text doesn't say enough. */
  'aria-label'?: string
  /** Focus moved outside a non-modal menu; call `preventDefault()` to keep it open. */
  onFocusOutside?: (event: Event) => void
  /**
   * Reading direction: which arrow opens a submenu and the side it opens on. Read from the
   * trigger when left out.
   */
  dir?: 'ltr' | 'rtl'
  className?: string
}

type Dir = 'ltr' | 'rtl'

/** The direction an element is laid out in: its `dir`, inherited, else the CSS `direction`. */
function directionOf(el: Element): Dir {
  try {
    return el.matches(':dir(rtl)') ? 'rtl' : 'ltr'
  } catch {
    return getComputedStyle(el).direction === 'rtl' ? 'rtl' : 'ltr'
  }
}

/** Where the menu portals, so its submenus open in the same place. */
const MenuContainer = React.createContext<HTMLElement | null | undefined>(undefined)

export function DropdownMenu({
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  container,
  onFocusOutside,
  dir: dirProp,
  className,
  ...props
}: DropdownMenuProps) {
  // Radix reads the direction from a DirectionProvider only and falls back to left to right, so
  // in a right-to-left page it set dir="ltr" on the panel and kept → for opening submenus. Read it
  // from the trigger instead, again on every open; a `dir` on the menu wins.
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [pageDir, setPageDir] = React.useState<Dir>('ltr')
  const readDir = React.useCallback(() => {
    if (triggerRef.current) setPageDir(directionOf(triggerRef.current))
  }, [])
  React.useEffect(readDir, [readDir, open])
  const dir = dirProp ?? pageDir

  return (
    <DropdownPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        if (next) readDir()
        onOpenChange?.(next)
      }}
      modal={modal}
      dir={dir}
    >
      <DropdownPrimitive.Trigger asChild ref={triggerRef}>
        {trigger}
      </DropdownPrimitive.Trigger>
      <DropdownPrimitive.Portal container={container}>
        <DropdownPrimitive.Content
          collisionPadding={8}
          {...props}
          data-slot="dropdown-menu"
          side={side}
          align={align}
          sideOffset={sideOffset}
          onFocusOutside={onFocusOutside}
          className={cn(
            'sa:pointer-events-auto sa:z-50 sa:flex sa:w-[255px] sa:max-w-[520px] sa:flex-col sa:gap-1 sa:overflow-x-clip sa:overflow-y-auto sa:p-1',
            'sa:max-h-(--radix-dropdown-menu-content-available-height)',
            menuSurfaceClass,
            'sa:origin-(--radix-dropdown-menu-content-transform-origin) sa:outline-none',
            'sa:data-[state=open]:animate-[satin-enter_var(--sa-duration-base)_var(--sa-ease-out)]',
            className,
          )}
        >
          <MenuContainer.Provider value={container}>{children}</MenuContainer.Provider>
        </DropdownPrimitive.Content>
      </DropdownPrimitive.Portal>
    </DropdownPrimitive.Root>
  )
}

/* ------------------------------------------------------------------------------------------ */

export interface DropdownMenuGroupProps extends React.ComponentProps<typeof DropdownPrimitive.Group> {
  /** The 24px group header. */
  label?: React.ReactNode
}

/** A titled group of items (Figma `_dropdown/group`). Groups get a rule between them. */
export function DropdownMenuGroup({ label, children, className, ...props }: DropdownMenuGroupProps) {
  const labelId = React.useId()
  return (
    <DropdownPrimitive.Group
      data-slot="dropdown-group"
      // The header names the group, so a screen reader says "Show columns, group" on the way in.
      aria-labelledby={label ? labelId : undefined}
      // Figma's divider lives inside the group, 8px under the last item; the last group has none.
      className={cn(menuGroupClass, className)}
      {...props}
    >
      {label ? (
        <DropdownPrimitive.Label id={labelId} className={menuGroupLabelClass}>
          {label}
        </DropdownPrimitive.Label>
      ) : null}
      {children}
    </DropdownPrimitive.Group>
  )
}

/* ------------------------------------------------------------------------------------------ */

/**
 * The row skin every menu shares: Dropdown, Select, Combobox and the Command menu. The highlight
 * is bg/selected; a row reached with the keyboard also gets the focus ring inside its edge, since
 * the fill alone is too faint to find (1.2:1). Real focus (Radix menus) shows it through
 * :focus-visible; lists that keep focus in a field (Combobox, Command menu) set data-keyboard.
 */
/** @internal Shared by Satin's own components; not part of the public API and may change in any release. */
export const menuItemClass = cn(
  'sa:flex sa:min-h-menu-row sa:w-full sa:cursor-pointer sa:items-center sa:gap-2 sa:rounded-lg sa:px-3 sa:py-1.5 sa:text-start sa:outline-none sa:select-none',
  'sa:focus-visible:[box-shadow:inset_0_0_0_2px_var(--sa-action-focus-ring)] sa:data-[keyboard]:[box-shadow:inset_0_0_0_2px_var(--sa-action-focus-ring)]',
  'sa:transition-colors sa:duration-(--sa-duration-fast) sa:ease-(--sa-ease-out)',
  'sa:data-[highlighted]:bg-bg-selected sa:data-[force=hover]:bg-bg-selected sa:data-[selected]:bg-bg-selected',
  'sa:data-[disabled]:pointer-events-none sa:data-[disabled]:opacity-50',
  'sa:[&_svg]:pointer-events-none sa:[&_svg]:shrink-0',
)

export interface MenuItemContentProps {
  label: React.ReactNode
  description?: React.ReactNode
  /** Leading icon. 16px by default; stacked two-line items may use 20px (`iconSize={20}`). */
  icon?: React.ReactNode
  iconSize?: 16 | 20
  /** Marks the current value: a trailing check. */
  selected?: boolean
  layout?: 'stacked' | 'inline'
  /** Keys that run the item, e.g. "⌘N", shown on the right (Figma's `showShortcut`). */
  shortcut?: string
  /**
   * Draws the label: as a Badge, say, or wrapped in Radix Select's `ItemText`. `label` still
   * names the row and drives typeahead, so keep its words in what you draw.
   */
  renderLabel?: (label: React.ReactNode) => React.ReactNode
}

/** What sits inside a menu row: icon, label and description, then shortcut and check. */
export function MenuItemContent({
  label,
  description,
  icon,
  iconSize = 16,
  selected = false,
  layout = 'stacked',
  shortcut,
  renderLabel = (l) => l,
}: MenuItemContentProps) {
  const labels = useSatinLabels()
  return (
    <>
      {icon ? (
        <span
          // A group header reads these to line up with the labels (menuGroupLabelClass).
          data-slot="menu-item-icon"
          data-large={iconSize === 20 || undefined}
          className={cn(
            'sa:grid sa:shrink-0 sa:place-items-center sa:text-text-muted',
            iconSize === 20 ? 'sa:size-5 sa:[&_svg]:size-5 sa:[&_svg]:[stroke-width:1.5]' : 'sa:size-4 sa:[&_svg]:size-4 sa:[&_svg]:[stroke-width:1.875]',
          )}
        >
          {icon}
        </span>
      ) : null}

      {layout === 'stacked' ? (
        <span className="sa:flex sa:min-w-0 sa:flex-1 sa:flex-col sa:justify-center sa:gap-0.5">
          <span className="sa:text-base sa:leading-5 sa:font-medium sa:text-text-default">{renderLabel(label)}</span>
          {description ? <span className="sa:text-sm sa:leading-[18px] sa:text-text-muted">{description}</span> : null}
        </span>
      ) : (
        <span className="sa:flex sa:min-w-0 sa:flex-1 sa:items-baseline sa:gap-3">
          <span className="sa:shrink-0 sa:text-base sa:leading-5 sa:font-medium sa:whitespace-nowrap sa:text-text-default">{renderLabel(label)}</span>
          {description ? (
            <span className="sa:min-w-0 sa:flex-1 sa:truncate sa:text-sm sa:text-text-muted">{description}</span>
          ) : null}
        </span>
      )}

      {shortcut && <KbdGroup keys={shortcut} aria-hidden />}
      {selected && <span className="sa:sr-only">({labels.selected})</span>}
      {selected && <SelectedCheck />}
    </>
  )
}

/** The trailing check of the current value, in status green. */
function SelectedCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="sa:text-status-green-fg">
      <path
        d="M3.33333 8.66667L6 11.3333L12.6667 4.66667"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export interface DropdownMenuItemProps
  extends Omit<React.ComponentProps<typeof DropdownPrimitive.Item>, 'children'>,
    Omit<MenuItemContentProps, 'label'> {
  label: string
}

export function DropdownMenuItem({
  label,
  description,
  icon,
  iconSize = 16,
  selected = false,
  layout = 'stacked',
  shortcut,
  renderLabel,
  className,
  ...props
}: DropdownMenuItemProps) {
  return (
    <DropdownPrimitive.Item
      data-slot="dropdown-item"
      data-selected={selected || undefined}
      textValue={label}
      className={cn(menuItemClass, className)}
      {...props}
    >
      <MenuItemContent
        label={label}
        description={description}
        icon={icon}
        iconSize={iconSize}
        selected={selected}
        layout={layout}
        shortcut={shortcut}
        renderLabel={renderLabel}
      />
    </DropdownPrimitive.Item>
  )
}

/* ------------------------------------------------------------------------------------------ */

export interface DropdownMenuSubProps {
  /** A `DropdownMenuSubTrigger` and its `DropdownMenuSubContent`. */
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * A submenu: holds the row that opens it, a `DropdownMenuSubTrigger`, and its panel, a
 * `DropdownMenuSubContent` with the submenu's rows. Renders no element of its own.
 */
export function DropdownMenuSub({ children, open, defaultOpen, onOpenChange }: DropdownMenuSubProps) {
  return (
    <DropdownPrimitive.Sub open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </DropdownPrimitive.Sub>
  )
}

export interface DropdownMenuSubTriggerProps
  extends Omit<React.ComponentProps<typeof DropdownPrimitive.SubTrigger>, 'children' | 'asChild'>,
    Pick<MenuItemContentProps, 'description' | 'icon' | 'iconSize' | 'layout'> {
  label: string
}

/**
 * The row that opens a submenu: an item's look, ending in a text/muted chevron (mirrored right to
 * left). It stays filled bg/selected while its submenu is open. Hover, →, Enter or Space opens it.
 *
 * Other props, `ref` included, go to the row (the Radix SubTrigger).
 */
export function DropdownMenuSubTrigger({
  label,
  description,
  icon,
  iconSize = 16,
  layout = 'stacked',
  className,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <DropdownPrimitive.SubTrigger
      data-slot="dropdown-sub-trigger"
      textValue={label}
      className={cn(menuItemClass, 'sa:data-[state=open]:bg-bg-selected', className)}
      {...props}
    >
      <MenuItemContent label={label} description={description} icon={icon} iconSize={iconSize} layout={layout} />
      <NavArrowRight aria-hidden className="sa:size-4 sa:text-text-muted sa:[stroke-width:1.875] sa:rtl:-scale-x-100" />
    </DropdownPrimitive.SubTrigger>
  )
}

export interface DropdownMenuSubContentProps
  extends Omit<React.ComponentProps<typeof DropdownPrimitive.SubContent>, 'asChild'> {
  /** The submenu's rows: `DropdownMenuItem`s, groups, checkable rows, or another `DropdownMenuSub`. */
  children: React.ReactNode
  /** Portal target. Defaults to the menu's own `container`. */
  container?: HTMLElement | null
}

/**
 * A submenu's panel: the menu's surface, 220px wide, beside its row with the first rows level
 * (4px off). It fades in from 4px on the side it opens, so it seems to come out of the row; right
 * to left, or with no room on the right, that is the left.
 *
 * Other props, `ref` included, go to the panel (the Radix SubContent).
 */
export function DropdownMenuSubContent({ container, className, children, ...props }: DropdownMenuSubContentProps) {
  const menuContainer = React.useContext(MenuContainer)
  return (
    <DropdownPrimitive.Portal container={container === undefined ? menuContainer : container}>
      <DropdownPrimitive.SubContent
        // 4px off the row; -5 (the panel's 4px padding and 1px border) puts its first row level with it.
        sideOffset={4}
        alignOffset={-5}
        collisionPadding={8}
        {...props}
        data-slot="dropdown-sub-content"
        className={cn(
          'sa:pointer-events-auto sa:z-50 sa:flex sa:w-[220px] sa:max-w-[calc(100vw-16px)] sa:flex-col sa:gap-1 sa:overflow-x-clip sa:overflow-y-auto sa:p-1',
          'sa:max-h-(--radix-dropdown-menu-content-available-height)',
          menuSurfaceClass,
          'sa:origin-(--radix-dropdown-menu-content-transform-origin) sa:outline-none',
          className,
        )}
      >
        {children}
      </DropdownPrimitive.SubContent>
    </DropdownPrimitive.Portal>
  )
}

/* ------------------------------------------------------------------------------------------ */

export interface DropdownMenuCheckboxItemProps
  extends Omit<
      React.ComponentProps<typeof DropdownPrimitive.CheckboxItem>,
      'children' | 'checked' | 'defaultChecked' | 'onCheckedChange'
    >,
    Omit<MenuItemContentProps, 'label' | 'selected'> {
  label: string
  /** Controlled state. `'indeterminate'` for a row that stands for a set only partly on. */
  checked?: boolean | 'indeterminate'
  /** The state it starts in, when uncontrolled. */
  defaultChecked?: boolean | 'indeterminate'
  /** The row was toggled; an indeterminate row turns on. */
  onCheckedChange?: (checked: boolean) => void
  /** Closes the menu once toggled. Off, so several rows can be set in one go. */
  closeOnSelect?: boolean
}

/**
 * A row that turns something on or off, like a column of a view: a leading 16px checkbox (the
 * Checkbox's look) before the item's content. Its role is `menuitemcheckbox`, with `aria-checked`.
 * Enter or Space toggles it; the menu stays open unless `closeOnSelect`.
 *
 * Other props, `ref` included, go to the row (the Radix CheckboxItem).
 */
export function DropdownMenuCheckboxItem({
  label,
  description,
  icon,
  iconSize = 16,
  layout = 'stacked',
  shortcut,
  renderLabel,
  checked,
  defaultChecked = false,
  onCheckedChange,
  closeOnSelect = false,
  onSelect,
  className,
  ...props
}: DropdownMenuCheckboxItemProps) {
  const [own, setOwn] = React.useState(defaultChecked)
  const state = checked ?? own
  return (
    <DropdownPrimitive.CheckboxItem
      data-slot="dropdown-checkbox-item"
      textValue={label}
      className={cn(menuItemClass, className)}
      {...props}
      checked={state}
      onCheckedChange={(next) => {
        if (checked === undefined) setOwn(next)
        onCheckedChange?.(next)
      }}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
    >
      {/* Always there, so the label never moves; its data-state draws checked and indeterminate. */}
      <DropdownPrimitive.ItemIndicator forceMount aria-hidden className="satin-checkbox">
        {/* -1px so the 16px glyph sits on the box, not inside its 1px border (as in Checkbox). */}
        <span className="sa:-m-px sa:grid sa:size-4 sa:place-items-center">
          {state === true || state === 'indeterminate' ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              {state === 'indeterminate' ? (
                <path d="M3.6 8H12.4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              ) : (
                <path
                  d="M3.33333 8.66667L6 11.3333L12.6667 4.66667"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          ) : null}
        </span>
      </DropdownPrimitive.ItemIndicator>
      <MenuItemContent
        label={label}
        description={description}
        icon={icon}
        iconSize={iconSize}
        layout={layout}
        shortcut={shortcut}
        renderLabel={renderLabel}
      />
    </DropdownPrimitive.CheckboxItem>
  )
}

/* ------------------------------------------------------------------------------------------ */

export interface DropdownMenuRadioGroupProps
  extends Omit<React.ComponentProps<typeof DropdownPrimitive.RadioGroup>, 'value' | 'defaultValue' | 'onValueChange'> {
  /** The 24px group header; it also names the group for screen readers. */
  label?: React.ReactNode
  /** Controlled: the selected row's `value`. */
  value?: string
  /** The row selected at first, when uncontrolled. */
  defaultValue?: string
  onValueChange?: (value: string) => void
}

/**
 * One choice among `DropdownMenuRadioItem`s, like a sort order or a stage: a group with the
 * `DropdownMenuGroup` look (header, rule under it).
 *
 * Other props, `ref` included, go to the group (the Radix RadioGroup).
 */
export function DropdownMenuRadioGroup({
  label,
  value,
  defaultValue,
  onValueChange,
  children,
  className,
  ...props
}: DropdownMenuRadioGroupProps) {
  const labelId = React.useId()
  const [own, setOwn] = React.useState(defaultValue)
  return (
    <DropdownPrimitive.RadioGroup
      data-slot="dropdown-radio-group"
      aria-labelledby={label ? labelId : undefined}
      className={cn(menuGroupClass, className)}
      {...props}
      value={value ?? own}
      onValueChange={(next) => {
        if (value === undefined) setOwn(next)
        onValueChange?.(next)
      }}
    >
      {label ? (
        <DropdownPrimitive.Label id={labelId} className={menuGroupLabelClass}>
          {label}
        </DropdownPrimitive.Label>
      ) : null}
      {children}
    </DropdownPrimitive.RadioGroup>
  )
}

export interface DropdownMenuRadioItemProps
  extends Omit<React.ComponentProps<typeof DropdownPrimitive.RadioItem>, 'children'>,
    Omit<MenuItemContentProps, 'label' | 'selected'> {
  label: string
  /** What `onValueChange` reports when this row is chosen. */
  value: string
  /** Closes the menu once chosen. On, since one choice ends the question. */
  closeOnSelect?: boolean
}

/**
 * One option in a `DropdownMenuRadioGroup`. The selected row is filled bg/selected and ends in
 * the same status-green check as a `selected` item. Its role is `menuitemradio`, with
 * `aria-checked`.
 *
 * Other props, `ref` included, go to the row (the Radix RadioItem).
 */
export function DropdownMenuRadioItem({
  label,
  description,
  icon,
  iconSize = 16,
  layout = 'stacked',
  shortcut,
  renderLabel,
  closeOnSelect = true,
  onSelect,
  className,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <DropdownPrimitive.RadioItem
      data-slot="dropdown-radio-item"
      textValue={label}
      className={cn(menuItemClass, 'sa:data-[state=checked]:bg-bg-selected', className)}
      {...props}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
    >
      <MenuItemContent
        label={label}
        description={description}
        icon={icon}
        iconSize={iconSize}
        layout={layout}
        shortcut={shortcut}
        renderLabel={renderLabel}
      />
      <DropdownPrimitive.ItemIndicator className="sa:flex sa:shrink-0">
        <SelectedCheck />
      </DropdownPrimitive.ItemIndicator>
    </DropdownPrimitive.RadioItem>
  )
}
