'use client';

// Dialog: the modal dialog, a panel over a scrim that holds focus, on the Radix dialog the theme already installs.
// Parts: `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogClose`, `DialogOverlay`, `DialogContent`, `DialogHeader`,
// `DialogTitle`, `DialogDescription`, `DialogFooter`, plus rows for richer dialogs: `DialogHeaderActions`,
// `DialogBody`, `DialogTitleBox` and `DialogDescriptionBox` (the boxes the caller's two fields sit in),
// `DialogToolbar`, `DialogFooterGroup` and `DialogFooterEnd`.
//   the scrim      the whole page under black at a quarter, the element at 0.95;
//   the positioner the whole page, the panel centred across it at its top, 116 px above and below it, 12 px beside;
//   the panel      752 px at most (its `size`: xs 400, sm 500, md 752, lg 920, or full, the page less its 12 px
//                  gutters), the 21 px corner inside a hairline border, the surface fill, the dialog's three shadows,
//                  its words in the secondary text colour; inside it a column at least 100 px tall, a row clipped to
//                  the corner and the column that grows; held to the page's height less its gutters, its body
//                  scrolling between the header and the footer, which stay;
//   the header     12 px around: its content row (6 px apart, growing) and its actions 12 px after it, 6 px apart, the
//                  round quiet close button last; its words (the dialog's title) 13 px at weight 450;
//   the body       6 px in, then 12 px more, a column 6 px apart: the title's boxes (2 px, then 2 px above the field)
//                  and the description's (16 px either side into the panel's padding, at least 76 px, 6 px above, 12 px
//                  below);
//   the toolbar    12 px in, 6 px above and 12 px below a wrapping row 6 px apart;
//   the footer     12 px under what is above it, then 12 px in and below, its two ends at least 18 px apart.
// `variant="window"` on the content: the floating window (a dialog that is not modal, 400 × 600 over the page's corner,
// no scrim). The panel itself is fixed 32 px from the end and 34 px from the bottom, on the dialog layer at 99, 12 px
// corners over 16 px ones inside a hairline border, its three soft shadows; inside it a clipped white column: a 48 px
// header (its title 13 px at 500 in the text colour, its round quiet buttons 2 px apart), the body that grows (16 px
// in, 24 above, 32 below, its content at the foot of a centred column at most 520 px, over an area 4 px in from either
// side, rounded 8 px at its top, that fades from the hover grey to white) and a foot for the caller's composer. Nothing
// of the page is covered: the page stays usable, and a press or focus there leaves the window open (Escape and its
// close button close it). Its keys: Tab and Shift+Tab walk out of it in the page's order (focus is never held or
// looped); Escape closes it wherever focus is; closed with focus inside, focus goes back to the trigger; closed with
// focus on the page, it stays.
// Motion: the panel scales in from 0.96 with its opacity and leaves faster, on transitions (closed while opening, it
// leaves from where it is), and the scrim fades in and out with it; while they leave they ignore presses, and a second click on the trigger opens
// it again at once. Under reduced motion both come and go at once; a frozen preview does not move. Behaviour is
// Radix's: focus trapped while open, the page hidden from assistive technology and its pointer blocked, Escape and a
// press outside closing it, focus back on the trigger. `data-still` holds it open as a static picture on a root that is
// not modal.
import { cva, type VariantProps } from 'class-variance-authority';
import { Dialog as DialogPrimitive } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  type FocusEvent,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { CardGutter } from '@/lib/goop/trail/card-gutter';
import '@/lib/goop/trail/focus-modality';
import { FOCUS_VISIBLE_ATTRIBUTE } from '@/lib/goop/trail/focus-modality-kit';
import { type OutsidePress, useScrimPress } from '@/lib/goop/trail/scrim-press';
import { setRef } from '@/lib/goop/trail/set-ref';
import { Boxed, useBox } from '@/lib/goop/trail/use-box';
import { cn, partType } from '@/lib/goop/trail/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/trail/icon-button';

/**
 * What the two fields' boxes add to the caller's field inside them: the theme's keyboard ring (1 px in the ring colour,
 * a pixel inside the box) on the keyboard-focus attribute (an editable field matches `:focus-visible` on a click too,
 * where only the caret should show). Under the pointer the field's placeholder keeps its grey.
 */
const FIELD_STATES = [
  '*:focus-keyboard:outline-solid *:focus-keyboard:outline-1 *:focus-keyboard:-outline-offset-1',
  '*:focus-keyboard:outline-ring',
].join(' ');

/** The window's header: a 48 px row over the body, on the white, raised over the body's area. */
const WINDOW_HEADER =
  'flex items-center justify-between shrink-0 relative z-raised w-full h-12 ps-2.5 pe-1.5 bg-background';

/** A held picture's layer fades in on the theme's enter, from transparent as it mounts, and never moves. */
const ENTER = 'transition-[opacity] motion-enter starting:opacity-0';

/**
 * The live panel's open and close: it scales in from 0.96 with its opacity on the base step and the enter curve, and
 * back out on the fast step and the exit curve, ignoring the pointer as it goes. Both are transitions (its first style,
 * `starting:`, is where it opens from), so a close that comes while it is still opening leaves from where it is, never
 * jumping back to full first (a keyframe exit starts over at its first frame). The theme's travel, with no distance set
 * (nothing moves), is played beside the close only so the primitive keeps the panel on the page until it has gone (an
 * animation on the opacity or the scale would stop their transitions). Under reduced motion both steps are cut to
 * nothing and the travel to none: it comes and goes at once.
 */
const PANEL_MOTION = [
  'transition-[opacity,scale] duration-base ease-enter starting:opacity-0 starting:scale-96',
  'data-[state=closed]:opacity-0 data-[state=closed]:scale-96 data-[state=closed]:duration-fast data-[state=closed]:ease-exit',
  'data-[state=closed]:animate-(--animate-travel)',
  'data-[state=closed]:pointer-events-none',
].join(' ');

/**
 * The positioner is a plain child of the portal, which the primitive unmounts at once on close unless it plays an
 * animation of its own: while its panel leaves, it holds (the theme's hold, nothing moves) for as long, so the panel's
 * exit is seen. Under reduced motion none, and the two go at once.
 */
const VIEWPORT_MOTION = 'has-[>[data-state=closed]]:animate-(--animate-hold)';

/** The scrim: the page under black at a quarter, the element at 0.95; in dark the same black. */
const SCRIM_LOOK = 'fixed inset-0 z-dialog overflow-auto bg-scrim opacity-95';

/** A held picture's scrim: the look, fading in as it mounts. */
const SCRIM = cn(SCRIM_LOOK, ENTER);

/**
 * The live scrim: it fades in from transparent and out on the exit timing as the panel leaves, from the opacity it has
 * then (its own 0.95, or less while it is still fading in: a transition, so it never jumps back up first), taking no
 * press meanwhile (the primitive writes `pointer-events` on the element itself, hence the `!`), so a click during the
 * way out reaches the page. The theme's travel, with no distance set, keeps it on the page for the base step, as the
 * panel's does. Under reduced motion it comes and goes at once.
 */
const LIVE_SCRIM = cn(
  SCRIM,
  'data-[state=closed]:opacity-0 data-[state=closed]:motion-exit data-[state=closed]:animate-(--animate-travel)',
  'data-[state=closed]:pointer-events-none!',
  'motion-reduce:transition-none',
);

/** The window: the panel itself placed over the page's end corner, nothing drawn round it (a root that is not modal). */
const WINDOW = [
  'flex flex-col fixed end-8 bottom-8.5 z-dialog w-100 h-150 max-w-317 outline-none',
  'rounded-t-xl rounded-b-2xl border-half border-hairline-subtle bg-muted shadow-md cursor-default',
].join(' ');

/**
 * The panel's look by the content's `variant`: the modal panel in its positioner, or the floating window; the modal
 * panel's widest by its `size`, each a pane width of the theme (the window keeps its own size).
 */
const dialogContentVariants = cva('', {
  variants: {
    variant: {
      default: [
        'flex flex-col grow relative min-w-0 max-h-full outline-none pointer-events-auto',
        // The panel's own corner, 21 px at the theme's 8 px base: no step of the scale is 21 px, so it is the base
        // times 2.625 and follows a retuned `radius.base`; the inner box uses the same value.
        'rounded-[calc(var(--radius)*2.625)] border-half border-border bg-background shadow-lg',
        'cursor-default text-secondary-foreground',
      ].join(' '),
      window: WINDOW,
    },
    // The modal panel's widest: xs a confirming question (400 px), sm a short form (500 px), md the default and the
    // create flow (752 px), lg a picker or a table (920 px), full the page less its 12 px gutters. Never wider than the
    // page less its gutters: the positioner's padding holds it.
    size: { xs: '', sm: '', md: '', lg: '', full: '' },
  },
  compoundVariants: [
    { variant: 'default', size: 'xs', className: 'max-w-pane-confirm' },
    { variant: 'default', size: 'sm', className: 'max-w-pane-lg' },
    { variant: 'default', size: 'md', className: 'max-w-pane-xl' },
    { variant: 'default', size: 'lg', className: 'max-w-pane-2xl' },
    { variant: 'default', size: 'full', className: 'max-w-none' },
  ],
  defaultVariants: { variant: 'default', size: 'md' },
});

type DialogVariant = NonNullable<VariantProps<typeof dialogContentVariants>['variant']>;

/** The content's variant, handed to its header, title, body and footer so a caller writes it once. */
const Variant = createContext<DialogVariant>('default');

/**
 * A window's outside press or focus leaves it open: the caller's handler runs first (it may close the window itself),
 * then the primitive's dismissal is stopped. Made outside the panel's render, as `hold` is.
 */
const keepOpen =
  (handler: ComponentProps<typeof DialogPrimitive.Content>['onInteractOutside']) =>
  (event: Parameters<NonNullable<typeof handler>>[0]) => {
    handler?.(event);
    event.preventDefault();
  };

type Handler<K extends 'onKeyDown' | 'onCloseAutoFocus'> = ComponentProps<typeof DialogPrimitive.Content>[K];

/**
 * A window never loops the focus: a plain Tab (Shift allowed) pressed inside it is the caller's `onKeyDown`'s, then
 * goes no further than the window's frame, so the primitive's loop on the panel never sees it and the browser moves
 * the focus on in the page's order. Every other key reaches the panel as before. Made outside the panel's render.
 */
const walkOut = (handler: Handler<'onKeyDown'>) => (event: KeyboardEvent<HTMLDivElement>) => {
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
  handler?.(event);
  event.stopPropagation();
};

/**
 * Where the focus went: a window remembers whether it left the panel (by Tab or a press on the page) or came back. A
 * move with no element to go to (another window of the screen taking the focus) changes nothing. Closed with the focus
 * on the page, it leaves it where the person put it; closed with the focus inside, the primitive hands it back to the
 * trigger. The caller's `onCloseAutoFocus` runs first and may decide either way. One per panel, made outside its render
 * (its `useState`), as `hold` is: the close's handler keeps nothing of the render alive in the primitive's focus timer.
 */
function focusWatch() {
  let away = false;
  return {
    frame: {
      onFocus: () => {
        away = false;
      },
      onBlur: (event: FocusEvent<HTMLDivElement>) => {
        const to = event.relatedTarget;
        if (to && !event.currentTarget.parentElement?.contains(to)) away = true;
      },
    },
    stayOnPage: (handler: Handler<'onCloseAutoFocus'>) => (event: Event) => {
      handler?.(event);
      if (away) event.preventDefault();
      away = false;
    },
  };
}

/**
 * The focus that arrives in a modal panel from outside it is the panel's own script's, never a keyboard move inside it:
 * the open handing the first control its focus (the keyboard pressed the trigger, it moved nothing), or a menu inside
 * the panel handing it back. For that one focus the control's keyboard-focus mark is lifted while its handlers run, so
 * an icon control's name tip (lib/name-tip.ts) does not open on it and the first Escape closes the panel, never a
 * tooltip the open showed. The mark is back as the focus settles, so the keyboard's ring still shows; a Tab inside the
 * panel shows the name as before. Returns its removal. Its twin is the sheet's (sheet.tsx), whose panel is the
 * primitive's own content.
 */
function quietEntry(panel: HTMLElement): () => void {
  const enter = (event: globalThis.FocusEvent) => {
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

/**
 * Whether the root is modal (Radix's own default, true), whether a description is drawn, and the root's close (for a
 * press on the scrim the primitive misses, see the content), for the content.
 */
const DialogContext = createContext<{ modal: boolean; described: (on: boolean) => void; close: () => void }>({
  modal: true,
  described: () => {},
  close: () => {},
});
const Described = createContext(false);

/**
 * A window over the page for one focused task, such as a short form; for a panel from the edge use Sheet, for a list's
 * record RecordPeek.
 * The dialog's root, which holds the open state (`open`, `defaultOpen`, `onOpenChange`); modal unless `modal={false}`.
 */
export function Dialog({
  modal = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<typeof DialogPrimitive.Root>) {
  const [described, setDescribed] = useState(false);
  const [own, setOwn] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const change = useCallback(
    (next: boolean) => {
      if (!controlled) setOwn(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const close = useCallback(() => change(false), [change]);
  return (
    <DialogContext value={{ modal, described: setDescribed, close }}>
      <Described value={described}>
        <DialogPrimitive.Root modal={modal} open={controlled ? openProp : own} onOpenChange={change} {...props} />
      </Described>
    </DialogContext>
  );
}

/** The props `Dialog` takes, by name. */
export type DialogProps = ComponentProps<typeof Dialog>;

/**
 * Wraps the control that opens the dialog; put the theme's Button inside with asChild.
 * The trigger: put the theme's Button inside with `asChild`. It writes no `data-slot` of its own, so the button keeps its
 * own (the close below, the same).
 */
export function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger {...props} />;
}

/** The props `DialogTrigger` takes, by name. */
export type DialogTriggerProps = ComponentProps<typeof DialogTrigger>;

/** Where the layer is drawn: the end of `<body>`, or the `container` it is given. */
export function DialogPortal(props: ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

/** The props `DialogPortal` takes, by name. */
export type DialogPortalProps = ComponentProps<typeof DialogPortal>;

/**
 * Wraps a control that closes the dialog, such as a Cancel button in the footer.
 * Closes the dialog: put the theme's Button inside with `asChild` (the header's close button is one already).
 */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close {...props} />;
}

/** The props `DialogClose` takes, by name. */
export type DialogCloseProps = ComponentProps<typeof DialogClose>;

/**
 * The dimmed backdrop behind a modal dialog; DialogContent draws it, so add none yourself.
 * The scrim of a modal dialog (Radix draws it only while the root is modal); a press on it closes the dialog. It fades
 * in, and out as the dialog closes.
 */
export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn(LIVE_SCRIM, className)} {...props} />;
}

/** The props `DialogOverlay` takes, by name. */
export type DialogOverlayProps = ComponentProps<typeof DialogOverlay>;

/**
 * A static preview's handlers stop Radix's own (focus, dismissal). Written outside the panel's render, as the
 * filterable list's are (command.tsx): a closure inside it would keep the render's children alive in Radix's focus
 * timer.
 */
const hold = (event: Event) => event.preventDefault();

/**
 * A frozen preview (`data-still` on the panel), for static documentation pictures: no focus taken, no dismissal by
 * Escape, a press or focus outside, its scrim a plain element of the overlay's look that ignores the pointer. An
 * attribute JSX accepts but no exported type names, so your editor never offers it; read here and kept off the page.
 */
type Held = { 'data-still'?: boolean };

/**
 * The scrim, the positioner and the panel, in a portal — the end of `<body>`, or `container`. The panel is Radix's
 * content: `role="dialog"`, named by its `DialogTitle`, described by a `DialogDescription` when one is drawn, and
 * `aria-modal` while the root is modal. Its focus opens on the first tab stop (Radix's): a caller that wants it in a
 * field moves it in `onOpenAutoFocus`. `variant="window"` is the floating window over the page's end corner: no scrim
 * and no positioner, the page left usable — put it in a root that is not modal (`<Dialog modal={false}>`; a modal root
 * would still trap the focus and hide the page, which is the caller's mistake); a press or the focus outside it never
 * closes it (`onInteractOutside` is still called first and may close it), Escape and its close button do. Tab and
 * Shift+Tab walk out of the window in the page's order; closed with the focus inside, the focus goes back to the
 * trigger, and closed with the focus on the page, it stays there. `size` sets the modal panel's widest: `xs` 400 px (a
 * confirming question), `sm` 500 px (a short form), `md` 752 px (the default), `lg` 920 px (a picker or a table) or
 * `full` (the page less its 12 px gutters); never wider than the page less those gutters. However tall its content, the
 * panel stays inside the page and its `DialogBody` scrolls, the header and the footer staying in place.
 */
export function DialogContent({
  className,
  children,
  container,
  variant,
  size,
  ref,
  onInteractOutside,
  onPointerDownOutside,
  onKeyDown,
  onCloseAutoFocus,
  ...rest
}: ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof dialogContentVariants> & {
    /** Where the layer is portalled; the end of `<body>` when left out. */
    container?: HTMLElement | null | undefined;
  }) {
  const { 'data-still': still = false, ...props } = rest as typeof rest & Held;
  const kind = variant ?? 'default';
  const { modal, close } = use(DialogContext);
  const described = use(Described);
  // Radix's focus scope returns the focus from a timer that still holds the panel's props after it unmounts; the
  // children are read through a box emptied as the panel goes, so that timer keeps nothing of the page alive.
  const box = useBox(children);
  // Whether the window's focus has left it for the page, read as it closes.
  const [watch] = useState(focusWatch);
  // The panel stays on the page while its way out plays, and the primitive weighs a press outside it on the click that
  // ends that press. A press that BEGAN while the panel was leaving — the second click on the trigger, which opens it
  // again — never closes it: it is noted as it begins, before the primitive hears it.
  const node = useRef<HTMLDivElement | null>(null);
  const leavingPress = useRef<Event | null>(null);
  useEffect(() => {
    const note = (event: PointerEvent) => {
      if (node.current?.getAttribute('data-state') === 'closed') leavingPress.current = event;
    };
    document.addEventListener('pointerdown', note, true);
    return () => document.removeEventListener('pointerdown', note, true);
  }, []);
  // A modal panel that takes the focus: the focus its open hands in opens no name tip (`quietEntry`).
  const quiet = modal && kind !== 'window' && !still;
  const unquiet = useRef<(() => void) | null>(null);
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      unquiet.current?.();
      unquiet.current = element && quiet ? quietEntry(element) : null;
      node.current = element;
      setRef(ref, element);
    },
    [ref, quiet],
  );
  // A press on the scrim the primitive misses, and the focus it drops there (lib/scrim-press.ts): the press is weighed
  // as the primitive weighs one, the caller's `onPointerDownOutside` and `onInteractOutside`, then the close unless
  // prevented.
  const weighOutside = (event: OutsidePress) => {
    if (event.detail.originalEvent === leavingPress.current) event.preventDefault();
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
  const panel = (
    <DialogPrimitive.Content
      ref={attach}
      data-slot="dialog-content"
      data-variant={kind}
      aria-modal={modal ? 'true' : undefined}
      {...(described ? {} : { 'aria-describedby': undefined })}
      data-size={kind === 'window' ? undefined : (size ?? 'md')}
      className={cn(dialogContentVariants({ variant: kind, size }), still ? ENTER : PANEL_MOTION, className)}
      onPointerDownOutside={still ? hold : outside}
      onInteractOutside={
        (kind === 'window' ? keepOpen(onInteractOutside) : onInteractOutside) as NonNullable<typeof onInteractOutside>
      }
      onKeyDown={onKeyDown}
      onCloseAutoFocus={kind === 'window' ? watch.stayOnPage(onCloseAutoFocus) : onCloseAutoFocus}
      {...props}
      {...(still ? { onOpenAutoFocus: hold, onEscapeKeyDown: hold, onFocusOutside: hold } : {})}
    >
      <Variant value={kind}>
        {kind === 'window' ? (
          // biome-ignore lint/a11y/noStaticElementInteractions: it only hears the window's own controls' Tab and focus moves
          <div
            data-slot="dialog-frame"
            className="flex grow overflow-clip min-w-0 min-h-0 rounded-t-xl rounded-b-2xl"
            onKeyDown={walkOut(onKeyDown)}
            {...watch.frame}
          >
            <div data-slot="dialog-inner" className="flex grow relative min-w-0 min-h-0 bg-background">
              <div data-slot="dialog-container" className="flex flex-col grow min-w-0 min-h-0">
                <Boxed box={box} />
              </div>
            </div>
          </div>
        ) : (
          <div data-slot="dialog-frame" className="flex flex-col w-full min-w-0 min-h-25">
            {/* the panel's own corner: the base times 2.625, 21 px at the theme's 8 px (see the content's variants) */}
            <div
              data-slot="dialog-inner"
              className="flex overflow-hidden min-h-0 max-h-full rounded-[calc(var(--radius)*2.625)]"
            >
              <div data-slot="dialog-container" className="flex flex-col grow overflow-hidden max-w-full max-h-full">
                <Boxed box={box} />
              </div>
            </div>
          </div>
        )}
      </Variant>
    </DialogPrimitive.Content>
  );
  // A portal keeps React's context: a dialog written straight in an outline Card holds its table on its own inset,
  // never the card's gutter (lib/card-gutter.ts).
  if (kind === 'window')
    return (
      <CardGutter value={undefined}>
        <DialogPortal container={container}>{panel}</DialogPortal>
      </CardGutter>
    );
  return (
    <CardGutter value={undefined}>
      <DialogPortal container={container}>
        {still ? (
          <div data-slot="dialog-overlay" aria-hidden="true" className={cn(SCRIM, 'pointer-events-none')} />
        ) : (
          <DialogOverlay {...press.scrim} />
        )}
        <div
          data-slot="dialog-viewport"
          className={cn(
            'fixed inset-0 z-dialog flex items-start justify-center min-h-100 px-3 py-29 pointer-events-none',
            !still && VIEWPORT_MOTION,
          )}
        >
          {panel}
        </div>
      </DialogPortal>
    </CardGutter>
  );
}

/** The props `DialogContent` takes, by name. */
export type DialogContentProps = ComponentProps<typeof DialogContent>;

/**
 * The dialog's top row; put the DialogTitle in it, with any chips or actions before the close.
 * The header: its content (the caller's — a chip, a step mark, the `DialogTitle`) in a growing row, then its actions
 * 12 px after it — a `DialogHeaderActions` composed among its children (taken out of the content row and drawn after
 * it), or else the `actions` shorthand, which renders the same holder round the given buttons. Either way the holder
 * ends with the round quiet close button, named by `closeLabel`. A content row that opens on the `DialogTitle` itself
 * is 6 px further in, so the title starts where the body's words do. In the window: a 48 px row over the body, 10 px
 * in at its start and 6 px at its end, its content 2 px in and 8 px apart, its round buttons 2 px apart.
 */
export function DialogHeader({
  className,
  children,
  actions,
  closeLabel = 'Close',
  ...props
}: ComponentProps<'div'> & {
  /** Round quiet buttons before the close button (the theme's `IconButton` ghost); unused beside a composed holder. */
  actions?: ReactNode;
  /** The close button's accessible name (the shorthand's; a composed holder takes its own). */
  closeLabel?: string;
}) {
  const window = use(Variant) === 'window';
  const parts = Children.toArray(children);
  const composed = parts.filter((part) => isValidElement(part) && partType(part) === DialogHeaderActions);
  const content = parts.filter((part) => !composed.includes(part));
  // A header that opens on its title words (no chip before them) starts them 6 px in, where the body's column starts
  // its words (6 + 12 px); a header that opens on a chip keeps the chip's box at 12 px.
  const opensOnTitle = !window && isValidElement(content[0]) && partType(content[0]) === DialogTitle;
  // A header of its title alone takes the close button's height, so the title stands centred on the cross; a header
  // that opens on a chip keeps the chip's own row.
  const titleOnly = opensOnTitle && content.length === 1;
  return (
    <div
      data-slot="dialog-header"
      className={cn(window ? WINDOW_HEADER : 'flex items-start p-3', className)}
      {...props}
    >
      <div
        data-slot="dialog-header-content"
        className={
          window
            ? 'flex items-center grow min-w-0 p-0.5 gap-2'
            : cn('flex items-center grow min-w-0 gap-1.5', opensOnTitle && 'ps-1.5', titleOnly && 'min-h-control-sm')
        }
      >
        {content}
      </div>
      {composed.length > 0 ? composed : <DialogHeaderActions closeLabel={closeLabel}>{actions}</DialogHeaderActions>}
    </div>
  );
}

/** The props `DialogHeader` takes, by name. */
export type DialogHeaderProps = ComponentProps<typeof DialogHeader>;

/**
 * The header's actions on a touch screen (lib/touch-kit.ts's box kind, written on the row for each of its controls,
 * the caller's too): each grows to the touch size, high and wide at least, its glyph centred, and draws no tap area.
 * They stand 6 px apart (2 px in the window), where a tap area of the touch size on each would reach over its
 * neighbour's box and take its presses; the quiet buttons draw no fill at rest, so nothing shows of the larger box
 * until the pointer's wash.
 */
const ACTIONS_TOUCH = 'touch:*:min-h-control-touch touch:*:min-w-control-touch touch:*:before:hidden';

/**
 * The header's actions, 12 px after its content and 6 px apart (in the window 2 px apart): the caller's round quiet
 * buttons (the theme's `IconButton` ghost), then the round quiet close button, named by `closeLabel`. Compose it as a
 * direct child of `DialogHeader`. A caller that draws its own close (a `DialogClose` among the children) or wants none
 * writes `closable={false}`, and the default close is left out. The modal header's close has a 44 px tap area on a phone,
 * drawn by nothing.
 */
export function DialogHeaderActions({
  className,
  children,
  closable = true,
  closeLabel = 'Close',
  ...props
}: ComponentProps<'div'> & {
  /** Draw the default close button last (true); false when the caller's children hold their own, or none is wanted. */
  closable?: boolean;
  /** The default close button's accessible name. */
  closeLabel?: string;
}) {
  const window = use(Variant) === 'window';
  return (
    <div
      data-slot="dialog-header-actions"
      className={cn(
        window ? 'flex items-center gap-0.5' : 'flex items-center shrink-0 ps-3 gap-1.5',
        ACTIONS_TOUCH,
        className,
      )}
      {...props}
    >
      {children}
      {closable ? (
        <DialogPrimitive.Close {...{ asChild: true }}>
          <IconButton variant="ghost" shape="pill" size="md" aria-label={closeLabel}>
            <IconButtonIcon icon="x" ink={{ x: 2.41, y: 2.41, w: 9.19, h: 9.19 }} />
          </IconButton>
        </DialogPrimitive.Close>
      ) : null}
    </div>
  );
}

/** The props `DialogHeaderActions` takes, by name. */
export type DialogHeaderActionsProps = ComponentProps<typeof DialogHeaderActions>;

/**
 * The dialog's name, which every dialog needs; put it in the DialogHeader.
 * The header's words, which name the dialog (Radix's title): 13 px at weight 450 in the secondary text colour; in the
 * window 13 px at 500 in the text colour, 6 px in, one line cut short with an ellipsis.
 */
export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  const window = use(Variant) === 'window';
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        'm-0',
        window
          ? 'overflow-hidden ps-1.5 text-base leading-auto font-medium text-foreground text-ellipsis whitespace-nowrap'
          : 'text-base leading-auto font-book text-secondary-foreground',
        className,
      )}
      {...props}
    />
  );
}

/** The props `DialogTitle` takes, by name. */
export type DialogTitleProps = ComponentProps<typeof DialogTitle>;

/**
 * A line that says what the dialog is for, read out with its title; put it in DialogBody.
 * Words that describe the dialog (Radix's description), for a caller that has them: one step under the title's type, in
 * the panel's own ink (as the confirming dialog's line).
 */
export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  const { described } = use(DialogContext);
  useLayoutEffect(() => {
    described(true);
    return () => described(false);
  }, [described]);
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn('text-sm', className)} {...props} />;
}

/** The props `DialogDescription` takes, by name. */
export type DialogDescriptionProps = ComponentProps<typeof DialogDescription>;

/**
 * The dialog's main content (description, fields, text), between its header and footer.
 * The body: 6 px in, round a column 12 px further in, its rows 6 px apart; content taller than the panel's room scrolls
 * inside it, the header and the footer staying in place. In the window it takes the height the header
 * and the foot leave, clipped: 16 px in, 24 px over and 32 px under, its content gathered at its foot in a centred column
 * (520 px at most, at least the body's height); behind it an area 4 px in from either side, rounded 8 px at its top,
 * that fades from the hover grey at its top to the white at its foot.
 */
export function DialogBody({ className, children, ...props }: ComponentProps<'div'>) {
  if (use(Variant) === 'window')
    return (
      <div
        data-slot="dialog-body"
        className={cn(
          'flex flex-col items-center justify-end relative overflow-hidden w-full h-full px-4 pt-6 pb-8 bg-background',
          className,
        )}
        {...props}
      >
        {/* The hover grey it fades from is the tint over the body's background. The fade mixes in sRGB, so the */
        /* transparent stop pales evenly to white; the default (oklab) runs it through a band darker than the stop. */}
        <div
          data-slot="dialog-body-inset"
          aria-hidden="true"
          className="absolute inset-x-1 inset-y-0 rounded-t-lg pointer-events-none bg-linear-to-b/srgb from-tint to-background"
        />
        <div
          data-slot="dialog-body-inner"
          className="flex flex-col items-center justify-center shrink-0 relative w-full min-h-full max-w-130"
        >
          {children}
        </div>
      </div>
    );
  return (
    <div
      data-slot="dialog-body"
      className={cn('flex grow min-h-0 overflow-x-hidden overflow-y-auto px-1.5', className)}
      {...props}
    >
      <div data-slot="dialog-body-inner" className="flex flex-col items-stretch grow max-w-full px-3 gap-1.5">
        {children}
      </div>
    </div>
  );
}

/** The props `DialogBody` takes, by name. */
export type DialogBodyProps = ComponentProps<typeof DialogBody>;

/** The boxes a one-line field sits in at the body's top (the caller's field, the theme's `TextInput`): 2 px, then 2. */
export function DialogTitleBox({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="dialog-title-box" className={cn('flex items-start pt-0.5 gap-1', className)} {...props}>
      <div data-slot="dialog-title-box-inner" className={cn('grow min-w-0 pt-0.5', FIELD_STATES)}>
        {children}
      </div>
    </div>
  );
}

/** The props `DialogTitleBox` takes, by name. */
export type DialogTitleBoxProps = ComponentProps<typeof DialogTitleBox>;

/**
 * The boxes a many-line field sits in under it (the caller's field, the theme's `Textarea`): 16 px into the column's
 * padding either side, scrolling down; at least 76 px, 6 px over the field and 12 px under.
 */
export function DialogDescriptionBox({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-description-box"
      className={cn('overflow-x-hidden overflow-y-auto px-4 -mx-4', className)}
      {...props}
    >
      <div data-slot="dialog-description-inner" className="flex flex-col grow relative max-w-full">
        <div data-slot="dialog-description-control" className={cn('block grow min-h-19 pt-1.5 pb-3', FIELD_STATES)}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** The props `DialogDescriptionBox` takes, by name. */
export type DialogDescriptionBoxProps = ComponentProps<typeof DialogDescriptionBox>;

/** A row of controls under the body (property chips, a round button): 12 px in, 6 px over, 12 px under, wrapping. */
export function DialogToolbar({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="dialog-toolbar" className={cn('min-w-0 px-3 pt-1.5 pb-3', className)} {...props}>
      <div data-slot="dialog-toolbar-row" className="flex items-center flex-wrap min-w-0 gap-1.5">
        {children}
      </div>
    </div>
  );
}

/** The props `DialogToolbar` takes, by name. */
export type DialogToolbarProps = ComponentProps<typeof DialogToolbar>;

/**
 * The dialog's bottom row for its buttons; put them in DialogFooterEnd, the main action last.
 * The footer: a row 12 px under what is over it, 12 px in and under, its two ends 18 px apart at least. In the window,
 * the foot under the body that holds the caller's composer (the theme's `Composer`): 8 px beside and under it, 4 px
 * over it.
 */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  if (use(Variant) === 'window')
    return <div data-slot="dialog-footer" className={cn('px-2 pt-1 pb-2', className)} {...props} />;
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex items-center justify-between mt-3 px-3 pb-3 gap-4.5', className)}
      {...props}
    />
  );
}

/** The props `DialogFooter` takes, by name. */
export type DialogFooterProps = ComponentProps<typeof DialogFooter>;

/** The footer's group at its start (an attach button): its controls 8 px apart. */
export function DialogFooterGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer-group" className={cn('flex items-center gap-2', className)} {...props} />;
}

/** The props `DialogFooterGroup` takes, by name. */
export type DialogFooterGroupProps = ComponentProps<typeof DialogFooterGroup>;

/** The footer's end, growing, its controls at the end 12 px apart (the main action the last). */
export function DialogFooterEnd({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer-end"
      className={cn('flex items-center justify-end grow gap-3', className)}
      {...props}
    />
  );
}

/** The props `DialogFooterEnd` takes, by name. */
export type DialogFooterEndProps = ComponentProps<typeof DialogFooterEnd>;
