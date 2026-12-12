// RemixCN Tooltip: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn), Base UI (MIT, Copyright (c) 2019 Material-UI SAS) and Remix (MIT, Copyright (c) 2025 Shopify Inc.).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { attrs, createMixin, css, Fragment, ref } from 'remix/component'
import type { Handle, MixinDescriptor, Props, RemixElement, RemixNode } from 'remix/component'

import { anchorPosition } from '#remixcn/lib/anchor-position.ts'
import type { Align, AnchorTarget, Rect, Side, VirtualAnchor } from '#remixcn/lib/anchor-position.ts'
import { hoverIntent } from '#remixcn/lib/hover-intent.ts'
import type { HoverIntent } from '#remixcn/lib/hover-intent.ts'
import { dismissableLayer } from '#remixcn/lib/layer.ts'
import { PopupPortal, portalTarget } from '#remixcn/lib/portal.tsx'
import { mergeStyles, transition } from '#remixcn/lib/styles.ts'
import { createPopupExit, topLayer } from '#remixcn/lib/top-layer.ts'
import type { PopupExit, PopupExitDecision } from '#remixcn/lib/top-layer.ts'

// A tooltip describes its trigger: the trigger's aria-describedby points at
// the content, which stays in the document while hidden, so the description
// works before any script runs and while the tooltip is closed. Hover and
// keyboard focus open it, Escape and a press elsewhere close it, and touch
// never opens it. Once dismissed, it stays closed until the pointer leaves the
// trigger and comes back, or focus leaves and returns, as Remix UI's does. The
// content is a native manual popover, so it shows in the top layer, above
// everything and outside any box that clips its overflow.
//
// The parts run in the browser inside your client entry, like Button, so they
// take your mixins. On the server and until they run, the tooltip renders
// closed, in place, so its text describes the trigger before any script runs.
// Once they run, in Remix 3.4.0 and later, the content moves into a portal at
// the end of the page, as Base UI's does, or of the dialog or popover around
// the trigger: see portal.tsx.
//
// With `trackCursorAxis`, a tooltip that hover opened follows the pointer on
// the chosen axes. Its anchor then measures the trigger on the other axes
// each time it's placed, so it still moves with the trigger as the page
// scrolls, and placement still flips and shifts it into the room there is.

export type TooltipOpenChangeReason =
  | 'trigger-hover'
  | 'trigger-focus'
  | 'trigger-press'
  | 'focus-out'
  | 'escape-key'
  | 'outside-press'
  | 'parent-dismissed'
  | 'trigger-removed'
  | 'none'

/** Which axes a tooltip follows the pointer on: none, the horizontal one, the vertical one, or both. */
export type TooltipTrackCursorAxis = 'none' | 'x' | 'y' | 'both'

export const tooltipOpenChangeType = 'remixcn:tooltip-open-change' as const

/**
 * Dispatched on the tooltip's content before it opens or closes. It doesn't
 * bubble, so a listener on the content hears only its own tooltip. `open` is
 * the next state and `reason` says what asked for it. Cancel it with
 * `preventDefault()` to keep the current state. It takes the place of Base
 * UI's `onOpenChange`.
 */
export class TooltipOpenChangeEvent extends Event {
  readonly open: boolean
  readonly reason: TooltipOpenChangeReason
  /** The event that asked for the change, if any. */
  readonly cause: Event | undefined

  constructor(open: boolean, reason: TooltipOpenChangeReason, cause?: Event) {
    super(tooltipOpenChangeType, { cancelable: true })
    this.open = open
    this.reason = reason
    this.cause = cause
  }
}

declare global {
  interface HTMLElementEventMap {
    [tooltipOpenChangeType]: TooltipOpenChangeEvent
  }
}

interface TooltipGroup {
  delay: number
  closeDelay: number
  timeout: number
  /** The tooltip of the group that is open now. */
  current: TooltipApi | null
  /** When the last one closed, from performance.now(). */
  closedAt: number
  /** The tooltip of the group that closed last, whose exit may still play. */
  closing: TooltipApi | null
}

interface TooltipApi {
  open: boolean
  running: boolean
  disabled: boolean
  hoverable: boolean
  trackCursorAxis: TooltipTrackCursorAxis
  /** Where the pointer was last seen on the axes it follows, until the tooltip closes or the axes change. */
  cursor: Point | null
  /** The anchor that follows the pointer while hover keeps the tooltip open, or null to point at the trigger. */
  cursorAnchor: VirtualAnchor | null
  contentId: string
  group: TooltipGroup
  trigger: HTMLElement | null
  content: HTMLElement | null
  /** Its closes, which the next tooltip of its group ends at once, so two never show together. */
  exit: PopupExit
  /** How a close goes, decided as it starts: at once when another tooltip of its group took its place, else with its exit. */
  closeExit: PopupExitDecision
  /** Asks for the change, and says whether it took effect: false when it's the current state or its event was canceled. */
  setOpen(open: boolean, reason: TooltipOpenChangeReason, cause?: Event): boolean
  /** Closes it on Escape or a press elsewhere, and once that took effect, keeps the hover and focus on it now from reopening it. */
  dismiss(reason: TooltipOpenChangeReason, cause?: Event): void
  /** The trigger's hover and focus, while it runs. */
  intent: HoverIntent | null
  connectIntent(intent: HoverIntent, signal: AbortSignal): void
  attachTrigger(element: HTMLElement, signal: AbortSignal): void
  attachContent(element: HTMLElement, signal: AbortSignal): void
  /** Takes the id the content renders, for content the root's render can't see. */
  adoptContentId(id: string): void
}

interface Point {
  x: number
  y: number
}

/** The box a tooltip points at: the pointer on the axes it follows, the trigger's box on the others. */
function cursorRect(trigger: Rect, cursor: Point | null, axis: Exclude<TooltipTrackCursorAxis, 'none'>): Rect {
  if (!cursor) return trigger
  let followX = axis !== 'y'
  let followY = axis !== 'x'
  return {
    x: followX ? cursor.x : trigger.x,
    y: followY ? cursor.y : trigger.y,
    width: followX ? 0 : trigger.width,
    height: followY ? 0 : trigger.height,
  }
}

/**
 * An anchor at the pointer on `axis`, measured anew each time it's placed.
 * While placed, every move of a mouse or pen outside the tooltip moves it.
 */
function createCursorAnchor(
  api: TooltipApi,
  trigger: HTMLElement,
  axis: Exclude<TooltipTrackCursorAxis, 'none'>,
): VirtualAnchor {
  return {
    contextElement: trigger,
    getBoundingClientRect: () => cursorRect(trigger.getBoundingClientRect(), api.cursor, axis),
    watch(update, signal) {
      trigger.ownerDocument.addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerType === 'touch') return
          if (event.target instanceof Node && api.content?.contains(event.target)) return
          api.cursor = { x: event.clientX, y: event.clientY }
          update()
        },
        { capture: true, passive: true, signal },
      )
    },
  }
}

function createGroup(): TooltipGroup {
  return { delay: 0, closeDelay: 0, timeout: 400, current: null, closedAt: -Infinity, closing: null }
}

// Tooltips outside a provider share one group with the provider's defaults.
const defaultGroup = createGroup()

/** Whether a tooltip of the group is open, or just closed, so the next one may open at once. */
function isWarm(group: TooltipGroup, api: TooltipApi) {
  return isReplaced(group, api) || performance.now() - group.closedAt < group.timeout
}

/** Whether another tooltip of the group is open now, so this one goes without its exit, as Base UI's delay group switches. */
function isReplaced(group: TooltipGroup, api: TooltipApi) {
  return group.current !== null && group.current !== api
}

function isElement(node: unknown): node is RemixElement {
  return typeof node === 'object' && node !== null && '$rmx' in node
}

/** The props of the first `type` element among `node`, through host elements and fragments but not other components. */
function findProps<P>(node: unknown, type: unknown): P | undefined {
  if (Array.isArray(node)) {
    for (let child of node) {
      let found = findProps<P>(child, type)
      if (found) return found
    }
    return undefined
  }
  if (!isElement(node)) return undefined
  if (node.type === type) return node.props as P
  if (typeof node.type === 'string' || node.type === Fragment) return findProps<P>(node.props.children, type)
  return undefined
}

function useTooltip(handle: { context: { get(type: unknown): unknown } }, part: string) {
  let api = handle.context.get(Tooltip) as TooltipApi | undefined
  if (!api) throw new Error(`${part} must be inside a Tooltip`)
  return api
}

export interface TooltipProviderProps {
  /** Milliseconds before a tooltip opens on hover (defaults to `0`, as shadcn's provider sets it). */
  delay?: number
  /** Milliseconds before a tooltip closes once the pointer has left (defaults to `0`). */
  closeDelay?: number
  /** The next tooltip opens at once if the last one closed less than this many milliseconds ago (defaults to `400`). */
  timeout?: number
  children?: RemixNode
}

/**
 * Shares the delays of the tooltips inside it, and opens the next one at once
 * while one is open or just closed. Tooltips outside a provider share one
 * group with the same defaults. Put it inside your client entry: context
 * doesn't cross from the server page into a client entry.
 */
export function TooltipProvider(handle: Handle<TooltipProviderProps, TooltipGroup>) {
  let group = createGroup()
  handle.context.set(group)

  return () => {
    let { delay = 0, closeDelay = 0, timeout = 400, children } = handle.props
    Object.assign(group, { delay, closeDelay, timeout })
    return children
  }
}

export interface TooltipProps {
  /** Whether the tooltip is open, for a tooltip you control. Update it from `TooltipOpenChangeEvent`. */
  open?: boolean
  /** Whether the tooltip starts open. */
  defaultOpen?: boolean
  /** Whether hover and focus leave it closed. A disabled tooltip closes. */
  disabled?: boolean
  /** Whether it closes as the pointer leaves the trigger, instead of staying open while the pointer is on it. */
  disableHoverablePopup?: boolean
  /**
   * Which axes it follows the pointer on once hover opened it (defaults to
   * `'none'`). On the other axes, and when keyboard focus opened it, it points
   * at the trigger. With `'both'`, the pointer passes through the tooltip, so
   * it closes as the pointer leaves the trigger.
   */
  trackCursorAxis?: TooltipTrackCursorAxis
  children?: RemixNode
}

/** Groups a tooltip's trigger and content and holds whether it's open. It renders no element. */
export function Tooltip(handle: Handle<TooltipProps, TooltipApi>) {
  let uncontrolledOpen = handle.props.defaultOpen ?? false
  let renderedOpen = false
  let foundId: string | undefined
  // Whether hover asked for the current opening, so the tooltip may follow the pointer.
  let openedByPointer = false
  let cursorAxis: TooltipTrackCursorAxis = 'none'

  let api: TooltipApi = {
    open: false,
    running: false,
    disabled: false,
    hoverable: true,
    trackCursorAxis: 'none',
    cursor: null,
    cursorAnchor: null,
    contentId: `${handle.id}-content`,
    group: defaultGroup,
    trigger: null,
    content: null,
    exit: createPopupExit(),
    closeExit: () => (isReplaced(api.group, api) ? false : api.exit),
    intent: null,
    setOpen(open, reason, cause) {
      if (handle.signal.aborted || (open && (!api.running || api.disabled))) return false
      if (open === (handle.props.open ?? uncontrolledOpen)) return false
      let event = new TooltipOpenChangeEvent(open, reason, cause)
      api.content?.dispatchEvent(event)
      if (event.defaultPrevented) return false
      openedByPointer = open && reason === 'trigger-hover'
      if (handle.props.open === undefined) uncontrolledOpen = open
      void handle.update()
      return true
    },
    dismiss(reason, cause) {
      // An owner that declines keeps it open, and the hover and focus on it still count.
      if (api.setOpen(false, reason, cause)) api.intent?.dismiss()
    },
    connectIntent(intent, signal) {
      api.intent = intent
      signal.addEventListener('abort', () => {
        if (api.intent === intent) api.intent = null
      })
    },
    attachTrigger(element, signal) {
      api.trigger = element
      let record = (event: PointerEvent) => {
        if (event.pointerType !== 'touch' && api.trackCursorAxis !== 'none') {
          api.cursor = { x: event.clientX, y: event.clientY }
        }
      }
      element.addEventListener('pointerenter', record, { signal })
      element.addEventListener('pointermove', record, { passive: true, signal })
      signal.addEventListener('abort', () => {
        if (api.trigger !== element) return
        api.trigger = null
        // A keyed trigger that is replaced comes back before this runs; one that is gone closes the tooltip.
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
    adoptContentId(id) {
      if (foundId === id || handle.signal.aborted) return
      foundId = id
      void handle.update()
    },
  }
  handle.context.set(api)

  handle.signal.addEventListener('abort', () => {
    if (api.group.current === api) api.group.current = null
    if (api.group.closing === api) api.group.closing = null
  })

  function syncGroup(open: boolean) {
    let { group } = api
    if (open) {
      // The one before it goes at once, also while it still fades out, as Base UI's delay group switches.
      if (group.current && group.current !== api) group.current.setOpen(false, 'none')
      if (group.closing && group.closing !== api) group.closing.exit.finish()
      group.closing = null
      group.current = api
    } else if (group.current === api) {
      group.current = null
      group.closing = api
      group.closedAt = performance.now()
    }
  }

  /** Keeps the anchor that follows the pointer while hover keeps it open, and forgets the pointer once it closes or the axes change. */
  function syncCursor(closed: boolean) {
    let axis = api.trackCursorAxis
    if (closed) openedByPointer = false
    if (closed || axis !== cursorAxis) api.cursor = null
    let follows = api.open && openedByPointer && axis !== 'none' && api.trigger !== null
    if (!follows) api.cursorAnchor = null
    else if (!api.cursorAnchor || axis !== cursorAxis || api.cursorAnchor.contextElement !== api.trigger) {
      api.cursorAnchor = createCursorAnchor(api, api.trigger!, axis as Exclude<TooltipTrackCursorAxis, 'none'>)
    }
    cursorAxis = axis
  }

  return () => {
    let { open, disabled = false, disableHoverablePopup = false, trackCursorAxis = 'none', children } = handle.props
    // Tasks run only in the browser, after the first commit. Until then the tooltip renders closed.
    if (!api.running) {
      handle.queueTask(() => {
        api.running = true
        // Its content moves into a portal now, and one that starts open opens.
        void handle.update()
      })
    }

    api.group = (handle.context.get(TooltipProvider) as TooltipGroup | undefined) ?? defaultGroup
    api.disabled = disabled
    api.trackCursorAxis = trackCursorAxis
    // With both axes, the tooltip sits under the pointer, which passes through it.
    api.hoverable = !disableHoverablePopup && trackCursorAxis !== 'both'
    api.contentId = findProps<{ id?: string }>(children, TooltipContent)?.id ?? foundId ?? `${handle.id}-content`
    api.open = api.running && !disabled && (open ?? uncontrolledOpen)
    let closed = renderedOpen && !api.open
    if (api.open !== renderedOpen) {
      renderedOpen = api.open
      let opened = api.open
      handle.queueTask(() => syncGroup(opened))
    }
    syncCursor(closed)

    return children
  }
}

export interface TooltipTriggerOptions {
  /** Milliseconds before the tooltip opens on hover (defaults to the provider's `delay`). Keyboard focus opens it at once. */
  delay?: number
  /** Milliseconds before it closes once the pointer has left (defaults to the provider's `closeDelay`). */
  closeDelay?: number
  /** Whether a click on the trigger closes the tooltip until the pointer or focus comes back (defaults to `true`). */
  closeOnClick?: boolean
  /**
   * Whether the trigger's aria-describedby points at the content (defaults
   * to `true`). Turn it off when the tooltip only shows the trigger's own
   * name, such as the label of a sidebar collapsed to icons, so screen
   * readers don't hear it twice.
   */
  describe?: boolean
}

const triggerMixin = createMixin<HTMLElement, [options: TooltipTriggerOptions]>((handle) => (options, props) => {
  let api = useTooltip(handle, 'tooltipTrigger()')
  let { delay, closeDelay, closeOnClick = true, describe = true } = options
  let describedBy = [props['aria-describedby'], describe ? api.contentId : undefined].filter(Boolean).join(' ')

  return (
    <handle.element
      aria-describedby={describedBy || undefined}
      data-popup-open={api.open ? '' : undefined}
      data-trigger-disabled={api.disabled ? '' : undefined}
      mix={[
        attrs({ 'data-slot': 'tooltip-trigger' }),
        ref((node, signal) => api.attachTrigger(node, signal)),
        hoverIntent({
          open: api.open,
          disabled: api.disabled,
          closeOnClick,
          delay: () => (isWarm(api.group, api) ? 0 : (delay ?? api.group.delay)),
          closeDelay: closeDelay ?? api.group.closeDelay,
          popup: () => (api.hoverable ? api.content : null),
          onOpenChange: (open, reason, event) => api.setOpen(open, reason, event),
          connect: (intent, signal) => api.connectIntent(intent, signal),
        }),
      ]}
    />
  )
})

/**
 * Makes any element the tooltip's trigger, such as a link or a Button that
 * stays focusable while disabled: `<a href="/terms" mix={tooltipTrigger()}>`.
 * It points the element's aria-describedby at the content, keeping yours, and
 * opens the tooltip on hover and keyboard focus. Use a focusable element.
 */
export function tooltipTrigger(
  options: TooltipTriggerOptions = {},
): MixinDescriptor<HTMLElement, [options: TooltipTriggerOptions]> {
  return triggerMixin(options)
}

export interface TooltipTriggerProps extends Props<'button'>, TooltipTriggerOptions {}

/** A native button that opens the tooltip on hover and keyboard focus. Give it `buttonVariants()` to look like a Button. */
export function TooltipTrigger(handle: Handle<TooltipTriggerProps>) {
  return () => {
    let { delay, closeDelay, closeOnClick, describe, type = 'button', mix, ...props } = handle.props

    return (
      <button
        data-slot="tooltip-trigger"
        {...props}
        type={type}
        mix={[mix, tooltipTrigger({ delay, closeDelay, closeOnClick, describe })]}
      />
    )
  }
}

export interface CollisionAvoidance {
  /** `'flip'` moves to the opposite side when the preferred one overflows (the default); `'none'` keeps it. */
  side?: 'flip' | 'none'
  /** `'shift'` slides along the edge to stay in view (the default); `'none'` keeps the alignment. */
  align?: 'shift' | 'none'
}

export interface TooltipContentProps extends Props<'div'> {
  /** The side of the trigger to show on (defaults to `'top'`). `'inline-start'` and `'inline-end'` follow the text direction. */
  side?: Side
  /** The gap to the trigger, in pixels (defaults to `4`). */
  sideOffset?: number
  /** How to align along that side (defaults to `'center'`). */
  align?: Align
  /** Shift away from the aligned edge, in pixels (defaults to `0`). */
  alignOffset?: number
  /** Space to keep from the edges of the viewport and `collisionBoundary`, in pixels (defaults to `5`). */
  collisionPadding?: number
  /** An element whose box also limits where the tooltip goes. */
  collisionBoundary?: Element | null
  /** How to stay in view: flip to the other side, shift along the edge, or neither. */
  collisionAvoidance?: CollisionAvoidance
  /** What to point at instead of the trigger: an element, a point, or a function that returns one when it opens. */
  anchor?: AnchorTarget | (() => AnchorTarget)
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

// A tooltip under the pointer lets it through, as Base UI's positioner does.
const passThrough = css({ pointerEvents: 'none' })

const contentStyles = css(
  mergeStyles(
    {
      boxSizing: 'border-box',
      width: 'fit-content',
      maxWidth: 'min(20rem, var(--available-width, 100%))',
      // A popover scrolls its overflow by default, which would clip the arrow.
      overflow: 'visible',
      paddingBlock: space(1.5),
      paddingInline: space(3),
      // A keyboard key at the end sits closer to the edge.
      '&:has([data-slot="kbd"])': { paddingInlineEnd: space(1.5) },
      border: 0,
      // An edge only in forced colors, where the background is gone. An outline,
      // so the arrow measures from the same edge as the anchor position.
      outline: '1px solid transparent',
      '@media (forced-colors: active)': { outlineColor: 'CanvasText' },
      borderRadius: 'var(--radius-md)',
      backgroundColor: 'var(--foreground)',
      color: 'var(--background)',
      fontSize: 'var(--text-xs)',
      lineHeight: 'var(--text-xs--line-height)',
      overflowWrap: 'break-word',
      // Only while open: the browser hides a closed popover with display: none, which any display here would beat.
      '&:popover-open': { display: 'inline-flex', alignItems: 'center', gap: space(1.5) },
      // Fades in and out. A transform would move the box the positioning measures.
      '@starting-style': { opacity: 0 },
      '&[data-closed]': { opacity: 0 },
    },
    transition('opacity'),
  ),
)

// Keeps the arrow's center 10px from the corners, and on the anchor's center.
const arrowAt = (axis: 'x' | 'y') => `clamp(0.625rem, var(--anchor-center-${axis}, 50%), calc(100% - 0.625rem))`

const arrowStyles = css({
  position: 'absolute',
  width: '0.625rem',
  height: '0.625rem',
  borderRadius: '2px',
  backgroundColor: 'inherit',
  transform: 'translate(-50%, -50%) rotate(45deg)',
  pointerEvents: 'none',
  ':where([data-side="top"]) > &': { top: 'calc(100% - 2px)', left: arrowAt('x') },
  ':where([data-side="bottom"]) > &': { top: '2px', left: arrowAt('x') },
  ':where([data-side="left"]) > &': { top: arrowAt('y'), left: 'calc(100% - 2px)' },
  ':where([data-side="right"]) > &': { top: arrowAt('y'), left: '2px' },
  ':where(:not([data-side])) > &': { display: 'none' },
  // Forced colors drop its background, and a border would cross the tooltip's own.
  '@media (forced-colors: active)': { display: 'none' },
})

/**
 * The tooltip, with its arrow. Keep it to text: a tooltip only describes its
 * trigger, and nothing in it can take focus. Use a Popover for links or
 * buttons. It stays in the document while closed, hidden, so its text
 * describes the trigger at all times.
 */
export function TooltipContent(handle: Handle<TooltipContentProps>) {
  return () => {
    let api = useTooltip(handle, 'TooltipContent')
    let {
      side = 'top',
      sideOffset = 4,
      align = 'center',
      alignOffset = 0,
      collisionPadding = 5,
      collisionBoundary = null,
      collisionAvoidance = {},
      anchor,
      id,
      children,
      mix,
      ...props
    } = handle.props
    let { open } = api
    let contentId = id ?? api.contentId
    // The root can't see content inside another component, so it learns the id from each render.
    if (contentId !== api.contentId) handle.queueTask(() => api.adoptContentId(contentId))
    let target = api.running ? portalTarget(api.trigger) : null

    return (
      <PopupPortal target={target}>
        <div
          role="tooltip"
          data-slot="tooltip-content"
          {...target?.inherited}
          {...props}
          id={contentId}
          popover="manual"
          data-open={open ? '' : undefined}
          data-closed={open ? undefined : ''}
          mix={[
            contentStyles,
            api.trackCursorAxis === 'both' ? passThrough : undefined,
            mix,
            ref((node, signal) => api.attachContent(node, signal)),
            topLayer({ open, exit: api.closeExit }),
            anchorPosition({
              open,
              anchor: anchor ?? (() => api.cursorAnchor ?? api.trigger),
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
              trigger: () => api.trigger,
              onDismiss: ({ reason, event }) => api.dismiss(reason === 'close-request' ? 'escape-key' : reason, event),
            }),
          ]}
        >
          {children}
          <span data-slot="tooltip-arrow" aria-hidden="true" mix={arrowStyles} />
        </div>
      </PopupPortal>
    )
  }
}
