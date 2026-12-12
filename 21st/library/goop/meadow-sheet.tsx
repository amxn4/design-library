'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Dialog as DialogPrimitive } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  use,
  useEffect,
  useRef,
  useState,
} from 'react';
import { CardGutter } from '@/lib/goop/meadow/card-gutter';
import { useScrimPress } from '@/lib/goop/meadow/scrim-press';
import { FLOATING_SURFACE } from '@/lib/goop/meadow/floating-surface';
import { cn } from '@/lib/goop/meadow/utils';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooterGroup,
  DialogHeaderActions,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/goop/meadow/dialog';

/**
 * What the root hands its parts: whether it is held still as a picture, whether it is open, the caller's own id for the
 * panel (so the trigger's `aria-controls` names it), and the root's own way to close it (`onOpenChange(false)`, as the
 * close button's), for the swipe.
 */
const Root = createContext<{
  still: boolean;
  open: boolean;
  id: string | undefined;
  name: (id: string | undefined) => void;
  close: () => void;
}>({ still: false, open: false, id: undefined, name: () => {}, close: () => {} });

/** Whether a finger may swipe the panel away by its header, from the panel to its header. */
const Swipe = createContext(false);

/** The close button's spoken name, from the panel to its header. */
const CloseLabel = createContext('Close');

/** A side panel: the window's height, 400 px wide, never more than eleven twelfths of the window. */
const SIDE = 'inset-y-0 w-100 max-w-11/12';

export const sheetVariants = cva(
  [
    'fixed z-50 flex flex-col overflow-hidden outline-none cursor-default',
    `bg-popover text-foreground font-sans text-base leading-4 font-normal ${FLOATING_SURFACE}`,
    'transition-opacity motion-enter starting:opacity-0',
  ].join(' '),
  {
    variants: {
      side: {
        end: `${SIDE} end-0 rounded-s-xl`,
        start: `${SIDE} start-0 rounded-e-xl`,
        // physical: `left` is the window's left side whatever the reading direction (`start` follows it)
        left: `${SIDE} left-0 rounded-r-xl`,
        // physical: `right` is the window's right side whatever the reading direction (`end` follows it)
        right: `${SIDE} right-0 rounded-l-xl`,
        top: 'inset-x-0 top-0 max-h-3/4 rounded-b-xl',
        bottom: 'inset-x-0 bottom-0 max-h-3/4 rounded-t-xl',
      },
    },
    defaultVariants: { side: 'end' },
  },
);

type SheetSide = NonNullable<VariantProps<typeof sheetVariants>['side']>;

/** A held picture's scrim: the dialog's scrim and its fade, taking no press. */
const HELD_SCRIM = 'fixed inset-0 z-50 bg-scrim pointer-events-none transition-opacity motion-enter starting:opacity-0';

/**
 * A frozen preview (`data-still` on the root), for static documentation pictures: the root is then not modal, and the
 * panel takes no focus and is never dismissed. An attribute JSX accepts but no exported type names, so your editor
 * never offers it.
 */
type Held = { 'data-still'?: boolean };

/** A held picture's handlers stop the primitive's own (focus, dismissal); written outside the render. */
const hold = (event: Event) => event.preventDefault();

const SWIPE = { slop: 8, reach: 1 / 3, flick: 0.5, window: 100 } as const;

/** The nearest element from `node` up to `top` (taken, when given, as the last one looked at) that `is` holds for. */
function nearest(node: Element | null, is: (element: Element) => boolean, top?: Element): Element | null {
  for (let at = node; at; at = at.parentElement) {
    if (is(at)) return at;
    if (at === top) return null;
  }
  return null;
}

/**
 * The header a swipe begins on: the sheet's own, or a top row of the caller's own, each marked by `useSheetDragArea`
 * while a finger may swipe the sheet.
 */
const isHeader = (element: Element) => element.hasAttribute('data-sheet-drag-area');

/** A swipe under way: the finger, where it pressed, the panel's axis and the way to its edge, and its recent places. */
type Drag = {
  pointer: number;
  x: number;
  y: number;
  axis: 'x' | 'y';
  toward: 1 | -1;
  size: number;
  moving: boolean;
  /** The distance toward the edge at each moment of the move (`at`, the event's time in ms). */
  trail: { at: number; by: number }[];
};

/**
 * The axis a side's panel leaves along, and the way to its edge on it (`start` and `end` follow the writing direction;
 * `left` and `right` do not).
 */
function leavesAlong(edge: SheetSide, panel: HTMLElement): Pick<Drag, 'axis' | 'toward'> {
  if (edge === 'bottom') return { axis: 'y', toward: 1 };
  if (edge === 'top') return { axis: 'y', toward: -1 };
  if (edge === 'left') return { axis: 'x', toward: -1 };
  if (edge === 'right') return { axis: 'x', toward: 1 };
  // The nearest `dir` decides; with none, the panel's computed direction.
  const named = nearest(panel, (element) => element.hasAttribute('dir'))?.getAttribute('dir');
  const backwards = named
    ? named === 'rtl'
    : panel.ownerDocument.defaultView?.getComputedStyle(panel).direction === 'rtl';
  const toEnd = backwards ? -1 : 1;
  return { axis: 'x', toward: edge === 'end' ? toEnd : toEnd === 1 ? -1 : 1 };
}

/**
 * The swipe on the panel: a finger or a pen (never a mouse) that presses on the header and moves toward the panel's
 * edge, let go far enough or fast enough (`SWIPE`), closes the root (`close`, its `onOpenChange(false)`), and the focus
 * goes back to the trigger as on any close. The panel never moves under the finger. A press that begins elsewhere (the
 * body that scrolls) is left alone. Off when `on` is false, and under reduced motion, as Trail's.
 */
function useSwipe(edge: SheetSide, on: boolean, close: () => void) {
  const drag = useRef<Drag | null>(null);
  /** The last press was a swipe, so the click it may end in is not a press on a button. */
  const swiped = useRef(false);

  const down = (event: ReactPointerEvent<HTMLDivElement>) => {
    swiped.current = false;
    if (!on || event.pointerType === 'mouse' || !event.isPrimary || drag.current) return;
    const panel = event.currentTarget;
    if (!nearest(event.target as Element, isHeader, panel)) return;
    if (panel.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const way = leavesAlong(edge, panel);
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      ...way,
      size: way.axis === 'x' ? panel.offsetWidth : panel.offsetHeight,
      moving: false,
      trail: [{ at: event.timeStamp, by: 0 }],
    };
  };

  /** How far the finger has gone toward the edge, and across the axis. */
  const reach = (current: Drag, event: ReactPointerEvent) => {
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    const [along, across] = current.axis === 'x' ? [dx, dy] : [dy, dx];
    return { by: along * current.toward, across, travelled: Math.hypot(dx, dy) };
  };

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    const { by, across, travelled } = reach(current, event);
    if (!current.moving) {
      if (travelled < SWIPE.slop) return;
      // Across the axis, or away from the edge: not a swipe.
      if (by <= 0 || Math.abs(across) > Math.abs(by)) {
        drag.current = null;
        return;
      }
      current.moving = true;
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      } catch {
        // the pointer has gone already; its own events still reach the panel through the header
      }
    }
    current.trail.push({ at: event.timeStamp, by: Math.max(0, by) });
    current.trail = current.trail.filter((point) => point.at >= event.timeStamp - SWIPE.window);
  };

  const up = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    drag.current = null;
    if (!current.moving) return;
    swiped.current = true;
    const by = Math.max(0, reach(current, event).by);
    // The speed over the move's last `window` ms; a finger that rested longer than that before letting go flicks nothing.
    const from = current.trail.find((point) => point.at >= event.timeStamp - SWIPE.window);
    const elapsed = from ? event.timeStamp - from.at : 0;
    const speed = from && elapsed > 0 ? (by - from.by) / elapsed : 0;
    if (by >= current.size * SWIPE.reach || speed >= SWIPE.flick) close();
  };

  const cancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  };

  /** A click a swipe ends in (a press that began on a header button) presses nothing; a key's click is never one. */
  const click = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!swiped.current) return;
    swiped.current = false;
    if (event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return on
    ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel, onClickCapture: click }
    : {};
}

/** A caller's handler, then the sheet's own swipe handler, on one event; neither given, none. */
function both<E>(caller: ((event: E) => void) | undefined, own: ((event: E) => void) | undefined) {
  if (!caller || !own) return caller ?? own;
  return (event: E) => {
    caller(event);
    own(event);
  };
}

/**
 * A panel that comes in along an edge of the window over the page, for a record's details, a form or filters; for a
 * centred task use Dialog.
 * The sheet's root: the theme's Dialog, always modal. `open` / `defaultOpen` / `onOpenChange` as the dialog's.
 */
export function Sheet({
  open,
  defaultOpen = false,
  onOpenChange,
  ...rest
}: Omit<ComponentProps<typeof Dialog>, 'modal'>) {
  const { 'data-still': still = false, ...props } = rest as typeof rest & Held;
  const [own, setOwn] = useState(defaultOpen);
  const [id, name] = useState<string>();
  const shown = open ?? own;
  const change = (next: boolean) => {
    // held by its caller, the sheet only says so: a stale state of its own would show if the caller let go of it
    if (open === undefined) setOwn(next);
    onOpenChange?.(next);
  };
  return (
    <Root value={{ still, open: shown, id, name, close: () => change(false) }}>
      <Dialog {...props} open={shown} onOpenChange={change} modal={!still} />
    </Root>
  );
}

/** The props `Sheet` takes, by name. */
export type SheetProps = ComponentProps<typeof Sheet>;

/**
 * Wraps the control that opens the sheet; put the theme's Button inside with asChild.
 * It writes no slot of its own, so the button keeps its own. While the sheet is open its `aria-controls` names the
 * panel: the primitive's id, or the caller's `id` on the panel.
 */
export function SheetTrigger(props: ComponentProps<typeof DialogTrigger>) {
  const { id, open } = use(Root);
  return <DialogTrigger {...(open && id !== undefined ? { 'aria-controls': id } : {})} {...props} />;
}

/** The props `SheetTrigger` takes, by name. */
export type SheetTriggerProps = ComponentProps<typeof SheetTrigger>;

/**
 * Wraps a control that closes the sheet, such as a Cancel button in the footer: put the theme's Button inside with
 * `asChild` (the header's close button is one already). The focus goes back to the trigger.
 */
export function SheetClose(props: ComponentProps<typeof DialogClose>) {
  return <DialogClose {...props} />;
}

/** The props `SheetClose` takes, by name. */
export type SheetCloseProps = ComponentProps<typeof SheetClose>;

export function SheetContent({
  className,
  children,
  container,
  side,
  closeLabel = 'Close',
  id,
  ref,
  onOpenAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  onInteractOutside,
  onFocusOutside,
  swipeable = true,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  ...props
}: Omit<ComponentProps<typeof DialogPrimitive.Content>, 'asChild' | 'forceMount'> &
  VariantProps<typeof sheetVariants> & {
    /** Where the layer is portalled; the end of `<body>` when left out. */
    container?: HTMLElement | null | undefined;
    /** The spoken name of the header's close button. */
    closeLabel?: string;
    /**
     * On a touch screen, swiping the header (or a row `useSheetDragArea` marks) toward the sheet's edge past a third of
     * the panel, or flicking it, closes the sheet (true, the default); the panel does not follow the finger. False keeps
     * it open until the close button, the scrim or Escape closes it.
     */
    swipeable?: boolean;
  }) {
  const { still, name, close } = use(Root);
  // The caller's id goes to the root's trigger; left out, nothing is handed on, and the primitive's own id stands.
  useEffect(() => {
    name(id);
    return () => name(undefined);
  }, [id, name]);
  const edge: SheetSide = side ?? 'end';
  const swipe = swipeable && !still;
  const swiping = useSwipe(edge, swipe, close);
  // A press on the scrim after a menu was open in the panel, which the primitive misses (lib/scrim-press.ts).
  const press = useScrimPress({ ref, close, onPointerDownOutside, onInteractOutside });
  // A portal keeps React's context: a sheet written straight in an outline Card holds its table on its own
  // inset, never the card's gutter (lib/card-gutter.ts).
  return (
    <CardGutter value={undefined}>
      <DialogPortal container={container}>
        {/* A held picture's root is not modal, and the primitive's scrim draws only for a modal one: its own stands in. */}
        {still ? (
          <div data-slot="sheet-overlay" aria-hidden="true" className={HELD_SCRIM} />
        ) : (
          <DialogOverlay {...press.scrim} />
        )}
        <DialogPrimitive.Content
          {...props}
          ref={press.attach}
          data-slot="sheet-content"
          data-side={edge}
          aria-modal={still ? undefined : 'true'}
          className={cn(sheetVariants({ side: edge }), className)}
          {...(id === undefined ? {} : { id })}
          onOpenAutoFocus={still ? hold : onOpenAutoFocus}
          onEscapeKeyDown={(still ? hold : onEscapeKeyDown) as NonNullable<typeof onEscapeKeyDown>}
          onPointerDownOutside={still ? hold : press.outside}
          onInteractOutside={onInteractOutside as NonNullable<typeof onInteractOutside>}
          onFocusOutside={(still ? hold : onFocusOutside) as NonNullable<typeof onFocusOutside>}
          onPointerDown={both(onPointerDown, swiping.onPointerDown)}
          onPointerMove={both(onPointerMove, swiping.onPointerMove)}
          onPointerUp={both(onPointerUp, swiping.onPointerUp)}
          onPointerCancel={both(onPointerCancel, swiping.onPointerCancel)}
          onClickCapture={both(onClickCapture, swiping.onClickCapture)}
        >
          <CloseLabel value={closeLabel}>
            <Swipe value={swipe}>{children}</Swipe>
          </CloseLabel>
        </DialogPrimitive.Content>
      </DialogPortal>
    </CardGutter>
  );
}

/** The props `SheetContent` takes, by name. */
export type SheetContentProps = ComponentProps<typeof SheetContent>;

/**
 * The sheet's top row; put the SheetTitle and SheetDescription in it.
 * The title over its description in a growing column, then the caller's `actions` (round quiet buttons, the theme's
 * `IconButton` ghost) and the dialog's round quiet close button, named by the panel's `closeLabel`, on the title's row.
 * 12 px each side, 12 px above and below, a hairline under it; it never shrinks. On a touch screen it is where a
 * finger swipes the sheet away (the panel's `swipeable`): the page does not scroll or zoom under it.
 */
export function SheetHeader({
  className,
  children,
  actions,
  ...props
}: ComponentProps<'div'> & {
  /** Round quiet buttons before the close button (the theme's `IconButton` ghost), on the title's row. */
  actions?: ReactNode;
}) {
  const area = useSheetDragArea();
  return (
    <div
      data-slot="sheet-header"
      data-sheet-drag-area={area['data-sheet-drag-area']}
      className={cn('flex items-start shrink-0 gap-3 px-3 py-3 border-b border-input', area.className, className)}
      {...props}
    >
      <div data-slot="sheet-header-content" className="flex flex-col grow min-w-0">
        {children}
      </div>
      {/* The close stands on the title's 28 px row, its 28 px box ending on the header's 12 px inset line. */}
      <DialogHeaderActions closeLabel={use(CloseLabel)} className="my-0 me-0 ps-0">
        {actions}
      </DialogHeaderActions>
    </div>
  );
}

/** The props `SheetHeader` takes, by name. */
export type SheetHeaderProps = ComponentProps<typeof SheetHeader>;

/** What `useSheetDragArea` hands a top row: its mark and its touch rule, or nothing where no finger swipes the sheet. */
export type SheetDragArea = { 'data-sheet-drag-area'?: ''; className?: string };

/**
 * For a top row of your own drawn in place of a `SheetHeader` (a record's title row with its own buttons): call it in
 * a component drawn inside the `SheetContent` and spread what it returns on that row, its `className` merged with
 * yours. A finger then swipes the sheet away by that row as by a `SheetHeader` (the panel does not follow the finger),
 * and the page does not scroll or zoom under it. Outside a sheet, with `swipeable={false}`, or in a held picture it
 * returns nothing. It draws nothing.
 */
export function useSheetDragArea(): SheetDragArea {
  return use(Swipe) ? { 'data-sheet-drag-area': '', className: 'touch-none' } : {};
}

/**
 * The words that name the sheet, in its header beside the close button; every sheet has one. 14 px on a 20 px line at
 * the medium weight in the text colour, centred in a row as tall as the close button; a long name wraps.
 */
export function SheetTitle({ className, ...props }: ComponentProps<typeof DialogTitle>) {
  return (
    <DialogTitle data-slot="sheet-title" className={cn('flex items-center min-h-control-sm', className)} {...props} />
  );
}

/** The props `SheetTitle` takes, by name. */
export type SheetTitleProps = ComponentProps<typeof SheetTitle>;

/**
 * Words that say what the sheet is for, read out with its title; put them under the SheetTitle. 13 px on a 16 px line
 * in the muted grey.
 */
export function SheetDescription({ className, ...props }: ComponentProps<typeof DialogDescription>) {
  return <DialogDescription data-slot="sheet-description" className={className} {...props} />;
}

/** The props `SheetDescription` takes, by name. */
export type SheetDescriptionProps = ComponentProps<typeof SheetDescription>;

/**
 * The sheet's scrolling content (fields, rows, words), between its header and footer: 12 px in on every side, its
 * children 16 px apart; it takes the height left over and is the panel's one scroller, the header and the footer
 * staying in place.
 */
export function SheetBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-body"
      className={cn('flex flex-col grow min-h-0 overflow-y-auto gap-4 p-3', className)}
      {...props}
    />
  );
}

/** The props `SheetBody` takes, by name. */
export type SheetBodyProps = ComponentProps<typeof SheetBody>;

/**
 * The sheet's bottom row; put its buttons in it, the main action last, drawn at its end, and an action apart from them
 * in `start`.
 * A band in the page's grey over a hairline (in dark the slightly darker grey), 10 px above and below its buttons and
 * 12 px each side (its end lines up with the body's), the buttons 8 px apart; it never shrinks. `start` is drawn at its
 * start edge in the dialog footer's own start group (its controls 8 px apart, 8 px clear of the buttons at the least): a
 * Delete or an Archive kept apart from the Cancel and Save; it comes before them in the tab order.
 */
export function SheetFooter({
  className,
  children,
  start,
  ...props
}: ComponentProps<'div'> & {
  /** An action at the footer's start edge, apart from the buttons at its end (the theme's `DestructiveButton`). */
  start?: ReactNode;
}) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        'flex items-center justify-end shrink-0 gap-2 px-3 py-2.5 border-t border-input bg-background dark:bg-accent',
        className,
      )}
      {...props}
    >
      {start == null || start === false ? null : (
        <DialogFooterGroup data-slot="sheet-footer-start" className="shrink-0 me-auto">
          {start}
        </DialogFooterGroup>
      )}
      {children}
    </div>
  );
}

/** The props `SheetFooter` takes, by name. */
export type SheetFooterProps = ComponentProps<typeof SheetFooter>;
