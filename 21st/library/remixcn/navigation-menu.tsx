// RemixCN Navigation Menu: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and Base UI (MIT, Copyright (c) 2019 Material-UI SAS).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { attrs, createMixin, css, on, ref } from 'remix/component'
import type { Handle, MixValue, Props } from 'remix/component'

import { anchorPosition } from '#remixcn/lib/anchor-position.ts'
import type { Align, Side } from '#remixcn/lib/anchor-position.ts'
import { getNextIndex, isFocusableItem } from '#remixcn/lib/composite.ts'
import { getTabbableElements } from '#remixcn/lib/focus-scope.ts'
import { hoverIntent } from '#remixcn/lib/hover-intent.ts'
import { ChevronDownIcon } from '#remixcn/lib/icons.tsx'
import { dismissableLayer } from '#remixcn/lib/layer.ts'
import { isUntouched, PopupPortal, portalTarget } from '#remixcn/lib/portal.tsx'
import { keptRadius, mergeStyles, transition } from '#remixcn/lib/styles.ts'
import { createPopupExit } from '#remixcn/lib/top-layer.ts'

// A navigation menu is a site's main links: a list of links and of buttons
// that each show a panel of more links. It is no ARIA menu: the links stay
// links, in the tab order, and a panel is a disclosure its button controls.
// Resting the pointer on a button opens its panel, and once one is open the
// pointer opens the others at once. A click or Enter opens or closes a panel;
// Arrow Down (Arrow Right when vertical) moves into it. The arrow keys move
// between the list's buttons and links, and between the links of a panel.
// Escape, a press elsewhere and focus leaving close it.
//
// Each panel is a native popover in the top layer, below its button. Once the
// menu runs, the panels share one surface, NavigationMenuPositioner: it sits
// below the open panel, takes its size, and grows, shrinks and moves as
// another panel opens. Without JavaScript, a button opens its panel natively,
// in the middle of the screen, with a surface of its own, and every link works.
//
// Once it runs, in Remix 3.4.0 and later, each panel moves into a portal at
// the end of the page, or of the dialog, popover or form around its button:
// see portal.tsx. Tab still moves from a button into its open panel and on
// to the next button, as if the panel sat in its item. The list, its links
// and the shared surface stay where they are, and a panel the browser opened
// or focused before the menu ran stays in its item.

export type NavigationMenuValueChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'outside-press'
  | 'list-navigation'
  | 'focus-out'
  | 'escape-key'
  | 'link-press'
  | 'trigger-removed'

export const navigationMenuValueChangeType = 'remixcn:navigation-menu-value-change' as const

/**
 * Dispatched on the navigation menu before another panel opens or the open one
 * closes. `value` is the open item's value, or `null` when every panel closes.
 * Cancel it to keep things as they are. It takes the place of Base UI's
 * `onValueChange`.
 */
export class NavigationMenuValueChangeEvent extends Event {
  readonly value: string | null
  readonly reason: NavigationMenuValueChangeReason
  readonly cause: Event | undefined

  constructor(value: string | null, reason: NavigationMenuValueChangeReason, cause?: Event) {
    super(navigationMenuValueChangeType, { cancelable: true })
    this.value = value
    this.reason = reason
    this.cause = cause
  }
}

declare global {
  interface HTMLElementEventMap {
    [navigationMenuValueChangeType]: NavigationMenuValueChangeEvent
  }
}

type Orientation = 'horizontal' | 'vertical'

interface Placement {
  side: Side
  sideOffset: number
  align: Align
  alignOffset: number
}

interface RootApi {
  value: string | null
  running: boolean
  orientation: Orientation
  delay: number
  closeDelay: number
  placement: Placement
  /** Which way the open panel's button lies from the one open before it, for an animation that follows. */
  direction: 'left' | 'right' | undefined
  openedBy: 'press' | 'hover' | null
  element: HTMLElement | null
  /** The shared surface the open panel shows on, while a NavigationMenuPositioner runs. */
  positioner: HTMLElement | null
  /** The `<nav>`'s accessible name, which a panel in a portal adds to its button's, such as Reports in Billing. */
  name: { 'aria-label'?: string; 'aria-labelledby'?: string }
  /** Whether a panel renders through a portal: one the browser opened or focused before the menu ran stays in place. */
  portals(content: HTMLElement | null): boolean
  /** Registers the NavigationMenuPositioner's element until `signal` aborts. */
  attachPositioner(node: HTMLElement, signal: AbortSignal): void
  /** Asks to open the item with `value`, or to close every panel with `null`. Returns whether it changes. */
  setValue(value: string | null, reason: NavigationMenuValueChangeReason, cause?: Event): boolean
  /** Keeps a panel the pointer opened open after the pointer leaves, as a click on its button does. */
  keepOpen(): void
}

interface ItemApi {
  value: string
  /** The id the button renders: its own `id`, or `generatedTriggerId`. */
  triggerId: string
  generatedTriggerId: string
  contentId: string
  trigger: HTMLElement | null
  content: HTMLElement | null
  /** The ids the button's own `aria-labelledby` names, which a panel in a portal points at directly. */
  triggerLabelledBy: string | undefined
}

/** A name or id prop with text, or `undefined` for an omitted, empty or whitespace-only one. */
const nonblank = (value: string | undefined) => (value?.trim() ? value : undefined)

function useRoot(handle: { context: { get(type: unknown): unknown } }, part: string) {
  let api = handle.context.get(NavigationMenu) as RootApi | undefined
  if (!api) throw new Error(`${part} must be inside a NavigationMenu`)
  return api
}

function useItem(handle: { context: { get(type: unknown): unknown } }, part: string) {
  let item = handle.context.get(NavigationMenuItem) as ItemApi | undefined
  if (!item) throw new Error(`${part} must be inside a NavigationMenuItem`)
  return item
}

function getDirection(element: Element | null) {
  return element && getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr'
}

export interface NavigationMenuProps extends Omit<Props<'nav'>, 'defaultValue'> {
  /** The open item's value, or `null` with every panel closed, for a menu you control. Update it from `NavigationMenuValueChangeEvent`. */
  value?: string | null
  /** The value of the item whose panel starts open. */
  defaultValue?: string | null
  /** Milliseconds the pointer rests on a button before its panel opens (defaults to `50`). */
  delay?: number
  /** Milliseconds before a panel closes once the pointer has left (defaults to `50`). */
  closeDelay?: number
  /** The direction the list runs: `'horizontal'` (the default) or `'vertical'`. */
  orientation?: Orientation
  /** The side of its button a panel shows on: `'bottom'`, or `'inline-end'` when vertical. */
  side?: Side
  /** The gap between a panel and its button, in pixels (defaults to `8`). */
  sideOffset?: number
  /** How a panel aligns with its button (defaults to `'start'`). */
  align?: Align
  /** Shift away from the aligned edge, in pixels (defaults to `0`). */
  alignOffset?: number
  /**
   * Whether the menu renders a NavigationMenuPositioner after its children,
   * the surface every panel shares (defaults to `true`). Turn it off to place
   * and style your own, or to give each panel its own surface.
   */
  viewport?: boolean
}

const rootStyles = css({
  position: 'relative',
  display: 'flex',
  flex: '1 1 auto',
  maxWidth: 'max-content',
  alignItems: 'center',
  justifyContent: 'center',
  '&[data-orientation="vertical"]': { flexDirection: 'column', alignItems: 'stretch' },
})

/**
 * The navigation: a native `<nav>` landmark around a NavigationMenuList. Give
 * it an `aria-label` when the page has more than one.
 */
export function NavigationMenu(handle: Handle<NavigationMenuProps, RootApi>) {
  let uncontrolled = handle.props.defaultValue ?? null
  // The panels in use when the menu started to run, decided once: moving mounts a panel anew.
  let kept = new WeakSet<Element>()

  let api: RootApi = {
    value: null,
    running: false,
    orientation: 'horizontal',
    delay: 50,
    closeDelay: 50,
    placement: { side: 'bottom', sideOffset: 8, align: 'start', alignOffset: 0 },
    direction: undefined,
    openedBy: null,
    element: null,
    positioner: null,
    name: {},
    portals: (content) => !content || !kept.has(content),
    attachPositioner(node, signal) {
      api.positioner = node
      signal.addEventListener('abort', () => {
        if (api.positioner !== node) return
        api.positioner = null
        if (!handle.signal.aborted) void handle.update()
      })
      if (api.running) void handle.update()
    },
    setValue(value, reason, cause) {
      if (handle.signal.aborted || !api.running) return false
      let current = handle.props.value === undefined ? uncontrolled : handle.props.value
      if (value === current) return false
      let event = new NavigationMenuValueChangeEvent(value, reason, cause)
      api.element?.dispatchEvent(event)
      if (event.defaultPrevented) return false
      api.direction = value !== null && current !== null ? directionBetween(current, value) : undefined
      if (value !== null) api.openedBy = reason === 'trigger-hover' ? 'hover' : 'press'
      if (handle.props.value === undefined) uncontrolled = value
      void handle.update()
      return true
    },
    keepOpen() {
      if (api.openedBy !== 'hover' || handle.signal.aborted) return
      api.openedBy = 'press'
      void handle.update()
    },
  }
  handle.context.set(api)

  /** This menu's own panels, not those of a navigation menu inside one. */
  function panels() {
    let root = api.element
    return [...(root?.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-content"]') ?? [])].filter(
      (content) => content.closest('[data-slot="navigation-menu"]') === root,
    )
  }

  /** The value of this menu's item whose panel the browser opened natively, before the menu ran. */
  function nativelyOpen() {
    let root = api.element
    let panel = panels().find((content) => content.matches(':popover-open'))
    if (!panel || !root) return undefined
    let trigger = [...root.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-trigger"]')].find(
      (button) => button.getAttribute('aria-controls') === panel.id,
    )
    return trigger?.dataset.value
  }

  /** Which way the button of `next` lies from the button of `previous`, on screen. */
  function directionBetween(previous: string, next: string) {
    let triggers = api.element
      ? [...api.element.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-trigger"]')]
      : []
    let index = (value: string) => triggers.findIndex((trigger) => trigger.dataset.value === value)
    let after = index(next) > index(previous)
    if (getDirection(api.element) === 'rtl') after = !after
    return after ? ('right' as const) : ('left' as const)
  }

  return () => {
    let {
      value,
      defaultValue: _defaultValue,
      delay = 50,
      closeDelay = 50,
      orientation = 'horizontal',
      side = orientation === 'vertical' ? 'inline-end' : 'bottom',
      sideOffset = 8,
      align = 'start',
      alignOffset = 0,
      viewport = true,
      children,
      mix,
      ...props
    } = handle.props
    if (!api.running) {
      handle.queueTask(() => {
        // A panel the browser already opened natively stays open, now below its button.
        if (handle.props.value === undefined) uncontrolled = nativelyOpen() ?? uncontrolled
        for (let content of panels()) if (!isUntouched(content)) kept.add(content)
        api.running = true
        void handle.update()
      })
    }
    api.value = api.running ? (value === undefined ? uncontrolled : value) : null
    if (api.value === null) {
      api.openedBy = null
      api.direction = undefined
    }
    api.orientation = orientation
    api.delay = delay
    api.closeDelay = closeDelay
    api.placement = { side, sideOffset, align, alignOffset }
    api.name = { 'aria-label': props['aria-label'], 'aria-labelledby': props['aria-labelledby'] }

    return (
      <nav
        data-slot="navigation-menu"
        data-orientation={orientation}
        data-open={api.value !== null ? '' : undefined}
        {...props}
        mix={[rootStyles, mix, ref((node) => (api.element = node))]}
      >
        {children}
        {viewport ? <NavigationMenuPositioner /> : null}
      </nav>
    )
  }
}

const listStyles = css({
  display: 'flex',
  flex: '1 1 auto',
  // Wraps rather than scrolling sideways on a narrow screen.
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  ':where([data-orientation="vertical"]) > &': { flexDirection: 'column', alignItems: 'stretch' },
})

/** The buttons and links of the list itself, not those inside a panel. */
function listControls(list: Element) {
  return [
    ...list.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-trigger"], [data-slot="navigation-menu-link"]'),
  ].filter((control) => !control.closest('[data-slot="navigation-menu-content"]') && isFocusableItem(control))
}

/** The list of items, a native `<ul>`. The arrow keys move between its buttons and links, past any the layout hides. */
export function NavigationMenuList(handle: Handle<Props<'ul'>>) {
  return () => {
    let root = useRoot(handle, 'NavigationMenuList')
    let { mix, ...props } = handle.props

    return (
      <ul
        data-slot="navigation-menu-list"
        data-orientation={root.orientation}
        {...props}
        mix={[
          listStyles,
          mix,
          on('keydown', (event) => {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
            let list = event.currentTarget as HTMLElement
            let controls = listControls(list)
            let current = controls.indexOf(event.target as HTMLElement)
            if (current === -1) return
            let next = getNextIndex(
              event.key,
              current,
              controls.map((control) => control.matches(':disabled')),
              { orientation: root.orientation, dir: getDirection(list) },
            )
            if (next === undefined) return
            event.preventDefault()
            controls[next]?.focus()
          }),
        ]}
      />
    )
  }
}

const itemStyles = css({ position: 'relative' })

export interface NavigationMenuItemProps extends Props<'li'> {
  /** Names the item for a menu whose open item you control (defaults to a unique id). */
  value?: string
}

/** One entry of the list, a native `<li>`: a link, or a button with its panel. */
export function NavigationMenuItem(handle: Handle<NavigationMenuItemProps, ItemApi>) {
  let item: ItemApi = {
    value: handle.id,
    triggerId: `${handle.id}-trigger`,
    generatedTriggerId: `${handle.id}-trigger`,
    contentId: `${handle.id}-content`,
    trigger: null,
    content: null,
    triggerLabelledBy: undefined,
  }
  handle.context.set(item)

  return () => {
    useRoot(handle, 'NavigationMenuItem')
    let { value = handle.id, mix, ...props } = handle.props
    item.value = value

    return <li data-slot="navigation-menu-item" {...props} mix={[itemStyles, mix]} />
  }
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

// Buttons, the links styled like them, and the links in a panel share one
// rule, so a link that takes navigationMenuTriggerStyle() looks like a button
// wherever the two rules first render.
const controlStyles = css(
  mergeStyles(
    {
      boxSizing: 'border-box',
      display: 'inline-flex',
      alignItems: 'center',
      gap: space(1.5),
      border: 'none',
      borderRadius: keptRadius('md', 'var(--radius-lg)'),
      backgroundColor: 'transparent',
      color: 'inherit',
      font: 'inherit',
      fontSize: 'var(--text-sm)',
      lineHeight: 'var(--text-sm--line-height)',
      textDecoration: 'none',
      '& svg': { flexShrink: 0, width: '1rem', height: '1rem' },
      '&:hover, &:focus-visible': { backgroundColor: 'var(--muted)' },
      '&:is([data-slot="navigation-menu-trigger"], [data-trigger-style])': {
        justifyContent: 'center',
        width: 'max-content',
        minHeight: space(9),
        paddingInline: space(4),
        paddingBlock: space(2),
        fontWeight: 500,
      },
      '&[data-popup-open]': { backgroundColor: 'color-mix(in oklab, var(--muted) 50%, transparent)' },
      '&[data-popup-open]:hover': { backgroundColor: 'var(--muted)' },
      '&:disabled': { opacity: 0.5, pointerEvents: 'none' },
      '&[data-slot="navigation-menu-link"]:not([data-trigger-style])': { display: 'flex', padding: space(2) },
      ':where([data-slot="navigation-menu-content"]) &': { borderRadius: keptRadius('sm', 'var(--radius-md)') },
      '&[data-active]': { backgroundColor: 'color-mix(in oklab, var(--muted) 50%, transparent)' },
      '&[data-active]:is(:hover, :focus-visible)': { backgroundColor: 'var(--muted)' },
      // Forced colors drop the background, so a line marks the current page and an open panel's button.
      '@media (forced-colors: active)': {
        '&:is([data-active], [data-popup-open])': { textDecoration: 'underline', textUnderlineOffset: '0.25em' },
      },
    },
    transition('background-color'),
  ),
)

/** Makes a link look like the list's buttons, such as a link beside them: `mix={navigationMenuTriggerStyle()}`. */
export function navigationMenuTriggerStyle(): MixValue {
  return [controlStyles, attrs({ 'data-trigger-style': '' })]
}

const chevronStyles = css(
  mergeStyles(
    {
      display: 'inline-flex',
      position: 'relative',
      top: '1px',
      marginInlineStart: space(-0.5),
      '& svg': { width: '0.75rem', height: '0.75rem' },
      ':where([data-popup-open]) > &': { transform: 'rotate(180deg)' },
    },
    transition('transform'),
  ),
)

/**
 * A native button that opens and closes its item's panel, with a chevron that
 * turns while it's open. Until the browser runs it, it opens the panel natively.
 */
export function NavigationMenuTrigger(handle: Handle<Props<'button'>>) {
  // Whether the button was disabled when the pointer arrived, such as by a disabled fieldset around it.
  let disabledOnArrival = false

  return () => {
    let root = useRoot(handle, 'NavigationMenuTrigger')
    let item = useItem(handle, 'NavigationMenuTrigger')
    let { id, type = 'button', disabled, children, mix, ...props } = handle.props
    let open = root.value === item.value
    item.triggerId = nonblank(id) ?? item.generatedTriggerId
    item.triggerLabelledBy = props['aria-labelledby']

    return (
      <button
        data-slot="navigation-menu-trigger"
        {...props}
        id={item.triggerId}
        type={type}
        disabled={disabled}
        data-value={item.value}
        aria-controls={item.contentId}
        // Until it runs, the browser reports the state of a popovertarget button itself.
        aria-expanded={root.running ? (open ? 'true' : 'false') : undefined}
        data-popup-open={open ? '' : undefined}
        popovertarget={root.running || disabled ? undefined : item.contentId}
        mix={[
          controlStyles,
          mix,
          ref((node, signal) => {
            item.trigger = node
            signal.addEventListener('abort', () => {
              if (item.trigger !== node) return
              item.trigger = null
              queueMicrotask(() => {
                if (!item.trigger && root.value === item.value) root.setValue(null, 'trigger-removed')
              })
            })
          }),
          on('click', (event) => {
            if (event.defaultPrevented) return
            // A click on a panel the pointer opened keeps it open.
            if (open && root.openedBy === 'hover') {
              root.keepOpen()
              return
            }
            root.setValue(open ? null : item.value, 'trigger-press', event)
          }),
          on('keydown', (event) => {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
            let inward =
              root.orientation === 'vertical'
                ? getDirection(event.currentTarget as Element) === 'rtl'
                  ? 'ArrowLeft'
                  : 'ArrowRight'
                : 'ArrowDown'
            if (event.key !== inward) return
            event.preventDefault()
            if (!open) root.setValue(item.value, 'list-navigation', event)
            // Once the panel shows, its first link takes focus.
            requestAnimationFrame(() => {
              if (item.content?.matches(':popover-open')) getTabbableElements(item.content)[0]?.focus()
            })
          }),
          on('focusout', (event) => closeOnFocusOut(root, item, event)),
          // A disabled fieldset disables the button without a prop, so hover checks the button itself,
          // when the pointer arrives and again when the delay ends.
          on(
            'pointerenter',
            (event) => {
              disabledOnArrival = (event.currentTarget as HTMLButtonElement).matches(':disabled')
            },
            true,
          ),
          // A panel a press opened stays open wherever the pointer goes.
          disabled || (open && root.openedBy === 'press')
            ? undefined
            : hoverIntent({
                open,
                // Once a panel is open, the pointer opens the next at once.
                delay: () => (root.value !== null ? 0 : root.delay),
                closeDelay: root.closeDelay,
                openOnFocus: false,
                popup: () => item.content,
                onOpenChange: (next, reason, event) => {
                  // Rendering again tells the hover intent it stays closed, so the next arrival asks anew.
                  if (next && (disabledOnArrival || item.trigger?.matches(':disabled'))) return void handle.update()
                  if (next) root.setValue(item.value, 'trigger-hover', event)
                  else if (root.value === item.value) {
                    root.setValue(null, reason === 'focus-out' ? 'focus-out' : 'trigger-hover', event)
                  }
                },
              }),
        ]}
      >
        {children}
        <span aria-hidden="true" mix={chevronStyles}>
          <ChevronDownIcon />
        </span>
      </button>
    )
  }
}

/** Closes an item's panel once focus leaves both its button and its panel. */
function closeOnFocusOut(root: RootApi, item: ItemApi, event: FocusEvent) {
  // Without a next element, the window lost focus or a press elsewhere moved it: the layer decides.
  let next = event.relatedTarget
  if (root.value !== item.value || !(next instanceof Node)) return
  if (item.content?.contains(next) || item.trigger?.contains(next)) return
  root.setValue(null, 'focus-out', event)
}

// Shows the host in the top layer while open, and leaves it alone while
// `open` is null. The browser hides a closed popover. A surface the host
// shows on, `below`, enters the top layer first, so the host stays above it,
// also when the surface arrives while the host is open already. When the
// whole menu closes, `exits`, the panel finishes its exit first; a panel
// another one replaces goes at once.
const topLayer = createMixin<HTMLElement, [open: boolean | null, below: () => HTMLElement | null, exits: boolean]>(
  (handle) => {
    let exit = createPopupExit()
    handle.signal.addEventListener('abort', () => exit.cancel())

    return (open, below, exits) => {
      handle.queueTask((node) => {
        if (open === null || !node.isConnected) return
        let shown = node.matches(':popover-open')
        if (!open) {
          if (!shown) return void (exit.closing && exit.cancel())
          if (exits) return exit.close(node)
          exit.cancel()
          return node.hidePopover()
        }
        exit.cancel()
        let surface = below()
        let missing = Boolean(surface?.isConnected && !surface.matches(':popover-open'))
        if (shown && !missing) return
        if (missing) surface!.showPopover()
        if (shown) raise(node)
        else node.showPopover()
      })
      return handle.element
    }
  },
  { ssr: false },
)

/** Moves an open popover to the top of the top layer, with its focus and scroll kept. */
function raise(popover: HTMLElement) {
  let active = popover.ownerDocument.activeElement
  let focused = active instanceof HTMLElement && popover.contains(active) ? active : null
  let { scrollTop, scrollLeft } = popover
  popover.hidePopover()
  popover.showPopover()
  popover.scrollTop = scrollTop
  popover.scrollLeft = scrollLeft
  focused?.focus({ preventScroll: true })
}

const surfaceStyles = {
  // A border, not shadcn's ring, so forced colors keep the edge. Not every engine recolors it, so it's set there.
  border: '1px solid color-mix(in oklab, var(--foreground) 10%, transparent)',
  '@media (forced-colors: active)': { borderColor: 'CanvasText' },
  borderRadius: 'var(--radius-lg)',
  backgroundColor: 'var(--popover)',
  color: 'var(--popover-foreground)',
  boxShadow: 'var(--shadow-md)',
}

const contentStyles = css(
  mergeStyles(
    {
      boxSizing: 'border-box',
      maxWidth: 'var(--available-width, 100%)',
      maxHeight: 'var(--available-height, 100%)',
      overflow: 'auto',
      paddingBlock: space(2),
      paddingInlineStart: space(2),
      paddingInlineEnd: space(2.5),
      ...surfaceStyles,
      '@media (forced-colors: active)': {
        borderColor: 'CanvasText',
        '&[data-viewport]': { borderColor: 'transparent' },
      },
      overflowWrap: 'break-word',
      // On the shared surface, the panel draws none of its own; its border stays, unseen, so both
      // have one size.
      '&[data-viewport]': { borderColor: 'transparent', backgroundColor: 'transparent', boxShadow: 'none' },
      // Only while open: the browser hides a closed popover with display: none, which any display here would beat.
      '&:popover-open': { display: 'block' },
      // Fades in, and once it runs, out as the menu closes. A transform would move the box the positioning measures.
      '@starting-style': { opacity: 0 },
      '&[popover="manual"][data-closed]': { opacity: 0 },
    },
    transition('opacity'),
  ),
)

const idrefs = (value: string | undefined) => value?.trim().split(/\s+/).filter(Boolean) ?? []

/**
 * The elements the button's `aria-labelledby` names that exist in its
 * document or shadow root, in their order, or the button itself when none
 * does, so the name falls back to its `aria-label` or text, as the button's own does.
 */
function triggerLabels(item: ItemApi) {
  let tree = item.trigger?.getRootNode() as Document | ShadowRoot | undefined
  let found = idrefs(item.triggerLabelledBy).filter((id) => tree?.getElementById?.(id))
  return found.length > 0 ? found : [item.triggerId]
}

/**
 * The name of a panel in a portal: its button's, then `in` and the menu's,
 * such as Reports in Billing, or the button's alone in an unnamed menu. It
 * points at each element that names them, since a name never follows the
 * `aria-labelledby` of an element it points at. `connector` is the text of
 * the hidden part between them.
 */
function portalName(root: RootApi, item: ItemApi) {
  let menu = idrefs(root.name['aria-labelledby'])
  let label = root.name['aria-label']?.trim()
  let connector = menu.length > 0 ? 'in' : label ? `in ${label}` : null
  let connectorId = `${item.contentId}-name`
  let buttonLabels = triggerLabels(item)
  return {
    labelledBy: [...buttonLabels, ...(connector ? [connectorId] : []), ...menu].join(' '),
    buttonLabels: buttonLabels.join(' '),
    connector,
    connectorId,
  }
}

/**
 * An item's panel: a native popover below its button, with the item's links.
 * It stays in the document while closed, hidden, so its links are in the
 * server HTML for crawlers and the button's aria-controls always resolves.
 * `data-activation-direction` says from which side its button was reached
 * when another panel was open, for an animation that follows.
 */
export function NavigationMenuContent(handle: Handle<Omit<Props<'div'>, 'id'>>) {
  let observer: MutationObserver | null = null
  let watched: Node | null = null
  // The button's label references the name it rendered last points at.
  let rendered = ''

  /**
   * Renders again once the button's label references that exist change, as
   * they appear in or leave `tree`, its document or shadow root, until `null`.
   */
  function follow(item: ItemApi, tree: Node | null) {
    if (tree !== watched) {
      observer?.disconnect()
      watched = tree
      if (tree) {
        let view = tree.ownerDocument?.defaultView ?? (tree as Document).defaultView
        observer = view ? new view.MutationObserver(() => refresh(item)) : null
        observer?.observe(tree, { subtree: true, childList: true, attributes: true, attributeFilter: ['id'] })
      }
    }
    if (tree) refresh(item)
  }

  function refresh(item: ItemApi) {
    if (!handle.signal.aborted && triggerLabels(item).join(' ') !== rendered) void handle.update()
  }

  handle.signal.addEventListener('abort', () => observer?.disconnect())

  return () => {
    let root = useRoot(handle, 'NavigationMenuContent')
    let item = useItem(handle, 'NavigationMenuContent')
    let { mix, children, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, ...props } = handle.props
    let open = root.value === item.value
    let target = root.running && root.portals(item.content) ? portalTarget(item.trigger) : null
    // A blank name is no name, so the panel keeps the one it makes.
    let label = nonblank(ariaLabel)
    let labelledBy = nonblank(ariaLabelledBy)
    let name = target && !label && !labelledBy ? portalName(root, item) : null
    rendered = name ? name.buttonLabels : ''
    // While its open panel names itself after the button's label references, it follows them.
    let following = Boolean(open && name && idrefs(item.triggerLabelledBy).length > 0)
    handle.queueTask(() => follow(item, following ? (item.trigger?.getRootNode() ?? null) : null))

    return (
      <PopupPortal target={target} surface={() => item.content} tabOrder={open}>
        <div
          data-slot="navigation-menu-content"
          {...target?.inherited}
          // Out of the <nav>, its links stay in a landmark, as Base UI's Popup renders a nav, named after its button.
          {...(target ? { role: 'navigation' } : null)}
          {...props}
          aria-label={label}
          aria-labelledby={name ? name.labelledBy : labelledBy}
          id={item.contentId}
          popover={root.running ? 'manual' : 'auto'}
          data-open={open ? '' : undefined}
          data-closed={open ? undefined : ''}
          data-activation-direction={open ? root.direction : undefined}
          data-viewport={root.running && root.positioner ? '' : undefined}
          mix={[
            contentStyles,
            mix,
            ref((node, signal) => {
              item.content = node
              signal.addEventListener('abort', () => {
                if (item.content === node) item.content = null
              })
            }),
            topLayer(root.running ? open : null, () => root.positioner, root.value === null),
            anchorPosition({ open, anchor: () => item.trigger, ...root.placement }),
            dismissableLayer({
              open,
              trigger: () => item.trigger,
              onDismiss: ({ reason, event }) => {
                let content = item.content
                let hadFocus = Boolean(content?.contains(content.ownerDocument.activeElement))
                if (!root.setValue(null, reason === 'escape-key' ? 'escape-key' : 'outside-press', event)) return
                if (reason === 'escape-key' && hadFocus) item.trigger?.focus()
              },
            }),
            on('keydown', (event) => {
              if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
              let content = event.currentTarget as HTMLElement
              let links = getTabbableElements(content)
              let current = links.indexOf(event.target as HTMLElement)
              if (current === -1) return
              let next = getNextIndex(
                event.key,
                current,
                links.map(() => false),
                {
                  orientation: 'both',
                  loop: false,
                  dir: getDirection(content),
                },
              )
              if (next === undefined) return
              event.preventDefault()
              links[next]?.focus()
            }),
            on('focusout', (event) => closeOnFocusOut(root, item, event)),
          ]}
        >
          {name?.connector ? (
            <span id={name.connectorId} hidden>
              {name.connector}
            </span>
          ) : null}
          {children}
        </div>
      </PopupPortal>
    )
  }
}

const positionerStyles = css(
  mergeStyles(
    {
      boxSizing: 'border-box',
      width: 'var(--popup-width, auto)',
      height: 'var(--popup-height, auto)',
      maxWidth: 'var(--available-width, 100%)',
      margin: 0,
      padding: 0,
      border: 'none',
      backgroundColor: 'transparent',
      overflow: 'visible',
      // The panel above it takes every press; where the surface reaches past it while it resizes,
      // presses reach the page.
      pointerEvents: 'none',
      // Only while open: the browser hides a closed popover with display: none, which any display here would beat.
      '&:popover-open': { display: 'block' },
      '@starting-style': { opacity: 0 },
      // It fades out with the panel as the menu closes.
      '&:not([data-open])': { opacity: 0 },
      // Opening from closed takes the panel's size at once; only a switch between panels resizes.
      '&[data-instant]': { transitionProperty: 'opacity' },
    },
    transition('opacity', 'width', 'height'),
  ),
)

const popupStyles = css({
  boxSizing: 'border-box',
  width: '100%',
  height: '100%',
  ...surfaceStyles,
})

/**
 * Clips `panel` to the box of `surface` while the surface resizes to it, as
 * Base UI's viewport clips the incoming panel, so no part of the panel shows
 * past the surface's edges. It follows the surface's own width and height
 * transition, so with reduced motion nothing runs.
 */
function clipToSurface(panel: HTMLElement, surface: HTMLElement): Animation | null {
  let edge = surface.getBoundingClientRect()
  let resize = surface
    .getAnimations()
    .find(
      (animation) =>
        'transitionProperty' in animation &&
        ['width', 'height'].includes((animation as CSSTransition).transitionProperty) &&
        animation.playState === 'running',
    )
  let timing = resize?.effect?.getComputedTiming()
  // The share of the resize still to come, so the clip starts where the surface started.
  let rest = 1 - (timing?.progress ?? 1)
  if (!resize?.effect || !timing || rest <= 0) return null
  let box = panel.getBoundingClientRect()
  let inset = [edge.top - box.top, box.right - edge.right, box.bottom - edge.bottom, edge.left - box.left]
    .map((past) => `${Math.max(0, past / rest)}px`)
    .join(' ')
  let clip = panel.animate([{ clipPath: `inset(${inset})` }, { clipPath: 'inset(0px)' }], {
    duration: timing.duration,
    easing: resize.effect.getTiming().easing,
  })
  clip.currentTime = resize.currentTime
  return clip
}

/**
 * The surface the open panel shows on, which every panel of the menu shares.
 * It sits below the open panel's button, takes the panel's size, and resizes
 * and moves as another panel opens. NavigationMenu renders one after its
 * children; with `viewport={false}`, place your own inside it, or none, and
 * each panel draws its own surface. It's decoration only: hidden from
 * assistive technology, it takes no presses, and without JavaScript it never
 * shows.
 */
export function NavigationMenuPositioner(handle: Handle<Omit<Props<'div'>, 'popover' | 'children'>>) {
  let element: HTMLElement | null = null
  let panel: HTMLElement | null = null
  let observer: ResizeObserver | null = null
  // Whether the next size applies at once: the first panel after the surface was closed.
  let instant = true
  // The open panel's clip while the surface resizes to it.
  let clip: Animation | null = null
  // Its fade as the menu closes.
  let exit = createPopupExit()

  function size() {
    if (!element || !panel || panel.offsetWidth === 0) return
    element.style.setProperty('--popup-width', `${panel.offsetWidth}px`)
    element.style.setProperty('--popup-height', `${panel.offsetHeight}px`)
    if (!instant) {
      let [surface, shown] = [element, panel]
      // On the next frame, before it paints: the surface has moved to its new button by then.
      requestAnimationFrame(() => {
        if (panel !== shown || !shown.matches(':popover-open')) return
        clip?.cancel()
        clip = clipToSurface(shown, surface)
      })
      return
    }
    instant = false
    let positioner = element
    // Once the browser has drawn the first size, later sizes resize.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!instant) positioner.removeAttribute('data-instant')
      }),
    )
  }

  /** Follows the size of the open panel, or stops with `null`. */
  function follow(next: HTMLElement | null) {
    if (next === panel) return
    observer?.disconnect()
    clip?.cancel()
    clip = null
    panel = next
    if (!element || !next) return
    observer ??= new ResizeObserver(size)
    observer.observe(next)
    size()
  }

  handle.signal.addEventListener('abort', () => {
    observer?.disconnect()
    clip?.cancel()
    exit.cancel()
  })

  return () => {
    let root = useRoot(handle, 'NavigationMenuPositioner')
    let open = root.value !== null
    let trigger = () =>
      open && root.element
        ? root.element.querySelector<HTMLElement>(
            `[data-slot="navigation-menu-trigger"][data-value="${CSS.escape(root.value!)}"]`,
          )
        : null
    handle.queueTask(() => {
      let button = trigger()
      let controls = button?.getAttribute('aria-controls')
      follow(controls ? button!.ownerDocument.getElementById(controls) : null)
      // The open panel shows it; it fades out with the panel once every panel closes, and takes the next
      // one's size at once.
      if (!element) return
      if (open) return exit.cancel()
      if (!instant) {
        instant = true
        element.setAttribute('data-instant', '')
      }
      if (element.matches(':popover-open')) exit.close(element)
    })
    let { mix, ...props } = handle.props

    return (
      <div
        data-slot="navigation-menu-positioner"
        aria-hidden="true"
        data-open={open ? '' : undefined}
        data-activation-direction={open ? root.direction : undefined}
        {...props}
        popover="manual"
        mix={[
          positionerStyles,
          mix,
          ref((node, signal) => {
            element = node
            if (instant) node.setAttribute('data-instant', '')
            root.attachPositioner(node, signal)
          }),
          anchorPosition({ open, anchor: trigger, ...root.placement }),
        ]}
      >
        <div data-slot="navigation-menu-popup" mix={popupStyles} />
      </div>
    )
  }
}

export interface NavigationMenuLinkProps extends Omit<Props<'a'>, 'href' | 'role'> {
  /** Where the link goes. */
  href?: string
  /** Marks the link of the page you're on: `aria-current="page"` and `data-active`. */
  active?: boolean
  /** Whether following the link closes the open panel (defaults to `false`). */
  closeOnClick?: boolean
}

/** A native link, in the list or in a panel. `active` marks the current page for assistive technology too. */
export function NavigationMenuLink(handle: Handle<NavigationMenuLinkProps>) {
  return () => {
    let root = useRoot(handle, 'NavigationMenuLink')
    let { active = false, closeOnClick = false, mix, ...props } = handle.props

    return (
      <a
        data-slot="navigation-menu-link"
        aria-current={active ? 'page' : undefined}
        data-active={active ? '' : undefined}
        {...props}
        mix={[
          controlStyles,
          mix,
          on('click', (event) => {
            if (!event.defaultPrevented && closeOnClick) root.setValue(null, 'link-press', event)
          }),
        ]}
      />
    )
  }
}

const indicatorStyles = css({
  position: 'absolute',
  top: 'var(--indicator-top, 100%)',
  zIndex: 1,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-end',
  height: space(1.5),
  overflow: 'hidden',
  pointerEvents: 'none',
  insetInlineStart: 'var(--indicator-start, 0)',
  width: 'var(--indicator-width, 100%)',
  '&:not([data-open])': { visibility: 'hidden' },
  '& > span': {
    position: 'relative',
    top: '60%',
    width: space(2),
    height: space(2),
    rotate: '45deg',
    borderStartStartRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--border)',
    boxShadow: 'var(--shadow-md)',
  },
  '@media (forced-colors: active)': { '& > span': { backgroundColor: 'CanvasText' } },
})

/**
 * A small arrow below the open panel's button. Inside an item, it shows while
 * that item's panel is open; beside the list, in the root, it follows
 * whichever button has its panel open. The list holds only items, so it
 * never goes in the list itself.
 */
export function NavigationMenuIndicator(handle: Handle<Props<'div'>>) {
  let element: HTMLElement | null = null
  let observer: ResizeObserver | null = null
  let watched: Element[] = []

  /** Places it again whenever one of `targets` changes size, such as when the list wraps, until `[]`. */
  function watch(targets: Element[]) {
    if (targets.length === watched.length && targets.every((target, index) => target === watched[index])) return
    observer?.disconnect()
    watched = targets
    if (targets.length === 0) return
    observer ??= new ResizeObserver(place)
    for (let target of targets) observer.observe(target)
  }

  // Under the open button, measured against the box the indicator sits in.
  function place() {
    let root = handle.context.get(NavigationMenu) as RootApi | undefined
    if (!element || !root?.element || root.value === null) return watch([])
    let trigger = root.element.querySelector<HTMLElement>(
      `[data-slot="navigation-menu-trigger"][data-value="${CSS.escape(root.value)}"]`,
    )
    let parent = element.offsetParent as HTMLElement | null
    if (!trigger || !parent) return watch([])
    watch([trigger, parent, root.element])
    let box = trigger.getBoundingClientRect()
    let frame = parent.getBoundingClientRect()
    // Measured from the inside of the parent's border, as absolute positioning counts.
    let start =
      getDirection(element) === 'rtl'
        ? frame.right - box.right - (parent.offsetWidth - parent.clientWidth - parent.clientLeft)
        : box.left - frame.left - parent.clientLeft
    element.style.setProperty('--indicator-start', `${start}px`)
    element.style.setProperty('--indicator-top', `${box.bottom - frame.top - parent.clientTop}px`)
    element.style.setProperty('--indicator-width', `${box.width}px`)
  }

  handle.signal.addEventListener('abort', () => watch([]))

  return () => {
    let root = useRoot(handle, 'NavigationMenuIndicator')
    let item = handle.context.get(NavigationMenuItem) as ItemApi | undefined
    let open = item ? root.value === item.value : root.value !== null
    if (!item) handle.queueTask(() => (open ? place() : watch([])))
    let { mix, ...props } = handle.props

    return (
      <div
        data-slot="navigation-menu-indicator"
        aria-hidden="true"
        data-open={open ? '' : undefined}
        {...props}
        mix={[
          indicatorStyles,
          mix,
          ref((node, signal) => {
            element = node
            // The window's size moves the list without resizing what it watches, such as a centered list.
            node.ownerDocument.defaultView?.addEventListener('resize', place, { signal })
          }),
        ]}
      >
        <span />
      </div>
    )
  }
}
