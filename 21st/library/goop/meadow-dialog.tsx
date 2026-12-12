'use client';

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
  type Ref,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { CardGutter } from '@/lib/goop/meadow/card-gutter';
import { FLOATING_SURFACE, OVERLAY_INSET, OVERLAY_TITLE } from '@/lib/goop/meadow/floating-surface';
import { useScrimPress } from '@/lib/goop/meadow/scrim-press';
import { TOUCH_HIT } from '@/lib/goop/meadow/touch-kit';
import { cn, partType } from '@/lib/goop/meadow/utils';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';

const SURFACE = `relative rounded-xl bg-popover ${FLOATING_SURFACE}`;

/**
 * Opening, the panel fades and grows in from 96 % on the theme's enter timing (only the fade under reduced motion:
 * motion-enter keeps the opacity alone); closing, it is gone at once, as the popover is.
 */
const PANEL_MOTION = 'transition-[opacity,scale] motion-enter starting:opacity-0 starting:scale-96';

/** The scrim fades in with the panel, on the same timing; closing, it is gone at once. */
const SCRIM_MOTION = 'transition-opacity motion-enter starting:opacity-0';

/** The scrim: the page under the theme's scrim, black at 24 %, the same in dark. */
const SCRIM = 'fixed inset-0 z-50 bg-scrim';

/**
 * The window: 400 px wide and as tall as what it holds, never past its positioner, whatever it holds clipped to its
 * corner (its frame holds it to 600 px at the most, the body scrolling past that).
 */
const WINDOW = 'flex flex-col w-100 max-w-full max-h-full overflow-hidden outline-none pointer-events-auto';

/**
 * The window's positioner: the whole page, taking no press, the window at its end corner 32 px in (12 px on a phone),
 * so the window is never wider or taller than the page less those gutters.
 */
const WINDOW_PLACE = 'fixed inset-0 z-50 flex items-end justify-end p-3 sm:p-8 pointer-events-none';

const dialogContentVariants = cva(
  ['font-sans text-base leading-4 text-foreground cursor-default', SURFACE, PANEL_MOTION].join(' '),
  {
    variants: {
      variant: {
        default: 'flex flex-col relative w-full min-w-0 max-h-full overflow-hidden outline-none pointer-events-auto',
        window: `${WINDOW} font-medium`,
      },
      size: { xs: '', sm: '', md: '', lg: '', full: '' },
    },
    compoundVariants: [
      { variant: 'default', size: 'xs', className: 'max-w-pane-confirm' },
      { variant: 'default', size: 'sm', className: 'max-w-105' },
      { variant: 'default', size: 'md', className: 'max-w-155' },
      { variant: 'default', size: 'lg', className: 'max-w-pane-2xl' },
      { variant: 'default', size: 'full', className: 'max-w-none' },
    ],
    defaultVariants: { variant: 'default', size: 'sm' },
  },
);

type DialogVariant = NonNullable<VariantProps<typeof dialogContentVariants>['variant']>;

/** The content's variant, handed to its header and body so a caller writes it once. */
const Variant = createContext<DialogVariant>('default');

/**
 * Whether the root is modal (Radix's own default, true), whether a description is drawn, and the root's close (for a
 * press on the scrim the primitive misses, lib/scrim-press.ts), for the content.
 */
const DialogContext = createContext<{ modal: boolean; described: (on: boolean) => void; close: () => void }>({
  modal: true,
  described: () => {},
  close: () => {},
});
const Described = createContext(false);

/**
 * A window over the page for one focused task, such as a short form or a question to confirm.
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
 * Wraps the control that opens the dialog: put the theme's Button inside with `asChild`. It writes no `data-slot` of
 * its own, so the button keeps its own.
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
 * Wraps a control that closes the dialog, such as a Cancel button in the footer: put the theme's Button inside with
 * `asChild` (the header's close button is one already). The focus goes back to the trigger.
 */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close {...props} />;
}

/** The props `DialogClose` takes, by name. */
export type DialogCloseProps = ComponentProps<typeof DialogClose>;

/**
 * The dimmed page behind a modal dialog; DialogContent draws it, so add none yourself. Radix draws it only while the
 * root is modal; a press on it closes the dialog. It fades in with the panel.
 */
export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn(SCRIM, SCRIM_MOTION, className)} {...props} />
  );
}

/** The props `DialogOverlay` takes, by name. */
export type DialogOverlayProps = ComponentProps<typeof DialogOverlay>;

/** A static preview's handlers stop Radix's own (focus, dismissal); written outside the panel's render. */
const hold = (event: Event) => event.preventDefault();

/**
 * A frozen preview (`data-still` on the panel), for static documentation pictures: no focus taken, no dismissal by
 * Escape, a press or the focus outside, its scrim a plain element of the overlay's look that ignores the pointer. An
 * attribute JSX accepts but no exported type names; read here and kept off the page.
 */
type Held = { 'data-still'?: boolean };

/**
 * A window's outside press or focus leaves it open: the caller's handler runs first (it may close the window itself),
 * then the primitive's dismissal is stopped.
 */
const keepOpen =
  (handler: ComponentProps<typeof DialogPrimitive.Content>['onInteractOutside']) =>
  (event: Parameters<NonNullable<typeof handler>>[0]) => {
    handler?.(event);
    event.preventDefault();
  };

type Handler<K extends 'onKeyDown' | 'onCloseAutoFocus'> = ComponentProps<typeof DialogPrimitive.Content>[K];

/**
 * A window never loops the focus: a plain Tab (Shift allowed) pressed inside it is the caller's `onKeyDown`'s, then goes
 * no further than the window's frame, so the primitive's loop on the panel never sees it and the browser moves the focus
 * on in the page's order.
 */
const walkOut = (handler: Handler<'onKeyDown'>) => (event: KeyboardEvent<HTMLDivElement>) => {
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
  handler?.(event);
  event.stopPropagation();
};

/**
 * The scrim, the positioner and the panel, in a portal — the end of `<body>`, or `container`. The panel is Radix's
 * content: `role="dialog"`, named by its `DialogTitle`, described by a `DialogDescription` when one is drawn, and
 * `aria-modal` while the root is modal. As it opens the focus moves to its first control (a caller that wants it in a
 * field moves it in `onOpenAutoFocus`); Tab and Shift+Tab loop inside it; Escape, a press on the scrim or a
 * `DialogClose` closes it and the focus goes back to the trigger. `size` sets the modal panel's widest: `xs` 400 px (a
 * confirming question), `sm` 420 px (the default: a share or settings panel of sections), `md` 620 px (a search or a
 * list to pick from), `lg` 920 px (a picker or a table) or `full`; never wider than the page less 12 px each side, centred across it. However tall its content, the panel stays
 * inside the page and its `DialogBody` scrolls, the header and the footer staying in place. `variant="window"` is the
 * floating window over the page's end corner: put it in a root that is not modal (`<Dialog modal={false}>`); a press or
 * the focus outside never closes it (`onInteractOutside` is still called first), Escape and its close button do, and
 * Tab walks out of it in the page's order.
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
  // Whether the window's focus has left it for the page, read as it closes.
  const away = useRef(false);
  const window = kind === 'window';
  // A press on the scrim after a menu was open in the panel, which the primitive misses (lib/scrim-press.ts).
  const { attach, outside, scrim } = useScrimPress({ ref, close, onPointerDownOutside, onInteractOutside });
  // Where the focus went: a window remembers whether it left the panel (by Tab or a press on the page) or came back.
  const track = {
    onFocus: () => {
      away.current = false;
    },
    onBlur: (event: FocusEvent<HTMLDivElement>) => {
      const to = event.relatedTarget;
      if (to && !event.currentTarget.parentElement?.contains(to)) away.current = true;
    },
  };
  // A window closed with the focus on the page leaves it where the person put it; closed with the focus inside, the
  // primitive hands it back to the trigger. The caller's `onCloseAutoFocus` runs first and may decide either way.
  const stayOnPage = (event: Event) => {
    onCloseAutoFocus?.(event);
    if (away.current) event.preventDefault();
    away.current = false;
  };
  const panel = (
    <DialogPrimitive.Content
      ref={attach}
      data-slot="dialog-content"
      data-variant={kind}
      aria-modal={modal ? 'true' : undefined}
      {...(described ? {} : { 'aria-describedby': undefined })}
      data-size={window ? undefined : (size ?? 'sm')}
      className={cn(dialogContentVariants({ variant: kind, size }), className)}
      onPointerDownOutside={still ? hold : outside}
      onInteractOutside={
        (window ? keepOpen(onInteractOutside) : onInteractOutside) as NonNullable<typeof onInteractOutside>
      }
      onKeyDown={onKeyDown}
      onCloseAutoFocus={window ? stayOnPage : onCloseAutoFocus}
      {...props}
      {...(still ? { onOpenAutoFocus: hold, onEscapeKeyDown: hold, onFocusOutside: hold } : {})}
    >
      <Variant value={kind}>
        {window ? (
          // biome-ignore lint/a11y/noStaticElementInteractions: it only hears the window's own controls' Tab and focus moves
          <div
            data-slot="dialog-frame"
            className="flex flex-col grow min-w-0 min-h-0 max-h-150"
            onKeyDown={walkOut(onKeyDown)}
            {...track}
          >
            {children}
          </div>
        ) : (
          children
        )}
      </Variant>
    </DialogPrimitive.Content>
  );
  // A portal keeps React's context: a dialog written straight in an outline Card holds its table on its own inset,
  // never the card's gutter (lib/card-gutter.ts).
  if (window)
    return (
      <CardGutter value={undefined}>
        <DialogPortal container={container}>
          <div data-slot="dialog-viewport" className={WINDOW_PLACE}>
            {panel}
          </div>
        </DialogPortal>
      </CardGutter>
    );
  return (
    <CardGutter value={undefined}>
      <DialogPortal container={container}>
        {still ? (
          <div
            data-slot="dialog-overlay"
            aria-hidden="true"
            className={cn(SCRIM, SCRIM_MOTION, 'pointer-events-none')}
          />
        ) : (
          <DialogOverlay {...scrim} />
        )}
        <div
          data-slot="dialog-viewport"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 pointer-events-none"
        >
          {panel}
        </div>
      </DialogPortal>
    </CardGutter>
  );
}

/** The props `DialogContent` takes, by name. */
export type DialogContentProps = ComponentProps<typeof DialogContent>;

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
  const rest = parts.filter((part) => !composed.includes(part));
  // The modal's title row ends at its title; what follows it stacks under the row (the window keeps one row).
  const title = window ? -1 : rest.findIndex((part) => isValidElement(part) && partType(part) === DialogTitle);
  const content = title < 0 ? rest : rest.slice(0, title + 1);
  const under = title < 0 ? [] : rest.slice(title + 1);
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        'shrink-0 w-full',
        window
          ? 'flex items-center justify-between px-3 h-12 border-b'
          : // the title row's two cells, then each part after the title on a row of its own across both
            `grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-2.5 ${OVERLAY_INSET} py-4 border-b border-input [&>:nth-child(n+3)]:col-span-full`,
        className,
      )}
      {...props}
    >
      <div data-slot="dialog-header-content" className="flex items-center grow min-w-0 gap-1.5">
        {content}
      </div>
      {composed.length > 0 ? composed : <DialogHeaderActions closeLabel={closeLabel}>{actions}</DialogHeaderActions>}
      {under}
    </div>
  );
}

/** The props `DialogHeader` takes, by name. */
export type DialogHeaderProps = ComponentProps<typeof DialogHeader>;

/**
 * The header's actions, 12 px after its content and 4 px apart: the caller's round quiet buttons (the theme's
 * `IconButton` ghost), then the round quiet close button, named by `closeLabel`. Compose it as a direct child of
 * `DialogHeader`. A caller that draws its own close (a `DialogClose` among the children) or wants none writes
 * `closable={false}`, and the default close is left out. The 28 px buttons stand over the header's padding, so the row
 * keeps the title's 20 px line; on a phone each has a 44 px tap area, drawn by nothing.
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
      className={cn('flex items-center shrink-0 ps-3 gap-1', !window && '-my-1.5 -me-1.5', className)}
      {...props}
    >
      {children}
      {closable ? (
        <DialogPrimitive.Close {...{ asChild: true }}>
          <IconButton variant="ghost" shape="pill" size="md" aria-label={closeLabel} className={TOUCH_HIT}>
            <IconButtonIcon icon="x" />
          </IconButton>
        </DialogPrimitive.Close>
      ) : null}
    </div>
  );
}

/** The props `DialogHeaderActions` takes, by name. */
export type DialogHeaderActionsProps = ComponentProps<typeof DialogHeaderActions>;

/**
 * The dialog's name, which every dialog needs; put it in the DialogHeader. The modal's title (lib/floating-surface.ts):
 * 14 px on a 20 px line at the medium weight in the text colour; a long name wraps.
 */
export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(`min-w-0 wrap-break-word ${OVERLAY_TITLE} text-foreground select-text`, className)}
      {...props}
    />
  );
}

/** The props `DialogTitle` takes, by name. */
export type DialogTitleProps = ComponentProps<typeof DialogTitle>;

/**
 * A line that says what the dialog is for, read out with its title; put it in DialogBody. 13 px on a 16 px line in the
 * muted grey.
 */
export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  const { described } = use(DialogContext);
  useLayoutEffect(() => {
    described(true);
    return () => described(false);
  }, [described]);
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-base leading-4 text-muted-foreground select-text', className)}
      {...props}
    />
  );
}

/** The props `DialogDescription` takes, by name. */
export type DialogDescriptionProps = ComponentProps<typeof DialogDescription>;

/** A caller's ref, given the node as React would. */
function assign<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
}

/**
 * Whether more of a scrolling box waits below what shows: read as it mounts, as it scrolls and as it or its content
 * changes size (where the page has no ResizeObserver, on scrolling alone).
 */
function useMoreBelow(): [boolean, (node: HTMLDivElement | null) => void] {
  const [more, setMore] = useState(false);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!node) return;
    const read = () => setMore(node.scrollHeight - node.scrollTop - node.clientHeight > 1);
    read();
    node.addEventListener('scroll', read, { passive: true });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(read);
    watch?.observe(node);
    if (node.firstElementChild) watch?.observe(node.firstElementChild);
    return () => {
      node.removeEventListener('scroll', read);
      watch?.disconnect();
    };
  }, [node]);
  return [more, setNode];
}

const FADE = [
  'sticky bottom-0 shrink-0 h-16 -mt-16 pointer-events-none',
  'bg-linear-to-t from-popover to-popover/0 transition-opacity motion-overlay',
].join(' ');

/**
 * The dialog's main content (a description, fields, sections of rows), between its header and footer: 16 px each side
 * (lib/floating-surface.ts, OVERLAY_INSET), 16 px under the header's hairline and 10 px over the footer's band, what it
 * holds 20 px apart. A section is the caller's own block: a small muted label (12/16, medium) 6 px over its rows, each
 * row stepping out to 10 px from the panel's sides (OVERLAY_ROW_INSET) with 6 px round its lead. Content taller than
 * the panel's room scrolls inside it, the header and the footer staying in place, and while more waits below a 64 px
 * fade at its foot says so. In the window it takes the height the header and the footer leave, 12 px in, its rows
 * 4 px apart.
 */
export function DialogBody({ className, children, ref, ...props }: ComponentProps<'div'>) {
  const window = use(Variant) === 'window';
  const [more, watch] = useMoreBelow();
  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      watch(node);
      assign(ref, node);
    },
    [watch, ref],
  );
  return (
    <div
      ref={attach}
      data-slot="dialog-body"
      data-more={more ? '' : undefined}
      className={cn('flex flex-col grow min-h-0 overflow-x-hidden overflow-y-auto', className)}
      {...props}
    >
      <div
        data-slot="dialog-body-inner"
        className={cn(
          'flex flex-col items-stretch grow shrink-0 min-w-0',
          window ? 'px-3 py-3 gap-1' : `${OVERLAY_INSET} pt-4 pb-2.5 gap-5`,
        )}
      >
        {children}
      </div>
      <div data-slot="dialog-body-scroll" aria-hidden="true" className={cn(FADE, more ? 'opacity-100' : 'opacity-0')} />
    </div>
  );
}

/** The props `DialogBody` takes, by name. */
export type DialogBodyProps = ComponentProps<typeof DialogBody>;

export function DialogTitleBox({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="dialog-title-box" className={cn('flex items-start not-first:pt-1', className)} {...props}>
      <div data-slot="dialog-title-box-inner" className="grow min-w-0">
        {children}
      </div>
    </div>
  );
}

/** The props `DialogTitleBox` takes, by name. */
export type DialogTitleBoxProps = ComponentProps<typeof DialogTitleBox>;

/**
 * The boxes a many-line field sits in under it (the caller's field, the theme's `Textarea`, which grows with its words
 * from one row), for a form a caller builds: 4 px over the field, on top of the body's own gap, scrolling down past
 * the panel's room.
 */
export function DialogDescriptionBox({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="dialog-description-box" className={cn('overflow-x-hidden overflow-y-auto', className)} {...props}>
      <div data-slot="dialog-description-inner" className="flex flex-col grow relative max-w-full">
        <div data-slot="dialog-description-control" className="block grow pt-1">
          {children}
        </div>
      </div>
    </div>
  );
}

/** The props `DialogDescriptionBox` takes, by name. */
export type DialogDescriptionBoxProps = ComponentProps<typeof DialogDescriptionBox>;

export function DialogToolbar({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="dialog-toolbar" className={cn(`shrink-0 min-w-0 ${OVERLAY_INSET} pb-2`, className)} {...props}>
      <div data-slot="dialog-toolbar-row" className="flex items-center flex-wrap min-w-0 gap-1">
        {children}
      </div>
    </div>
  );
}

/** The props `DialogToolbar` takes, by name. */
export type DialogToolbarProps = ComponentProps<typeof DialogToolbar>;

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  const window = use(Variant) === 'window';
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'flex items-center justify-between shrink-0',
        window ? 'px-3 pb-3 gap-2' : 'min-h-12 p-2 gap-4 border-t border-input bg-background dark:bg-accent',
        className,
      )}
      {...props}
    />
  );
}

/** The props `DialogFooter` takes, by name. */
export type DialogFooterProps = ComponentProps<typeof DialogFooter>;

/** The footer's group at its start (a quiet button, a switch): its controls 8 px apart. */
export function DialogFooterGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer-group" className={cn('flex items-center gap-2', className)} {...props} />;
}

/** The props `DialogFooterGroup` takes, by name. */
export type DialogFooterGroupProps = ComponentProps<typeof DialogFooterGroup>;

/** The footer's end, growing, its controls at the end 8 px apart (the main action the last). */
export function DialogFooterEnd({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer-end"
      className={cn('flex items-center justify-end grow gap-2', className)}
      {...props}
    />
  );
}

/** The props `DialogFooterEnd` takes, by name. */
export type DialogFooterEndProps = ComponentProps<typeof DialogFooterEnd>;
