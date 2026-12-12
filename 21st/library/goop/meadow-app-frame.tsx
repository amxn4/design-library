'use client';

import {
  type ComponentProps,
  cloneElement,
  createContext,
  isValidElement,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { IconButton, IconButtonIcon } from '@/components/ui/goop/meadow/icon-button';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/goop/meadow/sheet';
import { TopBarAction } from '@/components/ui/goop/meadow/top-bar';
import { useLatest } from '@/lib/goop/meadow/latest';
import { type AppFrameArrangement, LAYOUT } from '@/lib/goop/meadow/layout';
import { InRailColumn } from '@/lib/goop/meadow/sidebar-rail';
import { cn } from '@/lib/goop/meadow/utils';

/** What scrolls below the breakpoint: the document (`page`), or the container's body inside a frame of the window's height (`panel`). */
export type AppFrameScroll = 'page' | 'panel';

/** The second panel as it tells the frame: whether it holds the window below the breakpoint, its id, how to switch it. */
type Second = { open: boolean; id: string; change: (open: boolean) => void };

/** The first container's place beside a second: the page, the list column, or the wider to-do column. */
type Size = 'fill' | 'list' | 'tasks';

/**
 * What one part hands another between a press and the layout pass after it, never drawn: read and written through its
 * two functions (the parts never write the frame's own value), the same for the frame's life.
 */
type Hand<T> = { read: () => T; hold: (value: T) => void };

/** A hand holding `start` until a part holds another value. */
function hand<T>(start: T): Hand<T> {
  let value = start;
  return {
    read: () => value,
    hold: (next) => {
      value = next;
    },
  };
}

/** What the frame hands its parts. */
type Frame = {
  scroll: AppFrameScroll;
  footer: boolean;
  /** A bottom navigation is given (`phoneNav`): on a phone the foot is its own row, a mounted foot over the bar. */
  tabBar: boolean;
  /** Below the breakpoint (true), from it up (false), or unknown (null: a window that answers no width query). */
  narrow: boolean | null;
  second: Second | null;
  setSecond: (second: Second | null) => void;
  first: Size;
  setFirst: (size: Size) => void;
  /** The list column shown beside the page from the breakpoint up (`listOpen`), and how to switch it. */
  listOpen: boolean;
  setListOpen: (open: boolean) => void;
  /** The list column's id, which its toggle names as what it controls. */
  listId: string;
  setListId: (id: string | undefined) => void;
  /** A toggle a press removed hands the keyboard's focus to the one that takes its place. */
  handoff: Hand<boolean>;
  /** The control that opened the second panel: the focus goes back there as it closes. */
  opener: Hand<HTMLElement | null>;
  /** Closed while its trigger was out of the page: the trigger takes the focus as it is drawn again. */
  back: Hand<boolean>;
};

const FrameContext = createContext<Frame | null>(null);

/**
 * What the frame hands its rail, its panel and its trigger about the navigation: whether it is drawn open (below the
 * breakpoint alone), its names, where it is drawn, how a link closes it, and the list column's seat in it (the element
 * the panel draws its content into while the record holds the page). Null outside a frame.
 */
type Navigation = {
  drawn: boolean;
  label: string;
  closeLabel: string;
  container: HTMLElement | null | undefined;
  close: () => void;
  listSeat: HTMLElement | null;
  setListSeat: (node: HTMLElement | null) => void;
  /** The trigger that opened it (a page and its list each hold one): the focus goes back there as it closes. */
  opener: Hand<HTMLElement | null>;
};

const NavigationContext = createContext<Navigation | null>(null);

/** Inside the rail (its row or its sheet): the list toggle there shows only while the list is collapsed. */
const InRail = createContext(false);
/** Inside the open navigation: the triggers and the list toggle are not drawn there. */
const InSheet = createContext(false);

/**
 * A seam for a frame composed round this one: what it changes in every `AppFramePanel` inside it, one a page template
 * draws itself included (a context reaches it where props cannot). `className` goes on the panel, before the caller's;
 * `moveHeader`, once given, draws the panel's header its own way in the place of the panel's holder. Null, as in this
 * frame alone (each `AppFrame` starts with none): nothing changes. A page never provides it.
 */
export const AppFramePanelSeam = createContext<{
  className?: string;
  moveHeader?: (header: ReactNode) => ReactNode;
} | null>(null);

/**
 * The window from the breakpoint up, on the bound the frame's `max-narrow:` classes compile to: the theme's
 * `--breakpoint-narrow` (its `breakpoint.narrow` token + 1 px), read off the window's root, 768 px where none is declared.
 */
const wideQuery = (view: Window): string => {
  const key = view.getComputedStyle?.(view.document.documentElement).getPropertyValue('--breakpoint-narrow').trim();
  return `(width >= ${key || '768px'})`;
};

/**
 * Whether the window the frame is in is below the breakpoint, read from that window's own `matchMedia` and followed as
 * it changes. Before a window is read (a server render, the first one) it counts as wide; a window that answers no
 * width query is `null`, unknown.
 */
function useNarrow(view: Window | null): boolean | null {
  const [narrow, setNarrow] = useState<boolean | null>(false);
  useLayoutEffect(() => {
    if (!view) return;
    const query = typeof view.matchMedia === 'function' ? view.matchMedia(wideQuery(view)) : null;
    // a window that answers no width query: unknown
    const read = () => setNarrow(query ? !query.matches : null);
    read();
    if (!query) return;
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, [view]);
  return narrow;
}

/** A trigger's given control, named by the trigger's `aria-label` where it has no name of its own. */
function namedControl(control: ReactElement, named: string | undefined): ReactElement {
  if (named === undefined || !isValidElement<{ 'aria-label'?: string }>(control)) return control;
  if (control.props['aria-label'] !== undefined) return control;
  return cloneElement(control, { 'aria-label': named });
}

/** The caller's ref and the frame's own on one element. */
function bothRefs<T>(caller: Ref<T> | undefined, own: (node: T | null) => void): (node: T | null) => void {
  return (node) => {
    own(node);
    if (typeof caller === 'function') caller(node);
    else if (caller) caller.current = node;
  };
}

/** A frozen preview (`data-still` on the frame): the open navigation held as a picture, never closed. */
type Held = { 'data-still'?: boolean };

/**
 * The frame: the window's width and height on the page's own fill, clipping so the document never scrolls from the
 * breakpoint up; a stacking context; the rail, the list column and the page in a row. With a strip, 36 px of room under
 * the row for it.
 */
const APP_FRAME = 'relative isolate flex w-full h-dvh overflow-hidden bg-background text-foreground';
const APP_FRAME_FOOT = 'pb-9';

/**
 * Below the breakpoint, with the page scrolling (the default): at least the window's small height and as tall as its
 * content, the document scrolling; a column (the one container, then a mounted strip).
 */
const APP_FRAME_PAGE_SCROLL = 'max-narrow:flex-col max-narrow:h-auto max-narrow:min-h-svh max-narrow:overflow-visible';
const APP_FRAME_PAGE_FOOT = 'max-narrow:pb-0';

/**
 * Under a floating foot the frame keeps no strip's room. Each container's body keeps the foot's height free under its
 * last row (`--app-frame-foot`, the foot's height as it is laid out, set before the first paint: 62 px with the bar at
 * one line) and what is focused in it scrolls 16 px further above the foot, so its row clears it too (the browser
 * scrolls the control, not the row). A week calendar runs under the foot to the window's end: its body keeps no room,
 * its own hours do.
 */
const APP_FRAME_FLOATING = [
  '[&:has(>[data-floating])]:pb-0',
  '[--app-frame-foot:--spacing(16)]',
  '[&:has(>[data-floating])_[data-frame-body]]:pb-(--app-frame-foot)',
  '[&:has(>[data-floating])_[data-frame-body]_*]:scroll-mb-[calc(var(--app-frame-foot)+--spacing(4))]',
  '[&:has(>[data-floating])_[data-frame-body]:has([data-slot=week-calendar])]:pb-0',
  '[&:has(>[data-floating])_[data-slot=week-calendar-scroller]]:pb-(--app-frame-foot)',
].join(' ');

/** Below the breakpoint with the page scrolling, the foot takes its own row after the page: the bodies keep none. */
const APP_FRAME_FLOATING_PAGE = [
  'max-narrow:[&:has(>[data-floating])_[data-frame-body]]:pb-0',
  'max-narrow:[&:has(>[data-floating])_[data-slot=week-calendar-scroller]]:pb-0',
].join(' ');

/** With a bottom navigation, the frame is a column on a phone whatever scrolls (the page, then the foot), keeping no strip's room. */
const APP_FRAME_TAB_BAR_COLUMN = 'max-narrow:flex-col max-narrow:pb-0';

/**
 * The foot on a phone: a mounted foot (the strip, the floating bar) over the bar, one row sticking at the window's foot
 * as the page scrolls under it, raised as the containers' headers are. From the breakpoint up it draws no box (the
 * foot is the frame's as before, the bar hidden).
 */
const APP_FRAME_TAB_BAR_FOOT =
  'contents max-narrow:sticky max-narrow:bottom-0 max-narrow:z-10 max-narrow:flex max-narrow:flex-col max-narrow:shrink-0';

/** The bottom navigation's box: in place in the foot, shown below the breakpoint alone. */
const APP_FRAME_TAB_BAR = 'narrow:hidden';

/**
 * The floating foot's room from the breakpoint up, where it stands in the bottom navigation's foot (a box drawing none
 * there): the frame's own rules above, through that box. On a phone it has its own row over the bar, and keeps none.
 */
const APP_FRAME_FLOATING_OVER_BAR = [
  'not-max-narrow:[&:has(>[data-slot=app-frame-phone-foot]>[data-floating])]:pb-0',
  'not-max-narrow:[&:has(>[data-slot=app-frame-phone-foot]>[data-floating])_[data-frame-body]]:pb-(--app-frame-foot)',
  'not-max-narrow:[&:has(>[data-slot=app-frame-phone-foot]>[data-floating])_[data-frame-body]_*]:scroll-mb-[calc(var(--app-frame-foot)+--spacing(4))]',
  'not-max-narrow:[&:has(>[data-slot=app-frame-phone-foot]>[data-floating])_[data-frame-body]:has([data-slot=week-calendar])]:pb-0',
  'not-max-narrow:[&:has(>[data-slot=app-frame-phone-foot]>[data-floating])_[data-slot=week-calendar-scroller]]:pb-(--app-frame-foot)',
].join(' ');

/** The page's frame: `<AppFrame><AppFrameRail>…</AppFrameRail><AppFramePanel size="list" header={…}>…</AppFramePanel><AppFrameSecondPanel header={…}>…</AppFrameSecondPanel></AppFrame>`. */
export function AppFrame({
  arrangement,
  scroll,
  footer,
  navigationOpen,
  defaultNavigationOpen = false,
  onNavigationOpenChange,
  navigationLabel = 'Navigation',
  navigationCloseLabel = 'Close navigation',
  listOpen,
  defaultListOpen = true,
  onListOpenChange,
  phoneNav,
  container,
  className,
  children,
  ref,
  ...rest
}: ComponentProps<'div'> & {
  /** The contract's arrangement (the catalogue's ids): Meadow draws `rail` alone, every other id as it. Left out, `rail`. */
  arrangement?: AppFrameArrangement;
  /**
   * What scrolls below the breakpoint: `page` (the default), the document, a container's header sticking at the window's
   * top; or `panel`, the container's body inside a frame of the window's height, for a page that keeps a part pinned
   * under its content. From the breakpoint up the bodies scroll in either.
   */
  scroll?: AppFrameScroll | undefined;
  /** The foot, an `AppFrameFooter`: a strip across it, or (`floating`) a bar over the page; none if left out. */
  footer?: ReactNode;
  /** Whether the navigation is open below the breakpoint, when the caller holds it. */
  navigationOpen?: boolean;
  /** Whether the navigation starts open, when the frame holds it. */
  defaultNavigationOpen?: boolean;
  /**
   * Called as the navigation opens or closes: by its trigger, its close control, Escape, the scrim, a link in it, or
   * the window reaching the breakpoint.
   */
  onNavigationOpenChange?: (open: boolean) => void;
  /** The open navigation's spoken name. */
  navigationLabel?: string;
  /** Its close control's spoken name. */
  navigationCloseLabel?: string;
  /** Whether the list column is shown beside the page from the breakpoint up, when the caller holds it. */
  listOpen?: boolean;
  /** Whether the list column starts shown (the default) or collapsed, when the frame holds it. */
  defaultListOpen?: boolean;
  /** Called as the list column is collapsed (`false`) or shown again (`true`) by an `AppFrameListToggle`. */
  onListOpenChange?: (open: boolean) => void;
  /** Where the open navigation is drawn; the end of `<body>` when left out. */
  container?: HTMLElement | null;
  /**
   * A phone's bottom navigation, across the foot below `narrow`: the theme's TabBar of the app's places (five or
   * fewer; more keep the menu button's sheet alone). Left out, none is drawn.
   */
  phoneNav?: ReactNode;
}) {
  const { 'data-still': still = false, ...props } = rest as typeof rest & Held;
  const scrolls = scroll ?? 'page';
  const strip = footer !== undefined && footer !== null && footer !== false;
  const bar = phoneNav !== undefined && phoneNav !== null && phoneNav !== false;
  const [view, setView] = useState<Window | null>(null);
  const own = useCallback((node: HTMLDivElement | null) => {
    if (node) setView(node.ownerDocument.defaultView);
  }, []);
  const root = useMemo(() => bothRefs(ref, own), [ref, own]);
  const narrow = useNarrow(view);
  // the navigation
  const [held, setHeld] = useState(defaultNavigationOpen);
  const open = navigationOpen ?? held;
  const setOpen = useCallback(
    (next: boolean) => {
      if (navigationOpen === undefined) setHeld(next);
      onNavigationOpenChange?.(next);
    },
    [navigationOpen, onNavigationOpenChange],
  );
  // The window growing past the breakpoint closes an open navigation, once, as it crosses.
  const wasNarrow = useRef(narrow);
  useEffect(() => {
    if (wasNarrow.current === true && narrow === false && open && !still) setOpen(false);
    wasNarrow.current = narrow;
  }, [narrow, open, still, setOpen]);
  // Its trigger opens it below the breakpoint alone; where the width is unknown, a press is the witness it is shown.
  const change = useCallback(
    (next: boolean) => {
      if (next && narrow === false) return;
      setOpen(next);
    },
    [narrow, setOpen],
  );
  const drawn = open && narrow !== false;
  const close = useCallback(() => setOpen(false), [setOpen]);
  const [listSeat, setListSeat] = useState<HTMLElement | null>(null);
  const [navigationOpener] = useState(() => hand<HTMLElement | null>(null));
  // the list column
  const [listHeld, setListHeld] = useState(defaultListOpen);
  const listShown = listOpen ?? listHeld;
  const setListOpen = useCallback(
    (next: boolean) => {
      if (listOpen === undefined) setListHeld(next);
      onListOpenChange?.(next);
    },
    [listOpen, onListOpenChange],
  );
  const ownListId = useId();
  const [givenListId, setListId] = useState<string | undefined>(undefined);
  const [handoff] = useState(() => hand(false));
  // the two containers
  const [second, setSecond] = useState<Second | null>(null);
  const [first, setFirst] = useState<Size>('fill');
  const [opener] = useState(() => hand<HTMLElement | null>(null));
  const [back] = useState(() => hand(false));
  const frame = useMemo<Frame>(
    () => ({
      scroll: scrolls,
      footer: strip,
      tabBar: bar,
      narrow,
      second,
      setSecond,
      first,
      setFirst,
      listOpen: listShown,
      setListOpen,
      listId: givenListId ?? ownListId,
      setListId,
      handoff,
      opener,
      back,
    }),
    [scrolls, strip, bar, narrow, second, first, listShown, setListOpen, givenListId, ownListId, handoff, opener, back],
  );
  const navigation = useMemo<Navigation>(
    () => ({
      drawn,
      label: navigationLabel,
      closeLabel: navigationCloseLabel,
      container,
      close,
      listSeat,
      setListSeat,
      opener: navigationOpener,
    }),
    [drawn, navigationLabel, navigationCloseLabel, container, close, listSeat, navigationOpener],
  );
  return (
    <FrameContext.Provider value={frame}>
      <NavigationContext.Provider value={navigation}>
        <Sheet open={drawn} onOpenChange={change} data-still={still}>
          <div
            data-slot="app-frame"
            // the free frame draws the rail whatever is asked; the Pro arrangements part draws the others
            data-arrangement="rail"
            data-asked={arrangement}
            className={cn(
              APP_FRAME,
              strip && APP_FRAME_FOOT,
              scrolls === 'page' && APP_FRAME_PAGE_SCROLL,
              strip && scrolls === 'page' && APP_FRAME_PAGE_FOOT,
              strip && APP_FRAME_FLOATING,
              strip && scrolls === 'page' && APP_FRAME_FLOATING_PAGE,
              bar && APP_FRAME_TAB_BAR_COLUMN,
              bar && strip && APP_FRAME_FLOATING_OVER_BAR,
              className,
            )}
            ref={root}
            {...props}
          >
            <AppFramePanelSeam.Provider value={null}>{children}</AppFramePanelSeam.Provider>
            {bar ? (
              <div data-slot="app-frame-phone-foot" className={APP_FRAME_TAB_BAR_FOOT}>
                {strip ? footer : null}
                <div data-slot="app-frame-phone-nav" className={APP_FRAME_TAB_BAR}>
                  {phoneNav}
                </div>
              </div>
            ) : strip ? (
              footer
            ) : null}
          </div>
        </Sheet>
      </NavigationContext.Provider>
    </FrameContext.Provider>
  );
}

/** The props `AppFrame` takes, by name. */
export type AppFrameProps = ComponentProps<typeof AppFrame>;

const APP_FRAME_RAIL_COLUMN = [
  'flex flex-col shrink-0 items-start w-17 min-h-0 gap-3 ps-4 py-2.5',
  'bg-background border-e border-input',
  '[&>hr]:ms-1 [&>hr]:h-px [&>hr]:w-7 [&>hr]:shrink-0 [&>hr]:border-0 [&>hr]:bg-input',
  '[&>:last-child:not(:first-child)]:mt-auto',
  // Holding the theme's Sidebar (a caller's frame written on Trail's names, `AppFrameRail > Sidebar`): the rail is its
  // holder at the Sidebar's own width, which draws its own column, insets and end edge; the 68 px column never cuts it.
  'has-[>[data-slot=sidebar]]:w-auto has-[>[data-slot=sidebar]]:gap-0 has-[>[data-slot=sidebar]]:p-0',
  'has-[>[data-slot=sidebar]]:border-e-0',
].join(' ');

/** In the row: out below the breakpoint (the navigation's sheet holds it there). */
const APP_FRAME_RAIL = 'max-narrow:hidden';

/**
 * The open navigation: the theme's Sheet at the start edge, as wide as what it holds (the rail, and the list column
 * beside it while the record holds the page), the window's height, flush and square, on the page's own fill — never the
 * sheet's 400 px white card — its two columns in a row.
 */
const APP_FRAME_NAVIGATION = 'flex-row w-auto max-w-full rounded-none bg-background';

/** The rail's column in the open navigation: the window's height. */
const APP_FRAME_NAVIGATION_RAIL = 'h-full';

/** The list column's seat in the open navigation: the list's width and edge, its header over its body, which scrolls. */
const APP_FRAME_NAVIGATION_LIST = cn('flex flex-col shrink-0 h-full min-h-0 border-e border-input', LAYOUT.panels.list);

/**
 * The open navigation's close control, the theme's quiet IconButton with the pack's close mark: hidden until the
 * keyboard's focus lands on it, as a skip link is, then shown at the top end corner over what is drawn there.
 */
const APP_FRAME_NAVIGATION_CLOSE = 'absolute top-2.5 end-2 z-10 not-focus-visible:sr-only';

/** The to-do column's seat there: its width, giving way where the phone is narrower than the rail and it. */
const APP_FRAME_NAVIGATION_TASKS = 'flex flex-col shrink min-w-0 h-full min-h-0 border-e border-input w-pane-tasks';

/** A press that lands on a link (an `a` with an `href`) inside the open navigation, which closes it as it is followed. */
const onLink = (target: EventTarget | null): boolean => {
  const link = typeof (target as Element | null)?.closest === 'function' ? (target as Element).closest('a') : null;
  return link?.hasAttribute('href') === true;
};

/**
 * The rail: the app's navigation (a `nav`; name it with `aria-label`), its IconButtons one over the other (one left
 * unsized is the rail's 36 px control, as every other there), `<hr />` between groups, the person last. Below the breakpoint, while the navigation is open, the same content is drawn in the
 * frame's sheet instead.
 */
export function AppFrameRail({ className, children, ...props }: ComponentProps<'nav'>) {
  const navigation = useContext(NavigationContext);
  const frame = useContext(FrameContext);
  const drawn = navigation?.drawn === true;
  const close = navigation?.close;
  // The list folds into the navigation beside the rail while the record holds the page below the breakpoint.
  const listFolds = frame !== null && frame.first !== 'fill' && frame.second?.open === true;
  const seatWords = frame?.first === 'tasks' ? APP_FRAME_NAVIGATION_TASKS : APP_FRAME_NAVIGATION_LIST;
  // A link followed inside the open navigation closes it, once its click is over (a router's own handlers run first).
  const panel = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !close) return;
      const view = node.ownerDocument.defaultView;
      const follow = (event: Event) => {
        if (onLink(event.target)) view?.setTimeout(close);
      };
      node.addEventListener('click', follow);
      return () => node.removeEventListener('click', follow);
    },
    [close],
  );
  const setSeat = navigation?.setListSeat;
  if (drawn && navigation)
    return (
      <SheetContent
        side="start"
        container={navigation.container}
        className={APP_FRAME_NAVIGATION}
        ref={panel}
        onCloseAutoFocus={(event) => {
          // back on the trigger that opened it, never the last one drawn
          const to = navigation.opener.read();
          if (!to?.isConnected) return;
          event.preventDefault();
          to.focus();
        }}
      >
        <InSheet value={true}>
          <SheetTitle className="sr-only">{navigation.label}</SheetTitle>
          <SheetClose {...{ asChild: true }}>
            <IconButton
              variant="ghost"
              shape="pill"
              size="md"
              aria-label={navigation.closeLabel}
              className={APP_FRAME_NAVIGATION_CLOSE}
            >
              <IconButtonIcon icon="x" />
            </IconButton>
          </SheetClose>
          <InRail value={true}>
            <InRailColumn value={true}>
              <nav
                data-slot="app-frame-rail"
                className={cn(APP_FRAME_RAIL_COLUMN, APP_FRAME_NAVIGATION_RAIL, className)}
                {...props}
              >
                {children}
              </nav>
            </InRailColumn>
          </InRail>
          {listFolds ? <div data-slot="app-frame-navigation-list" className={seatWords} ref={setSeat} /> : null}
        </InSheet>
      </SheetContent>
    );
  return (
    <InRail value={true}>
      <InRailColumn value={true}>
        <nav data-slot="app-frame-rail" className={cn(APP_FRAME_RAIL_COLUMN, APP_FRAME_RAIL, className)} {...props}>
          {children}
        </nav>
      </InRailColumn>
    </InRail>
  );
}

/** The props `AppFrameRail` takes, by name. */
export type AppFrameRailProps = ComponentProps<typeof AppFrameRail>;

/** A container: a column of its header and its body on the page's fill, clipping sideways. */
const APP_FRAME_CONTAINER = 'flex flex-col min-w-0 overflow-hidden bg-background';

/** The panel alone, or beside a side pane: it takes the row. */
const APP_FRAME_PANEL_FILL = 'grow';

/**
 * The list column beside a second panel (`size="list"`): never growing or shrinking, at the theme's list width
 * (`LAYOUT.panels.list`), a hairline at its end edge; below the breakpoint, where it holds the window, the window's width
 * (`LAYOUT.panels.alone`).
 */
const APP_FRAME_PANEL_LIST = cn('grow-0 shrink-0 border-e border-input', LAYOUT.panels.list);

/** The to-do column beside a second panel (`size="tasks"`): as the list column, at the theme's tasks width. */
const APP_FRAME_PANEL_TASKS = 'grow-0 shrink-0 border-e border-input w-pane-tasks';

/** Collapsed by its toggle, from the breakpoint up: the rail and the page alone. */
const APP_FRAME_PANEL_COLLAPSED = 'not-max-narrow:hidden';

/** The header's holder: outside the scrolling body, never shrinking, raised over it. */
const APP_FRAME_HEADER = 'relative z-10 shrink-0';

/** The body: what the header leaves, the container's one scroller; a long unbroken value breaks inside its box. */
const APP_FRAME_BODY = 'flex flex-col grow min-h-0 overflow-y-auto max-narrow:wrap-anywhere';

/**
 * Below the breakpoint with the page scrolling: the container clips sideways without becoming a scroller; its header
 * sticks at the window's top on the page's fill; its body scrolls nothing of its own (the document does).
 */
const APP_FRAME_PAGE = {
  container: 'max-narrow:overflow-clip',
  header: 'max-narrow:sticky max-narrow:top-0 max-narrow:bg-background',
  body: 'max-narrow:overflow-visible',
} as const;

/** The room a mounted strip keeps under a container once the page scrolls below the breakpoint: none, it follows. */
const APP_FRAME_FOOT_PAGE = 'max-narrow:mb-0';

/**
 * The page's `main`: the list column (`size="list"`) or the wider to-do column (`size="tasks"`), each beside an
 * `AppFrameSecondPanel`, or the page itself (`fill`, the default). Its `header` (a header row, or a TopBar with
 * `role="banner"`) over its body, which scrolls.
 */
export function AppFramePanel({
  className,
  header,
  size = 'fill',
  id,
  children,
  ...props
}: ComponentProps<'main'> & {
  /** Its header, never scrolled with the body: the list's header row, or the page's TopBar. */
  header?: ReactNode;
  /**
   * Beside an `AppFrameSecondPanel`: `list` is the list column at the theme's list width and `tasks` the wider to-do
   * column (a week beside it), the second the page either way; `fill` (the default) takes the row, the second the side
   * pane. With no second panel, each takes the whole row.
   */
  size?: 'fill' | 'list' | 'tasks';
}) {
  const frame = useContext(FrameContext);
  const navigation = useContext(NavigationContext);
  const seam = useContext(AppFramePanelSeam);
  const ownId = useId();
  const panelId = id ?? ownId;
  const setFirst = frame?.setFirst;
  const setListId = frame?.setListId;
  // The frame learns the panel's size (the second panel's width) and its id (the list toggle's `aria-controls`).
  useLayoutEffect(() => {
    if (!setFirst) return;
    setFirst(size);
    return () => setFirst('fill');
  }, [size, setFirst]);
  useLayoutEffect(() => {
    if (!setListId) return;
    setListId(panelId);
    return () => setListId(undefined);
  }, [panelId, setListId]);
  const page = (frame?.scroll ?? 'page') === 'page';
  const second = frame?.second ?? null;
  const list = size !== 'fill' && second !== null;
  // Below the breakpoint the record holds the window while the second is open; the list folds into the navigation.
  const replaced = second?.open === true;
  const seat = navigation?.drawn && list && replaced ? navigation.listSeat : null;
  // In the navigation's sheet the list keeps its own scroller whatever the page does: the sheet is the window's height.
  const content = (scrolls: boolean) => (
    <>
      {header == null ? null : seam?.moveHeader ? (
        seam.moveHeader(header)
      ) : (
        <div data-slot="app-frame-panel-header" className={cn(APP_FRAME_HEADER, scrolls && APP_FRAME_PAGE.header)}>
          {header}
        </div>
      )}
      <div
        data-slot="app-frame-panel-body"
        data-frame-body=""
        className={cn(APP_FRAME_BODY, scrolls && APP_FRAME_PAGE.body)}
      >
        {children}
      </div>
    </>
  );
  return (
    <>
      <main
        data-slot="app-frame-panel"
        data-size={size}
        id={panelId}
        className={cn(
          APP_FRAME_CONTAINER,
          list ? (size === 'tasks' ? APP_FRAME_PANEL_TASKS : APP_FRAME_PANEL_LIST) : APP_FRAME_PANEL_FILL,
          LAYOUT.panels.alone,
          page && APP_FRAME_PAGE.container,
          replaced && LAYOUT.panels.fold,
          list && frame?.listOpen === false && APP_FRAME_PANEL_COLLAPSED,
          frame?.footer && page && APP_FRAME_FOOT_PAGE,
          seam?.className,
          className,
        )}
        {...props}
      >
        {seat ? null : content(page)}
      </main>
      {seat ? createPortal(<InSheet value={true}>{content(false)}</InSheet>, seat) : null}
    </>
  );
}

/** The props `AppFramePanel` takes, by name. */
export type AppFramePanelProps = ComponentProps<typeof AppFramePanel>;

/** The page beside the list column: it takes the rest of the row. */
const APP_FRAME_SECOND_PAGE = 'grow';

/** The side pane beside a `fill` panel: never growing or shrinking, at the theme's side column width, a hairline at its start. */
const APP_FRAME_SECOND_SIDE = cn('grow-0 shrink-0 border-s border-input', LAYOUT.columns.width);

/**
 * Its close control below the breakpoint, while it holds the window: the theme's quiet IconButton with the pack's
 * back mark, hidden until the keyboard's focus lands on it (as the navigation's is), then shown at the top start corner.
 */
const APP_FRAME_SECOND_CLOSE = 'absolute top-2.5 start-2 z-10 not-focus-visible:sr-only';

/**
 * The second container: beside a `size="list"` or `size="tasks"` panel, the page (a record, a week) that takes the
 * rest of the row; beside a `fill` panel, the side pane at the theme's side column width. A labelled region (name it:
 * `aria-label` or `aria-labelledby`), after the panel in the document; its own `header` (the theme's TopBar) over its own body, which
 * scrolls. Below the breakpoint the window holds one container: this one while it is open (`open` / `defaultOpen` /
 * `onOpenChange`; `AppFrameSecondPanelTrigger` opens it), the panel while it is closed; its close control (hidden until
 * the keyboard's focus lands on it, `closeLabel`) closes it, the focus back on the control that opened it. From the
 * breakpoint up both stand in the row, whatever it holds.
 */
export function AppFrameSecondPanel({
  className,
  header,
  open,
  defaultOpen = false,
  onOpenChange,
  closeLabel = 'Back to the list',
  id,
  children,
  ...props
}: ComponentProps<'section'> & {
  /** Its header, never scrolled with the body: a TopBar. */
  header?: ReactNode;
  /** Whether it holds the window below the breakpoint (the panel's place), when the caller holds it. */
  open?: boolean;
  /** Whether it starts holding the window below the breakpoint, when the container holds it. */
  defaultOpen?: boolean;
  /** Called as it opens (its trigger) or closes (its close control) below the breakpoint. */
  onOpenChange?: (open: boolean) => void;
  /** Its close control's spoken name. */
  closeLabel?: string;
}) {
  const frame = useContext(FrameContext);
  const [held, setHeld] = useState(defaultOpen);
  const shown = open ?? held;
  const setShown = useCallback(
    (next: boolean) => {
      if (open === undefined) setHeld(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  const ownId = useId();
  const sectionId = id ?? ownId;
  const setSecond = frame?.setSecond;
  // Read through a ref, so the frame is told only when what it shows changes.
  const change = useLatest(setShown);
  const toggle = useCallback((next: boolean) => change.current(next), [change]);
  useLayoutEffect(() => {
    if (!setSecond) return;
    setSecond({ open: shown, id: sectionId, change: toggle });
    return () => setSecond(null);
  }, [shown, sectionId, toggle, setSecond]);
  // Opened by its trigger, the focus moves to its close control; closed, back to that trigger.
  const closer = useRef<HTMLButtonElement | null>(null);
  const was = useRef(shown);
  const opener = frame?.opener;
  useLayoutEffect(() => {
    if (was.current === shown) return;
    was.current = shown;
    const from = opener?.read();
    if (!from) return;
    if (shown) {
      closer.current?.focus();
      return;
    }
    opener?.hold(null);
    // its trigger left the page while this held the window: it takes the focus as it is drawn again
    if (from.isConnected) from.focus();
    else frame?.back.hold(true);
  }, [shown, opener, frame]);
  const page = (frame?.scroll ?? 'page') === 'page';
  const side = (frame?.first ?? 'fill') === 'fill';
  const narrowish = frame?.narrow !== false;
  return (
    <section
      data-slot="app-frame-second-panel"
      data-open={shown ? '' : undefined}
      id={sectionId}
      className={cn(
        APP_FRAME_CONTAINER,
        side ? APP_FRAME_SECOND_SIDE : APP_FRAME_SECOND_PAGE,
        LAYOUT.panels.alone,
        page && APP_FRAME_PAGE.container,
        !shown && LAYOUT.panels.fold,
        frame?.footer && page && APP_FRAME_FOOT_PAGE,
        className,
      )}
      {...props}
    >
      {header == null ? null : (
        <div data-slot="app-frame-second-panel-header" className={cn(APP_FRAME_HEADER, page && APP_FRAME_PAGE.header)}>
          {header}
        </div>
      )}
      {shown && narrowish ? (
        <IconButton
          ref={closer}
          variant="ghost"
          size="md"
          aria-label={closeLabel}
          aria-controls={sectionId}
          className={APP_FRAME_SECOND_CLOSE}
          onClick={() => setShown(false)}
        >
          <IconButtonIcon icon="chevron-left" />
        </IconButton>
      ) : null}
      <div
        data-slot="app-frame-second-panel-body"
        data-frame-body=""
        className={cn(APP_FRAME_BODY, page && APP_FRAME_PAGE.body)}
      >
        {children}
      </div>
    </section>
  );
}

/** The props `AppFrameSecondPanel` takes, by name. */
export type AppFrameSecondPanelProps = ComponentProps<typeof AppFrameSecondPanel>;

/**
 * The strip: 36 px across the frame's whole foot on the page's fill under a hairline, its controls centred on it and
 * 10 px in from either side; below the breakpoint, with the page scrolling, it sticks at the window's foot.
 */
const APP_FRAME_FOOTER =
  'absolute inset-x-0 bottom-0 flex items-center justify-between h-9 px-2.5 border-t border-input bg-background';
const APP_FRAME_FOOTER_PAGE = 'max-narrow:sticky max-narrow:shrink-0 max-narrow:z-10';

/** A foot over the bottom navigation on a phone: in the foot's column (never over the bar), whatever scrolls. */
const APP_FRAME_FOOTER_OVER_BAR = 'max-narrow:relative max-narrow:shrink-0';

/** The strip's ends, 2 px apart; on a touch screen 16 px apart, so each control's tap area ends where the next begins. */
const APP_FRAME_FOOTER_END = 'flex items-center gap-0.5 touch:gap-4';

const APP_FRAME_FLOAT = [
  'pointer-events-none absolute inset-x-0 bottom-0 z-40 flex flex-col items-center px-3.5 pb-3.5',
  '*:pointer-events-auto *:w-full *:max-w-150',
].join(' ');
/** Below the breakpoint with the page scrolling: sticking at the window's foot, its own row after the page's end. */
const APP_FRAME_FLOAT_PAGE = 'max-narrow:sticky max-narrow:shrink-0';

/**
 * Tells the frame the floating foot's height as it is laid out (`--app-frame-foot`, on the frame the foot stands in),
 * and takes it back as the foot goes: a Composer growing with its words keeps the page's last row clear of it.
 */
function useFootRoom(foot: HTMLElement | null) {
  useLayoutEffect(() => {
    // the frame's own foot, or the bottom navigation's foot box in it
    const holder = foot?.parentElement;
    const frame = holder?.matches('[data-slot="app-frame-phone-foot"]') ? holder.parentElement : holder;
    if (!foot || !frame?.matches('[data-slot="app-frame"]')) return;
    const read = () => {
      if (foot.offsetHeight > 0) frame.style.setProperty('--app-frame-foot', `${foot.offsetHeight}px`);
    };
    read();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(read);
    watch?.observe(foot);
    return () => {
      watch?.disconnect();
      frame.style.removeProperty('--app-frame-foot');
    };
  }, [foot]);
}

/**
 * The frame's foot, passed to `AppFrame`'s `footer`: a strip across it (`start` and `end`, each a node), or
 * (`floating`) a bar over the page holding its children, the theme's Composer, centred in the window and taking no row.
 */
export function AppFrameFooter({
  className,
  floating = false,
  start,
  end,
  children,
  ref,
  ...props
}: ComponentProps<'div'> & {
  /** A bar over the page, centred in the window, in place of the strip: it draws `children`, not `start` and `end`. */
  floating?: boolean;
  /** The floating foot's content: the theme's Composer. */
  children?: ReactNode;
  /** Controls at the strip's start: quiet IconButtons. */
  start?: ReactNode;
  /** Controls at the strip's end: quiet IconButtons, 2 px apart. */
  end?: ReactNode;
}) {
  const frame = useContext(FrameContext);
  const page = (frame?.scroll ?? 'page') === 'page';
  // over a bottom navigation on a phone the foot is in its own row's column, whatever scrolls
  const overBar = frame?.tabBar === true;
  const [foot, setFoot] = useState<HTMLDivElement | null>(null);
  const root = useMemo(() => bothRefs(ref, setFoot), [ref]);
  useFootRoom(floating ? foot : null);
  if (floating)
    return (
      <div
        ref={root}
        data-slot="app-frame-footer"
        data-floating=""
        className={cn(
          APP_FRAME_FLOAT,
          page && !overBar && APP_FRAME_FLOAT_PAGE,
          overBar && APP_FRAME_FOOTER_OVER_BAR,
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  return (
    <div
      ref={root}
      data-slot="app-frame-footer"
      className={cn(
        APP_FRAME_FOOTER,
        page && !overBar && APP_FRAME_FOOTER_PAGE,
        overBar && APP_FRAME_FOOTER_OVER_BAR,
        className,
      )}
      {...props}
    >
      <div className={APP_FRAME_FOOTER_END}>{start}</div>
      <div className={APP_FRAME_FOOTER_END}>{end}</div>
    </div>
  );
}

/** The props `AppFrameFooter` takes, by name. */
export type AppFrameFooterProps = ComponentProps<typeof AppFrameFooter>;

/** A trigger's box: shown only below the breakpoint; a row of the control it holds. */
const APP_FRAME_TRIGGER = 'flex shrink-0 items-center not-max-narrow:hidden';

/**
 * The control that opens the navigation below the breakpoint, first in a top bar.
 *
 * The box of that control, at the start of the top bar's first group (the page's, and the list column's header where
 * the list holds the window). Left empty, it draws the theme's own: the top bar's quiet `TopBarAction` with the pack's
 * three-line mark, named "Show navigation" (or `label`, or `aria-label`); given one control, that control is used. The
 * control becomes the trigger of the frame's navigation (it says it opens a dialog, and whether it is open); outside a
 * frame it is drawn alone. Not drawn inside the open navigation; from the breakpoint up not shown.
 */
export function AppFrameTrigger({
  className,
  children,
  label = 'Show navigation',
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** The control that opens the navigation; a quiet `TopBarAction` if left out. */
  children?: ReactElement;
  /** The spoken name of the theme's own control. */
  label?: string;
}) {
  const navigation = useContext(NavigationContext);
  const inFrame = navigation !== null;
  const inSheet = useContext(InSheet);
  const { 'aria-label': named, ...rest } = props;
  if (inSheet) return null;
  const empty = children === undefined || children === null;
  const control = empty ? (
    <TopBarAction icon="text-align-justify" aria-label={named ?? label} />
  ) : (
    namedControl(children, named)
  );
  return (
    <div
      data-slot="app-frame-trigger"
      className={cn(APP_FRAME_TRIGGER, className)}
      onClickCapture={(event) => {
        navigation?.opener.hold(event.currentTarget.firstElementChild as HTMLElement | null);
      }}
      {...rest}
    >
      {inFrame ? <SheetTrigger {...{ asChild: true }}>{control}</SheetTrigger> : control}
    </div>
  );
}

/** The props `AppFrameTrigger` takes, by name. */
export type AppFrameTriggerProps = ComponentProps<typeof AppFrameTrigger>;

/**
 * The control that opens the second panel below the breakpoint, at the end of the list column's header.
 *
 * The box of that control, shown below the breakpoint alone while the second panel is closed (not drawn while it is
 * open; from the breakpoint up the second stands in the row). Left empty, it draws the theme's own: the top bar's quiet
 * `TopBarAction` with the pack's
 * forward chevron, named "Show details" (or `label`, or `aria-label`); given one control, that control is used. A press
 * opens the frame's `AppFrameSecondPanel` in the list's place; closed again, the focus comes back to it.
 */
export function AppFrameSecondPanelTrigger({
  className,
  children,
  label = 'Show details',
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** The control that opens the second panel; a quiet `TopBarAction` if left out. */
  children?: ReactElement;
  /** The spoken name of the theme's own control. */
  label?: string;
}) {
  const frame = useContext(FrameContext);
  const inSheet = useContext(InSheet);
  const { 'aria-label': named, ...rest } = props;
  // open, the second holds the window and the list (where this stands) is out of it: nothing to open
  const gone = inSheet || frame?.second?.open === true;
  const box = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (gone || !frame?.back.read() || !box.current) return;
    frame.back.hold(false);
    (box.current.firstElementChild as HTMLElement | null)?.focus();
  }, [gone, frame]);
  if (gone) return null;
  const empty = children === undefined || children === null;
  const given = empty ? (
    <TopBarAction icon="chevron-right" aria-label={named ?? label} />
  ) : (
    namedControl(children, named)
  );
  const second = frame?.second ?? null;
  const control =
    second && frame && isValidElement<{ onClick?: (event: ReactMouseEvent<HTMLElement>) => void }>(given)
      ? cloneElement(given, {
          'aria-controls': second.id,
          'aria-expanded': second.open,
          onClick: (event: ReactMouseEvent<HTMLElement>) => {
            given.props.onClick?.(event);
            if (event.defaultPrevented || frame.narrow === false) return;
            frame.opener.hold(event.currentTarget);
            second.change(true);
          },
        } as Record<string, unknown>)
      : given;
  return (
    <div data-slot="app-frame-second-panel-trigger" className={cn(APP_FRAME_TRIGGER, className)} ref={box} {...rest}>
      {control}
    </div>
  );
}

/** The props `AppFrameSecondPanelTrigger` takes, by name. */
export type AppFrameSecondPanelTriggerProps = ComponentProps<typeof AppFrameSecondPanelTrigger>;

const APP_FRAME_LIST_TOGGLE = [
  'rounded-md text-foreground',
  'not-disabled:hover:bg-muted not-disabled:hover:text-muted-foreground',
  'not-disabled:active:bg-muted not-disabled:active:text-muted-foreground',
  'dark:not-disabled:hover:bg-tint-strong dark:not-disabled:active:bg-tint-strong',
].join(' ');

/** From the breakpoint up alone: below it the window holds one container, and nothing collapses. */
const APP_FRAME_LIST_TOGGLE_WIDE = 'max-narrow:hidden';

/**
 * The list column's toggle — the theme's quiet IconButton with the pack's three-line mark, named for what a press does
 * ("Collapse list", "Expand list"), saying the column it controls and whether it is shown: 28 px at the end of the list
 * column's header row, 36 px in the rail, where it shows only while the list is collapsed, to show it again. From the
 * breakpoint up alone; not drawn where there is no list column beside a second panel, nor inside the open navigation.
 */
export function AppFrameListToggle({
  collapseLabel = 'Collapse list',
  expandLabel = 'Expand list',
  className,
  onClick,
  ...props
}: Omit<ComponentProps<typeof IconButton>, 'variant' | 'shape' | 'size' | 'children' | 'aria-label' | 'asChild'> & {
  /** Its spoken name while the list is shown. */
  collapseLabel?: string;
  /** Its spoken name while the list is collapsed. */
  expandLabel?: string;
}) {
  const frame = useContext(FrameContext);
  const inRail = useContext(InRail);
  const inSheet = useContext(InSheet);
  const shown = frame?.listOpen !== false;
  // The rail's shows while the list is collapsed, the column's while it is shown: never a dead control out of sight.
  const gone = !frame || inSheet || frame.first === 'fill' || frame.second === null || (inRail ? shown : !shown);
  const own = useRef<HTMLButtonElement | null>(null);
  const handoff = frame?.handoff;
  useLayoutEffect(() => {
    if (gone || !handoff?.read() || !own.current) return;
    handoff.hold(false);
    own.current.focus();
  }, [gone, handoff]);
  if (gone || !frame) return null;
  const press = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    // this toggle leaves the page on this press: the other takes the focus
    if (event.currentTarget.ownerDocument.activeElement === event.currentTarget) frame.handoff.hold(true);
    frame.setListOpen(!shown);
  };
  return (
    <IconButton
      ref={own}
      variant="ghost"
      size={inRail ? 'lg' : 'md'}
      data-slot="app-frame-list-toggle"
      aria-label={shown ? collapseLabel : expandLabel}
      aria-controls={frame.listId}
      aria-expanded={shown}
      onClick={press}
      className={cn(!inRail && APP_FRAME_LIST_TOGGLE, APP_FRAME_LIST_TOGGLE_WIDE, className)}
      {...props}
    >
      <IconButtonIcon icon="text-align-justify" />
    </IconButton>
  );
}

/** The props `AppFrameListToggle` takes, by name. */
export type AppFrameListToggleProps = ComponentProps<typeof AppFrameListToggle>;
