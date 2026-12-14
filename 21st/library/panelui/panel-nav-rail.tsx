'use client';

import { Drawer } from '@base-ui/react/drawer';
import { ScrollArea } from '@base-ui/react/scroll-area';
import { Children, createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode, isValidElement, useId, useSyncExternalStore, type FocusEvent as ReactFocusEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { tv } from 'tailwind-variants';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { ElementType as RenderElementType } from 'react';

// ---- inlined from PanelUI registry: sheet/sheet.tsx ----
/**
 * Sheet — a panel that rises over the page from one of its edges, floating
 * clear of them, and leaves with a swipe.
 *
 * ```tsx
 * <Sheet>
 *   <Sheet.Trigger render={<Button />}>Edit profile</Sheet.Trigger>
 *   <Sheet.Content>
 *     <Sheet.Header title="Edit profile" description="Shown on your public page." />
 *     <Sheet.Body>…</Sheet.Body>
 *     <Sheet.Footer>
 *       <Button>Save</Button>
 *       <Sheet.Close render={<Button variant="ghost" />}>Cancel</Sheet.Close>
 *     </Sheet.Footer>
 *   </Sheet.Content>
 * </Sheet>
 * ```
 *
 * ## It floats
 *
 * A sheet that holds a task for the page is a card laid over it, so by
 * default it stands a few pixels off every edge with all four corners rounded.
 * The corners are large and concentric with the gap around them, which is what
 * makes the card read as belonging to the screen it sits in rather than as a
 * box dropped onto it. `size="full"` or `detached={false}` gives the gap up and
 * meets the edges, for a sheet that needs every pixel.
 *
 * ## Sheets stack
 *
 * A sheet opened from inside another slides over it from the same edge, and
 * the one underneath steps back: a little smaller, pushed inward so its edge
 * still shows, and dimmed. Only the first sheet darkens the page, so two open
 * sheets do not stack two shades of black.
 *
 * The next sheet is declared once, as `Sheet.Next` with a `name`, and opened
 * by any `Sheet.Trigger to="name"` in the sheet: a row in the body, an icon in
 * the header, a button in the footer. The trigger and the sheet it opens are
 * apart in the markup because they are apart on the screen: a list of rows
 * that each open a sheet should not have to wrap every row in one. A trigger
 * can carry a `payload`, so one `Sheet.Next` serves every row of a list.
 *
 * ## The hand decides
 *
 * Every sheet follows a drag and leaves on a flick toward its own edge. The
 * grabber on a top or bottom sheet says so before anybody tries.
 *
 * With a mouse, the text in a sheet is for reading: a press on the title,
 * the description, the body or the footer selects text the way it does on the
 * page, and the sheet is dragged by its grabber and the padding around the
 * header. A finger still swipes the sheet from anywhere.
 *
 * ## The close button
 *
 * Every sheet has a round close button in its top trailing corner. Write a
 * bare `<Sheet.Close />` somewhere in the sheet to put it there instead, for
 * example first in `Sheet.Header` to stand before the title, and the one in
 * the corner steps aside. `showClose={false}` leaves the sheet with none.
 *
 * ## Slides
 *
 * `Sheet.Slides` takes the place of the body with a column of rounded
 * slides, for photos or a deck. By default it is a deck: each slide fills
 * the sheet's height, a turn of the wheel or a swipe of the trackpad glides
 * to the next slide, an arrow key moves one, and a counter under it says
 * which. Without `snap` it is a numbered column of smaller slides that
 * scrolls freely, the way a presentation's slide panel does, and pressing
 * one chooses it.
 */

/** Draws a part as another element, or composes it with a component: `render={<a href="/" />}`. */
type RenderProp<Tag extends RenderElementType> = { render?: useRender.ComponentProps<Tag>['render'] };

/*
 * One curve for every movement: the sheet arriving, the one behind it stepping
 * back, the page receding. A fast start that eases into place reads as weight,
 * where a symmetric ease reads as a slide show.
 */
const MOVE =
  '[transition:transform_450ms_cubic-bezier(0.32,0.72,0,1),border-radius_450ms_cubic-bezier(0.32,0.72,0,1),margin_450ms_cubic-bezier(0.32,0.72,0,1),height_450ms_cubic-bezier(0.32,0.72,0,1)]';

const sheetVariants = tv({
  slots: {
    backdrop: [
      'fixed inset-0 z-50 bg-black opacity-[calc(var(--sheet-dim)*(1-var(--drawer-swipe-progress,0)))]',
      '[--sheet-dim:0.28] dark:[--sheet-dim:0.5]',
      'transition-opacity duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-swiping:duration-0',
      'data-starting-style:opacity-0 data-ending-style:opacity-0',
      'data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*400ms)] motion-reduce:transition-none',
    ],
    /*
     * The viewport holds the gap. The sheet is laid out inside it, so the
     * distance to every edge is one number, and the corner radius below is
     * that number's companion.
     */
    viewport: 'pointer-events-none fixed inset-0 z-50 flex [--sheet-gap:0.5rem] sm:[--sheet-gap:0.75rem]',
    popup: [
      'group/sheet pointer-events-auto relative flex min-h-0 flex-col bg-popover text-popover-foreground outline-none',
      'shadow-[0_24px_64px_-16px_rgb(0_0_0/0.3)] ring-1 ring-foreground/[0.06] dark:ring-foreground/10',
      MOVE,
      'data-swiping:select-none data-swiping:duration-0 data-nested-drawer-swiping:duration-0',
      'data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*400ms)]',
      'motion-reduce:transition-none',
      /*
       * The stack. Each sheet behind the front one is 4% smaller and pushed
       * 14px inward from its edge, so a strip of it shows past the one in front
       * and the depth can be counted. It scales about its inner edge, so the
       * strip stays put while it shrinks.
       */
      '[--sheet-scale:calc(1-var(--nested-drawers,0)*0.04)] [--sheet-push:calc(var(--nested-drawers,0)*14px)]',
      // A veil in the sheet's own colour: what is on the sheet behind fades, the
      // same way in either theme, instead of going grey under a black tint.
      "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-popover after:opacity-0 after:transition-opacity after:duration-[450ms] after:content-['']",
      'data-nested-drawer-open:after:opacity-50',
    ],
    /*
     * A top or bottom sheet behind another takes the front one's height, so
     * the strip that shows past it is the same whichever of the two is taller.
     * A taller sheet behind would otherwise stand above the stack, and a
     * shorter one would vanish behind the front one entirely.
     */
    stacked: [
      'data-nested-drawer-open:h-(--drawer-frontmost-height) data-nested-drawer-open:overflow-hidden',
      // Lets the height animate to and from `auto` where the browser can.
      '[interpolate-size:allow-keywords]',
    ],
    grabber: [
      'pointer-events-none absolute inset-x-0 z-10 mx-auto flex h-6 w-24 justify-center',
      'before:h-[5px] before:w-9 before:rounded-full before:bg-muted-foreground/35',
    ],
    close: [
      'relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full',
      'bg-muted text-muted-foreground outline-none transition-[background-color,color,scale] duration-150',
      'after:absolute after:-inset-1.5 hover:bg-foreground/10 hover:text-foreground active:scale-95',
      'focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
    ],
    closeCorner: 'absolute end-4 top-4 z-10',
    /*
     * A close button written into the header shares the title's line: the
     * header becomes three columns, the button takes the first or the last
     * depending on where it was written, and the text keeps the middle.
     */
    header: [
      'flex shrink-0 flex-col gap-1 px-6 pt-6 pb-3',
      'has-[>[data-slot=sheet-close]]:grid has-[>[data-slot=sheet-close]]:grid-cols-[auto_minmax(0,1fr)_auto] has-[>[data-slot=sheet-close]]:gap-x-3',
      '[&>*]:col-start-2',
      '[&>[data-slot=sheet-close]]:row-span-2 [&>[data-slot=sheet-close]]:row-start-1 [&>[data-slot=sheet-close]]:-my-1 [&>[data-slot=sheet-close]]:self-start',
      '[&>[data-slot=sheet-close]:first-child]:col-start-1 [&>[data-slot=sheet-close]:not(:first-child)]:col-start-3',
    ],
    title: 'text-[19px] font-semibold leading-6 tracking-[-0.01em]',
    description: 'text-[15px] leading-5 text-muted-foreground',
    body: 'relative flex min-h-0 flex-1 flex-col',
    bodyViewport: 'min-h-0 flex-1 overscroll-contain outline-none',
    bodyContent: 'px-6 pb-2',
    scrollbar:
      'my-3 me-1 flex w-1.5 opacity-0 transition-opacity delay-300 data-hovering:opacity-100 data-hovering:delay-0 data-scrolling:opacity-100 data-scrolling:delay-0',
    thumb: 'relative flex-1 rounded-full bg-foreground/20',
    footer: 'flex shrink-0 flex-col gap-2 px-6 pt-3 pb-6',
    /*
     * Slides. As a deck the viewport is a size container, so a slide can be
     * exactly its height less the padding, which is what lets one flick land
     * on one slide. The minimum height is for a sheet that sizes itself to
     * its content, where a deck would otherwise have no height to fill.
     */
    slides: 'relative flex min-h-0 flex-1 flex-col',
    // Focus is shown on the current slide, not as a square round the scroller.
    slidesViewport: 'group/slides min-h-0 flex-1 overscroll-contain outline-none',
    slidesContent: 'flex flex-col gap-3 px-3',
    // 20px is the sheet's 32 less the 12px it is set in by: one corner, two curves.
    slide: [
      'relative shrink-0 overflow-hidden rounded-[20px] bg-muted',
      '[&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover',
      // A hairline over the picture, so a photo keeps an edge on a sheet of its own colour.
      "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-foreground/[0.08] after:content-['']",
      'group-focus-visible/slides:data-current:ring-2 group-focus-visible/slides:data-current:ring-ring',
    ],
    slideRow: 'grid grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-2.5',
    slideNumber: 'pt-1 text-end text-xs font-medium tabular-nums text-muted-foreground',
    slideButton: [
      'group/slide block w-full cursor-pointer rounded-[14px] text-start outline-none transition-shadow duration-150',
      'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover',
    ],
    // No blur behind it: a filter over a scrolling picture repaints on every frame.
    counter:
      'pointer-events-none absolute inset-x-0 bottom-5 mx-auto w-fit rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium tabular-nums text-white',
    /*
     * The page behind steps back by 3%, not more: enough to read as a layer
     * underneath, not so much that the page looks like it shrank. It keeps its
     * own colours and draws no outline of its own: the only edge is the strip
     * of the surface it steps back onto, which is the muted tone of the theme
     * rather than black, so it is quiet in light and dark alike. A rim on top
     * of that strip doubles every border the page sits inside.
     *
     * It shrinks about its centre, so the strip is the same width on every
     * side, and its corners take `--stage-radius`: set that to the radius of
     * whatever the stage sits in, less the strip, and the two outlines are
     * concentric instead of a second, tighter curve inside the first.
     */
    stage: 'relative isolate overflow-hidden [--stage-radius:1rem]',
    stageBackground: 'absolute inset-0 -z-10 bg-muted',
    stagePage: [
      'relative h-full origin-center bg-background will-change-transform',
      'transition-[transform,border-radius] duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
      '[--stage-progress:calc(1-var(--drawer-swipe-progress,0))]',
      'data-active:[transform:scale(calc(1-0.03*var(--stage-progress)))]',
      'data-active:overflow-hidden data-active:rounded-[calc(var(--stage-radius)*var(--stage-progress))]',
    ],
  },
  variants: {
    side: {
      bottom: {
        grabber: 'top-0 items-start pt-1.5',
        viewport:
          'items-end justify-center px-(--sheet-gap) pt-12 pb-[max(var(--sheet-gap),env(safe-area-inset-bottom))]',
        popup: [
          'max-h-full w-full max-w-lg origin-[50%_0] rounded-[32px]',
          '[transform:translateY(calc(var(--drawer-swipe-movement-y,0px)-var(--sheet-push)))_scale(var(--sheet-scale))]',
          'data-starting-style:[transform:translateY(calc(100%+var(--sheet-gap)+2rem))]',
          'data-ending-style:[transform:translateY(calc(100%+var(--sheet-gap)+2rem))]',
        ],
      },
      top: {
        // Swiped up, so the grabber sits on the edge the hand pushes.
        grabber: 'bottom-0 items-end pb-1.5',
        viewport:
          'items-start justify-center px-(--sheet-gap) pb-12 pt-[max(var(--sheet-gap),env(safe-area-inset-top))]',
        popup: [
          'max-h-full w-full max-w-lg origin-[50%_100%] rounded-[32px]',
          '[transform:translateY(calc(var(--drawer-swipe-movement-y,0px)+var(--sheet-push)))_scale(var(--sheet-scale))]',
          'data-starting-style:[transform:translateY(calc(-100%-var(--sheet-gap)-2rem))]',
          'data-ending-style:[transform:translateY(calc(-100%-var(--sheet-gap)-2rem))]',
        ],
      },
      left: {
        viewport: 'items-stretch justify-start p-(--sheet-gap)',
        popup: [
          'h-full w-[min(24rem,calc(100vw-2*var(--sheet-gap)))] origin-[100%_50%] rounded-[28px]',
          '[transform:translateX(calc(var(--drawer-swipe-movement-x,0px)+var(--sheet-push)))_scale(var(--sheet-scale))]',
          'data-starting-style:[transform:translateX(calc(-100%-var(--sheet-gap)-2rem))]',
          'data-ending-style:[transform:translateX(calc(-100%-var(--sheet-gap)-2rem))]',
        ],
      },
      right: {
        viewport: 'items-stretch justify-end p-(--sheet-gap)',
        popup: [
          'h-full w-[min(24rem,calc(100vw-2*var(--sheet-gap)))] origin-[0_50%] rounded-[28px]',
          '[transform:translateX(calc(var(--drawer-swipe-movement-x,0px)-var(--sheet-push)))_scale(var(--sheet-scale))]',
          'data-starting-style:[transform:translateX(calc(100%+var(--sheet-gap)+2rem))]',
          'data-ending-style:[transform:translateX(calc(100%+var(--sheet-gap)+2rem))]',
        ],
      },
    },
    size: {
      auto: {},
      half: { popup: 'h-[min(50dvh,100%)]' },
      full: { popup: 'h-full' },
    },
    // Meets the edges it rises from instead of standing clear of them.
    attached: {
      true: {},
    },
    blur: {
      true: { backdrop: 'backdrop-blur-sm [--sheet-dim:0.16] dark:[--sheet-dim:0.36]' },
    },
  },
  compoundVariants: [
    {
      side: 'bottom',
      attached: true,
      class: {
        popup:
          '-mx-(--sheet-gap) -mb-[max(var(--sheet-gap),env(safe-area-inset-bottom))] max-w-[calc(100%+2*var(--sheet-gap))] rounded-b-none pb-[env(safe-area-inset-bottom)] sm:mx-0 sm:max-w-2xl',
      },
    },
    {
      side: 'top',
      attached: true,
      class: {
        popup:
          '-mx-(--sheet-gap) -mt-[max(var(--sheet-gap),env(safe-area-inset-top))] max-w-[calc(100%+2*var(--sheet-gap))] rounded-t-none sm:mx-0 sm:max-w-2xl',
      },
    },
    { side: 'left', attached: true, class: { popup: '-my-(--sheet-gap) -ms-(--sheet-gap) rounded-s-none' } },
    { side: 'right', attached: true, class: { popup: '-my-(--sheet-gap) -me-(--sheet-gap) rounded-e-none' } },
  ],
  defaultVariants: { side: 'bottom', size: 'auto' },
});

/** Where the sheet rises from, which is also the direction it leaves in. */
export type SheetSide = 'bottom' | 'top' | 'left' | 'right';

const SWIPE: Record<SheetSide, 'down' | 'up' | 'left' | 'right'> = {
  bottom: 'down',
  top: 'up',
  left: 'left',
  right: 'right',
};

/**
 * The sheets declared with `Sheet.Next` in one stack, by name. One map serves
 * the whole stack, so a trigger finds its sheet wherever each of them sits.
 */
interface SheetStack {
  handle(name: string): DrawerHandle<unknown>;
}

type DrawerHandle<Payload> = ReturnType<typeof Drawer.createHandle<Payload>>;

function createStack(): SheetStack {
  const handles = new Map<string, DrawerHandle<unknown>>();
  return {
    handle(name) {
      let handle = handles.get(name);
      if (!handle) {
        handle = Drawer.createHandle<unknown>();
        handles.set(name, handle);
      }
      return handle;
    },
  };
}

interface SheetContextValue {
  side: SheetSide;
  stack: SheetStack;
  /** Opened from inside another sheet, which already darkens the page. */
  nested: boolean;
  /** Set by `Sheet.Content`. */
  inline: boolean;
  /** Whether a swipe can close it, which is what the grabber offers. */
  dismissible: boolean;
  /** Whether the round close button stands in the corner. */
  showClose: boolean;
  /**
   * Called by a bare `Sheet.Close` written into the sheet, which takes the
   * corner button's place. Returns the undo.
   */
  claimClose(): () => void;
  /** Lets a sheet opened from this one be closed with it. Returns the undo. */
  register(child: SheetHandle): () => void;
  /** Closes this sheet and every sheet opened from it. */
  closeTree(): void;
  /** Whether a sheet opened from this one is open. */
  hasOpenChild(): boolean;
}

interface SheetHandle {
  isOpen(): boolean;
  closeTree(): void;
}

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheet(part: string): SheetContextValue {
  const context = useContext(SheetContext);
  if (!context) throw new Error(`${part} must be used inside a <Sheet>.`);
  return context;
}

export interface SheetProps {
  children?: ReactNode;
  /** Whether the sheet is open, when the caller holds that. */
  open?: boolean;
  /** Called when the sheet asks to open or close. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Called once it has finished opening or closing, after its transition has
   * ended. `false` means the exit is over, so a sheet mounted from state can
   * be unmounted.
   */
  onOpenChangeComplete?: (open: boolean) => void;
  /** Whether it starts open, when the caller does not hold it. */
  defaultOpen?: boolean;
  /** The edge it rises from and is swiped back to. Default `bottom`. */
  side?: SheetSide;
  /**
   * Whether a click outside, a swipe or Escape closes it. Turn it off for a
   * sheet that must be answered; `Sheet.Close` still works.
   */
  dismissible?: boolean;
}

function SheetRoot(props: SheetProps) {
  return <SheetFrame {...props} />;
}
SheetRoot.displayName = 'Sheet';

interface SheetFrameProps extends Omit<SheetProps, 'children'> {
  children?: ReactNode | ((payload: unknown) => ReactNode);
  /** Set by `Sheet.Next`: the handle its triggers open it through. */
  handle?: DrawerHandle<unknown>;
}

function SheetFrame({
  children,
  open,
  onOpenChange,
  onOpenChangeComplete,
  defaultOpen = false,
  side = 'bottom',
  dismissible = true,
  handle: drawerHandle,
}: SheetFrameProps) {
  // A sheet inside another sheet's content finds that sheet's context.
  const parent = useContext(SheetContext);
  const nested = parent !== null && !parent.inline;
  const [ownStack] = useState(createStack);
  const stack = nested && parent ? parent.stack : ownStack;
  // Held here as well as by the primitive, so a sheet opened from this one
  // can close it.
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange]
  );
  // The sheets opened from this one, so a press on the page behind them all
  // can close the whole stack. The primitive gives that press to no one
  // while a second sheet is open.
  const opened = useRef(new Set<SheetHandle>());
  const live = useRef({ isOpen, setOpen });
  live.current = { isOpen, setOpen };
  const handle = useMemo<SheetHandle>(
    () => ({
      isOpen: () => live.current.isOpen,
      closeTree: () => {
        opened.current.forEach((child) => child.closeTree());
        if (live.current.isOpen) live.current.setOpen(false);
      },
    }),
    []
  );
  useEffect(() => (nested && parent ? parent.register(handle) : undefined), [nested, parent, handle]);

  const context = useMemo<SheetContextValue>(
    () => ({
      side,
      stack,
      nested,
      inline: false,
      dismissible,
      showClose: true,
      claimClose: () => () => {},
      register: (child) => {
        opened.current.add(child);
        return () => opened.current.delete(child);
      },
      closeTree: handle.closeTree,
      hasOpenChild: () => [...opened.current].some((child) => child.isOpen()),
    }),
    [side, stack, nested, dismissible, handle]
  );

  return (
    <SheetContext.Provider value={context}>
      <Drawer.Root
        open={isOpen}
        handle={drawerHandle}
        swipeDirection={SWIPE[side]}
        disablePointerDismissal={!dismissible}
        onOpenChangeComplete={onOpenChangeComplete}
        onOpenChange={(next, details) => {
          // The primitive has a switch for a press outside and none for
          // Escape or a swipe, so those are refused here.
          if (!next && !dismissible && details.reason !== 'close-press' && details.reason !== 'imperative-action') {
            return;
          }
          setOpen(next);
        }}
      >
        {typeof children === 'function' ? ({ payload }: { payload: unknown }) => children(payload) : children}
      </Drawer.Root>
    </SheetContext.Provider>
  );
}

export interface SheetTriggerProps extends Omit<ComponentProps<'button'>, 'children'> {
  children?: ReactNode;
  /**
   * Your own element to be the trigger, such as a styled button. It is given
   * the click handler and the attributes that tie it to the sheet.
   */
  render?: ReactElement;
  /**
   * The `name` of a `Sheet.Next` to open instead of the sheet this trigger is
   * in. Any button in a sheet can open the next one this way, wherever it sits.
   */
  to?: string;
  /**
   * Handed to the `Sheet.Next` that `to` names, as the argument of its
   * children function. Use it to open one sheet for every row of a list.
   */
  payload?: unknown;
}

/**
 * What opens a sheet: its own, or with `to`, the `Sheet.Next` of that name.
 * A plain button unless `render` supplies one.
 */
function SheetTrigger({ render, children, to, payload, ...props }: SheetTriggerProps) {
  const sheet = useContext(SheetContext);
  if (to !== undefined) {
    if (!sheet) throw new Error('Sheet.Trigger with `to` must be used inside a <Sheet>.');
    return (
      <Drawer.Trigger handle={sheet.stack.handle(to)} payload={payload} render={render} {...props}>
        {children}
      </Drawer.Trigger>
    );
  }
  return (
    <Drawer.Trigger render={render} {...props}>
      {children}
    </Drawer.Trigger>
  );
}
SheetTrigger.displayName = 'Sheet.Trigger';

export interface SheetNextProps extends Omit<SheetContentProps, 'children' | 'inline'> {
  /** What a `Sheet.Trigger` passes as `to` to open this sheet. Unique within one stack of sheets. */
  name: string;
  /**
   * The sheet's parts. Pass a function to read the `payload` of the trigger
   * that opened it; it is `undefined` when that trigger has none.
   */
  children?: ReactNode | ((payload: any) => ReactNode);
  /** The edge it rises from. Default: the edge of the sheet it is declared in. */
  side?: SheetSide;
  /** Whether a click outside, a swipe or Escape closes it. Default true. */
  dismissible?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Called once it has finished opening or closing, after its transition has
   * ended. `false` means the exit is over, so a sheet mounted from state can
   * be unmounted.
   */
  onOpenChangeComplete?: (open: boolean) => void;
}

/**
 * A sheet opened from the one it is declared in, by any `Sheet.Trigger` whose
 * `to` is its `name`. Put it anywhere inside the first sheet's content; it
 * takes `Sheet.Content`'s props and draws its own content, so its children are
 * the header, body and footer.
 */
function SheetNext({
  name,
  children,
  side,
  dismissible = true,
  onOpenChange,
  onOpenChangeComplete,
  ...content
}: SheetNextProps) {
  const parent = useSheet('Sheet.Next');
  return (
    <SheetFrame
      handle={parent.stack.handle(name)}
      side={side ?? parent.side}
      dismissible={dismissible}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      {(payload) => (
        <SheetContent {...content}>
          {typeof children === 'function' ? <NextParts render={children} payload={payload} /> : children}
        </SheetContent>
      )}
    </SheetFrame>
  );
}
SheetNext.displayName = 'Sheet.Next';

/**
 * Calls a `Sheet.Next` children function. As a component of its own it only
 * runs once the sheet is open and its content mounted, which is when the
 * trigger has handed over its payload.
 */
function NextParts({ render, payload }: { render: (payload: any) => ReactNode; payload: unknown }) {
  return <>{render(payload)}</>;
}

export interface SheetContentProps extends Omit<ComponentProps<'div'>, 'children'> {
  children?: ReactNode;
  /**
   * Stand clear of the screen edges with every corner rounded. On by default;
   * off, the sheet meets the edges it rises from.
   */
  detached?: boolean;
  /**
   * How tall a top or bottom sheet is. `auto` fits the content; `half` and
   * `full` take that share of the screen, and `full` meets the edges.
   */
  size?: 'auto' | 'half' | 'full';
  /**
   * Show the grabber. On by default for a top or bottom sheet that a swipe
   * can close, and off when `dismissible` is.
   */
  showGrabber?: boolean;
  /**
   * Show the round close button in the top trailing corner. Default true.
   * Write a bare `<Sheet.Close />` into the sheet to place it somewhere else,
   * or set this to `false` for a sheet with no close button at all.
   */
  showClose?: boolean;
  /** Frost the page behind the sheet instead of only dimming it. */
  blur?: boolean;
  /**
   * Draw the sheet in the page instead of over it: no backdrop, no trigger,
   * always there. For previews and for a layout that shows the sheet as part
   * of a screen.
   */
  inline?: boolean;
}

/** The sheet itself, with the backdrop behind it. */
function SheetContent({
  children,
  detached = true,
  size = 'auto',
  showGrabber,
  showClose = true,
  blur = false,
  inline = false,
  className,
  ...props
}: SheetContentProps) {
  const sheet = useSheet('Sheet.Content');
  const vertical = sheet.side === 'bottom' || sheet.side === 'top';
  const slots = sheetVariants({
    side: sheet.side,
    size: vertical ? size : undefined,
    attached: !detached || (vertical && size === 'full'),
    blur,
  });
  // Bare close buttons written into the sheet. While there is one, the
  // corner button is not drawn.
  const [placed, setPlaced] = useState(0);
  const claimClose = useCallback(() => {
    setPlaced((count) => count + 1);
    return () => setPlaced((count) => count - 1);
  }, []);
  const corner = showClose && placed === 0;
  const context = useMemo(
    () => ({ ...sheet, inline, showClose: corner, claimClose }),
    [sheet, inline, corner, claimClose]
  );

  const inside = (
    <>
      {(showGrabber ?? (vertical && sheet.dismissible)) ? <div aria-hidden className={slots.grabber()} /> : null}
      {corner ? <CloseButton className={slots.closeCorner()} /> : null}
      {children}
    </>
  );

  if (inline) {
    return (
      <SheetContext.Provider value={context}>
        <div className={slots.popup({ className: ['[transform:none]', className] })} {...props}>
          {inside}
        </div>
      </SheetContext.Provider>
    );
  }

  return (
    <Drawer.Portal>
      {/* The first sheet darkens the page; one opened from it does not add a second shade. */}
      {sheet.nested ? null : (
        <Drawer.Backdrop
          className={slots.backdrop()}
          // With a second sheet open, a press here is outside both, and closes both.
          onClick={() => {
            if (sheet.hasOpenChild()) sheet.closeTree();
          }}
        />
      )}
      <Drawer.Viewport className={slots.viewport()}>
        <Drawer.Popup className={slots.popup({ className: [vertical && slots.stacked(), className] })} {...props}>
          {/* The popup is portalled out from under the provider, so the
              context is given again for the parts inside it. */}
          <SheetContext.Provider value={context}>{inside}</SheetContext.Provider>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  );
}
SheetContent.displayName = 'Sheet.Content';

export interface SheetHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The heading. In an open sheet it is also what the sheet is announced as. */
  title?: ReactNode;
  /** A line under the heading. */
  description?: ReactNode;
}

/**
 * The heading block. It leaves room for the close button beside the title,
 * so the two share the top line instead of stacking.
 */
function SheetHeader({
  title,
  description,
  className,
  children,
  render,
  ...props
}: SheetHeaderProps & RenderProp<'div'>) {
  const { showClose } = useSheet('Sheet.Header');
  const slots = sheetVariants();
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps(
      {
        className: slots.header({ className: [showClose && 'pe-14', className] }),
        children: (
          <>
            {title !== undefined ? <SheetTitle>{title}</SheetTitle> : null}
            {description !== undefined ? <SheetDescription>{description}</SheetDescription> : null}
            {children}
          </>
        ),
      },
      props
    ),
  });
}
SheetHeader.displayName = 'Sheet.Header';

export interface SheetTitleProps extends ComponentProps<'h2'> {}

/** The sheet's name, announced when it opens. */
function SheetTitle({ className, ...props }: SheetTitleProps) {
  const { inline } = useSheet('Sheet.Title');
  const slots = sheetVariants();
  if (inline) return <h2 className={slots.title({ className })} {...props} />;
  return <Drawer.Content render={<Drawer.Title className={slots.title({ className })} {...props} />} />;
}
SheetTitle.displayName = 'Sheet.Title';

export interface SheetDescriptionProps extends ComponentProps<'p'> {}

/** A sentence under the title, read out after it. */
function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  const { inline } = useSheet('Sheet.Description');
  const slots = sheetVariants();
  if (inline) return <p className={slots.description({ className })} {...props} />;
  return <Drawer.Content render={<Drawer.Description className={slots.description({ className })} {...props} />} />;
}
SheetDescription.displayName = 'Sheet.Description';

export interface SheetBodyProps extends ComponentProps<'div'> {}

/**
 * The part that scrolls. The header and footer stay put while it moves, and
 * the scrollbar is a thin drawn thumb that shows while the content is moving.
 */
function SheetBody({ className, children, ...props }: SheetBodyProps) {
  const { inline } = useSheet('Sheet.Body');
  const slots = sheetVariants();
  const content = (
    <ScrollArea.Content className={slots.bodyContent({ className })} {...props}>
      {children}
    </ScrollArea.Content>
  );
  return (
    <ScrollArea.Root className={slots.body()}>
      <ScrollArea.Viewport className={slots.bodyViewport()}>
        {inline ? content : <Drawer.Content render={content} />}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="vertical" className={slots.scrollbar()}>
        <ScrollArea.Thumb className={slots.thumb()} />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
SheetBody.displayName = 'Sheet.Body';

export interface SheetFooterProps extends ComponentProps<'div'> {}

/** The actions, stacked full width at the bottom of the sheet. */
function SheetFooter({ className, ...props }: SheetFooterProps) {
  const { inline } = useSheet('Sheet.Footer');
  const slots = sheetVariants();
  const footer = <div className={slots.footer({ className })} {...props} />;
  return inline ? footer : <Drawer.Content render={footer} />;
}
SheetFooter.displayName = 'Sheet.Footer';

export interface SheetCloseProps extends ComponentProps<'button'> {
  /**
   * Your own element to close the sheet with, such as a Cancel button.
   * Without it, and without children, this is the round close button, drawn
   * where it is written in place of the one in the corner.
   */
  render?: ReactElement;
  /** Draw the round close button. A `Sheet.Close` with nothing inside it already is one. */
  icon?: boolean;
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Closes the sheet. Works even when `dismissible` is off. Written bare, it is
 * the round close button, and the sheet stops drawing its own in the corner.
 */
function SheetClose({ render, icon = false, children, ...props }: SheetCloseProps) {
  const sheet = useSheet('Sheet.Close');
  const bare = icon || (render === undefined && children === undefined);
  const { claimClose } = sheet;
  useIsomorphicLayoutEffect(() => (bare ? claimClose() : undefined), [bare, claimClose]);
  if (bare) return <CloseButton {...props} />;
  if (sheet.inline) {
    return (
      <button type="button" data-slot="sheet-close" {...props}>
        {children}
      </button>
    );
  }
  return (
    <Drawer.Close data-slot="sheet-close" render={render} {...props}>
      {children}
    </Drawer.Close>
  );
}
SheetClose.displayName = 'Sheet.Close';

/** The round button with a cross in it. */
function CloseButton({ className, 'aria-label': label = 'Close', ...props }: ComponentProps<'button'>) {
  const { inline } = useSheet('Sheet.Close');
  const slots = sheetVariants();
  const glyph = (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
  const shared = { 'data-slot': 'sheet-close', 'aria-label': label, className: slots.close({ className }), ...props };
  if (inline) {
    return (
      <button type="button" {...shared}>
        {glyph}
      </button>
    );
  }
  return <Drawer.Close {...shared}>{glyph}</Drawer.Close>;
}

/* ----------------------------------------------------------------- slides */

interface SlidesContextValue {
  snap: boolean;
  count: number;
  current: number;
  choose(index: number): void;
  /** Set when pressing a slide chooses it. */
  pressable: boolean;
}

const SlidesContext = createContext<SlidesContextValue | null>(null);

/** The rounded frame of a slide: the slide itself in a deck, inside its row in a column. */
const frameOf = (slide: HTMLElement) => slide.querySelector<HTMLElement>('[data-slide-frame]') ?? slide;
const SlideIndexContext = createContext(0);

function reduceMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface SheetSlidesProps extends Omit<ComponentProps<'div'>, 'onChange'> {
  /**
   * `true` makes it a deck: each slide fills the height, and a scroll
   * glides to the next one. `false` makes it a numbered column of smaller
   * slides that scrolls freely. Default `true`.
   */
  snap?: boolean;
  /** The current slide, counted from 0, when the caller holds it. Setting it scrolls that slide into view. */
  index?: number;
  /** The slide to start on, when the caller does not hold it. Default `0`. */
  defaultIndex?: number;
  /**
   * Called with the new index when the current slide changes: scrolled to
   * in a deck, pressed in a column. In a column, passing it makes each
   * slide a button.
   */
  onIndexChange?: (index: number) => void;
  /** Show "3 / 8" under the current slide. Default: on in a deck. */
  counter?: boolean;
  /** The shape of a slide in a column, as a CSS aspect ratio. Default `16 / 9`. */
  aspect?: string;
}

/**
 * A column of rounded slides in place of `Sheet.Body`: a deck that moves one
 * slide at a time, or with `snap={false}`, a numbered column to choose from.
 */
function SheetSlides({
  snap = true,
  index,
  defaultIndex = 0,
  onIndexChange,
  counter,
  aspect = '16 / 9',
  className,
  style,
  children,
  'aria-label': label = 'Slides',
  ...props
}: SheetSlidesProps) {
  const slots = sheetVariants();
  const viewport = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const count = slides.length;
  const [internal, setInternal] = useState(defaultIndex);
  const current = Math.min(Math.max(index ?? internal, 0), Math.max(count - 1, 0));
  const live = useRef({ current, onIndexChange, controlled: index !== undefined });
  live.current = { current, onIndexChange, controlled: index !== undefined };

  const slideAt = (at: number) =>
    viewport.current?.querySelectorAll<HTMLElement>('[data-slot=sheet-slide]')[at] ?? null;
  // Scrolls the slides alone. `scrollIntoView` would move every scroller
  // above them too, the page included when a sheet is drawn inline.
  const reveal = useCallback(
    (at: number, smooth: boolean) => {
      const root = viewport.current;
      const slide = slideAt(at);
      if (!root || !slide) return;
      const box = root.getBoundingClientRect();
      const frame = frameOf(slide).getBoundingClientRect();
      const above = frame.top - box.top;
      const below = frame.bottom - box.bottom;
      const by = snap ? above - (box.height - frame.height) / 2 : above < 0 ? above - 8 : below > 0 ? below + 8 : 0;
      if (by === 0) return;
      const behavior = smooth && !reduceMotion() ? 'smooth' : 'auto';
      if (!snap) {
        root.scrollBy({ top: by, behavior });
        return;
      }
      // A deck stops at every slide on the way, which is right for a hand
      // and wrong for Home or End. Snapping is off for the length of a jump.
      root.style.scrollSnapType = 'none';
      root.scrollBy({ top: by, behavior });
      let restored = false;
      const restore = () => {
        if (restored) return;
        restored = true;
        root.style.scrollSnapType = '';
      };
      if (behavior === 'smooth' && 'onscrollend' in window) {
        root.addEventListener('scrollend', restore, { once: true });
        window.setTimeout(restore, 1200);
      } else {
        requestAnimationFrame(restore);
      }
    },
    [snap]
  );

  // The slide last brought into view. One that became current by being
  // scrolled to is already in view, and must not be scrolled to again: that
  // would pull a deck back to it in the middle of a longer scroll.
  const shown = useRef<number | null>(null);

  const settle = useCallback((next: number) => {
    shown.current = next;
    if (next === live.current.current) return;
    if (!live.current.controlled) setInternal(next);
    live.current.onIndexChange?.(next);
  }, []);

  // A deck's current slide is the one most in view.
  useEffect(() => {
    const root = viewport.current;
    if (!snap || !root || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) settle(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { root, threshold: 0.6 }
    );
    root.querySelectorAll('[data-slot=sheet-slide]').forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [snap, count, settle]);

  // Opens on the current slide, and follows `index` when it is set from outside.
  useEffect(() => {
    const first = shown.current === null;
    if (!first && shown.current === current) return;
    shown.current = current;
    if (first && current === 0) return;
    const box = viewport.current?.getBoundingClientRect();
    const slide = slideAt(current);
    const frame = slide ? frameOf(slide).getBoundingClientRect() : undefined;
    const visible = box && frame && frame.top >= box.top - 1 && frame.bottom <= box.bottom + 1;
    // A deck that scrolled there by itself is already on it.
    if (!visible || (first && snap)) reveal(current, !first);
  }, [current, reveal, snap]);

  const go = (next: number) => {
    const at = Math.min(Math.max(next, 0), count - 1);
    if (snap) reveal(at, true);
    else {
      settle(at);
      reveal(at, true);
      slideAt(at)?.querySelector<HTMLElement>('button')?.focus();
    }
  };
  const goNow = useRef(go);
  goNow.current = go;

  /*
   * A wheel or a trackpad turns a deck one slide per gesture. Left to the
   * browser, a slow scroll drifts part of the way, eases off and springs
   * back, and a fast one runs past several slides. Here a deliberate scroll
   * glides to the next slide, and the rest of the same gesture, the
   * trackpad's momentum included, is absorbed rather than fought. A touch
   * screen keeps the browser's own snapping, which follows the finger.
   */
  useEffect(() => {
    const root = viewport.current;
    if (!snap || !root) return;
    let pending = 0;
    let lastWheel = 0;
    let lockedUntil = 0;
    const onWheel = (event: WheelEvent) => {
      // Sideways scrolling and pinch-zoom are not turns.
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      if (now < lockedUntil) {
        // Still the same gesture: keep it from turning a second slide.
        lockedUntil = Math.max(lockedUntil, now + 140);
        return;
      }
      if (gap > 200) pending = 0;
      pending += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      if (Math.abs(pending) < 24) return;
      const step = Math.sign(pending);
      pending = 0;
      lockedUntil = now + 500;
      goNow.current(live.current.current + step);
    };
    root.addEventListener('wheel', onWheel, { passive: false });
    return () => root.removeEventListener('wheel', onWheel);
  }, [snap]);

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)
        ? 1
        : event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey)
          ? -1
          : 0;
    if (step !== 0) {
      event.preventDefault();
      go(current + step);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      go(event.key === 'Home' ? 0 : count - 1);
    }
  };

  const context = useMemo<SlidesContextValue>(
    () => ({ snap, count, current, choose: settle, pressable: !snap && onIndexChange !== undefined }),
    [snap, count, current, settle, onIndexChange]
  );

  return (
    <SlidesContext.Provider value={context}>
      <ScrollArea.Root
        data-slot="sheet-slides"
        data-snap={snap ? '' : undefined}
        className={slots.slides({ className })}
        style={{ ...style, ['--slide-aspect' as string]: aspect } as CSSProperties}
        {...props}
      >
        <ScrollArea.Viewport
          ref={viewport}
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label={label}
          onKeyDown={keys}
          className={slots.slidesViewport({
            className: snap ? 'min-h-[min(60dvh,32rem)] snap-y snap-mandatory [container-type:size]' : undefined,
          })}
        >
          <ScrollArea.Content className={slots.slidesContent({ className: snap ? 'py-1.5' : 'gap-2 pb-3 pt-1' })}>
            {slides.map((slide, at) => (
              <SlideIndexContext.Provider key={at} value={at}>
                {slide}
              </SlideIndexContext.Provider>
            ))}
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical" className={slots.scrollbar()}>
          <ScrollArea.Thumb className={slots.thumb()} />
        </ScrollArea.Scrollbar>
        {(counter ?? snap) && count > 1 ? (
          <div data-slot="sheet-slides-counter" aria-hidden="true" className={slots.counter()}>
            {current + 1} / {count}
          </div>
        ) : null}
      </ScrollArea.Root>
    </SlidesContext.Provider>
  );
}
SheetSlides.displayName = 'Sheet.Slides';

export interface SheetSlideProps extends ComponentProps<'div'> {
  /**
   * What a screen reader calls it, after its place: "3 of 8, Harbour at
   * dawn". An image's `alt` usually says it already.
   */
  label?: string;
  /** Its shape in a column, overriding `Sheet.Slides`' `aspect`. */
  aspect?: string;
}

/** One slide: a rounded frame that fills with an image, a video or anything drawn. */
function SheetSlide({
  label,
  aspect,
  className,
  style,
  children,
  render,
  ...props
}: SheetSlideProps & RenderProp<'div'>) {
  const slides = useContext(SlidesContext);
  if (!slides) throw new Error('Sheet.Slide must be used inside <Sheet.Slides>.');
  const at = useContext(SlideIndexContext);
  const slots = sheetVariants();
  const place = `${at + 1} of ${slides.count}`;
  const selected = at === slides.current;
  const name = label ? `${place}, ${label}` : place;
  const frameClass = slots.slide({
    className: [
      slides.snap
        ? 'h-[calc(100cqh-0.75rem)] snap-center'
        : // In a column a slide sits on the sheet's own colour, so it takes the
          // theme's border as a real edge, and a shadow to stand off the sheet.
          'aspect-(--slide-aspect) rounded-[14px] shadow-xs ring-1 ring-border transition-shadow duration-150 after:hidden',
      !slides.snap && !selected && slides.pressable && 'group-hover/slide:ring-foreground/25',
      // Chosen in a column: a ring in the info colour, the theme's colour for
      // something switched on, clear of the slide's edge.
      !slides.snap && selected && 'shadow-none ring-2 ring-[var(--info)] ring-offset-2 ring-offset-popover',
      className,
    ],
  });
  const frameStyle = aspect ? { ...style, aspectRatio: aspect } : style;

  const frame = (
    <div data-slide-frame="" data-current={selected ? '' : undefined} className={frameClass} style={frameStyle}>
      {children}
    </div>
  );

  // Called before the branch below, so a prop that changes later cannot change the hook count.
  const rendered = useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps(
      {
        'data-slot': 'sheet-slide',
        'data-index': at,
        'data-selected': selected ? '' : undefined,
        className: slots.slideRow(),
        children: (
          <>
            <span
              aria-hidden="true"
              className={slots.slideNumber({ className: selected ? 'text-[var(--info)]' : undefined })}
            >
              {at + 1}
            </span>
            {slides.pressable ? (
              <button
                type="button"
                aria-label={label ? name : `Slide ${place}`}
                aria-current={selected ? 'true' : undefined}
                className={slots.slideButton()}
                onClick={() => slides.choose(at)}
              >
                {frame}
              </button>
            ) : (
              <div role="group" aria-roledescription="slide" aria-label={name}>
                {frame}
              </div>
            )}
          </>
        ),
      },
      props
    ),
  });
  // In a deck the slide is the frame, so the observer that finds the current
  // one has a box to watch.
  if (slides.snap) {
    return (
      <div
        data-slot="sheet-slide"
        data-slide-frame=""
        data-index={at}
        data-current={selected ? '' : undefined}
        role="group"
        aria-roledescription="slide"
        aria-label={name}
        className={frameClass}
        style={frameStyle}
        {...props}
      >
        {children}
      </div>
    );
  }
  return rendered;
}
SheetSlide.displayName = 'Sheet.Slide';

export interface SheetStageProps extends ComponentProps<'div'> {}

/**
 * Wrap the app — or the part of the page a sheet belongs to — in this, and
 * the page steps back slightly while a sheet is open. Sheets opened anywhere
 * inside it take part.
 */
function SheetStage({ className, children, ...props }: SheetStageProps) {
  const slots = sheetVariants();
  return (
    <Drawer.Provider>
      <div className={slots.stage({ className })} {...props}>
        <Drawer.IndentBackground className={slots.stageBackground()} />
        <Drawer.Indent className={slots.stagePage()}>{children}</Drawer.Indent>
      </div>
    </Drawer.Provider>
  );
}
SheetStage.displayName = 'Sheet.Stage';

export const Sheet = Object.assign(SheetRoot, {
  Trigger: SheetTrigger,
  Next: SheetNext,
  Content: SheetContent,
  Header: SheetHeader,
  Title: SheetTitle,
  Description: SheetDescription,
  Body: SheetBody,
  Footer: SheetFooter,
  Close: SheetClose,
  Stage: SheetStage,
  Slides: SheetSlides,
  Slide: SheetSlide,
});

export {
  SheetTrigger,
  SheetNext,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetBody,
  SheetFooter,
  SheetClose,
  SheetStage,
  SheetSlides,
  SheetSlide,
};

// ---- inlined from PanelUI registry: nav-rail/rail.ts ----
/**
 * The arithmetic behind the rail, kept out of the component so it can be read
 * and tested on its own: where the one active pill sits, how wide the rail is,
 * and which row the arrow keys go to next.
 *
 * None of this touches a DOM node. A caller reads the boxes it already has and
 * hands over the numbers, which is what makes the behaviour testable without a
 * browser and keeps the layout effect in the component to measuring alone.
 */

/** A box in viewport coordinates, as `getBoundingClientRect` reports one. */
export interface RailRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Where the indicator is drawn, in the scrolling content of the rail. */
export interface IndicatorBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RailScroll {
  x: number;
  y: number;
}

/**
 * Places the indicator over a row.
 *
 * The difference between the two boxes is in viewport coordinates, so the
 * rail's own scroll is added back: the indicator is an absolutely positioned
 * child of the scroller and has to travel with the rows it sits over rather
 * than stay pinned to the visible edge.
 */
export function indicatorBox(
  rail: RailRect,
  item: RailRect,
  scroll: RailScroll = { x: 0, y: 0 }
): IndicatorBox {
  return {
    x: item.left - rail.left + scroll.x,
    y: item.top - rail.top + scroll.y,
    width: Math.max(item.width, 0),
    height: Math.max(item.height, 0),
  };
}

/** A width written either as pixels or as any CSS length. */
export type RailWidth = number | string;

/** The rail's width, with a number read as pixels. */
export function railWidth(collapsed: boolean, expanded: RailWidth, closed: RailWidth): string {
  const value = collapsed ? closed : expanded;
  return typeof value === 'number' ? `${Math.max(value, 0)}px` : value;
}

export type RovingKey = 'ArrowDown' | 'ArrowUp' | 'Home' | 'End';

/** Whether a key is one the rail answers with focus movement. */
export function isRovingKey(key: string): key is RovingKey {
  return key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End';
}

/**
 * The row focus should move to, or `null` when the key is not ours.
 *
 * Disabled rows are stepped over rather than landed on, and the two arrows
 * wrap at the ends: a rail is a closed loop of destinations, so continuing past
 * the last one is less surprising than stopping dead. Home and End look inward
 * from the ends so a disabled first or last row does not swallow the jump.
 */
export function rovingIndex(key: string, current: number, disabled: readonly boolean[]): number | null {
  const count = disabled.length;
  if (count === 0) return null;
  const enabled = (index: number) => disabled[index] !== true;
  const inside = current >= 0 && current < count;

  if (key === 'Home' || key === 'End') {
    const step = key === 'Home' ? 1 : -1;
    let index = key === 'Home' ? 0 : count - 1;
    for (let moves = 0; moves < count; moves += 1) {
      if (enabled(index)) return index;
      index += step;
    }
    return null;
  }

  if (key !== 'ArrowDown' && key !== 'ArrowUp') return null;
  const step = key === 'ArrowDown' ? 1 : -1;
  let index = inside ? current : step > 0 ? -1 : count;
  for (let moves = 0; moves < count; moves += 1) {
    index = (index + step + count) % count;
    if (enabled(index)) return index;
  }
  return null;
}

/**
 * What the rail needs to know about one row to move focus and the pill.
 *
 * The component reads these off the DOM; keeping the shape here is what makes
 * "which rows are reachable" and "where does the pill go" testable without a
 * browser.
 */
export interface RailRowState {
  /** It is the destination the reader is on. */
  active: boolean;
  /** It cannot be chosen, and the arrow keys step over it. */
  disabled: boolean;
  /** It is not drawn: inside a closed sub-list, or in a folded flyout that is away. */
  hidden: boolean;
  /** It owns a child list. */
  branch: boolean;
  /** Its child list is open. */
  expanded: boolean;
  /** One of its children is the active destination. */
  childActive: boolean;
  /** It sits inside a child list rather than at the top of the rail. */
  nested: boolean;
}

/** The indexes of the rows that are drawn, in the order they are read. */
export function visibleIndexes(rows: readonly RailRowState[]): number[] {
  return rows.flatMap((row, index) => (row.hidden ? [] : [index]));
}

/**
 * The row focus should move to, or `null` when there is nowhere to go.
 *
 * Hidden rows are left out entirely: a child in a closed sub-list is not a
 * place the arrow keys can reach, and Home and End land on the first and last
 * row that is actually on screen. The wrapping and disabled-row rules are the
 * same ones the rail uses everywhere else, applied to what is visible.
 */
export function rovingRow(
  key: string,
  current: number,
  rows: readonly RailRowState[]
): number | null {
  const visible = visibleIndexes(rows);
  if (visible.length === 0) return null;
  const next = rovingIndex(
    key,
    visible.indexOf(current),
    visible.map((index) => rows[index]!.disabled)
  );
  return next === null ? null : visible[next]!;
}

/**
 * Where the one pill is drawn.
 *
 * A visible active row wins. When the only active destination is a child in a
 * closed list, its parent holds the pill instead: the reader still sees where
 * they are on the rail rather than losing the marker with the label. The
 * parent is a fallback, not a theft — as soon as the child is drawn it takes
 * the pill back.
 */
export function activeRowIndex(rows: readonly RailRowState[]): number | null {
  const direct = rows.findIndex((row) => row.active && !row.hidden);
  if (direct >= 0) return direct;
  const parent = rows.findIndex((row) => row.childActive && !row.hidden);
  return parent >= 0 ? parent : null;
}

/** What a movement key asks of a parent row and its child list. */
export type SubKeyAction = 'open' | 'enter' | 'close';

/**
 * The action a key takes on a row that owns a child list, or `null`.
 *
 * Right opens a closed list and steps into an open one, Left closes the list a
 * row sits in (and a parent's own list), and Escape closes either. The rail
 * only answers these keys when the row has something for them to act on, so
 * Left on a plain destination is left to the browser.
 */
export function subKeyAction(
  key: string,
  row: Pick<RailRowState, 'branch' | 'expanded' | 'nested'>
): SubKeyAction | null {
  if (key === 'ArrowRight') {
    if (!row.branch) return null;
    return row.expanded ? 'enter' : 'open';
  }
  if (key === 'ArrowLeft') {
    if (row.nested) return 'close';
    if (row.branch && row.expanded) return 'close';
    return null;
  }
  if (key === 'Escape') {
    return row.nested || row.branch ? 'close' : null;
  }
  return null;
}

/** The text of a node when it is only text, for a name that has to survive collapsing. */
export function textOf(node: unknown): string | undefined {
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') {
    const text = String(node).trim();
    return text.length > 0 ? text : undefined;
  }
  if (Array.isArray(node)) {
    const text = node
      .map((part) => textOf(part))
      .filter((part): part is string => part !== undefined)
      .join(' ')
      .trim();
    return text.length > 0 ? text : undefined;
  }
  return undefined;
}

/**
 * NavRail — the destinations of a product down one side, folded to icons when
 * the screen is narrow or the work needs the room.
 *
 * ```tsx
 * <NavRail aria-label="Main">
 *   <NavRail.Header>
 *     <NavRail.Brand icon={<LayersIcon />}>Meridian</NavRail.Brand>
 *     <NavRail.Trigger />
 *   </NavRail.Header>
 *   <NavRail.Group label="Workspace">
 *     <NavRail.Item href="/" active icon={<HomeIcon />}>Overview</NavRail.Item>
 *     <NavRail.Item href="/inbox" icon={<InboxIcon />}>
 *       Inbox <NavRail.Badge>12</NavRail.Badge>
 *     </NavRail.Item>
 *   </NavRail.Group>
 *   <NavRail.Footer>…</NavRail.Footer>
 * </NavRail>
 * ```
 *
 * ## One pill, and it travels
 *
 * The chosen destination sits on a tonal pill in the primary colour, with a
 * short accent on its leading edge. There is one pill for the whole rail, not
 * one per group, so it crosses the gap between groups when the choice does:
 * going from Inbox to Settings reads as one move down the rail rather than as
 * one row dimming while another lights.
 *
 * The pill is placed by measuring the active row in a layout effect, and kept
 * on it with a `ResizeObserver` and a `MutationObserver` as the rail changes
 * width, a label wraps or the active item changes. It is measured before paint
 * and does not animate on the first placement, so a page never opens with the
 * pill sliding in from the corner. With reduced motion the travel is skipped
 * and it is simply there.
 *
 * ## Folded, it is still a rail
 *
 * Collapsed, the rows become 40px icon squares. The active pill becomes the
 * square, the group labels become dividers, and a badge becomes a dot on the
 * corner of its icon rather than disappearing with the label. The rail's width
 * follows the state, so an app can put it in a flex row and let the content
 * take the room it gives up.
 *
 * A folded item keeps its accessible name through `label` (or its text
 * children when they are plain text), and shows the same name in a small
 * flyout on hover and focus. The visible label is `aria-hidden` while folded,
 * so a screen reader hears the row once rather than twice.
 *
 * ## Nested destinations
 *
 * A destination can own a child list with `NavRail.Sub`. The parent stays an
 * ordinary row — a link when it has an `href` — and the list is indented under
 * it, with a disclosure button that says whether it is open. Zoomed in, the
 * child rows are part of the rail's single pill and its arrow-key order; when
 * the child that is active is folded away inside a closed list, the parent
 * holds the pill so the rail still shows a place.
 *
 * Folded, the same list becomes a flyout to the side of the rail, opened by
 * hover or focus and kept out of the rail's clipping so a narrow column can
 * still show names. The parent is not the flyout's trigger in the sense a menu
 * is: the child rows are links in a real `<ul>`, and the button beside the
 * parent is a disclosure with `aria-expanded` and `aria-controls`. One level is
 * supported; a child list is not meant to contain another `NavRail.Sub`, and
 * deeper trees are the caller's own component.
 *
 * The open state is the parent's, not the rail's: `NavRail.Sub` takes
 * `defaultOpen`, or `open` and `onOpenChange` when the app holds it, and it
 * does not change when the rail folds. An open list becomes a pinned flyout
 * folded, and hover opens one without changing that state.
 *
 * ## Two weights
 *
 * `variant="tonal"`, the default, keeps the current place as a quiet primary
 * tint with a short accent bar — the right volume for a rail that is part of
 * the app's chrome and is on screen the whole time. `variant="solid"` fills the
 * row with the primary colour and sets its text in `primary-foreground`, the
 * same weight Tabs, Toolbar and Inspector give their chosen item, for an app
 * that wants the rail to speak as loudly as the rest of the collection. The
 * choice applies folded as well: the icon square, the count dot and the active
 * child in a flyout follow it.
 *
 * ## The keyboard
 *
 * Every row is an ordinary tab stop, so Tab walks the rail the way it walks
 * the rest of the page. Once focus is on a row, Up and Down move it, wrapping
 * at the ends and stepping over disabled rows; Home and End go to the first and
 * last visible row, skipping children hidden in a closed list. On a parent,
 * Right opens a closed list or steps into an open one, Left closes it, and
 * Escape closes it wherever focus is inside it. `NavRail.Trigger` is a button
 * and says whether the rail is open with `aria-expanded`.
 *
 * ## It does not collapse itself
 *
 * There is no viewport-width breakpoint here. Choosing a width on the client
 * after hydration makes a server-rendered page jump, and choosing one on the
 * server guesses the reader's window. The rail is controlled or uncontrolled
 * by `collapsed`, so the app decides, and can pass a media query or a stored
 * preference without the component having an opinion about either.
 */

/** Draws a part as another element, or composes it with a component: `render={<a href="/" />}`. */
type RenderProp_nav_rail<Tag extends RenderElementType> = { render?: useRender.ComponentProps<Tag>['render'] };

/** How loudly the active row is drawn: a quiet tint, or the primary fill. */
export type NavRailVariant = 'tonal' | 'solid';

/** What folding does: to icons, right out of the layout, or nothing at all. */
export type NavRailCollapsible = 'icon' | 'offcanvas' | 'none';

/** Which edge of the shell the rail sits on. */
export type NavRailSide = 'start' | 'end';

/** One curve for the width, the pill and the labels, so they move as one thing. */
const EASE = 'ease-[cubic-bezier(0.32,0.72,0,1)]';

/**
 * The rail's surface. `--muted` is a translucent tint in the theme, so it is
 * laid over an opaque page colour instead of being mixed with it: that keeps
 * the header and the footer able to cover the rows that scroll beneath them.
 */
const SURFACE = 'bg-background bg-[linear-gradient(var(--muted),var(--muted))]';

const navRailVariants = tv({
  slots: {
    root: [
      // Above the page beside it, so a folded label or flyout is never covered
      // by the inset.
      'group/nav-rail relative isolate z-10 flex h-full w-(--nav-rail-width) shrink-0 flex-col gap-1 overflow-y-auto overscroll-contain rounded-2xl p-2',
      `${SURFACE} text-foreground ring-1 ring-foreground/[0.045] dark:ring-foreground/[0.08]`,
      `transition-[width,opacity,visibility] duration-300 ${EASE} motion-reduce:transition-none`,
      '[scrollbar-width:thin]',
      // Folded right out of the layout, the rail keeps no width, padding or
      // surface, and leaves the tab order once the fade ends. An outside
      // trigger is what brings it back.
      'data-[collapsible=offcanvas]:data-[collapsed]:invisible data-[collapsible=offcanvas]:data-[collapsed]:w-0 data-[collapsible=offcanvas]:data-[collapsed]:gap-0 data-[collapsible=offcanvas]:data-[collapsed]:p-0 data-[collapsible=offcanvas]:data-[collapsed]:opacity-0 data-[collapsible=offcanvas]:data-[collapsed]:ring-0 data-[collapsible=offcanvas]:data-[collapsed]:pointer-events-none',
      // In a drawer, the sheet is the card: the rail fills it and takes its corners.
      'data-[mobile]:h-full data-[mobile]:w-full data-[mobile]:rounded-[inherit] data-[mobile]:p-3 data-[mobile]:ring-0',
    ],
    header: [
      `sticky top-0 z-20 flex shrink-0 items-center gap-2 rounded-t-[inherit] px-0.5 pb-1 ${SURFACE}`,
      'group-data-[collapsed]/nav-rail:flex-col group-data-[collapsed]/nav-rail:gap-1 group-data-[collapsed]/nav-rail:pb-0',
    ],
    content: 'flex min-h-0 flex-col gap-0.5',
    rail: [
      'absolute inset-y-6 z-30 hidden w-2 touch-none cursor-ew-resize rounded-full bg-transparent outline-none',
      'transition-colors duration-150 hover:bg-primary/30 focus-visible:bg-primary/30 motion-reduce:transition-none',
      'group-data-[side=start]/nav-rail:end-0 group-data-[side=end]/nav-rail:start-0',
      'group-data-[collapsible=offcanvas]/nav-rail:hidden group-data-[mobile]/nav-rail:hidden',
      'sm:block',
    ],
    brand: [
      'group/brand flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] px-1.5 py-1 text-start outline-none',
      'transition-colors duration-150',
      'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
      'group-data-[collapsed]/nav-rail:flex-none group-data-[collapsed]/nav-rail:justify-center group-data-[collapsed]/nav-rail:gap-0 group-data-[collapsed]/nav-rail:px-0',
    ],
    brandIcon:
      'flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_img]:size-full [&_img]:rounded-[inherit] [&_img]:object-cover [&_svg]:size-[18px]',
    brandLabel: [
      'min-w-0 max-w-40 truncate text-sm font-semibold tracking-[-0.01em]',
      `transition-[opacity,translate,max-width] duration-300 ${EASE} motion-reduce:transition-none`,
      'group-data-[collapsed]/nav-rail:max-w-0 group-data-[collapsed]/nav-rail:-translate-x-1 group-data-[collapsed]/nav-rail:pointer-events-none group-data-[collapsed]/nav-rail:opacity-0',
    ],
    trigger: [
      'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none',
      'transition-[background-color,color,scale] duration-150 hover:bg-foreground/[0.06] hover:text-foreground',
      'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-95 motion-reduce:transition-none',
    ],
    triggerGlyph: `size-4 transition-transform duration-300 ${EASE} motion-reduce:transition-none`,
    group: 'flex flex-col gap-0.5',
    // The heading and the divider share the row: one fades out as the other
    // fades in, so a group keeps its height folded and open.
    groupLabel: 'relative flex h-7 shrink-0 items-center overflow-hidden px-2.5',
    groupLabelText: [
      'min-w-0 flex-1 truncate text-[10px] font-semibold tracking-[0.09em] text-muted-foreground/70 uppercase',
      'transition-opacity duration-200 motion-reduce:transition-none',
      'group-data-[collapsed]/nav-rail:pointer-events-none group-data-[collapsed]/nav-rail:opacity-0',
    ],
    groupLabelDivider: [
      'pointer-events-none absolute inset-x-2 h-px rounded-full bg-border opacity-0',
      'transition-opacity duration-200 motion-reduce:transition-none',
      'group-data-[collapsed]/nav-rail:opacity-100',
    ],
    item: [
      // A row without `href` is a button, which centres its text by default.
      'group/item relative z-10 flex h-10 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-start text-sm font-medium outline-none select-none',
      'text-muted-foreground transition-colors duration-150 hover:bg-foreground/[0.05] hover:text-foreground',
      'data-active:text-foreground data-active:hover:bg-foreground/[0.03]',
      'data-[holding]:text-foreground data-[holding]:hover:bg-foreground/[0.03]',
      'data-[expanded]:bg-foreground/[0.05] data-[expanded]:text-foreground',
      // The footer is an opaque, sticky surface above the shared pill, so an
      // active destination there carries its own fill instead.
      'group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-active:bg-primary/[0.12] group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-active:hover:bg-primary/[0.12]! group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-active:ring-1 group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-active:ring-primary/20 group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-active:ring-inset',
      // A parent holding the pill for a closed or folded child is marked the
      // same way: the footer's shared indicator is hidden, so it needs its own.
      'group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-[holding]:bg-primary/[0.12] group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-[holding]:hover:bg-primary/[0.12]! group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-[holding]:ring-1 group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-[holding]:ring-primary/20 group-data-[footer-active]/nav-rail:not-data-[solid-active]:data-[holding]:ring-inset',
      'group-data-[footer-active]/nav-rail:data-solid-active:bg-primary group-data-[footer-active]/nav-rail:data-solid-active:hover:bg-primary! group-data-[footer-active]/nav-rail:data-solid-active:ring-0',
      'data-solid-active:text-primary-foreground! data-solid-active:hover:bg-transparent',
      'data-[holding]:data-solid-active:text-primary-foreground!',
      'data-disabled:pointer-events-none data-disabled:opacity-40',
      'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
      'data-[icons-only]:justify-center data-[icons-only]:gap-0 data-[icons-only]:px-0',
      'data-[nested]:h-9 data-[nested]:text-[13px]',
      // A child in a flyout has no pill behind it, so it carries its own
      // active weight: the same tint, ring and solid fill the rail gives the
      // row it draws the pill over.
      'data-[flyout]:data-active:bg-primary/[0.12] data-[flyout]:data-active:ring-1 data-[flyout]:data-active:ring-primary/20 data-[flyout]:data-active:ring-inset',
      'data-[flyout]:data-solid-active:bg-primary data-[flyout]:data-solid-active:ring-0',
    ],
    icon: [
      'flex size-5 shrink-0 items-center justify-center text-muted-foreground',
      'transition-colors duration-150 group-hover/item:text-foreground group-data-[active]/item:text-primary',
      'group-data-[solid-active]/item:text-primary-foreground!',
      'group-data-[nested]/item:[&_svg]:size-4',
      // The parent of the active child is tinted rather than pilled: it is a
      // sign that the current page is under it, not a second current place.
      'group-data-[child-active]/item:text-primary',
      '[&_svg]:pointer-events-none [&_svg]:size-[18px]',
    ],
    label: [
      'min-w-0 max-w-full flex-1 truncate whitespace-nowrap',
      `transition-[opacity,translate,max-width] duration-300 ${EASE} motion-reduce:transition-none`,
      'group-data-[icons-only]/item:max-w-0 group-data-[icons-only]/item:-translate-x-1 group-data-[icons-only]/item:pointer-events-none group-data-[icons-only]/item:opacity-0',
    ],
    badges: [
      'pointer-events-none ms-auto flex shrink-0 items-center gap-1',
      'group-data-[icons-only]/item:absolute group-data-[icons-only]/item:end-0.5 group-data-[icons-only]/item:top-0.5 group-data-[icons-only]/item:ms-0',
      'group-data-[icons-only]/item:[&>*+*]:hidden',
    ],
    badge: [
      'inline-flex h-5 min-w-5 shrink-0 items-center justify-center overflow-hidden rounded-full px-1.5',
      'bg-foreground/[0.07] text-[11px] font-medium text-muted-foreground tabular-nums',
      'transition-colors duration-150 group-data-[active]/item:bg-primary/15 group-data-[active]/item:text-foreground',
      'group-data-[solid-active]/item:bg-primary-foreground/20! group-data-[solid-active]/item:text-primary-foreground!',
      'group-data-[icons-only]/item:group-data-[solid-active]/item:bg-primary-foreground!',
      // Folded, the count is a dot: the label is gone and a number would have
      // nowhere to sit, but the fact that something is waiting still reads.
      'group-data-[icons-only]/item:size-2 group-data-[icons-only]/item:min-w-0 group-data-[icons-only]/item:bg-primary group-data-[icons-only]/item:p-0 group-data-[icons-only]/item:text-[0px] group-data-[icons-only]/item:text-transparent',
    ],
    tooltip: [
      'pointer-events-none fixed z-50 origin-left -translate-y-1/2',
      'rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background shadow-md',
    ],
    // A parent and its child list. The wrapper is what the flyout is positioned
    // against, and what hover and focus are read from.
    branch: 'group/branch relative flex w-full flex-col',
    toggle: [
      'absolute end-1 top-5 z-20 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground/70 outline-none',
      'transition-[opacity,background-color,color,scale] duration-150 hover:bg-foreground/[0.06] hover:text-foreground',
      'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-95 motion-reduce:transition-none',
      'group-data-[solid-active]/branch:text-primary-foreground/80',
    ],
    chevron: `size-3.5 shrink-0 opacity-70 transition-transform duration-200 ${EASE} motion-reduce:transition-none`,
    descendantDot: 'size-1.5 shrink-0 rounded-full bg-primary group-data-[icons-only]/item:hidden',
    // Inline, the list unfolds by grid rows so its height travels rather than
    // popping. Folded, the same element becomes the flyout beside the rail,
    // with the tooltip's fade and scale.
    sub: [
      'grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-200',
      `${EASE} motion-reduce:transition-none`,
      'data-[open]:grid-rows-[1fr] data-[open]:opacity-100',
      'group-data-[collapsed]/nav-rail:pointer-events-none group-data-[collapsed]/nav-rail:fixed group-data-[collapsed]/nav-rail:top-0 group-data-[collapsed]/nav-rail:z-50 group-data-[collapsed]/nav-rail:grid-rows-[1fr] group-data-[collapsed]/nav-rail:origin-left group-data-[collapsed]/nav-rail:scale-95 group-data-[collapsed]/nav-rail:ps-2 group-data-[collapsed]/nav-rail:pe-0 group-data-[collapsed]/nav-rail:opacity-0 group-data-[collapsed]/nav-rail:transition-[opacity,scale] group-data-[collapsed]/nav-rail:duration-150',
      'group-data-[side=end]/nav-rail:group-data-[collapsed]/nav-rail:ps-0 group-data-[side=end]/nav-rail:group-data-[collapsed]/nav-rail:pe-2',
      'group-data-[collapsed]/nav-rail:data-[visible]:pointer-events-auto group-data-[collapsed]/nav-rail:data-[visible]:scale-100 group-data-[collapsed]/nav-rail:data-[visible]:opacity-100',
    ],
    subPanel: [
      'min-h-0 overflow-hidden',
      // The flyout's own surface, kept on the inner element so the outer one
      // can stay the transition and arrow-key container.
      'group-data-[collapsed]/nav-rail:min-w-52 group-data-[collapsed]/nav-rail:max-h-[calc(100dvh-1rem)] group-data-[collapsed]/nav-rail:overflow-y-auto group-data-[collapsed]/nav-rail:rounded-xl group-data-[collapsed]/nav-rail:border group-data-[collapsed]/nav-rail:border-border group-data-[collapsed]/nav-rail:bg-popover group-data-[collapsed]/nav-rail:p-1 group-data-[collapsed]/nav-rail:text-popover-foreground group-data-[collapsed]/nav-rail:shadow-lg',
    ],
    // A folded child list is shown away from the rail, where the parent's row
    // is no longer beside it: its name and mark head the flyout, so the
    // children are never shown without the branch they belong to.
    subHeader: [
      'hidden items-center gap-2 border-b border-border/60 px-2 pb-1.5 pt-1',
      'group-data-[collapsed]/nav-rail:flex',
    ],
    subHeaderIcon: 'flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5',
    subHeaderLabel:
      'min-w-0 truncate text-[10px] font-semibold tracking-[0.09em] text-muted-foreground uppercase',
    subList: [
      'flex flex-col gap-0.5',
      // The indent and the rule are what make a child read as subordinate
      // rather than as a row that happens to be smaller.
      'ms-2.5 border-s border-border/60 ps-2',
      'group-data-[collapsed]/nav-rail:ms-0 group-data-[collapsed]/nav-rail:border-s-0 group-data-[collapsed]/nav-rail:ps-0',
    ],
    subEntry: 'flex w-full min-w-0',
    separator: 'mx-1.5 h-px shrink-0 rounded-full bg-border group-data-[collapsed]/nav-rail:mx-0.5',
    footer: [
      `sticky bottom-0 z-20 mt-auto flex shrink-0 flex-col gap-0.5 rounded-b-[inherit] pt-1 ${SURFACE}`,
    ],
    inset: [
      'relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-background ring-1 ring-border/70',
    ],
    provider: 'group/nav-rail-shell flex min-h-svh w-full',
    // One pill for the whole rail. The accent is its own small bar so the fill
    // can stay a tint rather than a solid block of colour.
    indicator: [
      'pointer-events-none absolute top-(--indicator-y) left-(--indicator-x) z-0 h-(--indicator-h) w-(--indicator-w) rounded-[10px]',
      'bg-primary/[0.12] opacity-0 ring-1 ring-primary/20 ring-inset',
      'group-data-[footer-active]/nav-rail:hidden',
      'group-data-[variant=solid]/nav-rail:bg-primary group-data-[variant=solid]/nav-rail:ring-0',
      "group-data-[collapsed]/nav-rail:before:hidden group-data-[variant=solid]/nav-rail:before:hidden",
      "before:absolute before:inset-y-2.5 before:start-1 before:w-[3px] before:rounded-full before:bg-primary before:content-['']",
      'data-ready:opacity-100',
      'data-ready:transition-[left,top,width,height] data-ready:duration-300 data-ready:ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
    ],
  },
});

export interface NavRailContextValue {
  /** Whether the rail is folded. In a drawer this is always `false`. */
  collapsed: boolean;
  variant: NavRailVariant;
  collapsible: NavRailCollapsible;
  side: NavRailSide;
  /** Whether the rail is drawn as a drawer rather than in the layout. */
  mobile: boolean;
  /** Whether the viewport is below the shell's mobile breakpoint. */
  isMobile: boolean;
  /** Whether the drawer is open. */
  mobileOpen: boolean;
  setCollapsed(next: boolean): void;
  setMobileOpen(open: boolean): void;
  toggle(): void;
}

const NavRailContext = createContext<NavRailContextValue | null>(null);

/**
 * Reads the rail's state from inside a `NavRail.Provider` or a `NavRail`.
 *
 * Use it for a trigger in the page's own chrome, beside the rail: a menu
 * button in the top bar, a keyboard hint, a stored preference.
 */
export function useNavRail(): NavRailContextValue {
  const context = useContext(NavRailContext);
  if (!context) throw new Error('useNavRail must be used inside a <NavRail.Provider> or a <NavRail>.');
  return context;
}

function useNavRailPart(part: string): NavRailContextValue {
  const context = useContext(NavRailContext);
  if (!context) throw new Error(`${part} must be used inside a <NavRail>.`);
  return context;
}

/**
 * Whether the viewport is below a breakpoint, read in a way that is safe for a
 * server render: the server draws the wide layout, and the first client frame
 * corrects it without a hydration mismatch.
 */
function useIsBelow(breakpoint: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined') return () => {};
      const query = window.matchMedia(`(width < ${breakpoint})`);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    [breakpoint]
  );
  const read = useCallback(
    () => typeof window !== 'undefined' && window.matchMedia(`(width < ${breakpoint})`).matches,
    [breakpoint]
  );
  return useSyncExternalStore(subscribe, read, () => false);
}

interface NavRailSubContextValue {
  /** Whether the child list is logically open. */
  open: boolean;
  /** Whether it is drawn: open inline, or showing as a flyout. */
  visible: boolean;
  /** The id of the `<ul>`, for the disclosure's `aria-controls`. */
  listId: string;
  /** The parent's accessible name, used to name the list. */
  name?: string;
  /** The parent's mark, shown at the head of a folded flyout. */
  icon?: ReactNode;
  /** Whether the rail is folded, so the children live in a flyout. */
  folded: boolean;
  /** Opens or closes the list from the parent row. */
  toggle(): void;
}

const NavRailSubContext = createContext<NavRailSubContextValue | null>(null);

/** True for an item drawn inside a child list, so it is indented and quieter. */
const NavRailNestedContext = createContext(false);

/** True for an item drawn inside a folded flyout, where it keeps its label. */
const NavRailFlyoutContext = createContext(false);

const useIsomorphicLayoutEffect_nav_rail = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Sets `inert` on an element while it is out of sight.
 *
 * Passed as a prop, a boolean would be written differently by different React
 * versions; set on the node, it is the attribute the browser reads.
 */
function useInert<T extends HTMLElement>(inert: boolean) {
  const ref = useRef<T>(null);
  useIsomorphicLayoutEffect_nav_rail(() => {
    ref.current?.toggleAttribute('inert', inert);
  }, [inert]);
  return ref;
}

/**
 * Whether a `NavRail.Sub`'s direct children include the active destination.
 *
 * Only the elements the caller passes are read: a child drawn by a wrapper
 * component cannot be seen here, and the parent simply goes without its
 * secondary marker. One level is the supported shape.
 */
function subHasActive(sub: ReactElement): boolean {
  const children = (sub.props as { children?: ReactNode }).children;
  return Children.toArray(children).some(
    (child) => isValidElement(child) && (child.props as { active?: boolean }).active === true
  );
}

/**
 * Reads a row's state for focus movement and the pill.
 *
 * A child in a folded flyout is not part of the rail's own order: the flyout
 * has its own reading order when focus is inside it, and the pill stays on the
 * parent in the rail.
 */
function railRowState(row: HTMLElement, collapsed: boolean): RailRowState {
  const branch = row.closest<HTMLElement>('[data-slot="nav-rail-branch"]');
  const owns = branch !== null && row.parentElement === branch;
  const sub = owns ? branch.querySelector<HTMLElement>(':scope > [data-slot="nav-rail-sub"]') : null;
  const container = row.closest<HTMLElement>('[data-slot="nav-rail-sub"]');
  const hidden = container ? collapsed || !container.hasAttribute('data-open') : false;
  return {
    active: row.hasAttribute('data-active'),
    disabled: row.getAttribute('aria-disabled') === 'true' || row.hasAttribute('disabled'),
    hidden,
    branch: owns,
    expanded: sub?.hasAttribute('data-open') ?? false,
    childActive: row.hasAttribute('data-child-active'),
    nested: container !== null,
  };
}

export interface NavRailProps extends Omit<ComponentProps<'nav'>, 'className'> {
  /** Whether the rail is folded. Pass it with `onCollapsedChange` to hold the state yourself. */
  collapsed?: boolean;
  /** Whether it starts folded, when the caller does not hold it. Default `false`. */
  defaultCollapsed?: boolean;
  /** Called when the rail asks to fold or unfold. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Its width open, as pixels or any CSS length. Default `15rem`. */
  expandedWidth?: number | string;
  /** Its width folded, as pixels or any CSS length. Default `3.5rem`. */
  collapsedWidth?: number | string;
  /**
   * What folding does. `icon` keeps a column of icon squares, `offcanvas`
   * takes the rail out of the layout entirely, and `none` keeps it open and
   * ignores the fold entirely. Default `icon`.
   */
  collapsible?: NavRailCollapsible;
  /** Which edge of the shell it sits on, for the rail handle and the drawer. Default `start`. */
  side?: NavRailSide;
  /**
   * How loudly the active row is drawn. `tonal` is a quiet primary tint with an
   * accent bar; `solid` is the primary fill and `primary-foreground` text that
   * Tabs, Toolbar and Inspector use. Default `tonal`.
   */
  variant?: NavRailVariant;
  className?: string;
}

/**
 * The rail. It is a `<nav>` landmark, so give it an `aria-label` that says
 * which set of destinations it holds when the page has more than one.
 */
function NavRailRoot({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  expandedWidth = '15rem',
  collapsedWidth = '3.5rem',
  collapsible = 'icon',
  side = 'start',
  variant = 'tonal',
  className,
  style,
  children,
  render,
  'aria-label': ariaLabel = 'Navigation',
  ...props
}: NavRailProps & RenderProp_nav_rail<'nav'>) {
  const slots = navRailVariants();
  // A `NavRail.Provider` around the rail owns the state, so the trigger in the
  // page's top bar and the rail agree. Without one, the rail is its own owner,
  // which keeps a single stand-alone rail as simple as it was.
  const shared = useContext(NavRailContext);
  const [inner, setInner] = useState(defaultCollapsed);
  const [innerMobileOpen, setInnerMobileOpen] = useState(false);
  const ownCollapsed = collapsedProp ?? inner;

  // One live object, so a callback written on the first render still sees the
  // state and handlers from the last one.
  const live = useRef({ collapsed: ownCollapsed, controlled: collapsedProp !== undefined, onCollapsedChange });
  // Written after commit, so a render React throws away never leaves its
  // values behind for the next click to read.
  useIsomorphicLayoutEffect_nav_rail(() => {
    live.current = { collapsed: ownCollapsed, controlled: collapsedProp !== undefined, onCollapsedChange };
  });

  const setOwnCollapsed = useCallback((next: boolean) => {
    if (!live.current.controlled) setInner(next);
    if (next !== live.current.collapsed) live.current.onCollapsedChange?.(next);
  }, []);

  const isMobile = shared?.isMobile ?? false;
  const mobileOpen = shared?.mobileOpen ?? innerMobileOpen;
  const setMobileOpen = shared?.setMobileOpen ?? setInnerMobileOpen;
  const setCollapsed = shared?.setCollapsed ?? setOwnCollapsed;
  // In a drawer the rail is always drawn open; `none` never folds at all.
  const mobile = isMobile && collapsible !== 'none';
  const collapsed = mobile || collapsible === 'none' ? false : (shared?.collapsed ?? ownCollapsed);
  const closed = collapsed;

  const toggle = useCallback(() => {
    if (mobile) setMobileOpen(!mobileOpen);
    else if (collapsible !== 'none') setCollapsed(!closed);
  }, [mobile, mobileOpen, setMobileOpen, collapsible, setCollapsed, closed]);

  const context = useMemo<NavRailContextValue>(
    () => ({
      collapsed,
      variant,
      collapsible,
      side,
      mobile,
      isMobile,
      mobileOpen,
      setMobileOpen,
      setCollapsed,
      toggle,
    }),
    [collapsed, variant, collapsible, side, mobile, isMobile, mobileOpen, setMobileOpen, setCollapsed, toggle]
  );

  const root = useRef<HTMLElement | null>(null);
  // The drawer mounts its navigation after the first render, and crossing the
  // breakpoint swaps one element for another. A callback ref is what tells the
  // indicator to bind again when that happens, whatever caused it.
  const [rootElement, setRootElement] = useState<HTMLElement | null>(null);
  const setRoot = useCallback((node: HTMLElement | null) => {
    root.current = node;
    setRootElement(node);
  }, []);
  const indicator = useRef<HTMLSpanElement>(null);

  /*
   * The pill is measured rather than drawn per row: one element, moved onto
   * whichever row is active. Its coordinates are in the rail's scrolling
   * content, so it scrolls with the rows.
   *
   * A resize of the rail or any row, and a change to which row is active, both
   * move it. The first placement is made ready on the next frame, which is
   * what keeps it from animating out of the top-left corner on mount.
   */
  useIsomorphicLayoutEffect_nav_rail(() => {
    const box = rootElement;
    const pill = indicator.current;
    if (!box || !pill) return;

    let frame = 0;
    let live = true;
    const place = () => {
      if (!live) return;
      const rows = [...box.querySelectorAll<HTMLElement>('[data-slot="nav-rail-item"]')];
      const index = activeRowIndex(rows.map((row) => railRowState(row, collapsed)));
      const active = index === null ? null : rows[index];
      if (!active) {
        pill.removeAttribute('data-ready');
        box.removeAttribute('data-footer-active');
        return;
      }
      // The footer is opaque and sticky, so the shared pill cannot show
      // through it; the active row there carries its own fill instead.
      const inFooter = active.closest('[data-slot="nav-rail-footer"]') !== null;
      if (inFooter) box.setAttribute('data-footer-active', '');
      else box.removeAttribute('data-footer-active');
      const rail = box.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      // The pill is positioned against the rail's padding box, which starts
      // inside its border, if a caller has put one there.
      const next = indicatorBox(
        {
          top: rail.top + box.clientTop,
          left: rail.left + box.clientLeft,
          width: box.clientWidth,
          height: box.clientHeight,
        },
        { top: item.top, left: item.left, width: item.width, height: item.height },
        { x: box.scrollLeft, y: box.scrollTop }
      );
      pill.style.setProperty('--indicator-x', `${next.x}px`);
      pill.style.setProperty('--indicator-y', `${next.y}px`);
      pill.style.setProperty('--indicator-w', `${next.width}px`);
      pill.style.setProperty('--indicator-h', `${next.height}px`);
      if (!pill.hasAttribute('data-ready')) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (live) pill.setAttribute('data-ready', '');
        });
      }
    };

    const observer = new ResizeObserver(place);
    const observe = () => {
      observer.disconnect();
      observer.observe(box);
      box
        .querySelectorAll<HTMLElement>('[data-slot="nav-rail-item"]')
        .forEach((row) => observer.observe(row));
      // A child list opening changes the height of the rows below it without
      // changing any row's own box, so the list itself is measured too.
      box
        .querySelectorAll<HTMLElement>('[data-slot="nav-rail-sub"]')
        .forEach((sub) => observer.observe(sub));
    };

    observe();
    place();

    // Which row is active, and whether a child list is open, are attributes on
    // children rather than props of the rail, so a mutation is what tells the
    // pill to follow. Adding or removing rows is observed for the same reason.
    const mutations = new MutationObserver(() => {
      observe();
      place();
    });
    mutations.observe(box, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-active', 'data-open'],
    });

    // A webfont arriving after the first paint changes the width of a label.
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(place).catch(() => {});
    }

    return () => {
      live = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutations.disconnect();
    };
  }, [collapsed, rootElement]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    // A chord belongs to the browser or the system: Cmd+ArrowUp, Ctrl+Home.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const host = root.current;
    if (!host) return;

    const rows = [...host.querySelectorAll<HTMLElement>('[data-slot="nav-rail-item"]')];
    const toggle = target.closest<HTMLElement>('[data-slot="nav-rail-item-toggle"]');
    // The disclosure sits beside the row rather than inside it, since a link
    // cannot contain a button. Keyboard actions on it belong to the row it
    // belongs to.
    const row =
      target.closest<HTMLElement>('[data-slot="nav-rail-item"]') ??
      (toggle
        ? (toggle
            .closest<HTMLElement>('[data-slot="nav-rail-branch"]')
            ?.querySelector<HTMLElement>(':scope > [data-slot="nav-rail-item"]') ?? null)
        : null);
    if (!row) return;
    const current = rows.indexOf(row);
    if (current < 0) return;

    const states = rows.map((each) => railRowState(each, collapsed));
    const branch = row.closest<HTMLElement>('[data-slot="nav-rail-branch"]');
    const owns = branch !== null && row.parentElement === branch;
    const sub = owns ? branch.querySelector<HTMLElement>(':scope > [data-slot="nav-rail-sub"]') : null;

    // Right, Left and Escape act on the child list before the arrow keys do.
    // The child list opens towards the inline end, which is the left in a
    // right-to-left page, so the keys that open and close it swap with it.
    const rtl = getComputedStyle(host).direction === 'rtl';
    const key =
      rtl && event.key === 'ArrowLeft'
        ? 'ArrowRight'
        : rtl && event.key === 'ArrowRight'
          ? 'ArrowLeft'
          : event.key;
    const action = subKeyAction(key, states[current]!);
    if (action) {
      event.preventDefault();
      if (action === 'open') {
        branch?.dispatchEvent(new Event('nav-rail-sub-open'));
        // The list renders immediately, but its `inert` comes off in the
        // layout effect that follows, so focus waits one frame.
        window.requestAnimationFrame(() => {
          sub?.querySelector<HTMLElement>('[data-slot="nav-rail-item"]')?.focus();
        });
      } else if (action === 'enter') {
        sub?.querySelector<HTMLElement>('[data-slot="nav-rail-item"]')?.focus();
      } else {
        // A child closes the list it sits in and puts focus back on the row
        // that owns it; a parent closes its own list and keeps focus.
        const container = states[current]!.nested
          ? row.closest<HTMLElement>('[data-slot="nav-rail-sub"]')
          : null;
        const owner = container ? container.parentElement : branch;
        owner?.dispatchEvent(new Event('nav-rail-sub-close'));
        if (container) {
          owner?.querySelector<HTMLElement>(':scope > [data-slot="nav-rail-item"]')?.focus();
        }
      }
      return;
    }

    if (!isRovingKey(event.key)) return;

    // Folded, a child list is a flyout with its own reading order: focus inside
    // one moves within it, and focus on the rail moves over the top-level rows.
    const inside = row.closest<HTMLElement>('[data-slot="nav-rail-sub"]');
    const scoped =
      collapsed && inside
        ? states.map((state, index) => ({
            ...state,
            hidden: rows[index]!.closest('[data-slot="nav-rail-sub"]') !== inside,
          }))
        : states;
    const next = rovingRow(event.key, current, scoped);
    if (next === null) return;
    event.preventDefault();
    rows[next]?.focus();
  };

  // In the drawer, following a destination closes it. A row that only opens
  // its child list stays put; the trigger closes the drawer through its own
  // handler, which this one leaves alone.
  const onClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (!mobile) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (
      target.closest(
        '[data-slot="nav-rail-trigger"], [data-slot="nav-rail-item-toggle"], [data-slot="nav-rail-brand"]'
      )
    ) {
      return;
    }
    const row = target.closest<HTMLElement>('[data-slot="nav-rail-item"]');
    if (!row) return;
    if (row.hasAttribute('data-branch') && !row.hasAttribute('href')) return;
    setMobileOpen(false);
  };

  const nav = useRender({
    defaultTagName: 'nav',
    ref: setRoot,
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail',
        'data-collapsed': collapsed ? '' : undefined,
        'data-collapsible': collapsible,
        'data-side': side,
        'data-mobile': mobile ? '' : undefined,
        'data-variant': variant,
        'aria-label': ariaLabel,
        className: slots.root({ className }),
        style: {
          ...style,
          '--nav-rail-width': railWidth(collapsed, expandedWidth, collapsedWidth),
        } as CSSProperties,
        onKeyDown,
        onClick,
        children: (
          <>
            <NavRailContext.Provider value={context}>{children}</NavRailContext.Provider>
            <span ref={indicator} aria-hidden="true" data-slot="nav-rail-indicator" className={slots.indicator()} />
          </>
        ),
      },
      props
    ),
  });

  if (!mobile) return nav;

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen} side={side === 'end' ? 'right' : 'left'}>
      <Sheet.Content
        aria-label={ariaLabel}
        data-slot="nav-rail-drawer"
        showClose={false}
        className="w-[18rem] max-w-[85vw] bg-transparent p-0"
      >
        {nav}
      </Sheet.Content>
    </Sheet>
  );
}
NavRailRoot.displayName = 'NavRail';

export interface NavRailProviderProps extends Omit<ComponentProps<'div'>, 'className'> {
  /** Whether the rail is folded. Pass it with `onCollapsedChange` to hold the state yourself. */
  collapsed?: boolean;
  /** Whether it starts folded, when the caller does not hold it. Default `false`. */
  defaultCollapsed?: boolean;
  /** Called when the rail asks to fold or unfold. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * The key that folds and unfolds the rail with the command or control
   * modifier, or `false` for no shortcut. Default `'b'`.
   */
  shortcutKey?: string | false;
  /** Where the folded state is remembered between visits. Off by default. */
  storageKey?: string;
  /** The viewport width below which the rail is a drawer. Default `'48rem'`. */
  mobileBreakpoint?: string;
  className?: string;
}

/**
 * Holds the rail's state for a whole screen, so a trigger in the page's own
 * top bar can fold it, the keyboard shortcut works, and the saved preference
 * is read once.
 *
 * It is optional: a single stand-alone `NavRail` holds its own state. Wrap the
 * rail and the content beside it when the fold belongs to the shell.
 */
function NavRailProvider({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  shortcutKey = 'b',
  storageKey,
  mobileBreakpoint = '48rem',
  className,
  children,
  render,
  ...props
}: NavRailProviderProps & RenderProp_nav_rail<'div'>) {
  const slots = navRailVariants();
  const [inner, setInner] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useIsBelow(mobileBreakpoint);
  const collapsed = collapsedProp ?? inner;

  // One live object, so a callback written on the first render still sees the
  // state and handlers from the last one.
  const live = useRef({ collapsed, controlled: collapsedProp !== undefined, onCollapsedChange, storageKey });
  useIsomorphicLayoutEffect_nav_rail(() => {
    live.current = { collapsed, controlled: collapsedProp !== undefined, onCollapsedChange, storageKey };
  });

  // A stored preference arrives after the first paint, which is the only frame
  // where the default is drawn. A page that needs it before paint can read the
  // same key on the server and pass `collapsed`.
  useEffect(() => {
    if (!storageKey || collapsedProp !== undefined) return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === 'collapsed') setInner(true);
      else if (saved === 'open') setInner(false);
    } catch {
      // A blocked storage is not a reason to fail the page.
    }
  }, [storageKey, collapsedProp]);

  const setCollapsed = useCallback((next: boolean) => {
    if (!live.current.controlled) setInner(next);
    if (next !== live.current.collapsed) live.current.onCollapsedChange?.(next);
    // A controlled rail's state belongs to its owner; the saved value is only
    // for the case where this component is the one that keeps it.
    const key = live.current.controlled ? undefined : live.current.storageKey;
    if (key) {
      try {
        window.localStorage.setItem(key, next ? 'collapsed' : 'open');
      } catch {
        // A blocked storage is not a reason to fail the toggle.
      }
    }
  }, []);

  const toggle = useCallback(() => {
    if (isMobile) setMobileOpen((open) => !open);
    else setCollapsed(!live.current.collapsed);
  }, [isMobile, setCollapsed]);

  // The shortcut belongs to the shell, not to focus: it works from anywhere on
  // the page, but not from inside a field where the letter is being typed.
  useEffect(() => {
    if (!shortcutKey) return;
    const key = shortcutKey.toLowerCase();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== key) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target.isContentEditable) return;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      }
      event.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutKey, toggle]);

  const context = useMemo<NavRailContextValue>(
    () => ({
      collapsed,
      variant: 'tonal',
      collapsible: 'icon',
      side: 'start',
      mobile: isMobile,
      isMobile,
      mobileOpen,
      setMobileOpen,
      setCollapsed,
      toggle,
    }),
    [collapsed, isMobile, mobileOpen, setCollapsed, toggle]
  );

  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-provider',
        'data-collapsed': collapsed ? '' : undefined,
        'data-mobile': isMobile ? '' : undefined,
        className: slots.provider({ className }),
        children: <NavRailContext.Provider value={context}>{children}</NavRailContext.Provider>,
      },
      props
    ),
  });
}
NavRailProvider.displayName = 'NavRail.Provider';

export interface NavRailHeaderProps extends Omit<ComponentProps<'div'>, 'className'> {
  className?: string;
}

/** The top of the rail: usually a brand and the trigger that folds it. */
function NavRailHeader({ className, render, ...props }: NavRailHeaderProps & RenderProp_nav_rail<'div'>) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps({ 'data-slot': 'nav-rail-header', className: navRailVariants().header({ className }) }, props),
  });
}
NavRailHeader.displayName = 'NavRail.Header';

export interface NavRailContentProps extends Omit<ComponentProps<'div'>, 'className'> {
  className?: string;
}

/** The destinations between the header and the footer. The rail scrolls when they outgrow it. */
function NavRailContent({ className, render, ...props }: NavRailContentProps & RenderProp_nav_rail<'div'>) {
  useNavRailPart('NavRail.Content');
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps(
      { 'data-slot': 'nav-rail-content', className: navRailVariants().content({ className }) },
      props
    ),
  });
}
NavRailContent.displayName = 'NavRail.Content';

export interface NavRailBrandProps extends Omit<ComponentProps<'a'>, 'href' | 'className'> {
  /** Where it goes. Without it the brand is a plain block rather than a link. */
  href?: string;
  /** The mark beside the name, usually an icon. It is what remains when the rail folds. */
  icon?: ReactNode;
  /**
   * What a screen reader calls the brand once the name is folded away.
   * Taken from text children when they are plain text.
   */
  label?: string;
  className?: string;
}

/** The product's mark and name at the top of the rail. */
function NavRailBrand({ href, icon, label, className, children, render, ...props }: NavRailBrandProps & RenderProp_nav_rail<'a'>) {
  const { collapsed } = useNavRailPart('NavRail.Brand');
  const slots = navRailVariants();
  const name = label ?? textOf(children);
  return useRender({
    defaultTagName: href === undefined ? 'div' : 'a',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-brand',
        href,
        'aria-label': collapsed && name ? name : undefined,
        // Folded, the name is only in the label, and a plain `div` may not
        // carry one. As an image it can, and its hidden children add nothing.
        role: collapsed && name && href === undefined ? 'img' : undefined,
        className: slots.brand({
          className: [href !== undefined && 'cursor-pointer hover:bg-foreground/[0.04]', className],
        }),
        children: (
          <>
            {icon ? (
              <span aria-hidden="true" data-slot="nav-rail-brand-icon" className={slots.brandIcon()}>
                {icon}
              </span>
            ) : null}
            <span
              aria-hidden={collapsed || undefined}
              data-slot="nav-rail-brand-label"
              className={slots.brandLabel()}
            >
              {children}
            </span>
          </>
        ),
      },
      props
    ),
  });
}
NavRailBrand.displayName = 'NavRail.Brand';

export interface NavRailTriggerProps extends Omit<ComponentProps<'button'>, 'className'> {
  /** What it is called when the rail is folded and pressing it opens it. Default "Expand navigation". */
  expandLabel?: string;
  /** What it is called when the rail is open and pressing it folds it. Default "Collapse navigation". */
  collapseLabel?: string;
  className?: string;
}

/**
 * Folds and unfolds the rail, or opens and closes the drawer on a phone. It says
 * which it will do, and whether the rail is open. Its default glyph follows: a
 * sidebar that turns as the rail folds, and a menu or a close mark for the
 * drawer. With `render`, the element you pass draws the button, so a
 * `<Button size="icon-lg" />` keeps its own size and shape.
 */
function NavRailTrigger({
  expandLabel = 'Expand navigation',
  collapseLabel = 'Collapse navigation',
  className,
  children,
  render,
  ...props
}: NavRailTriggerProps & RenderProp_nav_rail<'button'>) {
  const { collapsed, toggle, isMobile, mobileOpen, collapsible } = useNavRailPart('NavRail.Trigger');
  const slots = navRailVariants();
  const expanded = isMobile ? mobileOpen : !collapsed;
  let glyph: ReactNode = (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
      <path d="m15.5 9.5-2.5 2.5 2.5 2.5" />
    </>
  );
  if (isMobile) {
    glyph = mobileOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />;
  }
  const trigger = useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-trigger',
        'data-state': expanded ? 'open' : 'closed',
        type: 'button',
        'aria-expanded': expanded,
        'aria-label': expanded ? collapseLabel : expandLabel,
        // A rendered element brings its own box; the slot would override its size.
        className: render ? className : slots.trigger({ className }),
        onClick: toggle,
        children: children ?? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={slots.triggerGlyph({
              className: !isMobile && collapsed ? 'rotate-180' : undefined,
            })}
          >
            {glyph}
          </svg>
        ),
      },
      props
    ),
  });
  // A rail that cannot fold has nothing for the trigger to say or do.
  if (collapsible === 'none') return null;
  return trigger;
}
NavRailTrigger.displayName = 'NavRail.Trigger';

export interface NavRailRailProps extends Omit<ComponentProps<'button'>, 'className'> {
  /** What the handle is called. Default "Toggle navigation". */
  label?: string;
  className?: string;
}

/**
 * A thin grab handle down the rail's outer edge. It is a pointer affordance,
 * not a second control in the tab order: the rail's trigger is the one a
 * keyboard uses.
 */
function NavRailRail({ label = 'Toggle navigation', className, render, ...props }: NavRailRailProps & RenderProp_nav_rail<'button'>) {
  const { toggle, collapsible, mobile } = useNavRailPart('NavRail.Rail');
  const rail = useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-rail',
        type: 'button',
        tabIndex: -1,
        'aria-label': label,
        title: label,
        className: navRailVariants().rail({ className }),
        onClick: toggle,
      },
      props
    ),
  });
  // A drawer has its own backdrop, and a rail that cannot fold has nothing to
  // grab.
  if (collapsible === 'none' || mobile) return null;
  return rail;
}
NavRailRail.displayName = 'NavRail.Rail';

export interface NavRailGroupProps extends Omit<ComponentProps<'div'>, 'className'> {
  /**
   * The heading over the group. Open, it is a small uppercase label; folded,
   * it becomes a divider and stays available to a screen reader as the group's
   * name.
   */
  label?: ReactNode;
  className?: string;
}

/**
 * A set of destinations under one heading: the workspace, the account, the
 * things you can do to it. The heading is optional.
 */
function NavRailGroup({ label, className, children, render, ...props }: NavRailGroupProps & RenderProp_nav_rail<'div'>) {
  const slots = navRailVariants();
  const labelId = useId();
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-group',
        role: label ? 'group' : undefined,
        'aria-labelledby': label ? labelId : undefined,
        className: slots.group({ className }),
        children: (
          <>
            {label ? (
              <div data-slot="nav-rail-group-label" className={slots.groupLabel()}>
                <span
                  id={labelId}
                  className={slots.groupLabelText()}
                >
                  {label}
                </span>
                <span aria-hidden="true" className={slots.groupLabelDivider()} />
              </div>
            ) : null}
            {children}
          </>
        ),
      },
      props
    ),
  });
}
NavRailGroup.displayName = 'NavRail.Group';

/** The count in a nav rail: a number beside the label, a dot on the icon when folded. */
function NavRailBadge({ className, children, render, ...props }: NavRailBadgeProps & RenderProp_nav_rail<'span'>) {
  const { collapsed } = useNavRailPart('NavRail.Badge');
  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-badge',
        'aria-hidden': collapsed || undefined,
        className: navRailVariants().badge({ className }),
        children,
      },
      props
    ),
  });
}

export interface NavRailBadgeProps extends Omit<ComponentProps<'span'>, 'className'> {
  className?: string;
}

/**
 * Pulls the badges and the child list out of an item's children.
 *
 * A badge sits beside the label and a `NavRail.Sub` becomes the row's own
 * child list; everything else is the label, which is free to truncate.
 */
function splitItemChildren(children: ReactNode): {
  label: ReactNode;
  badges: ReactElement[];
  sub?: ReactElement;
} {
  const parts = Children.toArray(children);
  const label: ReactNode[] = [];
  const badges: ReactElement[] = [];
  let sub: ReactElement | undefined;
  for (const part of parts) {
    if (isValidElement(part) && part.type === NavRailBadge) badges.push(part);
    else if (isValidElement(part) && part.type === NavRailSub) sub ??= part;
    else label.push(part);
  }
  return { label: label.length === 1 ? label[0] : label, badges, sub };
}

export interface NavRailItemProps extends Omit<ComponentProps<'a'>, 'href' | 'className' | 'children'> {
  /** Where it goes. With it the row is an anchor; without it, a button. */
  href?: string;
  /** Whether this is the page the reader is on. Sets `aria-current="page"` and lights the pill. */
  active?: boolean;
  /** Draws the row unavailable: it cannot be chosen, and the arrow keys step over it. */
  disabled?: boolean;
  /** The mark before the label: what remains, with the label, when the rail folds. */
  icon?: ReactNode;
  /**
   * What a screen reader calls the row once the label is folded away, and what
   * the folded tooltip shows. Taken from text children when they are plain text.
   */
  label?: string;
  className?: string;
  children?: ReactNode;
}

/** A small chevron for the row that owns a child list. */
function NavRailChevron({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={[className, open ? 'rotate-90' : undefined].filter(Boolean).join(' ')}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

/**
 * One destination: an icon, a label and optionally a `NavRail.Badge` or a
 * `NavRail.Sub` child list. It is an anchor with `href` and a button without
 * one, so a client-side router can draw links and a one-off action can be a
 * button without a second part.
 *
 * With a child list and an `href`, the row stays a link and a separate
 * disclosure button beside it carries `aria-expanded` and `aria-controls`.
 * Without an `href`, the row itself is the disclosure: pressing it opens the
 * list rather than navigating.
 */
function NavRailItem({
  href,
  active = false,
  disabled = false,
  icon,
  label,
  className,
  children,
  render,
  ...props
}: NavRailItemProps & RenderProp_nav_rail<'a'>) {
  const { collapsed, variant, side } = useNavRailPart('NavRail.Item');
  const slots = navRailVariants();
  const nested = useContext(NavRailNestedContext);
  const inFlyout = useContext(NavRailFlyoutContext);
  // A child list folded into a flyout is back on a wide surface: the children
  // keep their labels even though the rail itself is a column of icons.
  const iconsOnly = collapsed && !inFlyout;
  const { label: labelChildren, badges, sub } = splitItemChildren(children);
  const name = label ?? textOf(labelChildren);
  // Folded, a badge is a dot hidden from assistive technology, so its count
  // joins the row's name instead of going unannounced.
  const badgeText = badges
    .map((badge) => (isValidElement(badge) ? textOf((badge.props as { children?: ReactNode }).children) : undefined))
    .filter((text): text is string => text !== undefined)
    .join(', ');
  const foldedName = name && badgeText ? `${name}, ${badgeText}` : name;
  const { onClick, ...rest } = props;

  const branch = sub !== undefined;
  const rowIsToggle = branch && href === undefined;
  // Folded, there is no disclosure arrow: the icon is the whole row. Hover and
  // focus show the flyout, and the row still reports whether it is out. Only a
  // branch has a list to disclose; a leaf must not point at an id that is not
  // there.
  const rowOwnsDisclosure = branch && (rowIsToggle || collapsed);
  const activeDescendant = sub !== undefined && subHasActive(sub);

  const listId = useId();
  const subProps = sub ? (sub.props as NavRailSubProps) : undefined;
  const [innerOpen, setInnerOpen] = useState(subProps?.defaultOpen ?? false);
  const open = subProps?.open ?? innerOpen;
  // The active destination may be a child that is not drawn: a closed list, or
  // a folded flyout. The parent then holds the pill so the rail still shows a
  // place, and takes the same weight as if it were the active row.
  const holdsPill = activeDescendant && (collapsed || !open);
  const solidActive = variant === 'solid' && (active || holdsPill);
  // Folded, hover and focus show the flyout without changing the open state;
  // Escape dismisses it until focus or the pointer leaves the parent.
  const [dismissed, setDismissed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  // A flyout opens on hover, but not the instant the pointer crosses a row:
  // the wait is what keeps a sweep down the rail from flashing every branch on
  // the way to the one the reader wants. Focus does not wait.
  const openHover = useRef<number | null>(null);
  const enterBranch = () => {
    if (openHover.current !== null) window.clearTimeout(openHover.current);
    if (!collapsed) {
      setHovered(true);
      return;
    }
    openHover.current = window.setTimeout(() => {
      openHover.current = null;
      setHovered(true);
    }, 120);
  };
  const leaveBranch = () => {
    if (openHover.current !== null) {
      window.clearTimeout(openHover.current);
      openHover.current = null;
    }
    setHovered(false);
    setDismissed(false);
  };
  useEffect(
    () => () => {
      if (openHover.current !== null) window.clearTimeout(openHover.current);
    },
    []
  );
  // A folded label is placed against the viewport rather than the row: the
  // rail is a scroll container, and one that clipped its own tooltip would
  // show nothing beside the icons.
  const [tooltipAt, setTooltipAt] = useState<{ top: number; left?: number; right?: number } | null>(null);
  const hasTooltip = iconsOnly && !branch && Boolean(name);

  const showTooltip = (node: HTMLElement) => {
    if (!iconsOnly || branch || !name) return;
    const rect = node.getBoundingClientRect();
    const rtl = getComputedStyle(node).direction === 'rtl';
    // The label opens on the rail's inner side: inline-end when the rail sits
    // on the start edge, inline-start when it sits on the end.
    const towardEnd = side === 'start';
    const inlineEnd = rtl ? { right: window.innerWidth - rect.left + 8 } : { left: rect.right + 8 };
    const inlineStart = rtl ? { left: rect.right + 8 } : { right: window.innerWidth - rect.left + 8 };
    setTooltipAt({ top: rect.top + rect.height / 2, ...(towardEnd ? inlineEnd : inlineStart) });
  };

  useEffect(() => {
    if (!tooltipAt) return;
    const hide = () => setTooltipAt(null);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [tooltipAt]);

  useEffect(() => {
    if (!iconsOnly) setTooltipAt(null);
  }, [iconsOnly]);

  const liveSub = useRef({
    open,
    controlled: subProps?.open !== undefined,
    onOpenChange: subProps?.onOpenChange,
  });
  // Written after commit, so a render React throws away never leaves its
  // values behind for the next click to read.
  useIsomorphicLayoutEffect_nav_rail(() => {
    liveSub.current = {
      open,
      controlled: subProps?.open !== undefined,
      onOpenChange: subProps?.onOpenChange,
    };
  });

  const setOpen = useCallback((next: boolean) => {
    if (!liveSub.current.controlled) setInnerOpen(next);
    if (next !== liveSub.current.open) liveSub.current.onOpenChange?.(next);
    if (next) setDismissed(false);
  }, []);
  const toggleSub = useCallback(() => setOpen(!liveSub.current.open), [setOpen]);

  const visible = open || (collapsed && !dismissed && (hovered || focusWithin));
  const subContext = useMemo<NavRailSubContextValue | null>(
    () =>
      branch
        ? { open, visible, listId, name, icon, folded: collapsed, toggle: toggleSub }
        : null,
    [branch, open, visible, listId, name, icon, collapsed, toggleSub]
  );

  // The rail's arrow keys ask the child list to open or close through an event
  // on the branch, so the state stays here where the disclosure button is.
  useEffect(() => {
    const node = container.current;
    if (!node || !branch) return;
    const openSub = () => {
      setDismissed(false);
      setOpen(true);
    };
    const closeSub = () => {
      setOpen(false);
      setDismissed(true);
    };
    node.addEventListener('nav-rail-sub-open', openSub);
    node.addEventListener('nav-rail-sub-close', closeSub);
    return () => {
      node.removeEventListener('nav-rail-sub-open', openSub);
      node.removeEventListener('nav-rail-sub-close', closeSub);
    };
  }, [branch, setOpen]);

  // A pinned flyout is a transient surface: a press anywhere else closes it.
  useEffect(() => {
    if (!branch || !collapsed || !open) return;
    const onPointerDown = (event: PointerEvent) => {
      const node = container.current;
      if (!node) return;
      if (event.target instanceof Node && node.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [branch, collapsed, open, setOpen]);

  const stop = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const rowClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      stop(event);
      return;
    }
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (rowIsToggle) {
      event.preventDefault();
      toggleSub();
    }
  };

  const row = useRender({
    defaultTagName: href === undefined ? 'button' : 'a',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-item',
        'data-active': active ? '' : undefined,
        'data-solid-active': solidActive ? '' : undefined,
        'data-holding': holdsPill ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        'data-icons-only': iconsOnly ? '' : undefined,
        'data-nested': nested ? '' : undefined,
        'data-flyout': inFlyout ? '' : undefined,
        'data-branch': branch ? '' : undefined,
        'data-child-active': activeDescendant ? '' : undefined,
        // Folded, the flyout is a surface away from the rail; the row it
        // belongs to stays marked while it is out, so the two read together.
        'data-expanded': collapsed && visible ? '' : undefined,
        'aria-current': active ? 'page' : undefined,
        'aria-disabled': disabled || undefined,
        'aria-label': iconsOnly && foldedName ? foldedName : undefined,
        // What is on screen, not only what is pinned: a folded flyout shows on
        // hover or focus while `open` stays false.
        'aria-expanded': rowOwnsDisclosure ? visible : undefined,
        'aria-controls': rowOwnsDisclosure ? listId : undefined,
        href,
        type: href === undefined ? 'button' : undefined,
        disabled: href === undefined ? disabled : undefined,
        tabIndex: disabled ? -1 : undefined,
        onClick: disabled ? stop : branch ? rowClick : onClick,
        onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => showTooltip(event.currentTarget),
        onPointerLeave: () => setTooltipAt(null),
        onFocus: (event: ReactFocusEvent<HTMLElement>) => showTooltip(event.currentTarget),
        onBlur: () => setTooltipAt(null),
        className: slots.item({
          className: [branch && !rowIsToggle && !collapsed ? 'pe-9' : undefined, className],
        }),
        children: (
          <>
            {icon ? (
              <span aria-hidden="true" data-slot="nav-rail-icon" className={slots.icon()}>
                {icon}
              </span>
            ) : null}
            {/* A parent whose child is active but has no icon needs a marker of
                its own; with an icon the tint is enough. */}
            {activeDescendant && !icon ? (
              <span aria-hidden="true" data-slot="nav-rail-active-descendant" className={slots.descendantDot()} />
            ) : null}
            <span aria-hidden={iconsOnly || undefined} data-slot="nav-rail-label" className={slots.label()}>
              {labelChildren}
            </span>
            {badges.length > 0 ? (
              <span data-slot="nav-rail-badges" className={slots.badges()}>
                {badges}
              </span>
            ) : null}
            {rowIsToggle && !collapsed ? <NavRailChevron open={open} className={slots.chevron()} /> : null}
            {/* Folded, a branch with no mark of its own would be an empty
                square. A centred chevron is the one affordance that still says
                it opens a list. */}
            {iconsOnly && branch && !icon && badges.length === 0 ? (
              <NavRailChevron open={visible} className={slots.chevron()} />
            ) : null}
            {hasTooltip && tooltipAt ? (
              <span
                aria-hidden="true"
                data-slot="nav-rail-tooltip"
                className={slots.tooltip()}
                style={tooltipAt}
              >
                {name}
              </span>
            ) : null}
          </>
        ),
      },
      rest
    ),
  });

  if (!branch) return row;

  return (
    <div
      ref={container}
      data-slot="nav-rail-branch"
      data-solid-active={solidActive ? '' : undefined}
      className={slots.branch()}
      onPointerEnter={enterBranch}
      onPointerLeave={leaveBranch}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.contains(next)) return;
        setFocusWithin(false);
        setDismissed(false);
      }}
    >
      {row}
      {rowIsToggle || collapsed ? null : (
        <button
          type="button"
          data-slot="nav-rail-item-toggle"
          data-open={open ? '' : undefined}
          aria-expanded={open}
          aria-controls={listId}
          aria-label={name ? `${name} submenu` : 'Submenu'}
          tabIndex={disabled ? -1 : undefined}
          disabled={disabled}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleSub();
          }}
          className={slots.toggle()}
        >
          <NavRailChevron open={open} className={slots.chevron()} />
        </button>
      )}
      {sub ? <NavRailSubContext.Provider value={subContext}>{sub}</NavRailSubContext.Provider> : null}
    </div>
  );
}
NavRailItem.displayName = 'NavRail.Item';

export interface NavRailSubProps extends Omit<ComponentProps<'div'>, 'className' | 'children'> {
  /**
   * Whether the child list is open. Pass it with `onOpenChange` to hold the
   * state yourself; it is separate from the rail's fold.
   */
  open?: boolean;
  /** Whether it starts open when the caller does not hold it. Default `false`. */
  defaultOpen?: boolean;
  /** Called when the parent's disclosure asks to open or close the list. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether a folded flyout is headed by the parent's mark and name. Off by
   * default: the children are the destination list, and a heading is opt-in.
   */
  heading?: boolean;
  /**
   * What a screen reader calls the child list. Defaults to the parent row's
   * name, which is usually the right thing to hear.
   */
  label?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * The child list under a destination: one level of nesting, indented inline
 * when the rail is open and shown as a flyout beside it when the rail is
 * folded. The children are ordinary `NavRail.Item`s, so they carry their own
 * `href`, `active` and icons.
 *
 * The list is a real `<ul>` of links, not a menu: these are destinations, and
 * the parent's disclosure button is what says whether it is open.
 */
function NavRailSub({
  open: _open,
  defaultOpen: _defaultOpen,
  onOpenChange: _onOpenChange,
  heading = false,
  label,
  className,
  children,
  render,
  ...props
}: NavRailSubProps & RenderProp_nav_rail<'div'>) {
  const sub = useContext(NavRailSubContext);
  const rail = useNavRailPart('NavRail.Sub');
  const slots = navRailVariants();
  // Only the parent row reads `open`, `defaultOpen` and `onOpenChange`: it owns
  // the disclosure state, so they are taken here to keep them off the DOM.
  void _open;
  void _defaultOpen;
  void _onOpenChange;
  // Out of sight, the list leaves the tab order and the accessibility tree.
  const ref = useInert<HTMLDivElement>(!sub?.visible);

  // Folded, the list is a flyout. It is placed against the viewport so the
  // rail's own scroll cannot clip it, and it is put back on its parent when
  // the page or the rail moves.
  useIsomorphicLayoutEffect_nav_rail(() => {
    const node = ref.current;
    if (!node || !sub?.folded || !sub.visible) return;
    const place = () => {
      const branch = node.parentElement;
      if (!branch) return;
      const rect = branch.getBoundingClientRect();
      const rtl = getComputedStyle(branch).direction === 'rtl';
      // The list opens away from the edge the rail sits on. The two offsets
      // are the gap from the matching viewport edge, written in the logical
      // property so a right-to-left page reads the same way.
      const fromInlineStart = rtl ? window.innerWidth - rect.left : rect.right;
      const fromInlineEnd = rtl ? rect.right : window.innerWidth - rect.left;
      // Keep the whole flyout inside the viewport, including when its parent
      // is a footer row near the floor.
      const highest = window.innerHeight - node.offsetHeight - 8;
      node.style.top = `${Math.max(8, Math.min(rect.top, highest))}px`;
      if (rail.side === 'start') {
        node.style.insetInlineStart = `${Math.min(window.innerWidth - 8, fromInlineStart)}px`;
        node.style.insetInlineEnd = '';
      } else {
        node.style.insetInlineEnd = `${Math.min(window.innerWidth - 8, fromInlineEnd)}px`;
        node.style.insetInlineStart = '';
      }
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [ref, sub?.folded, sub?.visible, rail.side]);

  if (!sub) throw new Error('NavRail.Sub must be used inside a NavRail.Item.');

  const entries = Children.toArray(children).map((child, index) => (
    <li key={index} data-slot="nav-rail-sub-entry" className={slots.subEntry()}>
      {child}
    </li>
  ));

  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-sub',
        'data-open': sub.open ? '' : undefined,
        'data-visible': sub.visible ? '' : undefined,
        'data-layout': sub.folded ? 'flyout' : 'inline',
        'aria-hidden': sub.visible ? undefined : true,
        className: slots.sub({ className }),
        children: (
          <div data-slot="nav-rail-sub-panel" className={slots.subPanel()}>
            {sub.folded && heading && sub.name ? (
              <div aria-hidden="true" data-slot="nav-rail-sub-header" className={slots.subHeader()}>
                {sub.icon ? <span className={slots.subHeaderIcon()}>{sub.icon}</span> : null}
                <span className={slots.subHeaderLabel()}>{sub.name}</span>
              </div>
            ) : null}
            <ul
              id={sub.listId}
              data-slot="nav-rail-sub-list"
              aria-label={label ?? sub.name}
              className={slots.subList()}
            >
              <NavRailNestedContext.Provider value>
                <NavRailFlyoutContext.Provider value={sub.folded}>{entries}</NavRailFlyoutContext.Provider>
              </NavRailNestedContext.Provider>
            </ul>
          </div>
        ),
      },
      props
    ),
  });
}
NavRailSub.displayName = 'NavRail.Sub';

export interface NavRailInsetProps extends Omit<ComponentProps<'main'>, 'className'> {
  className?: string;
}

/**
 * The page beside the rail: the surface the work sits on. It fills the rest of
 * the shell and keeps its own scroll, so the rail never slides away with the
 * page.
 */
function NavRailInset({ className, render, ...props }: NavRailInsetProps & RenderProp_nav_rail<'main'>) {
  const context = useContext(NavRailContext);
  return useRender({
    defaultTagName: 'main',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-inset',
        'data-mobile': context?.isMobile ? '' : undefined,
        className: navRailVariants().inset({ className }),
      },
      props
    ),
  });
}
NavRailInset.displayName = 'NavRail.Inset';

export interface NavRailSeparatorProps extends Omit<ComponentProps<'div'>, 'className'> {
  className?: string;
}

/** A rule between groups of destinations that belong apart. */
function NavRailSeparator({ className, render, ...props }: NavRailSeparatorProps & RenderProp_nav_rail<'div'>) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps(
      {
        'data-slot': 'nav-rail-separator',
        role: 'separator',
        'aria-orientation': 'horizontal',
        className: navRailVariants().separator({ className }),
      },
      props
    ),
  });
}
NavRailSeparator.displayName = 'NavRail.Separator';

export interface NavRailFooterProps extends Omit<ComponentProps<'div'>, 'className'> {
  className?: string;
}

/** The bottom of the rail: account, settings, help, held against the floor. */
function NavRailFooter({ className, render, ...props }: NavRailFooterProps & RenderProp_nav_rail<'div'>) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps({ 'data-slot': 'nav-rail-footer', className: navRailVariants().footer({ className }) }, props),
  });
}
NavRailFooter.displayName = 'NavRail.Footer';

export const NavRail = Object.assign(NavRailRoot, {
  Provider: NavRailProvider,
  Header: NavRailHeader,
  Content: NavRailContent,
  Brand: NavRailBrand,
  Trigger: NavRailTrigger,
  Rail: NavRailRail,
  Inset: NavRailInset,
  Group: NavRailGroup,
  Item: NavRailItem,
  Sub: NavRailSub,
  Badge: NavRailBadge,
  Separator: NavRailSeparator,
  Footer: NavRailFooter,
});

export {
  NavRailProvider,
  NavRailHeader,
  NavRailContent,
  NavRailBrand,
  NavRailTrigger,
  NavRailRail,
  NavRailInset,
  NavRailGroup,
  NavRailItem,
  NavRailSub,
  NavRailBadge,
  NavRailSeparator,
  NavRailFooter,
  navRailVariants,
};

export default NavRail;
