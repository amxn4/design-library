// RemixCN Portal: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from Remix (MIT, Copyright (c) 2025 Shopify Inc.).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import * as component from 'remix/component'
import { Fragment, ref } from 'remix/component'
import type { Handle, RemixNode } from 'remix/component'

import { getTabbableElements } from '#remixcn/lib/focus-scope.ts'

// Mounts a popup's surface elsewhere in the same document with Remix's
// Portal, which keeps the surface in the rendering tree: it reads the context
// of the parts around it, such as its popup's root. Remix 3.4.0 brought
// Portal. Where remix/component has none, as in an app locked to an earlier
// release, the surface renders in place, as it does on the server, where
// Portal renders nothing.
//
// The destination is the document's body, or the closest native dialog,
// popover or form around the surface's owner, such as its trigger, or an
// element the app marks with data-portal-container: a modal dialog leaves a
// popup inside it interactive, a popup opened from another one stays inside
// it, so focus and presses in it count as inside its parent, the fields of a
// popup in a form, such as a date picker's, still submit and reset with it,
// and a region that handles the events of what it holds, such as a preview
// that keeps its links on the page, still gets them. The DOM around the
// destination decides events, focus order, inherited styles and form
// ownership. So the surface takes the text direction, theme and language its
// owner has where the destination wouldn't give them, and Tab moves between
// the surface and the page as if it sat where it's declared.

export interface PortalProps {
  /** The element to render into, in the same document. Defaults to the document's body. */
  container?: HTMLElement
  children?: RemixNode
}

type PortalComponent = (handle: Handle<PortalProps>) => () => RemixNode

/**
 * Remix's `Portal` from `remix/component`, or `undefined` where it has none,
 * as before Remix 3.4.0. Read from the module, so this file loads there too.
 */
export const RemixPortal = Reflect.get(component, 'Portal') as PortalComponent | undefined

/** The attributes the surface would inherit in place that its destination doesn't give it. */
export interface InheritedContext {
  dir?: 'ltr' | 'rtl'
  lang?: string
  'data-theme'?: string
}

export interface PortalTarget {
  container: HTMLElement
  /** Spread on the surface: what it keeps from where it's declared. */
  inherited: InheritedContext
}

/**
 * Where a surface `owner` opens goes: inside the closest native dialog, popover or form around it, or element marked
 * with `data-portal-container`, else the body.
 */
export function portalDestination(owner: Element): HTMLElement {
  return (
    owner.parentElement?.closest<HTMLElement>('dialog, [popover], form, [data-portal-container]') ??
    owner.ownerDocument.body
  )
}

function inheritedFrom(owner: Element, container: HTMLElement): InheritedContext {
  let inherited: InheritedContext = {}
  // Only what the destination doesn't share, so a theme or direction set on the whole page stays live.
  let lost = (attribute: string) => {
    let source = owner.closest(`[${attribute}]`)
    return source && !source.contains(container) ? (source.getAttribute(attribute) ?? undefined) : undefined
  }
  // The direction the owner shows, also when it comes from dir="auto".
  if (lost('dir') !== undefined) {
    inherited.dir = owner.ownerDocument.defaultView?.getComputedStyle(owner).direction === 'rtl' ? 'rtl' : 'ltr'
  }
  let lang = lost('lang')
  if (lang !== undefined) inherited.lang = lang
  let theme = lost('data-theme')
  if (theme !== undefined) inherited['data-theme'] = theme
  return inherited
}

/**
 * Where a surface goes, and what it keeps, once it renders through the
 * portal, or `null` to render it in place: in a Remix 3 release without
 * Portal, or without an owner in the document.
 */
export function portalTarget(owner: Element | null | undefined): PortalTarget | null {
  if (!RemixPortal || !owner?.isConnected) return null
  let container = portalDestination(owner)
  return { container, inherited: inheritedFrom(owner, container) }
}

// An option is disabled in its own right or by its group, also through a div that wraps it in the group.
const isDisabledOption = (option: HTMLOptionElement) => {
  let group = option.closest('optgroup, select')
  return option.disabled || (group instanceof HTMLOptGroupElement && group.disabled)
}

/**
 * The index of the option a dropdown starts on: its last option with a
 * `selected` attribute, or else the first enabled one, as the browser picks
 * it. Only a single select shown as a dropdown gets an implicit choice.
 */
function defaultIndex(select: HTMLSelectElement): number {
  let options = [...select.options]
  let explicit = options.findLastIndex((option) => option.defaultSelected)
  if (explicit !== -1) return explicit
  return options.findIndex((option) => !isDisabledOption(option))
}

function isDirty(field: Element) {
  if (field instanceof HTMLInputElement) {
    return field.type === 'checkbox' || field.type === 'radio'
      ? field.checked !== field.defaultChecked
      : field.value !== field.defaultValue
  }
  if (field instanceof HTMLTextAreaElement) return field.value !== field.defaultValue
  if (field instanceof HTMLSelectElement) {
    if (!field.multiple && field.size <= 1) return field.selectedIndex !== defaultIndex(field)
    return [...field.options].some((option) => option.selected !== option.defaultSelected)
  }
  return false
}

/**
 * Whether a surface the server rendered may move into a portal: it isn't
 * open, holds no focus and nothing in it changed. Moving mounts it anew, so a
 * surface used before the script ran stays where it is, with its state.
 */
export function isUntouched(surface: HTMLElement | null | undefined): boolean {
  if (!surface) return true
  if (surface.matches(':popover-open, [open]')) return false
  let active = surface.ownerDocument.activeElement
  if (active && surface.contains(active)) return false
  return ![...surface.querySelectorAll('input, textarea, select')].some(isDirty)
}

interface TabStop {
  anchor: HTMLElement
  surface(): HTMLElement | null
  enabled(): boolean
}

const tabStops = new WeakMap<Document, TabStop[]>()

const follows = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

/** Where Tab goes from the focused element, as if the surface sat at its anchor, or null for the browser's own move. */
function nextStop(stop: TabStop, active: Element, forward: boolean): HTMLElement | null {
  let surface = stop.surface()
  let { anchor } = stop
  if (!surface?.isConnected || !anchor.isConnected || !stop.enabled()) return null
  // Inside a modal dialog, the page around it is inert, so Tab moves among the dialog's stops only.
  let tabbable = getTabbableElements(anchor.closest('dialog:modal') ?? surface.ownerDocument.body)
  let inside = tabbable.filter((element) => surface.contains(element))
  let outside = tabbable.filter((element) => !surface.contains(element))

  if (surface.contains(active)) {
    // At its last stop, or on the surface itself without one, Tab leaves for the page after the anchor.
    let leaving = forward
      ? !inside.some((element) => element !== active && follows(active, element))
      : !inside.some((element) => element !== active && follows(element, active))
    if (!leaving) return null
    return forward
      ? (outside.find((element) => follows(anchor, element)) ?? null)
      : (outside.findLast((element) => follows(element, anchor)) ?? null)
  }

  // From the page, when the browser's next stop would pass the anchor.
  if (inside.length === 0) return null
  if (forward) {
    if (!follows(active, anchor)) return null
    let next = outside.find((element) => element !== active && follows(active, element))
    return next && follows(next, anchor) ? null : inside[0]!
  }
  if (!follows(anchor, active)) return null
  let previous = outside.findLast((element) => element !== active && follows(element, active))
  return previous && follows(anchor, previous) ? null : inside.at(-1)!
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  let document = event.currentTarget as Document
  let active = document.activeElement
  if (!active) return
  // The newest first, so a nested surface decides before the one around it.
  for (let stop of [...(tabStops.get(document) ?? [])].reverse()) {
    let target = nextStop(stop, active, !event.shiftKey)
    if (!target) continue
    event.preventDefault()
    target.focus()
    return
  }
}

function addTabStop(stop: TabStop, signal: AbortSignal) {
  let document = stop.anchor.ownerDocument
  let stops = tabStops.get(document)
  if (!stops) {
    stops = []
    tabStops.set(document, stops)
    document.addEventListener('keydown', onKeyDown)
  }
  stops.push(stop)
  signal.addEventListener('abort', () => {
    let current = tabStops.get(document)
    if (!current) return
    current.splice(current.indexOf(stop), 1)
    if (current.length > 0) return
    tabStops.delete(document)
    document.removeEventListener('keydown', onKeyDown)
  })
}

export interface PopupPortalProps {
  /** Where the surface goes, from `portalTarget()`, or `null` to render it in place. */
  target: PortalTarget | null
  /** The surface element, once it's in the document. */
  surface?: () => HTMLElement | null
  /**
   * Whether Tab moves between the surface and the page as if it sat where
   * it's declared, such as while a non-modal popover is open. Leave it off
   * for a surface that keeps focus itself or that nothing in can take focus.
   */
  tabOrder?: boolean
  children?: RemixNode
}

/**
 * Renders its children, a popup's surface, into `target` through Remix's
 * Portal, or in place without a target. A hidden anchor marks where it's
 * declared. Render it inside your client entry: Portal renders nothing on the
 * server, so a surface the server must render starts without a target.
 */
export function PopupPortal(handle: Handle<PopupPortalProps>) {
  return () => {
    let { target, surface, children } = handle.props
    if (!target || !RemixPortal) return children

    return (
      <Fragment>
        <span
          hidden
          data-slot="portal-anchor"
          mix={ref((anchor, signal) =>
            addTabStop(
              {
                anchor,
                surface: () => surface?.() ?? null,
                enabled: () => handle.props.tabOrder === true && handle.props.target !== null,
              },
              signal,
            ),
          )}
        />
        <RemixPortal container={target.container}>{children}</RemixPortal>
      </Fragment>
    )
  }
}
