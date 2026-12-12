// RemixCN Dropdown Menu: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and Base UI (MIT, Copyright (c) 2019 Material-UI SAS).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { createMixin, css, Fragment, on, ref } from 'remix/component'
import type { Handle, MixinFactory, Props, RemixElement, RemixNode } from 'remix/component'

import { anchorPosition } from '#remixcn/lib/anchor-position.ts'
import type { Align, AnchorTarget, Side } from '#remixcn/lib/anchor-position.ts'
import {
  createTypeahead,
  findTypeaheadMatch,
  getNextIndex,
  isDisabledItem,
  isFocusableItem,
  rovingFocus,
} from '#remixcn/lib/composite.ts'
import { focusScope, getTabbableElements } from '#remixcn/lib/focus-scope.ts'
import type { FocusScopeOptions } from '#remixcn/lib/focus-scope.ts'
import { hoverIntent } from '#remixcn/lib/hover-intent.ts'
import { CheckIcon, ChevronRightIcon } from '#remixcn/lib/icons.tsx'
import { dismissableLayer } from '#remixcn/lib/layer.ts'
import type { DismissReason } from '#remixcn/lib/layer.ts'
import { modal as modalMixin } from '#remixcn/lib/modal.ts'
import { isUntouched, PopupPortal, portalTarget } from '#remixcn/lib/portal.tsx'
import { disabledState, focusRing, mergeStyles, mirrorInRtl, transition } from '#remixcn/lib/styles.ts'
import { topLayer } from '#remixcn/lib/top-layer.ts'

// A button that opens a menu: actions, such as Edit and Delete, options that
// turn on and off, such as the columns a table shows, and choices of which
// one is chosen, such as a theme picker with Light, Dark and System. A mouse
// press, a tap, Enter, Space or an arrow key on the trigger opens it; the
// arrow keys, Home, End and typed letters move between its items; Enter,
// Space or a click activates one, and so does letting go of the press that
// opened the menu over an item. A press let go elsewhere closes it, and a
// quick click leaves it open. An action, a choice and Escape close it and
// return focus to the trigger, an option keeps it open, a press elsewhere
// closes it, and Tab closes it and moves on from the trigger. A submenu
// opens on hover, a click, Enter, Space and the arrow key that points at it,
// and the opposite arrow closes it.
//
// The menu is a native popover in the top layer, above everything and outside
// any box that clips its overflow. Until the browser runs it, and on a page
// without JavaScript, the trigger opens it natively with popovertarget: the
// browser shows it in the middle of the screen, its choices are plain
// buttons that submit no form, and its links work. Once it runs, it sits next
// to the trigger and handles the keyboard. The parts run in the browser
// inside your client entry, like Button, so they take your mixins.
//
// Once it runs, in Remix 3.4.0 and later, the content moves into a portal at
// the end of the page, as Base UI's does, or of the dialog, popover or form
// around the trigger: see portal.tsx. So a submenu moves to the end of the
// menu it's in. A menu the browser opened or focused before it ran stays where
// it is.
//
// This file also holds the menu engine Context Menu and Menubar build on.
// Each part takes its data-slot from the family of the menu it's in, such as
// context-menu-item inside a ContextMenu, and the styles that differ between
// the families key on it.

export type DropdownMenuOpenChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'item-press'
  | 'list-navigation'
  | 'escape-key'
  | 'outside-press'
  | 'focus-out'
  | 'sibling-open'
  | 'sibling-close-refused'
  | 'parent-dismissed'
  | 'trigger-removed'

export const dropdownMenuOpenChangeType = 'remixcn:dropdown-menu-open-change' as const

/**
 * Dispatched on the menu's content before it opens or closes. It doesn't
 * bubble, so a listener on the content hears only its own menu, not a
 * submenu inside it. `open` is the next state and `reason` says what asked
 * for it. Cancel it with `preventDefault()` to keep the current state. It
 * takes the place of Base UI's `onOpenChange`.
 */
export class DropdownMenuOpenChangeEvent extends Event {
  readonly open: boolean
  readonly reason: DropdownMenuOpenChangeReason
  /** The event that asked for the change, if any. */
  readonly cause: Event | undefined

  constructor(open: boolean, reason: DropdownMenuOpenChangeReason, cause?: Event) {
    super(dropdownMenuOpenChangeType, { cancelable: true })
    this.open = open
    this.reason = reason
    this.cause = cause
  }
}

export const dropdownMenuValueChangeType = 'remixcn:dropdown-menu-value-change' as const

/**
 * Dispatched on a radio group before another of its choices is chosen, and
 * bubbles. `value` is the chosen item's value. Cancel it with
 * `preventDefault()` to keep the current choice and the menu open. It takes
 * the place of Base UI's `onValueChange`.
 */
export class DropdownMenuValueChangeEvent extends Event {
  readonly value: string
  /** The click that asked for the change. */
  readonly cause: Event | undefined

  constructor(value: string, cause?: Event) {
    super(dropdownMenuValueChangeType, { bubbles: true, cancelable: true })
    this.value = value
    this.cause = cause
  }
}

export const dropdownMenuCheckedChangeType = 'remixcn:dropdown-menu-checked-change' as const

/**
 * Dispatched on a checkbox item before it turns on or off, and bubbles.
 * `checked` is the next state. Cancel it with `preventDefault()` to keep the
 * current state. It takes the place of Base UI's `onCheckedChange`.
 */
export class DropdownMenuCheckedChangeEvent extends Event {
  readonly checked: boolean
  /** The click that asked for the change. */
  readonly cause: Event | undefined

  constructor(checked: boolean, cause?: Event) {
    super(dropdownMenuCheckedChangeType, { bubbles: true, cancelable: true })
    this.checked = checked
    this.cause = cause
  }
}

declare global {
  interface HTMLElementEventMap {
    [dropdownMenuOpenChangeType]: DropdownMenuOpenChangeEvent
    [dropdownMenuValueChangeType]: DropdownMenuValueChangeEvent
    [dropdownMenuCheckedChangeType]: DropdownMenuCheckedChangeEvent
  }
}

/** The menu families that share this engine. Each part's data-slot starts with the family of its menu. */
export type MenuFamily = 'dropdown-menu' | 'context-menu' | 'menubar'

/** What takes focus when the menu opens: its first or last item, the menu itself, or nothing. */
export type MenuFocus = 'first' | 'last' | 'menu' | 'none'

export interface MenuOpenOptions {
  /** The event that asked for the change. */
  cause?: Event
  /** What takes focus when it opens (defaults to `'menu'`). */
  focus?: MenuFocus
  /** What to place the menu against instead of its trigger, such as the pointer of a right click. */
  anchor?: AnchorTarget
}

/** What a menu's `onOpenChange` learns about a change. */
export interface MenuOpenChangeDetails {
  /** What asked for the change. */
  reason: DropdownMenuOpenChangeReason
  /** The event that asked for the change, if any. */
  cause: Event | undefined
  /** Keeps the menu as it is. */
  cancel(): void
}

/** What a group of menus, such as a menubar, can ask of one of its menus. */
export interface MenuController {
  readonly open: boolean
  readonly trigger: HTMLElement | null
  /** Asks to open or close the menu, and returns whether it changed. */
  setOpen(open: boolean, reason: DropdownMenuOpenChangeReason, options?: MenuOpenOptions): boolean
  /** Whether its owner holds it open, or it will be once a change it accepted renders. */
  wantsOpen(): boolean
  /** Resolves once the menu rendered again, with its owner's latest props. */
  settle(): Promise<unknown>
  /** Opens a menu whose opening waited for the group, as `beforeOpen` returning `'wait'` asked. */
  release(): void
  /**
   * Keeps closed a menu the group refused to open, also when its owner already
   * accepted it, and tells it once with `'sibling-close-refused'`.
   */
  refuse(cause?: Event): void
}

/** Ties sibling menus together, as a menubar does. `MenuRoot` takes it as `group`. */
export interface MenuGroup {
  /** The arrow keys that move along the group. A horizontal group opens its menus with Arrow Down. */
  readonly orientation: 'horizontal' | 'vertical'
  /**
   * Called before one of its menus opens, after its own open change went
   * through, so the open one closes first. Returns `true` when it may open,
   * `false` when the open one refused to close, or `'wait'` when the open one
   * closes only once its owner renders: the menu then stays closed until the
   * group calls its `release` or `refuse`.
   */
  beforeOpen(menu: MenuController, cause?: Event): boolean | 'wait'
  /** Called after one of its menus opened. */
  opened(menu: MenuController): void
  /** Called after one of its menus closed. */
  closed(menu: MenuController): void
  /** Whether one of its menus is open, so the pointer opens another at once. */
  hasOpenMenu(): boolean
  /** Asks to open the previous or next menu, as the arrow keys in a menu do. Returns whether it moved. */
  move(menu: MenuController, step: 1 | -1, event: KeyboardEvent): boolean
  /** Elements that stay usable while a modal menu of the group is open, such as the menubar. */
  keep(): Iterable<Element | null>
}

/** The state a menu's parts share. Context Menu and Menubar read it to build their own parts. */
export interface MenuApi extends MenuController {
  family: MenuFamily
  /** The menu this one is a submenu of. */
  parent: MenuApi | null
  group: MenuGroup | null
  open: boolean
  /** Whether the browser runs the menu. Until then it renders closed. */
  running: boolean
  /** Whether the content renders through a portal: decided once, when it starts to run. */
  portaled: boolean
  modal: boolean
  disabled: boolean
  closeParentOnEsc: boolean
  contentId: string
  triggerId: string
  trigger: HTMLElement | null
  content: HTMLElement | null
  /** What the menu is placed against while open, when not its trigger. */
  anchor: AnchorTarget
  /** What takes focus when it opens next. */
  focus: MenuFocus
  /** Closes this menu and every menu it's a submenu of, as choosing an item does. */
  closeAll(reason: DropdownMenuOpenChangeReason, cause?: Event): void
  /** Focuses its first or last item that can take focus. */
  focusItem(which: 'first' | 'last'): void
  /** Moves an open menu to another anchor, as a right click elsewhere in a context menu's area does. */
  reposition(anchor: AnchorTarget): void
  /** Closes a non-modal menu once focus leaves both the trigger and the menu. */
  focusOut(event: FocusEvent): void
  attachTrigger(element: HTMLElement, signal: AbortSignal): void
  attachContent(element: HTMLElement, signal: AbortSignal): void
  /** Takes an id the trigger or content renders, for one the menu's render couldn't see. */
  adoptId(part: 'trigger' | 'content', id: string): void
  /**
   * Follows the mouse press that just opened the menu, or moved it, until it
   * ends. Released over an item after the pointer moved or rested, it
   * activates the item; released elsewhere, outside the menu and `keep`, it
   * closes the menu, also right away. A quick press that stays on the trigger
   * or the menu changes nothing. The menu closing, its removal and a canceled
   * pointer end it.
   */
  trackPress(press: PointerEvent, keep: () => Element | null): void
}

const itemSelector = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'

/** The items of `content` itself, not of a submenu, that can take focus now, in document order. */
function getItems(content: Element | null): HTMLElement[] {
  if (!content) return []
  return [...content.querySelectorAll<HTMLElement>(itemSelector)].filter(
    (item) => item.closest('[role="menu"]') === content && isFocusableItem(item) && !isDisabledItem(item),
  )
}

// A press released this far from where it began, or this long after, chose where it ended, as in Select.
const pressSlop = 4
const pressHold = 300

/** Whether `event` happened inside the box of `element`, which may be inert and so not its target. */
function withinBox(element: Element | null, event: MouseEvent) {
  if (!element) return false
  let rect = element.getBoundingClientRect()
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  )
}

/**
 * Runs an item the pointer was released over through its own click, so its
 * choice, link, callbacks and closing happen as on any click. The browser
 * sends its own click to where the press began and ended together, not to
 * the item.
 */
function activateItem(item: HTMLElement, release: PointerEvent) {
  item.focus({ preventScroll: true, focusVisible: false })
  let { clientX, clientY, screenX, screenY, ctrlKey, shiftKey, altKey, metaKey } = release
  item.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: item.ownerDocument.defaultView,
      detail: 1,
      clientX,
      clientY,
      screenX,
      screenY,
      ctrlKey,
      shiftKey,
      altKey,
      metaKey,
    }),
  )
}

/** The item of `content` itself, not of a submenu inside it, that `node` is in. */
function ownItem(content: Element, node: EventTarget | null): HTMLElement | null {
  let item = node instanceof Element ? node.closest<HTMLElement>(itemSelector) : null
  return item && item.closest('[role="menu"]') === content ? item : null
}

// Each trigger and its menu, so the outer menu's keys can open a submenu and a menubar finds its menus.
const triggerMenus = new WeakMap<Element, MenuApi>()

/** The menu `trigger` opens, such as each menu of a menubar from its button. */
export function menuOfTrigger(trigger: Element): MenuController | undefined {
  return triggerMenus.get(trigger)
}

/** The menu a part is in. */
export function useMenu(handle: { context: { get(type: unknown): unknown } }, part: string): MenuApi {
  let api = handle.context.get(MenuRoot) as MenuApi | undefined
  if (!api) throw new Error(`${part} must be inside a DropdownMenu, ContextMenu or MenubarMenu`)
  return api
}

export interface DropdownMenuProps {
  /** Whether the menu is open, for a menu you control. Update it from `DropdownMenuOpenChangeEvent`. */
  open?: boolean
  /** Whether the menu starts open. It takes no focus then. */
  defaultOpen?: boolean
  /**
   * Whether the rest of the page waits while it's open: it can't be scrolled
   * or used, and a press outside only closes the menu. Defaults to `true`.
   */
  modal?: boolean
  /** Whether the menu is disabled: its trigger is, and the menu closes and stays closed. */
  disabled?: boolean
  children?: RemixNode
}

export interface MenuRootProps extends DropdownMenuProps {
  /** The family the parts' data-slots name (defaults to the outer menu's, or `'dropdown-menu'`). */
  family?: MenuFamily
  /** Whether this is a submenu of the menu it's in. */
  nested?: boolean
  /** In a submenu, whether Escape closes every menu instead of only this one (defaults to `false`). */
  closeParentOnEsc?: boolean
  /** Sibling menus this one belongs to, such as a menubar's. */
  group?: MenuGroup
  /** Called before the menu opens or closes, after its `DropdownMenuOpenChangeEvent` went through. */
  onOpenChange?: (open: boolean, details: MenuOpenChangeDetails) => void
}

/**
 * The menu engine Dropdown Menu, Context Menu and Menubar share: it holds
 * whether a menu is open and what its parts need. It renders no element. Use
 * `DropdownMenu`, `ContextMenu` or `MenubarMenu` instead.
 */
export function MenuRoot(handle: Handle<MenuRootProps, MenuApi>) {
  let uncontrolledOpen = handle.props.defaultOpen ?? false
  let found: Partial<Record<'trigger' | 'content', string>> = {}
  let notified = false
  // While the group waits for the open menu to close, this one stays closed.
  let waiting = false
  // A menu the group refused to open stays closed until its owner lets go of it or asks again.
  let refused = false
  let update = () => void handle.update()
  // Counts open and close requests, so an answer that comes late belongs to the latest one only.
  let requests = 0
  let wanted = () => (handle.props.open ?? uncontrolledOpen) && !refused
  // The mouse press that opened the menu, while it lasts.
  let press: AbortController | null = null
  let endPress = () => {
    press?.abort()
    press = null
  }

  /** Activates the item a press ended on, or closes the menu when it ended elsewhere. */
  function release(down: PointerEvent, up: PointerEvent, keep: () => Element | null) {
    // A release may come before the render that shows the menu it opened.
    if (up.button !== down.button || (!api.open && !api.wantsOpen())) return
    let content = api.content
    let target = up.target instanceof Element ? up.target : null
    if (!content || !target || !content.contains(target)) {
      // Outside the menu and `keep`, however short the press, it closes; a quick click on the trigger stays put.
      let kept = keep()
      if (kept && (kept.contains(target) || withinBox(kept, up))) return
      api.setOpen(false, 'outside-press', { cause: up })
      return
    }
    let moved = Math.hypot(up.clientX - down.clientX, up.clientY - down.clientY) > pressSlop
    // Timed by the events' own time stamps: a busy page handles the release late.
    if (!moved && up.timeStamp - down.timeStamp < pressHold) return
    // Submenus sit inside their menu's content. A submenu's trigger, a disabled item, a label or the gap keep it open.
    let item = target.closest<HTMLElement>(itemSelector)
    if (item && content.contains(item) && !isDisabledItem(item) && !triggerMenus.has(item)) activateItem(item, up)
  }

  /** Tells the content's listeners and the owner about a change, and returns whether they let it happen. */
  function notify(open: boolean, reason: DropdownMenuOpenChangeReason, cause?: Event, { always = false } = {}) {
    let event = new DropdownMenuOpenChangeEvent(open, reason, cause)
    api.content?.dispatchEvent(event)
    // A canceled event ends the request, so the owner never hears of it, unless it must learn what happened.
    if (event.defaultPrevented && !always) return false
    let canceled = false
    handle.props.onOpenChange?.(open, { reason, cause, cancel: () => (canceled = true) })
    return !canceled
  }

  /** Asks the group to close its open menu for this one, and opens, waits or stays closed as it answers. */
  function switchTo(cause?: Event) {
    let verdict = api.group ? api.group.beforeOpen(api, cause) : true
    if (verdict === false) {
      api.refuse(cause)
      return false
    }
    waiting = verdict === 'wait'
    update()
    return true
  }

  let api: MenuApi = {
    family: 'dropdown-menu',
    parent: null,
    group: null,
    open: false,
    running: false,
    portaled: false,
    modal: true,
    disabled: false,
    closeParentOnEsc: false,
    contentId: `${handle.id}-content`,
    triggerId: `${handle.id}-trigger`,
    trigger: null,
    content: null,
    anchor: null,
    // A menu open from the start takes no focus: several of them on one page would take it from each other.
    focus: 'none',
    setOpen(open, reason, { cause, focus = 'menu', anchor } = {}) {
      if (handle.signal.aborted || !api.running) return false
      if (open && api.disabled) return false
      if (open === wanted()) return false
      if (!notify(open, reason, cause)) return false
      refused = false
      waiting = false
      let request = ++requests
      if (handle.props.open === undefined) uncontrolledOpen = open
      if (open) {
        api.focus = focus
        api.anchor = anchor ?? null
      }
      if (!open || !api.group) {
        update()
        return true
      }
      // Only once this menu's own owner lets it open does the group close the open one.
      if (handle.props.open === undefined) return switchTo(cause)
      // A controlled menu's owner answers with its next render: open, the switch goes on; closed, nothing changes.
      waiting = true
      void handle.update().then(() => {
        if (request !== requests || !waiting || handle.signal.aborted) return
        if (handle.props.open) return void switchTo(cause)
        waiting = false
        update()
      })
      return true
    },
    wantsOpen: () => wanted(),
    settle: () => handle.update(),
    release() {
      if (!waiting || handle.signal.aborted) return
      waiting = false
      update()
    },
    refuse(cause) {
      if (handle.signal.aborted) return
      waiting = false
      uncontrolledOpen = false
      // Its owner may take the opening in a render still to come, so a controlled menu stays held until it renders closed.
      refused = handle.props.open !== undefined
      api.focus = 'none'
      // Its owner may have taken the opening already: this lets it reset its state.
      notify(false, 'sibling-close-refused', cause, { always: true })
      update()
    },
    closeAll(reason, cause) {
      let top: MenuApi = api
      while (top.parent) top = top.parent
      // Closing the outer menu releases its layer, which closes the submenus.
      top.setOpen(false, reason, { cause })
    },
    focusItem(which) {
      let items = getItems(api.content)
      ;(which === 'first' ? items[0] : items.at(-1))?.focus()
    },
    reposition(anchor) {
      if (!api.open || handle.signal.aborted) return
      api.anchor = anchor
      update()
    },
    focusOut(event) {
      // Without a next element, the window lost focus or a press elsewhere moved it: the layer decides.
      let next = event.relatedTarget
      let document = next instanceof Node ? next.ownerDocument : null
      if (api.parent || api.modal || !api.open || !document) return
      let inside = (node: Node | null) => Boolean(node && (api.content?.contains(node) || api.trigger?.contains(node)))
      if (inside(next as Node)) return
      // Once the browser has moved focus, so the focus scope doesn't pull it back to the trigger.
      document.defaultView?.setTimeout(() => {
        if (!inside(document.activeElement)) api.setOpen(false, 'focus-out', { cause: event })
      })
    },
    attachTrigger(element, signal) {
      api.trigger = element
      triggerMenus.set(element, api)
      signal.addEventListener('abort', () => {
        if (triggerMenus.get(element) === api) triggerMenus.delete(element)
        if (api.trigger !== element) return
        api.trigger = null
        // A keyed trigger that is replaced comes back before this runs; one that is gone closes the menu.
        queueMicrotask(() => {
          if (!api.trigger && api.open) api.setOpen(false, 'trigger-removed')
        })
      })
    },
    attachContent(element, signal) {
      api.content = element
      signal.addEventListener('abort', () => {
        if (api.content === element) api.content = null
      })
    },
    adoptId(part, value) {
      if (found[part] === value || handle.signal.aborted) return
      found[part] = value
      update()
    },
    trackPress(down, keep) {
      endPress()
      let target = down.target instanceof Node ? down.target : null
      let document = (target instanceof Document ? target : target?.ownerDocument) ?? api.trigger?.ownerDocument
      if (handle.signal.aborted || !document) return
      let controller = new AbortController()
      press = controller
      let end = () => {
        controller.abort()
        if (press === controller) press = null
      }
      let options = { capture: true, signal: controller.signal }
      let ours = (event: PointerEvent) => samePointer(event, down)
      let held = down.button === 2 ? 2 : 1
      document.addEventListener(
        'pointerup',
        (up) => {
          if (!ours(up)) return
          end()
          release(down, up, keep)
        },
        options,
      )
      document.addEventListener('pointercancel', (event) => ours(event) && end(), options)
      // The press selects no text and drags nothing, such as a link trigger, on its way to an item.
      let hold = (event: Event) => event.preventDefault()
      document.addEventListener('selectstart', hold, options)
      document.addEventListener('dragstart', hold, options)
      // A release outside the window never arrives here; the next move without the button ends the press.
      document.addEventListener(
        'pointermove',
        (event) => {
          if (ours(event) && (event.buttons & held) === 0) end()
        },
        options,
      )
    },
  }
  handle.context.set(api)
  // A menu that leaves while open tells its group it closed.
  handle.signal.addEventListener('abort', () => {
    endPress()
    if (notified) api.group?.closed(api)
  })

  return () => {
    let { open, modal = true, disabled = false, closeParentOnEsc = false, family, nested = false, group } = handle.props
    // The nearest menu outside this one, since context.get skips the component's own value.
    let parent = nested ? ((handle.context.get(MenuRoot) as MenuApi | undefined) ?? null) : null
    if (nested && !parent) throw new Error('A submenu must be inside a DropdownMenu, ContextMenu or MenubarMenu')

    // Tasks run only in the browser, after the first commit. Until then the menu renders closed.
    if (!api.running) {
      handle.queueTask(() => {
        // Keeps open a menu the browser opened natively before it ran.
        if (handle.props.open === undefined && api.content?.matches(':popover-open')) uncontrolledOpen = true
        // Moving mounts the content anew, so content in use keeps its place.
        api.portaled = isUntouched(api.content)
        api.running = true
        update()
      })
    }

    api.parent = parent
    api.family = parent?.family ?? family ?? 'dropdown-menu'
    api.group = parent ? null : (group ?? null)
    api.disabled = disabled || (parent?.disabled ?? false)
    // A menu that becomes disabled closes, and stays closed once enabled again.
    if (api.disabled) uncontrolledOpen = false
    api.closeParentOnEsc = closeParentOnEsc
    // The content's own id, where the render can see it, so the server's trigger already points at it.
    let ownContentId = findProps<{ id?: string }>(handle.props.children, DropdownMenuContent, [DropdownMenuPortal])?.id
    api.contentId = ownContentId ?? found.content ?? `${handle.id}-content`
    api.triggerId = found.trigger ?? `${handle.id}-trigger`
    // An owner that lets go of a refused menu may open it again later.
    if (refused && !open) refused = false
    api.open = api.running && !api.disabled && !waiting && !refused && (open ?? uncontrolledOpen)
    // A menu that renders closed takes no focus when it opens next, unless the request that opens it says.
    if (!api.open && !waiting) api.focus = 'none'
    // A submenu leaves the page to the menu it's in.
    api.modal = modal && !parent

    if (api.open !== notified) {
      notified = api.open
      let now = api.open
      // A press outlives no menu: one that opens again, such as from the keys, isn't its.
      if (!now) endPress()
      handle.queueTask(() => (now ? api.group?.opened(api) : api.group?.closed(api)))
    }
    return handle.props.children
  }
}

/** Groups the menu's trigger and content and holds whether it's open. It renders no element. */
export function DropdownMenu(handle: Handle<DropdownMenuProps>) {
  return () => <MenuRoot {...handle.props} family="dropdown-menu" />
}

/**
 * shadcn's portal part. The content moves into a portal itself once it runs,
 * and shows in the browser's top layer, so this renders its children where
 * they are.
 */
export function DropdownMenuPortal(handle: Handle<{ children?: RemixNode }>) {
  return () => handle.props.children
}

function getDirection(element: Element | null) {
  return element && getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr'
}

/** The item a key on a trigger opens the menu at, or `undefined` when the key doesn't open it. */
function openingKey(api: MenuApi, event: KeyboardEvent): 'first' | 'last' | undefined {
  if (api.group?.orientation === 'vertical') {
    let inward = getDirection(event.currentTarget as Element) === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    return event.key === inward ? 'first' : undefined
  }
  if (event.key === 'ArrowDown') return 'first'
  if (event.key === 'ArrowUp') return 'last'
  return undefined
}

/** Whether two pointer events come from one pointer: the same ID and type, since engines number each type apart. */
function samePointer(a: PointerEvent, b: PointerEvent) {
  return a.pointerId === b.pointerId && a.pointerType === b.pointerType
}

/** Whether a trigger is disabled now, natively, such as by a disabled fieldset around it, or with aria-disabled. */
function isTriggerDisabled(trigger: Element) {
  return trigger.matches(':disabled') || trigger.getAttribute('aria-disabled') === 'true'
}

/**
 * Whether `target` is in the button of another menu of `api`'s group that can open, such as the next
 * button of a menubar. A press there asks that menu to open, and the group closes this one with
 * `'sibling-open'`, or keeps it when it refuses, so it isn't a press outside.
 */
function isSiblingTrigger(api: MenuApi, target: Element) {
  if (!api.group) return false
  for (let node: Element | null = target; node; node = node.parentElement) {
    let menu = triggerMenus.get(node)
    if (menu) return menu !== api && menu.group === api.group && !menu.disabled && !isTriggerDisabled(node)
  }
  return false
}

const triggerMixin = createMixin<HTMLElement>((handle, type) => {
  // Only a button can open a popover natively.
  let native = type === 'button'

  // Whether the pointer opened the menu by moving onto the trigger, as in a menubar with another menu open.
  let openedByHover = false
  // The mouse press that already opened or closed the menu, until the click that ends it, so that click doesn't again.
  let pressed: AbortController | null = null
  // That press while its button is still down. Another pointer's press or click meanwhile leaves the trigger to it.
  let holding: PointerEvent | null = null

  function endPressed(which = pressed) {
    if (!which || which !== pressed) return
    which.abort()
    pressed = null
    holding = null
  }

  /** Follows only the press that began on this trigger, until its click, its cancel or the trigger leaves. */
  function followPress(down: PointerEvent, trigger: HTMLElement) {
    let controller = new AbortController()
    pressed = controller
    holding = down
    let document = trigger.ownerDocument
    let options = { capture: true, signal: controller.signal }
    let ours = (event: PointerEvent) => samePointer(event, down)
    // The click that ends this press comes in the same task as its release.
    document.addEventListener(
      'pointerup',
      (up) => {
        if (!ours(up)) return
        holding = null
        document.defaultView?.setTimeout(() => endPressed(controller))
      },
      options,
    )
    document.addEventListener('pointercancel', (event) => ours(event) && endPressed(controller), options)
    // A release outside the window never arrives here, and sends no click; the next move without the button ends it.
    document.addEventListener(
      'pointermove',
      (event) => ours(event) && (event.buttons & 1) === 0 && endPressed(controller),
      options,
    )
  }

  handle.addEventListener('remove', () => endPressed())

  /** Opens the menu on a mouse press, before the release, so the press can go on to an item. */
  function onPointerDown(api: MenuApi, event: PointerEvent) {
    // A touch or another pointer that comes down while a press is held, and ends or cancels, changes nothing.
    if (holding && !samePointer(event, holding)) return
    endPressed()
    let trigger = event.currentTarget as HTMLElement
    if (event.pointerType === 'touch' || event.button !== 0 || event.defaultPrevented || !api.running) return
    if (api.disabled || isTriggerDisabled(trigger)) return
    followPress(event, trigger)
    // Unlike Select's, the press stays the browser's: its mousedown focuses the trigger as a mouse does, so the
    // items the press passes draw no keyboard ring.
    // A menu that opened as the pointer moved onto its trigger stays open, and the press goes on into it.
    if (api.open && !openedByHover) {
      api.setOpen(false, 'trigger-press', { cause: event })
      return
    }
    openedByHover = false
    if (!api.open && !api.setOpen(true, 'trigger-press', { cause: event, focus: 'menu' })) return
    api.trackPress(event, () => api.trigger)
  }

  return (hostProps: { id?: string }) => {
    let api = useMenu(handle, 'dropdownMenuTrigger()')
    if (!api.open) openedByHover = false
    let id = hostProps.id ?? api.triggerId
    if (id !== api.triggerId) handle.queueTask(() => api.adoptId('trigger', id))
    let blocked = (event: Event) => api.disabled || isTriggerDisabled(event.currentTarget as Element)

    return (
      <handle.element
        id={id}
        aria-haspopup="menu"
        aria-controls={api.contentId}
        // Until it runs, the browser reports the state of a popovertarget button itself.
        aria-expanded={api.running ? String(api.open) : undefined}
        data-popup-open={api.open ? '' : undefined}
        data-disabled={api.disabled ? '' : undefined}
        popovertarget={native && !api.running && !api.disabled ? api.contentId : undefined}
        {...(api.disabled ? (native ? { disabled: true } : { 'aria-disabled': 'true' }) : {})}
        mix={[
          ref((node, signal) => api.attachTrigger(node, signal)),
          on('pointerdown', (event) => onPointerDown(api, event)),
          on('click', (event) => {
            // Enter and Space click without a pointer, and never end a press.
            if (pressed && event.detail !== 0) {
              // While the press is held, its own click is still to come: this one is another pointer's, such as a tap.
              if (!holding) endPressed()
              return
            }
            if (event.defaultPrevented || blocked(event)) return
            // The click that follows the pointer onto a trigger that opened on the way keeps its menu open.
            if (api.open && openedByHover && event.detail !== 0) {
              openedByHover = false
              return
            }
            // A click without a pointer comes from Enter or Space, so the first item takes focus.
            api.setOpen(!api.open, 'trigger-press', { cause: event, focus: event.detail === 0 ? 'first' : 'menu' })
          }),
          on('keydown', (event) => {
            if (event.defaultPrevented || blocked(event) || event.altKey || event.ctrlKey || event.metaKey) return
            let which = openingKey(api, event)
            if (!which) return
            event.preventDefault()
            if (api.open) api.focusItem(which)
            else api.setOpen(true, 'list-navigation', { cause: event, focus: which })
          }),
          // In a menubar with an open menu, the pointer opens the menu it moves onto.
          on('pointerenter', (event) => {
            if (event.pointerType === 'touch' || api.open || blocked(event) || !api.group?.hasOpenMenu()) return
            openedByHover = api.setOpen(true, 'trigger-hover', { cause: event, focus: 'menu' })
          }),
          // Focus that leaves through the trigger leaves the menu too.
          on('focusout', (event) => api.focusOut(event)),
        ]}
      />
    )
  }
})

/**
 * Makes any element the menu's trigger, such as a styled button:
 * `<button type="button" mix={[buttonVariants({ variant: 'outline' }), dropdownMenuTrigger()]}>`.
 * On a native button, it opens the menu before the browser runs it too.
 */
export const dropdownMenuTrigger: MixinFactory<HTMLElement, []> = triggerMixin

/** A native button that opens and closes the menu. Give it `buttonVariants()` to look like a Button. */
export function DropdownMenuTrigger(handle: Handle<Props<'button'>>) {
  return () => {
    let { type = 'button', mix, ...props } = handle.props

    return <button data-slot="dropdown-menu-trigger" {...props} type={type} mix={[mix, dropdownMenuTrigger()]} />
  }
}

export interface CollisionAvoidance {
  /** `'flip'` moves to the opposite side when the preferred one overflows (the default); `'none'` keeps it. */
  side?: 'flip' | 'none'
  /** `'shift'` slides along the edge to stay in view (the default); `'none'` keeps the alignment. */
  align?: 'shift' | 'none'
}

export interface DropdownMenuContentProps extends Props<'div'> {
  /**
   * The side of the trigger to show on: `'bottom'` for a menu, `'inline-end'`
   * for a submenu, a context menu and the menus of a vertical menubar.
   * `'inline-start'` and `'inline-end'` follow the text direction.
   */
  side?: Side
  /** The gap to the trigger, in pixels (`4` for a menu, `8` in a menubar, `0` for a submenu and a context menu). */
  sideOffset?: number
  /** How to align along that side (defaults to `'start'`). */
  align?: Align
  /** Shift away from the aligned edge, in pixels (`0` for a menu, `-4` in a menubar, `-3` for a submenu, `4` in a context menu). */
  alignOffset?: number
  /** Space to keep from the edges of the viewport and `collisionBoundary`, in pixels (defaults to `5`). */
  collisionPadding?: number
  /** An element whose box also limits where the menu goes. */
  collisionBoundary?: Element | null
  /** How to stay in view: flip to the other side, shift along the edge, or neither. */
  collisionAvoidance?: CollisionAvoidance
  /**
   * What to focus when it closes, or `false` to leave focus alone. By default,
   * the trigger, or for a context menu the element focused before it opened,
   * unless focus already moved elsewhere, or a neighbor once the trigger is gone.
   */
  finalFocus?: FocusScopeOptions['returnFocus']
}

interface Placement {
  side: Side
  sideOffset: number
  align: Align
  alignOffset: number
}

// shadcn's defaults for each family and for submenus.
function defaultPlacement(api: MenuApi): Placement {
  if (api.parent) {
    return { side: 'inline-end', sideOffset: 0, align: 'start', alignOffset: api.family === 'context-menu' ? 4 : -3 }
  }
  if (api.family === 'context-menu') return { side: 'inline-end', sideOffset: 0, align: 'start', alignOffset: 4 }
  if (api.family === 'menubar') {
    let side: Side = api.group?.orientation === 'vertical' ? 'inline-end' : 'bottom'
    return { side, sideOffset: 8, align: 'start', alignOffset: -4 }
  }
  return { side: 'bottom', sideOffset: 4, align: 'start', alignOffset: 0 }
}

// The keys the menu takes while it has focus itself, as after a click opened
// it, and the letters typed on the menu and its own items. One query holds
// them, so a name typed after a press opened the menu goes on once the first
// letter moved focus to an item.
const menuKeys = createMixin<HTMLElement>((handle) => {
  let typeahead = createTypeahead()
  handle.addEventListener('remove', () => typeahead.reset())

  return () => (
    <handle.element
      mix={on('keydown', (event) => {
        let content = event.currentTarget as HTMLElement
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
        let items = getItems(content)
        let onMenu = event.target === content
        let item = ownItem(content, event.target)
        let current = item ? items.indexOf(item) : -1
        if (!onMenu && current === -1) return
        let next = onMenu
          ? getNextIndex(
              event.key,
              -1,
              items.map(() => false),
              { orientation: 'vertical', loop: true },
            )
          : undefined
        if (next === undefined) {
          let query = typeahead.type(event)
          if (query === undefined) return
          next = findTypeaheadMatch(
            items.map((item) => item.textContent ?? ''),
            query,
            current,
          )
          if (next === -1) return
        }
        event.preventDefault()
        items[next]?.focus()
      })}
    />
  )
})

// A mouse or pen over an item gives it focus, as Base UI highlights the item
// under the pointer, and leaving it gives focus back to the menu. The trigger
// of an open submenu keeps its highlight. Touch pointers move nothing.
const pointerFocus = createMixin<HTMLElement>((handle) => () => (
  <handle.element
    mix={[
      on('pointermove', (event) => {
        if (event.pointerType === 'touch') return
        let item = ownItem(event.currentTarget as HTMLElement, event.target)
        if (!item || isDisabledItem(item) || item.ownerDocument.activeElement === item) return
        // A press held on its way to an item is the mouse's, which draws no keyboard ring.
        item.focus({ preventScroll: true, focusVisible: event.buttons === 0 ? undefined : false })
      }),
      on('pointerout', (event) => {
        if (event.pointerType === 'touch') return
        let content = event.currentTarget as HTMLElement
        let item = ownItem(content, event.target)
        if (!item || item.contains(event.relatedTarget as Node | null)) return
        if (item.ownerDocument.activeElement !== item || item.getAttribute('aria-expanded') === 'true') return
        content.focus({ preventScroll: true })
      }),
    ]}
  />
))

/**
 * Where focus goes on the frame after the menu opens. An item the keys
 * reached before that frame, such as with Arrow Down right after a click on
 * the trigger, keeps focus.
 */
function initialFocusTarget(api: MenuApi): HTMLElement | null {
  let content = api.content
  if (!content) return null
  let active = content.ownerDocument.activeElement
  if (active instanceof HTMLElement && active !== content && content.contains(active)) return active
  let items = getItems(content)
  if (api.focus === 'first') return items[0] ?? content
  if (api.focus === 'last') return items.at(-1) ?? content
  return content
}

/**
 * Moves focus to the tabbable element after the focused one, or the one
 * before it, within the modal dialog it's in or the page.
 */
function moveFocusOn(document: Document, backward: boolean) {
  let from = document.activeElement
  if (!(from instanceof HTMLElement) || from === document.body) return
  let tabbable = getTabbableElements(from.closest('dialog:modal') ?? document.body)
  let index = tabbable.indexOf(from)
  // A focused element outside the tab order, such as a context menu's area, still has a place in it.
  if (index === -1) {
    let after = tabbable.findIndex(
      (element) => from.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
    )
    index = after === -1 ? tabbable.length : after
    if (!backward) index -= 1
  }
  tabbable[backward ? index - 1 : index + 1]?.focus()
}

/** The keys a menu's content handles itself, besides the arrows that move between its items. */
function onContentKeyDown(api: MenuApi, event: KeyboardEvent) {
  let content = api.content
  let target = event.target as Element
  // Each menu handles only the keys of its own items; a submenu's bubble through it.
  if (event.defaultPrevented || !content || target.closest('[role="menu"]') !== content) return
  if (event.altKey || event.ctrlKey || event.metaKey) return

  if (event.key === 'Tab') {
    // Tab closes every menu and moves on from where the menu returns focus, as from a native select.
    // The menu moves focus itself: the browser would move on from the menu, or nowhere while the
    // page is inert, and Firefox skips its own Tab once focus moved during the key press.
    event.preventDefault()
    let top: MenuApi = api
    while (top.parent) top = top.parent
    if (!top.setOpen(false, 'focus-out', { cause: event })) return
    let document = content.ownerDocument
    // After the menu closed, let the page go and returned focus.
    document.defaultView?.setTimeout(() => {
      if (!top.open) moveFocusOn(document, event.shiftKey)
    })
    return
  }

  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  let rtl = getDirection(content) === 'rtl'
  let inward = rtl ? 'ArrowLeft' : 'ArrowRight'
  let submenu = triggerMenus.get(target)

  if (event.key === inward && submenu && !isDisabledItem(target)) {
    event.preventDefault()
    if (submenu.open) submenu.focusItem('first')
    else submenu.setOpen(true, 'list-navigation', { cause: event, focus: 'first' })
    return
  }
  // The other arrow closes a submenu, and a menu of a vertical menubar, which opens beside its button.
  if (event.key !== inward && (api.parent || api.group?.orientation === 'vertical')) {
    event.preventDefault()
    api.setOpen(false, 'list-navigation', { cause: event })
    return
  }

  // In a horizontal menubar, the other arrows move to the menu beside this one.
  let top: MenuApi = api
  while (top.parent) top = top.parent
  if (top.group?.orientation !== 'horizontal') return
  if (top.group.move(top, event.key === inward ? 1 : -1, event)) event.preventDefault()
}

function onDismiss(api: MenuApi, reason: DismissReason, event?: Event) {
  if (reason === 'escape-key' && api.parent && api.closeParentOnEsc) api.closeAll('escape-key', event)
  else api.setOpen(false, reason === 'close-request' ? 'escape-key' : reason, { cause: event })
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const textXs = { fontSize: 'var(--text-xs)', lineHeight: 'var(--text-xs--line-height)' }
const textSm = { fontSize: 'var(--text-sm)', lineHeight: 'var(--text-sm--line-height)' }

const contentStyles = css(
  mergeStyles(
    {
      ...textSm,
      // A menu in a table cell, such as a row's actions, still starts its text at the start of the line, and wraps it.
      textAlign: 'start',
      whiteSpace: 'normal',
      boxSizing: 'border-box',
      // As wide as the trigger, and as its longest item, but never wider or taller than the room beside it.
      width: 'max-content',
      minWidth: 'min(max(var(--anchor-width, 0px), 8rem), var(--available-width, calc(100% - 10px)))',
      maxWidth: 'var(--available-width, calc(100% - 10px))',
      maxHeight: 'var(--available-height, calc(100% - 10px))',
      overflowX: 'hidden',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      padding: space(1),
      // A border, not shadcn's ring, so forced colors keep the edge. Not every engine recolors it, so it's set there.
      border: '1px solid color-mix(in oklab, var(--foreground) 10%, transparent)',
      '@media (forced-colors: active)': { borderColor: 'CanvasText' },
      borderRadius: 'var(--radius-lg)',
      backgroundColor: 'var(--popover)',
      color: 'var(--popover-foreground)',
      boxShadow: 'var(--shadow-md)',
      outline: 'none',
      // A submenu doesn't follow its trigger's width, and stands out above the menu it's in.
      '&[data-slot$="-sub-content"]': {
        minWidth: 'min(6rem, var(--available-width, calc(100% - 10px)))',
        boxShadow: 'var(--shadow-lg)',
      },
      // Only while open: the browser hides a closed popover with display: none, which any display here would beat.
      '&:popover-open': { display: 'flex', flexDirection: 'column' },
      // Fades in, and once it runs, out. A transform would move the box the positioning measures.
      '@starting-style': { opacity: 0 },
      '&[popover="manual"][data-closed]': { opacity: 0 },
    },
    transition('opacity'),
  ),
)

/**
 * The menu: a `<div role="menu">` next to the trigger, in the top layer. It
 * stays in the document while closed, hidden, so the trigger's aria-controls
 * always points at it. Inside a DropdownMenuSub, it's the submenu's content.
 */
export function DropdownMenuContent(handle: Handle<DropdownMenuContentProps>) {
  return () => {
    let api = useMenu(handle, 'DropdownMenuContent')
    let defaults = defaultPlacement(api)
    let {
      side = defaults.side,
      sideOffset = defaults.sideOffset,
      align = defaults.align,
      alignOffset = defaults.alignOffset,
      collisionPadding = 5,
      collisionBoundary = null,
      collisionAvoidance = {},
      finalFocus,
      id,
      children,
      mix,
      ...props
    } = handle.props
    let { open, running, family } = api
    let nested = api.parent !== null
    let contentId = id ?? api.contentId
    if (contentId !== api.contentId) handle.queueTask(() => api.adoptId('content', contentId))
    // A context menu's area isn't a button that names it, and focus goes back to where it was.
    let byArea = family === 'context-menu' && !nested
    let returnFocus = finalFocus ?? (byArea ? undefined : () => api.trigger)
    // The menu takes Tab itself, so the portal keeps no place in the Tab order for it.
    let target = running && api.portaled ? portalTarget(api.trigger) : null

    return (
      <PopupPortal target={target}>
        <div
          role="menu"
          aria-labelledby={byArea ? undefined : api.triggerId}
          aria-orientation="vertical"
          tabIndex={-1}
          data-slot={`${family}-${nested ? 'sub-content' : 'content'}`}
          {...target?.inherited}
          {...props}
          id={contentId}
          popover={running ? 'manual' : 'auto'}
          data-open={open ? '' : undefined}
          data-closed={open ? undefined : ''}
          mix={[
            contentStyles,
            mix,
            ref((node, signal) => api.attachContent(node, signal)),
            // Until it runs, the browser may have opened it natively; the menu keeps it open once it runs.
            topLayer({ open: running ? open : null }),
            anchorPosition({
              open,
              anchor: () => api.anchor ?? api.trigger,
              side,
              sideOffset,
              align,
              alignOffset,
              collisionPadding,
              boundary: collisionBoundary,
              flip: collisionAvoidance.side !== 'none',
              shift: collisionAvoidance.align !== 'none',
            }),
            dismissableLayer({
              open,
              modal: api.modal,
              trigger: () => api.trigger,
              dismissOnOutsidePress: (target) => !isSiblingTrigger(api, target),
              keep: () => (byArea ? [] : (api.group?.keep() ?? [])),
              onDismiss: ({ reason, event }) => onDismiss(api, reason, event),
            }),
            focusScope({
              open,
              initialFocus: api.focus === 'none' ? false : () => initialFocusTarget(api),
              returnFocus,
            }),
            modalMixin({
              open: open && api.modal,
              keep: () => (byArea ? [] : [api.trigger, ...(api.group?.keep() ?? [])]),
            }),
            rovingFocus({ items: itemSelector, orientation: 'vertical', loop: true }),
            menuKeys(),
            pointerFocus(),
            on('keydown', (event) => onContentKeyDown(api, event)),
            // Tab out of a non-modal menu closes it.
            on('focusout', (event) => api.focusOut(event)),
          ]}
        >
          {children}
        </div>
      </PopupPortal>
    )
  }
}

/** The content of a submenu. It's `DropdownMenuContent`, which places itself beside the submenu's trigger. */
export const DropdownMenuSubContent = DropdownMenuContent
export type DropdownMenuSubContentProps = DropdownMenuContentProps

function isElement(node: unknown): node is RemixElement {
  return typeof node === 'object' && node !== null && '$rmx' in node
}

/**
 * The props of the first `type` element among `node`, through host elements,
 * fragments and the components in `through`, but not other components.
 */
function findProps<P>(node: unknown, type: unknown, through: unknown[] = []): P | undefined {
  if (Array.isArray(node)) {
    for (let child of node) {
      let found = findProps<P>(child, type, through)
      if (found) return found
    }
    return undefined
  }
  if (!isElement(node)) return undefined
  if (node.type === type) return node.props as P
  if (typeof node.type === 'string' || node.type === Fragment || through.includes(node.type)) {
    return findProps<P>(node.props.children, type, through)
  }
  return undefined
}

interface LabellingApi {
  labelId: string
  /** The id of a label the group's render couldn't see. */
  found: string | undefined
  adopt(id: string): void
}

/**
 * Names a group by the DropdownMenuLabel inside it. The group finds a label
 * among its children through host elements; one inside another component
 * tells it its id from the browser.
 */
function createLabelling(handle: { id: string; signal: AbortSignal; update(): Promise<AbortSignal> }) {
  let labelling: LabellingApi = {
    labelId: `${handle.id}-label`,
    found: undefined,
    adopt(id) {
      if (labelling.found === id || handle.signal.aborted) return
      labelling.found = id
      void handle.update()
    },
  }
  return {
    labelling,
    labelledBy(children: RemixNode) {
      let label = findProps<{ id?: string }>(children, DropdownMenuLabel)
      return label ? (label.id ?? labelling.labelId) : labelling.found
    },
  }
}

const groupStyles = css({ display: 'flex', flexDirection: 'column' })

interface RadioGroupApi {
  value: string | undefined
  labelling: LabellingApi
  /** Asks to choose `value`, and says whether the menu may close. */
  choose(value: string, event: MouseEvent): boolean
}

export interface DropdownMenuRadioGroupProps extends Props<'div'> {
  /** The chosen value, for a group you control. Update it from `DropdownMenuValueChangeEvent`. */
  value?: string
  /** The value chosen at the start. */
  defaultValue?: string
}

/**
 * Holds the menu's choices, of which one at a time is chosen: a
 * `<div role="group">`. A DropdownMenuLabel inside it names it; otherwise name
 * it with `aria-label` when the trigger's name doesn't say what the choices are for.
 */
export function DropdownMenuRadioGroup(handle: Handle<DropdownMenuRadioGroupProps, RadioGroupApi>) {
  useMenu(handle, 'DropdownMenuRadioGroup')
  let uncontrolled = handle.props.defaultValue
  let element: HTMLElement | null = null
  let labels = createLabelling(handle)
  let api: RadioGroupApi = {
    value: undefined,
    labelling: labels.labelling,
    choose(value, event) {
      // Choosing the current value again changes nothing, and reports nothing.
      if (value === api.value) return true
      let change = new DropdownMenuValueChangeEvent(value, event)
      element?.dispatchEvent(change)
      if (change.defaultPrevented) return false
      if (handle.props.value === undefined) {
        uncontrolled = value
        void handle.update()
      }
      return true
    },
  }
  handle.context.set(api)

  return () => {
    let menu = useMenu(handle, 'DropdownMenuRadioGroup')
    let { value = uncontrolled, defaultValue: _defaultValue, children, mix, ...props } = handle.props
    api.value = value

    return (
      <div
        role="group"
        data-slot={`${menu.family}-radio-group`}
        aria-labelledby={props['aria-label'] ? undefined : labels.labelledBy(children)}
        {...props}
        mix={[
          groupStyles,
          mix,
          ref((node, signal) => {
            element = node
            signal.addEventListener('abort', () => {
              if (element === node) element = null
            })
          }),
        ]}
      >
        {children}
      </div>
    )
  }
}

const itemBase = mergeStyles(
  {
    ...textSm,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: space(1.5),
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    minHeight: space(7),
    margin: 0,
    paddingBlock: space(1),
    paddingInlineStart: space(1.5),
    // Room for the check mark at the end.
    paddingInlineEnd: space(8),
    border: 0,
    borderRadius: 'var(--radius-md)',
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'start',
    textDecoration: 'none',
    overflowWrap: 'break-word',
    cursor: 'default',
    userSelect: 'none',
    outline: 'none',
    // The background marks the item under the pointer or focus, and the trigger of an open submenu, as in shadcn.
    '&:focus, &[data-popup-open]': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
    '& svg': { flexShrink: 0, width: '1rem', height: '1rem', pointerEvents: 'none' },
    // An inset item lines its text up with the text of items that show a mark at the start.
    '&[data-inset]': { paddingInlineStart: space(7) },
    // A menubar's checkbox and radio items show their mark at the start, as in shadcn.
    '&:is([data-slot="menubar-checkbox-item"], [data-slot="menubar-radio-item"])': {
      paddingInlineStart: space(7),
      paddingInlineEnd: space(1.5),
    },
  },
  // The background alone is too faint to find from the keyboard, so the shared ring marks keyboard focus too.
  focusRing(),
  // Forced colors drop the background, so an outline marks the focused item there.
  {
    '@media (forced-colors: active)': {
      '&:focus, &[data-popup-open]': { outline: '2px solid Highlight', outlineOffset: '-2px' },
    },
  },
  disabledState,
)

const itemStyles = css(itemBase)

const indicatorStyles = css({
  position: 'absolute',
  insetInlineEnd: space(2),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
  ':where([data-slot="menubar-checkbox-item"], [data-slot="menubar-radio-item"]) > &': {
    insetInlineEnd: 'auto',
    insetInlineStart: space(2),
  },
})

export interface DropdownMenuRadioItemProps extends Omit<Props<'button'>, 'value'> {
  /** The value the group takes when this choice is chosen. */
  value: string
  /** Lines its text up with items that show a mark at the start. */
  inset?: boolean
  /** Whether choosing it closes the menu (defaults to `true`). */
  closeOnClick?: boolean
}

/**
 * One choice: `<button type="button" role="menuitemradio">` with
 * `aria-checked` and a check mark at its end while it's the chosen one. A
 * click, Enter or Space chooses it, closes the menu and returns focus to the
 * trigger, unless a `DropdownMenuValueChangeEvent` listener cancels it.
 */
export function DropdownMenuRadioItem(handle: Handle<DropdownMenuRadioItemProps>) {
  return () => {
    let menu = useMenu(handle, 'DropdownMenuRadioItem')
    let group = handle.context.get(DropdownMenuRadioGroup) as RadioGroupApi | undefined
    if (!group) throw new Error('DropdownMenuRadioItem must be inside a DropdownMenuRadioGroup')
    let { type = 'button', value, inset, closeOnClick = true, mix, children, ...props } = handle.props
    let checked = group.value === value

    return (
      <button
        data-slot={`${menu.family}-radio-item`}
        data-checked={checked ? '' : undefined}
        data-inset={inset ? '' : undefined}
        data-disabled={props.disabled ? '' : undefined}
        {...props}
        type={type}
        value={value}
        role="menuitemradio"
        aria-checked={checked ? 'true' : 'false'}
        mix={[
          itemStyles,
          mix,
          on('click', (event) => {
            if (event.defaultPrevented || !menu.running) return
            if (!group.choose(value, event)) {
              event.preventDefault()
              return
            }
            if (closeOnClick) menu.closeAll('item-press', event)
          }),
        ]}
      >
        <span data-slot={`${menu.family}-radio-item-indicator`} aria-hidden="true" mix={indicatorStyles}>
          {checked ? <CheckIcon /> : null}
        </span>
        {children}
      </button>
    )
  }
}

export interface DropdownMenuItemProps extends Props<'button'> {
  /** `'destructive'` draws an action that deletes or can't be undone in the destructive color. */
  variant?: 'default' | 'destructive'
  /** Lines its text up with items that show a mark at the start. */
  inset?: boolean
  /** Whether activating it closes the menu (defaults to `true`). */
  closeOnClick?: boolean
}

// An action has no mark at the end, so it keeps the same padding on both sides.
const actionItemStyles = css(
  mergeStyles(itemBase, {
    paddingInlineEnd: space(1.5),
    '&[data-variant="destructive"]': {
      color: 'var(--destructive)',
      '&:focus': {
        backgroundColor:
          'light-dark(color-mix(in oklab, var(--destructive) 10%, transparent), color-mix(in oklab, var(--destructive) 20%, transparent))',
        color: 'color-mix(in oklab, var(--destructive) 75%, var(--foreground))',
      },
    },
  }),
)

/**
 * An action: `<button type="button" role="menuitem">`. Run it from your own
 * `on('click', …)`: a click, Enter or Space activates it, closes the menu and
 * every menu it's in, and returns focus to the trigger. Call
 * `preventDefault()` in your listener to keep the menu open, such as when the
 * action failed. A `disabled` item can't be activated or focused, as a
 * disabled button.
 */
export function DropdownMenuItem(handle: Handle<DropdownMenuItemProps>) {
  return () => {
    let menu = useMenu(handle, 'DropdownMenuItem')
    let { type = 'button', variant = 'default', inset, closeOnClick = true, mix, ...props } = handle.props

    return (
      <button
        data-slot={`${menu.family}-item`}
        data-variant={variant}
        data-inset={inset ? '' : undefined}
        data-disabled={props.disabled ? '' : undefined}
        {...props}
        type={type}
        role="menuitem"
        mix={[
          actionItemStyles,
          mix,
          on('click', (event) => {
            if (event.defaultPrevented || !menu.running || !closeOnClick) return
            menu.closeAll('item-press', event)
          }),
        ]}
      />
    )
  }
}

export interface DropdownMenuLinkItemProps extends Omit<Props<'a'>, 'role'> {
  /** Lines its text up with items that show a mark at the start. */
  inset?: boolean
  /** Whether following the link closes the menu (defaults to `true`). */
  closeOnClick?: boolean
}

/**
 * A native link as a menu item, in place of shadcn's `render={<a />}` and
 * Base UI's LinkItem: `<a role="menuitem">`. It navigates as any link does,
 * also before the browser runs the menu. Enter follows it natively, Space
 * too, and following it closes the menu.
 */
export function DropdownMenuLinkItem(handle: Handle<DropdownMenuLinkItemProps>) {
  return () => {
    let menu = useMenu(handle, 'DropdownMenuLinkItem')
    let { inset, closeOnClick = true, mix, ...props } = handle.props

    return (
      <a
        data-slot={`${menu.family}-link-item`}
        data-variant="default"
        data-inset={inset ? '' : undefined}
        {...props}
        role="menuitem"
        mix={[
          actionItemStyles,
          mix,
          on('keydown', (event) => {
            if (event.defaultPrevented || event.key !== ' ' || event.target !== event.currentTarget) return
            event.preventDefault()
            if (!event.repeat) event.currentTarget.click()
          }),
          on('click', (event) => {
            if (event.defaultPrevented || !menu.running || !closeOnClick) return
            menu.closeAll('item-press', event)
          }),
        ]}
      />
    )
  }
}

export interface DropdownMenuCheckboxItemProps extends Props<'button'> {
  /** Whether it's on, for an item you control. Update it from `DropdownMenuCheckedChangeEvent`. */
  checked?: boolean
  /** Whether it's on at the start. */
  defaultChecked?: boolean
  /** Lines its text up with items that show a mark at the start. */
  inset?: boolean
  /** Whether turning it on or off closes the menu (defaults to `false`, so several can change in a row). */
  closeOnClick?: boolean
}

/**
 * An option that turns on and off: `<button type="button"
 * role="menuitemcheckbox">` with `aria-checked` and a check mark at its end
 * while it's on. A click, Enter or Space turns it on or off and keeps the menu
 * open, unless a `DropdownMenuCheckedChangeEvent` listener cancels it.
 */
export function DropdownMenuCheckboxItem(handle: Handle<DropdownMenuCheckboxItemProps>) {
  let uncontrolled = handle.props.defaultChecked ?? false

  return () => {
    let menu = useMenu(handle, 'DropdownMenuCheckboxItem')
    let {
      type = 'button',
      checked = uncontrolled,
      defaultChecked: _defaultChecked,
      inset,
      closeOnClick = false,
      mix,
      children,
      ...props
    } = handle.props

    return (
      <button
        data-slot={`${menu.family}-checkbox-item`}
        data-checked={checked ? '' : undefined}
        data-inset={inset ? '' : undefined}
        data-disabled={props.disabled ? '' : undefined}
        {...props}
        type={type}
        role="menuitemcheckbox"
        aria-checked={checked ? 'true' : 'false'}
        mix={[
          itemStyles,
          mix,
          on('click', (event) => {
            if (event.defaultPrevented || !menu.running) return
            let change = new DropdownMenuCheckedChangeEvent(!checked, event)
            event.currentTarget.dispatchEvent(change)
            if (change.defaultPrevented) return
            if (handle.props.checked === undefined) {
              uncontrolled = !checked
              void handle.update()
            }
            if (closeOnClick) menu.closeAll('item-press', event)
          }),
        ]}
      >
        <span data-slot={`${menu.family}-checkbox-item-indicator`} aria-hidden="true" mix={indicatorStyles}>
          {checked ? <CheckIcon /> : null}
        </span>
        {children}
      </button>
    )
  }
}

/** Groups related items, such as those under a DropdownMenuLabel, which names it: a `<div role="group">`. */
export function DropdownMenuGroup(handle: Handle<Props<'div'>, LabellingApi>) {
  let { labelling, labelledBy } = createLabelling(handle)
  handle.context.set(labelling)

  return () => {
    let menu = useMenu(handle, 'DropdownMenuGroup')
    let { children, mix, ...props } = handle.props

    return (
      <div
        role="group"
        data-slot={`${menu.family}-group`}
        aria-labelledby={props['aria-label'] ? undefined : labelledBy(children)}
        {...props}
        mix={[groupStyles, mix]}
      >
        {children}
      </div>
    )
  }
}

const labelStyles = css({
  ...textXs,
  paddingInline: space(1.5),
  paddingBlock: space(1),
  fontWeight: 500,
  color: 'var(--muted-foreground)',
  overflowWrap: 'break-word',
  '&[data-inset]': { paddingInlineStart: space(7) },
})

export interface DropdownMenuLabelProps extends Props<'div'> {
  /** Lines its text up with items that show a mark at the start. */
  inset?: boolean
}

/**
 * A heading for the items of a group, which it names. Put it inside a
 * DropdownMenuGroup or DropdownMenuRadioGroup. The keys skip it, since it isn't an item.
 */
export function DropdownMenuLabel(handle: Handle<DropdownMenuLabelProps>) {
  return () => {
    let menu = useMenu(handle, 'DropdownMenuLabel')
    // A label inside a radio group names it, also when the radio group is inside a group.
    let radioGroup = handle.context.get(DropdownMenuRadioGroup) as RadioGroupApi | undefined
    let labelling = radioGroup?.labelling ?? (handle.context.get(DropdownMenuGroup) as LabellingApi | undefined)
    let { inset, id, mix, ...props } = handle.props
    let labelId = id ?? labelling?.labelId
    if (labelling && labelId && labelling.found !== labelId) handle.queueTask(() => labelling.adopt(labelId))

    return (
      <div
        data-slot={`${menu.family}-label`}
        data-inset={inset ? '' : undefined}
        {...props}
        id={labelId}
        mix={[labelStyles, mix]}
      />
    )
  }
}

const separatorStyles = css({
  flexShrink: 0,
  height: 0,
  marginInline: space(-1),
  marginBlock: space(1),
  border: 'none',
  // A border, so forced colors keep the line.
  borderBlockStart: '1px solid var(--border)',
})

/** A line between groups of items: `<div role="separator">`, which the keys skip. */
export function DropdownMenuSeparator(handle: Handle<Props<'div'>>) {
  return () => {
    let menu = useMenu(handle, 'DropdownMenuSeparator')
    let { mix, ...props } = handle.props
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        data-slot={`${menu.family}-separator`}
        {...props}
        mix={[separatorStyles, mix]}
      />
    )
  }
}

const shortcutStyles = css({
  ...textXs,
  marginInlineStart: 'auto',
  paddingInlineStart: space(2),
  // Keys such as ⌘E keep their order in right-to-left text; the shortcut still sits at the item's end.
  unicodeBidi: 'plaintext',
  letterSpacing: '0.1em',
  color: 'var(--muted-foreground)',
  ':where([role^="menuitem"]:focus) &': { color: 'inherit' },
})

/** The keys that run an item, shown at its end. It only shows them: the app listens for the keys itself. */
export function DropdownMenuShortcut(handle: Handle<Props<'span'>>) {
  return () => {
    let menu = useMenu(handle, 'DropdownMenuShortcut')
    let { mix, ...props } = handle.props
    return <span data-slot={`${menu.family}-shortcut`} {...props} mix={[shortcutStyles, mix]} />
  }
}

export interface DropdownMenuSubProps {
  /** Whether the submenu is open, for one you control. Update it from `DropdownMenuOpenChangeEvent` on its content. */
  open?: boolean
  /** Whether the submenu starts open. */
  defaultOpen?: boolean
  /** Keeps the submenu closed and its trigger disabled. */
  disabled?: boolean
  /** Whether Escape closes every menu instead of only this one (defaults to `false`). */
  closeParentOnEsc?: boolean
  children?: RemixNode
}

/** Groups a submenu's trigger, an item of the outer menu, and its content. It renders no element. */
export function DropdownMenuSub(handle: Handle<DropdownMenuSubProps>) {
  return () => <MenuRoot {...handle.props} nested />
}

export interface DropdownMenuSubTriggerProps extends Props<'button'> {
  /** Lines its text up with items that show a mark at the start. */
  inset?: boolean
  /** Whether resting the pointer on it opens the submenu (defaults to `true`). */
  openOnHover?: boolean
  /** Milliseconds the pointer rests before the submenu opens (defaults to `100`). */
  delay?: number
  /** Milliseconds before the submenu closes once the pointer has left (defaults to `0`). */
  closeDelay?: number
}

// The chevron points at the submenu, so it turns around in right-to-left text.
const chevronStyles = css(mergeStyles({ display: 'inline-flex', marginInlineStart: 'auto' }, mirrorInRtl))

/**
 * The item that opens a submenu: `<button type="button" role="menuitem"
 * aria-haspopup="menu">`. The pointer resting on it, a click, Enter, Space
 * and the arrow key that points at the submenu open it.
 */
export function DropdownMenuSubTrigger(handle: Handle<DropdownMenuSubTriggerProps>) {
  // Whether the button was disabled when the pointer arrived, such as by a disabled fieldset around it.
  let disabledOnArrival = false

  return () => {
    let sub = useMenu(handle, 'DropdownMenuSubTrigger')
    if (!sub.parent) throw new Error('DropdownMenuSubTrigger must be inside a DropdownMenuSub')
    let menu = sub.parent
    let {
      type = 'button',
      inset,
      openOnHover = true,
      delay = 100,
      closeDelay = 0,
      id,
      children,
      mix,
      ...props
    } = handle.props
    let triggerId = id ?? sub.triggerId
    if (triggerId !== sub.triggerId) handle.queueTask(() => sub.adoptId('trigger', triggerId))
    let disabled = sub.disabled || Boolean(props.disabled)

    return (
      <button
        data-slot={`${menu.family}-sub-trigger`}
        data-popup-open={sub.open ? '' : undefined}
        data-inset={inset ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        {...props}
        id={triggerId}
        type={type}
        disabled={disabled}
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={sub.open ? 'true' : 'false'}
        aria-controls={sub.contentId}
        mix={[
          actionItemStyles,
          mix,
          ref((node, signal) => sub.attachTrigger(node, signal)),
          on('click', (event) => {
            if (event.defaultPrevented || !sub.running) return
            // Enter and Space click with a detail of 0, and move focus into the submenu.
            if (event.detail === 0) {
              if (sub.open) sub.focusItem('first')
              else sub.setOpen(true, 'trigger-press', { cause: event, focus: 'first' })
            } else if (!sub.open) {
              sub.setOpen(true, 'trigger-press', { cause: event, focus: 'none' })
            }
          }),
          on(
            'pointerenter',
            (event) => {
              disabledOnArrival = (event.currentTarget as HTMLButtonElement).matches(':disabled')
            },
            true,
          ),
          openOnHover && !disabled
            ? hoverIntent({
                open: sub.open,
                delay,
                closeDelay,
                openOnFocus: false,
                popup: () => sub.content,
                onOpenChange: (open, reason, event) => {
                  // A disabled fieldset disables the trigger without a prop, so the element itself
                  // decides, when the pointer arrives and again once the delay ends.
                  // Rendering again tells the hover intent it stays closed, so the next arrival asks anew.
                  if (open && (disabledOnArrival || sub.trigger?.matches(':disabled'))) return void handle.update()
                  sub.setOpen(open, open || reason !== 'focus-out' ? 'trigger-hover' : 'focus-out', {
                    cause: event,
                    focus: 'none',
                  })
                },
              })
            : undefined,
        ]}
      >
        {children}
        <span aria-hidden="true" mix={chevronStyles}>
          <ChevronRightIcon />
        </span>
      </button>
    )
  }
}
