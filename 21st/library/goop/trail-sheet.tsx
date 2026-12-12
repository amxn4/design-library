'use client';

// Sheet: a modal panel along one edge of the window, for a filter set, a record's details, or the navigation of a
// narrow window. It stands on the theme's Dialog: its root, its scrim, its header (with the round quiet close button),
// title, description, body and footer, each with the dialog's own padding. What it adds is the edge panel: the dialog
// panel's fill, shadow and text, on the dialog's layer, sliding in from its edge and back out to it (`SLIDE`,
// `OFF_EDGE`, `EXIT`) — a side one a card floating 8 px in from the window's edges (the theme's Card's 10 px corner and
// hairline all round), flush and square with no hairline on a phone (the scrim alone parts it from the page), a top or
// bottom one flush with a hairline on its inner edge; and its title a weight
// heavier and darker than the dialog's, so it reads above its description. Behaviour is the dialog's: focus trapped
// while open, the page inert, Escape, the close button or a press on the scrim closing it, focus back on the trigger.
// On a touch screen a finger (or a pen) that drags the header toward the panel's edge takes the panel with it, and
// letting go far enough, or flicking, closes it (`SWIPE`, `useSwipe`); a mouse never drags it.
import { cva, type VariantProps } from 'class-variance-authority';
import { Dialog as DialogPrimitive } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { CardGutter } from '@/lib/goop/trail/card-gutter';
import { useLatest } from '@/lib/goop/trail/latest';
import { FOCUS_VISIBLE_ATTRIBUTE } from '@/lib/goop/trail/focus-modality-kit';
import { type OutsidePress, useScrimPress } from '@/lib/goop/trail/scrim-press';
import { setRef } from '@/lib/goop/trail/set-ref';
import { cn } from '@/lib/goop/trail/utils';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogFooterEnd,
  DialogFooterGroup,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/goop/trail/dialog';

/**
 * Whether the root is held still as a picture, whether it is open (the held scrim follows it), and the root's own way
 * to close it (`onOpenChange(false)`, as the close button's), for the panel.
 */
const Still = createContext<{ still: boolean; open: boolean; close: () => void }>({
  still: false,
  open: false,
  close: () => {},
});

/** Whether a finger may drag the panel away by its header, from the panel to its header. */
const Swipe = createContext(false);

/**
 * A caller's own id for the panel, from the panel to its root's trigger, so the trigger's `aria-controls` names that id.
 * Left out, the primitive's own id stands on both.
 */
const PanelId = createContext<{ id: string | undefined; name: (id: string | undefined) => void }>({
  id: undefined,
  name: () => {},
});

/** The close button's spoken name, from the panel to its header. */
const CloseLabel = createContext('Close');

/**
 * The panel's exit: it fades out on the exit curve (an ease-in, gone in the fast step's 100 ms) as it slides back out.
 * Both are transitions, so a close that comes while the panel is still sliding in leaves from where it is, never
 * jumping back to full first (a keyframe exit starts over at its first frame). The theme's linger
 * (`--animate-linger`), which moves and fades nothing, is played beside the close only so the primitive keeps the
 * layer until it has gone; no presses are taken meanwhile (important: the primitive writes the scrim's
 * `pointer-events` on the element), so a second click reaches the page at once. Under reduced motion no linger: the
 * layer goes at once.
 */
const EXIT = [
  'data-[state=closed]:opacity-0 data-[state=closed]:animate-(--animate-linger)',
  'data-[state=closed]:pointer-events-none! motion-reduce:animate-none',
].join(' ');

/**
 * The panel's entrance: it slides in from its edge, fading, on the theme's slow step and its ease-out, and slides back
 * out to it on the fast one, the slide on the same ease-out and the fade on the exit curve (in the order the
 * transition names them). Only translate and opacity move; under reduced motion only opacity.
 */
const SLIDE = [
  'transition-[translate,opacity] duration-slow ease-enter starting:opacity-0',
  'data-[state=closed]:duration-fast data-[state=closed]:[transition-timing-function:var(--ease-enter),var(--ease-exit)]',
  'motion-reduce:transition-[opacity]',
  EXIT,
].join(' ');

/**
 * Where each side's panel starts and ends its slide: off its own edge, the logical side ones mirrored right to left,
 * `left` and `right` never (they stay on their side of the window).
 */
const OFF_EDGE = {
  end: 'starting:translate-x-full rtl:starting:-translate-x-full data-[state=closed]:translate-x-full rtl:data-[state=closed]:-translate-x-full',
  start:
    'starting:-translate-x-full rtl:starting:translate-x-full data-[state=closed]:-translate-x-full rtl:data-[state=closed]:translate-x-full',
  left: 'starting:-translate-x-full data-[state=closed]:-translate-x-full',
  right: 'starting:translate-x-full data-[state=closed]:translate-x-full',
  top: 'starting:-translate-y-full data-[state=closed]:-translate-y-full',
  bottom: 'starting:translate-y-full data-[state=closed]:translate-y-full',
} as const;

/**
 * A side panel's card: 8 px in from the window's top and foot, the window's width less 8 px each side at most, the
 * Card's 10 px corner and its hairline all round; on a phone flush with the window's top and foot, square, no hairline.
 */
const SIDE_CARD = [
  'inset-y-2 w-100 max-w-[calc(100%-var(--spacing)*4)] rounded-card ring-half ring-hairline-subtle',
  'max-narrow:inset-y-0 max-narrow:max-w-full max-narrow:rounded-none max-narrow:ring-0',
].join(' ');

/**
 * The edge panel by its `side`: the dialog panel's fill, shadow, ink and edge colour (dialog.tsx, the panel's words),
 * running along that edge, on the dialog's layer. A side panel is the theme's 400 px window step wide and a card
 * floating in the window: 8 px in from its top, its side and its foot, never wider than the window less those 8 px each
 * side, the Card's 10 px corner and a hairline all round; on a phone (under the narrow breakpoint) it is square and
 * flush with the window, with no hairline (it fills the window or nearly, the scrim beside it). The top and bottom ones are the window's width and at most
 * three quarters of its height, square, flush, a hairline on their inner edge. A panel a person opens slides in from
 * that edge (`SLIDE`, `OFF_EDGE`); a held picture arrives on the dialog's own fade (`HELD`), as it always has, never
 * sliding.
 */
export const sheetVariants = cva(
  ['fixed z-dialog flex flex-col outline-none', 'border-border bg-background shadow-lg text-secondary-foreground'].join(
    ' ',
  ),
  {
    variants: {
      side: {
        end: [SIDE_CARD, 'end-2 max-narrow:end-0'].join(' '),
        start: [SIDE_CARD, 'start-2 max-narrow:start-0'].join(' '),
        // physical: `left` is the window's left side whatever the reading direction (`start` follows it)
        left: [SIDE_CARD, 'left-2 max-narrow:left-0'].join(' '),
        // physical: `right` is the window's right side whatever the reading direction (`end` follows it)
        right: [SIDE_CARD, 'right-2 max-narrow:right-0'].join(' '),
        top: 'inset-x-0 top-0 max-h-3/4 border-b-half',
        // the phone's home bar under its last row (`pb-safe-bottom`, the theme's token; 0 px where the screen has none)
        bottom: 'inset-x-0 bottom-0 max-h-3/4 border-t-half pb-safe-bottom',
      },
    },
    defaultVariants: { side: 'end' },
  },
);

/** A held picture's panel: the dialog's own fade as it mounts (a picture never slides). */
const HELD = 'transition-[opacity] motion-enter starting:opacity-0';

type SheetSide = NonNullable<VariantProps<typeof sheetVariants>['side']>;

/**
 * A frozen preview (`data-still` on the root), for static documentation pictures: the root is then not modal, and the
 * panel takes no focus and is never dismissed. An attribute JSX accepts but no exported type names, so your editor
 * never offers it.
 */
type Held = { 'data-still'?: boolean };

/**
 * A panel that slides in from an edge of the window over the page, for filters, a form or a record's details; for a
 * centred task use Dialog.
 * The sheet's root: the theme's Dialog, always modal. `open` / `defaultOpen` / `onOpenChange` as the dialog's. The
 * root's open state, the caller's or its own, is handed to the panel, so a held sheet that is closed draws nothing,
 * its scrim included.
 */
export function Sheet({
  open,
  defaultOpen = false,
  onOpenChange,
  ...rest
}: Omit<ComponentProps<typeof Dialog>, 'modal'>) {
  const { 'data-still': still = false, ...props } = rest as typeof rest & Held;
  const [own, setOwn] = useState(defaultOpen);
  const [panelId, namePanel] = useState<string>();
  const shown = open ?? own;
  const change = (next: boolean) => {
    // held by its caller, the sheet only says so: a stale state of its own would show if the caller let go of it
    if (open === undefined) setOwn(next);
    onOpenChange?.(next);
  };
  return (
    <Still value={{ still, open: shown, close: () => change(false) }}>
      <PanelId value={{ id: panelId, name: namePanel }}>
        <Dialog {...props} open={shown} onOpenChange={change} modal={!still} />
      </PanelId>
    </Still>
  );
}

/** The props `Sheet` takes, by name. */
export type SheetProps = ComponentProps<typeof Sheet>;

/**
 * Wraps the control that opens the sheet; put the theme's Button inside with asChild.
 * The trigger: put the theme's Button inside with `asChild`. It writes no slot of its own, so the button keeps its own.
 * While the sheet is open its `aria-controls` names the panel: the primitive's id, or the caller's `id` on the panel.
 */
export function SheetTrigger(props: ComponentProps<typeof DialogTrigger>) {
  const { id } = use(PanelId);
  const { open } = use(Still);
  return <DialogTrigger {...(open && id !== undefined ? { 'aria-controls': id } : {})} {...props} />;
}

/** The props `SheetTrigger` takes, by name. */
export type SheetTriggerProps = ComponentProps<typeof SheetTrigger>;

/**
 * Wraps a control that closes the sheet, such as a Cancel button in the footer.
 * Closes the sheet: put the theme's Button inside with `asChild` (the header's close button is one already).
 */
export function SheetClose(props: ComponentProps<typeof DialogClose>) {
  return <DialogClose {...props} />;
}

/** The props `SheetClose` takes, by name. */
export type SheetCloseProps = ComponentProps<typeof SheetClose>;

/**
 * The focus that arrives in the panel from outside it is the panel's own script's, never a keyboard move inside it (the
 * open handing the header's close button its focus): for that one focus the control's keyboard-focus mark is lifted
 * while its handlers run, so its name tip does not open and the first Escape closes the sheet, never a tooltip the open
 * showed; the mark is back as the focus settles, so the ring still shows. The dialog's twin (dialog.tsx `quietEntry`).
 */
function quietEntry(panel: HTMLElement): () => void {
  const enter = (event: FocusEvent) => {
    const to = event.target as Element | null;
    const from = event.relatedTarget as Node | null;
    if (!to?.hasAttribute(FOCUS_VISIBLE_ATTRIBUTE) || (from !== null && panel.contains(from))) return;
    to.removeAttribute(FOCUS_VISIBLE_ATTRIBUTE);
    queueMicrotask(() => {
      if (to.ownerDocument.activeElement === to) to.setAttribute(FOCUS_VISIBLE_ATTRIBUTE, '');
    });
  };
  panel.addEventListener('focusin', enter);
  return () => panel.removeEventListener('focusin', enter);
}

/** A held picture's handlers stop the primitive's own (focus, dismissal); written outside the render, as the dialog's. */
const hold = (event: Event) => event.preventDefault();

const SWIPE = { slop: 8, reach: 1 / 3, flick: 0.5, window: 100 } as const;

/**
 * The header the drag begins on, the sheet's own (a portalled layer's header is not inside the panel), or a top row of
 * the caller's own that `useSheetDragArea` marks.
 */
const HEADER = '[data-slot="sheet-header"], [data-sheet-drag-area]';

/** A drag under way: the finger, where it pressed, the panel's axis and the way to its edge, and its recent places. */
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
  // The nearest `dir` decides, as it does for the slide's `rtl:` words; with none, the panel's computed direction.
  const named = panel.closest('[dir]')?.getAttribute('dir');
  const backwards = named
    ? named === 'rtl'
    : panel.ownerDocument.defaultView?.getComputedStyle(panel).direction === 'rtl';
  const toEnd = backwards ? -1 : 1;
  return { axis: 'x', toward: edge === 'end' ? toEnd : toEnd === 1 ? -1 : 1 };
}

/**
 * The swipe on the panel: a finger or a pen (never a mouse) that presses on the header and drags it toward the panel's
 * edge moves the panel with it, along that axis alone, in whole pixels; it never moves the other way. Let go far enough
 * or fast enough (`SWIPE`), the root closes (`close`, its `onOpenChange(false)`), and the panel leaves on its own way out
 * from where the finger let it go; otherwise it slides back on its way in. A press that begins elsewhere (the body that
 * scrolls) is left alone. Off when `on` is false, and under reduced motion.
 */
function useSwipe(edge: SheetSide, on: boolean, open: boolean, close: () => void) {
  const drag = useRef<Drag | null>(null);
  /** The panel a finger moved, while its offset is written on it. */
  const moved = useRef<HTMLElement | null>(null);
  /** A drag let go to close: the closing panel takes its way out from the finger's spot. */
  const leaving = useRef(false);
  /** The last press was a drag, so the click it may end in is not a press on a button. */
  const dragged = useRef(false);
  const shown = useLatest(open);

  /** Takes the finger's offset off the panel: its own classes (and their transition) take it from there. */
  const release = useCallback(() => {
    const panel = moved.current;
    moved.current = null;
    if (!panel) return;
    panel.style.transition = '';
    panel.style.translate = '';
  }, []);

  // Closed by a drag: in the commit that closes it, the offset goes, so the way out starts where the finger let go.
  useLayoutEffect(() => {
    if (open || !leaving.current) return;
    leaving.current = false;
    release();
  }, [open, release]);

  const down = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (!on || event.pointerType === 'mouse' || !event.isPrimary || drag.current) return;
    const panel = event.currentTarget;
    const header = (event.target as Element).closest?.(HEADER);
    if (!header || !panel.contains(header)) return;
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
      // Across the axis, or away from the edge: not a swipe, and nothing of this press moves the panel.
      if (by <= 0 || Math.abs(across) > Math.abs(by)) {
        drag.current = null;
        return;
      }
      current.moving = true;
      moved.current = event.currentTarget;
      event.currentTarget.style.transition = 'none';
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      } catch {
        // the pointer has gone already; its own events still reach the panel through the header
      }
    }
    const offset = Math.round(Math.max(0, by)) * current.toward;
    current.trail.push({ at: event.timeStamp, by: Math.max(0, by) });
    current.trail = current.trail.filter((point) => point.at >= event.timeStamp - SWIPE.window);
    const panel = moved.current as HTMLElement;
    panel.style.translate = current.axis === 'x' ? `${offset}px 0px` : `0px ${offset}px`;
  };

  const up = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    drag.current = null;
    if (!current.moving) return;
    dragged.current = true;
    const by = Math.max(0, reach(current, event).by);
    // The speed over the move's last `window` ms; a finger that rested longer than that before letting go flicks nothing.
    const from = current.trail.find((point) => point.at >= event.timeStamp - SWIPE.window);
    const elapsed = from ? event.timeStamp - from.at : 0;
    const speed = from && elapsed > 0 ? (by - from.by) / elapsed : 0;
    if (by >= current.size * SWIPE.reach || speed >= SWIPE.flick) {
      leaving.current = true;
      close();
      // A root its caller keeps open stays open: the panel slides back.
      const view = event.currentTarget.ownerDocument.defaultView;
      view?.requestAnimationFrame(() => {
        if (!shown.current || !leaving.current) return;
        leaving.current = false;
        release();
      });
    } else release();
  };

  const cancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    release();
  };

  /** A click a drag ends in (a press that began on a header button) presses nothing; a key's click is never one. */
  const click = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!dragged.current) return;
    dragged.current = false;
    if (event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return on
    ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel, onClickCapture: click }
    : {};
}

/** A caller's handler, then the sheet's own drag handler, on one event; neither given, none. */
function both<E>(caller: ((event: E) => void) | undefined, own: ((event: E) => void) | undefined) {
  if (!caller || !own) return caller ?? own;
  return (event: E) => {
    caller(event);
    own(event);
  };
}

/**
 * The scrim and the edge panel, in a portal — the end of `<body>`, or `container`. The panel is the dialog primitive's
 * content: `role="dialog"`, named by its `SheetTitle`, described by a `SheetDescription` when one is drawn, and
 * `aria-modal` while the root is modal. `side` is the edge it runs along: `end` (the default), `start`, `top` or
 * `bottom` — `start` and `end` follow the writing direction — or `left` and `right`, the window's own sides, which
 * stay put right to left (left to right, `left` draws as `start` and `right` as `end`). `closeLabel` names the header's close button. `id` is the
 * panel's, and the trigger's `aria-controls` names it; left out, the primitive's own id stands on both. `swipeable`
 * (on by default): on a touch screen, a finger dragging the `SheetHeader` (or a top row of your own that
 * `useSheetDragArea` marks) toward the sheet's edge takes the sheet with it; let go past a third of the way, or flicked, it closes (`onOpenChange(false)`, as the close button does), and
 * otherwise it slides back. A drag in the body scrolls the body, a tap on a header button stays a tap, a mouse never
 * drags it, and it is off when the reader asks for reduced motion. `swipeable={false}` turns it off. It takes the
 * primitive's focus and dismissal handlers (each may `preventDefault()`) and any other attribute of the panel (an
 * `aria-*`, a `style`, a `data-*`, a handler of your own, which runs beside the sheet's).
 */
export function SheetContent({
  className,
  children,
  container,
  side,
  closeLabel = 'Close',
  swipeable = true,
  ref,
  id,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  onInteractOutside,
  onFocusOutside,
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
     * On a touch screen, dragging the header (or a row `useSheetDragArea` marks) toward the sheet's edge, or flicking
     * it, closes the sheet (true, the
     * default). False keeps it open until the close button, the scrim or Escape closes it.
     */
    swipeable?: boolean;
  }) {
  const { still, open, close } = use(Still);
  const { name } = use(PanelId);
  // The caller's id goes to the root's trigger; left out, nothing is handed on, and the primitive's own id stands.
  useEffect(() => {
    name(id);
    return () => name(undefined);
  }, [id, name]);
  // The panel stays on the page while its exit plays, and the primitive considers a press outside it only on the click
  // that ends it. A press that BEGAN while the root was closed (the second click on the trigger, which opens it again)
  // never closes it: it is noted here as it begins. A frozen preview has no exit and listens for nothing.
  const shown = useLatest(open);
  const closedPress = useRef<Event | null>(null);
  useEffect(() => {
    if (still) return;
    const note = (event: PointerEvent) => {
      if (!shown.current) closedPress.current = event;
    };
    document.addEventListener('pointerdown', note, true);
    return () => document.removeEventListener('pointerdown', note, true);
  }, [still, shown]);
  // A press on the scrim the primitive misses, and the focus it drops there (lib/scrim-press.ts), as the dialog's: the
  // press is weighed as the primitive weighs one, the caller's `onPointerDownOutside` and `onInteractOutside`, then the
  // root's close unless prevented.
  const node = useRef<HTMLDivElement | null>(null);
  const weighOutside = (event: OutsidePress) => {
    if (event.detail.originalEvent === closedPress.current) event.preventDefault();
    else onPointerDownOutside?.(event);
  };
  const press = useScrimPress(node, (weighed) => {
    weighOutside(weighed);
    onInteractOutside?.(weighed);
    if (!weighed.defaultPrevented) close();
  });
  const { hear } = press;
  const outside = (event: OutsidePress) => {
    hear(event);
    weighOutside(event);
  };
  const edge: SheetSide = side ?? 'end';
  const swipe = swipeable && !still;
  const swiping = useSwipe(edge, swipe, open, close);
  // The focus its open hands in opens no name tip (`quietEntry`); a held picture takes no focus.
  const unquiet = useRef<(() => void) | null>(null);
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      unquiet.current?.();
      unquiet.current = element && !still ? quietEntry(element) : null;
      node.current = element;
      setRef(ref, element);
    },
    [ref, still],
  );
  // A portal keeps React's context: a sheet written straight in an outline Card holds its table on its own inset, never
  // the card's gutter (lib/card-gutter.ts).
  return (
    <CardGutter value={undefined}>
      {still ? (
        // A held picture's scrim is the dialog's own still one: a held dialog of a root of its own draws it (a plain
        // element of the overlay's look that takes no pointer); that dialog's panel is hidden. The overlay itself draws
        // nothing on a root that is not modal. That root is open while the sheet's is, so a closed sheet draws no scrim.
        <Dialog open={open} modal={false}>
          <DialogContent data-still container={container} hidden />
        </Dialog>
      ) : null}
      <DialogPortal container={container}>
        {/* The scrim is the dialog's own: it fades in, and out with the panel from the opacity it has then. */}
        {still ? null : <DialogOverlay {...press.scrim} />}
        <DialogPrimitive.Content
          {...props}
          data-slot="sheet-content"
          data-side={edge}
          aria-modal={still ? undefined : 'true'}
          className={cn(sheetVariants({ side: edge }), still ? HELD : [SLIDE, OFF_EDGE[edge]], className)}
          ref={attach}
          {...(id === undefined ? {} : { id })}
          onOpenAutoFocus={still ? hold : onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
          onEscapeKeyDown={(still ? hold : onEscapeKeyDown) as NonNullable<typeof onEscapeKeyDown>}
          onPointerDownOutside={still ? hold : outside}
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
 * The panel's top: the dialog's header (its padding), holding a column — the title over the description — and, at its
 * end, the dialog's round quiet close button, named by the panel's `closeLabel`, after the caller's `actions` (a
 * record's own buttons, as the dialog header's shorthand draws them). It never shrinks. On a touch screen it is where a
 * finger drags the sheet away (the panel's `swipeable`): the page does not scroll or zoom under it.
 */
export function SheetHeader({
  className,
  children,
  actions,
  ...props
}: ComponentProps<'div'> & {
  /** Round buttons before the close button (the theme's `IconButton`, or a `TopBarAction`), on the title's top line. */
  actions?: ReactNode;
}) {
  return (
    <DialogHeader
      data-slot="sheet-header"
      closeLabel={use(CloseLabel)}
      actions={actions}
      className={cn('shrink-0', use(Swipe) && 'touch-none', className)}
      {...props}
    >
      <div data-slot="sheet-header-content" className="flex flex-col min-w-0 gap-1.5">
        {children}
      </div>
    </DialogHeader>
  );
}

/** The props `SheetHeader` takes, by name. */
export type SheetHeaderProps = ComponentProps<typeof SheetHeader>;

/** What `useSheetDragArea` hands a top row: its mark and its touch rule, or nothing where no finger drags the sheet. */
export type SheetDragArea = { 'data-sheet-drag-area'?: ''; className?: string };

/**
 * For a top row of your own drawn in place of a `SheetHeader` (a record's title row with its own buttons): call it in
 * a component drawn inside the `SheetContent` and spread what it returns on that row, its `className` merged with
 * yours. A finger then drags the sheet away by that row as by a `SheetHeader`, and the page does not scroll or zoom
 * under it. Outside a sheet, with `swipeable={false}`, or in a held picture it returns nothing. It draws nothing.
 */
export function useSheetDragArea(): SheetDragArea {
  return use(Swipe) ? { 'data-sheet-drag-area': '', className: 'touch-none' } : {};
}

/**
 * The words that name the panel: the dialog's title at its size, a weight heavier (500, the window's title) and in the
 * words' ink, so it reads over its description (a step smaller, in the panel's secondary ink). Its line stands in a
 * box as tall as the header's close button (28 px), centred, so the title and the close share one centre line (the
 * header lays its column and the button from their tops).
 */
const SHEET_TITLE = 'flex items-center min-h-control-sm font-medium text-foreground';

/** The words that name the sheet, in its header beside the close button; every sheet has one. */
export function SheetTitle({ className, ...props }: ComponentProps<typeof DialogTitle>) {
  return <DialogTitle data-slot="sheet-title" className={cn(SHEET_TITLE, className)} {...props} />;
}

/** The props `SheetTitle` takes, by name. */
export type SheetTitleProps = ComponentProps<typeof SheetTitle>;

/**
 * Words that describe the panel: the dialog's description, in the theme's small type step (the dialog leaves its
 * description's type to the caller) under the title's.
 */
export function SheetDescription({ className, ...props }: ComponentProps<typeof DialogDescription>) {
  return <DialogDescription data-slot="sheet-description" className={cn('text-sm', className)} {...props} />;
}

/** The props `SheetDescription` takes, by name. */
export type SheetDescriptionProps = ComponentProps<typeof SheetDescription>;

/**
 * The sheet's scrolling content (fields, lists, text), between its header and footer.
 * The panel's middle: the dialog's body, growing into the height left over, and the panel's one scroller. Its own 6 px
 * inline step is taken off, so its inner column's 12 px is the header's and the footer's: one inset down the panel.
 */
export function SheetBody({ className, ...props }: ComponentProps<'div'>) {
  return <DialogBody data-slot="sheet-body" className={cn('min-h-0 overflow-y-auto px-0', className)} {...props} />;
}

/** The props `SheetBody` takes, by name. */
export type SheetBodyProps = ComponentProps<typeof SheetBody>;

/**
 * The sheet's bottom row; put its buttons in it, drawn at its end, and an action apart from them in `start`.
 * The panel's foot: the dialog's footer (its padding, its row, its two ends 18 px apart at least), the caller's buttons
 * at its end. `start` is drawn at its start edge in the dialog footer's own start group (its controls 8 px apart): a
 * Delete, an Archive or a Cancel booking kept apart from the Close and Save; it comes before them in the tab order.
 * It never shrinks.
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
    <DialogFooter data-slot="sheet-footer" className={cn('shrink-0', className)} {...props}>
      {start == null || start === false ? null : (
        <DialogFooterGroup data-slot="sheet-footer-start">{start}</DialogFooterGroup>
      )}
      <DialogFooterEnd>{children}</DialogFooterEnd>
    </DialogFooter>
  );
}

/** The props `SheetFooter` takes, by name. */
export type SheetFooterProps = ComponentProps<typeof SheetFooter>;
